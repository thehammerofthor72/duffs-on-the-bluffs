(() => {
  'use strict';

  // =========================================================================
  // LOGGED-IN DUFF 2027 TO-DO FAB & ACTION CHECKLIST
  // Visible across all pages exclusively for signed-in confirmed 2027 Duffs.
  // Syncs live status from Firebase RTDB for SWAG votes, Carpools, and Bluffs
  // Book picks, with Banquet Vote / Potluck Signup staged as Coming Soon.
  // =========================================================================

  // Flip to true (and point BANQUET_TASK_HREF) when Banquet voting / Potluck goes live
  const BANQUET_TASK_ENABLED = false;
  const BANQUET_TASK_HREF = './index.html#banquet';

  const IS_LOCAL_PREVIEW = (
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === 'localhost'
  );
  const LOCAL_SWAG_VOTES_KEY = 'duffs-swag-poll-local-votes-v1';
  const LOCAL_PREVIEW_STATE_KEY = 'duffs-todo-local-preview-v1';
  const TOTAL_BLUFFS_PROPS = 10;

  let fabEl = null;
  let backdropEl = null;
  let drawerEl = null;
  let isOpen = false;
  let loading = false;
  let loadedOnce = false;
  let localPreviewHidden = false;
  let localPreviewPreset = 'default'; // 'default' | 'swag_done' | 'all_done'

  let taskStatus = {
    swagDone: false,
    swagLocked: false,
    swagSummary: '',
    carpoolDone: false,
    carpoolSummary: '',
    picksDone: false,
    picksLocked: false,
    picksCount: 0,
    picksSummary: ''
  };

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

  function getRealUser() {
    return window.DUFFS_AUTH && typeof window.DUFFS_AUTH.getUser === 'function'
      ? window.DUFFS_AUTH.getUser()
      : null;
  }

  function isUsingLocalPreview() {
    return IS_LOCAL_PREVIEW && !getRealUser() && !localPreviewHidden;
  }

  function getActiveUser() {
    const real = getRealUser();
    if (real) return real;
    if (isUsingLocalPreview()) {
      return { key: 'jeff_helget', name: 'Jeff Helget', firstName: 'Jeff', isChairman: true };
    }
    return null;
  }

  function getSkippedKey(userKey) {
    return `duffs-todo-skipped-${getEventId()}-${userKey}`;
  }

  function readSkippedSet(userKey) {
    if (!userKey) return new Set();
    try {
      const raw = localStorage.getItem(getSkippedKey(userKey));
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      return new Set();
    }
  }

  function writeSkippedSet(userKey, set) {
    if (!userKey) return;
    try {
      localStorage.setItem(getSkippedKey(userKey), JSON.stringify(Array.from(set)));
    } catch (_) {}
  }

  function toggleOptionalSkip(itemId) {
    const user = getActiveUser();
    if (!user) return;
    const set = readSkippedSet(user.key);
    if (set.has(itemId)) set.delete(itemId);
    else set.add(itemId);
    writeSkippedSet(user.key, set);
    render();
  }

  function summarizeSwagVote(vote) {
    if (!vote || typeof vote !== 'object') return '';
    const bits = [];
    if (vote.ballSleeve === 'sleeve') bits.push('3-ball sleeve (+$6)');
    else if (vote.ballSleeve === 'single') bits.push('1 included ball');

    if (vote.markerUpgrade === 'diecut_full' || vote.markerUpgrade === 'yes') bits.push('Full Crest marker');
    else if (vote.markerUpgrade === 'diecut_six') bits.push('“6” marker');
    else if (vote.markerUpgrade === 'depends') bits.push('Either die-cut marker');
    else if (vote.markerUpgrade === 'no') bits.push('Standard marker');

    const choices = Array.isArray(vote.paidChoices)
      ? vote.paidChoices.filter(Boolean)
      : (vote.paidChoice ? String(vote.paidChoice).split(',').filter(Boolean) : []);
    if (choices.includes('skip')) bits.push('Skipping paid SWAG');
    else if (choices.length) bits.push(`${choices.length} paid ${choices.length === 1 ? 'pick' : 'picks'}`);

    return bits.length ? bits.join(' · ') : '2027 SWAG ballot saved';
  }

  function hasSwagVote(vote) {
    if (!vote || typeof vote !== 'object') return false;
    const choices = Array.isArray(vote.paidChoices)
      ? vote.paidChoices.filter(Boolean)
      : (vote.paidChoice ? String(vote.paidChoice).split(',').filter(Boolean) : []);
    return Boolean(vote.ballSleeve || vote.markerUpgrade || choices.length || (vote.idea && vote.idea.trim()));
  }

  function hydrateLocalPreviewStatus() {
    let localSwag = null;
    try {
      const raw = localStorage.getItem(LOCAL_SWAG_VOTES_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && parsed.jeff_helget) localSwag = parsed.jeff_helget;
    } catch (_) {}

    if (localPreviewPreset === 'all_done') {
      taskStatus = {
        swagDone: true,
        swagLocked: false,
        swagSummary: '3-ball sleeve (+$6) · Full Crest marker · 2 paid picks',
        carpoolDone: true,
        carpoolSummary: 'Driving from South Metro · 2/3 seats claimed',
        picksDone: true,
        picksLocked: false,
        picksCount: 10,
        picksSummary: '10 of 10 props locked in'
      };
    } else if (localPreviewPreset === 'swag_done') {
      taskStatus = {
        swagDone: true,
        swagLocked: false,
        swagSummary: '3-ball sleeve (+$6) · Either die-cut marker · 2 paid picks',
        carpoolDone: false,
        carpoolSummary: '',
        picksDone: false,
        picksLocked: false,
        picksCount: 0,
        picksSummary: ''
      };
    } else {
      const votedLocally = hasSwagVote(localSwag);
      taskStatus = {
        swagDone: votedLocally,
        swagLocked: false,
        swagSummary: votedLocally ? summarizeSwagVote(localSwag) : '',
        carpoolDone: false,
        carpoolSummary: '',
        picksDone: false,
        picksLocked: false,
        picksCount: 0,
        picksSummary: ''
      };
    }
    loadedOnce = true;
    loading = false;
  }

  async function fetchJsonSafe(url) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    }
  }

  async function refreshStatus() {
    const user = getActiveUser();
    if (!user) {
      loadedOnce = false;
      render();
      return;
    }

    if (isUsingLocalPreview()) {
      hydrateLocalPreviewStatus();
      render();
      return;
    }

    const dbUrl = getDbUrl();
    if (!dbUrl) {
      loadedOnce = true;
      render();
      return;
    }

    loading = true;
    const eventId = encodeURIComponent(getEventId());
    const uKey = encodeURIComponent(user.key);

    const [swagVote, swagConfig, carsMap, seekersMap, picksEntry, picksConfig] = await Promise.all([
      fetchJsonSafe(`${dbUrl}/swagPoll/${eventId}/votes/${uKey}.json`),
      fetchJsonSafe(`${dbUrl}/swagPoll/${eventId}/config.json`),
      fetchJsonSafe(`${dbUrl}/carpools/${eventId}/cars.json`),
      fetchJsonSafe(`${dbUrl}/carpools/${eventId}/seekers.json`),
      fetchJsonSafe(`${dbUrl}/picks/${eventId}/entries/${uKey}.json`),
      fetchJsonSafe(`${dbUrl}/picks/${eventId}/config.json`)
    ]);

    // Guard against auth change while in flight
    const latestUser = getActiveUser();
    if (!latestUser || latestUser.key !== user.key) return;

    const swagDone = hasSwagVote(swagVote);
    const swagLocked = Boolean(swagConfig && swagConfig.locked);

    // Check carpool status: driving, riding, or looking for a ride
    let carpoolDone = false;
    let carpoolSummary = '';
    const cars = (carsMap && typeof carsMap === 'object') ? carsMap : {};
    const seekers = (seekersMap && typeof seekersMap === 'object') ? seekersMap : {};

    if (cars[user.key]) {
      const myCar = cars[user.key];
      const claimed = (myCar.riders && typeof myCar.riders === 'object')
        ? Object.keys(myCar.riders).length
        : 0;
      const seats = Number(myCar.seats || 0);
      carpoolDone = true;
      carpoolSummary = myCar.origin
        ? `Driving from ${myCar.origin} · ${claimed}/${seats} ${seats === 1 ? 'seat' : 'seats'} claimed`
        : `Volunteer driver · ${claimed}/${seats} seats claimed`;
    } else {
      const ridingEntry = Object.values(cars).find(
        (c) => c && c.riders && typeof c.riders === 'object' && c.riders[user.key]
      );
      if (ridingEntry) {
        carpoolDone = true;
        carpoolSummary = `Riding with ${ridingEntry.driverName || 'a fellow Duff'}`;
      } else if (seekers[user.key]) {
        carpoolDone = true;
        carpoolSummary = seekers[user.key].origin
          ? `Looking for a ride from ${seekers[user.key].origin}`
          : 'Listed as looking for a ride';
      }
    }

    // Check Bluffs Book picks status
    const userPicks = (picksEntry && picksEntry.picks && typeof picksEntry.picks === 'object')
      ? picksEntry.picks
      : {};
    const picksCount = Object.values(userPicks).filter(Boolean).length;
    const picksDone = picksCount > 0;
    const picksLocked = Boolean(picksConfig && picksConfig.locked);

    taskStatus = {
      swagDone,
      swagLocked,
      swagSummary: swagDone ? summarizeSwagVote(swagVote) : '',
      carpoolDone,
      carpoolSummary,
      picksDone,
      picksLocked,
      picksCount,
      picksSummary: picksDone ? `${picksCount} of ${TOTAL_BLUFFS_PROPS} props locked in` : ''
    };

    loading = false;
    loadedOnce = true;
    render();
  }

  function getCurrentFile() {
    const raw = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (!raw || raw === 'index' || raw === 'index.html') return 'index.html';
    return raw.endsWith('.html') ? raw : `${raw}.html`;
  }

  function navigateToTask(href) {
    closeDrawer();
    const parts = String(href || '').split('#');
    const targetRaw = (parts[0] || '').split('/').pop().toLowerCase() || 'index.html';
    const targetFile = targetRaw.endsWith('.html') ? targetRaw : `${targetRaw}.html`;
    const hash = parts[1] ? `#${parts[1]}` : '';

    if (targetFile === getCurrentFile() && hash) {
      if (window.location.hash !== hash) {
        window.location.hash = hash;
      } else {
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }
      // Smoothly scroll to the target section or tab panel
      const id = hash.slice(1);
      const targetEl = document.getElementById(id)
        || document.getElementById(`panel-${id}`)
        || document.getElementById('roster');
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    window.location.href = href;
  }

  function buildTasks(user) {
    const skipped = readSkippedSet(user.key);

    const swagTask = {
      id: 'swag',
      title: '2027 SWAG Votes',
      href: './swag.html#poll',
      optional: false,
      disabled: false,
      done: taskStatus.swagDone,
      skipped: false,
      badge: taskStatus.swagDone
        ? 'Done'
        : (taskStatus.swagLocked ? 'Closed' : 'Action Needed'),
      detail: taskStatus.swagDone
        ? taskStatus.swagSummary
        : (taskStatus.swagLocked
          ? 'The 2027 SWAG poll is locked.'
          : 'Vote on 3-ball sleeve, die-cut ball marker & paid SWAG.'),
      cta: taskStatus.swagDone ? 'Edit Vote' : (taskStatus.swagLocked ? 'View Results' : 'Vote Now')
    };

    const carpoolSkipped = !taskStatus.carpoolDone && skipped.has('carpool');
    const carpoolTask = {
      id: 'carpool',
      title: 'Carpool Signup',
      href: './attendees.html#carpools',
      optional: true,
      disabled: false,
      done: taskStatus.carpoolDone,
      skipped: carpoolSkipped,
      badge: taskStatus.carpoolDone ? 'Done' : (carpoolSkipped ? 'Skipped' : 'Optional'),
      detail: taskStatus.carpoolDone
        ? taskStatus.carpoolSummary
        : (carpoolSkipped
          ? 'Marked as not needed (driving solo).'
          : 'Offer open seats, claim a ride, or ask for a lift to Red Wing.'),
      cta: taskStatus.carpoolDone ? 'View Carpool' : 'Open Board'
    };

    const picksSkipped = !taskStatus.picksDone && skipped.has('picks');
    const picksTask = {
      id: 'picks',
      title: 'Bluffs Book Picks',
      href: './attendees.html#picks',
      optional: true,
      disabled: false,
      done: taskStatus.picksDone,
      skipped: picksSkipped,
      badge: taskStatus.picksDone
        ? 'Done'
        : (picksSkipped ? 'Skipped' : (taskStatus.picksLocked ? 'Locked' : 'Optional')),
      detail: taskStatus.picksDone
        ? taskStatus.picksSummary
        : (picksSkipped
          ? 'Marked as skipped for now.'
          : (taskStatus.picksLocked
            ? '2027 Bluffs Book picks are locked.'
            : 'Lock in bragging-rights futures, Over/Unders & The Sully Prop.')),
      cta: taskStatus.picksDone ? 'Edit Picks' : (taskStatus.picksLocked ? 'View Board' : 'Make Picks')
    };

    const banquetTask = {
      id: 'banquet',
      title: 'Banquet Venue Vote / Potluck Signup',
      href: BANQUET_TASK_HREF,
      optional: false,
      disabled: !BANQUET_TASK_ENABLED,
      done: false,
      skipped: false,
      badge: BANQUET_TASK_ENABLED ? 'Open' : 'Coming Soon',
      detail: BANQUET_TASK_ENABLED
        ? 'Vote on Sunday night dinner venue or claim a potluck item.'
        : 'Activates later once 2027 lodging & overnight headcount lock in.',
      cta: BANQUET_TASK_ENABLED ? 'Sign Up' : ''
    };

    return [swagTask, carpoolTask, picksTask, banquetTask];
  }

  function ensureElements() {
    if (fabEl) return;

    backdropEl = document.createElement('div');
    backdropEl.className = 'todo-backdrop';
    backdropEl.hidden = true;
    backdropEl.addEventListener('click', closeDrawer);
    document.body.appendChild(backdropEl);

    drawerEl = document.createElement('aside');
    drawerEl.className = 'todo-drawer';
    drawerEl.id = 'duffs-todo-drawer';
    drawerEl.setAttribute('role', 'dialog');
    drawerEl.setAttribute('aria-label', 'Your 2027 Duff To-Do List');
    drawerEl.hidden = true;
    document.body.appendChild(drawerEl);

    fabEl = document.createElement('button');
    fabEl.type = 'button';
    fabEl.className = 'todo-fab';
    fabEl.id = 'duffs-todo-fab';
    fabEl.setAttribute('aria-haspopup', 'dialog');
    fabEl.setAttribute('aria-controls', 'duffs-todo-drawer');
    fabEl.setAttribute('aria-expanded', 'false');
    fabEl.hidden = true;
    fabEl.addEventListener('click', () => {
      if (isOpen) closeDrawer();
      else openDrawer();
    });
    document.body.appendChild(fabEl);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        closeDrawer();
        if (fabEl) fabEl.focus();
      }
    });
  }

  function openDrawer() {
    if (!drawerEl || !backdropEl || !fabEl) return;
    isOpen = true;
    backdropEl.hidden = false;
    drawerEl.hidden = false;
    fabEl.setAttribute('aria-expanded', 'true');
    fabEl.classList.add('is-open');
    document.body.classList.add('todo-open');
    render();
    // Background refresh so data is always fresh on open
    refreshStatus();
    requestAnimationFrame(() => {
      if (backdropEl) backdropEl.classList.add('is-open');
      if (drawerEl) drawerEl.classList.add('is-open');
    });
  }

  function closeDrawer() {
    if (!isOpen || !drawerEl || !backdropEl || !fabEl) return;
    isOpen = false;
    fabEl.setAttribute('aria-expanded', 'false');
    fabEl.classList.remove('is-open');
    document.body.classList.remove('todo-open');
    backdropEl.classList.remove('is-open');
    drawerEl.classList.remove('is-open');
    window.setTimeout(() => {
      if (!isOpen) {
        if (backdropEl) backdropEl.hidden = true;
        if (drawerEl) drawerEl.hidden = true;
      }
    }, 180);
  }

  function render() {
    ensureElements();
    const user = getActiveUser();

    if (!user) {
      if (isOpen) closeDrawer();
      fabEl.hidden = true;
      document.body.classList.remove('has-todo-fab');
      return;
    }

    document.body.classList.add('has-todo-fab');

    const tasks = buildTasks(user);
    const activeTasks = tasks.filter((t) => !t.disabled);
    const completedOrSkipped = activeTasks.filter((t) => t.done || t.skipped).length;
    const remainingCount = activeTasks.length - completedOrSkipped;
    const requiredPending = activeTasks.some((t) => !t.optional && !t.done && !t.skipped && !(t.id === 'swag' && taskStatus.swagLocked));
    const allClear = loadedOnce && remainingCount === 0;
    const pct = activeTasks.length ? Math.round((completedOrSkipped / activeTasks.length) * 100) : 0;

    // Update FAB appearance
    fabEl.hidden = false;
    fabEl.classList.toggle('is-urgent', loadedOnce && requiredPending);
    fabEl.classList.toggle('is-all-done', allClear);

    const badgeText = !loadedOnce ? '…' : (allClear ? '✓' : String(remainingCount));
    const fabLabel = allClear ? 'All Set' : '2027 To-Do';
    fabEl.setAttribute(
      'aria-label',
      allClear
        ? '2027 Duff To-Do List — all active items completed'
        : `2027 Duff To-Do List — ${remainingCount} ${remainingCount === 1 ? 'item' : 'items'} remaining`
    );

    fabEl.innerHTML = `
      <span class="todo-fab-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="9" y="3" width="6" height="4" rx="1.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m9.5 13 1.8 1.8 3.7-3.8" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </span>
      <span class="todo-fab-label">${fabLabel}</span>
      <span class="todo-fab-badge${allClear ? ' is-done' : (requiredPending ? ' is-urgent' : '')}">${badgeText}</span>
    `;

    // Render Popover / Drawer contents
    const firstName = user.firstName || String(user.name || 'Duff').split(/\s+/)[0];
    const previewBarHtml = isUsingLocalPreview()
      ? `
        <div class="todo-preview-bar">
          <span class="todo-preview-tag">Local Preview</span>
          <div class="todo-preview-btns">
            <button type="button" data-todo-preset="default"${localPreviewPreset === 'default' ? ' class="is-active"' : ''}>Pending</button>
            <button type="button" data-todo-preset="swag_done"${localPreviewPreset === 'swag_done' ? ' class="is-active"' : ''}>SWAG Done</button>
            <button type="button" data-todo-preset="all_done"${localPreviewPreset === 'all_done' ? ' class="is-active"' : ''}>All Set</button>
          </div>
        </div>
      `
      : '';

    const itemsHtml = tasks.map((t) => {
      const stateClass = t.disabled
        ? 'is-disabled'
        : (t.done ? 'is-done' : (t.skipped ? 'is-skipped' : (t.optional ? 'is-optional' : 'is-required')));

      const iconHtml = t.disabled
        ? '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4.5" y="9" width="11" height="7.5" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M7 9V6.8a3 3 0 0 1 6 0V9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
        : (t.done
          ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4.5 10.2 3.6 3.6 7.4-7.6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
          : (t.skipped
            ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 10h9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
            : '<span class="todo-check-dot" aria-hidden="true"></span>'));

      const skipBtnHtml = (t.optional && !t.done && !t.disabled)
        ? `<button type="button" class="todo-skip-link" data-todo-skip="${t.id}">${t.skipped ? 'Restore' : 'Skip'}</button>`
        : '';

      const actionHtml = t.disabled
        ? ''
        : `
          <div class="todo-item-actions">
            <a class="todo-item-cta${(!t.done && !t.skipped && !t.optional) ? ' is-primary' : ''}" href="${escapeHtml(t.href)}" data-todo-nav="${escapeHtml(t.href)}">${escapeHtml(t.cta)} &rarr;</a>
            ${skipBtnHtml}
          </div>
        `;

      return `
        <li class="todo-item ${stateClass}"${t.disabled ? ' aria-disabled="true"' : ''}>
          <span class="todo-check-orb" aria-hidden="true">${iconHtml}</span>
          <div class="todo-item-body">
            <div class="todo-item-head">
              <strong>${escapeHtml(t.title)}</strong>
              <span class="todo-item-pill ${stateClass}">${escapeHtml(t.badge)}</span>
            </div>
            <p class="todo-item-desc">${escapeHtml(t.detail)}</p>
            ${actionHtml}
          </div>
        </li>
      `;
    }).join('');

    drawerEl.innerHTML = `
      <div class="todo-drawer-head">
        <div>
          <p class="todo-drawer-eyebrow">2027 Duff Checklist &middot; ${escapeHtml(firstName)}</p>
          <h3>Your 2027 To-Do List</h3>
        </div>
        <button type="button" class="todo-close-btn" id="todo-close-btn" aria-label="Close To-Do list">&times;</button>
      </div>
      <div class="todo-progress-wrap">
        <div class="todo-progress-meta">
          <span>${allClear ? 'You&rsquo;re all set for Red Wing!' : `${completedOrSkipped} of ${activeTasks.length} active items checked off`}</span>
          <strong>${pct}%</strong>
        </div>
        <div class="todo-progress-bar" aria-hidden="true"><span style="--todo-pct:${pct}%"></span></div>
      </div>
      ${previewBarHtml}
      <ul class="todo-list" role="list">
        ${itemsHtml}
      </ul>
      <div class="todo-drawer-foot">
        <span>Synced automatically with your Duff account</span>
        ${loading ? '<span class="todo-sync-dot">Updating&hellip;</span>' : ''}
      </div>
    `;

    const closeBtn = drawerEl.querySelector('#todo-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

    drawerEl.querySelectorAll('[data-todo-nav]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        navigateToTask(a.dataset.todoNav);
      });
    });

    drawerEl.querySelectorAll('[data-todo-skip]').forEach((btn) => {
      btn.addEventListener('click', () => toggleOptionalSkip(btn.dataset.todoSkip));
    });

    drawerEl.querySelectorAll('[data-todo-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        localPreviewPreset = btn.dataset.todoPreset;
        try { localStorage.setItem(LOCAL_PREVIEW_STATE_KEY, localPreviewPreset); } catch (_) {}
        hydrateLocalPreviewStatus();
        render();
      });
    });
  }

  function init() {
    if (IS_LOCAL_PREVIEW) {
      try {
        const saved = localStorage.getItem(LOCAL_PREVIEW_STATE_KEY);
        if (saved === 'default' || saved === 'swag_done' || saved === 'all_done') {
          localPreviewPreset = saved;
        }
      } catch (_) {}
    }

    ensureElements();
    render();
    refreshStatus();

    if (window.DUFFS_AUTH && typeof window.DUFFS_AUTH.onChange === 'function') {
      window.DUFFS_AUTH.onChange(() => {
        refreshStatus();
      });
    }

    // Instant refresh whenever user saves SWAG votes, Bluffs Book picks, or Carpool changes
    window.addEventListener('duffs:todo-refresh', () => {
      refreshStatus();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && getActiveUser()) {
        refreshStatus();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
