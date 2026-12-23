(() => {
  'use strict';

  const ROSTER_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRXcYZODAzOATS36jlPWGQGB6TVGTPRQTlWqbLIBe9VNq-qEX_K4JY-dv0LUft3fRfrY2uaRSVDinNN/pub?gid=1446350301&single=true&output=csv';
  const FIREBASE_SDK_BASE = 'https://www.gstatic.com/firebasejs/10.14.1';
  const CHAIRMAN_EMAIL = 'jeffrey.helget@gmail.com';
  const SESSION_KEY = 'duffs-auth-session-v2';
  const ROSTER_CACHE_KEY = 'duffs-auth-roster-cache-v1';
  const PENDING_EMAIL_KEY = 'duffs-auth-pending-email-v1';

  const FALLBACK_ROSTER = [
    'Adam Feuring', 'Caleb Kaihoi', 'Doug Moll', 'Jake Conklin', 'Jeff Helget',
    'Josh O\'Connor', 'Jutty Skyberg', 'Kurt Bonham', 'Luke Buer', 'Luke Sullivan',
    'Mike Nystuen', 'Peter Griffin', 'Peter Larson', 'Rob Cayton', 'Vu Ha'
  ];

  const listeners = new Set();
  let currentUser = null;        // Verified confirmed Duff ({ key, name, firstName, email, photoURL, isChairman })
  let fbAuthUser = null;         // Underlying Firebase Auth user (even if not yet on allowlist)
  let unverifiedEmail = '';      // Signed into Firebase, but email not in allowlist
  let confirmedRoster = [];
  let allowlistCache = {};       // Chairman-only full map { emailKey: { memberKey, name, email } }
  let fbReadyPromise = null;
  let authStateSettled = false;
  let resolveAuthSettled = null;
  const authSettledPromise = new Promise((resolve) => {
    resolveAuthSettled = () => {
      if (!authStateSettled) {
        authStateSettled = true;
        resolve();
      }
    };
  });
  let modalEl = null;

  let modalState = {
    view: 'signin',     // 'signin' | 'account' | 'admin' | 'unlisted' | 'link-confirm'
    reason: '',
    error: '',
    notice: '',
    busy: false,
    magicSentTo: '',
    pendingLinkUrl: ''
  };

  function getFirebaseConfig() {
    const cfg = window.DUFFS_LIVE_CONFIG;
    return (cfg && cfg.enabled && cfg.firebase) ? cfg.firebase : null;
  }

  function getDbUrl() {
    const fb = getFirebaseConfig();
    return fb && fb.databaseURL ? fb.databaseURL.replace(/\/+$/, '') : '';
  }

  function normalizeName(name) {
    return String(name || '')
      .replace(/[\u2018\u2019]/g, "'")
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function toMemberKey(name) {
    const norm = normalizeName(name);
    if (/^(justin|jutty).*skyberg$/i.test(norm)) return 'jutty_skyberg';
    return norm.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  }

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function toEmailKey(email) {
    return normalizeEmail(email).replace(/\./g, ',');
  }

  function fromEmailKey(emailKey) {
    return String(emailKey || '').replace(/,/g, '.');
  }

  function isChairmanEmail(email) {
    return normalizeEmail(email) === CHAIRMAN_EMAIL;
  }

  function matchesName(candidateName) {
    if (!currentUser || !candidateName) return false;
    return toMemberKey(candidateName) === currentUser.key;
  }

  function safePhotoUrl(url) {
    const str = String(url || '').trim();
    return /^https:\/\//i.test(str) ? str : '';
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function getShortDisplayName(fullName) {
    const parts = String(fullName || '').trim().split(/\s+/);
    if (parts.length <= 1) return parts[0] || 'Duff';
    return `${parts[0]} ${parts[parts.length - 1][0]}.`;
  }

  function getInitials(fullName) {
    const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'D';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function readJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJsonStorage(key, val) {
    try {
      if (val === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  // ---------- CSV Parser for Live Confirmed 2027 Roster ----------
  function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else inQuotes = false;
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field.trim()); field = '';
      } else if (ch === '\r') {
        if (text[i + 1] === '\n') i++;
        row.push(field.trim()); rows.push(row); row = []; field = '';
      } else if (ch === '\n') {
        row.push(field.trim()); rows.push(row); row = []; field = '';
      } else {
        field += ch;
      }
    }
    if (field.length || row.length) {
      row.push(field.trim());
      rows.push(row);
    }
    return rows.filter((r) => r.some((cell) => cell !== ''));
  }

  async function loadRoster() {
    const cached = readJsonStorage(ROSTER_CACHE_KEY, null);
    if (Array.isArray(cached) && cached.length) {
      confirmedRoster = cached;
    } else if (!confirmedRoster.length) {
      confirmedRoster = FALLBACK_ROSTER.map((name) => ({ key: toMemberKey(name), name }));
    }

    try {
      const res = await fetch(ROSTER_CSV_URL);
      if (!res.ok) throw new Error(`Roster HTTP ${res.status}`);
      const text = await res.text();
      const rows = parseCSV(text).slice(1).filter((r) => r[0]);
      const latest = new Map();
      rows.forEach((r) => {
        const key = toMemberKey(r[0]);
        if (!key) return;
        latest.set(key, {
          key,
          name: r[0].trim(),
          attending: /^yes\b/i.test((r[1] || '').trim())
        });
      });
      const list = Array.from(latest.values())
        .filter((p) => p.attending)
        .map((p) => ({ key: p.key, name: p.name }))
        .sort((a, b) => a.name.localeCompare(b.name));

      if (list.length) {
        confirmedRoster = list;
        writeJsonStorage(ROSTER_CACHE_KEY, list);
      }
    } catch (_) {}
    return confirmedRoster;
  }

  // ---------- Firebase SDK Loader & Authenticated RTDB Helper ----------
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing && existing.dataset.loaded === '1') { resolve(); return; }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => { s.dataset.loaded = '1'; resolve(); };
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
  }

  function ensureFirebase() {
    if (fbReadyPromise) return fbReadyPromise;
    const cfg = getFirebaseConfig();
    if (!cfg) return Promise.reject(new Error('Firebase config missing'));
    if (window.location.protocol === 'file:') {
      return Promise.reject(new Error('FILE_PROTOCOL'));
    }

    fbReadyPromise = (async () => {
      if (!window.firebase || !window.firebase.apps) {
        await loadScript(`${FIREBASE_SDK_BASE}/firebase-app-compat.js`);
      }
      if (!window.firebase.auth) {
        await loadScript(`${FIREBASE_SDK_BASE}/firebase-auth-compat.js`);
      }
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(cfg);
      }
      return window.firebase.auth();
    })().catch((err) => {
      fbReadyPromise = null;
      throw err;
    });
    return fbReadyPromise;
  }

  function getActiveFirebaseUser() {
    if (fbAuthUser) return fbAuthUser;
    try {
      if (window.firebase && typeof window.firebase.auth === 'function' && window.firebase.apps && window.firebase.apps.length) {
        return window.firebase.auth().currentUser || null;
      }
    } catch (_) {}
    return null;
  }

  async function waitForFirebaseAuthReady(timeoutMs) {
    if (getActiveFirebaseUser() || authStateSettled) return;
    if (window.location.protocol === 'file:') return;
    try {
      await Promise.race([
        authSettledPromise,
        new Promise((resolve) => setTimeout(resolve, timeoutMs || 5000))
      ]);
    } catch (_) {}
  }

  async function getIdToken(forceRefresh) {
    await waitForFirebaseAuthReady(5000);
    const user = getActiveFirebaseUser();
    if (!user) return '';
    try {
      return await user.getIdToken(Boolean(forceRefresh));
    } catch (err) {
      console.warn('getIdToken failed:', err);
      return '';
    }
  }

  async function dbRequest(path, method, body) {
    const base = getDbUrl();
    if (!base) throw new Error('Firebase not configured');
    const cleanPath = path.replace(/^\/+/, '');
    const reqMethod = (method || 'GET').toUpperCase();

    const runFetch = async (token) => {
      const authParam = token ? `?auth=${encodeURIComponent(token)}` : '';
      const url = `${base}/${cleanPath}.json${authParam}`;
      const opts = { method: reqMethod };
      if (body !== undefined) {
        opts.headers = { 'Content-Type': 'application/json' };
        opts.body = JSON.stringify(body);
      }
      return fetch(url, opts);
    };

    let token = await getIdToken(false);
    if (!token && (reqMethod !== 'GET' || cleanPath.startsWith('auth/') || cleanPath.startsWith('packing/'))) {
      throw new Error('Sign-in session expired — please click Sign Out and sign back in.');
    }

    let res = await runFetch(token);

    // If Firebase returned 401 (e.g. expired 1-hour ID token after resuming a PWA/tab),
    // force-refresh the token once and retry automatically.
    if (res.status === 401 && getActiveFirebaseUser()) {
      const freshToken = await getIdToken(true);
      if (freshToken && freshToken !== token) {
        res = await runFetch(freshToken);
      }
    }

    if (!res.ok) {
      let detail = '';
      try {
        const errData = await res.json();
        if (errData && errData.error) detail = ` (${errData.error})`;
      } catch (_) {}
      throw new Error(`DB HTTP ${res.status}${detail}`);
    }
    return res.json();
  }

  // ---------- Session & Allowlist Resolution ----------
  function loadCachedSession() {
    const saved = readJsonStorage(SESSION_KEY, null);
    if (saved && saved.key && saved.name && saved.email) {
      saved.photoURL = safePhotoUrl(saved.photoURL);
      currentUser = saved;
    }
  }

  function applyVerifiedUser(userObj) {
    const prevKey = currentUser ? currentUser.key : '';
    const prevEmail = currentUser ? currentUser.email : '';
    currentUser = userObj;
    unverifiedEmail = '';
    if (userObj) writeJsonStorage(SESSION_KEY, userObj);
    else writeJsonStorage(SESSION_KEY, null);

    updateNavButtons();
    if (!userObj || userObj.key !== prevKey || userObj.email !== prevEmail) {
      notifyListeners();
    }
  }

  function notifyListeners() {
    const snapshot = currentUser ? Object.assign({}, currentUser) : null;
    listeners.forEach((fn) => {
      try { fn(snapshot); } catch (e) { console.warn('DUFFS_AUTH listener error:', e); }
    });
  }

  async function resolveAttendeeForFirebaseUser(fbUser) {
    fbAuthUser = fbUser;
    if (!fbUser || !fbUser.email) {
      unverifiedEmail = '';
      applyVerifiedUser(null);
      return;
    }

    // Security guard: require a Firebase-verified email (Google OAuth & Email Magic Link
    // both set emailVerified === true; unverified Email/Password signups are rejected).
    if (fbUser.emailVerified !== true) {
      unverifiedEmail = normalizeEmail(fbUser.email);
      applyVerifiedUser(null);
      if (modalEl && modalEl.open) {
        modalState.view = 'signin';
        modalState.error = 'Please sign in with Google or an Email Magic Link so your email address is verified.';
        renderModal();
      }
      return;
    }

    const email = normalizeEmail(fbUser.email);
    const emailKey = toEmailKey(email);
    const isChair = isChairmanEmail(email);
    const verifiedPhoto = safePhotoUrl(fbUser.photoURL);

    try {
      let entry = await dbRequest(`auth/allowlist/${encodeURIComponent(emailKey)}`, 'GET');

      // Auto-bootstrap Chairman record on very first sign-in
      if (!entry && isChair) {
        entry = {
          memberKey: 'jeff_helget',
          name: 'Jeff Helget',
          email,
          addedAt: Date.now()
        };
        await dbRequest(`auth/allowlist/${encodeURIComponent(emailKey)}`, 'PUT', entry);
      }

      if (entry && entry.memberKey && entry.name) {
        applyVerifiedUser({
          key: entry.memberKey,
          name: entry.name,
          firstName: entry.name.split(/\s+/)[0] || entry.name,
          email,
          photoURL: verifiedPhoto,
          isChairman: isChair,
          signedInAt: Date.now()
        });
        if (isChair) loadAllowlistForChairman();
      } else {
        // Signed into Firebase, but email is not on the confirmed attendee allowlist
        unverifiedEmail = email;
        applyVerifiedUser(null);
        if (modalEl && modalEl.open) {
          modalState.view = 'unlisted';
          modalState.error = '';
          renderModal();
        }
      }
    } catch (err) {
      console.warn('Allowlist check failed:', err);
      // If Chairman is temporarily offline with cached session, keep cached session
      if (currentUser && currentUser.email === email) {
        updateNavButtons();
        return;
      }
      if (isChair) {
        applyVerifiedUser({
          key: 'jeff_helget',
          name: 'Jeff Helget',
          firstName: 'Jeff',
          email,
          photoURL: verifiedPhoto,
          isChairman: true,
          signedInAt: Date.now()
        });
      }
    }
  }

  async function loadAllowlistForChairman() {
    if (!currentUser || !currentUser.isChairman) return;
    try {
      const data = await dbRequest('auth/allowlist', 'GET');
      allowlistCache = (data && typeof data === 'object') ? data : {};
      if (modalEl && modalEl.open && modalState.view === 'admin') {
        renderModal();
      }
    } catch (err) {
      console.warn('Failed to load allowlist:', err);
      if (modalEl && modalEl.open && modalState.view === 'admin' && !modalState.error) {
        modalState.error = `Could not load allowlist: ${err.message}`;
        renderModal();
      }
    }
  }

  async function signOut() {
    unverifiedEmail = '';
    allowlistCache = {};
    applyVerifiedUser(null);
    try {
      const auth = await ensureFirebase();
      await auth.signOut();
    } catch (_) {}
  }

  // ---------- Nav Button Injection ----------
  function buildNavBtnMarkup() {
    if (currentUser) {
      const label = escapeHtml(getShortDisplayName(currentUser.name));
      const initials = escapeHtml(getInitials(currentUser.name));
      const crown = currentUser.isChairman ? '<span class="auth-nav-star" title="Chairman Admin" aria-hidden="true">&#9733;</span>' : '';
      const avatar = currentUser.photoURL
        ? `<img class="auth-nav-photo" src="${escapeHtml(currentUser.photoURL)}" alt="" referrerpolicy="no-referrer">`
        : `<span class="auth-nav-avatar" aria-hidden="true">${initials}</span>`;
      return `${avatar}<span class="auth-nav-text">${label}${crown}</span>`;
    }
    return `
      <svg class="auth-nav-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span class="auth-nav-text">Duff Sign In</span>
    `;
  }

  function buildMobileAuthMarkup() {
    if (!currentUser) return '';
    if (currentUser.photoURL) {
      return `<img src="${escapeHtml(currentUser.photoURL)}" alt="" referrerpolicy="no-referrer">`;
    }
    return `<span class="mobile-brand-auth-initials" aria-hidden="true">${escapeHtml(getInitials(currentUser.name))}</span>`;
  }

  function updateNavButtons() {
    document.querySelectorAll('[data-auth-nav-btn]').forEach((btn) => {
      btn.classList.toggle('is-signed-in', Boolean(currentUser));
      btn.classList.toggle('is-chairman', Boolean(currentUser && currentUser.isChairman));
      btn.innerHTML = buildNavBtnMarkup();
      btn.setAttribute('aria-label', currentUser ? `Signed in as ${currentUser.name} — open attendee account` : 'Confirmed Duff Sign In');
    });

    document.querySelectorAll('[data-auth-mobile-btn]').forEach((btn) => {
      const signedIn = Boolean(currentUser);
      btn.hidden = !signedIn;
      btn.classList.toggle('is-chairman', Boolean(currentUser && currentUser.isChairman));
      btn.innerHTML = signedIn ? buildMobileAuthMarkup() : '';
      if (signedIn) {
        btn.setAttribute('aria-label', `Signed in as ${currentUser.name} — open attendee account`);
        btn.title = `${currentUser.name} — Account`;
      }
    });
  }

  function injectNavButton() {
    const navInner = document.querySelector('.site-nav-inner');
    if (!navInner || navInner.querySelector('[data-auth-nav-btn]')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-auth-btn';
    btn.setAttribute('data-auth-nav-btn', '');
    btn.addEventListener('click', () => openModal());
    navInner.appendChild(btn);
    updateNavButtons();
  }

  // ---------- Modal UI ----------
  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('dialog');
    modalEl.id = 'duffs-auth-modal';
    modalEl.className = 'auth-modal';
    modalEl.setAttribute('aria-label', 'Confirmed Duff Sign In');

    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl || e.target.closest('[data-auth-close]')) {
        closeModal();
        return;
      }
      handleModalClick(e);
    });
    modalEl.addEventListener('submit', handleModalSubmit);
    document.body.appendChild(modalEl);
    return modalEl;
  }

  function closeModal() {
    if (!modalEl) return;
    if (typeof modalEl.close === 'function' && modalEl.open) modalEl.close();
    else modalEl.removeAttribute('open');
  }

  async function openModal(opts) {
    const options = opts || {};
    ensureModal();

    modalState.reason = options.reason || '';
    modalState.error = '';
    modalState.notice = '';
    modalState.magicSentTo = '';

    if (currentUser) {
      modalState.view = (options.tab === 'admin' && currentUser.isChairman) ? 'admin' : 'account';
    } else if (unverifiedEmail) {
      modalState.view = 'unlisted';
    } else {
      modalState.view = 'signin';
    }

    renderModal();
    if (typeof modalEl.showModal === 'function') {
      if (!modalEl.open) modalEl.showModal();
    } else {
      modalEl.setAttribute('open', '');
    }

    if (currentUser && currentUser.isChairman) {
      await Promise.all([loadRoster(), loadAllowlistForChairman()]);
      if (modalEl.open) renderModal();
    }
  }

  function getEmailsForMember(memberKey) {
    const out = [];
    Object.entries(allowlistCache || {}).forEach(([emailKey, rec]) => {
      if (rec && rec.memberKey === memberKey) {
        out.push({ emailKey, email: rec.email || fromEmailKey(emailKey) });
      }
    });
    return out;
  }

  function renderModal() {
    if (!modalEl) return;

    const isLocalFile = window.location.protocol === 'file:';
    let headTitle = 'Confirmed Duff Sign In';
    let bodyHtml = '';

    if (modalState.view === 'link-confirm') {
      headTitle = 'Complete Sign In';
      bodyHtml = `
        <p class="auth-reason">You opened your sign-in link on a new device or browser. Enter your email address once to confirm your identity:</p>
        ${modalState.error ? `<p class="auth-alert is-error" role="alert">${escapeHtml(modalState.error)}</p>` : ''}
        <form class="auth-form" data-auth-form="complete-link">
          <div class="auth-field">
            <label for="auth-confirm-email">Your Email Address</label>
            <input id="auth-confirm-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com">
          </div>
          <button type="submit" class="auth-btn-primary auth-btn-full"${modalState.busy ? ' disabled' : ''}>${modalState.busy ? 'Verifying…' : 'Verify &amp; Sign In'}</button>
        </form>
      `;
    } else if (modalState.view === 'unlisted' && unverifiedEmail) {
      headTitle = 'Email Not Linked Yet';
      bodyHtml = `
        <div class="auth-alert is-error" role="alert">
          <strong>${escapeHtml(unverifiedEmail)}</strong> isn&rsquo;t linked to a confirmed 2027 Duff yet.
        </div>
        <p class="auth-unlisted-copy">Only confirmed 2027 attendees on the Chairman&rsquo;s email allowlist can unlock interactive features. Try signing in with the email you used on your 2027 RSVP form, or ask Jeff to add <strong>${escapeHtml(unverifiedEmail)}</strong> in Chairman Admin.</p>
        <div class="auth-action-stack">
          <button type="button" class="auth-btn-primary auth-btn-full" data-auth-switch-account>Try a Different Email / Account</button>
          <button type="button" class="auth-btn-outline auth-btn-full" data-auth-close>Continue Browsing Read-Only</button>
        </div>
      `;
    } else if (currentUser && modalState.view === 'admin' && currentUser.isChairman) {
      headTitle = 'Chairman Admin';
      const linkedMembersCount = confirmedRoster.filter((p) => getEmailsForMember(p.key).length > 0).length;
      const rosterOptions = confirmedRoster
        .map((p) => `<option value="${escapeHtml(p.key)}">${escapeHtml(p.name)}</option>`)
        .join('');

      const memberRows = confirmedRoster.map((p) => {
        const linked = getEmailsForMember(p.key);
        const emailsHtml = linked.length
          ? linked.map((em) => `
              <span class="auth-email-chip">
                <span>${escapeHtml(em.email)}</span>
                ${em.email !== CHAIRMAN_EMAIL ? `<button type="button" class="auth-chip-del" data-auth-remove-email="${escapeHtml(em.emailKey)}" title="Remove ${escapeHtml(em.email)}" aria-label="Remove ${escapeHtml(em.email)}">&times;</button>` : ''}
              </span>
            `).join('')
          : '<span class="auth-admin-status">No email linked yet</span>';

        return `
          <li class="auth-admin-row auth-admin-row-stack">
            <div class="auth-admin-person">
              <strong>
                ${escapeHtml(p.name)}
                ${p.key === 'jeff_helget' ? '<span class="auth-role-chip">Chairman</span>' : ''}
                <span class="auth-roster-badge ${linked.length ? 'is-ready' : 'is-new'}">${linked.length ? 'Linked' : 'Needs Email'}</span>
              </strong>
              <div class="auth-email-chips">${emailsHtml}</div>
            </div>
          </li>
        `;
      }).join('');

      bodyHtml = `
        <div class="auth-tabs" role="tablist">
          <button type="button" class="auth-tab" data-auth-view="account" role="tab" aria-selected="false">My Account</button>
          <button type="button" class="auth-tab is-active" data-auth-view="admin" role="tab" aria-selected="true">Chairman Admin</button>
        </div>
        ${modalState.error ? `<p class="auth-alert is-error" role="alert">${escapeHtml(modalState.error)}</p>` : ''}
        ${modalState.notice ? `<p class="auth-alert is-ok" role="status">${escapeHtml(modalState.notice)}</p>` : ''}

        <section class="auth-admin-card">
          <div class="auth-admin-card-head">
            <h4>Link an Attendee Email</h4>
            <span>Supports Gmail &amp; non-Google emails</span>
          </div>
          <form class="auth-form" data-auth-form="admin-add-email">
            <div class="auth-field-row">
              <div class="auth-field">
                <label for="auth-admin-member">Confirmed Duff</label>
                <select id="auth-admin-member" name="memberKey" required>${rosterOptions}</select>
              </div>
              <div class="auth-field">
                <label for="auth-admin-email">Email Address</label>
                <input id="auth-admin-email" name="email" type="email" required placeholder="duff@example.com">
              </div>
            </div>
            <button type="submit" class="auth-btn-primary">Link Email to Attendee</button>
          </form>
        </section>

        <details class="auth-change-pin">
          <summary>Bulk Import from 2027 RSVP Sheet (paste rows)</summary>
          <form class="auth-form" data-auth-form="admin-bulk-import">
            <div class="auth-field">
              <label for="auth-bulk-text">Paste Name &amp; Email rows (one per line, tab or comma separated)</label>
              <textarea id="auth-bulk-text" name="bulk" rows="5" placeholder="Doug Moll, doug@example.com&#10;Kurt Bonham&#9;kurt@example.com"></textarea>
              <small class="auth-field-hint">Tip: You can copy straight from your Google Sheet—any row with a confirmed Duff&rsquo;s name and an email address will be matched automatically.</small>
            </div>
            <button type="submit" class="auth-btn-primary">Import Matched Emails</button>
          </form>
        </details>

        <section class="auth-admin-card">
          <div class="auth-admin-card-head">
            <h4>Confirmed Attendee Allowlist</h4>
            <span>${linkedMembersCount} of ${confirmedRoster.length} linked</span>
          </div>
          <ul class="auth-admin-list" role="list">${memberRows}</ul>
        </section>
      `;
    } else if (currentUser) {
      headTitle = 'Attendee Account';
      const avatar = currentUser.photoURL
        ? `<img class="auth-profile-photo" src="${escapeHtml(currentUser.photoURL)}" alt="" referrerpolicy="no-referrer">`
        : `<span class="auth-profile-avatar" aria-hidden="true">${escapeHtml(getInitials(currentUser.name))}</span>`;

      bodyHtml = `
        ${currentUser.isChairman ? `
          <div class="auth-tabs" role="tablist">
            <button type="button" class="auth-tab is-active" data-auth-view="account" role="tab" aria-selected="true">My Account</button>
            <button type="button" class="auth-tab" data-auth-view="admin" role="tab" aria-selected="false">Chairman Admin</button>
          </div>
        ` : ''}
        ${modalState.error ? `<p class="auth-alert is-error" role="alert">${escapeHtml(modalState.error)}</p>` : ''}
        ${modalState.notice ? `<p class="auth-alert is-ok" role="status">${escapeHtml(modalState.notice)}</p>` : ''}

        <div class="auth-profile-card">
          ${avatar}
          <div class="auth-profile-copy">
            <strong>${escapeHtml(currentUser.name)}</strong>
            <span>${escapeHtml(currentUser.email)} &middot; ${currentUser.isChairman ? 'Chairman Admin' : 'Verified Duff'}</span>
          </div>
          <button type="button" class="auth-btn-outline" data-auth-signout>Sign Out</button>
        </div>

        <div class="auth-perks">
          <p class="auth-perks-title">Unlocked for your verified account:</p>
          <ul>
            <li>Interactive <strong>Packing List</strong> synced across your phone &amp; computer</li>
            <li><strong>You</strong> highlights on The Field, Payment Tracker &amp; History leaderboards</li>
            <li>Ready automatically for <strong>Live Scoring</strong> &amp; <strong>Potluck Signup</strong> at launch</li>
          </ul>
        </div>
      `;
    } else {
      headTitle = 'Confirmed Duff Sign In';
      bodyHtml = `
        ${modalState.reason ? `<p class="auth-reason">${escapeHtml(modalState.reason)}</p>` : ''}
        ${isLocalFile ? `<p class="auth-alert is-error" role="alert">Google Sign-In &amp; Email Magic Links require <strong>https://duffs.app</strong> (or <code>http://localhost</code>)—browsers block OAuth on local <code>file://</code> previews.</p>` : ''}
        ${modalState.error ? `<p class="auth-alert is-error" role="alert">${escapeHtml(modalState.error)}</p>` : ''}
        ${modalState.magicSentTo ? `
          <div class="auth-alert is-ok" role="status">
            <strong>Sign-in link sent to ${escapeHtml(modalState.magicSentTo)}!</strong><br>
            Check your inbox (and spam folder just in case) and tap the link to sign in—no password needed.
          </div>
        ` : ''}

        <button type="button" class="auth-google-btn" data-auth-google${modalState.busy || isLocalFile ? ' disabled' : ''}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3a7.17 7.17 0 0 1-10.67-3.77H1.4v3.09A12 12 0 0 0 12 24Z"/>
            <path fill="#FBBC05" d="M5.39 14.32a7.2 7.2 0 0 1 0-4.64V6.59H1.4a12 12 0 0 0 0 10.82l3.99-3.09Z"/>
            <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.4 6.59l3.99 3.09A7.16 7.16 0 0 1 12 4.75Z"/>
          </svg>
          <span>${modalState.busy ? 'Connecting…' : 'Continue with Google'}</span>
        </button>

        <div class="auth-divider"><span>or sign in with any email</span></div>

        <form class="auth-form" data-auth-form="magic-link">
          <div class="auth-field">
            <label for="auth-magic-email">Attendee Email Address</label>
            <input id="auth-magic-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com"${isLocalFile ? ' disabled' : ''}>
            <small class="auth-field-hint">We&rsquo;ll email you a one-tap sign-in link&mdash;no password to remember.</small>
          </div>
          <button type="submit" class="auth-btn-primary auth-btn-full"${modalState.busy || isLocalFile ? ' disabled' : ''}>${modalState.busy ? 'Sending link…' : 'Email Me a Sign-In Link'}</button>
        </form>

        <p class="auth-helper-foot">Confirmed 2027 Duffs only &middot; <a href="./attendees.html">View 2027 Field &rarr;</a></p>
      `;
    }

    modalEl.innerHTML = `
      <div class="auth-shell">
        <header class="auth-head">
          <div class="auth-head-copy">
            <p class="auth-eyebrow">Order of the Duffs · 2027</p>
            <h3>${headTitle}</h3>
          </div>
          <button type="button" class="auth-close" data-auth-close aria-label="Close">&times;</button>
        </header>
        <div class="auth-body">${bodyHtml}</div>
        <footer class="auth-foot">
          <span class="auth-sync-pill is-live">Verified Email Auth</span>
          <span class="auth-foot-note">Public visitors browse read-only</span>
        </footer>
      </div>
    `;
  }

  async function handleModalClick(e) {
    if (e.target.closest('[data-auth-google]')) {
      modalState.busy = true;
      modalState.error = '';
      modalState.magicSentTo = '';
      renderModal();
      try {
        const auth = await ensureFirebase();
        const provider = new window.firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        const result = await auth.signInWithPopup(provider);
        modalState.busy = false;
        await resolveAttendeeForFirebaseUser(result.user);
        if (currentUser) {
          closeModal();
        } else if (unverifiedEmail) {
          modalState.view = 'unlisted';
          renderModal();
        }
      } catch (err) {
        modalState.busy = false;
        if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
          try {
            const auth = await ensureFirebase();
            const provider = new window.firebase.auth.GoogleAuthProvider();
            provider.setCustomParameters({ prompt: 'select_account' });
            await auth.signInWithRedirect(provider);
            return;
          } catch (redirErr) {
            modalState.error = redirErr.message || 'Unable to start Google Sign-In.';
          }
        } else if (err && err.code === 'auth/popup-closed-by-user') {
          modalState.error = '';
        } else {
          modalState.error = (err && err.message) ? err.message : 'Unable to sign in with Google right now.';
        }
        renderModal();
      }
      return;
    }

    if (e.target.closest('[data-auth-switch-account]')) {
      await signOut();
      modalState.view = 'signin';
      modalState.error = '';
      renderModal();
      return;
    }

    const viewBtn = e.target.closest('[data-auth-view]');
    if (viewBtn) {
      modalState.view = viewBtn.dataset.authView;
      modalState.error = '';
      modalState.notice = '';
      renderModal();
      if (modalState.view === 'admin') {
        await Promise.all([loadRoster(), loadAllowlistForChairman()]);
        if (modalEl && modalEl.open) renderModal();
      }
      return;
    }

    if (e.target.closest('[data-auth-signout]')) {
      await signOut();
      closeModal();
      return;
    }

    const remBtn = e.target.closest('[data-auth-remove-email]');
    if (remBtn && currentUser && currentUser.isChairman) {
      const emailKey = remBtn.dataset.authRemoveEmail;
      try {
        await dbRequest(`auth/allowlist/${encodeURIComponent(emailKey)}`, 'DELETE');
        delete allowlistCache[emailKey];
        modalState.notice = `Removed ${fromEmailKey(emailKey)} from the allowlist.`;
        modalState.error = '';
      } catch (err) {
        modalState.error = `Could not remove email: ${err.message}`;
      }
      renderModal();
    }
  }

  async function handleModalSubmit(e) {
    const form = e.target.closest('[data-auth-form]');
    if (!form) return;
    e.preventDefault();
    const kind = form.dataset.authForm;
    const fd = new FormData(form);

    if (kind === 'magic-link') {
      const email = normalizeEmail(fd.get('email'));
      if (!email || !email.includes('@')) {
        modalState.error = 'Please enter a valid email address.';
        renderModal();
        return;
      }
      modalState.busy = true;
      modalState.error = '';
      modalState.magicSentTo = '';
      renderModal();
      try {
        const auth = await ensureFirebase();
        const continueUrl = `${window.location.origin}${window.location.pathname}`;
        await auth.sendSignInLinkToEmail(email, {
          url: continueUrl,
          handleCodeInApp: true
        });
        writeJsonStorage(PENDING_EMAIL_KEY, email);
        modalState.busy = false;
        modalState.magicSentTo = email;
      } catch (err) {
        modalState.busy = false;
        modalState.error = (err && err.message) ? err.message : 'Unable to send sign-in link right now.';
      }
      renderModal();
      return;
    }

    if (kind === 'complete-link') {
      const email = normalizeEmail(fd.get('email'));
      if (!email || !email.includes('@')) {
        modalState.error = 'Please enter the email address where you received the link.';
        renderModal();
        return;
      }
      modalState.busy = true;
      modalState.error = '';
      renderModal();
      try {
        const auth = await ensureFirebase();
        const result = await auth.signInWithEmailLink(email, modalState.pendingLinkUrl || window.location.href);
        writeJsonStorage(PENDING_EMAIL_KEY, null);
        cleanAuthUrl();
        modalState.busy = false;
        await resolveAttendeeForFirebaseUser(result.user);
        if (currentUser) closeModal();
        else {
          modalState.view = 'unlisted';
          renderModal();
        }
      } catch (err) {
        modalState.busy = false;
        modalState.error = (err && err.message) ? err.message : 'Could not verify that sign-in link.';
        renderModal();
      }
      return;
    }

    if (kind === 'admin-add-email' && currentUser && currentUser.isChairman) {
      const memberKey = String(fd.get('memberKey') || '').trim();
      const email = normalizeEmail(fd.get('email'));
      const member = confirmedRoster.find((p) => p.key === memberKey);
      if (!member || !email || !email.includes('@')) {
        modalState.error = 'Choose a confirmed Duff and enter a valid email address.';
        modalState.notice = '';
        renderModal();
        return;
      }
      const emailKey = toEmailKey(email);
      const record = {
        memberKey: member.key,
        name: member.name,
        email,
        addedAt: Date.now()
      };
      try {
        await dbRequest(`auth/allowlist/${encodeURIComponent(emailKey)}`, 'PUT', record);
        allowlistCache[emailKey] = record;
        modalState.error = '';
        modalState.notice = `Linked ${email} to ${member.name}!`;
      } catch (err) {
        modalState.error = `Could not save email: ${err.message}`;
      }
      renderModal();
      return;
    }

    if (kind === 'admin-bulk-import' && currentUser && currentUser.isChairman) {
      const raw = String(fd.get('bulk') || '');
      const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const emailRx = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
      let added = 0;
      let failed = 0;
      let lastWriteErr = '';
      const unmatched = [];

      for (const line of lines) {
        const emailMatch = line.match(emailRx);
        if (!emailMatch) continue;
        const email = normalizeEmail(emailMatch[0]);
        const rest = normalizeName(line.replace(emailMatch[0], ' ').replace(/[,\t;|]+/g, ' '));
        const matched = confirmedRoster.find((p) => {
          const norm = normalizeName(p.name);
          const first = norm.split(' ')[0];
          const last = norm.split(' ').slice(-1)[0];
          return rest.includes(norm) || (first && last && rest.includes(first) && rest.includes(last));
        });
        if (!matched) {
          unmatched.push(email);
          continue;
        }
        const emailKey = toEmailKey(email);
        const record = {
          memberKey: matched.key,
          name: matched.name,
          email,
          addedAt: Date.now()
        };
        try {
          await dbRequest(`auth/allowlist/${encodeURIComponent(emailKey)}`, 'PUT', record);
          allowlistCache[emailKey] = record;
          added++;
        } catch (err) {
          failed++;
          lastWriteErr = err && err.message ? err.message : 'Write failed';
        }
      }

      const errs = [];
      if (failed) errs.push(`Could not save ${failed} email(s): ${lastWriteErr}`);
      if (unmatched.length) errs.push(`Could not match ${unmatched.length} email(s) to a confirmed name: ${unmatched.join(', ')}`);
      modalState.error = errs.join(' · ');
      modalState.notice = added ? `Successfully linked ${added} confirmed attendee email${added === 1 ? '' : 's'}!` : (errs.length ? '' : 'No email addresses found in the pasted text.');
      renderModal();
    }
  }

  function cleanAuthUrl() {
    try {
      const clean = `${window.location.pathname}${window.location.hash || ''}`;
      window.history.replaceState(null, '', clean);
    } catch (_) {}
  }

  // ---------- Global Delegation ----------
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-auth-open]');
    if (!trigger) return;
    e.preventDefault();
    openModal({
      reason: trigger.dataset.authReason || '',
      tab: trigger.dataset.authTab || ''
    });
  });

  // ---------- Public API (used by Charter, Field, History, & future Scoring/Potluck) ----------
  window.DUFFS_AUTH = {
    getUser: () => (currentUser ? Object.assign({}, currentUser) : null),
    isSignedIn: () => Boolean(currentUser),
    isChairman: () => Boolean(currentUser && currentUser.isChairman),
    matchesName,
    toMemberKey,
    openModal,
    signOut,
    refreshUI: updateNavButtons,
    getDbUrl,
    dbRequest,
    onChange(fn) {
      if (typeof fn !== 'function') return () => {};
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };

  async function init() {
    loadCachedSession();
    injectNavButton();
    notifyListeners();
    loadRoster();

    if (window.location.protocol === 'file:') return;

    try {
      const auth = await ensureFirebase();

      // Complete Email Magic Link sign-in if the user just clicked an email link
      if (auth.isSignInWithEmailLink(window.location.href)) {
        const pendingEmail = readJsonStorage(PENDING_EMAIL_KEY, '');
        if (pendingEmail) {
          try {
            const res = await auth.signInWithEmailLink(pendingEmail, window.location.href);
            writeJsonStorage(PENDING_EMAIL_KEY, null);
            cleanAuthUrl();
            await resolveAttendeeForFirebaseUser(res.user);
            if (!currentUser && unverifiedEmail) {
              ensureModal();
              modalState.view = 'unlisted';
              renderModal();
              if (typeof modalEl.showModal === 'function' && !modalEl.open) modalEl.showModal();
            }
          } catch (err) {
            ensureModal();
            modalState.view = 'signin';
            modalState.error = err.message || 'That sign-in link expired. Request a fresh one below.';
            cleanAuthUrl();
            renderModal();
            if (typeof modalEl.showModal === 'function' && !modalEl.open) modalEl.showModal();
          }
        } else {
          // Opened magic link on a different device -> ask them to confirm email
          ensureModal();
          modalState.view = 'link-confirm';
          modalState.pendingLinkUrl = window.location.href;
          renderModal();
          if (typeof modalEl.showModal === 'function' && !modalEl.open) modalEl.showModal();
        }
      }

      // Handle redirect result (mobile Safari fallback)
      auth.getRedirectResult().catch(() => {});

      auth.onAuthStateChanged((fbUser) => {
        fbAuthUser = fbUser;
        if (resolveAuthSettled) resolveAuthSettled();
        resolveAttendeeForFirebaseUser(fbUser);
      });
    } catch (err) {
      if (resolveAuthSettled) resolveAuthSettled();
      console.warn('Firebase Auth init skipped:', err.message || err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
