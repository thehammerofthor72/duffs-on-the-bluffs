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
      const isYou = (name) => Boolean(window.DUFFS_AUTH && window.DUFFS_AUTH.matchesName(name));
      const items = confirmed.map((entry) => {
        const you = isYou(entry.name);
        const youPill = you ? '<span class="you-tag">You</span>' : '';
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
        const tagsHtml = (youPill || founderPill || alumPill)
          ? `<div class="roster-tags">${youPill}${founderPill}${alumPill}</div>`
          : '';
        const exhibClass = `exhib-pill exhib-${entry.exhibition.key}`;
        return `
          <li class="roster-row${you ? ' is-you' : ''}">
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

      cachedRosterRecords = records;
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
    let paidUpCount = 0;
    let dueCount = 0;
    let entryPaidCount = 0;

    const itemsHtml = entries.map((e) => {
      const isChairman = /jeff\s+helget/i.test(e.name);
      const entryOwed = parseMoney(e.entryOwed);
      const lodgingOwed = parseMoney(e.lodgingOwed);
      const swagOwed = parseMoney(e.swagOwed);
      const entryPaid = isChairman || isTruthyPaid(e.entryPaid);
      const lodgingPaid = (isChairman && lodgingOwed.kind !== 'none') || isTruthyPaid(e.lodgingPaid);
      const swagPaid = (isChairman && swagOwed.kind !== 'none') || isTruthyPaid(e.swagPaid);

      if (entryPaid) entryPaidCount++;

      // Compute balance cleanly (Chairman Jeff collects all dues, so always settled)
      const parsedBal = parseMoney(e.balanceRaw);
      const balance = isChairman
        ? 0
        : (parsedBal.kind === 'amount'
          ? parsedBal.amount
          : (entryPaid ? 0 : entryOwed.amount) + (lodgingPaid ? 0 : lodgingOwed.amount) + (swagPaid ? 0 : swagOwed.amount));

      const hasTbd = !isChairman && (
        (!entryPaid && entryOwed.kind === 'tbd')
        || (!lodgingPaid && lodgingOwed.kind === 'tbd')
        || (!swagPaid && swagOwed.kind === 'tbd')
      );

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

      const you = Boolean(window.DUFFS_AUTH && window.DUFFS_AUTH.matchesName(e.name));
      const detailPills = [
        you ? '<span class="you-tag">You</span>' : '',
        buildItemPill('Entry', e.entryOwed, entryPaid ? 'TRUE' : e.entryPaid, true),
        buildItemPill('Lodging', e.lodgingOwed, lodgingPaid ? 'TRUE' : e.lodgingPaid, false),
        buildItemPill('SWAG', e.swagOwed, swagPaid ? 'TRUE' : e.swagPaid, false)
      ].filter(Boolean).join('');

      return `
        <li class="roster-row${you ? ' is-you' : ''}">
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
      cachedPaymentRows = rows;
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

  function initViewTabs() {
    const tabs = Array.from(document.querySelectorAll('[data-view-tab]'));
    const rosterPanel = document.getElementById('panel-roster');
    const paymentsPanel = document.getElementById('panel-payments');
    const heading = document.getElementById('attendees-heading');
    if (!tabs.length || !rosterPanel || !paymentsPanel) return;

    function selectView(view, updateHash) {
      const isPayments = view === 'payments';
      rosterPanel.hidden = isPayments;
      paymentsPanel.hidden = !isPayments;
      if (heading) heading.textContent = isPayments ? 'Payment Tracker' : 'Confirmed Attendees';

      tabs.forEach((btn) => {
        const active = btn.dataset.viewTab === view;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      if (updateHash) {
        const nextHash = isPayments ? '#payments' : '#roster';
        if (window.location.hash !== nextHash) {
          history.replaceState(null, '', nextHash);
        }
      }
    }

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => selectView(btn.dataset.viewTab, true));
    });

    const initial = window.location.hash === '#payments' ? 'payments' : 'roster';
    selectView(initial, false);

    window.addEventListener('hashchange', () => {
      if (window.location.hash === '#payments') selectView('payments', false);
      else if (window.location.hash === '#roster') selectView('roster', false);
    });
  }

  let cachedRosterRecords = null;
  let cachedPaymentRows = null;

  initViewTabs();
  initRoster();
  initPayments();

  if (window.DUFFS_AUTH && window.DUFFS_AUTH.onChange) {
    window.DUFFS_AUTH.onChange(() => {
      if (cachedRosterRecords) renderRoster(cachedRosterRecords);
      if (cachedPaymentRows) renderPayments(cachedPaymentRows);
    });
  }
})();
