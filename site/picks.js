(() => {
  'use strict';

  const FALLBACK_PLAYERS = [
    'Adam Feuring', 'Caleb Kaihoi', 'Doug Moll', 'Jake Conklin', 'Jeff Helget',
    "Josh O'Connor", 'Justin Skyberg', 'Kurt Bonham', 'Luke Buer', 'Luke Sullivan',
    'Mike Nystuen', 'Peter Griffin', 'Peter Larson', 'Rob Cayton', 'Vu Ha'
  ];

  const PROPS = [
    {
      id: 'lord',
      category: 'Futures',
      points: 25,
      type: 'player',
      title: '2027 Lord of the Duffs',
      prompt: 'Highest cumulative 36-hole score across Lowlands & Highlands.',
      quickPicks: ["Josh O'Connor", 'Nathan Guimont', 'Micah Haworth', 'Peter Larson', 'Luke Dlouhy']
    },
    {
      id: 'low_gross',
      category: 'Futures',
      points: 25,
      type: 'player',
      title: '2027 Low Gross Champion',
      prompt: 'Lowest cumulative 36-hole score in the Main Event.',
      quickPicks: ['Caleb Kaihoi', 'Vu Ha', 'Adam Feuring', 'Rob Cayton', 'Luke Buer']
    },
    {
      id: 'lord_ou',
      category: 'Total · O/U 300.5',
      points: 15,
      type: 'choice',
      title: 'Lord of the Duffs Winning Score',
      prompt: 'Will the 2027 Lord of the Duffs shatter the 300 barrier for a third straight year?',
      options: [
        { value: 'over', label: 'Over 300.5', sub: '301+ strokes' },
        { value: 'under', label: 'Under 300.5', sub: '300 or fewer' }
      ]
    },
    {
      id: 'low_ou',
      category: 'Total · O/U 164.5',
      points: 15,
      type: 'choice',
      title: 'Low Gross Winning Score',
      prompt: 'Will our 2027 Low Gross winner beat Caleb’s 166 from 2026?',
      options: [
        { value: 'under', label: 'Under 164.5', sub: '164 or lower' },
        { value: 'over', label: 'Over 164.5', sub: '165+ strokes' }
      ]
    },
    {
      id: 'sub100_founder',
      category: 'Founder Race',
      points: 15,
      type: 'choice',
      title: 'First Founder to Break 100',
      prompt: 'Among Kurt, Doug, and "Bad" Peter, who posts a sub-100 single 18-hole round first in 2027?',
      options: [
        { value: 'kurt', label: 'Kurt Bonham', sub: 'El Zar sends it' },
        { value: 'doug', label: 'Doug Moll', sub: 'Czar of Libations' },
        { value: 'peter', label: 'Peter Griffin', sub: 'Back-18 surge' },
        { value: 'none', label: 'None of Them', sub: 'All 100+ all day' }
      ]
    },
    {
      id: 'sully_show',
      category: 'Special',
      points: 15,
      type: 'choice',
      title: 'The Sully Prop',
      prompt: 'Will "Confirmed" (Allegedly) Duff Luke Sullivan actually tee off in the 2027 Main Event?',
      options: [
        { value: 'yes', label: 'Yes — He Shows Up!', sub: 'The myth becomes real' },
        { value: 'no', label: 'No — Ghosted Again', sub: '[citation needed]' }
      ]
    },
    {
      id: 'blowup_ou',
      category: 'Total · O/U 14.5',
      points: 10,
      type: 'choice',
      title: 'Highest Single-Hole Score',
      prompt: 'Will any Duff post a 15 or higher on a single hole across the 36-hole Main Event?',
      options: [
        { value: 'over', label: 'Over 14.5', sub: 'At least one 15+' },
        { value: 'under', label: 'Under 14.5', sub: '14 or lower' }
      ]
    },
    {
      id: 'micah_putts',
      category: 'Special',
      points: 10,
      type: 'choice',
      title: 'Micah’s Putting Crown',
      prompt: 'Will Micah Haworth three-peat for Most Putts in the 2027 Main Event?',
      options: [
        { value: 'yes', label: 'Yes — Three-Peat', sub: 'Absolute weapon' },
        { value: 'no', label: 'No — The Field', sub: 'New putting king' }
      ]
    },
    {
      id: 'bad_peter_bounce',
      category: 'Special',
      points: 10,
      type: 'choice',
      title: 'Suspicious Back-18 Improvement',
      prompt: 'Will "Bad" Peter Griffin once again shoot a lower score on The Highlands than The Lowlands?',
      options: [
        { value: 'yes', label: 'Yes — Highlands Lower', sub: 'As foretold' },
        { value: 'no', label: 'No — Lowlands Lower', sub: 'Or exact tie' }
      ]
    },
    {
      id: 'duffle_pig',
      category: 'Longshot',
      points: 5,
      type: 'choice',
      title: 'The Duffle Pig Sighting',
      prompt: 'Will anyone find a lost commemorative Duffs golf ball from a prior year on the course?',
      options: [
        { value: 'yes', label: 'Yes — Pig Claimed!', sub: 'History is made' },
        { value: 'no', label: 'No — Unclaimed', sub: 'Lost to the bluffs' }
      ]
    }
  ];

  const MAX_POINTS = PROPS.reduce((sum, p) => sum + p.points, 0);

  let rosterNames = [...FALLBACK_PLAYERS];
  let entriesMap = {};      // { memberKey: { name, picks: {...}, updatedAt } }
  let bookConfig = { locked: false, outcomes: {} };
  let draftPicks = {};      // Current signed-in user's unsaved/live draft picks
  let dirty = false;
  let saving = false;
  let statusMsg = '';
  let statusKind = '';      // 'ok' | 'err' | ''
  let loadedOnce = false;
  let adminOpen = false;
  let adminDraftOutcomes = {};

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function getEventId() {
    return (window.DUFFS_LIVE_CONFIG && window.DUFFS_LIVE_CONFIG.eventId) || 'duffs2027';
  }

  function getDbUrl() {
    const fb = window.DUFFS_LIVE_CONFIG && window.DUFFS_LIVE_CONFIG.firebase;
    return fb && fb.databaseURL ? fb.databaseURL.replace(/\/+$/, '') : '';
  }

  function getUser() {
    return window.DUFFS_AUTH && typeof window.DUFFS_AUTH.getUser === 'function'
      ? window.DUFFS_AUTH.getUser()
      : null;
  }

  function isChairman() {
    return Boolean(window.DUFFS_AUTH && typeof window.DUFFS_AUTH.isChairman === 'function' && window.DUFFS_AUTH.isChairman());
  }

  function formatOptionLabel(prop, val) {
    if (!val) return '—';
    if (prop.type === 'player') return val;
    const found = (prop.options || []).find((o) => o.value === val);
    return found ? found.label : val;
  }

  function hydrateDraftFromEntries() {
    const user = getUser();
    if (!user) {
      draftPicks = {};
      dirty = false;
      return;
    }
    const mine = entriesMap[user.key];
    if (!dirty) {
      draftPicks = mine && mine.picks ? { ...mine.picks } : {};
    }
  }

  async function fetchBookState() {
    const dbUrl = getDbUrl();
    if (!dbUrl) {
      loadedOnce = true;
      render();
      return;
    }
    const eventId = encodeURIComponent(getEventId());
    try {
      const res = await fetch(`${dbUrl}/picks/${eventId}.json`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        entriesMap = (data && data.entries && typeof data.entries === 'object') ? data.entries : {};
        bookConfig = {
          locked: Boolean(data && data.config && data.config.locked),
          outcomes: (data && data.config && data.config.outcomes && typeof data.config.outcomes === 'object')
            ? data.config.outcomes
            : {}
        };
        adminDraftOutcomes = { ...bookConfig.outcomes };
      }
    } catch (err) {
      console.warn('Could not load Bluffs Book:', err);
    }
    loadedOnce = true;
    hydrateDraftFromEntries();
    render();
  }

  async function saveMyBallot() {
    const user = getUser();
    const auth = window.DUFFS_AUTH;
    if (!user || !auth || typeof auth.dbRequest !== 'function') return;
    if (bookConfig.locked && !user.isChairman) {
      statusKind = 'err';
      statusMsg = 'The 2027 Bluffs Book is locked for the tournament.';
      render();
      return;
    }

    const cleanPicks = {};
    PROPS.forEach((p) => {
      if (draftPicks[p.id]) cleanPicks[p.id] = String(draftPicks[p.id]).slice(0, 80);
    });

    saving = true;
    statusMsg = '';
    statusKind = '';
    render();

    const payload = {
      name: user.name,
      picks: cleanPicks,
      updatedAt: Date.now()
    };

    try {
      await auth.dbRequest(`picks/${encodeURIComponent(getEventId())}/entries/${encodeURIComponent(user.key)}`, 'PUT', payload);
      entriesMap[user.key] = payload;
      dirty = false;
      saving = false;
      statusKind = 'ok';
      const count = Object.keys(cleanPicks).length;
      statusMsg = `Ballot saved (${count} of ${PROPS.length} picks locked in)!`;
      window.dispatchEvent(new CustomEvent('duffs:todo-refresh'));
    } catch (err) {
      saving = false;
      statusKind = 'err';
      statusMsg = `Could not save ballot: ${err.message || err}`;
    }
    render();
  }

  async function saveBookConfig(nextLocked, nextOutcomes) {
    const auth = window.DUFFS_AUTH;
    if (!isChairman() || !auth || typeof auth.dbRequest !== 'function') return;
    saving = true;
    statusMsg = '';
    statusKind = '';
    render();

    const cleanOutcomes = {};
    PROPS.forEach((p) => {
      if (nextOutcomes && nextOutcomes[p.id]) {
        cleanOutcomes[p.id] = String(nextOutcomes[p.id]).slice(0, 80);
      }
    });

    const payload = {
      locked: Boolean(nextLocked),
      outcomes: cleanOutcomes,
      updatedAt: Date.now()
    };

    try {
      await auth.dbRequest(`picks/${encodeURIComponent(getEventId())}/config`, 'PUT', payload);
      bookConfig = { locked: payload.locked, outcomes: payload.outcomes };
      adminDraftOutcomes = { ...payload.outcomes };
      saving = false;
      statusKind = 'ok';
      statusMsg = payload.locked ? 'Book locked — official settings saved!' : 'Book unlocked — official settings saved!';
    } catch (err) {
      saving = false;
      statusKind = 'err';
      statusMsg = `Could not update book settings: ${err.message || err}`;
    }
    render();
  }

  function computeConsensus(propId) {
    const counts = new Map();
    let total = 0;
    Object.values(entriesMap || {}).forEach((entry) => {
      const val = entry && entry.picks && entry.picks[propId];
      if (!val) return;
      counts.set(val, (counts.get(val) || 0) + 1);
      total++;
    });
    return { counts, total };
  }

  function scoreEntry(entry) {
    const outcomes = bookConfig.outcomes || {};
    let pts = 0;
    let correct = 0;
    let graded = 0;
    let picked = 0;
    PROPS.forEach((p) => {
      const val = entry && entry.picks && entry.picks[p.id];
      if (val) picked++;
      const actual = outcomes[p.id];
      if (actual) {
        graded++;
        if (val && val.toLowerCase() === actual.toLowerCase()) {
          pts += p.points;
          correct++;
        }
      }
    });
    return { pts, correct, graded, picked };
  }

  function getSelectablePlayers() {
    const set = new Set(rosterNames);
    // Include popular past Duffs even if RSVP hasn't come in yet so quick picks work cleanly
    ['Nathan Guimont', 'Micah Haworth', 'Luke Dlouhy', 'Ryan Corrigan', 'Chris Thomson', 'Ryan Mattson'].forEach((n) => set.add(n));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }

  function render() {
    const root = document.getElementById('picks-app');
    if (!root) return;

    const user = getUser();
    const chair = isChairman();
    const isLocked = Boolean(bookConfig.locked);
    const canEdit = Boolean(user && (!isLocked || chair));
    const outcomes = bookConfig.outcomes || {};
    const gradedCount = Object.keys(outcomes).length;
    const allEntries = Object.entries(entriesMap || {});
    const myPickedCount = PROPS.filter((p) => Boolean(draftPicks[p.id])).length;
    const playersList = getSelectablePlayers();

    const bookStatusBadge = gradedCount === PROPS.length
      ? '<span class="book-status-pill is-graded">Official Results Final</span>'
      : isLocked
        ? '<span class="book-status-pill is-locked">Book Locked · Tournament Live</span>'
        : '<span class="book-status-pill is-open">Book Open · Picks Editable</span>';

    const authGateHtml = !user
      ? `
        <div class="book-auth-banner">
          <span><strong>Public Spectator View:</strong> Browse the 2027 prop board &amp; live crowd leans below. Confirmed 2027 Duffs can sign in to lock in their picks.</span>
          <button type="button" class="packing-auth-btn" data-auth-open data-auth-reason="Sign in as a confirmed 2027 Duff to lock in your Bluffs Book predictions &amp; prop picks.">Duff Sign In &rarr;</button>
        </div>
      `
      : '';

    const propCardsHtml = PROPS.map((prop, idx) => {
      const myVal = draftPicks[prop.id] || '';
      const actual = outcomes[prop.id] || '';
      const { counts, total } = computeConsensus(prop.id);

      let resultBadge = '';
      if (actual) {
        if (myVal && myVal.toLowerCase() === actual.toLowerCase()) {
          resultBadge = `<span class="prop-result-pill is-hit">Hit &middot; +${prop.points} pts</span>`;
        } else if (myVal) {
          resultBadge = '<span class="prop-result-pill is-miss">Missed</span>';
        } else {
          resultBadge = `<span class="prop-result-pill is-final">Official: ${escapeHtml(formatOptionLabel(prop, actual))}</span>`;
        }
      }

      let controlsHtml = '';
      if (prop.type === 'player') {
        const quickHtml = (prop.quickPicks || []).map((name) => {
          const isSel = myVal === name;
          const cnt = counts.get(name) || 0;
          const pct = total > 0 ? Math.round((cnt / total) * 100) : 0;
          return `
            <button type="button" class="prop-quick-chip${isSel ? ' is-selected' : ''}" data-pick-prop="${prop.id}" data-pick-val="${escapeHtml(name)}"${canEdit ? '' : ' disabled'}>
              <span>${escapeHtml(name)}</span>
              ${total > 0 ? `<small>${pct}%</small>` : ''}
            </button>
          `;
        }).join('');

        const optsHtml = playersList.map((name) => (
          `<option value="${escapeHtml(name)}"${myVal === name ? ' selected' : ''}>${escapeHtml(name)}</option>`
        )).join('');

        // Top crowd picks summary for player futures
        const topCrowd = Array.from(counts.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3);
        const crowdHtml = total > 0
          ? `<div class="prop-crowd-line"><strong>Crowd Favorites:</strong> ${topCrowd.map(([n, c]) => `${escapeHtml(n)} (${Math.round((c / total) * 100)}%)`).join(' &middot; ')}</div>`
          : '<div class="prop-crowd-line">Be the first Duff to set the market on this future!</div>';

        controlsHtml = `
          <div class="prop-quick-grid">${quickHtml}</div>
          <div class="prop-select-row">
            <label for="pick-sel-${prop.id}">Full 2027 Field:</label>
            <select id="pick-sel-${prop.id}" class="prop-select" data-pick-select="${prop.id}"${canEdit ? '' : ' disabled'}>
              <option value="">Select a Duff&hellip;</option>
              ${optsHtml}
            </select>
          </div>
          ${crowdHtml}
        `;
      } else {
        const buttonsHtml = prop.options.map((opt) => {
          const isSel = myVal === opt.value;
          const isWinner = actual && actual === opt.value;
          const cnt = counts.get(opt.value) || 0;
          const pct = total > 0 ? Math.round((cnt / total) * 100) : 0;
          return `
            <button type="button" class="prop-opt-btn${isSel ? ' is-selected' : ''}${isWinner ? ' is-winner' : ''}" data-pick-prop="${prop.id}" data-pick-val="${escapeHtml(opt.value)}"${canEdit ? '' : ' disabled'}>
              <span class="prop-opt-top">
                <strong>${escapeHtml(opt.label)}</strong>
                ${total > 0 ? `<span class="prop-opt-pct">${pct}%</span>` : ''}
              </span>
              <span class="prop-opt-sub">${escapeHtml(opt.sub)}</span>
              ${total > 0 ? `<span class="prop-opt-bar" aria-hidden="true"><span style="--ppct:${pct}%"></span></span>` : ''}
            </button>
          `;
        }).join('');
        controlsHtml = `<div class="prop-opt-grid${prop.options.length > 2 ? ' is-quad' : ''}">${buttonsHtml}</div>`;
      }

      return `
        <article class="panel prop-card${myVal ? ' is-picked' : ''}">
          <div class="prop-card-head">
            <span class="prop-cat-pill">#${idx + 1} · ${escapeHtml(prop.category)}</span>
            <div class="prop-head-right">
              ${resultBadge}
              <span class="prop-pts-pill">${prop.points} pts</span>
            </div>
          </div>
          <h4>${escapeHtml(prop.title)}</h4>
          <p class="prop-prompt">${escapeHtml(prop.prompt)}</p>
          ${controlsHtml}
        </article>
      `;
    }).join('');

    const saveBarHtml = user
      ? `
        <div class="book-save-bar${dirty ? ' is-dirty' : ''}">
          <div class="book-save-info">
            <strong>${escapeHtml(user.name)}&rsquo;s 2027 Slip</strong>
            <span>${myPickedCount} of ${PROPS.length} props selected${dirty ? ' · Unsaved changes' : (entriesMap[user.key] ? ' · Saved to cloud ✓' : ' · Not submitted yet')}</span>
          </div>
          <button type="button" class="book-save-btn" id="btn-save-ballot"${(!canEdit || saving || myPickedCount === 0) ? ' disabled' : ''}>
            ${saving ? 'Saving…' : (entriesMap[user.key] ? 'Update My Ballot' : 'Lock In My Ballot')}
          </button>
        </div>
      `
      : '';

    // Standings & Submitted Ballots
    const scoredEntries = allEntries
      .map(([key, entry]) => ({
        key,
        name: (entry && entry.name) || key,
        picks: (entry && entry.picks) || {},
        updatedAt: (entry && entry.updatedAt) || 0,
        ...scoreEntry(entry)
      }))
      .sort((a, b) => {
        if (gradedCount > 0 && b.pts !== a.pts) return b.pts - a.pts;
        if (b.picked !== a.picked) return b.picked - a.picked;
        return a.name.localeCompare(b.name);
      });

    const standingsRowsHtml = scoredEntries.length
      ? scoredEntries.map((row, idx) => {
          const isMe = user && row.key === user.key;
          const lordPick = row.picks.lord || '—';
          const lowPick = row.picks.low_gross || '—';
          const sullyPick = row.picks.sully_show === 'yes' ? 'Shows Up' : (row.picks.sully_show === 'no' ? 'Ghosts' : '—');
          return `
            <tr class="${isMe ? 'is-you-row' : ''}">
              <td class="book-st-rank">${gradedCount > 0 ? idx + 1 : '&bull;'}</td>
              <td class="book-st-name">
                <strong>${escapeHtml(row.name)}</strong>
                ${isMe ? '<span class="you-tag">You</span>' : ''}
              </td>
              <td>${escapeHtml(lordPick)}</td>
              <td class="lb-hide-sm">${escapeHtml(lowPick)}</td>
              <td class="lb-hide-md">${escapeHtml(sullyPick)}</td>
              <td class="book-st-pts">${gradedCount > 0 ? `<strong>${row.pts}</strong> <small>(${row.correct}/${gradedCount})</small>` : `${row.picked}/${PROPS.length}`}</td>
            </tr>
          `;
        }).join('')
      : `<tr><td colspan="6" class="book-empty-cell">No ballots submitted yet — sign in above to post the first 2027 slip!</td></tr>`;

    // Chairman Bookmaker Admin Panel
    const chairmanHtml = chair
      ? `
        <article class="panel book-admin-card">
          <div class="book-admin-head">
            <div>
              <p class="eyebrow">Chairman Bookmaker Controls</p>
              <h3>Manage 2027 Bluffs Book</h3>
            </div>
            <div class="book-admin-actions">
              <button type="button" class="sort-btn${isLocked ? ' is-active' : ''}" id="btn-toggle-book-lock"${saving ? ' disabled' : ''}>
                ${isLocked ? 'Unlock Book' : 'Lock Book for Tee-Off'}
              </button>
              <button type="button" class="sort-btn" id="btn-toggle-grade-drawer">
                ${adminOpen ? 'Hide Grading' : 'Grade Official Outcomes'}
              </button>
            </div>
          </div>
          ${adminOpen ? `
            <form class="book-grade-form" id="book-grade-form">
              <p class="book-grade-note">Select actual 2027 outcomes after the event to auto-score every Duff&rsquo;s ballot:</p>
              <div class="book-grade-grid">
                ${PROPS.map((p) => {
                  const cur = adminDraftOutcomes[p.id] || '';
                  const opts = p.type === 'player'
                    ? playersList.map((n) => `<option value="${escapeHtml(n)}"${cur === n ? ' selected' : ''}>${escapeHtml(n)}</option>`).join('')
                    : p.options.map((o) => `<option value="${escapeHtml(o.value)}"${cur === o.value ? ' selected' : ''}>${escapeHtml(o.label)}</option>`).join('');
                  return `
                    <label class="book-grade-field">
                      <span>${escapeHtml(p.title)} (${p.points} pts)</span>
                      <select data-grade-prop="${p.id}">
                        <option value="">Not graded yet</option>
                        ${opts}
                      </select>
                    </label>
                  `;
                }).join('')}
              </div>
              <button type="submit" class="book-save-btn"${saving ? ' disabled' : ''}>Save Official 2027 Outcomes</button>
            </form>
          ` : ''}
        </article>
      `
      : '';

    root.innerHTML = `
      <article class="panel book-hero-card">
        <div class="book-hero-top">
          <div>
            <p class="eyebrow">Order of the Duffs Sportsbook · Bragging Rights Only</p>
            <h3>The 2027 Bluffs Book</h3>
          </div>
          ${bookStatusBadge}
        </div>
        <p class="book-hero-desc">Lock in your 2027 Invitational futures and prop bets before Monday tee-off. Zero real money wagered &mdash; pure glory, trash talk, and the crown of 2027 Bluffs Book Sharpshooter.</p>
      </article>

      <dl class="roster-stats book-summary-stats" aria-label="Bluffs Book summary">
        <div>
          <dt>Ballots In</dt>
          <dd>${loadedOnce ? allEntries.length : '&mdash;'}</dd>
          <dd class="roster-stat-sub">Submitted slips</dd>
        </div>
        <div>
          <dt>Props Slate</dt>
          <dd>${PROPS.length}</dd>
          <dd class="roster-stat-sub">${MAX_POINTS} max points</dd>
        </div>
        <div>
          <dt>Your Slip</dt>
          <dd>${user ? `${myPickedCount}/${PROPS.length}` : 'Guest'}</dd>
          <dd class="roster-stat-sub">${user ? (entriesMap[user.key] ? 'Saved in Book' : 'Not saved yet') : 'Sign in to play'}</dd>
        </div>
      </dl>

      ${authGateHtml}
      ${statusMsg ? `<p class="book-alert ${statusKind === 'err' ? 'is-err' : 'is-ok'}" role="status">${escapeHtml(statusMsg)}</p>` : ''}
      ${saveBarHtml}

      <div class="prop-grid">${propCardsHtml}</div>

      ${saveBarHtml}

      <article class="panel book-standings-card">
        <div class="roster-panel-head">
          <h3>${gradedCount > 0 ? '2027 Bluffs Book Standings' : 'Submitted 2027 Ballots'}</h3>
          <span class="roster-count">${allEntries.length} ${allEntries.length === 1 ? 'Ballot' : 'Ballots'}</span>
        </div>
        <div class="lb-table-wrap">
          <table class="lb-table book-standings-table">
            <thead>
              <tr>
                <th scope="col" class="book-st-rank">#</th>
                <th scope="col">Duff</th>
                <th scope="col">Lord Pick</th>
                <th scope="col" class="lb-hide-sm">Low Gross</th>
                <th scope="col" class="lb-hide-md">Sully Prop</th>
                <th scope="col" class="book-st-pts">${gradedCount > 0 ? 'Points' : 'Picks'}</th>
              </tr>
            </thead>
            <tbody>${standingsRowsHtml}</tbody>
          </table>
        </div>
      </article>

      ${chairmanHtml}

      <p class="roster-footnote">Just for fun &amp; bragging rights &mdash; no real money is collected or paid out through duffs.app. Picks lock when the Chairman closes the book at tee-off.</p>
    `;

    // Bind interactions
    root.querySelectorAll('[data-pick-prop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!canEdit) return;
        const propId = btn.dataset.pickProp;
        const val = btn.dataset.pickVal;
        draftPicks[propId] = val;
        dirty = true;
        statusMsg = '';
        render();
      });
    });

    root.querySelectorAll('[data-pick-select]').forEach((sel) => {
      sel.addEventListener('change', () => {
        if (!canEdit) return;
        const propId = sel.dataset.pickSelect;
        if (sel.value) draftPicks[propId] = sel.value;
        else delete draftPicks[propId];
        dirty = true;
        statusMsg = '';
        render();
      });
    });

    root.querySelectorAll('#btn-save-ballot').forEach((btn) => {
      btn.addEventListener('click', saveMyBallot);
    });

    const lockBtn = root.querySelector('#btn-toggle-book-lock');
    if (lockBtn) {
      lockBtn.addEventListener('click', () => saveBookConfig(!isLocked, bookConfig.outcomes));
    }

    const gradeToggle = root.querySelector('#btn-toggle-grade-drawer');
    if (gradeToggle) {
      gradeToggle.addEventListener('click', () => {
        adminOpen = !adminOpen;
        render();
      });
    }

    const gradeForm = root.querySelector('#book-grade-form');
    if (gradeForm) {
      gradeForm.querySelectorAll('[data-grade-prop]').forEach((sel) => {
        sel.addEventListener('change', () => {
          if (sel.value) adminDraftOutcomes[sel.dataset.gradeProp] = sel.value;
          else delete adminDraftOutcomes[sel.dataset.gradeProp];
        });
      });
      gradeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveBookConfig(bookConfig.locked, adminDraftOutcomes);
      });
    }
  }

  window.addEventListener('duffs:roster-loaded', (e) => {
    if (e && Array.isArray(e.detail) && e.detail.length) {
      rosterNames = [...e.detail];
      render();
    }
  });

  if (window.DUFFS_AUTH && window.DUFFS_AUTH.onChange) {
    window.DUFFS_AUTH.onChange(() => {
      dirty = false;
      hydrateDraftFromEntries();
      render();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      render();
      fetchBookState();
    });
  } else {
    render();
    fetchBookState();
  }
})();
