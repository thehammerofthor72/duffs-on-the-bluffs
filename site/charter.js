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

  // ---------- 2. Interactive Packing Checklist (saved on device) ----------
  function initPackingChecklist() {
    const list = document.getElementById('packing-list');
    const meta = document.getElementById('packing-meta');
    if (!list) return;

    const STORAGE_KEY = 'duffs-packing-2027-v1';
    const items = Array.from(list.querySelectorAll('li:not(.packing-group)'));
    const groups = Array.from(list.querySelectorAll('li.packing-group'));
    if (!items.length) return;

    let checkedSet = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) checkedSet = new Set(saved);
    } catch (_) {
      checkedSet = new Set();
    }

    // Keep only keys that match current checklist items so count stays accurate
    const validLabels = new Set(items.map((li) => li.textContent.trim()));
    checkedSet = new Set(Array.from(checkedSet).filter((k) => validLabels.has(k)));

    function save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(checkedSet)));
      } catch (_) {}
    }

    function updateProgress() {
      groups.forEach((grp) => {
        const subItems = Array.from(grp.querySelectorAll('.packing-sublist > li'));
        const subDone = subItems.filter((li) => li.classList.contains('is-checked')).length;
        const badge = grp.querySelector('[data-group-count]');
        if (badge) {
          badge.textContent = `${subDone}/${subItems.length}`;
          badge.classList.toggle('is-done', subDone === subItems.length && subItems.length > 0);
        }
      });

      if (!meta) return;
      const done = checkedSet.size;
      const total = items.length;
      const statusText = done === total
        ? `${done} / ${total} packed — ready to roll!`
        : `${done} / ${total} packed`;
      const resetHtml = done > 0
        ? '<button type="button" class="packing-reset" id="packing-reset">Reset</button>'
        : '';
      meta.innerHTML = `<span class="packing-progress${done === total ? ' is-done' : ''}">${statusText}</span>${resetHtml}`;

      const resetBtn = document.getElementById('packing-reset');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          checkedSet.clear();
          save();
          list.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
            cb.checked = false;
            cb.closest('li').classList.remove('is-checked');
          });
          updateProgress();
        });
      }
    }

    list.classList.add('is-interactive');

    items.forEach((li, idx) => {
      const labelText = li.textContent.trim();
      const id = `pack-item-${idx}`;
      const isChecked = checkedSet.has(labelText);

      li.textContent = '';
      if (isChecked) li.classList.add('is-checked');

      const label = document.createElement('label');
      label.className = 'pack-check';
      label.htmlFor = id;

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = id;
      cb.checked = isChecked;

      const span = document.createElement('span');
      span.textContent = labelText;

      cb.addEventListener('change', () => {
        if (cb.checked) {
          checkedSet.add(labelText);
          li.classList.add('is-checked');
        } else {
          checkedSet.delete(labelText);
          li.classList.remove('is-checked');
        }
        save();
        updateProgress();
      });

      label.appendChild(cb);
      label.appendChild(span);
      li.appendChild(label);
    });

    updateProgress();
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

      body.innerHTML = `
        <ul class="exhibition-roster-list" role="list">
          ${participants.map((name) => `<li>${escapeHtml(name)}</li>`).join('')}
        </ul>
      `;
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
    } catch (err) {
      console.warn('Could not load overnight lodging headcount:', err);
      const isFile = window.location.protocol === 'file:';
      numEl.textContent = '—';
      labelEl.textContent = 'Duffs Staying Overnight';
      subEl.textContent = isFile
        ? 'Syncs live on duffs.app'
        : 'View current count on The Field';
    }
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

  initCountdown();
  initPackingChecklist();
  initCourseTourEmbeds();
  initExhibitionRoster();
  initLodgingCounter();
})();
