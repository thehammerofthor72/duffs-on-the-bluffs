(() => {
  // ---------- 1. Days-to-Tee-Off Countdown ----------
  function initCountdown() {
    const el = document.getElementById('hero-countdown');
    if (!el) return;

    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    const todayUtc = Date.UTC(Number(map.year), Number(map.month) - 1, Number(map.day));
    const startUtc = Date.UTC(2027, 4, 23); // May 23, 2027
    const endUtc = Date.UTC(2027, 4, 24);   // May 24, 2027

    const daysUntil = Math.round((startUtc - todayUtc) / 86400000);

    if (daysUntil > 1) {
      el.textContent = `${daysUntil} days to tee-off`;
      el.hidden = false;
    } else if (daysUntil === 1) {
      el.textContent = '1 day to tee-off!';
      el.hidden = false;
    } else if (todayUtc <= endUtc) {
      el.textContent = 'Tournament Weekend!';
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  }

  // ---------- 2. Interactive Packing Checklist (Attendee-Gated + Firebase Sync) ----------
  function initPackingChecklist() {
    const list = document.getElementById('packing-list');
    const meta = document.getElementById('packing-meta');
    if (!list) return;

    const LEGACY_STORAGE_KEY = 'duffs-packing-2027-v1';
    const items = Array.from(list.querySelectorAll('li:not(.packing-group)'));
    const groups = Array.from(list.querySelectorAll('li.packing-group'));
    if (!items.length) return;

    const itemDefs = items.map((li, idx) => ({
      li,
      id: `pack-item-${idx}`,
      label: li.textContent.trim()
    }));
    const validLabels = new Set(itemDefs.map((d) => d.label));

    // Create a subtle read-only prompt bar above the list for public visitors
    let authBar = document.getElementById('packing-auth-bar');
    if (!authBar) {
      authBar = document.createElement('div');
      authBar.id = 'packing-auth-bar';
      authBar.className = 'packing-auth-bar';
      authBar.innerHTML = `
        <span>Public read-only view &middot; Confirmed 2027 Duffs can sign in to check off items &amp; sync across devices.</span>
        <button type="button" class="packing-auth-btn" data-auth-open data-auth-reason="Sign in as a confirmed Duff to check off your packing list &amp; sync across your phone and computer.">Duff Sign In &rarr;</button>
      `;
      list.parentNode.insertBefore(authBar, list);
    }

    let checkedSet = new Set();
    let syncState = ''; // '' | 'saving' | 'synced' | 'local'
    let saveTimer = null;
    let activeUserKey = null;

    function getUserStorageKey(userKey) {
      return `duffs-packing-2027-${userKey}`;
    }

    function readLocalList(storageKey) {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        if (Array.isArray(saved)) return saved.filter((k) => validLabels.has(k));
      } catch (_) {}
      return [];
    }

    function writeLocalList(userKey, arr) {
      try {
        localStorage.setItem(getUserStorageKey(userKey), JSON.stringify(arr));
      } catch (_) {}
    }

    async function pushToCloud(userKey) {
      const auth = window.DUFFS_AUTH;
      if (!auth || !auth.dbRequest || !auth.getDbUrl()) {
        syncState = 'local';
        updateProgress();
        return;
      }
      const eventId = (window.DUFFS_LIVE_CONFIG && window.DUFFS_LIVE_CONFIG.eventId) || 'duffs2027';
      const arr = Array.from(checkedSet);
      syncState = 'saving';
      updateProgress();
      try {
        await auth.dbRequest(`packing/${encodeURIComponent(eventId)}/${encodeURIComponent(userKey)}`, 'PUT', {
          items: arr,
          updatedAt: Date.now()
        });
        if (activeUserKey === userKey) {
          syncState = 'synced';
          updateProgress();
        }
      } catch (_) {
        if (activeUserKey === userKey) {
          syncState = 'local';
          updateProgress();
        }
      }
    }

    function scheduleSave() {
      if (!activeUserKey) return;
      const userKey = activeUserKey;
      writeLocalList(userKey, Array.from(checkedSet));
      if (saveTimer) window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => pushToCloud(userKey), 280);
    }

    function updateProgress() {
      const user = window.DUFFS_AUTH ? window.DUFFS_AUTH.getUser() : null;

      groups.forEach((grp) => {
        const subItems = Array.from(grp.querySelectorAll('.packing-sublist > li'));
        const badge = grp.querySelector('[data-group-count]');
        if (!badge) return;
        if (!user) {
          badge.textContent = `${subItems.length} items`;
          badge.classList.remove('is-done');
          return;
        }
        const subDone = subItems.filter((li) => li.classList.contains('is-checked')).length;
        badge.textContent = `${subDone}/${subItems.length}`;
        badge.classList.toggle('is-done', subDone === subItems.length && subItems.length > 0);
      });

      if (!meta) return;

      if (!user) {
        meta.innerHTML = `<button type="button" class="packing-signin-pill" data-auth-open data-auth-reason="Sign in as a confirmed Duff to check off your packing list &amp; sync across your phone and computer.">Sign in to check off</button>`;
        return;
      }

      const done = checkedSet.size;
      const total = itemDefs.length;
      const statusText = done === total
        ? `${done} / ${total} packed — ready to roll!`
        : `${done} / ${total} packed`;
      const syncChip = syncState === 'synced'
        ? '<span class="packing-sync-chip is-synced" title="Synced to your Duff profile across devices">Synced &#10003;</span>'
        : syncState === 'saving'
          ? '<span class="packing-sync-chip">Syncing&hellip;</span>'
          : '';
      const resetHtml = done > 0
        ? '<button type="button" class="packing-reset" id="packing-reset">Reset</button>'
        : '';
      meta.innerHTML = `<span class="packing-progress${done === total ? ' is-done' : ''}">${statusText}</span>${syncChip}${resetHtml}`;

      const resetBtn = document.getElementById('packing-reset');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          checkedSet.clear();
          list.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
            cb.checked = false;
            cb.closest('li').classList.remove('is-checked');
          });
          scheduleSave();
          updateProgress();
        });
      }
    }

    function renderReadOnly() {
      activeUserKey = null;
      syncState = '';
      checkedSet = new Set();
      list.classList.remove('is-interactive');
      list.classList.add('is-readonly');
      if (authBar) authBar.hidden = false;

      itemDefs.forEach(({ li, label }) => {
        li.classList.remove('is-checked');
        li.textContent = label;
      });
      updateProgress();
    }

    async function renderInteractiveForUser(user) {
      activeUserKey = user.key;
      syncState = '';
      list.classList.remove('is-readonly');
      list.classList.add('is-interactive');
      if (authBar) authBar.hidden = true;

      // Immediately hydrate from per-user local cache (or legacy pre-login list on first sign-in)
      const userLocal = readLocalList(getUserStorageKey(user.key));
      const legacyLocal = userLocal.length ? [] : readLocalList(LEGACY_STORAGE_KEY);
      checkedSet = new Set(userLocal.length ? userLocal : legacyLocal);

      function applyCheckboxes() {
        itemDefs.forEach(({ li, id, label }) => {
          const isChecked = checkedSet.has(label);
          li.textContent = '';
          li.classList.toggle('is-checked', isChecked);

          const labelEl = document.createElement('label');
          labelEl.className = 'pack-check';
          labelEl.htmlFor = id;

          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.id = id;
          cb.checked = isChecked;

          const span = document.createElement('span');
          span.textContent = label;

          cb.addEventListener('change', () => {
            if (cb.checked) {
              checkedSet.add(label);
              li.classList.add('is-checked');
            } else {
              checkedSet.delete(label);
              li.classList.remove('is-checked');
            }
            scheduleSave();
            updateProgress();
          });

          labelEl.appendChild(cb);
          labelEl.appendChild(span);
          li.appendChild(labelEl);
        });
        updateProgress();
      }

      applyCheckboxes();

      // Sync with Firebase RTDB for cross-device persistence
      const auth = window.DUFFS_AUTH;
      if (auth && auth.dbRequest && auth.getDbUrl()) {
        const eventId = (window.DUFFS_LIVE_CONFIG && window.DUFFS_LIVE_CONFIG.eventId) || 'duffs2027';
        try {
          const remote = await auth.dbRequest(`packing/${encodeURIComponent(eventId)}/${encodeURIComponent(user.key)}`, 'GET');
          if (activeUserKey !== user.key) return;
          if (remote && Array.isArray(remote.items)) {
            checkedSet = new Set(remote.items.filter((k) => validLabels.has(k)));
            writeLocalList(user.key, Array.from(checkedSet));
            syncState = 'synced';
            applyCheckboxes();
          } else if (checkedSet.size > 0) {
            // First sign-in with local/legacy checks -> seed cloud automatically
            await pushToCloud(user.key);
          } else {
            syncState = 'synced';
            updateProgress();
          }
        } catch (_) {
          if (activeUserKey === user.key) {
            syncState = 'local';
            updateProgress();
          }
        }
      }
    }

    function syncAuthMode(user) {
      if (user && user.key) renderInteractiveForUser(user);
      else renderReadOnly();
    }

    syncAuthMode(window.DUFFS_AUTH ? window.DUFFS_AUTH.getUser() : null);
    if (window.DUFFS_AUTH && window.DUFFS_AUTH.onChange) {
      window.DUFFS_AUTH.onChange(syncAuthMode);
    }
  }

  // ---------- 3. Lightweight Inline YouTube Course Tour Embeds ----------
  function initCourseTourEmbeds() {
    const canEmbed = window.location.protocol === 'https:' || window.location.protocol === 'http:';
    if (!canEmbed) return; // On local file:// preview, let click open YouTube directly to avoid Error 153

    document.querySelectorAll('.yt-embed[data-yt-id]').forEach((box) => {
      const facade = box.querySelector('.yt-facade');
      const id = box.dataset.ytId;
      const title = box.dataset.ytTitle || 'Course Tour video';
      if (!facade || !id) return;

      facade.addEventListener('click', (e) => {
        e.preventDefault();
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
        iframe.title = title;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.allowFullscreen = true;
        box.innerHTML = '';
        box.appendChild(iframe);
      });
    });
  }

  // ---------- 4. Live Red Wing Exhibition Round Participants ----------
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

  async function initExhibitionRoster() {
    const body = document.getElementById('exhibition-roster-body');
    const countEl = document.getElementById('exhibition-roster-count');
    if (!body) return;

    const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRXcYZODAzOATS36jlPWGQGB6TVGTPRQTlWqbLIBe9VNq-qEX_K4JY-dv0LUft3fRfrY2uaRSVDinNN/pub?gid=1446350301&single=true&output=csv';

    try {
      const res = await fetch(CSV_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const rows = parseCSV(text).slice(1).filter((r) => r[0]);

      // Deduplicate by normalized name, keeping each person's latest submission (same as The Field)
      const latest = new Map();
      rows.forEach((r) => {
        const key = r[0].toLowerCase().replace(/\s+/g, ' ').trim();
        if (!key) return;
        latest.set(key, {
          name: r[0],
          attending: /^yes\b/i.test((r[1] || '').trim()),
          redWing: /^yes\b/i.test((r[2] || '').trim())
        });
      });

      const participants = Array.from(latest.values())
        .filter((p) => p.attending && p.redWing)
        .map((p) => p.name);

      if (countEl) {
        countEl.textContent = `${participants.length} ${participants.length === 1 ? 'Duff' : 'Duffs'}`;
        countEl.hidden = false;
      }

      if (!participants.length) {
        body.innerHTML = '<p class="exhibition-roster-msg">No confirmed Red Wing Golf Course signups yet &mdash; RSVP on <a href="./attendees.html">The Field</a>.</p>';
        return;
      }

      const renderExhibitionPills = () => {
        const isYou = (name) => Boolean(window.DUFFS_AUTH && window.DUFFS_AUTH.matchesName(name));
        body.innerHTML = `
          <ul class="exhibition-roster-list" role="list">
            ${participants.map((name) => `<li${isYou(name) ? ' class="is-you"' : ''}>${escapeHtml(name)}${isYou(name) ? ' <span class="you-pill-mini">You</span>' : ''}</li>`).join('')}
          </ul>
        `;
      };

      renderExhibitionPills();
      if (window.DUFFS_AUTH && window.DUFFS_AUTH.onChange) {
        window.DUFFS_AUTH.onChange(renderExhibitionPills);
      }
    } catch (err) {
      console.warn('Could not load Red Wing exhibition participants:', err);
      const isFile = window.location.protocol === 'file:';
      body.innerHTML = isFile
        ? '<p class="exhibition-roster-msg">Live participant list syncs automatically on <strong>duffs.app</strong> (browser blocks Google Sheets on local file preview) &mdash; see <a href="./attendees.html">The Field</a>.</p>'
        : '<p class="exhibition-roster-msg">Unable to load the live list right now &mdash; check <a href="./attendees.html">The Field</a>.</p>';
    }
  }

  // ---------- 5. Live Overnight Lodging Headcount ----------
  function needsLodging(owedRaw, paidRaw) {
    if (/^(true|yes|paid|x|1)$/i.test(String(paidRaw || '').trim())) return true;
    const str = String(owedRaw || '').trim();
    if (!str || /^(-|n\/?a|no|none|false)$/i.test(str)) return false;
    if (/^tbd$/i.test(str)) return true;
    const cleaned = str.replace(/[$,\s]/g, '');
    const num = Number(cleaned);
    if (!Number.isNaN(num)) return num > 0;
    return true;
  }

  async function initLodgingCounter() {
    const numEl = document.getElementById('lodging-counter-num');
    const labelEl = document.getElementById('lodging-counter-label');
    const subEl = document.getElementById('lodging-counter-sub');
    if (!numEl || !labelEl || !subEl) return;

    const PAYMENTS_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRXcYZODAzOATS36jlPWGQGB6TVGTPRQTlWqbLIBe9VNq-qEX_K4JY-dv0LUft3fRfrY2uaRSVDinNN/pub?gid=551871353&single=true&output=csv';

    try {
      const res = await fetch(PAYMENTS_CSV_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const rows = parseCSV(text).slice(1).filter((r) => r[0]);

      const latest = new Map();
      rows.forEach((r) => {
        const key = String(r[0]).replace(/[\u2018\u2019]/g, "'").toLowerCase().replace(/\s+/g, ' ').trim();
        if (!key) return;
        latest.set(key, {
          name: r[0],
          lodging: needsLodging(r[3], r[4])
        });
      });

      const entries = Array.from(latest.values());
      const overnightCount = entries.filter((e) => e.lodging).length;

      numEl.textContent = String(overnightCount);
      labelEl.textContent = overnightCount === 1 ? 'Duff Staying Overnight' : 'Duffs Staying Overnight';
      subEl.textContent = entries.length
        ? `of ${entries.length} confirmed · Needs lodging`
        : 'Confirmed needing lodging';

      updateLodgingCapacityPills(overnightCount);
      updateLodgingCostBoxes(overnightCount);
    } catch (err) {
      console.warn('Could not load overnight lodging headcount:', err);
      const isFile = window.location.protocol === 'file:';
      numEl.textContent = '—';
      labelEl.textContent = 'Duffs Staying Overnight';
      subEl.textContent = isFile
        ? 'Syncs live on duffs.app'
        : 'View current count on The Field';
      updateLodgingCostBoxes(0);
    }
  }

  function formatUsd(n) {
    return `$${Math.round(n).toLocaleString('en-US')}`;
  }

  function updateLodgingCostBoxes(overnightCount) {
    document.querySelectorAll('[data-lodging-cost]').forEach((box) => {
      const total = Number(box.dataset.lodgingCost);
      const cap = Number(box.dataset.lodgingCap) || 0;
      const basis = box.dataset.lodgingBasis || 'Est. total incl. tax';
      if (!total || Number.isNaN(total)) return;

      const curValEl = box.querySelector('[data-cost-current]');
      const curLblEl = box.querySelector('[data-cost-current-label]');
      const maxValEl = box.querySelector('[data-cost-max]');
      const maxLblEl = box.querySelector('[data-cost-max-label]');
      const subEl = box.querySelector('.lodging-cost-sub');
      const totalEl = box.querySelector('.lodging-cost-total');
      if (totalEl) totalEl.textContent = `~${formatUsd(total)} total`;

      if (cap > 0) {
        if (maxValEl) maxValEl.textContent = `~${formatUsd(total / cap)}`;
        if (maxLblEl) maxLblEl.textContent = `at ${cap} max`;
      }

      box.classList.remove('is-over-cap');

      if (overnightCount > 0) {
        const isOver = cap > 0 && overnightCount > cap;
        if (isOver) {
          box.classList.add('is-over-cap');
          if (curValEl) curValEl.textContent = 'Over cap';
          if (curLblEl) curLblEl.textContent = `${overnightCount} overnight (max ${cap})`;
          if (subEl) subEl.textContent = `Exceeds ${cap}-person limit · ${basis}`;
        } else {
          if (curValEl) curValEl.textContent = `~${formatUsd(total / overnightCount)}`;
          if (curLblEl) curLblEl.textContent = `at ${overnightCount} overnight`;
          if (subEl) subEl.textContent = basis;
        }
      } else {
        if (curValEl) curValEl.textContent = '—';
        if (curLblEl) curLblEl.textContent = 'current split';
        if (subEl) subEl.textContent = `${basis} · Live split syncs from RSVPs`;
      }
    });
  }

  function updateLodgingCapacityPills(overnightCount) {
    document.querySelectorAll('[data-lodging-cap]').forEach((pill) => {
      const cap = Number(pill.dataset.lodgingCap);
      if (!cap || Number.isNaN(cap)) return;

      const ratio = overnightCount / cap;
      const pct = Math.max(0, Math.min(100, ratio * 100));
      const pctRound = Math.round(ratio * 100);
      const remaining = cap - overnightCount;

      pill.style.setProperty('--cap-pct', `${pct.toFixed(1)}%`);
      pill.classList.remove('is-roomy', 'is-near', 'is-full', 'is-over');

      let stateClass = 'is-roomy';
      let label = `Sleeps up to ${cap} · ${overnightCount}/${cap}`;
      let tip = `${overnightCount} of ${cap} spots filled (${pctRound}% capacity · ${remaining} ${remaining === 1 ? 'spot' : 'spots'} open)`;

      if (overnightCount > cap) {
        stateClass = 'is-over';
        label = `Over Capacity · ${overnightCount}/${cap}`;
        tip = `${overnightCount} overnight Duffs exceeds the ${cap}-person capacity by ${overnightCount - cap}`;
      } else if (overnightCount === cap) {
        stateClass = 'is-full';
        label = `At Capacity · ${overnightCount}/${cap}`;
        tip = `At full capacity (${overnightCount} of ${cap} spots filled)`;
      } else if (ratio >= 0.75) {
        stateClass = 'is-near';
      }

      pill.classList.add(stateClass);
      const textEl = pill.querySelector('.lodging-cap-text');
      if (textEl) textEl.textContent = label;
      pill.title = tip;
      pill.setAttribute('aria-label', tip);
    });
  }

  // ---------- 6. Course Card Tabs & Photo Galleries ----------
  const COURSE_ALBUM_URLS = {
    2026: 'https://photos.app.goo.gl/CycRHceCBTLnv2Uh9',
    2025: 'https://photos.app.goo.gl/cgMkdLTLKmCVAgjj7',
    2024: 'https://photos.app.goo.gl/vRLLmWnazUrNFFx59',
    2023: 'https://photos.app.goo.gl/rMxcTCGfTciP74gm9'
  };

  const COURSE_PHOTOS = {
    rwgc: [
      {
        src: './images/courses/rwgc-1.jpg',
        year: 2026,
        caption: 'Downhill bluff-country fairway framed by mature oaks and Red Wing’s ridge (2026 Exhibition).',
        alt: 'Downhill fairway at Red Wing Golf Course framed by trees, a lone pine, and distant bluffs.'
      },
      {
        src: './images/courses/rwgc-2.jpg',
        year: 2025,
        caption: 'Hillside tee box surrounded by tall pines and ferns during the 2025 Exhibition Round.',
        alt: 'Duffs teeing off from a lush tree-lined hillside tee box at Red Wing Golf Course.'
      },
      {
        src: './images/courses/rwgc-3.jpg',
        year: 2025,
        caption: 'Elevated green overlooking the oaks and rolling sandstone bluffs (2025 Exhibition).',
        alt: 'Two golfers on an elevated Red Wing Golf Course green with wooded bluffs in the background.'
      },
      {
        src: './images/courses/rwgc-4.jpg',
        year: 2026,
        caption: 'Club selection out on a wide Red Wing Golf Course fairway (2026 Exhibition).',
        alt: 'Golfer grabbing a club from a golf cart on a sunlit Red Wing Golf Course fairway.'
      }
    ],
    lowlands: [
      {
        src: './images/courses/lowlands-1.jpg',
        year: 2023,
        caption: 'Early-morning shadows off an elevated tee looking into the misty valley (2023 Round 1).',
        alt: 'Golfers on an elevated Lowlands tee box with long morning shadows overlooking a misty fairway.'
      },
      {
        src: './images/courses/lowlands-2.jpg',
        year: 2026,
        caption: 'Morning tee shot down a rolling Lowlands fairway beneath the bluffs (2026 Round 1).',
        alt: 'Golfer mid-swing on a morning Lowlands tee box looking down a tree-lined valley fairway.'
      },
      {
        src: './images/courses/lowlands-3.jpg',
        year: 2023,
        caption: 'Traditional large Lowlands green guarded by twin bunkers and tall hardwoods (2023 Round 1).',
        alt: 'Approach shot view of a wide Lowlands green flanked by sand bunkers and tall trees.'
      },
      {
        src: './images/courses/lowlands-4.jpg',
        year: 2023,
        caption: 'Sweeping valley fairway and white split-rail fence framing the approach (2023 Round 1).',
        alt: 'Lowlands golf hole bordered by a white split-rail fence, bunkered green, and distant bluffs.'
      }
    ],
    highlands: [
      {
        src: './images/courses/highlands-1.jpg',
        year: 2024,
        caption: 'Blufftop overlook peering across the Mississippi River valley and sandstone cliffs (2024 Round 2).',
        alt: 'Elevated Highlands overlook peering through trees across the Mississippi River and sandstone bluffs.'
      },
      {
        src: './images/courses/highlands-2.jpg',
        year: 2025,
        caption: 'Elevated tee looking past twin evergreens and water toward a tucked Highlands green (2025 Round 2).',
        alt: 'Sunny Highlands tee box overlooking twin spruce trees, a pond, and a green framed by bluffs.'
      },
      {
        src: './images/courses/highlands-3.jpg',
        year: 2024,
        caption: 'Sunlit bluff-country corridor climbing toward the upper ridge (2024 Round 2).',
        alt: 'Wide sunlit Highlands fairway lined by tall trees with a golf cart winding up the hill.'
      },
      {
        src: './images/courses/highlands-4.jpg',
        year: 2026,
        caption: 'Teeing off high above historic Red Wing with sweeping valley views (2026 Round 2).',
        alt: 'Duffs on a high Highlands blufftop tee box overlooking historic Red Wing in the valley below.'
      }
    ]
  };

  let openCharterLightbox = null;

  function initCourseTabsAndPhotos() {
    const dialog = document.getElementById('course-lightbox');
    const lbImg = document.getElementById('course-lightbox-img');
    const lbCap = document.getElementById('course-lightbox-caption');
    const lbAlbum = document.getElementById('course-lightbox-album');
    const lbClose = document.getElementById('course-lightbox-close');
    const lbPrev = document.getElementById('course-lightbox-prev');
    const lbNext = document.getElementById('course-lightbox-next');

    let activePhotos = [];
    let activeIdx = 0;

    function showLightboxPhoto(idx) {
      if (!activePhotos.length || !lbImg || !lbCap) return;
      activeIdx = (idx + activePhotos.length) % activePhotos.length;
      const item = activePhotos[activeIdx];
      lbImg.src = item.src;
      lbImg.alt = item.alt;
      lbCap.textContent = item.caption;
      if (lbAlbum) {
        const albumUrl = COURSE_ALBUM_URLS[item.year];
        if (albumUrl) {
          lbAlbum.href = albumUrl;
          lbAlbum.textContent = `Open ${item.year} Album \u2197`;
          lbAlbum.hidden = false;
        } else {
          lbAlbum.hidden = true;
        }
      }
    }

    function openLightbox(courseKey, idx) {
      const list = COURSE_PHOTOS[courseKey];
      if (!dialog || !list || !list.length) return;
      openPhotoList(list, idx);
    }

    function openPhotoList(list, idx) {
      if (!dialog || !list || !list.length) return;
      activePhotos = list;
      showLightboxPhoto(idx);
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }

    openCharterLightbox = openPhotoList;
    window.DUFFS_CHARTER_LIGHTBOX = openPhotoList;

    function closeLightbox() {
      if (!dialog) return;
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
      else dialog.removeAttribute('open');
    }

    if (dialog) {
      if (lbClose) lbClose.addEventListener('click', closeLightbox);
      if (lbPrev) lbPrev.addEventListener('click', () => showLightboxPhoto(activeIdx - 1));
      if (lbNext) lbNext.addEventListener('click', () => showLightboxPhoto(activeIdx + 1));
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) closeLightbox();
      });
      dialog.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); showLightboxPhoto(activeIdx - 1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); showLightboxPhoto(activeIdx + 1); }
      });
    }

    // Populate each course card's photo grid
    document.querySelectorAll('[data-course-gallery]').forEach((grid) => {
      const courseKey = grid.dataset.courseGallery;
      const list = COURSE_PHOTOS[courseKey] || [];
      grid.innerHTML = list.map((p, idx) => `
        <button type="button" class="course-photo-tile" data-course-photo="${escapeHtml(courseKey)}" data-photo-index="${idx}" aria-label="${escapeHtml(p.caption)}">
          <img src="${escapeHtml(p.src)}" width="1000" height="750" alt="${escapeHtml(p.alt)}" loading="lazy">
          <span class="course-photo-year">${p.year}</span>
        </button>
      `).join('');

      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-course-photo]');
        if (!btn) return;
        openLightbox(btn.dataset.coursePhoto, Number(btn.dataset.photoIndex || 0));
      });
    });

    // Wire up accessible in-card tab switching with static card height & scrollable secondary panels
    document.querySelectorAll('[data-course-tabs]').forEach((container) => {
      const tabs = Array.from(container.querySelectorAll('[data-course-tab]'));
      const panels = Array.from(container.querySelectorAll('[data-course-panel]'));
      const specsPanel = container.querySelector('[data-course-panel="specs"]');
      const scrollPanels = panels.filter((p) => p.dataset.coursePanel !== 'specs');
      if (!tabs.length || !panels.length) return;

      function updateScrollCue(panel) {
        if (!panel || panel.hidden) return;
        const hasMore = (panel.scrollHeight - panel.scrollTop - panel.clientHeight) > 8;
        panel.classList.toggle('has-more-below', hasMore);
      }

      function syncPanelHeight() {
        if (!specsPanel || specsPanel.hidden) return;
        const specsH = Math.round(specsPanel.getBoundingClientRect().height);
        let targetH = specsH;

        // On desktop two-column cards, align with the neighboring Course Tour column
        // so secondary tabs don't feel cramped when Tee Times sits below the card.
        const card = container.closest('.round-panel');
        const sideEl = card ? card.querySelector('.exhibition-side, .round-video') : null;
        if (sideEl && window.innerWidth >= 960) {
          const headerH = specsPanel.offsetTop;
          const sideH = Math.round(sideEl.getBoundingClientRect().height);
          const availFromSide = sideH - headerH;
          if (availFromSide > targetH) targetH = availFromSide;
        }
        targetH = Math.max(targetH, 200);

        if (targetH > 0) {
          container.style.setProperty('--course-panel-h', `${targetH}px`);
          scrollPanels.forEach(updateScrollCue);
        }
      }

      scrollPanels.forEach((panel) => {
        panel.classList.add('is-scrollable');
        panel.addEventListener('scroll', () => updateScrollCue(panel), { passive: true });
      });

      syncPanelHeight();
      if (specsPanel && typeof ResizeObserver === 'function') {
        const ro = new ResizeObserver(syncPanelHeight);
        ro.observe(specsPanel);
      } else {
        window.addEventListener('resize', syncPanelHeight, { passive: true });
      }

      function activate(tabKey) {
        // Capture current Specs height right before switching away from it
        if (specsPanel && !specsPanel.hidden && tabKey !== 'specs') {
          syncPanelHeight();
        }
        tabs.forEach((btn) => {
          const isMatch = btn.dataset.courseTab === tabKey;
          btn.classList.toggle('is-active', isMatch);
          btn.setAttribute('aria-selected', String(isMatch));
          btn.tabIndex = isMatch ? 0 : -1;
        });
        panels.forEach((panel) => {
          const isMatch = panel.dataset.coursePanel === tabKey;
          panel.hidden = !isMatch;
          if (isMatch && panel.classList.contains('is-scrollable')) {
            panel.scrollTop = 0;
            requestAnimationFrame(() => updateScrollCue(panel));
          }
        });
      }

      tabs.forEach((btn, idx) => {
        btn.addEventListener('click', () => activate(btn.dataset.courseTab));
        btn.addEventListener('keydown', (e) => {
          let nextIdx = null;
          if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
          else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = tabs.length - 1;
          if (nextIdx !== null) {
            e.preventDefault();
            activate(tabs[nextIdx].dataset.courseTab);
            tabs[nextIdx].focus();
          }
        });
      });
    });
  }

  // ---------- 7. Duffs-Themed Course Scorecards Modal ----------
  const COURSE_SCORECARDS = {
    rwgc: {
      id: 'rwgc',
      shortName: 'Red Wing GC',
      name: 'Red Wing Golf Course',
      eyebrow: 'Sunday Exhibition Round · Official Duffs White Tees',
      logo: './images/red-wing-golf-course-400.webp',
      logoAlt: 'Red Wing Golf Course',
      par: 71,
      tees: 'White',
      yardage: 5848,
      rating: '71.7',
      slope: '132',
      officialUrl: 'https://www.redwinggolfcourse.com/scorecard',
      officialLabel: 'Official Course Site',
      holes: [
        { n: 1, par: 4, yds: 415, hcp: 3 },
        { n: 2, par: 4, yds: 336, hcp: 13 },
        { n: 3, par: 5, yds: 517, hcp: 11 },
        { n: 4, par: 3, yds: 171, hcp: 15 },
        { n: 5, par: 4, yds: 323, hcp: 7 },
        { n: 6, par: 3, yds: 137, hcp: 17 },
        { n: 7, par: 4, yds: 359, hcp: 5 },
        { n: 8, par: 5, yds: 489, hcp: 1 },
        { n: 9, par: 4, yds: 309, hcp: 9 },
        { n: 10, par: 3, yds: 163, hcp: 18 },
        { n: 11, par: 5, yds: 457, hcp: 10 },
        { n: 12, par: 4, yds: 382, hcp: 2 },
        { n: 13, par: 3, yds: 160, hcp: 14 },
        { n: 14, par: 4, yds: 308, hcp: 12 },
        { n: 15, par: 3, yds: 133, hcp: 16 },
        { n: 16, par: 4, yds: 379, hcp: 6 },
        { n: 17, par: 5, yds: 436, hcp: 8 },
        { n: 18, par: 4, yds: 374, hcp: 4 }
      ]
    },
    lowlands: {
      id: 'lowlands',
      shortName: 'The Lowlands',
      name: 'Mississippi National · The Lowlands',
      eyebrow: 'Monday Round 1 · Official Duffs White Tees',
      logo: './images/mississippi-national-175.webp',
      logoAlt: 'Mississippi National Golf Links',
      par: 71,
      tees: 'White',
      yardage: 6195,
      rating: '70.2',
      slope: '130',
      officialUrl: 'https://course.bluegolf.com/bluegolf/course/course/mississippinatlglink/holemap.htm',
      officialLabel: 'Interactive Hole Map',
      holes: [
        { n: 1, par: 4, yds: 395, hcp: 5 },
        { n: 2, par: 5, yds: 529, hcp: 1 },
        { n: 3, par: 4, yds: 379, hcp: 7 },
        { n: 4, par: 3, yds: 153, hcp: 17 },
        { n: 5, par: 4, yds: 370, hcp: 9 },
        { n: 6, par: 3, yds: 180, hcp: 13 },
        { n: 7, par: 4, yds: 322, hcp: 11 },
        { n: 8, par: 3, yds: 157, hcp: 15 },
        { n: 9, par: 5, yds: 501, hcp: 3 },
        { n: 10, par: 5, yds: 488, hcp: 12 },
        { n: 11, par: 3, yds: 205, hcp: 16 },
        { n: 12, par: 5, yds: 496, hcp: 6 },
        { n: 13, par: 4, yds: 447, hcp: 2 },
        { n: 14, par: 3, yds: 153, hcp: 18 },
        { n: 15, par: 4, yds: 337, hcp: 10 },
        { n: 16, par: 4, yds: 386, hcp: 4 },
        { n: 17, par: 3, yds: 172, hcp: 14 },
        { n: 18, par: 5, yds: 525, hcp: 8 }
      ]
    },
    highlands: {
      id: 'highlands',
      shortName: 'The Highlands',
      name: 'Mississippi National · The Highlands',
      eyebrow: 'Monday Round 2 · Official Duffs White Tees',
      logo: './images/mississippi-national-175.webp',
      logoAlt: 'Mississippi National Golf Links',
      par: 71,
      tees: 'White',
      yardage: 5931,
      rating: '69.1',
      slope: '126',
      officialUrl: 'https://course.bluegolf.com/bluegolf/course/course/mississippinatlglhighland/holemap.htm',
      officialLabel: 'Interactive Hole Map',
      holes: [
        { n: 1, par: 4, yds: 286, hcp: 1 },
        { n: 2, par: 3, yds: 152, hcp: 17 },
        { n: 3, par: 4, yds: 414, hcp: 3 },
        { n: 4, par: 3, yds: 150, hcp: 15 },
        { n: 5, par: 5, yds: 514, hcp: 7 },
        { n: 6, par: 3, yds: 135, hcp: 13 },
        { n: 7, par: 5, yds: 540, hcp: 5 },
        { n: 8, par: 4, yds: 373, hcp: 11 },
        { n: 9, par: 4, yds: 390, hcp: 9 },
        { n: 10, par: 5, yds: 637, hcp: 2 },
        { n: 11, par: 3, yds: 124, hcp: 14 },
        { n: 12, par: 4, yds: 346, hcp: 10 },
        { n: 13, par: 3, yds: 84, hcp: 18 },
        { n: 14, par: 5, yds: 494, hcp: 4 },
        { n: 15, par: 4, yds: 308, hcp: 12 },
        { n: 16, par: 4, yds: 360, hcp: 8 },
        { n: 17, par: 3, yds: 149, hcp: 16 },
        { n: 18, par: 5, yds: 475, hcp: 6 }
      ]
    }
  };

  function initScorecardModal() {
    const dialog = document.getElementById('course-scorecard-modal');
    if (!dialog) return;

    function buildNineTable(holes, nineLabel, showTotal, allHoles) {
      const sumPar = holes.reduce((a, h) => a + h.par, 0);
      const sumYds = holes.reduce((a, h) => a + h.yds, 0);
      const totPar = allHoles.reduce((a, h) => a + h.par, 0);
      const totYds = allHoles.reduce((a, h) => a + h.yds, 0);

      return `
        <div class="scm-table-wrap">
          <table class="scm-table">
            <thead>
              <tr>
                <th scope="col" class="scm-sticky">Hole</th>
                ${holes.map((h) => `<th scope="col">${h.n}</th>`).join('')}
                <th scope="col" class="scm-sum">${nineLabel}</th>
                ${showTotal ? '<th scope="col" class="scm-tot">TOT</th>' : ''}
              </tr>
            </thead>
            <tbody>
              <tr class="scm-row-tee">
                <th scope="row" class="scm-sticky"><span class="scm-tee-dot" aria-hidden="true"></span>White</th>
                ${holes.map((h) => `<td>${h.yds}</td>`).join('')}
                <td class="scm-sum">${sumYds.toLocaleString()}</td>
                ${showTotal ? `<td class="scm-tot">${totYds.toLocaleString()}</td>` : ''}
              </tr>
              <tr class="scm-row-par">
                <th scope="row" class="scm-sticky">Par</th>
                ${holes.map((h) => `<td><span class="scm-par scm-par-${h.par}">${h.par}</span></td>`).join('')}
                <td class="scm-sum">${sumPar}</td>
                ${showTotal ? `<td class="scm-tot">${totPar}</td>` : ''}
              </tr>
              <tr class="scm-row-hcp">
                <th scope="row" class="scm-sticky">Hcp</th>
                ${holes.map((h) => `<td>${h.hcp === 1 ? '<span class="scm-hcp-1" title="#1 Handicap (toughest hole)">1</span>' : h.hcp}</td>`).join('')}
                <td class="scm-sum">&mdash;</td>
                ${showTotal ? '<td class="scm-tot">&mdash;</td>' : ''}
              </tr>
            </tbody>
          </table>
        </div>
      `;
    }

    function renderCourse(courseId) {
      const c = COURSE_SCORECARDS[courseId] || COURSE_SCORECARDS.lowlands;
      const front = c.holes.slice(0, 9);
      const back = c.holes.slice(9, 18);
      const par3s = c.holes.filter((h) => h.par === 3).length;
      const par4s = c.holes.filter((h) => h.par === 4).length;
      const par5s = c.holes.filter((h) => h.par === 5).length;

      const toughest = c.holes.find((h) => h.hcp === 1) || c.holes[0];
      const easiest = c.holes.find((h) => h.hcp === 18) || c.holes[0];
      const longest = c.holes.reduce((best, h) => (h.yds > best.yds ? h : best), c.holes[0]);
      const shortest = c.holes.reduce((best, h) => (h.yds < best.yds ? h : best), c.holes[0]);

      const switcherHtml = Object.values(COURSE_SCORECARDS).map((item) => `
        <button type="button" class="scm-switch-btn${item.id === c.id ? ' is-active' : ''}" data-scm-course="${item.id}" aria-pressed="${item.id === c.id}">${escapeHtml(item.shortName)}</button>
      `).join('');

      dialog.innerHTML = `
        <div class="scm-shell">
          <header class="scm-head">
            <div class="scm-head-top">
              <div class="scm-switcher" role="group" aria-label="Switch course scorecard">
                ${switcherHtml}
              </div>
              <button type="button" class="scm-close" data-scm-close aria-label="Close scorecard">&times;</button>
            </div>
            <div class="scm-title-row">
              <img class="scm-logo" src="${escapeHtml(c.logo)}" alt="${escapeHtml(c.logoAlt)}">
              <div class="scm-title-copy">
                <p class="scm-eyebrow">${escapeHtml(c.eyebrow)}</p>
                <h3>${escapeHtml(c.name)}</h3>
              </div>
            </div>
            <dl class="scm-meta">
              <div><dt>Par</dt><dd>${c.par}</dd></div>
              <div><dt>Length</dt><dd>${c.yardage.toLocaleString()} yd</dd></div>
              <div><dt>Rating / Slope</dt><dd>${c.rating} / ${c.slope}</dd></div>
              <div><dt>Layout</dt><dd>${par3s} Par 3 · ${par4s} Par 4 · ${par5s} Par 5</dd></div>
            </dl>
          </header>

          <div class="scm-body">
            <section class="scm-nine">
              <div class="scm-nine-head">
                <h4>Front Nine</h4>
                <span>Par ${front.reduce((a, h) => a + h.par, 0)} · ${front.reduce((a, h) => a + h.yds, 0).toLocaleString()} yds</span>
              </div>
              ${buildNineTable(front, 'OUT', false, c.holes)}
            </section>

            <section class="scm-nine">
              <div class="scm-nine-head">
                <h4>Back Nine</h4>
                <span>Par ${back.reduce((a, h) => a + h.par, 0)} · ${back.reduce((a, h) => a + h.yds, 0).toLocaleString()} yds</span>
              </div>
              ${buildNineTable(back, 'IN', true, c.holes)}
            </section>

            <dl class="scm-highlights" aria-label="Course hole highlights">
              <div>
                <dt>#1 Handicap</dt>
                <dd>Hole ${toughest.n} <small>Par ${toughest.par} · ${toughest.yds} yd</small></dd>
              </div>
              <div>
                <dt>Longest Hole</dt>
                <dd>Hole ${longest.n} <small>Par ${longest.par} · ${longest.yds} yd</small></dd>
              </div>
              <div>
                <dt>Shortest Hole</dt>
                <dd>Hole ${shortest.n} <small>Par ${shortest.par} · ${shortest.yds} yd</small></dd>
              </div>
              <div>
                <dt>#18 Handicap</dt>
                <dd>Hole ${easiest.n} <small>Par ${easiest.par} · ${easiest.yds} yd</small></dd>
              </div>
            </dl>
          </div>

          <footer class="scm-foot">
            <span class="scm-foot-note">Order of the Duffs · Official 2027 White Tees</span>
            <a class="scm-foot-link" href="${escapeHtml(c.officialUrl)}" target="_blank" rel="noopener">${escapeHtml(c.officialLabel)} &nearr;</a>
          </footer>
        </div>
      `;
    }

    function openScorecard(courseId) {
      renderCourse(courseId);
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }

    function closeScorecard() {
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
      else dialog.removeAttribute('open');
    }

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || e.target.closest('[data-scm-close]')) {
        closeScorecard();
        return;
      }
      const sw = e.target.closest('[data-scm-course]');
      if (sw) renderCourse(sw.dataset.scmCourse);
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-scorecard]');
      if (!btn) return;
      openScorecard(btn.dataset.openScorecard);
    });
  }

  // ---------- 8. SWAG Showcase Tabs & Lightbox ----------
  const SWAG_LIGHTBOX_GROUPS = {
    '2027': [
      {
        src: './images/swag-balls.jpg?v=2',
        caption: '2027 Included SWAG · Commemorative Duffs on the Bluffs 6 golf ball (optional +$6 for a sleeve of 3).',
        alt: 'Commemorative white golf balls printed with the 2027 Duffs on the Bluffs 6 logo.'
      },
      {
        src: './images/swag-sticker.jpg?v=2',
        caption: '2027 Included SWAG · Contoured die-cut vinyl sticker featuring the 6th Annual crest.',
        alt: 'Die-cut vinyl sticker contoured around the 2027 Duffs on the Bluffs 6 logo.'
      },
      {
        src: './images/swag-tees.jpg?v=2',
        caption: '2027 Included SWAG · ~25 two-color forest-green & gold wooden golf tees.',
        alt: 'Two-color forest-green wooden golf tees printed with gold Duffs on the Bluffs 27 lettering.'
      },
      {
        src: './images/swag-marker-2027.jpg',
        caption: '2027 Included SWAG · Smooth brushed-silver round metal ball marker.',
        alt: 'Smooth brushed-silver round metal ball marker featuring the 2027 Duffs on the Bluffs 6 logo.'
      }
    ],
    kits: [
      {
        src: './images/swag-archive-2026.jpg',
        caption: '2026 Complimentary Kit (5th Annual · ¡Cinco De Fore!) · Logo ball, die-cut sticker, silver-gray tees & silver-rimmed ball marker.',
        alt: '2026 5th Annual Cinco De Fore complimentary SWAG kit.'
      },
      {
        src: './images/swag-archive-2025.jpg',
        caption: '2025 Complimentary Kit (4th Annual · DOTB4) · Ball, cliffside sticker, crimson-printed birch tees & the debut included metal ball marker.',
        alt: '2025 4th Annual DOTB4 complimentary SWAG kit.'
      },
      {
        src: './images/swag-archive-2024.jpg',
        caption: '2024 Complimentary Kit (3rd Annual) · Flying-divot logo golf ball, die-cut vinyl sticker & glossy forest-green wooden tees.',
        alt: '2024 3rd Annual complimentary SWAG kit.'
      },
      {
        src: './images/swag-archive-2023.jpg',
        caption: '2023 Complimentary Kit (2nd Annual) · Classic 2nd Annual logo golf ball, contoured vinyl sticker & white-and-pine wooden tees.',
        alt: '2023 2nd Annual complimentary SWAG kit.'
      }
    ],
    paid: [
      {
        src: './images/swag-paid-2025-coozie.jpg',
        caption: '2025 Optional Paid SWAG · Deep burgundy matte stainless YETI Colster can koozie laser-engraved with the 4th Annual cliffside crest.',
        alt: '2025 engraved burgundy YETI Colster can koozie.'
      },
      {
        src: './images/swag-paid-2024-towel.jpg',
        caption: '2024 Optional Paid SWAG · Plush forest-green cotton terrycloth golf towel with carabiner clip & white 3rd Annual logo.',
        alt: '2024 forest-green cotton golf towel with white logo.'
      },
      {
        src: './images/swag-paid-2024-marker.jpg',
        caption: '2024 Optional Paid SWAG · Brushed-silver domed metal ball marker (ball markers were optional paid upgrades prior to DOTB4 in 2025).',
        alt: '2024 brushed-silver domed enamel ball marker.'
      }
    ]
  };

  function initSwagShowcase() {
    const root = document.querySelector('[data-swag-tabs]');
    if (!root) return;

    const tabs = Array.from(root.querySelectorAll('[data-swag-tab]'));
    const panels = Array.from(root.querySelectorAll('[data-swag-panel]'));
    if (!tabs.length || !panels.length) return;

    function activate(tabKey) {
      tabs.forEach((btn) => {
        const isMatch = btn.dataset.swagTab === tabKey;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-selected', String(isMatch));
        btn.tabIndex = isMatch ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.hidden = panel.dataset.swagPanel !== tabKey;
      });
    }

    tabs.forEach((btn, idx) => {
      btn.addEventListener('click', () => activate(btn.dataset.swagTab));
      btn.addEventListener('keydown', (e) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          activate(tabs[nextIdx].dataset.swagTab);
          tabs[nextIdx].focus();
        }
      });
    });

    root.addEventListener('click', (e) => {
      const jump = e.target.closest('[data-swag-jump]');
      if (jump) {
        activate(jump.dataset.swagJump);
        const activeTab = tabs.find((t) => t.dataset.swagTab === jump.dataset.swagJump);
        if (activeTab) activeTab.focus();
        return;
      }
      const zoom = e.target.closest('[data-swag-group]');
      if (zoom && typeof openCharterLightbox === 'function') {
        const list = SWAG_LIGHTBOX_GROUPS[zoom.dataset.swagGroup];
        if (list) openCharterLightbox(list, Number(zoom.dataset.swagIndex || 0));
      }
    });

    // Support deep links like ./index.html?swag=kits#swag or ?swag=paid#swag
    try {
      const requested = new URLSearchParams(window.location.search).get('swag');
      if (requested && tabs.some((t) => t.dataset.swagTab === requested)) {
        activate(requested);
      }
    } catch (_) {}
  }

  // ---------- 9. Live Carpool Summary Pill on Charter ----------
  async function initCharterCarpoolSummary() {
    const pill = document.getElementById('carpool-summary-pill');
    const note = document.getElementById('carpool-summary-note');
    if (!pill) return;
    const cfg = window.DUFFS_LIVE_CONFIG;
    const dbUrl = cfg && cfg.firebase && cfg.firebase.databaseURL
      ? cfg.firebase.databaseURL.replace(/\/+$/, '')
      : '';
    if (!dbUrl) return;
    const eventId = encodeURIComponent((cfg && cfg.eventId) || 'duffs2027');
    try {
      const res = await fetch(`${dbUrl}/carpools/${eventId}/cars.json`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const cars = (data && typeof data === 'object')
        ? Object.values(data).filter((c) => c && c.driverName)
        : [];
      if (!cars.length) {
        pill.textContent = 'Drivers Needed · Sign Up';
        return;
      }
      let open = 0;
      let total = 0;
      cars.forEach((c) => {
        const s = Math.max(1, Number(c.seats || 1));
        const r = c.riders && typeof c.riders === 'object' ? Object.keys(c.riders).length : 0;
        total += s;
        open += Math.max(0, s - r);
      });
      const dLabel = `${cars.length} ${cars.length === 1 ? 'Driver' : 'Drivers'}`;
      const sLabel = open === 0 ? 'All Seats Full' : `${open} Open ${open === 1 ? 'Seat' : 'Seats'}`;
      pill.textContent = `${dLabel} · ${sLabel}`;
      if (note) {
        const origins = Array.from(new Set(cars.map((c) => c.origin).filter(Boolean))).slice(0, 4);
        if (origins.length) {
          note.textContent = `Cars heading to Red Wing from ${origins.join(', ')}${cars.length > 4 ? ' & more' : ''} (${total - open} of ${total} seats claimed).`;
        }
      }
    } catch (_) {}
  }

  initCountdown();
  initPackingChecklist();
  initCourseTourEmbeds();
  initExhibitionRoster();
  initLodgingCounter();
  initCourseTabsAndPhotos();
  initSwagShowcase();
  initScorecardModal();
  initCharterCarpoolSummary();
})();
