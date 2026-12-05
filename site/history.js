(() => {
  const data = window.DUFFS_HISTORY;
  if (!data || !Array.isArray(data.events) || !data.events.length) return;

  const FOUNDER_MATCHERS = [
    /jeff\s+helget/i,
    /peter\s+griffin/i,
    /doug\s+moll/i,
    /(justin|jutty).*skyberg/i,
    /peter\s+larson/i,
    /kurt\s+bonham/i
  ];

  const isFounder = (name) => FOUNDER_MATCHERS.some((rx) => rx.test(name));

  const YEAR_LOGOS = {
    2023: { src: './images/duffs-2-logo.jpg', alt: '2nd Annual Duffs on the Bluffs 2023 logo' },
    2024: { src: './images/duffs-3-logo.png', alt: '3rd Annual Duffs on the Bluffs 2024 logo' },
    2025: { src: './images/duffs-4-logo.png', alt: '4th Annual Duffs on the Bluffs 2025 logo' },
    2026: { src: './images/duffs-5-logo.png', alt: '5th Annual Duffs on the Bluffs 2026 Cinco De Fore logo' }
  };

  // Pre-Squabbit events where full scorecards weren't digitally archived
  const LEGACY_EVENTS = [
    {
      year: 2023,
      edition: '2nd Annual',
      date: 'May 2023',
      lordOfTheDuffs: "Josh O'Connor",
      note: 'Tracked on paper prior to Squabbit; exact score lost to history.'
    }
  ];

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function fmtToPar(n) {
    if (n === 0) return 'E';
    return n > 0 ? `+${n}` : `${n}`;
  }

  function getEventHonors(ev) {
    const complete = ev.players.filter((p) => p.complete);
    if (!complete.length) return { low: null, high: null };
    const sorted = [...complete].sort((a, b) => a.gross - b.gross);
    return {
      low: sorted[0],
      high: sorted[sorted.length - 1]
    };
  }

  // ---------- 1. Roll of Honor ----------
  function renderRollOfHonor(activeYear, onSelectYear) {
    const el = document.getElementById('roll-of-honor');
    if (!el) return;

    const squabbitCards = data.events.map((ev) => {
      const { low, high } = getEventHonors(ev);
      const isActive = ev.year === activeYear;
      const logo = YEAR_LOGOS[ev.year];
      return `
        <article class="panel honor-card${isActive ? ' is-active' : ''}" data-year="${ev.year}">
          ${logo ? `<div class="honor-crest"><img src="${logo.src}" alt="${escapeHtml(logo.alt)}" loading="lazy"></div>` : ''}
          <header class="honor-head">
            <p class="eyebrow">${escapeHtml(ev.edition)} · ${escapeHtml(ev.date)}</p>
            <h3>${ev.year}${ev.subtitle && ev.year === 2026 ? ` <span class="honor-sub">${escapeHtml(ev.subtitle)}</span>` : ''}</h3>
          </header>
          <div class="honor-prizes">
            ${high ? `
              <div class="honor-row honor-lord">
                <span class="honor-label">Lord of the Duffs</span>
                <span class="honor-name">${escapeHtml(high.name)}</span>
                <span class="honor-score">${high.gross} <small>(${fmtToPar(high.toPar)})</small></span>
              </div>
            ` : ''}
            ${low ? `
              <div class="honor-row honor-low">
                <span class="honor-label">Low Gross</span>
                <span class="honor-name">${escapeHtml(low.name)}</span>
                <span class="honor-score">${low.gross} <small>(${fmtToPar(low.toPar)})</small></span>
              </div>
            ` : ''}
          </div>
          <button type="button" class="honor-jump" data-select-year="${ev.year}">View ${ev.year} scoreboard &darr;</button>
        </article>
      `;
    });

    const legacyCards = LEGACY_EVENTS.map((ev) => {
      const logo = YEAR_LOGOS[ev.year];
      return `
        <article class="panel honor-card honor-legacy" data-year="${ev.year}">
          ${logo ? `<div class="honor-crest"><img src="${logo.src}" alt="${escapeHtml(logo.alt)}" loading="lazy"></div>` : ''}
          <header class="honor-head">
            <p class="eyebrow">${escapeHtml(ev.edition)} · ${escapeHtml(ev.date)}</p>
            <h3>${ev.year}</h3>
          </header>
          <div class="honor-prizes">
            <div class="honor-row honor-lord">
              <span class="honor-label">Lord of the Duffs</span>
              <span class="honor-name">${escapeHtml(ev.lordOfTheDuffs)}</span>
              <span class="honor-score"><small>Score lost to history</small></span>
            </div>
            <div class="honor-row honor-low">
              <span class="honor-label">Pre-Squabbit Era</span>
              <p class="honor-legacy-note">${escapeHtml(ev.note)}</p>
            </div>
          </div>
          <span class="honor-archive-pill">Paper scorecards · Pre-Squabbit</span>
        </article>
      `;
    });

    el.innerHTML = [...squabbitCards, ...legacyCards].join('');

    el.querySelectorAll('[data-select-year]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const y = Number(btn.dataset.selectYear);
        onSelectYear(y);
        const target = document.getElementById('scoreboards');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  // ---------- 2. Expandable Hole-by-Hole Scorecard ----------
  function renderRoundScorecard(label, round, pars) {
    if (!round || !Array.isArray(round.holes)) return '';
    const front = round.holes.slice(0, 9);
    const back = round.holes.slice(9, 18);
    const frontPars = pars.slice(0, 9);
    const backPars = pars.slice(9, 18);

    const sumHoles = (arr) => arr.reduce((acc, v) => acc + (typeof v === 'number' ? v : 0), 0);
    const hasFront = front.some((v) => typeof v === 'number');
    const hasBack = back.some((v) => typeof v === 'number');

    const renderCell = (score, par) => {
      if (typeof score !== 'number') return '<td class="sc-empty">&mdash;</td>';
      const diff = score - par;
      let cls = 'sc-par';
      if (diff <= -2) cls = 'sc-eagle';
      else if (diff === -1) cls = 'sc-birdie';
      else if (score >= 10) cls = 'sc-blowup';
      else if (diff >= 3) cls = 'sc-triple';
      else if (diff === 2) cls = 'sc-double';
      else if (diff === 1) cls = 'sc-bogey';
      return `<td><span class="sc-val ${cls}">${score}</span></td>`;
    };

    const renderNine = (title, startHole, holesArr, parsArr, subLabel, subVal) => `
      <div class="sc-nine-wrap">
        <table class="sc-table">
          <thead>
            <tr>
              <th class="sc-lbl">${title}</th>
              ${parsArr.map((_, idx) => `<th>${startHole + idx}</th>`).join('')}
              <th class="sc-sum">${subLabel}</th>
            </tr>
            <tr class="sc-par-row">
              <th class="sc-lbl">Par</th>
              ${parsArr.map((p) => `<td>${p}</td>`).join('')}
              <td class="sc-sum">${parsArr.reduce((a, b) => a + b, 0)}</td>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th class="sc-lbl">Score</th>
              ${holesArr.map((s, idx) => renderCell(s, parsArr[idx])).join('')}
              <td class="sc-sum sc-sum-val">${subVal}</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;

    const metaBits = [
      `${round.gross} (${fmtToPar(round.toPar)})`,
      round.holesPlayed < 18 ? `${round.holesPlayed} holes` : null,
      round.putts != null ? `${round.putts} putts` : null
    ].filter(Boolean).join(' · ');

    return `
      <div class="sc-round">
        <div class="sc-round-head">
          <strong>${escapeHtml(label)}</strong>
          <span>${escapeHtml(metaBits)}</span>
        </div>
        <div class="sc-nines">
          ${renderNine('Front', 1, front, frontPars, 'Out', hasFront ? sumHoles(front) : '—')}
          ${renderNine('Back', 10, back, backPars, 'In', hasBack ? sumHoles(back) : '—')}
        </div>
      </div>
    `;
  }

  // ---------- 3. Year-by-Year Scoreboard ----------
  let activeYear = data.events[0].year;
  let sortMode = 'low'; // 'low' = classic low-to-high, 'high' = Lord of the Duffs high-to-low

  function renderScoreboard() {
    const tabsEl = document.getElementById('year-tabs');
    const sortEl = document.getElementById('sort-toggle');
    const boardEl = document.getElementById('scoreboard-app');
    if (!tabsEl || !boardEl) return;

    tabsEl.innerHTML = data.events.map((ev) => `
      <button type="button" class="year-tab${ev.year === activeYear ? ' is-active' : ''}" data-year-tab="${ev.year}" aria-pressed="${ev.year === activeYear}">
        ${ev.year} <small>${escapeHtml(ev.edition)}</small>
      </button>
    `).join('');

    tabsEl.querySelectorAll('[data-year-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeYear = Number(btn.dataset.yearTab);
        renderAll();
      });
    });

    if (sortEl) {
      sortEl.innerHTML = `
        <button type="button" class="sort-btn${sortMode === 'low' ? ' is-active' : ''}" data-sort="low" aria-pressed="${sortMode === 'low'}">Low &rarr; High</button>
        <button type="button" class="sort-btn${sortMode === 'high' ? ' is-active' : ''}" data-sort="high" aria-pressed="${sortMode === 'high'}">Lord of the Duffs (High &rarr; Low)</button>
      `;
      sortEl.querySelectorAll('[data-sort]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sortMode = btn.dataset.sort;
          renderScoreboard();
        });
      });
    }

    const ev = data.events.find((e) => e.year === activeYear) || data.events[0];
    const { low, high } = getEventHonors(ev);

    const complete = ev.players.filter((p) => p.complete);
    const partial = ev.players.filter((p) => !p.complete);

    complete.sort((a, b) => (sortMode === 'high' ? b.gross - a.gross : a.gross - b.gross) || a.name.localeCompare(b.name));
    partial.sort((a, b) => b.holesPlayed - a.holesPlayed || a.gross - b.gross);

    const ordered = [...complete, ...partial];

    let rankCounter = 0;
    let lastGross = null;
    let lastRank = 0;

    const rowsHtml = ordered.map((p, idx) => {
      let rankLabel = '—';
      if (p.complete) {
        rankCounter++;
        if (p.gross === lastGross) {
          rankLabel = `T${lastRank}`;
        } else {
          lastRank = rankCounter;
          lastGross = p.gross;
          rankLabel = String(rankCounter);
        }
      }

      const isLord = high && p.complete && p.gross === high.gross;
      const isLow = low && p.complete && p.gross === low.gross;

      const badges = [];
      if (isLord) badges.push('<span class="hist-badge hist-badge-lord">Lord of the Duffs</span>');
      if (isLow) badges.push('<span class="hist-badge hist-badge-low">Low Gross</span>');
      if (!p.complete) badges.push(`<span class="hist-badge hist-badge-partial">${p.holesPlayed} holes</span>`);
      if (isFounder(p.name)) badges.push('<a class="founder-tag" href="./founders.html">Founder</a>');

      const r1Text = p.r1 ? `${p.r1.gross} <small>(${fmtToPar(p.r1.toPar)})</small>` : '&mdash;';
      const r2Text = p.r2
        ? `${p.r2.gross} <small>(${fmtToPar(p.r2.toPar)}${p.r2.holesPlayed < 18 ? `, ${p.r2.holesPlayed}h` : ''})</small>`
        : '&mdash;';
      const totText = `${p.gross} <small>(${fmtToPar(p.toPar)})</small>`;
      const puttsText = p.putts != null ? String(p.putts) : '&mdash;';

      const detailId = `sc-${ev.year}-${idx}`;

      return `
        <tr class="lb-row${isLord ? ' is-lord' : ''}${isLow ? ' is-low' : ''}${!p.complete ? ' is-partial' : ''}" data-toggle-sc="${detailId}" tabindex="0" role="button" aria-expanded="false" aria-controls="${detailId}">
          <td class="lb-rank">${rankLabel}</td>
          <td class="lb-player">
            <div class="lb-player-inner">
              <span class="lb-chevron" aria-hidden="true"></span>
              <span class="lb-name">${escapeHtml(p.name)}</span>
              ${badges.join('')}
            </div>
          </td>
          <td class="lb-num lb-hide-sm">${r1Text}</td>
          <td class="lb-num lb-hide-sm">${r2Text}</td>
          <td class="lb-num lb-total">${totText}</td>
          <td class="lb-num lb-hide-md">${puttsText}</td>
        </tr>
        <tr class="lb-detail-row" id="${detailId}" hidden>
          <td colspan="6">
            <div class="sc-wrap">
              ${renderRoundScorecard('Round 1 · The Lowlands', p.r1, ev.courses.r1.pars)}
              ${renderRoundScorecard('Round 2 · The Highlands', p.r2, ev.courses.r2.pars)}
              <p class="sc-legend">
                <span><i class="sc-dot sc-eagle"></i> Eagle</span>
                <span><i class="sc-dot sc-birdie"></i> Birdie</span>
                <span><i class="sc-dot sc-double"></i> Double</span>
                <span><i class="sc-dot sc-triple"></i> +3 or more</span>
                <span><i class="sc-dot sc-blowup"></i> 10+ strokes</span>
              </p>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const activeLogo = YEAR_LOGOS[ev.year];

    boardEl.innerHTML = `
      <article class="panel lb-panel">
        <div class="lb-meta">
          <div class="lb-meta-title">
            ${activeLogo ? `<img class="lb-year-logo" src="${activeLogo.src}" alt="${escapeHtml(activeLogo.alt)}">` : ''}
            <div>
              <h3>${ev.year} · ${escapeHtml(ev.edition)}${ev.year === 2026 ? ' — ¡Cinco De Fore!' : ''}</h3>
              <p class="lb-sub">${escapeHtml(ev.date)} · Mississippi National Golf Links (Par ${ev.par}) · ${complete.length} completed 36 holes${partial.length ? `, ${partial.length} partial` : ''}</p>
            </div>
          </div>
          <span class="lb-hint">Click any player for hole-by-hole scorecard</span>
        </div>
        <div class="lb-table-wrap">
          <table class="lb-table">
            <thead>
              <tr>
                <th class="lb-rank">#</th>
                <th>Player</th>
                <th class="lb-num lb-hide-sm">R1 · Lowlands</th>
                <th class="lb-num lb-hide-sm">R2 · Highlands</th>
                <th class="lb-num">Total</th>
                <th class="lb-num lb-hide-md">Putts</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </article>
    `;

    boardEl.querySelectorAll('[data-toggle-sc]').forEach((row) => {
      const toggle = (e) => {
        if (e.target && e.target.closest('a')) return;
        const target = document.getElementById(row.dataset.toggleSc);
        if (!target) return;
        const isOpen = !target.hidden;
        target.hidden = isOpen;
        row.classList.toggle('is-open', !isOpen);
        row.setAttribute('aria-expanded', String(!isOpen));
      };
      row.addEventListener('click', toggle);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle(e);
        }
      });
    });
  }

  // ---------- 4. All-Time Records & Career Stats ----------
  function renderRecordsAndCareer() {
    const recEl = document.getElementById('records-grid');
    const careerEl = document.getElementById('career-app');

    let high36 = null;
    let low36 = null;
    let high18 = null;
    let low18 = null;
    let worstHole = null;
    let eagles = [];
    let mostPutts = null;
    let fewestPutts = null;

    const careerMap = new Map();

    data.events.forEach((ev) => {
      const { high: lordWinner } = getEventHonors(ev);

      ev.players.forEach((p) => {
        if (!careerMap.has(p.name)) {
          careerMap.set(p.name, {
            name: p.name,
            events36: 0,
            totalGross36: 0,
            best36: null,
            worst36: null,
            lordTitles: 0,
            birdiesPlus: 0,
            rounds18: 0,
            totalGross18: 0
          });
        }
        const c = careerMap.get(p.name);

        if (p.complete) {
          c.events36++;
          c.totalGross36 += p.gross;
          if (c.best36 === null || p.gross < c.best36) c.best36 = p.gross;
          if (c.worst36 === null || p.gross > c.worst36) c.worst36 = p.gross;
          if (lordWinner && p.gross === lordWinner.gross) c.lordTitles++;

          if (!high36 || p.gross > high36.gross) high36 = { name: p.name, gross: p.gross, toPar: p.toPar, year: ev.year };
          if (!low36 || p.gross < low36.gross) low36 = { name: p.name, gross: p.gross, toPar: p.toPar, year: ev.year };

          if (p.putts != null) {
            if (!mostPutts || p.putts > mostPutts.putts) mostPutts = { name: p.name, putts: p.putts, year: ev.year };
            if (!fewestPutts || p.putts < fewestPutts.putts) fewestPutts = { name: p.name, putts: p.putts, year: ev.year };
          }
        }

        const checkRound = (round, courseName, pars) => {
          if (!round) return;
          if (round.holesPlayed === 18) {
            c.rounds18++;
            c.totalGross18 += round.gross;
            if (!high18 || round.gross > high18.gross) high18 = { name: p.name, gross: round.gross, toPar: round.toPar, course: courseName, year: ev.year };
            if (!low18 || round.gross < low18.gross) low18 = { name: p.name, gross: round.gross, toPar: round.toPar, course: courseName, year: ev.year };
          }
          round.holes.forEach((score, i) => {
            if (typeof score !== 'number') return;
            const par = pars[i];
            const diff = score - par;
            if (diff <= -1) c.birdiesPlus++;
            if (diff <= -2) {
              eagles.push({ name: p.name, score, par, hole: i + 1, course: courseName, year: ev.year });
            }
            if (!worstHole || score > worstHole.score || (score === worstHole.score && diff > worstHole.diff)) {
              worstHole = { name: p.name, score, par, diff, hole: i + 1, course: courseName, year: ev.year };
            }
          });
        };

        checkRound(p.r1, 'Lowlands', ev.courses.r1.pars);
        checkRound(p.r2, 'Highlands', ev.courses.r2.pars);
      });
    });

    // Credit pre-Squabbit Lord of the Duffs titles on the Career Leaderboard
    LEGACY_EVENTS.forEach((ev) => {
      if (ev.lordOfTheDuffs && careerMap.has(ev.lordOfTheDuffs)) {
        careerMap.get(ev.lordOfTheDuffs).lordTitles++;
      }
    });

    if (recEl) {
      const cards = [
        high36 && {
          eyebrow: 'All-Time Lord of the Duffs',
          stat: `${high36.gross}`,
          sub: `${fmtToPar(high36.toPar)} · 36 holes`,
          who: `${high36.name} (${high36.year})`,
          accent: 'gold'
        },
        low36 && {
          eyebrow: 'Lowest 36-Hole Score',
          stat: `${low36.gross}`,
          sub: `${fmtToPar(low36.toPar)} · 36 holes`,
          who: `${low36.name} (${low36.year})`,
          accent: 'pine'
        },
        high18 && {
          eyebrow: 'Highest Single Round',
          stat: `${high18.gross}`,
          sub: `${fmtToPar(high18.toPar)} · ${high18.course}`,
          who: `${high18.name} (${high18.year})`,
          accent: 'gold'
        },
        low18 && {
          eyebrow: 'Lowest Single Round',
          stat: `${low18.gross}`,
          sub: `${fmtToPar(low18.toPar)} · ${low18.course}`,
          who: `${low18.name} (${low18.year})`,
          accent: 'pine'
        },
        worstHole && {
          eyebrow: 'Most Glorious Single Hole',
          stat: `${worstHole.score}`,
          sub: `+${worstHole.diff} on ${worstHole.course} #${worstHole.hole} (Par ${worstHole.par})`,
          who: `${worstHole.name} (${worstHole.year})`,
          accent: 'gold'
        },
        eagles.length && {
          eyebrow: eagles.length === 1 ? 'Only Eagle in Duffs History' : 'Eagles Recorded',
          stat: `${eagles[0].score}`,
          sub: `Par ${eagles[0].par} · ${eagles[0].course} #${eagles[0].hole}`,
          who: `${eagles[0].name} (${eagles[0].year})`,
          accent: 'pine'
        },
        mostPutts && {
          eyebrow: 'Most Putts (36 Holes)',
          stat: `${mostPutts.putts}`,
          sub: `${(mostPutts.putts / 36).toFixed(2)} putts/hole`,
          who: `${mostPutts.name} (${mostPutts.year})`,
          accent: 'gold'
        },
        fewestPutts && {
          eyebrow: 'Fewest Putts (36 Holes)',
          stat: `${fewestPutts.putts}`,
          sub: `${(fewestPutts.putts / 36).toFixed(2)} putts/hole`,
          who: `${fewestPutts.name} (${fewestPutts.year})`,
          accent: 'pine'
        }
      ].filter(Boolean);

      recEl.innerHTML = cards.map((card) => `
        <article class="panel record-card record-${card.accent}">
          <p class="eyebrow">${escapeHtml(card.eyebrow)}</p>
          <p class="record-stat">${escapeHtml(card.stat)}</p>
          <p class="record-sub">${escapeHtml(card.sub)}</p>
          <p class="record-who">${escapeHtml(card.who)}</p>
        </article>
      `).join('');
    }

    if (careerEl) {
      const players = Array.from(careerMap.values())
        .filter((c) => c.events36 > 0)
        .sort((a, b) => (a.totalGross18 / a.rounds18) - (b.totalGross18 / b.rounds18));

      const rows = players.map((c) => {
        const avg18 = (c.totalGross18 / c.rounds18).toFixed(1);
        const badges = [];
        if (c.lordTitles > 0) {
          badges.push(`<span class="hist-badge hist-badge-lord">Lord &times;${c.lordTitles}</span>`);
        }
        if (isFounder(c.name)) {
          badges.push('<a class="founder-tag" href="./founders.html">Founder</a>');
        }
        return `
          <tr>
            <td class="lb-player">
              <div class="lb-player-inner">
                <span class="lb-name">${escapeHtml(c.name)}</span>
                ${badges.join('')}
              </div>
            </td>
            <td class="lb-num">${c.events36}</td>
            <td class="lb-num">${c.best36}</td>
            <td class="lb-num">${c.worst36}</td>
            <td class="lb-num lb-total">${avg18}</td>
            <td class="lb-num lb-hide-sm">${c.birdiesPlus}</td>
          </tr>
        `;
      }).join('');

      careerEl.innerHTML = `
        <article class="panel lb-panel">
          <div class="lb-meta">
            <div>
              <h3>Squabbit-Era Career Stats (2024–2026)</h3>
              <p class="lb-sub">Sorted by 18-hole scoring average across completed 36-hole Invitationals.</p>
            </div>
          </div>
          <div class="lb-table-wrap">
            <table class="lb-table career-table">
              <thead>
                <tr>
                  <th>Player</th>
                  <th class="lb-num">Events</th>
                  <th class="lb-num">Best 36</th>
                  <th class="lb-num">High 36</th>
                  <th class="lb-num">Avg / 18</th>
                  <th class="lb-num lb-hide-sm">Birdies+</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </article>
      `;
    }
  }

  function renderAll() {
    renderRollOfHonor(activeYear, (y) => {
      activeYear = y;
      renderAll();
    });
    renderScoreboard();
  }

  renderAll();
  renderRecordsAndCareer();
})();
