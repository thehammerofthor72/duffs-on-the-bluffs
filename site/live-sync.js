(() => {
  'use strict';

  const ROSTER_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRXcYZODAzOATS36jlPWGQGB6TVGTPRQTlWqbLIBe9VNq-qEX_K4JY-dv0LUft3fRfrY2uaRSVDinNN/pub?gid=1446350301&single=true&output=csv';
  const ROSTER_CACHE_KEY = 'duffs-live-roster-cache-v1';
  const QUEUE_KEY = 'duffs-live-sync-queue-v1';
  const OVERRIDE_KEY = 'duffs-live-firebase-override-v1';
  const PIN_UNLOCK_KEY = 'duffs-live-pin-unlocked-v1';

  // Safe key for Firebase paths (forbids . # $ [ ] /)
  function encodeKey(name) {
    return String(name || '')
      .trim()
      .replace(/[.#$\[\]\/]/g, '_')
      .replace(/\s+/g, ' ');
  }

  function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else inQuotes = false;
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field); field = '';
      } else if (ch === '\r') {
        // ignore CR
      } else if (ch === '\n') {
        row.push(field); rows.push(row); row = []; field = '';
      } else {
        field += ch;
      }
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  function loadEffectiveConfig() {
    const base = window.DUFFS_LIVE_CONFIG || { enabled: false, eventId: 'duffs2027-test', editPin: '', firebase: {} };
    try {
      const raw = localStorage.getItem(OVERRIDE_KEY);
      if (raw) {
        const ov = JSON.parse(raw);
        if (ov && ov.firebase && ov.firebase.databaseURL) {
          return {
            enabled: true,
            eventId: ov.eventId || base.eventId || 'duffs2027-test',
            editPin: typeof ov.editPin === 'string' ? ov.editPin : (base.editPin || ''),
            firebase: { ...(base.firebase || {}), ...ov.firebase },
            isOverride: true
          };
        }
      }
    } catch (_) {}
    return base;
  }

  let config = loadEffectiveConfig();
  let db = null;
  let rootRef = null;
  let isConnected = false;
  let isLive = false;
  let initialWireLoaded = false;
  let seenWireIds = new Set();

  let listeners = {
    status: [],
    scores: [],
    wire: [],
    teeTimes: []
  };

  function emit(kind, payload) {
    (listeners[kind] || []).forEach((fn) => {
      try { fn(payload); } catch (_) {}
    });
  }

  function loadQueue() {
    try {
      const raw = localStorage.getItem(QUEUE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveQueue(q) {
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q)); } catch (_) {}
  }

  function enqueueWrite(op) {
    const q = loadQueue();
    q.push({ ...op, queuedAt: Date.now() });
    if (q.length > 200) q.splice(0, q.length - 200);
    saveQueue(q);
    notifyStatus();
  }

  function notifyStatus() {
    const pending = loadQueue().length;
    let state = 'local';
    let label = 'Local Preview';
    if (isLive) {
      if (isConnected) {
        state = 'connected';
        label = pending > 0 ? `Syncing (${pending})…` : `Live Sync · ${config.eventId}`;
      } else {
        state = 'offline';
        label = pending > 0 ? `Offline · ${pending} queued` : 'Reconnecting…';
      }
    }
    emit('status', { state, label, pending, isLive, isConnected, eventId: config.eventId || '' });
  }

  async function flushQueue() {
    if (!db || !rootRef || !isConnected) return;
    const q = loadQueue();
    if (!q.length) return;
    const remaining = [];
    for (let i = 0; i < q.length; i++) {
      const op = q[i];
      try {
        if (op.type === 'score') {
          await rootRef.child(`scores/${op.courseId}/${op.playerKey}/holes/h${op.holeNum}`).set(op.entry);
          await rootRef.child(`scores/${op.courseId}/${op.playerKey}/name`).set(op.playerName);
        } else if (op.type === 'wire') {
          await rootRef.child('wire').push(op.event);
        } else if (op.type === 'teeSlot') {
          await rootRef.child(`teeTimes/${op.roundId}/${op.groupIdx}/players/${op.slotIdx}`).set(op.playerName);
        } else if (op.type === 'teeSeed') {
          await rootRef.child('teeTimes').set(op.teeTimes);
        }
      } catch (_) {
        remaining.push(op);
      }
    }
    saveQueue(remaining);
    notifyStatus();
  }

  function startFirebase() {
    config = loadEffectiveConfig();
    const fbCfg = config.firebase || {};
    if (!config.enabled || !fbCfg.databaseURL || !window.firebase || !window.firebase.database) {
      isLive = false;
      isConnected = false;
      notifyStatus();
      return false;
    }

    try {
      if (!window.firebase.apps || !window.firebase.apps.length) {
        window.firebase.initializeApp(fbCfg);
      }
      db = window.firebase.database();
      const eventPath = (config.eventId || 'duffs2027-test').replace(/[^a-zA-Z0-9_-]/g, '');
      rootRef = db.ref(`events/${eventPath}`);
      isLive = true;
      initialWireLoaded = false;
      seenWireIds = new Set();
      notifyStatus();

      // Connection state monitor
      db.ref('.info/connected').on('value', (snap) => {
        isConnected = Boolean(snap.val());
        notifyStatus();
        if (isConnected) flushQueue();
      });

      // Live Scores listener (all foursomes across all 3 courses)
      rootRef.child('scores').on('value', (snap) => {
        const raw = snap.val() || {};
        const normalized = { redwing: {}, lowlands: {}, highlands: {} };
        ['redwing', 'lowlands', 'highlands'].forEach((cid) => {
          const courseNode = raw[cid] || {};
          Object.keys(courseNode).forEach((pKey) => {
            const pObj = courseNode[pKey];
            if (!pObj) return;
            const displayName = pObj.name || pKey;
            const arr = new Array(18).fill(null);
            const holesNode = pObj.holes || {};
            for (let h = 1; h <= 18; h++) {
              const entry = holesNode[`h${h}`];
              if (entry && typeof entry.strokes === 'number') {
                arr[h - 1] = {
                  strokes: entry.strokes,
                  putts: Number(entry.putts) || 0,
                  lost: Number(entry.lost) || 0
                };
              }
            }
            normalized[cid][displayName] = arr;
          });
        });
        emit('scores', normalized);
      });

      // Live Bluffs Wire listener (only toast brand-new remote alerts after initial load)
      const wireQuery = rootRef.child('wire').limitToLast(40);
      wireQuery.once('value', (snap) => {
        const list = [];
        snap.forEach((child) => {
          seenWireIds.add(child.key);
          const v = child.val();
          if (v) list.unshift({ id: child.key, ...v });
        });
        initialWireLoaded = true;
        emit('wire', { mode: 'snapshot', items: list });
      });

      wireQuery.on('child_added', (child) => {
        if (!initialWireLoaded || seenWireIds.has(child.key)) return;
        seenWireIds.add(child.key);
        const v = child.val();
        if (v) emit('wire', { mode: 'new', item: { id: child.key, ...v } });
      });

      // Live Tee Times listener (normalize sparse arrays from RTDB into 4-slot arrays)
      rootRef.child('teeTimes').on('value', (snap) => {
        const val = snap.val();
        if (!val || typeof val !== 'object') return;
        const normalized = {};
        ['exhibition', 'lowlands', 'highlands'].forEach((roundId) => {
          const rawGroups = val[roundId];
          if (!rawGroups) return;
          const arr = Array.isArray(rawGroups) ? rawGroups : Object.values(rawGroups);
          normalized[roundId] = arr.filter(Boolean).map((g) => {
            const rawPlayers = g.players || [];
            const slots = ['', '', '', ''];
            for (let i = 0; i < 4; i++) {
              const p = rawPlayers[i];
              slots[i] = typeof p === 'string' ? p : '';
            }
            return { time: g.time || '', players: slots };
          });
        });
        if (Object.keys(normalized).length) emit('teeTimes', normalized);
      });

      return true;
    } catch (err) {
      console.warn('Duffs Live Sync init failed, staying in local mode:', err);
      isLive = false;
      isConnected = false;
      notifyStatus();
      return false;
    }
  }

  function writeScore(courseId, playerName, holeNum, entry) {
    if (!isLive || !rootRef) return;
    const playerKey = encodeKey(playerName);
    const payload = {
      strokes: entry.strokes,
      putts: entry.putts || 0,
      lost: entry.lost || 0,
      updatedAt: Date.now()
    };
    if (!isConnected) {
      enqueueWrite({ type: 'score', courseId, playerKey, playerName, holeNum, entry: payload });
      return;
    }
    const pRef = rootRef.child(`scores/${courseId}/${playerKey}`);
    pRef.child('name').set(playerName).catch(() => {});
    pRef.child(`holes/h${holeNum}`).set(payload).catch(() => {
      enqueueWrite({ type: 'score', courseId, playerKey, playerName, holeNum, entry: payload });
    });
  }

  function pushWire(ev) {
    if (!isLive || !rootRef) return;
    const payload = {
      icon: ev.icon || '⛳',
      text: ev.text || '',
      kind: ev.kind || 'info',
      time: ev.time || new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      ts: Date.now(),
      clientId: CLIENT_ID
    };
    if (!isConnected) {
      enqueueWrite({ type: 'wire', event: payload });
      return;
    }
    const ref = rootRef.child('wire').push();
    seenWireIds.add(ref.key); // Avoid double-toasting our own local write
    ref.set(payload).catch(() => {
      enqueueWrite({ type: 'wire', event: payload });
    });
  }

  function writeTeeSlot(roundId, groupIdx, slotIdx, playerName, fullTeeTimesFallback) {
    if (!isLive || !rootRef) return;
    if (!isConnected) {
      enqueueWrite({ type: 'teeSlot', roundId, groupIdx, slotIdx, playerName });
      return;
    }
    // Ensure round node exists before writing individual slot
    rootRef.child(`teeTimes/${roundId}/${groupIdx}/players/${slotIdx}`).set(playerName).catch(() => {
      if (fullTeeTimesFallback) {
        enqueueWrite({ type: 'teeSeed', teeTimes: fullTeeTimesFallback });
      }
      enqueueWrite({ type: 'teeSlot', roundId, groupIdx, slotIdx, playerName });
    });
  }

  function seedTeeTimesIfEmpty(defaultTeeTimes) {
    if (!isLive || !rootRef || !isConnected) return;
    rootRef.child('teeTimes').once('value', (snap) => {
      if (!snap.exists()) {
        rootRef.child('teeTimes').set(defaultTeeTimes).catch(() => {});
      }
    });
  }

  function resetRemoteEvent(defaultTeeTimes) {
    if (!isLive || !rootRef) return Promise.resolve();
    return rootRef.set({
      scores: {},
      wire: {},
      teeTimes: defaultTeeTimes || {}
    });
  }

  // Optional 4-digit Event PIN gate for writes (spectators always have read-only access)
  function isWriteUnlocked() {
    const pin = String(config.editPin || '').trim();
    if (!pin) return true;
    try {
      return localStorage.getItem(PIN_UNLOCK_KEY) === pin;
    } catch (_) {
      return false;
    }
  }

  function verifyPin(input) {
    const pin = String(config.editPin || '').trim();
    if (!pin) return true;
    if (String(input || '').trim() === pin) {
      try { localStorage.setItem(PIN_UNLOCK_KEY, pin); } catch (_) {}
      return true;
    }
    return false;
  }

  function saveLocalFirebaseOverride(overrideObj) {
    try {
      if (!overrideObj) localStorage.removeItem(OVERRIDE_KEY);
      else localStorage.setItem(OVERRIDE_KEY, JSON.stringify(overrideObj));
    } catch (_) {}
  }

  // Fetch confirmed 2027 roster from Google Sheets CSV (with offline localStorage cache)
  async function fetch2027Roster() {
    let cached = [];
    try {
      const raw = localStorage.getItem(ROSTER_CACHE_KEY);
      if (raw) cached = JSON.parse(raw);
    } catch (_) {}

    try {
      const resp = await fetch(ROSTER_CSV_URL, { cache: 'no-store' });
      if (!resp.ok) return cached;
      const text = await resp.text();
      const rows = parseCSV(text);
      if (rows.length < 2) return cached;

      const headers = rows[0].map((h) => h.trim().toLowerCase());
      const nameIdx = headers.findIndex((h) => h.includes('name'));
      const attIdx = headers.findIndex((h) => h.includes('attend') || h.includes('in for') || h.includes('going'));
      const exIdx = headers.findIndex((h) => h.includes('exhibition'));
      if (nameIdx < 0) return cached;

      const latest = new Map();
      for (let i = 1; i < rows.length; i++) {
        const r = rows[i];
        const name = (r[nameIdx] || '').trim();
        if (!name) continue;
        const attRaw = attIdx >= 0 ? (r[attIdx] || '').trim() : 'Yes';
        const exRaw = exIdx >= 0 ? (r[exIdx] || '').trim() : '';
        const key = name.toLowerCase().replace(/\s+/g, ' ');
        latest.set(key, {
          name,
          attending: /^yes\b/i.test(attRaw),
          exhibition: /^yes\b/i.test(exRaw)
        });
      }

      const confirmed = Array.from(latest.values())
        .filter((p) => p.attending)
        .sort((a, b) => a.name.localeCompare(b.name));

      if (confirmed.length) {
        try { localStorage.setItem(ROSTER_CACHE_KEY, JSON.stringify(confirmed)); } catch (_) {}
        return confirmed;
      }
      return cached;
    } catch (_) {
      return cached;
    }
  }

  function getPendingCount() {
    return loadQueue().length;
  }

  function clearQueue() {
    saveQueue([]);
    notifyStatus();
  }

  const CLIENT_ID = `c-${Math.random().toString(36).slice(2, 9)}`;

  window.DUFFS_SYNC = {
    CLIENT_ID,
    start: startFirebase,
    getConfig: () => loadEffectiveConfig(),
    isLive: () => isLive,
    isConnected: () => isConnected,
    getPendingCount,
    clearQueue,
    on: (kind, fn) => { if (listeners[kind]) listeners[kind].push(fn); },
    writeScore,
    pushWire,
    writeTeeSlot,
    seedTeeTimesIfEmpty,
    resetRemoteEvent,
    isWriteUnlocked,
    verifyPin,
    saveLocalFirebaseOverride,
    fetch2027Roster
  };
})();
