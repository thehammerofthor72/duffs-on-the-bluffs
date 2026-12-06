(() => {
  const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRXcYZODAzOATS36jlPWGQGB6TVGTPRQTlWqbLIBe9VNq-qEX_K4JY-dv0LUft3fRfrY2uaRSVDinNN/pub?gid=1446350301&single=true&output=csv';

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
          ? '<a class="founder-tag" href="./founders.html">Founder</a>'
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

  initRoster();
})();
