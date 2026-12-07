(() => {
  'use strict';

  const data = window.DUFFS_HISTORY;
  if (!data || !Array.isArray(data.events)) return;

  const TOTAL_DUFFS = 5; // 2022–2026

  const FOUNDER_ATTENDANCE = {
    'jeff helget': { played: 5 },
    'peter griffin': { played: 5 },
    'doug moll': { played: 5 },
    'justin skyberg': { played: 3 },
    'peter larson': { played: 5 },
    'kurt bonham': { played: 5 }
  };

  function normalize(name) {
    return String(name || '')
      .replace(/[\u2018\u2019]/g, "'")
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  const statsByPlayer = new Map();
  data.events.forEach((ev) => {
    (ev.players || []).forEach((p) => {
      const key = normalize(p.name);
      if (!key) return;
      if (!statsByPlayer.has(key)) {
        statsByPlayer.set(key, { completeScores: [], partialRounds: [] });
      }
      const entry = statsByPlayer.get(key);
      if (p.complete) {
        entry.completeScores.push(p.gross);
      } else {
        entry.partialRounds.push({ year: ev.year, gross: p.gross, holes: p.holesPlayed });
      }
    });
  });

  document.querySelectorAll('[data-founder-stats]').forEach((slot) => {
    const key = normalize(slot.dataset.founderStats);
    const stat = statsByPlayer.get(key);
    const att = FOUNDER_ATTENDANCE[key] || { played: TOTAL_DUFFS };
    const playedText = `${att.played} of ${TOTAL_DUFFS}`;

    if (stat && stat.completeScores.length > 0) {
      const low = Math.min(...stat.completeScores);
      const high = Math.max(...stat.completeScores);
      slot.innerHTML = `
        <dl class="founder-stat-grid">
          <div><dt>Duffs Played</dt><dd>${playedText}</dd></div>
          <div><dt>Low 36h</dt><dd>${low}</dd></div>
          <div><dt>High 36h</dt><dd>${high}</dd></div>
        </dl>
        <a class="founder-history-link" href="./history.html#career">View full career in The History &rarr;</a>
      `;
    } else if (stat && stat.partialRounds.length > 0) {
      const r = stat.partialRounds[0];
      slot.innerHTML = `
        <dl class="founder-stat-grid founder-stat-grid-2">
          <div><dt>Duffs Played</dt><dd>${playedText}</dd></div>
          <div><dt>${r.year} (${r.holes}h)</dt><dd>${r.gross}</dd></div>
        </dl>
        <a class="founder-history-link" href="./history.html#career">View full career in The History &rarr;</a>
      `;
    }
    slot.hidden = false;
  });
})();
