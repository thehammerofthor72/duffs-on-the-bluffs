(() => {
  'use strict';

  const data = window.DUFFS_HISTORY;
  if (!data || !Array.isArray(data.events)) return;

  const TOTAL_PAST_DUFFS = 5; // 2022–2026
  const ALL_YEARS = [2022, 2023, 2024, 2025, 2026, 2027];

  const FOUNDERS_ROSTER = [
    {
      key: 'jeff helget',
      name: 'Jeff Helget',
      shortName: 'Jeff Helget',
      nickname: 'The Chairman',
      role: 'Chairman of the Committee of Duffs',
      portrait: './images/jeff-helget.jpg',
      years: [2022, 2023, 2024, 2025, 2026],
      confirmed2027: true
    },
    {
      key: 'peter griffin',
      name: 'Peter Griffin',
      shortName: '“Bad” Peter',
      nickname: 'Bad Peter',
      role: 'Czar of Suspicious Score Improvement on the Back 18',
      portrait: './images/peter-griffin.jpg',
      years: [2022, 2023, 2024, 2025, 2026],
      confirmed2027: true,
      raceContender: true
    },
    {
      key: 'doug moll',
      name: 'Doug Moll',
      shortName: 'Doug Moll',
      nickname: 'Czar of Libations',
      role: 'Czar of Exotic Libations',
      portrait: './images/doug-moll.jpg',
      years: [2022, 2023, 2024, 2025, 2026],
      confirmed2027: true,
      raceContender: true
    },
    {
      key: 'justin skyberg',
      name: 'Justin “Jutty” Skyberg',
      shortName: 'Jutty Skyberg',
      nickname: 'Prodigal Czar',
      role: 'Czar of Performance Altering Substances',
      portrait: './images/justin-jutty-skyberg.jpg',
      years: [2022, 2023, 2024],
      confirmed2027: true,
      prodigalReturn: true
    },
    {
      key: 'peter larson',
      name: 'Peter Larson',
      shortName: '“Good” Peter',
      nickname: 'Poet Laureate',
      role: 'Poet Laureate',
      portrait: './images/peter-larson.jpg',
      years: [2022, 2023, 2024, 2025, 2026],
      confirmed2027: true
    },
    {
      key: 'kurt bonham',
      name: 'Kurt Bonham',
      shortName: 'Kurt Bonham',
      nickname: 'El Zar',
      role: 'El Zar del Premio al Bobo',
      portrait: './images/kurt-bonham.jpg',
      years: [2022, 2023, 2024, 2025, 2026],
      confirmed2027: true,
      raceContender: true
    }
  ];

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function normalize(name) {
    const raw = String(name || '')
      .replace(/[\u2018\u2019]/g, "'")
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
    if (/^(justin|jutty).*skyberg$/.test(raw)) return 'justin skyberg';
    return raw;
  }

  function avg(arr) {
    if (!arr.length) return null;
    return arr.reduce((s, n) => s + n, 0) / arr.length;
  }

  // ---------- Aggregate Full 2024–2026 Stats per Founder ----------
  const statsByKey = new Map();
  FOUNDERS_ROSTER.forEach((f) => {
    statsByKey.set(f.key, {
      founder: f,
      complete36: [],
      rounds18: [], // { year, course, gross, toPar }
      r1Scores: [],
      r2Scores: [],
      birdies: 0,
      pars: 0,
      holePerf: new Map() // "Lowlands|#12" -> { course, hole, par, sumOver, count, worst }
    });
  });

  data.events.forEach((ev) => {
    const r1Pars = (ev.courses && ev.courses.r1 && ev.courses.r1.pars) || [];
    const r2Pars = (ev.courses && ev.courses.r2 && ev.courses.r2.pars) || [];

    (ev.players || []).forEach((p) => {
      const key = normalize(p.name);
      const st = statsByKey.get(key);
      if (!st) return;

      if (p.complete && typeof p.gross === 'number') {
        st.complete36.push({ year: ev.year, gross: p.gross, toPar: p.toPar });
      }

      const processRound = (rd, courseLabel, pars, list) => {
        if (!rd || typeof rd.gross !== 'number' || rd.holesPlayed !== 18) return;
        list.push(rd.gross);
        st.rounds18.push({ year: ev.year, course: courseLabel, gross: rd.gross, toPar: rd.toPar });

        if (Array.isArray(rd.holes)) {
          rd.holes.forEach((score, i) => {
            const par = pars[i];
            if (typeof score !== 'number' || typeof par !== 'number') return;
            const diff = score - par;
            if (diff <= -1) st.birdies++;
            else if (diff === 0) st.pars++;

            const hKey = `${courseLabel}|${i + 1}`;
            if (!st.holePerf.has(hKey)) {
              st.holePerf.set(hKey, { course: courseLabel, hole: i + 1, par, sumOver: 0, count: 0, worst: 0 });
            }
            const rec = st.holePerf.get(hKey);
            rec.sumOver += diff;
            rec.count += 1;
            if (score > rec.worst) rec.worst = score;
          });
        }
      };

      processRound(p.r1, 'Lowlands', r1Pars, st.r1Scores);
      processRound(p.r2, 'Highlands', r2Pars, st.r2Scores);
    });
  });

  function getNemesisHole(st) {
    let worst = null;
    st.holePerf.forEach((h) => {
      const avgOver = h.sumOver / h.count;
      if (!worst || avgOver > worst.avgOver || (avgOver === worst.avgOver && h.worst > worst.worst)) {
        worst = { ...h, avgOver };
      }
    });
    return worst;
  }

  // ---------- 1. Hall of Founders Plaques + Expandable Official Dossiers ----------
  function renderFounderPlaques() {
    const profiles = window.DUFFS_PROFILES || {};

    document.querySelectorAll('[data-founder-stats]').forEach((slot) => {
      const key = normalize(slot.dataset.founderStats);
      const st = statsByKey.get(key);
      if (!st) return;

      const f = st.founder;
      const playedText = `${f.years.length} of ${TOTAL_PAST_DUFFS}`;
      const prof = profiles[key] || {};
      const r1Avg = avg(st.r1Scores);
      const r2Avg = avg(st.r2Scores);
      const best18 = st.rounds18.length
        ? st.rounds18.reduce((best, r) => (r.gross < best.gross ? r : best), st.rounds18[0])
        : null;
      const nemesis = getNemesisHole(st);

      let topStatsHtml = '';
      if (st.complete36.length > 0) {
        const low = Math.min(...st.complete36.map((x) => x.gross));
        const high = Math.max(...st.complete36.map((x) => x.gross));
        topStatsHtml = `
          <dl class="founder-stat-grid">
            <div><dt>Duffs Played</dt><dd>${playedText}</dd></div>
            <div><dt>Low 36h</dt><dd>${low}</dd></div>
            <div><dt>High 36h</dt><dd>${high}</dd></div>
          </dl>
        `;
      } else if (st.rounds18.length > 0) {
        const r = st.rounds18[0];
        topStatsHtml = `
          <dl class="founder-stat-grid founder-stat-grid-2">
            <div><dt>Duffs Played</dt><dd>${playedText}</dd></div>
            <div><dt>${r.year} (18h)</dt><dd>${r.gross}</dd></div>
          </dl>
        `;
      }

      const dossierChips = [];
      if (best18) {
        dossierChips.push(`<span><strong>Best 18:</strong> ${best18.gross} (${best18.year} ${best18.course})</span>`);
      }
      if (r1Avg !== null && r2Avg !== null) {
        const delta = r2Avg - r1Avg;
        const deltaStr = delta < 0 ? `${delta.toFixed(1)}` : `+${delta.toFixed(1)}`;
        dossierChips.push(`<span><strong>Lowlands / Highlands:</strong> ${r1Avg.toFixed(1)} / ${r2Avg.toFixed(1)} (${deltaStr})</span>`);
      }
      if (nemesis) {
        dossierChips.push(`<span class="dossier-nemesis"><strong>Nemesis Hole:</strong> ${nemesis.course} #${nemesis.hole} (+${nemesis.avgOver.toFixed(1)} avg · high ${nemesis.worst})</span>`);
      }

      const dossierId = `dossier-${key.replace(/[^a-z0-9]+/g, '-')}`;
      const bioHtml = prof.bio ? `<p class="founder-dossier-bio">${escapeHtml(prof.bio)}</p>` : '';

      slot.innerHTML = `
        ${topStatsHtml}
        <div class="founder-plaque-actions">
          <button type="button" class="founder-dossier-btn" aria-expanded="false" aria-controls="${dossierId}" data-dossier-toggle="${dossierId}">
            Official Dossier <span class="founder-dossier-caret" aria-hidden="true">&#9662;</span>
          </button>
          <a class="founder-history-link" href="./history.html#career">Career &rarr;</a>
        </div>
        <div class="founder-dossier" id="${dossierId}" hidden>
          ${bioHtml}
          ${dossierChips.length ? `<div class="founder-dossier-chips">${dossierChips.join('')}</div>` : ''}
        </div>
      `;

      const toggleBtn = slot.querySelector('[data-dossier-toggle]');
      const panel = slot.querySelector(`#${dossierId}`);
      if (toggleBtn && panel) {
        toggleBtn.addEventListener('click', () => {
          const opening = panel.hidden;
          panel.hidden = !opening;
          toggleBtn.setAttribute('aria-expanded', String(opening));
          toggleBtn.classList.toggle('is-open', opening);
        });
      }

      slot.hidden = false;
    });
  }

  // ---------- 2. The Great Race to Break 100 (Kurt vs. Doug vs. Bad Peter) ----------
  function renderRaceTo99() {
    const root = document.getElementById('race-to-99-app');
    if (!root) return;

    const contenders = FOUNDERS_ROSTER
      .filter((f) => f.raceContender)
      .map((f) => {
        const st = statsByKey.get(f.key);
        const rounds = [...(st ? st.rounds18 : [])].sort((a, b) => a.gross - b.gross);
        const best = rounds[0] || null;
        const strokesAway = best ? Math.max(0, best.gross - 99) : null;
        const broken = Boolean(best && best.gross < 100);
        // Progress scale: 140 -> 0%, 99 -> 100%
        const pct = best ? Math.max(8, Math.min(100, Math.round(((140 - best.gross) / (140 - 99)) * 100))) : 0;
        const chronoRounds = [...(st ? st.rounds18 : [])].sort((a, b) => b.year - a.year || (a.course === 'Lowlands' ? -1 : 1));
        return { f, best, strokesAway, broken, pct, chronoRounds };
      })
      .sort((a, b) => (a.best ? a.best.gross : 999) - (b.best ? b.best.gross : 999));

    const leaderScore = contenders[0] && contenders[0].best ? contenders[0].best.gross : null;

    root.innerHTML = contenders.map((c, idx) => {
      const isLeader = c.best && c.best.gross === leaderScore;
      const badgeTxt = c.broken
        ? 'SUB-100 ACHIEVED!'
        : (isLeader ? `Closest Brush · ${c.strokesAway} away` : `${c.strokesAway} strokes shy of 99`);
      const attemptsHtml = c.chronoRounds.map((r) => {
        const isBest = c.best && r.gross === c.best.gross && r.year === c.best.year && r.course === c.best.course;
        return `<span class="race-chip${isBest ? ' is-best' : ''}"><strong>${r.gross}</strong> &rsquo;${String(r.year).slice(2)} ${escapeHtml(r.course)}</span>`;
      }).join('');

      // Ascending number-line ruler: 99 (left, 0%) -> 135 (right, 100%)
      const scaleMin = 99;
      const scaleMax = 135;
      const bestPos = c.best
        ? Math.max(0, Math.min(94, Math.round(((c.best.gross - scaleMin) / (scaleMax - scaleMin)) * 100)))
        : 94;

      return `
        <article class="panel race-card${isLeader ? ' is-leader' : ''}">
          <header class="race-card-head">
            <img class="race-avatar" src="${escapeHtml(c.f.portrait)}" width="120" height="140" alt="${escapeHtml(c.f.name)}" loading="lazy">
            <div class="race-id">
              <div class="race-name-row">
                <h3>${escapeHtml(c.f.name)}</h3>
                <span class="race-rank-pill">#${idx + 1}</span>
              </div>
              <p class="race-role">${escapeHtml(c.f.role)}</p>
              <span class="race-status-pill${isLeader ? ' is-hot' : ''}">${escapeHtml(badgeTxt)}</span>
            </div>
          </header>

          <div class="race-meter-block">
            <div class="race-meter-labels">
              <span class="race-target">Goal: <strong>99</strong></span>
              <span>Personal Best: <strong>${c.best ? c.best.gross : '—'}</strong> ${c.best ? `(&rsquo;${String(c.best.year).slice(2)} ${c.best.course})` : ''}</span>
            </div>
            <div class="race-ruler" aria-label="${escapeHtml(c.f.name)} best round is ${c.best ? c.best.gross : 'unrecorded'}, ${c.strokesAway} strokes above 99">
              <div class="race-ruler-track">
                <span class="race-ruler-gap" style="--gap: ${bestPos}%"></span>
                <span class="race-ruler-flag" title="Sub-100 Goal">99</span>
                <span class="race-ruler-pin" style="--pos: ${bestPos}%" title="Personal Best: ${c.best ? c.best.gross : '—'}">${c.best ? c.best.gross : '—'}</span>
              </div>
              <div class="race-ruler-ticks" aria-hidden="true">
                <span>&#9971; 99</span>
                <span>110</span>
                <span>120</span>
                <span>135</span>
              </div>
            </div>
          </div>

          <div class="race-attempts">
            <span class="race-attempts-label">Recorded 18-Hole Rounds (2024–2026)</span>
            <div class="race-chips">${attemptsHtml}</div>
          </div>
        </article>
      `;
    }).join('');
  }

  // ---------- 3. The Founders Cup & Back-18 Suspicion Index ----------
  function renderFoundersCup() {
    const root = document.getElementById('founders-cup-app');
    if (!root) return;

    const rows = FOUNDERS_ROSTER.map((f) => {
      const st = statsByKey.get(f.key);
      const avg36 = avg(st.complete36.map((x) => x.gross));
      const best18 = st.rounds18.length ? Math.min(...st.rounds18.map((r) => r.gross)) : null;
      const r1Avg = avg(st.r1Scores);
      const r2Avg = avg(st.r2Scores);
      const delta = (r1Avg !== null && r2Avg !== null) ? (r2Avg - r1Avg) : null;
      return {
        f,
        avg36,
        best18,
        r1Avg,
        r2Avg,
        delta,
        birdies: st.birdies,
        pars: st.pars,
        roundsCount: st.rounds18.length
      };
    }).sort((a, b) => {
      if (a.avg36 === null && b.avg36 === null) return 0;
      if (a.avg36 === null) return 1;
      if (b.avg36 === null) return -1;
      return a.avg36 - b.avg36;
    });

    // Find biggest Highlands improver for the tongue-in-cheek verdict box
    const withDelta = rows.filter((r) => r.delta !== null).sort((a, b) => a.delta - b.delta);
    const topImprover = withDelta[0];
    const badPeter = rows.find((r) => r.f.key === 'peter griffin');
    const doug = rows.find((r) => r.f.key === 'doug moll');

    const tbodyHtml = rows.map((r, idx) => {
      let deltaHtml = '<span class="fcup-delta-na">18h only</span>';
      if (r.delta !== null) {
        const cls = r.delta <= -1 ? 'is-better' : (r.delta >= 1 ? 'is-worse' : 'is-flat');
        const sign = r.delta > 0 ? '+' : '';
        deltaHtml = `<span class="fcup-delta ${cls}">${sign}${r.delta.toFixed(1)}</span>`;
      }

      return `
        <tr>
          <td class="fcup-rank">${r.avg36 !== null ? idx + 1 : '—'}</td>
          <td>
            <div class="fcup-who">
              <img class="fcup-mini-avatar" src="${escapeHtml(r.f.portrait)}" width="48" height="58" alt="" loading="lazy">
              <div>
                <strong>${escapeHtml(r.f.name)}</strong>
                <small>${escapeHtml(r.f.nickname)}</small>
              </div>
            </div>
          </td>
          <td class="fcup-num"><strong>${r.avg36 !== null ? r.avg36.toFixed(1) : '—'}</strong></td>
          <td class="fcup-num">${r.best18 !== null ? r.best18 : '—'}</td>
          <td class="fcup-num lb-hide-sm">${r.r1Avg !== null ? r.r1Avg.toFixed(1) : '—'}</td>
          <td class="fcup-num lb-hide-sm">${r.r2Avg !== null ? r.r2Avg.toFixed(1) : '—'}</td>
          <td class="fcup-num">${deltaHtml}</td>
          <td class="fcup-num lb-hide-md">${r.birdies} / ${r.pars}</td>
        </tr>
      `;
    }).join('');

    const verdictHtml = (topImprover && badPeter && doug) ? `
      <div class="fcup-verdict">
        <span class="fcup-verdict-badge">Back-18 Audit Verdict</span>
        <p>
          <strong>${escapeHtml(topImprover.f.name)}</strong> quietly holds the steepest Highlands drop among all Founders (<strong>${topImprover.delta.toFixed(1)}</strong> strokes/round, powered by a 37-stroke 2025 swing: 152 &rarr; 115).
          Official Czar <strong>${escapeHtml(badPeter.f.name)}</strong> sits at <strong>${badPeter.delta.toFixed(1)}</strong> (highlighted by his legendary 125 &rarr; 106 back-18 surge in 2025), while <strong>${escapeHtml(doug.f.name)}</strong> suffers the reverse curse at <strong>+${doug.delta.toFixed(1)}</strong> on the Highlands.
        </p>
      </div>
    ` : '';

    root.innerHTML = `
      <article class="panel fcup-panel">
        <div class="lb-table-wrap">
          <table class="lb-table fcup-table">
            <thead>
              <tr>
                <th scope="col" class="fcup-rank">#</th>
                <th scope="col">Founder</th>
                <th scope="col" class="fcup-num">36h Avg</th>
                <th scope="col" class="fcup-num">Best 18</th>
                <th scope="col" class="fcup-num lb-hide-sm">Lowlands</th>
                <th scope="col" class="fcup-num lb-hide-sm">Highlands</th>
                <th scope="col" class="fcup-num" title="Highlands Avg minus Lowlands Avg (negative = better on Round 2)">Back-18 &Delta;</th>
                <th scope="col" class="fcup-num lb-hide-md">Bird / Par</th>
              </tr>
            </thead>
            <tbody>${tbodyHtml}</tbody>
          </table>
        </div>
        ${verdictHtml}
      </article>
    `;
  }

  // ---------- 4. Iron Duff Attendance Matrix (2022–2027) ----------
  function renderIronDuffs() {
    const root = document.getElementById('iron-duffs-app');
    if (!root) return;

    const rowsHtml = FOUNDERS_ROSTER.map((f) => {
      const isIron = f.years.length === TOTAL_PAST_DUFFS;
      const cells = ALL_YEARS.map((yr) => {
        if (yr === 2027) {
          return f.prodigalReturn
            ? `<td><span class="iron-cell is-return" title="2027 Prodigal Return">Return</span></td>`
            : `<td><span class="iron-cell is-upcoming" title="Confirmed for 2027">&#10003;</span></td>`;
        }
        const attended = f.years.includes(yr);
        return attended
          ? `<td><span class="iron-cell is-yes" aria-label="Attended ${yr}">&#10003;</span></td>`
          : `<td><span class="iron-cell is-ir" title="Missed ${yr} (Injured Reserve)">IR</span></td>`;
      }).join('');

      const badge = isIron
        ? '<span class="iron-badge is-iron">Iron Duff &middot; 5/5</span>'
        : '<span class="iron-badge is-return">Prodigal Return &rsquo;27</span>';

      return `
        <tr>
          <td class="iron-name-cell">
            <div class="fcup-who">
              <img class="fcup-mini-avatar" src="${escapeHtml(f.portrait)}" width="48" height="58" alt="" loading="lazy">
              <div>
                <strong>${escapeHtml(f.name)}</strong>
                ${badge}
              </div>
            </div>
          </td>
          ${cells}
        </tr>
      `;
    }).join('');

    root.innerHTML = `
      <article class="panel iron-panel">
        <div class="lb-table-wrap">
          <table class="lb-table iron-table">
            <thead>
              <tr>
                <th scope="col">Founding Member</th>
                ${ALL_YEARS.map((yr) => `<th scope="col" class="iron-yr${yr === 2027 ? ' is-next' : ''}">${yr}</th>`).join('')}
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </article>
    `;
  }

  renderFounderPlaques();
  renderRaceTo99();
  renderFoundersCup();
  renderIronDuffs();
})();
