(() => {
  'use strict';

  const COURSE_PARS = {
    redwing:   [4, 4, 5, 3, 4, 3, 4, 5, 4, 3, 5, 4, 3, 4, 3, 4, 5, 4], // Par 71
    lowlands:  [4, 5, 4, 3, 4, 3, 4, 3, 5, 5, 3, 5, 4, 3, 4, 4, 3, 5], // Par 71
    highlands: [4, 3, 4, 3, 5, 3, 5, 4, 4, 5, 3, 4, 3, 5, 4, 4, 3, 5]  // Par 71
  };

  const LOCAL_PLAY_KEY = 'duffs-play-phase1-v1';
  const OVERRIDE_KEY = 'duffs-live-firebase-override-v1';
  const POLL_MS = 25000;

  // Real 2026 Lord of the Duffs Final Standings (shown as a pre-tee-off preview until
  // the first 2027 live score is recorded in Firebase or Local Preview).
  const PREVIEW_2026_STANDINGS = [
    { name: 'Nathan Guimont', toPar: 165, holes: 36 },
    { name: 'Micah Haworth',  toPar: 160, holes: 36 },
    { name: "Josh O'Connor",  toPar: 151, holes: 36 },
    { name: 'Peter Larson',   toPar: 143, holes: 36 },
    { name: 'Luke Dlouhy',    toPar: 138, holes: 36 },
    { name: 'Mike Nystuen',   toPar: 120, holes: 36 },
    { name: 'Ryan Corrigan',  toPar: 110, holes: 36 },
    { name: 'Peter Griffin',  toPar: 100, holes: 36 },
    { name: 'Doug Moll',      toPar: 90,  holes: 36 },
    { name: 'Kurt Bonham',    toPar: 88,  holes: 36 },
    { name: 'Ryan Mattson',   toPar: 57,  holes: 36 },
    { name: 'Chris Thomson',  toPar: 56,  holes: 36 },
    { name: 'Jake Conklin',   toPar: 44,  holes: 36 },
    { name: 'Luke Buer',      toPar: 43,  holes: 36 },
    { name: 'Rob Cayton',     toPar: 43,  holes: 36 },
    { name: 'Jeff Helget',    toPar: 42,  holes: 36 },
    { name: 'Adam Feuring',   toPar: 33,  holes: 36 },
    { name: 'Vu Ha',          toPar: 25,  holes: 36 },
    { name: 'Caleb Kaihoi',   toPar: 24,  holes: 36 }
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

  // Format "Josh O'Connor" -> "J. O'Connor", 'Justin "Jutty" Skyberg' -> "J. Skyberg"
  function formatShortName(fullName) {
    const cleaned = String(fullName || '')
      .replace(/["\u201C\u201D][^"\u201C\u201D]*["\u201C\u201D]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned) return 'Duff';
    const parts = cleaned.split(' ');
    if (parts.length === 1) return parts[0];
    const firstInitial = parts[0].charAt(0).toUpperCase();
    const lastName = parts[parts.length - 1];
    return `${firstInitial}. ${lastName}`;
  }

  function fmtToPar(n) {
    if (n === 0) return 'E';
    return n > 0 ? `+${n}` : `${n}`;
  }

  function loadEffectiveConfig() {
    const base = window.DUFFS_LIVE_CONFIG || { enabled: false, eventId: 'duffs2027', firebase: {} };
    try {
      const raw = localStorage.getItem(OVERRIDE_KEY);
      if (raw) {
        const ov = JSON.parse(raw);
        if (ov && ov.firebase && ov.firebase.databaseURL) {
          return {
            enabled: true,
            eventId: ov.eventId || base.eventId || 'duffs2027',
            firebase: { ...(base.firebase || {}), ...ov.firebase }
          };
        }
      }
    } catch (_) {}
    return base;
  }

  // Normalize Firebase RTDB `events/{eventId}/scores` snapshot into per-course arrays
  function normalizeRemoteScores(rawScores) {
    const out = { redwing: {}, lowlands: {}, highlands: {} };
    if (!rawScores || typeof rawScores !== 'object') return out;

    ['redwing', 'lowlands', 'highlands'].forEach((cid) => {
      const cNode = rawScores[cid];
      if (!cNode || typeof cNode !== 'object') return;
      Object.entries(cNode).forEach(([pKey, pVal]) => {
        if (!pVal || typeof pVal !== 'object') return;
        const name = String(pVal.name || pKey).trim();
        if (!name) return;
        const holesObj = pVal.holes || {};
        const arr = new Array(18).fill(null);
        for (let h = 1; h <= 18; h++) {
          const entry = holesObj[`h${h}`];
          if (entry && typeof entry.strokes === 'number' && entry.strokes > 0) {
            arr[h - 1] = entry;
          }
        }
        out[cid][name] = arr;
      });
    });
    return out;
  }

  function readLocalPlayScores() {
    try {
      const raw = localStorage.getItem(LOCAL_PLAY_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.scores) return null;
      return {
        redwing: parsed.scores.redwing || {},
        lowlands: parsed.scores.lowlands || {},
        highlands: parsed.scores.highlands || {}
      };
    } catch (_) {
      return null;
    }
  }

  function aggregateScope(scoresByCourse, courseIds) {
    const byPlayer = new Map();

    courseIds.forEach((cid) => {
      const pars = COURSE_PARS[cid];
      const courseMap = (scoresByCourse && scoresByCourse[cid]) || {};
      Object.entries(courseMap).forEach(([name, holesArr]) => {
        if (!Array.isArray(holesArr)) return;
        let gross = 0;
        let parSum = 0;
        let holes = 0;
        for (let i = 0; i < 18; i++) {
          const e = holesArr[i];
          if (e && typeof e.strokes === 'number' && e.strokes > 0) {
            gross += e.strokes;
            parSum += pars[i];
            holes++;
          }
        }
        if (!holes) return;
        const prev = byPlayer.get(name) || { name, gross: 0, parSum: 0, holes: 0 };
        prev.gross += gross;
        prev.parSum += parSum;
        prev.holes += holes;
        byPlayer.set(name, prev);
      });
    });

    return Array.from(byPlayer.values()).map((p) => ({
      name: p.name,
      gross: p.gross,
      toPar: p.gross - p.parSum,
      holes: p.holes
    }));
  }

  // Assign PGA TOUR-style ranks with "T" prefix on ties
  function assignRanks(rows, sortMode) {
    const sorted = [...rows].sort((a, b) => {
      if (sortMode === 'low') {
        if (a.toPar !== b.toPar) return a.toPar - b.toPar;
      } else {
        if (b.toPar !== a.toPar) return b.toPar - a.toPar;
      }
      if (b.holes !== a.holes) return b.holes - a.holes;
      return a.name.localeCompare(b.name);
    });

    const counts = new Map();
    sorted.forEach((r) => counts.set(r.toPar, (counts.get(r.toPar) || 0) + 1));

    let currentRank = 1;
    return sorted.map((r, idx) => {
      if (idx > 0 && sorted[idx - 1].toPar !== r.toPar) {
        currentRank = idx + 1;
      }
      const isTied = (counts.get(r.toPar) || 0) > 1;
      return {
        ...r,
        rankNum: currentRank,
        posLabel: isTied ? `T${currentRank}` : String(currentRank)
      };
    });
  }

  function buildChipHtml(row, maxHoles, href) {
    const isLeader = row.rankNum === 1;
    const scoreClass = row.toPar < 0 ? 'is-under' : (row.toPar === 0 ? 'is-even' : (isLeader ? 'is-leader-score' : ''));
    const thruLabel = row.holes >= maxHoles ? 'F' : String(row.holes);
    return `
      <a class="ticker-item${isLeader ? ' is-leader' : ''}" href="${href}" title="${escapeHtml(row.name)}: ${fmtToPar(row.toPar)} (Thru ${thruLabel})">
        <span class="ticker-pos">${escapeHtml(row.posLabel)}</span>
        <span class="ticker-name">${escapeHtml(formatShortName(row.name))}</span>
        <span class="ticker-score ${scoreClass}">${escapeHtml(fmtToPar(row.toPar))}</span>
        <span class="ticker-thru">${escapeHtml(thruLabel)}</span>
      </a>
    `;
  }

  function initTicker() {
    const root = document.getElementById('live-ticker');
    if (!root) return;

    const badgeDot = root.querySelector('[data-ticker-dot]');
    const badgeState = root.querySelector('[data-ticker-state]');
    const badgeSub = root.querySelector('[data-ticker-sub]');
    const viewport = root.querySelector('[data-ticker-viewport]');
    const track = root.querySelector('[data-ticker-track]');
    const prevBtn = root.querySelector('[data-ticker-prev]');
    const nextBtn = root.querySelector('[data-ticker-next]');
    const cta = root.querySelector('[data-ticker-cta]');
    if (!viewport || !track) return;

    const LINGER_MS = 5000;        // Pause ~5s at the top of the leaderboard before scrolling
    const MANUAL_PAUSE_MS = 3200;  // Brief pause after arrow click or touch swipe before resuming
    const SPEED_PX_PER_SEC = 44;   // Smooth broadcast scroll speed

    let lastRenderKey = '';
    let groupWidth = 0;
    let isLooping = false;
    let isHovered = false;
    let isFocused = false;
    let isPointerDown = false;
    let pauseUntil = performance.now() + LINGER_MS;
    let lastTs = 0;
    let scrollPos = 0;
    let rafId = 0;

    const reducedMotionMql = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    function updateArrowState() {
      const canScroll = track.scrollWidth > viewport.clientWidth + 8;
      if (prevBtn) prevBtn.disabled = !canScroll;
      if (nextBtn) nextBtn.disabled = !canScroll;
      root.classList.toggle('has-scroll', canScroll);
    }

    function stopAutoLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTs = 0;
    }

    function tick(ts) {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden || (reducedMotionMql && reducedMotionMql.matches)) {
        lastTs = ts;
        return;
      }

      if (!lastTs) {
        lastTs = ts;
        return;
      }
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;

      const maxScroll = viewport.scrollWidth - viewport.clientWidth;
      if (maxScroll <= 4) return;

      if (isHovered || isFocused || isPointerDown || ts < pauseUntil) {
        scrollPos = viewport.scrollLeft;
        return;
      }

      scrollPos += SPEED_PX_PER_SEC * dt;

      if (isLooping && groupWidth > 0 && scrollPos >= groupWidth) {
        // Completed a full lap back to #1 — reset invisibly to 0 and linger 5s at the top
        scrollPos = 0;
        viewport.scrollLeft = 0;
        pauseUntil = ts + LINGER_MS;
        return;
      }

      if (!isLooping && scrollPos >= maxScroll) {
        scrollPos = 0;
        viewport.scrollLeft = 0;
        pauseUntil = ts + LINGER_MS;
        return;
      }

      viewport.scrollLeft = scrollPos;
    }

    function startAutoLoop(lingerMs) {
      stopAutoLoop();
      scrollPos = viewport.scrollLeft;
      pauseUntil = performance.now() + (typeof lingerMs === 'number' ? lingerMs : LINGER_MS);
      if (!(reducedMotionMql && reducedMotionMql.matches)) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function stepScroll(direction) {
      const maxScroll = viewport.scrollWidth - viewport.clientWidth;
      if (maxScroll <= 4) return;

      pauseUntil = performance.now() + MANUAL_PAUSE_MS;
      const step = Math.max(180, Math.round(viewport.clientWidth * 0.55));
      let cur = viewport.scrollLeft;

      if (isLooping && groupWidth > 0) {
        if (direction < 0 && cur < 8) {
          // Wrap cleanly into the duplicated tail so clicking Left at #1 peeks at the end
          viewport.scrollLeft = groupWidth;
          cur = groupWidth;
        } else if (direction > 0 && cur >= groupWidth - 4) {
          viewport.scrollLeft = cur - groupWidth;
          cur = viewport.scrollLeft;
        }
      }

      const target = Math.max(0, Math.min(maxScroll, cur + direction * step));
      viewport.scrollTo({ left: target, behavior: 'smooth' });
      scrollPos = target;
    }

    if (prevBtn) prevBtn.addEventListener('click', () => stepScroll(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepScroll(1));

    root.addEventListener('mouseenter', () => { isHovered = true; });
    root.addEventListener('mouseleave', () => {
      isHovered = false;
      scrollPos = viewport.scrollLeft;
    });
    root.addEventListener('focusin', () => { isFocused = true; });
    root.addEventListener('focusout', (e) => {
      if (!root.contains(e.relatedTarget)) {
        isFocused = false;
        scrollPos = viewport.scrollLeft;
      }
    });
    viewport.addEventListener('pointerdown', () => {
      isPointerDown = true;
      pauseUntil = performance.now() + MANUAL_PAUSE_MS;
    }, { passive: true });
    window.addEventListener('pointerup', () => {
      if (isPointerDown) {
        isPointerDown = false;
        scrollPos = viewport.scrollLeft;
        pauseUntil = performance.now() + MANUAL_PAUSE_MS;
      }
    }, { passive: true });
    viewport.addEventListener('wheel', () => {
      pauseUntil = performance.now() + MANUAL_PAUSE_MS;
      scrollPos = viewport.scrollLeft;
    }, { passive: true });

    function setupLoopLayout() {
      const existingClone = track.querySelector('.ticker-group[data-clone="1"]');
      if (existingClone) existingClone.remove();

      const group = track.querySelector('.ticker-group');
      if (!group) return;

      groupWidth = group.scrollWidth;
      isLooping = groupWidth > viewport.clientWidth + 8;

      if (isLooping) {
        const clone = group.cloneNode(true);
        clone.dataset.clone = '1';
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
        track.appendChild(clone);
      }

      updateArrowState();
    }

    function renderBoard(payload) {
      const { mode, rows, maxHoles, isLiveData } = payload;
      const isExhib = mode === 'exhibition';
      const href = isExhib ? './play.html?scope=exhibition#leaderboard' : './play.html#leaderboard';
      const ranked = assignRanks(rows, isExhib ? 'low' : 'lord');

      const renderKey = JSON.stringify({
        mode,
        isLiveData,
        r: ranked.map((x) => `${x.posLabel}:${x.name}:${x.toPar}:${x.holes}`)
      });
      if (renderKey === lastRenderKey) return;
      const isFirstRender = !lastRenderKey;
      lastRenderKey = renderKey;

      root.classList.toggle('is-live-data', Boolean(isLiveData));
      root.classList.toggle('is-preview-data', !isLiveData);

      if (badgeDot) badgeDot.classList.toggle('is-pulsing', Boolean(isLiveData));
      if (badgeState) {
        badgeState.textContent = isLiveData ? 'LIVE' : '2026 FINAL';
      }
      if (badgeSub) {
        badgeSub.textContent = isLiveData && isExhib ? 'Exhibition · RWGC' : 'Lord of the Duffs';
      }
      if (cta) {
        cta.setAttribute('href', href);
      }

      const prevScroll = isFirstRender ? 0 : viewport.scrollLeft;
      const itemsHtml = ranked.map((row) => buildChipHtml(row, maxHoles, href)).join('');
      track.innerHTML = `<div class="ticker-group">${itemsHtml}</div>`;

      window.requestAnimationFrame(() => {
        setupLoopLayout();
        viewport.scrollLeft = isFirstRender ? 0 : Math.min(prevScroll, Math.max(0, groupWidth - 1));
        scrollPos = viewport.scrollLeft;
        if (isFirstRender) {
          startAutoLoop(LINGER_MS);
        } else if (!rafId) {
          startAutoLoop(MANUAL_PAUSE_MS);
        }
      });
    }

    window.addEventListener('resize', () => {
      setupLoopLayout();
    }, { passive: true });

    function resolveAndRender(remoteScores) {
      const sources = [];
      if (remoteScores) sources.push(remoteScores);
      const localScores = readLocalPlayScores();
      if (localScores) sources.push(localScores);

      // Prefer Main Event (Lowlands + Highlands) in Lord of the Duffs order (highest first)
      for (const src of sources) {
        const mainRows = aggregateScope(src, ['lowlands', 'highlands']);
        if (mainRows.length > 0) {
          renderBoard({ mode: 'main', rows: mainRows, maxHoles: 36, isLiveData: true });
          return;
        }
      }

      // Otherwise, if Exhibition Round (RWGC) is active, show Exhibition in Low Gross order
      for (const src of sources) {
        const exhibRows = aggregateScope(src, ['redwing']);
        if (exhibRows.length > 0) {
          renderBoard({ mode: 'exhibition', rows: exhibRows, maxHoles: 18, isLiveData: true });
          return;
        }
      }

      // Pre-tee-off fallback: display 2026 Lord of the Duffs standings so ticker looks alive
      renderBoard({
        mode: 'main',
        rows: PREVIEW_2026_STANDINGS,
        maxHoles: 36,
        isLiveData: false
      });
    }

    async function fetchLiveScores() {
      const cfg = loadEffectiveConfig();
      const dbUrl = cfg && cfg.enabled && cfg.firebase && cfg.firebase.databaseURL
        ? cfg.firebase.databaseURL.replace(/\/+$/, '')
        : '';
      const eventId = (cfg && cfg.eventId) || 'duffs2027';

      if (!dbUrl) {
        resolveAndRender(null);
        return;
      }

      try {
        const res = await fetch(`${dbUrl}/events/${encodeURIComponent(eventId)}/scores.json`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const raw = await res.json();
        resolveAndRender(normalizeRemoteScores(raw));
      } catch (_) {
        resolveAndRender(null);
      }
    }

    // Instant initial render (local scores or 2026 preview), then live Firebase sync
    resolveAndRender(null);
    fetchLiveScores();

    window.setInterval(() => {
      if (!document.hidden) fetchLiveScores();
    }, POLL_MS);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) fetchLiveScores();
    });

    window.addEventListener('storage', (e) => {
      if (e.key === LOCAL_PLAY_KEY || e.key === OVERRIDE_KEY) {
        fetchLiveScores();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTicker);
  } else {
    initTicker();
  }
})();
