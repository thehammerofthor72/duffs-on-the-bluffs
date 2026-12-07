(() => {
  const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRXcYZODAzOATS36jlPWGQGB6TVGTPRQTlWqbLIBe9VNq-qEX_K4JY-dv0LUft3fRfrY2uaRSVDinNN/pub?gid=1446350301&single=true&output=csv';
  const PAYMENTS_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRXcYZODAzOATS36jlPWGQGB6TVGTPRQTlWqbLIBe9VNq-qEX_K4JY-dv0LUft3fRfrY2uaRSVDinNN/pub?gid=551871353&single=true&output=csv';

  // Match any of the six Founding Members for a subtle badge linking to the Founders page
  const FOUNDER_MATCHERS = [
    /jeff\s+helget/i,
    /peter\s+griffin/i,
    /doug\s+moll/i,
    /(justin|jutty).*skyberg/i,
    /peter\s+larson/i,
    /kurt\s+bonham/i
  ];

  function normalizeName(name) {
    return String(name || '')
      .replace(/[\u2018\u2019]/g, "'")
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isFounder(name) {
    return FOUNDER_MATCHERS.some((rx) => rx.test(name));
  }

  function getFounderLabel(name) {
    return /jeff\s+helget/i.test(name) ? 'Founder and Chairman' : 'Founder';
  }

  // Build map of past participants from Squabbit history (plus any 2022–2023-only alumni if added)
  const ALUM_YEARS = new Map();
  if (window.DUFFS_HISTORY && Array.isArray(window.DUFFS_HISTORY.events)) {
    window.DUFFS_HISTORY.events.forEach((ev) => {
      (ev.players || []).forEach((p) => {
        const key = normalizeName(p.name);
        if (!key) return;
        if (!ALUM_YEARS.has(key)) ALUM_YEARS.set(key, []);
        ALUM_YEARS.get(key).push(ev.year);
      });
    });
  }

  function getAlumYears(name) {
    const key = normalizeName(name);
    if (ALUM_YEARS.has(key)) return [...ALUM_YEARS.get(key)].sort((a, b) => a - b);
    // Match Justin "Jutty" Skyberg nickname variant across Form & Squabbit
    if (/^(justin|jutty).*skyberg$/i.test(key)) {
      const years = ALUM_YEARS.get('justin skyberg') || [];
      return [...years].sort((a, b) => a - b);
    }
    return isFounder(name) ? [2022] : null;
  }

  // RFC-4180 compliant CSV parser (handles quoted commas and escaped quotes)
  function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field.trim());
        field = '';
      } else if (ch === '\r') {
        if (text[i + 1] === '\n') i++;
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = '';
      } else if (ch === '\n') {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = '';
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

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function classifyAttending(raw) {
    const val = (raw || '').trim();
    if (/^yes\b/i.test(val)) return 'yes';
    if (/^no\b/i.test(val)) return 'no';
    if (/^maybe\b/i.test(val)) return 'maybe';
    return val ? 'other' : 'unknown';
  }

  function classifyExhibition(raw) {
    const val = (raw || '').trim();
    if (/^yes\b/i.test(val)) {
      return { key: 'yes', label: 'Exhibition Round', detail: val };
    }
    if (/^sort\s*of\b/i.test(val)) {
      return { key: 'unsanctioned', label: 'Unsanctioned Exhibition', detail: val };
    }
    return { key: 'no', label: 'Main Event Only', detail: val || 'Main Event only' };
  }

  function renderRoster(records) {
    const root = document.getElementById('roster-app');
    if (!root) return;

    // Deduplicate by normalized name, keeping each person's most recent submission
    const latestByName = new Map();
    records.forEach((rec) => {
      const key = rec.name.toLowerCase().replace(/\s+/g, ' ').trim();
      if (!key) return;
      latestByName.set(key, rec);
    });

    const entries = Array.from(latestByName.values());
    const confirmed = entries.filter((e) => e.attending === 'yes');
    const tentative = entries.filter((e) => e.attending === 'maybe' || e.attending === 'other');
    const declined = entries.filter((e) => e.attending === 'no');

    const exhibitionCount = confirmed.filter((e) => e.exhibition.key === 'yes').length;
    const unsanctionedCount = confirmed.filter((e) => e.exhibition.key === 'unsanctioned').length;

    const statConfirmed = document.getElementById('stat-confirmed');
    const statExhibition = document.getElementById('stat-exhibition');
    const statUnsanctioned = document.getElementById('stat-unsanctioned');
    if (statConfirmed) statConfirmed.textContent = String(confirmed.length);
    if (statExhibition) statExhibition.textContent = String(exhibitionCount);
    if (statUnsanctioned) statUnsanctioned.textContent = String(unsanctionedCount);

    let html = '';

    if (confirmed.length) {
      const items = confirmed.map((entry) => {
        const founderPill = isFounder(entry.name)
          ? `<a class="founder-tag" href="./founders.html">${getFounderLabel(entry.name)}</a>`
          : '';
        const alumYears = getAlumYears(entry.name);
        const alumTitle = alumYears && alumYears.length
          ? `Played in ${alumYears.join(', ')}`
          : 'Previous Duffs participant';
        const alumPill = alumYears
          ? `<a class="alum-tag" href="./history.html" title="${escapeHtml(alumTitle)}">Duffs Alum</a>`
          : '';
        const tagsHtml = (founderPill || alumPill)
          ? `<div class="roster-tags">${founderPill}${alumPill}</div>`
          : '';
        const exhibClass = `exhib-pill exhib-${entry.exhibition.key}`;
        return `
          <li class="roster-row">
            <div class="roster-main">
              <span class="roster-name">${escapeHtml(entry.name)}</span>
              ${tagsHtml}
            </div>
            <span class="${exhibClass}" title="${escapeHtml(entry.exhibition.detail)}">${escapeHtml(entry.exhibition.label)}</span>
          </li>
        `;
      }).join('');

      html += `
        <article class="panel roster-panel">
          <div class="roster-panel-head">
            <h3>Confirmed Field</h3>
            <span class="roster-count">${confirmed.length} ${confirmed.length === 1 ? 'Duff' : 'Duffs'}</span>
          </div>
          <ul class="roster-list" role="list">${items}</ul>
        </article>
      `;
    } else {
      html += `
        <article class="panel roster-panel">
          <p class="roster-empty">No confirmed registrations yet—be the first to lock in your spot!</p>
        </article>
      `;
    }

    if (tentative.length) {
      const items = tentative.map((entry) => `
        <li class="roster-row">
          <div class="roster-main">
            <span class="roster-name">${escapeHtml(entry.name)}</span>
          </div>
          <span class="exhib-pill exhib-maybe">Tentative</span>
        </li>
      `).join('');

      html += `
        <article class="panel roster-panel roster-secondary">
          <div class="roster-panel-head">
            <h3>On the Fence</h3>
            <span class="roster-count">${tentative.length}</span>
          </div>
          <ul class="roster-list" role="list">${items}</ul>
        </article>
      `;
    }

    if (declined.length) {
      const items = declined.map((entry) => `
        <li class="roster-regret">${escapeHtml(entry.name)}</li>
      `).join('');

      html += `
        <article class="panel roster-panel roster-regrets">
          <div class="roster-panel-head">
            <h3>Unable to Attend</h3>
            <span class="roster-count">${declined.length}</span>
          </div>
          <p class="roster-regrets-note">Regretfully missing 2027 (with great pain and no small amount of shame).</p>
          <ul class="regrets-list" role="list">${items}</ul>
        </article>
      `;
    }

    root.innerHTML = html;
  }

  async function initRoster() {
    const root = document.getElementById('roster-app');
    if (!root) return;

    try {
      const res = await fetch(CSV_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const rows = parseCSV(text);

      // Skip header row (row 0); columns are [Name, Attending, Exhibition Round]
      const dataRows = rows.slice(1);
      const records = dataRows
        .filter((r) => r[0])
        .map((r) => ({
          name: r[0],
          attending: classifyAttending(r[1]),
          exhibition: classifyExhibition(r[2])
        }));

      renderRoster(records);
    } catch (err) {
      console.warn('Could not load attendee roster:', err);
      root.innerHTML = `
        <article class="panel roster-panel">
          <p class="roster-empty">Unable to load the live roster right now. Try refreshing in a moment, or use the registration button above to RSVP.</p>
        </article>
      `;
    }
  }

  // ---------- Payment Tracker ----------
  function parseMoney(raw) {
    const str = String(raw || '').trim();
    if (!str || /^(-|n\/?a)$/i.test(str)) return { kind: 'none', amount: 0 };
    if (/^tbd$/i.test(str)) return { kind: 'tbd', amount: 0 };
    const cleaned = str.replace(/[$,\s]/g, '');
    const num = Number(cleaned);
    if (!Number.isNaN(num)) {
      return num > 0 ? { kind: 'amount', amount: num } : { kind: 'none', amount: 0 };
    }
    return { kind: 'text', label: str, amount: 0 };
  }

  function isTruthyPaid(raw) {
    return /^(true|yes|paid|x|1)$/i.test(String(raw || '').trim());
  }

  function fmtDollars(n) {
    return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
  }

  function buildItemPill(label, owedRaw, paidRaw, alwaysShow) {
    const owed = parseMoney(owedRaw);
    const paid = isTruthyPaid(paidRaw);

    if (paid) {
      return `<span class="pay-item-pill pay-item-paid">${escapeHtml(label)}: Paid</span>`;
    }
    if (owed.kind === 'amount') {
      return `<span class="pay-item-pill pay-item-due">${escapeHtml(label)}: ${fmtDollars(owed.amount)}</span>`;
    }
    if (owed.kind === 'tbd') {
      return `<span class="pay-item-pill pay-item-tbd">${escapeHtml(label)}: TBD</span>`;
    }
    if (owed.kind === 'text') {
      return `<span class="pay-item-pill pay-item-tbd">${escapeHtml(label)}: ${escapeHtml(owed.label)}</span>`;
    }
    if (alwaysShow) {
      return `<span class="pay-item-pill pay-item-none">${escapeHtml(label)}: &mdash;</span>`;
    }
    return '';
  }

  function renderPayments(rows) {
    const root = document.getElementById('payments-app');
    if (!root) return;

    const latestByName = new Map();
    rows.forEach((r) => {
      const key = normalizeName(r[0]);
      if (!key) return;
      latestByName.set(key, {
        name: r[0],
        entryOwed: r[1],
        entryPaid: r[2],
        lodgingOwed: r[3],
        lodgingPaid: r[4],
        swagOwed: r[5],
        swagPaid: r[6],
        balanceRaw: r[7]
      });
    });

    const entries = Array.from(latestByName.values());
    // Feed live overnight attendees (anyone with a non-zero/TBD Lodging entry) directly into Potluck
    const overnightFromSheet = entries
      .filter((e) => parseMoney(e.lodgingOwed).kind !== 'none' || isTruthyPaid(e.lodgingPaid))
      .map((e) => String(e.name || '').trim())
      .filter(Boolean);
    if (overnightFromSheet.length) {
      updatePotluckOvernightRoster(overnightFromSheet);
    }

    let paidUpCount = 0;
    let dueCount = 0;
    let entryPaidCount = 0;

    const itemsHtml = entries.map((e) => {
      const entryOwed = parseMoney(e.entryOwed);
      const lodgingOwed = parseMoney(e.lodgingOwed);
      const swagOwed = parseMoney(e.swagOwed);
      const entryPaid = isTruthyPaid(e.entryPaid);
      const lodgingPaid = isTruthyPaid(e.lodgingPaid);
      const swagPaid = isTruthyPaid(e.swagPaid);

      if (entryPaid) entryPaidCount++;

      // Compute balance cleanly (preferring Balance Due column if numeric, else summing unpaid items)
      const parsedBal = parseMoney(e.balanceRaw);
      const balance = parsedBal.kind === 'amount'
        ? parsedBal.amount
        : (entryPaid ? 0 : entryOwed.amount) + (lodgingPaid ? 0 : lodgingOwed.amount) + (swagPaid ? 0 : swagOwed.amount);

      const hasTbd = (!entryPaid && entryOwed.kind === 'tbd')
        || (!lodgingPaid && lodgingOwed.kind === 'tbd')
        || (!swagPaid && swagOwed.kind === 'tbd');

      if (balance > 0) dueCount++;
      else paidUpCount++;

      let statusPill = '';
      if (balance > 0) {
        statusPill = `<span class="exhib-pill pay-status-due">${fmtDollars(balance)} Due</span>`;
      } else if (hasTbd) {
        statusPill = '<span class="exhib-pill pay-status-current">Current · TBD</span>';
      } else {
        statusPill = '<span class="exhib-pill pay-status-paid">All Paid &#10003;</span>';
      }

      const detailPills = [
        buildItemPill('Entry', e.entryOwed, e.entryPaid, true),
        buildItemPill('Lodging', e.lodgingOwed, e.lodgingPaid, false),
        buildItemPill('SWAG', e.swagOwed, e.swagPaid, false)
      ].filter(Boolean).join('');

      return `
        <li class="roster-row">
          <div class="roster-main">
            <span class="roster-name">${escapeHtml(e.name)}</span>
            ${detailPills ? `<div class="roster-tags">${detailPills}</div>` : ''}
          </div>
          ${statusPill}
        </li>
      `;
    }).join('');

    const elPaidUp = document.getElementById('stat-paid-up');
    const elDue = document.getElementById('stat-balance-due');
    const elEntry = document.getElementById('stat-entry-paid');
    if (elPaidUp) elPaidUp.textContent = String(paidUpCount);
    if (elDue) elDue.textContent = String(dueCount);
    if (elEntry) elEntry.textContent = `${entryPaidCount} / ${entries.length}`;

    if (entries.length) {
      root.innerHTML = `
        <article class="panel roster-panel">
          <div class="roster-panel-head">
            <h3>Payment Status</h3>
            <span class="roster-count">${paidUpCount} of ${entries.length} Current</span>
          </div>
          <ul class="roster-list" role="list">${itemsHtml}</ul>
        </article>
      `;
    } else {
      root.innerHTML = `
        <article class="panel roster-panel">
          <p class="roster-empty">No payment entries yet.</p>
        </article>
      `;
    }
  }

  async function initPayments() {
    const root = document.getElementById('payments-app');
    if (!root) return;

    try {
      const res = await fetch(PAYMENTS_CSV_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const rows = parseCSV(text).slice(1).filter((r) => r[0]);
      renderPayments(rows);
    } catch (err) {
      console.warn('Could not load payment tracker:', err);
      root.innerHTML = `
        <article class="panel roster-panel">
          <p class="roster-empty">Unable to load the live payment tracker right now. Try refreshing in a moment, or use the PayPal / Cash App buttons above.</p>
        </article>
      `;
    }
  }

  // ---------- Banquet Potluck Signup (Firebase Realtime Database) ----------
  const POTLUCK_CATEGORIES = [
    'Main Dish',
    'Side Dish',
    'Appetizer / Snack',
    'Drinks / Libations',
    'Dessert',
    'Plates & Supplies'
  ];

  // Fallback overnight attendees if the live Google Sheet hasn't loaded yet
  const FALLBACK_OVERNIGHT_NAMES = [
    'Jeff Helget',
    'Luke Buer',
    "Josh O'Connor",
    'Doug Moll',
    'Jutty Skyberg',
    'Luke Sullivan',
    'Adam Feuring',
    'Peter Griffin',
    'Peter Larson'
  ];
  const POTLUCK_CLAIMS_CACHE_KEY = 'duffs-potluck-claims-cache-v2';
  const POTLUCK_ROSTER_CACHE_KEY = 'duffs-potluck-overnight-cache-v1';

  let potluckOvernightNames = loadCachedOvernightNames();
  let potluckClaimsByKey = loadCachedPotluckClaims();
  let potluckAttendees = [];
  let potluckRef = null;
  let potluckFirebaseReady = false;

  function encodeFirebaseKey(name) {
    return normalizeName(name)
      .replace(/[.#$\[\]\/]/g, '_')
      .replace(/\s+/g, '_');
  }

  function loadCachedOvernightNames() {
    try {
      const raw = JSON.parse(localStorage.getItem(POTLUCK_ROSTER_CACHE_KEY) || '[]');
      if (Array.isArray(raw) && raw.length) return raw;
    } catch (_) {}
    return [...FALLBACK_OVERNIGHT_NAMES];
  }

  function loadCachedPotluckClaims() {
    try {
      const raw = JSON.parse(localStorage.getItem(POTLUCK_CLAIMS_CACHE_KEY) || '{}');
      if (raw && typeof raw === 'object') return raw;
    } catch (_) {}
    return {};
  }

  function saveCachedPotluckClaims(claims) {
    try {
      localStorage.setItem(POTLUCK_CLAIMS_CACHE_KEY, JSON.stringify(claims || {}));
    } catch (_) {}
  }

  function updatePotluckOvernightRoster(names) {
    if (!Array.isArray(names) || !names.length) return;
    potluckOvernightNames = names;
    try {
      localStorage.setItem(POTLUCK_ROSTER_CACHE_KEY, JSON.stringify(names));
    } catch (_) {}
    rebuildAndRenderPotluck();
  }

  function rebuildAndRenderPotluck() {
    const byKey = new Map();
    potluckOvernightNames.forEach((rawName) => {
      const name = String(rawName || '').trim();
      if (!name) return;
      const key = encodeFirebaseKey(name);
      const claim = potluckClaimsByKey[key] || {};
      byKey.set(key, {
        name,
        category: claim.category || '',
        dish: claim.dish || '',
        notes: claim.notes || '',
        createdAt: claim.createdAt || 0
      });
    });

    // Include any claimed dish from Firebase even if the person isn't in the overnight list yet
    Object.entries(potluckClaimsByKey).forEach(([key, claim]) => {
      if (!claim || !claim.dish || byKey.has(key)) return;
      byKey.set(key, {
        name: claim.name || key,
        category: claim.category || '',
        dish: claim.dish || '',
        notes: claim.notes || '',
        createdAt: claim.createdAt || 0
      });
    });

    renderPotluck(Array.from(byKey.values()));
  }

  function setPotluckSyncBadge(state, label) {
    const pill = document.getElementById('potluck-sync-pill');
    if (!pill) return;
    pill.classList.remove('is-live', 'is-offline');
    if (state === 'live') pill.classList.add('is-live');
    else if (state === 'offline') pill.classList.add('is-offline');
    pill.textContent = label;
  }

  function syncPotluckFormForSelected(selectedName) {
    const nameEl = document.getElementById('potluck-name');
    const catEl = document.getElementById('potluck-category');
    const dishEl = document.getElementById('potluck-dish');
    const notesEl = document.getElementById('potluck-notes');
    const clearBtn = document.getElementById('potluck-clear');
    const submitBtn = document.getElementById('potluck-submit');
    if (!nameEl || !catEl || !dishEl || !notesEl) return;

    const match = potluckAttendees.find((a) => normalizeName(a.name) === normalizeName(selectedName));
    if (match && match.dish) {
      catEl.value = POTLUCK_CATEGORIES.includes(match.category) ? match.category : 'Main Dish';
      dishEl.value = match.dish;
      notesEl.value = match.notes || '';
      if (clearBtn) clearBtn.hidden = false;
      if (submitBtn) submitBtn.textContent = 'Update My Dish';
    } else {
      dishEl.value = '';
      notesEl.value = '';
      if (clearBtn) clearBtn.hidden = true;
      if (submitBtn) submitBtn.textContent = 'Save My Dish';
    }
  }

  function renderPotluck(list) {
    potluckAttendees = list;
    const root = document.getElementById('potluck-app');
    const nameSelect = document.getElementById('potluck-name');
    if (!root) return;

    const claimed = list.filter((a) => a.dish);
    const open = list.filter((a) => !a.dish);

    const elTotal = document.getElementById('stat-potluck-total');
    const elClaimed = document.getElementById('stat-potluck-claimed');
    const elOpen = document.getElementById('stat-potluck-open');
    if (elTotal) elTotal.textContent = String(list.length);
    if (elClaimed) elClaimed.textContent = String(claimed.length);
    if (elOpen) elOpen.textContent = String(open.length);

    if (nameSelect) {
      const prev = nameSelect.value;
      nameSelect.innerHTML = '<option value="">Select your name&hellip;</option>' +
        list.map((a) => {
          const suffix = a.dish ? ` (${a.category || 'Claimed'})` : '';
          return `<option value="${escapeHtml(a.name)}">${escapeHtml(a.name)}${escapeHtml(suffix)}</option>`;
        }).join('');
      if (prev && list.some((a) => a.name === prev)) {
        nameSelect.value = prev;
      }
      syncPotluckFormForSelected(nameSelect.value);
    }

    let html = '';

    // 1. Grouped Menu by Category
    if (claimed.length) {
      const groups = POTLUCK_CATEGORIES.map((cat) => ({
        cat,
        items: claimed.filter((a) => (a.category || 'Side Dish') === cat)
      })).filter((g) => g.items.length);

      const groupHtml = groups.map((g) => `
        <div class="potluck-cat-group">
          <h4 class="potluck-cat-heading">${escapeHtml(g.cat)} <small>(${g.items.length})</small></h4>
          <ul class="potluck-menu-list" role="list">
            ${g.items.map((a) => `
              <li class="potluck-menu-item">
                <div>
                  <strong class="potluck-dish-name">${escapeHtml(a.dish)}</strong>
                  ${a.notes ? `<p class="potluck-dish-notes">${escapeHtml(a.notes)}</p>` : ''}
                </div>
                <span class="potluck-dish-owner">${escapeHtml(a.name)}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      `).join('');

      html += `
        <article class="panel roster-panel">
          <div class="roster-panel-head">
            <h3>On the Menu</h3>
            <span class="roster-count">${claimed.length} ${claimed.length === 1 ? 'Dish' : 'Dishes'}</span>
          </div>
          <div class="potluck-menu-groups">${groupHtml}</div>
        </article>
      `;
    }

    // 2. Full Overnight Lodging Roster (tap any person to claim/edit)
    const rosterItems = list.map((a) => {
      const pill = a.dish
        ? `<span class="exhib-pill exhib-yes">${escapeHtml(a.category || 'Claimed')}</span>`
        : '<span class="exhib-pill exhib-no">Unclaimed</span>';
      const sub = a.dish
        ? `<div class="roster-tags"><span class="potluck-row-dish">${escapeHtml(a.dish)}</span></div>`
        : '';
      return `
        <li class="roster-row potluck-roster-row" data-potluck-pick="${escapeHtml(a.name)}" tabindex="0" role="button">
          <div class="roster-main">
            <span class="roster-name">${escapeHtml(a.name)}</span>
            ${sub}
          </div>
          ${pill}
        </li>
      `;
    }).join('');

    html += `
      <article class="panel roster-panel">
        <div class="roster-panel-head">
          <h3>Overnight Lodging Roster</h3>
          <span class="roster-count">${list.length} Overnight</span>
        </div>
        <ul class="roster-list" role="list">${rosterItems}</ul>
      </article>
    `;

    root.innerHTML = html;

    root.querySelectorAll('[data-potluck-pick]').forEach((row) => {
      const pick = () => {
        const chosen = row.dataset.potluckPick;
        const select = document.getElementById('potluck-name');
        const dishInput = document.getElementById('potluck-dish');
        const card = document.getElementById('potluck-form-card');
        if (select) {
          select.value = chosen;
          syncPotluckFormForSelected(chosen);
        }
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (dishInput) dishInput.focus({ preventScroll: true });
      };
      row.addEventListener('click', pick);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pick();
        }
      });
    });
  }

  function initPotluckFirebase() {
    const cfg = window.DUFFS_LIVE_CONFIG || {};
    const fbCfg = cfg.firebase || {};
    if (!fbCfg.databaseURL || !window.firebase || !window.firebase.database) {
      setPotluckSyncBadge('offline', 'Offline · Local');
      return false;
    }

    try {
      if (!window.firebase.apps || !window.firebase.apps.length) {
        window.firebase.initializeApp(fbCfg);
      }
      const db = window.firebase.database();
      const room = String(cfg.potluckEventId || 'duffs2027').replace(/[^a-zA-Z0-9_-]/g, '');
      potluckRef = db.ref(`potluck/${room}`);
      potluckFirebaseReady = true;

      db.ref('.info/connected').on('value', (snap) => {
        if (snap.val()) setPotluckSyncBadge('live', 'Live Sync');
        else setPotluckSyncBadge('offline', 'Reconnecting…');
      });

      potluckRef.on('value', (snap) => {
        const raw = snap.val() || {};
        const nextClaims = {};
        Object.entries(raw).forEach(([key, val]) => {
          if (val && typeof val === 'object' && val.dish) {
            nextClaims[key] = {
              name: String(val.name || '').trim(),
              category: String(val.category || '').trim(),
              dish: String(val.dish || '').trim(),
              notes: String(val.notes || '').trim(),
              createdAt: Number(val.createdAt) || 0
            };
          }
        });
        potluckClaimsByKey = nextClaims;
        saveCachedPotluckClaims(nextClaims);
        rebuildAndRenderPotluck();
      });

      return true;
    } catch (err) {
      console.warn('Potluck Firebase init failed:', err);
      setPotluckSyncBadge('offline', 'Offline · Local');
      return false;
    }
  }

  function initPotluck() {
    const form = document.getElementById('potluck-form');
    const nameSelect = document.getElementById('potluck-name');
    const clearBtn = document.getElementById('potluck-clear');
    const statusEl = document.getElementById('potluck-status');
    const banner = document.getElementById('potluck-mode-banner');
    if (!form) return;

    if (nameSelect) {
      nameSelect.addEventListener('change', () => {
        if (statusEl) statusEl.textContent = '';
        syncPotluckFormForSelected(nameSelect.value);
      });
    }

    async function submitPotluck(action) {
      const name = document.getElementById('potluck-name').value.trim();
      const category = document.getElementById('potluck-category').value;
      const dish = document.getElementById('potluck-dish').value.trim();
      const notes = document.getElementById('potluck-notes').value.trim();
      const submitBtn = document.getElementById('potluck-submit');

      if (!name) {
        if (statusEl) statusEl.textContent = 'Please select your name first.';
        return;
      }
      if (action === 'save' && !dish) {
        if (statusEl) statusEl.textContent = 'Please enter what you are bringing.';
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (clearBtn) clearBtn.disabled = true;
      if (statusEl) statusEl.textContent = action === 'clear' ? 'Clearing…' : 'Saving…';

      const key = encodeFirebaseKey(name);
      try {
        if (potluckFirebaseReady && potluckRef) {
          if (action === 'clear') {
            await potluckRef.child(key).remove();
          } else {
            await potluckRef.child(key).set({
              name: name.slice(0, 60),
              category: category.slice(0, 40),
              dish: dish.slice(0, 120),
              notes: notes.slice(0, 200),
              createdAt: Date.now()
            });
          }
          if (statusEl) {
            statusEl.textContent = action === 'clear'
              ? `Cleared entry for ${name}.`
              : `Saved live! ${name} is bringing ${dish}.`;
          }
        } else {
          if (action === 'clear') {
            delete potluckClaimsByKey[key];
          } else {
            potluckClaimsByKey[key] = { name, category, dish, notes, createdAt: Date.now() };
          }
          saveCachedPotluckClaims(potluckClaimsByKey);
          rebuildAndRenderPotluck();
          if (statusEl) {
            statusEl.textContent = action === 'clear'
              ? `Cleared locally for ${name}.`
              : `Saved locally! Reconnect to sync across devices.`;
          }
        }
      } catch (err) {
        console.warn('Potluck save failed:', err);
        if (statusEl) statusEl.textContent = err.message || 'Could not save right now—please try again.';
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (clearBtn) clearBtn.disabled = false;
      }
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitPotluck('save');
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => submitPotluck('clear'));
    }

    // Render cached data immediately, then attach live Firebase listener
    rebuildAndRenderPotluck();
    const ok = initPotluckFirebase();
    if (!ok && banner) {
      banner.hidden = false;
      banner.innerHTML = '<span><strong>Offline Mode:</strong> Live sync is unavailable right now. Changes save locally in this browser.</span>';
    }
  }

  function initViewTabs() {
    const tabs = Array.from(document.querySelectorAll('[data-view-tab]'));
    const panels = {
      roster: document.getElementById('panel-roster'),
      payments: document.getElementById('panel-payments'),
      potluck: document.getElementById('panel-potluck')
    };
    const titles = {
      roster: 'Confirmed Attendees',
      payments: 'Payment Tracker',
      potluck: 'Banquet Potluck'
    };
    const heading = document.getElementById('attendees-heading');
    if (!tabs.length || !panels.roster) return;

    function selectView(view, updateHash) {
      const activeView = panels[view] ? view : 'roster';
      Object.entries(panels).forEach(([key, el]) => {
        if (el) el.hidden = key !== activeView;
      });
      if (heading) heading.textContent = titles[activeView];

      tabs.forEach((btn) => {
        const active = btn.dataset.viewTab === activeView;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      if (updateHash) {
        const nextHash = `#${activeView}`;
        if (window.location.hash !== nextHash) {
          history.replaceState(null, '', nextHash);
        }
      }
    }

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => selectView(btn.dataset.viewTab, true));
    });

    function viewFromHash() {
      if (window.location.hash === '#payments') return 'payments';
      if (window.location.hash === '#potluck') return 'potluck';
      return 'roster';
    }

    selectView(viewFromHash(), false);

    window.addEventListener('hashchange', () => {
      selectView(viewFromHash(), false);
    });
  }

  initViewTabs();
  initRoster();
  initPayments();
  initPotluck();
})();
