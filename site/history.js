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
  const getFounderLabel = (name) => (/jeff\s+helget/i.test(name) ? 'Founder and Chairman' : 'Founder');

  const YEAR_LOGOS = {
    2023: { src: './images/duffs-2-logo.jpg', alt: '2nd Annual Duffs on the Bluffs 2023 logo' },
    2024: { src: './images/duffs-3-logo.png', alt: '3rd Annual Duffs on the Bluffs 2024 logo' },
    2025: { src: './images/duffs-4-logo.png', alt: '4th Annual Duffs on the Bluffs 2025 logo' },
    2026: { src: './images/duffs-5-logo.png', alt: '5th Annual Duffs on the Bluffs 2026 Cinco De Fore logo' }
  };

  const YEAR_ALBUMS = {
    2026: { url: 'https://photos.app.goo.gl/CycRHceCBTLnv2Uh9', label: '5th Annual' },
    2025: { url: 'https://photos.app.goo.gl/cgMkdLTLKmCVAgjj7', label: '4th Annual' },
    2024: { url: 'https://photos.app.goo.gl/vRLLmWnazUrNFFx59', label: '3rd Annual' },
    2023: { url: 'https://photos.app.goo.gl/rMxcTCGfTciP74gm9', label: '2nd Annual' }
  };

  const LORD_HEADSHOTS = {
    'nathan guimont': './images/nathan-guimont.jpg',
    "josh o'connor": './images/josh-oconnor.jpg',
    'luke dlouhy': './images/luke-dlouhy.jpg'
  };

  function getLordHeadshot(name) {
    const key = String(name || '').toLowerCase().replace(/[’‘]/g, "'").trim();
    return LORD_HEADSHOTS[key] || '';
  }

  const TROPHY_CASE_PHOTOS = [
    {
      src: './images/trophy-booby-2026.jpg',
      year: 2026,
      caption: '2026 Booby Prize (Nathan Guimont, 307) — Vintage Taco Bell driver headcover & Level Best Golf "The Angle Iron" hinged adjustable club.'
    },
    {
      src: './images/trophy-booby-2025.jpg',
      year: 2025,
      caption: '2025 Booby Prize (Josh O’Connor, 309) — 90 orange Nitro Crossfire golf balls (two 45-ball value boxes).'
    },
    {
      src: './images/trophy-booby-2024.jpg',
      year: 2024,
      caption: '2024 Booby Prize (Luke Dlouhy, 267) — Birdie Bath portable personal golf ball cleaner.'
    },
    {
      src: './images/trophy-booby-2023.jpg',
      year: 2023,
      caption: '2023 Inaugural Booby Prize (Josh O’Connor) — Telescoping stainless steel golf ball retriever.'
    },
    {
      src: './images/trophy-duffle-pig.jpg',
      year: 'Bounty',
      caption: 'The Duffle Pig (Unclaimed) — The vintage Duffer McSwine figurine awaits the first Duff to find a lost prior-year commemorative Duffs golf ball during tournament play.'
    }
  ];

  const HIGHLIGHT_PHOTOS = [
    {
      src: './images/duffs-header-1120.jpg',
      thumb: './images/duffs-header-800.jpg',
      year: 2026,
      caption: '2026 clubhouse group photo with the Lord of the Duffs Trophy.',
      pos: '46% 38%'
    },
    {
      src: './images/gallery/2026-hole-10-teebox.jpg',
      year: 2026,
      caption: 'Overlooking the valley from the Hole 10 tee box.',
      pos: '50% 42%'
    },
    {
      src: './images/gallery/2026-sticker-collage.jpg',
      year: 2026,
      caption: 'Three years of Duffs stickers leaving their mark on the course.',
      pos: '50% 48%'
    },
    {
      src: './images/lord-of-the-duffs-crop-450.webp',
      year: 2026,
      caption: 'The traveling Lord of the Duffs Trophy and its coveted booby prizes.',
      pos: '50% 45%'
    },
    {
      src: './images/gallery/2025-group-photo.jpg',
      year: 2025,
      caption: 'The 4th Annual crew gathered outside Mississippi National.',
      pos: '50% 42%'
    },
    {
      src: './images/gallery/2025-exhibition-pre-round.jpg',
      year: 2025,
      caption: 'Blue skies and carts lined up before the Exhibition Round.',
      pos: '50% 52%'
    },
    {
      src: './images/gallery/2025-duffguys.jpg',
      year: 2025,
      caption: 'Smiles on the green during the 4th Annual.',
      pos: '50% 32%'
    },
    {
      src: './images/gallery/2025-bunker-troubles.jpg',
      year: 2025,
      caption: 'Deep in the beach — classic Duffs bunker troubles.',
      pos: '55% 38%'
    },
    {
      src: './images/gallery/2025-at-the-cabin.jpg',
      year: 2025,
      caption: 'Sunday evening festivities, firepit, and cornhole back at the cabin.',
      pos: '50% 45%'
    },
    {
      src: './images/gallery/2024-group-with-towel.jpg',
      year: 2024,
      caption: '3rd Annual Duffs showing off the custom logo golf towels.',
      pos: '50% 45%'
    },
    {
      src: './images/gallery/2024-kellys-bar.jpg',
      year: 2024,
      caption: "Burgers, cold beers, and watching the Timberwolves beat the Nuggets in Game 7 at Kelly's.",
      pos: '50% 48%'
    },
    {
      src: './images/gallery/2024-on-seventeen-green.jpg',
      year: 2024,
      caption: 'Golden-hour putting on the 17th green beneath the bluffs.',
      pos: '50% 62%'
    },
    {
      src: './images/gallery/2023-duffs-pose.jpg',
      year: 2023,
      caption: 'Checking the scorecard while the gallery approves in the background.',
      pos: '50% 35%'
    },
    {
      src: './images/gallery/2023-exhibition-sights.jpg',
      year: 2023,
      caption: 'Taking in the bluffs during the 2nd Annual Exhibition Round.',
      pos: '50% 48%'
    },
    {
      src: './images/gallery/2023-highlands-tee-off.jpg',
      year: 2023,
      caption: 'Stepping up to the Highlands tee box with the whole crew watching.',
      pos: '50% 46%'
    },
    {
      src: './images/original-duffs.jpg',
      year: 2022,
      caption: 'From the inaugural May 23, 2022 outing — the golf was bad, the times were great.',
      pos: '50% 56%'
    }
  ];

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
            <h3><span>${ev.year}</span>${ev.subtitle && ev.year === 2026 ? `<span class="honor-sub">${escapeHtml(ev.subtitle)}</span>` : ''}</h3>
          </header>
          <div class="honor-prizes">
            ${high ? (() => {
              const photo = getLordHeadshot(high.name);
              return `
              <div class="honor-row honor-lord${photo ? ' honor-lord-with-photo' : ''}">
                ${photo ? `<img class="honor-lord-photo" src="${photo}" width="600" height="800" alt="${escapeHtml(high.name)}, ${ev.year} Lord of the Duffs" loading="lazy">` : ''}
                <div class="honor-lord-copy">
                  <span class="honor-label">Lord of the Duffs</span>
                  <span class="honor-name">${escapeHtml(high.name)}</span>
                  <span class="honor-score">${high.gross} <small>(${fmtToPar(high.toPar)})</small></span>
                </div>
              </div>
              `;
            })() : ''}
            ${low ? `
              <div class="honor-row honor-low">
                <span class="honor-label">Low Gross</span>
                <span class="honor-name">${escapeHtml(low.name)}</span>
                <span class="honor-score">${low.gross} <small>(${fmtToPar(low.toPar)})</small></span>
              </div>
            ` : ''}
          </div>
          <div class="honor-actions">
            <button type="button" class="honor-jump" data-select-year="${ev.year}">Scoreboard &darr;</button>
            ${YEAR_ALBUMS[ev.year] ? `<a class="honor-photos" href="${YEAR_ALBUMS[ev.year].url}" target="_blank" rel="noopener">Photos &nearr;</a>` : ''}
          </div>
        </article>
      `;
    });

    const legacyCards = LEGACY_EVENTS.map((ev) => {
      const logo = YEAR_LOGOS[ev.year];
      const album = YEAR_ALBUMS[ev.year];
      return `
        <article class="panel honor-card honor-legacy" data-year="${ev.year}">
          ${logo ? `<div class="honor-crest"><img src="${logo.src}" alt="${escapeHtml(logo.alt)}" loading="lazy"></div>` : ''}
          <header class="honor-head">
            <p class="eyebrow">${escapeHtml(ev.edition)} · ${escapeHtml(ev.date)}</p>
            <h3>${ev.year}</h3>
          </header>
          <div class="honor-prizes">
            ${(() => {
              const photo = getLordHeadshot(ev.lordOfTheDuffs);
              return `
              <div class="honor-row honor-lord${photo ? ' honor-lord-with-photo' : ''}">
                ${photo ? `<img class="honor-lord-photo" src="${photo}" width="600" height="800" alt="${escapeHtml(ev.lordOfTheDuffs)}, ${ev.year} Lord of the Duffs" loading="lazy">` : ''}
                <div class="honor-lord-copy">
                  <span class="honor-label">Lord of the Duffs</span>
                  <span class="honor-name">${escapeHtml(ev.lordOfTheDuffs)}</span>
                  <span class="honor-score"><small>Score lost to history</small></span>
                </div>
              </div>
              `;
            })()}
            <div class="honor-row honor-low">
              <span class="honor-label">Pre-Squabbit Era</span>
              <p class="honor-legacy-note">${escapeHtml(ev.note)}</p>
            </div>
          </div>
          <div class="honor-actions">
            ${album ? `<a class="honor-photos honor-photos-full" href="${album.url}" target="_blank" rel="noopener">View ${ev.year} Photos &nearr;</a>` : '<span class="honor-archive-pill">Paper scorecards · Pre-Squabbit</span>'}
          </div>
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
      else if (diff >= 4) cls = 'sc-quad';
      else if (diff === 3) cls = 'sc-triple';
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

    const activeTabsHtml = data.events.map((ev) => `
      <button type="button" class="year-tab${ev.year === activeYear ? ' is-active' : ''}" data-year-tab="${ev.year}" aria-pressed="${ev.year === activeYear}">
        ${ev.year} <small>${escapeHtml(ev.edition)}</small>
      </button>
    `).join('');

    const preSquabbitHtml = [2023, 2022].map((yr) => `
      <span class="year-tab is-archived" aria-disabled="true" title="Pre-Squabbit era — no digital scorebook on file">
        ${yr} <small>Pre-Squabbit</small>
      </span>
    `).join('');

    tabsEl.innerHTML = activeTabsHtml + preSquabbitHtml;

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
      const isYou = Boolean(window.DUFFS_AUTH && window.DUFFS_AUTH.matchesName(p.name));

      const badges = [];
      if (isYou) badges.push('<span class="you-tag">You</span>');
      if (isLord) badges.push('<span class="hist-badge hist-badge-lord">Lord of the Duffs</span>');
      if (isLow) badges.push('<span class="hist-badge hist-badge-low">Low Gross</span>');
      if (!p.complete) badges.push(`<span class="hist-badge hist-badge-partial">${p.holesPlayed} holes</span>`);
      if (isFounder(p.name)) badges.push(`<a class="founder-tag" href="./founders.html">${getFounderLabel(p.name)}</a>`);

      const r1Text = p.r1 ? `${p.r1.gross} <small>(${fmtToPar(p.r1.toPar)})</small>` : '&mdash;';
      const r2Text = p.r2
        ? `${p.r2.gross} <small>(${fmtToPar(p.r2.toPar)}${p.r2.holesPlayed < 18 ? `, ${p.r2.holesPlayed}h` : ''})</small>`
        : '&mdash;';
      const totText = `${p.gross} <small>(${fmtToPar(p.toPar)})</small>`;
      const puttsText = p.putts != null ? String(p.putts) : '&mdash;';

      const detailId = `sc-${ev.year}-${idx}`;

      return `
        <tr class="lb-row${isLord ? ' is-lord' : ''}${isLow ? ' is-low' : ''}${isYou ? ' is-you' : ''}${!p.complete ? ' is-partial' : ''}" data-toggle-sc="${detailId}" tabindex="0" role="button" aria-expanded="false" aria-controls="${detailId}">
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
              <p class="sc-legend" aria-label="Scorecard legend">
                <span><i class="sc-val sc-key sc-eagle" aria-hidden="true">2</i> Eagle&minus;</span>
                <span><i class="sc-val sc-key sc-birdie" aria-hidden="true">3</i> Birdie</span>
                <span><i class="sc-val sc-key sc-par" aria-hidden="true">4</i> Par</span>
                <span><i class="sc-val sc-key sc-bogey" aria-hidden="true">5</i> Bogey</span>
                <span><i class="sc-val sc-key sc-double" aria-hidden="true">6</i> Double</span>
                <span><i class="sc-val sc-key sc-triple" aria-hidden="true">7</i> Triple</span>
                <span><i class="sc-val sc-key sc-quad" aria-hidden="true">8</i> Quad+</span>
                <span><i class="sc-val sc-key sc-blowup" aria-hidden="true">10</i> 10+</span>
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
        const isYou = Boolean(window.DUFFS_AUTH && window.DUFFS_AUTH.matchesName(c.name));
        const badges = [];
        if (isYou) badges.push('<span class="you-tag">You</span>');
        if (c.lordTitles > 0) {
          badges.push(`<span class="hist-badge hist-badge-lord">Lord &times;${c.lordTitles}</span>`);
        }
        if (isFounder(c.name)) {
          badges.push(`<a class="founder-tag" href="./founders.html">${getFounderLabel(c.name)}</a>`);
        }
        return `
          <tr${isYou ? ' class="is-you"' : ''}>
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

  // ---------- 5. Photo Archive & Lightbox ----------
  function renderPhotoArchive() {
    const albumsEl = document.getElementById('album-links');
    const filtersEl = document.getElementById('photo-filters');
    const galleryEl = document.getElementById('photo-gallery');
    const dialog = document.getElementById('photo-lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbCap = document.getElementById('lightbox-caption');
    const lbAlbum = document.getElementById('lightbox-album');
    const lbClose = document.getElementById('lightbox-close');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');

    if (albumsEl) {
      const years = Object.keys(YEAR_ALBUMS).map(Number).sort((a, b) => b - a);
      albumsEl.innerHTML = years.map((yr) => {
        const album = YEAR_ALBUMS[yr];
        return `
          <a class="album-card" href="${album.url}" target="_blank" rel="noopener">
            <span class="album-year">${yr}</span>
            <span class="album-meta">
              <strong>${escapeHtml(album.label)}</strong>
              <small>Google Photos Album &nearr;</small>
            </span>
          </a>
        `;
      }).join('');
    }

    if (!galleryEl) return;

    const photoYears = Array.from(new Set(HIGHLIGHT_PHOTOS.map((p) => p.year))).sort((a, b) => b - a);
    let activeFilter = 'all';
    let visiblePhotos = HIGHLIGHT_PHOTOS;
    let lightboxPhotos = HIGHLIGHT_PHOTOS;
    let currentIdx = 0;

    function showPhoto(idx) {
      if (!lightboxPhotos.length || !lbImg || !lbCap) return;
      currentIdx = (idx + lightboxPhotos.length) % lightboxPhotos.length;
      const item = lightboxPhotos[currentIdx];
      lbImg.src = item.src;
      lbImg.alt = item.caption;
      lbCap.textContent = typeof item.year === 'number'
        ? `${item.year} — ${item.caption}`
        : item.caption;
      const album = YEAR_ALBUMS[item.year];
      if (lbAlbum) {
        if (album) {
          lbAlbum.href = album.url;
          lbAlbum.textContent = `Open ${item.year} Album \u2197`;
          lbAlbum.hidden = false;
        } else {
          lbAlbum.hidden = true;
        }
      }
    }

    function openLightboxList(list, idx) {
      if (!dialog || !list || !list.length) return;
      lightboxPhotos = list;
      showPhoto(idx);
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }

    // Wire Trophy Case artifact cards into the shared History lightbox
    document.querySelectorAll('[data-trophy-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openLightboxList(TROPHY_CASE_PHOTOS, Number(btn.dataset.trophyIdx || 0));
      });
    });

    function drawGallery() {
      visiblePhotos = activeFilter === 'all'
        ? HIGHLIGHT_PHOTOS
        : HIGHLIGHT_PHOTOS.filter((p) => String(p.year) === String(activeFilter));

      const filterAlbumLink = document.getElementById('photo-filter-album');
      if (filterAlbumLink) {
        const album = activeFilter !== 'all' ? YEAR_ALBUMS[Number(activeFilter)] : null;
        if (album) {
          filterAlbumLink.href = album.url;
          filterAlbumLink.textContent = `Open full ${activeFilter} album \u2197`;
          filterAlbumLink.hidden = false;
        } else {
          filterAlbumLink.hidden = true;
        }
      }

      if (filtersEl) {
        const buttons = [
          `<button type="button" class="sort-btn${activeFilter === 'all' ? ' is-active' : ''}" data-photo-year="all" aria-pressed="${activeFilter === 'all'}">All Highlights (${HIGHLIGHT_PHOTOS.length})</button>`,
          ...photoYears.map((yr) => {
            const count = HIGHLIGHT_PHOTOS.filter((p) => p.year === yr).length;
            const active = String(activeFilter) === String(yr);
            return `<button type="button" class="sort-btn${active ? ' is-active' : ''}" data-photo-year="${yr}" aria-pressed="${active}">${yr} (${count})</button>`;
          })
        ];
        filtersEl.innerHTML = buttons.join('');
        filtersEl.querySelectorAll('[data-photo-year]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeFilter = btn.dataset.photoYear;
            drawGallery();
          });
        });
      }

      galleryEl.innerHTML = visiblePhotos.map((photo, idx) => `
        <figure class="panel photo-card" data-photo-idx="${idx}" tabindex="0" role="button" aria-label="View photo: ${escapeHtml(photo.caption)}">
          <div class="photo-thumb">
            <img src="${photo.thumb || photo.src}" alt="${escapeHtml(photo.caption)}" style="object-position: ${photo.pos || '50% 50%'}" loading="lazy">
            <span class="photo-year-badge">${photo.year}</span>
          </div>
          <figcaption>${escapeHtml(photo.caption)}</figcaption>
        </figure>
      `).join('');

      galleryEl.querySelectorAll('[data-photo-idx]').forEach((card) => {
        const open = () => {
          openLightboxList(visiblePhotos, Number(card.dataset.photoIdx));
        };
        card.addEventListener('click', open);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
          }
        });
      });
    }

    drawGallery();

    if (!dialog) return;
    if (lbClose) lbClose.addEventListener('click', () => dialog.close());
    if (lbPrev) lbPrev.addEventListener('click', () => showPhoto(currentIdx - 1));
    if (lbNext) lbNext.addEventListener('click', () => showPhoto(currentIdx + 1));

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') showPhoto(currentIdx - 1);
      else if (e.key === 'ArrowRight') showPhoto(currentIdx + 1);
    });
  }

  function hydrateEvolutionCounts() {
    const counts = { 2022: 6, 2023: 12 };
    data.events.forEach((ev) => {
      if (Array.isArray(ev.players)) counts[ev.year] = ev.players.length;
    });

    const maxCount = Math.max(...Object.values(counts), 1);

    Object.entries(counts).forEach(([year, count]) => {
      const pill = document.querySelector(`[data-field-count="${year}"]`);
      if (pill) pill.textContent = `${count} ${count === 1 ? 'Duff' : 'Duffs'}`;
      const bar = document.querySelector(`[data-milestone-year="${year}"] .milestone-bar span`);
      if (bar) bar.style.setProperty('--pct', `${Math.round((count / maxCount) * 100)}%`);
    });

    // Live 2027 confirmed count from the Public Roster CSV (gracefully keeps "RSVP Open" offline / on file://)
    const pill2027 = document.querySelector('[data-field-count="2027"]');
    if (!pill2027 || window.location.protocol === 'file:') return;

    const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRXcYZODAzOATS36jlPWGQGB6TVGTPRQTlWqbLIBe9VNq-qEX_K4JY-dv0LUft3fRfrY2uaRSVDinNN/pub?gid=1446350301&single=true&output=csv';
    fetch(CSV_URL)
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((text) => {
        const parseRow = (line) => {
          const cols = [];
          let field = '';
          let inQ = false;
          for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (inQ) {
              if (ch === '"' && line[i + 1] === '"') { field += '"'; i++; }
              else if (ch === '"') inQ = false;
              else field += ch;
            } else if (ch === '"') {
              inQ = true;
            } else if (ch === ',') {
              cols.push(field.trim());
              field = '';
            } else {
              field += ch;
            }
          }
          cols.push(field.trim());
          return cols;
        };
        const lines = text.split(/\r?\n/).slice(1).filter((l) => l.trim());
        const latest = new Map();
        lines.forEach((line) => {
          const cols = parseRow(line);
          const name = cols[0] || '';
          const attending = cols[1] || '';
          const key = name.toLowerCase().replace(/\s+/g, ' ');
          if (key) latest.set(key, /^yes\b/i.test(attending));
        });
        const confirmed = Array.from(latest.values()).filter(Boolean).length;
        if (confirmed > 0) {
          pill2027.textContent = `${confirmed} Confirmed`;
        }
      })
      .catch(() => {});
  }

  function renderHouseOfHorrors() {
    const root = document.getElementById('horrors-app');
    if (!root) return;

    const courses = {
      lowlands: {
        name: 'The Lowlands',
        pars: null,
        holes: Array.from({ length: 18 }, (_, i) => ({
          hole: i + 1,
          par: 4,
          count: 0,
          strokesSum: 0,
          overSum: 0,
          birdiesPlus: 0,
          doublePlus: 0,
          worst: null
        }))
      },
      highlands: {
        name: 'The Highlands',
        pars: null,
        holes: Array.from({ length: 18 }, (_, i) => ({
          hole: i + 1,
          par: 4,
          count: 0,
          strokesSum: 0,
          overSum: 0,
          birdiesPlus: 0,
          doublePlus: 0,
          worst: null
        }))
      }
    };

    const blowups = [];

    data.events.forEach((ev) => {
      const r1Pars = ev.courses && ev.courses.r1 && ev.courses.r1.pars;
      const r2Pars = ev.courses && ev.courses.r2 && ev.courses.r2.pars;
      if (Array.isArray(r1Pars) && !courses.lowlands.pars) {
        courses.lowlands.pars = r1Pars;
        r1Pars.forEach((p, idx) => { courses.lowlands.holes[idx].par = p; });
      }
      if (Array.isArray(r2Pars) && !courses.highlands.pars) {
        courses.highlands.pars = r2Pars;
        r2Pars.forEach((p, idx) => { courses.highlands.holes[idx].par = p; });
      }

      const ingest = (round, courseKey, pars) => {
        if (!round || !Array.isArray(round.holes) || !Array.isArray(pars)) return;
        const cObj = courses[courseKey];
        round.holes.forEach((score, i) => {
          if (typeof score !== 'number' || typeof pars[i] !== 'number') return;
          const slot = cObj.holes[i];
          const over = score - pars[i];
          slot.count++;
          slot.strokesSum += score;
          slot.overSum += over;
          if (over <= -1) slot.birdiesPlus++;
          if (over >= 2) slot.doublePlus++;
          if (!slot.worst || score > slot.worst.score || (score === slot.worst.score && ev.year > slot.worst.year)) {
            slot.worst = { score, over, player: round._player, year: ev.year };
          }
          if (score >= 11) {
            blowups.push({
              score,
              par: pars[i],
              over,
              hole: i + 1,
              course: cObj.name,
              player: round._player,
              year: ev.year
            });
          }
        });
      };

      (ev.players || []).forEach((p) => {
        if (p.r1) ingest({ ...p.r1, _player: p.name }, 'lowlands', r1Pars);
        if (p.r2) ingest({ ...p.r2, _player: p.name }, 'highlands', r2Pars);
      });
    });

    blowups.sort((a, b) => (b.score - a.score) || (b.over - a.over) || (b.year - a.year));
    const topBlowups = blowups.slice(0, 6);

    let activeCourse = 'lowlands';

    function draw() {
      const c = courses[activeCourse];
      const ranked = c.holes
        .filter((h) => h.count > 0)
        .map((h) => ({
          ...h,
          avgScore: h.strokesSum / h.count,
          avgOver: h.overSum / h.count,
          dblPct: Math.round((h.doublePlus / h.count) * 100)
        }))
        .sort((a, b) => b.avgOver - a.avgOver);

      const maxAvgOver = Math.max(...ranked.map((h) => h.avgOver), 1);
      const hardest3 = ranked.slice(0, 3);
      const easiest3 = [...ranked].reverse().slice(0, 3);

      const blowupCards = topBlowups.map((b, idx) => `
        <article class="panel blowup-card${idx === 0 ? ' is-top' : ''}">
          <div class="blowup-score-badge">
            <strong>${b.score}</strong>
            <span>+${b.over}</span>
          </div>
          <div class="blowup-copy">
            <span class="blowup-course">${escapeHtml(b.course)} · Hole #${b.hole} <small>(Par ${b.par})</small></span>
            <strong>${escapeHtml(b.player)}</strong>
            <span class="blowup-year">${b.year} Invitational</span>
          </div>
        </article>
      `).join('');

      const rowsHtml = ranked.map((h, idx) => {
        const pct = Math.max(8, Math.round((h.avgOver / maxAvgOver) * 100));
        const tierClass = idx < 3 ? 'is-hard' : (idx >= ranked.length - 3 ? 'is-easy' : '');
        const worstTxt = h.worst
          ? `<strong>${h.worst.score}</strong> <small>(${escapeHtml(h.worst.player)}, ${h.worst.year})</small>`
          : '&mdash;';
        return `
          <tr class="horror-row ${tierClass}">
            <td class="horror-rank">${idx + 1}</td>
            <td class="horror-hole"><strong>Hole ${h.hole}</strong> <span class="horror-par">Par ${h.par}</span></td>
            <td class="horror-avg">
              <div class="horror-bar-wrap">
                <span class="horror-over">+${h.avgOver.toFixed(2)}</span>
                <span class="horror-bar" aria-hidden="true"><span style="--hpct:${pct}%"></span></span>
              </div>
            </td>
            <td class="horror-num">${h.avgScore.toFixed(2)}</td>
            <td class="horror-num lb-hide-sm">${h.dblPct}%</td>
            <td class="horror-num lb-hide-sm">${h.birdiesPlus}</td>
            <td class="horror-worst">${worstTxt}</td>
          </tr>
        `;
      }).join('');

      root.innerHTML = `
        <div class="horrors-blowups-block">
          <div class="photo-subhead">
            <h3>Single-Hole Blowup Hall of Fame</h3>
            <p>The highest single-hole scores ever carded in digital Duffs history (2024–2026).</p>
          </div>
          <div class="blowup-grid">${blowupCards}</div>
        </div>

        <article class="panel horrors-board">
          <div class="horrors-head">
            <div>
              <h3>Course Difficulty Breakdown</h3>
              <p class="horrors-sub">Every hole ranked from toughest to friendliest across ${ranked[0] ? ranked[0].count : 0} recorded rounds (2024–2026).</p>
            </div>
            <div class="sort-toggle" role="group" aria-label="Select course for hole difficulty">
              <button type="button" class="sort-btn${activeCourse === 'lowlands' ? ' is-active' : ''}" data-horror-course="lowlands" aria-pressed="${activeCourse === 'lowlands'}">The Lowlands</button>
              <button type="button" class="sort-btn${activeCourse === 'highlands' ? ' is-active' : ''}" data-horror-course="highlands" aria-pressed="${activeCourse === 'highlands'}">The Highlands</button>
            </div>
          </div>

          <div class="horrors-spotlights">
            <div class="horror-spot is-hard">
              <span class="horror-spot-label">Bluff Killers (Hardest 3)</span>
              <div class="horror-spot-pills">
                ${hardest3.map((h) => `<span><strong>#${h.hole}</strong> (Par ${h.par}) · +${h.avgOver.toFixed(2)}</span>`).join('')}
              </div>
            </div>
            <div class="horror-spot is-easy">
              <span class="horror-spot-label">Birdie Bait (Easiest 3)</span>
              <div class="horror-spot-pills">
                ${easiest3.map((h) => `<span><strong>#${h.hole}</strong> (Par ${h.par}) · +${h.avgOver.toFixed(2)}</span>`).join('')}
              </div>
            </div>
          </div>

          <div class="lb-table-wrap">
            <table class="lb-table horror-table">
              <thead>
                <tr>
                  <th scope="col" class="horror-rank">Rank</th>
                  <th scope="col">Hole</th>
                  <th scope="col">Avg vs Par</th>
                  <th scope="col" class="horror-num">Avg</th>
                  <th scope="col" class="horror-num lb-hide-sm">Double+</th>
                  <th scope="col" class="horror-num lb-hide-sm">Birdies+</th>
                  <th scope="col">Worst Score</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </article>
      `;

      root.querySelectorAll('[data-horror-course]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCourse = btn.dataset.horrorCourse;
          draw();
        });
      });
    }

    draw();
  }

  function renderAll() {
    renderRollOfHonor(activeYear, (y) => {
      activeYear = y;
      renderAll();
    });
    renderScoreboard();
  }

  hydrateEvolutionCounts();
  renderAll();
  renderRecordsAndCareer();
  renderHouseOfHorrors();
  renderPhotoArchive();

  if (window.DUFFS_AUTH && window.DUFFS_AUTH.onChange) {
    window.DUFFS_AUTH.onChange(() => {
      renderScoreboard();
      renderRecordsAndCareer();
    });
  }
})();
