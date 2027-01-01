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

  // Build rich career stats map from Squabbit history + pre-Squabbit profile metadata
  const PROFILES = window.DUFFS_PROFILES || {};
  const PLAYER_STATS = new Map();
  const ALUM_YEARS = new Map();

  function canonicalKey(name) {
    const key = normalizeName(name);
    if (/^(justin|jutty).*skyberg$/i.test(key)) return 'justin skyberg';
    if (key === 'robbie cayton') return 'rob cayton';
    if (key === 'dave reimer') return 'david reimer';
    if (key === 'tom cannon' || key === 'thom cannon') return 'thomas cannon';
    if (key === 'nate guimont') return 'nathan guimont';
    if (key === 'ricky mattson') return 'rick mattson';
    return key;
  }

  function getProfile(name) {
    const key = canonicalKey(name);
    return PROFILES[key] || null;
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'D';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function fmtToPar(n) {
    if (n === 0) return 'E';
    return n > 0 ? `+${n}` : `${n}`;
  }

  function ensurePlayerStat(key) {
    if (!PLAYER_STATS.has(key)) {
      PLAYER_STATS.set(key, {
        years: new Set(),
        results: [],       // [{ year, gross, toPar, complete, holesPlayed, putts }]
        complete36: [],
        rounds18Count: 0,
        rounds18Strokes: 0,
        birdiesPlus: 0,
        totalPutts: 0,
        puttRounds18: 0,
        lordYears: [],
        lowGrossYears: [],
        holeTotals: new Map()
      });
    }
    return PLAYER_STATS.get(key);
  }

  // Seed pre-Squabbit appearances & legacy honors from DUFFS_PROFILES
  Object.entries(PROFILES).forEach(([key, prof]) => {
    const stat = ensurePlayerStat(key);
    (prof.priorYears || []).forEach((y) => stat.years.add(y));
    (prof.legacyLordYears || []).forEach((y) => {
      stat.years.add(y);
      if (!stat.lordYears.includes(y)) stat.lordYears.push(y);
    });
  });

  if (window.DUFFS_HISTORY && Array.isArray(window.DUFFS_HISTORY.events)) {
    window.DUFFS_HISTORY.events.forEach((ev) => {
      const complete = (ev.players || []).filter((p) => p.complete);
      const sortedComplete = [...complete].sort((a, b) => a.gross - b.gross);
      const lowWinner = sortedComplete[0] || null;
      const lordWinner = sortedComplete[sortedComplete.length - 1] || null;

      (ev.players || []).forEach((p) => {
        const key = canonicalKey(p.name);
        if (!key) return;
        if (!ALUM_YEARS.has(key)) ALUM_YEARS.set(key, []);
        ALUM_YEARS.get(key).push(ev.year);

        const stat = ensurePlayerStat(key);
        stat.years.add(ev.year);
        stat.results.push({
          year: ev.year,
          gross: p.gross,
          toPar: p.toPar,
          complete: Boolean(p.complete),
          holesPlayed: p.holesPlayed || 0,
          putts: p.putts
        });

        if (p.complete) {
          stat.complete36.push({ year: ev.year, gross: p.gross, toPar: p.toPar });
          if (lordWinner && p.gross === lordWinner.gross && !stat.lordYears.includes(ev.year)) {
            stat.lordYears.push(ev.year);
          }
          if (lowWinner && p.gross === lowWinner.gross && !stat.lowGrossYears.includes(ev.year)) {
            stat.lowGrossYears.push(ev.year);
          }
        }

        const scanRound = (round, pars, courseShort) => {
          if (!round || !Array.isArray(round.holes)) return;
          if (round.holesPlayed === 18) {
            stat.rounds18Count++;
            stat.rounds18Strokes += round.gross;
            if (round.putts != null) {
              stat.totalPutts += round.putts;
              stat.puttRounds18++;
            }
          }
          if (Array.isArray(pars)) {
            round.holes.forEach((score, i) => {
              if (typeof score === 'number' && typeof pars[i] === 'number') {
                const over = score - pars[i];
                if (over <= -1) stat.birdiesPlus++;
                const hKey = `${courseShort} #${i + 1}`;
                const prev = stat.holeTotals.get(hKey) || {
                  label: hKey,
                  par: pars[i],
                  overSum: 0,
                  count: 0,
                  maxScore: 0,
                  maxYear: ev.year
                };
                prev.overSum += over;
                prev.count++;
                if (score > prev.maxScore || (score === prev.maxScore && ev.year > prev.maxYear)) {
                  prev.maxScore = score;
                  prev.maxYear = ev.year;
                }
                stat.holeTotals.set(hKey, prev);
              }
            });
          }
        };

        scanRound(p.r1, ev.courses && ev.courses.r1 && ev.courses.r1.pars, 'Lowlands');
        scanRound(p.r2, ev.courses && ev.courses.r2 && ev.courses.r2.pars, 'Highlands');
      });
    });
  }

  function getAlumYears(name) {
    const key = canonicalKey(name);
    const stat = PLAYER_STATS.get(key);
    if (stat && stat.years.size > 0) return Array.from(stat.years).sort((a, b) => a - b);
    if (ALUM_YEARS.has(key)) return [...ALUM_YEARS.get(key)].sort((a, b) => a - b);
    return isFounder(name) ? [2022] : null;
  }

  function buildPlayerProfileHtml(entry, detailId) {
    const key = canonicalKey(entry.name);
    const prof = getProfile(entry.name) || {};
    const stat = PLAYER_STATS.get(key);
    const years = stat ? Array.from(stat.years).sort((a, b) => a - b) : [];
    const duffsCount = years.length;
    const isRookie = duffsCount === 0;
    const founder = isFounder(entry.name);

    const portraitHtml = prof.photo
      ? `<img src="${escapeHtml(prof.photo)}" width="600" height="800" alt="${escapeHtml(entry.name)} portrait" loading="lazy">`
      : `<div class="profile-portrait-fallback" aria-hidden="true">${escapeHtml(getInitials(entry.name))}</div>`;

    const honors = [];
    if (stat && stat.lordYears.length) {
      const yrs = [...stat.lordYears].sort((a, b) => b - a).join(', ');
      honors.push(`<span class="profile-honor is-lord">${stat.lordYears.length > 1 ? `${stat.lordYears.length}&times; ` : ''}Lord of the Duffs (${yrs})</span>`);
    }
    if (stat && stat.lowGrossYears.length) {
      const yrs = [...stat.lowGrossYears].sort((a, b) => b - a).join(', ');
      honors.push(`<span class="profile-honor is-low">${stat.lowGrossYears.length > 1 ? `${stat.lowGrossYears.length}&times; ` : ''}Low Gross (${yrs})</span>`);
    }
    if (isRookie) {
      honors.push('<span class="profile-honor is-rookie">2027 Rookie Debut</span>');
    }

    // Build 4-tile stats grid
    const yearsLabel = duffsCount
      ? (duffsCount === 5 ? 'All 5 (2022–2026)' : years.join(', '))
      : 'First Invitational';

    let statsTilesHtml = '';
    if (stat && stat.complete36.length > 0) {
      const best = stat.complete36.reduce((a, b) => (b.gross < a.gross ? b : a));
      const high = stat.complete36.reduce((a, b) => (b.gross > a.gross ? b : a));
      const avg18 = stat.rounds18Count > 0 ? (stat.rounds18Strokes / stat.rounds18Count).toFixed(1) : '—';
      statsTilesHtml = `
        <dl class="profile-stats">
          <div><dt>Duffs Played</dt><dd>${duffsCount}</dd><dd class="profile-stat-sub">${escapeHtml(yearsLabel)}</dd></div>
          <div><dt>Avg / 18</dt><dd>${avg18}</dd><dd class="profile-stat-sub">${stat.rounds18Count} recorded rds</dd></div>
          <div><dt>Best 36h</dt><dd>${best.gross}</dd><dd class="profile-stat-sub">${best.year} (${fmtToPar(best.toPar)})</dd></div>
          <div><dt>High 36h</dt><dd>${high.gross}</dd><dd class="profile-stat-sub">${high.year} (${fmtToPar(high.toPar)})</dd></div>
        </dl>
      `;
    } else if (stat && stat.results.length > 0) {
      const r = stat.results[0];
      statsTilesHtml = `
        <dl class="profile-stats profile-stats-compact">
          <div><dt>Duffs Played</dt><dd>${duffsCount}</dd><dd class="profile-stat-sub">${escapeHtml(yearsLabel)}</dd></div>
          <div><dt>${r.year} (${r.holesPlayed}h)</dt><dd>${r.gross}</dd><dd class="profile-stat-sub">${fmtToPar(r.toPar)} · Partial</dd></div>
        </dl>
      `;
    } else {
      const statusHtml = key === 'luke sullivan'
        ? '&ldquo;Confirmed&rdquo; <span class="profile-status-allegedly">(Allegedly)</span>'
        : 'Confirmed';
      statsTilesHtml = `
        <dl class="profile-stats profile-stats-compact">
          <div><dt>Duffs Played</dt><dd>${duffsCount}</dd><dd class="profile-stat-sub">${escapeHtml(yearsLabel)}</dd></div>
          <div><dt>2027 Status</dt><dd>${statusHtml}</dd><dd class="profile-stat-sub">${escapeHtml(entry.exhibition.label)}</dd></div>
        </dl>
      `;
    }

    // Year-by-year Squabbit chips + career extras
    let historyChipsHtml = '';
    if (stat && stat.results.length > 0) {
      const sortedRes = [...stat.results].sort((a, b) => b.year - a.year);
      const chips = sortedRes.map((r) => (
        `<span><strong>${r.year}:</strong> ${r.gross} <small>(${fmtToPar(r.toPar)}${r.complete ? '' : `, ${r.holesPlayed}h`})</small></span>`
      ));
      if (stat.birdiesPlus > 0) {
        chips.push(`<span><strong>Birdies+:</strong> ${stat.birdiesPlus}</span>`);
      }
      if (stat.puttRounds18 > 0) {
        chips.push(`<span><strong>Avg Putts/18:</strong> ${(stat.totalPutts / stat.puttRounds18).toFixed(1)}</span>`);
      }
      if (stat.holeTotals && stat.holeTotals.size > 0) {
        let nemesis = null;
        stat.holeTotals.forEach((h) => {
          const avgOver = h.overSum / h.count;
          if (!nemesis || avgOver > nemesis.avgOver || (avgOver === nemesis.avgOver && h.maxScore > nemesis.maxScore)) {
            nemesis = { ...h, avgOver };
          }
        });
        if (nemesis && nemesis.avgOver > 0) {
          chips.push(`<span class="profile-chip-nemesis" title="Highest avg strokes over par across 2024–2026"><strong>Nemesis:</strong> ${escapeHtml(nemesis.label)} <small>(avg +${nemesis.avgOver.toFixed(1)} &middot; high ${nemesis.maxScore})</small></span>`);
        }
      }
      historyChipsHtml = `<div class="profile-year-chips">${chips.join('')}</div>`;
    }

    const bioHtml = prof.bio
      ? `<p class="profile-bio">${escapeHtml(prof.bio)}</p>`
      : '<p class="profile-bio is-placeholder">Player bio coming soon &mdash; official Duffs scouting report pending.</p>';

    const footerLinks = [];
    if (founder) footerLinks.push('<a href="./founders.html">Hall of Founders &rarr;</a>');
    if (stat && stat.results.length > 0) footerLinks.push('<a href="./history.html#scoreboards">Full Scorecards in The History &rarr;</a>');

    return `
      <div class="roster-profile" id="${detailId}" hidden>
        <div class="roster-profile-inner">
          <figure class="profile-portrait">
            ${portraitHtml}
          </figure>
          <div class="profile-details">
            <div class="profile-head">
              <h4>${escapeHtml(entry.name)}</h4>
              ${prof.title ? `<p class="profile-title">${escapeHtml(prof.title)}</p>` : ''}
              ${honors.length ? `<div class="profile-honors">${honors.join('')}</div>` : ''}
            </div>
            ${statsTilesHtml}
            ${historyChipsHtml}
            <div class="profile-bio-box">
              <span class="profile-bio-label">Scouting Report</span>
              ${bioHtml}
            </div>
            ${footerLinks.length ? `<div class="profile-links">${footerLinks.join('')}</div>` : ''}
          </div>
        </div>
      </div>
    `;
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

    window.dispatchEvent(new CustomEvent('duffs:roster-loaded', {
      detail: confirmed.map((e) => e.name)
    }));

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
      const items = confirmed.map((entry, idx) => {
        const key = canonicalKey(entry.name);
        const isOpen = expandedProfiles.has(key);
        const detailId = `player-profile-${idx}`;
        const prof = getProfile(entry.name) || {};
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
          : '<span class="rookie-tag">2027 Rookie</span>';
        const tagsHtml = (youPill || founderPill || alumPill)
          ? `<div class="roster-tags">${youPill}${founderPill}${alumPill}</div>`
          : '';
        const exhibClass = `exhib-pill exhib-${entry.exhibition.key}`;
        const avatarHtml = prof.photo
          ? `<img class="roster-avatar" src="${escapeHtml(prof.photo)}" width="40" height="40" alt="" loading="lazy">`
          : `<span class="roster-avatar roster-avatar-initials" aria-hidden="true">${escapeHtml(getInitials(entry.name))}</span>`;
        const profileHtml = buildPlayerProfileHtml(entry, detailId).replace(' hidden>', isOpen ? '>' : ' hidden>');

        return `
          <li class="roster-item${you ? ' is-you' : ''}${isOpen ? ' is-expanded' : ''}" data-profile-item="${escapeHtml(key)}">
            <div class="roster-row roster-row-expandable" data-profile-toggle="${escapeHtml(key)}" role="button" tabindex="0" aria-expanded="${isOpen}" aria-controls="${detailId}">
              ${avatarHtml}
              <div class="roster-main">
                <span class="roster-name">${escapeHtml(entry.name)}</span>
                ${tagsHtml}
              </div>
              <div class="roster-row-right">
                <span class="${exhibClass}" title="${escapeHtml(entry.exhibition.detail)}">${escapeHtml(entry.exhibition.label)}</span>
                <span class="roster-chevron" aria-hidden="true"></span>
              </div>
            </div>
            ${profileHtml}
          </li>
        `;
      }).join('');

      html += `
        <article class="panel roster-panel">
          <div class="roster-panel-head">
            <div>
              <h3>Confirmed Field</h3>
              <p class="roster-panel-hint">Tap any Duff to view headshot, past stats &amp; scouting report</p>
            </div>
            <span class="roster-count">${confirmed.length} ${confirmed.length === 1 ? 'Duff' : 'Duffs'}</span>
          </div>
          <ul class="roster-list roster-list-profiles" role="list">${items}</ul>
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

    // Bind expandable mini player profile toggles (letting nested links navigate normally)
    root.querySelectorAll('[data-profile-toggle]').forEach((trigger) => {
      const toggle = (e) => {
        if (e.target.closest('a')) return;
        const key = trigger.dataset.profileToggle;
        const li = trigger.closest('.roster-item');
        const panel = document.getElementById(trigger.getAttribute('aria-controls'));
        if (!li || !panel) return;
        const nextOpen = panel.hidden;
        panel.hidden = !nextOpen;
        li.classList.toggle('is-expanded', nextOpen);
        trigger.setAttribute('aria-expanded', String(nextOpen));
        if (nextOpen) expandedProfiles.add(key);
        else expandedProfiles.delete(key);
      };
      trigger.addEventListener('click', toggle);
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle(e);
        }
      });
    });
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
    const picksPanel = document.getElementById('panel-picks');
    const carpoolsPanel = document.getElementById('panel-carpools');
    const heading = document.getElementById('attendees-heading');
    if (!tabs.length || !rosterPanel || !paymentsPanel) return;

    function selectView(view, updateHash) {
      const target = (view === 'payments' || view === 'picks' || view === 'carpools') ? view : 'roster';
      rosterPanel.hidden = target !== 'roster';
      paymentsPanel.hidden = target !== 'payments';
      if (picksPanel) picksPanel.hidden = target !== 'picks';
      if (carpoolsPanel) carpoolsPanel.hidden = target !== 'carpools';
      if (heading) {
        heading.textContent = target === 'payments'
          ? 'Payment Tracker'
          : (target === 'picks'
            ? '2027 Bluffs Book'
            : (target === 'carpools' ? '2027 Carpools' : 'Confirmed Attendees'));
      }

      tabs.forEach((btn) => {
        const active = btn.dataset.viewTab === target;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      if (updateHash) {
        const nextHash = `#${target}`;
        if (window.location.hash !== nextHash) {
          history.replaceState(null, '', nextHash);
        }
      }
    }

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => selectView(btn.dataset.viewTab, true));
    });

    const hashView = window.location.hash === '#payments'
      ? 'payments'
      : (window.location.hash === '#picks'
        ? 'picks'
        : (window.location.hash === '#carpools' ? 'carpools' : 'roster'));
    selectView(hashView, false);

    window.addEventListener('hashchange', () => {
      if (window.location.hash === '#payments') selectView('payments', false);
      else if (window.location.hash === '#picks') selectView('picks', false);
      else if (window.location.hash === '#carpools') selectView('carpools', false);
      else if (window.location.hash === '#roster') selectView('roster', false);
    });
  }

  const expandedProfiles = new Set();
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
