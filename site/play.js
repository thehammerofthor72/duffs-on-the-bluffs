(() => {
  'use strict';

  const GPS_DATA = window.DUFFS_GPS;
  if (!GPS_DATA || !GPS_DATA.courses) return;

  const SYNC = window.DUFFS_SYNC || null;
  const STORAGE_KEY = 'duffs-play-phase1-v1';
  const COURSES = GPS_DATA.courses;

  const DEFAULT_PLAYERS = ['Jeff Helget', 'Peter Griffin', 'Doug Moll', 'Kurt Bonham'];
  let roster2027 = [];
  let pendingTeeSlot = null; // { round, gIdx, sIdx }
  let didSeedTees = false;
  let lastSyncStatus = { state: 'local', label: 'Local Preview', pending: 0, isLive: false, isConnected: false, eventId: '' };

  const DEFAULT_TEE_TIMES = {
    exhibition: [
      { time: '1:00 PM', players: ['Jeff Helget', 'Kurt Bonham', '', ''] },
      { time: '1:10 PM', players: ['Doug Moll', 'Peter Griffin', '', ''] },
      { time: '1:20 PM', players: ['', '', '', ''] },
      { time: '1:30 PM', players: ['', '', '', ''] },
      { time: '1:40 PM', players: ['', '', '', ''] }
    ],
    lowlands: [
      { time: '8:00 AM', players: ['Jeff Helget', 'Peter Griffin', 'Doug Moll', 'Kurt Bonham'] },
      { time: '8:10 AM', players: ['Josh O’Connor', 'Nathan Guimont', '', ''] },
      { time: '8:20 AM', players: ['Caleb Kaihoi', 'Rob Cayton', '', ''] },
      { time: '8:30 AM', players: ['', '', '', ''] },
      { time: '8:40 AM', players: ['', '', '', ''] }
    ],
    highlands: [
      { time: '1:30 PM', players: ['Jeff Helget', 'Peter Griffin', 'Doug Moll', 'Kurt Bonham'] },
      { time: '1:40 PM', players: ['Josh O’Connor', 'Nathan Guimont', '', ''] },
      { time: '1:50 PM', players: ['', '', '', ''] },
      { time: '2:00 PM', players: ['', '', '', ''] },
      { time: '2:10 PM', players: ['', '', '', ''] }
    ]
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    const fallback = {
      activeTab: 'gps',
      course: 'lowlands',
      hole: 1,
      boardScope: 'main',
      liveSort: 'lord',
      teeRound: 'exhibition',
      wireSound: true,
      players: [...DEFAULT_PLAYERS],
      // scores[course][playerName][holeIndex 0..17] = { strokes, putts, lost }
      scores: { redwing: {}, lowlands: {}, highlands: {} },
      wire: [
        {
          id: 'welcome-wire',
          kind: 'info',
          icon: '⛳',
          text: 'Live Scoring ready — save any hole with a Birdie, Eagle, 8+, or 2+ Lost Balls to trigger Bluffs Wire alerts!',
          time: 'Ready'
        }
      ],
      teeTimes: deepClone(DEFAULT_TEE_TIMES)
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        ...fallback,
        ...parsed,
        scores: {
          redwing: (parsed.scores && parsed.scores.redwing) || {},
          lowlands: (parsed.scores && parsed.scores.lowlands) || {},
          highlands: (parsed.scores && parsed.scores.highlands) || {}
        },
        teeTimes: parsed.teeTimes || deepClone(DEFAULT_TEE_TIMES),
        wire: Array.isArray(parsed.wire) && parsed.wire.length ? parsed.wire : fallback.wire
      };
    } catch (_) {
      return fallback;
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => ({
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

  function distYards(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = Math.PI / 180;
    const dLat = (lat2 - lat1) * toRad;
    const dLng = (lng2 - lng1) * toRad;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 1.0936133);
  }

  function getActiveCourse() {
    return COURSES[state.course] || COURSES.lowlands;
  }

  function getActiveHole() {
    const c = getActiveCourse();
    const idx = Math.max(0, Math.min(17, state.hole - 1));
    return c.holes[idx];
  }

  function getPlayerHole(courseId, playerName, holeNum) {
    const cMap = state.scores[courseId] || {};
    const pArr = cMap[playerName] || [];
    return pArr[holeNum - 1] || null;
  }

  function setPlayerHole(courseId, playerName, holeNum, entry) {
    if (!state.scores[courseId]) state.scores[courseId] = {};
    if (!Array.isArray(state.scores[courseId][playerName])) {
      state.scores[courseId][playerName] = new Array(18).fill(null);
    }
    state.scores[courseId][playerName][holeNum - 1] = entry;
  }

  function scoreColorClass(strokes, par) {
    if (typeof strokes !== 'number') return '';
    const diff = strokes - par;
    if (diff <= -2) return 'sc-eagle';
    if (diff === -1) return 'sc-birdie';
    if (strokes >= 10) return 'sc-blowup';
    if (diff >= 4) return 'sc-quad';
    if (diff === 3) return 'sc-triple';
    if (diff === 2) return 'sc-double';
    if (diff === 1) return 'sc-bogey';
    return 'sc-par';
  }

  function scoreTagText(strokes, par) {
    if (typeof strokes !== 'number') return 'Not entered';
    const diff = strokes - par;
    if (strokes === 1) return 'Hole-in-One!';
    if (diff <= -2) return `${fmtToPar(diff)} · Eagle`;
    if (diff === -1) return '-1 · Birdie';
    if (diff === 0) return 'E · Par';
    if (diff === 1) return '+1 · Bogey';
    if (diff === 2) return '+2 · Double';
    if (strokes >= 10) return `${fmtToPar(diff)} · Pure Glory`;
    return `${fmtToPar(diff)}`;
  }

  // ---------- Live Scoring Wire & Toast Notifications ----------
  function showToast(icon, text, kind) {
    const stack = document.getElementById('wire-toast-stack');
    if (!stack) return;
    const toast = document.createElement('div');
    toast.className = `wire-toast is-${kind || 'info'}`;
    toast.innerHTML = `<span class="wire-toast-icon">${icon}</span><span class="wire-toast-text">${escapeHtml(text)}</span>`;
    stack.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('is-in'));
    setTimeout(() => {
      toast.classList.remove('is-in');
      setTimeout(() => toast.remove(), 260);
    }, 4400);
  }

  function playAlertChime(kind) {
    if (!state.wireSound) return;
    try {
      if (navigator.vibrate) navigator.vibrate(kind === 'glory' ? [40, 40, 60] : 35);
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = kind === 'good' ? [587.33, 880] : kind === 'glory' ? [523.25, 659.25, 783.99] : [440, 392];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.09;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.06, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.24);
      });
      setTimeout(() => ctx.close().catch(() => {}), 700);
    } catch (_) {}
  }

  function pushWireEvent(icon, text, kind, showBanner = true) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    state.wire.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind,
      icon,
      text,
      time: timeStr
    });
    if (state.wire.length > 40) state.wire.length = 40;
    saveState();
    renderWire();
    if (showBanner) showToast(icon, text, kind);
    if (SYNC && SYNC.isLive()) {
      SYNC.pushWire({ icon, text, kind, time: timeStr });
    }
  }

  function evaluateHoleHighlights(courseId, courseShort, holeNum, par, playerName, entry) {
    if (!entry || typeof entry.strokes !== 'number') return;
    const diff = entry.strokes - par;
    if (entry.strokes === 1) {
      pushWireEvent('🏆', `${playerName} aced ${courseShort} #${holeNum}! Buy the clubhouse a round!`, 'good');
    } else if (diff <= -2) {
      pushWireEvent('🦅', `${playerName} drained an Eagle (${entry.strokes}) on ${courseShort} #${holeNum}!`, 'good');
    } else if (diff === -1) {
      pushWireEvent('🐦', `${playerName} carded a Birdie (${entry.strokes}) on ${courseShort} #${holeNum}!`, 'good');
    } else if (entry.strokes >= 10) {
      const msg = courseId === 'redwing'
        ? `${playerName} posted a wild ${entry.strokes} on ${courseShort} #${holeNum} (Exhibition Round)!`
        : `${playerName} posted a glorious ${entry.strokes} on ${courseShort} #${holeNum} — Lord of the Duffs pace!`;
      pushWireEvent('💥', msg, 'glory');
    } else if (entry.strokes >= 8 && diff >= 3) {
      pushWireEvent('⛄', `${playerName} built a snowman (${entry.strokes}) on ${courseShort} #${holeNum}.`, 'warn');
    }

    if (entry.lost >= 2) {
      pushWireEvent('💦', `${playerName} donated ${entry.lost} golf balls to the bluffs on ${courseShort} #${holeNum}!`, 'warn');
    }
  }

  // ---------- GPS & Interactive Scorecard / Satellite Map ----------
  let map = null;
  let satelliteLayer = null;
  let scorecardLayer = null;
  let holeLayers = null;
  let playerMarker = null;
  let accuracyCircle = null;
  let targetMarker = null;
  let sightLines = null;

  let gpsMode = 'sim-tee'; // 'live' | 'sim-tee' | 'sim-fairway' | 'sim-custom'
  let teeUpMode = true;    // Auto-orient map so tee is at bottom and green is at top
  let mapStyle = 'scorecard'; // 'scorecard' | 'satellite'
  let watchId = null;
  let wakeLock = null;
  let currentPos = null; // { lat, lng, acc }
  let targetPos = null;  // { lat, lng }

  function computeHoleHeadingDeg(hole) {
    if (!hole || !hole.tee || !hole.center) return 0;
    const avgLatRad = ((hole.tee[0] + hole.center[0]) / 2) * (Math.PI / 180);
    const dx = (hole.center[1] - hole.tee[1]) * Math.cos(avgLatRad);
    const dy = hole.center[0] - hole.tee[0];
    const deg = Math.atan2(dx, dy) * (180 / Math.PI);
    return (deg + 360) % 360;
  }

  function updateCompassUi(bearingDeg) {
    const arrow = document.getElementById('gps-compass-arrow');
    const btn = document.getElementById('btn-orient-mode');
    if (arrow) {
      arrow.style.transform = `rotate(${bearingDeg}deg)`;
    }
    if (btn) {
      btn.classList.toggle('is-active', teeUpMode);
      btn.setAttribute('aria-pressed', String(teeUpMode));
      btn.textContent = teeUpMode ? 'Tee ↑ Green' : 'North Up';
    }
  }

  function fitRotatedHoleView(hole, bearingDeg) {
    if (!map || !window.L || !hole) return;
    const pts = [
      hole.tee,
      hole.front,
      hole.center,
      hole.back,
      ...(hole.route || []),
      ...(hole.green || [])
    ].filter(Boolean);

    const hasRotate = typeof map.setBearing === 'function';
    const appliedBearing = hasRotate ? bearingDeg : 0;

    if (hasRotate) {
      map.setBearing(appliedBearing);
    }

    const size = map.getSize();
    if (!size || size.x < 60 || size.y < 60) {
      map.fitBounds(window.L.latLngBounds(pts), { padding: [36, 36], maxZoom: 18 });
      updateCompassUi(appliedBearing);
      return;
    }

    const refZoom = 18;
    const rad = appliedBearing * (Math.PI / 180);
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    let minRx = Infinity, maxRx = -Infinity, minRy = Infinity, maxRy = -Infinity;
    pts.forEach((ll) => {
      const p = map.project(ll, refZoom);
      const rx = p.x * cos - p.y * sin;
      const ry = p.x * sin + p.y * cos;
      if (rx < minRx) minRx = rx;
      if (rx > maxRx) maxRx = rx;
      if (ry < minRy) minRy = ry;
      if (ry > maxRy) maxRy = ry;
    });

    const spanX = Math.max(maxRx - minRx, 40);
    const spanY = Math.max(maxRy - minRy, 40);

    // Leave extra breathing room on the right for the Yardage HUD
    const padLeft = 36;
    const padRight = size.x >= 440 ? 114 : 96;
    const padTop = 36;
    const padBottom = 40;
    const availW = Math.max(120, size.x - padLeft - padRight);
    const availH = Math.max(160, size.y - padTop - padBottom);

    const scale = Math.min(availW / spanX, availH / spanY);
    const targetZoom = Math.min(18.5, Math.max(15, refZoom + Math.log2(scale)));

    // Shift center slightly right in rotated view so hole sits cleanly left of HUD
    const zoomFactor = Math.pow(2, refZoom - targetZoom);
    const midRx = (minRx + maxRx) / 2 + ((padRight - padLeft) / 2) * zoomFactor;
    const midRy = (minRy + maxRy) / 2 + ((padBottom - padTop) / 2) * zoomFactor;

    const cx = midRx * cos + midRy * sin;
    const cy = -midRx * sin + midRy * cos;
    const centerLatLng = map.unproject(window.L.point(cx, cy), refZoom);

    map.setView(centerLatLng, targetZoom, { animate: false });
    if (hasRotate) {
      map.setBearing(appliedBearing);
    }
    updateCompassUi(appliedBearing);
  }

  function updateGpsHud() {
    const hole = getActiveHole();
    const backEl = document.getElementById('hud-back');
    const centerEl = document.getElementById('hud-center');
    const frontEl = document.getElementById('hud-front');
    const hintEl = document.getElementById('gps-target-hint');
    const clearBtn = document.getElementById('btn-clear-target');

    if (!currentPos || !hole) {
      if (backEl) backEl.textContent = '—';
      if (centerEl) centerEl.textContent = '—';
      if (frontEl) frontEl.textContent = '—';
      return;
    }

    const dFront = distYards(currentPos.lat, currentPos.lng, hole.front[0], hole.front[1]);
    const dCenter = distYards(currentPos.lat, currentPos.lng, hole.center[0], hole.center[1]);
    const dBack = distYards(currentPos.lat, currentPos.lng, hole.back[0], hole.back[1]);

    if (frontEl) frontEl.textContent = String(dFront);
    if (centerEl) centerEl.textContent = String(dCenter);
    if (backEl) backEl.textContent = String(dBack);

    if (sightLines) sightLines.clearLayers();
    if (targetPos && map && window.L) {
      const toTarget = distYards(currentPos.lat, currentPos.lng, targetPos.lat, targetPos.lng);
      const targetToGreen = distYards(targetPos.lat, targetPos.lng, hole.center[0], hole.center[1]);
      if (hintEl) {
        hintEl.innerHTML = `<strong>Target:</strong> ${toTarget} yd from ball &middot; <strong>${targetToGreen} yd</strong> left to center of green`;
      }
      if (clearBtn) clearBtn.hidden = false;

      window.L.polyline(
        [[currentPos.lat, currentPos.lng], [targetPos.lat, targetPos.lng]],
        { color: '#f2d393', weight: 2.5, dashArray: '6 6', opacity: 0.95 }
      ).addTo(sightLines);
      window.L.polyline(
        [[targetPos.lat, targetPos.lng], [hole.center[0], hole.center[1]]],
        { color: '#ffffff', weight: 2, dashArray: '4 6', opacity: 0.85 }
      ).addTo(sightLines);
    } else {
      if (hintEl) {
        hintEl.textContent = 'Tap anywhere on the hole to measure layup distance & yards left to the green. Drag the blue dot in Sim mode to test from any spot.';
      }
      if (clearBtn) clearBtn.hidden = true;
    }
  }

  function setPlayerPosition(lat, lng, acc, labelText, draggable) {
    currentPos = { lat, lng, acc };
    const statusPill = document.getElementById('gps-status-pill');
    if (statusPill && labelText) statusPill.textContent = labelText;

    if (map && window.L) {
      if (playerMarker) {
        playerMarker.setLatLng([lat, lng]);
        if (draggable) playerMarker.dragging.enable();
        else playerMarker.dragging.disable();
      } else {
        const icon = window.L.divIcon({
          className: 'gps-player-dot',
          iconSize: [22, 22],
          iconAnchor: [11, 11],
          html: '<span></span>'
        });
        playerMarker = window.L.marker([lat, lng], { icon, draggable: Boolean(draggable), zIndexOffset: 500 }).addTo(map);
        playerMarker.on('drag', (e) => {
          const ll = e.target.getLatLng();
          currentPos = { lat: ll.lat, lng: ll.lng, acc: null };
          gpsMode = 'sim-custom';
          const pill = document.getElementById('gps-status-pill');
          if (pill) pill.textContent = 'Simulated · Dragged';
          updateGpsButtons();
          updateGpsHud();
        });
      }

      if (accuracyCircle) {
        accuracyCircle.remove();
        accuracyCircle = null;
      }
      if (typeof acc === 'number' && acc > 0 && acc < 120) {
        accuracyCircle = window.L.circle([lat, lng], {
          radius: acc,
          color: '#60a5fa',
          fillColor: '#60a5fa',
          fillOpacity: 0.16,
          weight: 1.5
        }).addTo(map);
      }
    }

    updateGpsHud();
  }

  function updateGpsButtons() {
    const liveBtn = document.getElementById('btn-live-gps');
    const teeBtn = document.getElementById('btn-sim-tee');
    const fwBtn = document.getElementById('btn-sim-fairway');
    if (liveBtn) liveBtn.classList.toggle('is-active', gpsMode === 'live');
    if (teeBtn) teeBtn.classList.toggle('is-active', gpsMode === 'sim-tee');
    if (fwBtn) fwBtn.classList.toggle('is-active', gpsMode === 'sim-fairway');
  }

  function stopLiveWatch() {
    if (watchId !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }
  }

  function activateSimPosition(where) {
    stopLiveWatch();
    const hole = getActiveHole();
    if (!hole) return;
    if (where === 'fairway') {
      gpsMode = 'sim-fairway';
      setPlayerPosition(hole.fairway[0], hole.fairway[1], null, 'Simulated · Fairway', true);
    } else {
      gpsMode = 'sim-tee';
      setPlayerPosition(hole.tee[0], hole.tee[1], null, 'Simulated · Tee', true);
    }
    updateGpsButtons();
  }

  function activateLiveGps() {
    if (!('geolocation' in navigator)) {
      showToast('📍', 'Geolocation is not supported in this browser — using Sim mode.', 'warn');
      return;
    }
    stopLiveWatch();
    gpsMode = 'live';
    updateGpsButtons();
    const pill = document.getElementById('gps-status-pill');
    if (pill) pill.textContent = 'Locating GPS…';

    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const accYds = Math.round((pos.coords.accuracy || 0) * 1.0936);
        const activeCourse = getActiveCourse();
        const ch = (activeCourse && activeCourse.clubhouse) || GPS_DATA.clubhouse;
        const courseDist = distYards(lat, lng, ch[0], ch[1]);
        const label = courseDist > 4000
          ? `Live GPS (±${accYds} yd · ${(courseDist / 1760).toFixed(1)} mi away)`
          : `Live GPS · ±${accYds} yd`;
        setPlayerPosition(lat, lng, pos.coords.accuracy, label, false);
      },
      (err) => {
        const msg = err.code === 1
          ? 'Location permission denied — switched back to Sim mode.'
          : 'Could not lock GPS signal — switched back to Sim mode.';
        showToast('📍', msg, 'warn');
        activateSimPosition('tee');
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 15000 }
    );
  }

  function isValidRing(pts, minLen) {
    return Array.isArray(pts) && pts.length >= minLen && Array.isArray(pts[0]) && typeof pts[0][0] === 'number';
  }

  function buildScorecardVectorLayer() {
    const layout = window.DUFFS_COURSE_LAYOUT;
    const grp = window.L.layerGroup();
    if (!layout) return grp;

    (layout.woods || []).forEach((pts) => {
      if (!isValidRing(pts, 3)) return;
      window.L.polygon(pts, {
        color: '#11291b',
        weight: 1.5,
        fillColor: '#193b27',
        fillOpacity: 0.9,
        interactive: false
      }).addTo(grp);
    });

    (layout.water || []).forEach((pts) => {
      if (!isValidRing(pts, 3)) return;
      window.L.polygon(pts, {
        color: '#7cc7f2',
        weight: 2,
        fillColor: '#2a7db5',
        fillOpacity: 0.94,
        interactive: false
      }).addTo(grp);
    });

    (layout.streams || []).forEach((pts) => {
      if (!isValidRing(pts, 2)) return;
      window.L.polyline(pts, {
        color: '#469fd4',
        weight: 2.5,
        opacity: 0.85,
        interactive: false
      }).addTo(grp);
    });

    (layout.paths || []).forEach((pts) => {
      if (!isValidRing(pts, 2)) return;
      window.L.polyline(pts, {
        color: '#d9ceb7',
        weight: 2,
        opacity: 0.65,
        interactive: false
      }).addTo(grp);
    });

    (layout.fairways || []).forEach((pts) => {
      if (!isValidRing(pts, 3)) return;
      window.L.polygon(pts, {
        color: '#88cf78',
        weight: 1.4,
        fillColor: '#5da952',
        fillOpacity: 0.96,
        interactive: false
      }).addTo(grp);
    });

    (layout.tees || []).forEach((pts) => {
      if (!isValidRing(pts, 3)) return;
      window.L.polygon(pts, {
        color: '#a9df9e',
        weight: 1.2,
        fillColor: '#4a9444',
        fillOpacity: 0.96,
        interactive: false
      }).addTo(grp);
    });

    (layout.bunkers || []).forEach((pts) => {
      if (!isValidRing(pts, 3)) return;
      window.L.polygon(pts, {
        color: '#c7b382',
        weight: 1.6,
        fillColor: '#f3e6c5',
        fillOpacity: 0.98,
        interactive: false
      }).addTo(grp);
    });

    (layout.greens || []).forEach((pts) => {
      if (!isValidRing(pts, 3)) return;
      window.L.polygon(pts, {
        color: '#d7f3ca',
        weight: 1.4,
        fillColor: '#7ed168',
        fillOpacity: 0.94,
        interactive: false
      }).addTo(grp);
    });

    return grp;
  }

  function holeNeedsFallbackFairway(hole) {
    if (!hole || hole.par <= 3 || !hole.fairway) return false;
    const layout = window.DUFFS_COURSE_LAYOUT;
    if (!layout || !layout.fairways) return true;
    const fLat = hole.fairway[0];
    const fLng = hole.fairway[1];
    let bestYds = Infinity;
    for (let i = 0; i < layout.fairways.length; i++) {
      const poly = layout.fairways[i];
      for (let j = 0; j < poly.length; j++) {
        const d = distYards(fLat, fLng, poly[j][0], poly[j][1]);
        if (d < bestYds) bestYds = d;
        if (bestYds < 40) return false;
      }
    }
    return bestYds >= 40;
  }

  function buildFallbackFairwayPolygon(hole) {
    const pts = (hole.route && hole.route.length >= 2) ? hole.route : [hole.tee, hole.center];
    const avgLatRad = hole.center[0] * (Math.PI / 180);
    const mPerLat = 111132;
    const mPerLng = 111320 * Math.cos(avgLatRad);
    const toXY = (ll) => ({ x: (ll[1] - hole.tee[1]) * mPerLng, y: (ll[0] - hole.tee[0]) * mPerLat });
    const toLL = (x, y) => [hole.tee[0] + y / mPerLat, hole.tee[1] + x / mPerLng];

    // Subsample route into evenly spaced points, trimming 40m off tee & 16m off green
    const xy = pts.map(toXY);
    const cum = [0];
    for (let i = 1; i < xy.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(xy[i].x - xy[i - 1].x, xy[i].y - xy[i - 1].y));
    }
    const total = cum[cum.length - 1];
    if (total < 90) return null;

    const sampleAt = (dist) => {
      for (let i = 1; i < cum.length; i++) {
        if (dist <= cum[i]) {
          const seg = Math.max(cum[i] - cum[i - 1], 0.001);
          const t = (dist - cum[i - 1]) / seg;
          return {
            x: xy[i - 1].x + (xy[i].x - xy[i - 1].x) * t,
            y: xy[i - 1].y + (xy[i].y - xy[i - 1].y) * t
          };
        }
      }
      return xy[xy.length - 1];
    };

    const startD = Math.min(48, total * 0.16);
    const endD = Math.max(startD + 40, total - 18);
    const steps = 14;
    const spine = [];
    for (let s = 0; s <= steps; s++) {
      spine.push(sampleAt(startD + ((endD - startD) * s) / steps));
    }

    const left = [];
    const right = [];
    for (let i = 0; i < spine.length; i++) {
      const prev = spine[Math.max(0, i - 1)];
      const next = spine[Math.min(spine.length - 1, i + 1)];
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const frac = i / (spine.length - 1);
      // Taper gently at the tee & green ends (14m -> 19m -> 13m half-width)
      const halfW = 11 + 8 * Math.sin(Math.PI * Math.pow(frac, 0.85));
      left.push(toLL(spine[i].x + nx * halfW, spine[i].y + ny * halfW));
      right.unshift(toLL(spine[i].x - nx * halfW, spine[i].y - ny * halfW));
    }
    return left.concat(right);
  }

  function addYardageArcs(hole) {
    if (!hole || !hole.center || !hole.tee || hole.par <= 3) return;
    const center = hole.center;
    const avgLatRad = center[0] * (Math.PI / 180);
    const mPerLat = 111132;
    const mPerLng = 111320 * Math.cos(avgLatRad);

    // Direction from green back toward fairway/tee
    const refPt = (hole.route && hole.route.length >= 2)
      ? hole.route[hole.route.length - 2]
      : hole.tee;
    const dx = (refPt[1] - center[1]) * mPerLng;
    const dy = (refPt[0] - center[0]) * mPerLat;
    const baseAngle = Math.atan2(dy, dx);
    const holeDist = distYards(hole.tee[0], hole.tee[1], center[0], center[1]);

    const rings = [100, 150, 200].filter((y) => y < holeDist - 35);
    rings.forEach((yds) => {
      const rMeters = yds / 1.0936133;
      const arcPts = [];
      const spread = 0.62; // ~35 deg each side
      for (let i = -10; i <= 10; i++) {
        const a = baseAngle + (i / 10) * spread;
        const lat = center[0] + (Math.sin(a) * rMeters) / mPerLat;
        const lng = center[1] + (Math.cos(a) * rMeters) / mPerLng;
        arcPts.push([lat, lng]);
      }
      window.L.polyline(arcPts, {
        color: '#f2d393',
        weight: 1.5,
        opacity: mapStyle === 'scorecard' ? 0.72 : 0.6,
        dashArray: '4 5',
        interactive: false
      }).addTo(holeLayers);

      const midPt = arcPts[10];
      const lblIcon = window.L.divIcon({
        className: 'gps-arc-pill',
        iconSize: [30, 16],
        iconAnchor: [15, 8],
        html: String(yds)
      });
      window.L.marker(midPt, { icon: lblIcon, interactive: false, zIndexOffset: 150 }).addTo(holeLayers);
    });
  }

  function applyMapStyle() {
    const container = document.getElementById('golf-gps-map');
    const isScorecard = mapStyle === 'scorecard';
    if (container) container.classList.toggle('is-scorecard', isScorecard);

    document.querySelectorAll('[data-map-style]').forEach((btn) => {
      const active = btn.dataset.mapStyle === mapStyle;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (!map) return;
    if (isScorecard) {
      if (satelliteLayer && map.hasLayer(satelliteLayer)) map.removeLayer(satelliteLayer);
      if (scorecardLayer && !map.hasLayer(scorecardLayer)) scorecardLayer.addTo(map);
    } else {
      if (scorecardLayer && map.hasLayer(scorecardLayer)) map.removeLayer(scorecardLayer);
      if (satelliteLayer && !map.hasLayer(satelliteLayer)) satelliteLayer.addTo(map);
    }
  }

  function initMapIfNeeded() {
    const container = document.getElementById('golf-gps-map');
    if (!container || map || !window.L) return;

    map = window.L.map(container, {
      zoomControl: true,
      attributionControl: true,
      rotate: true,
      rotateControl: false,
      touchRotate: false,
      shiftKeyRotate: true,
      bearing: 0,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      maxZoom: 19
    });

    // High-resolution satellite imagery (Esri World Imagery)
    satelliteLayer = window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Imagery &copy; Esri &middot; Layout &copy; OpenStreetMap'
    });

    // Stylized scorecard vector course layout (works offline too!)
    scorecardLayer = buildScorecardVectorLayer();

    holeLayers = window.L.layerGroup().addTo(map);
    sightLines = window.L.layerGroup().addTo(map);

    applyMapStyle();

    map.on('click', (e) => {
      targetPos = { lat: e.latlng.lat, lng: e.latlng.lng };
      if (targetMarker) {
        targetMarker.setLatLng(e.latlng);
      } else {
        const tIcon = window.L.divIcon({
          className: 'gps-target-pin',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
          html: '<span></span>'
        });
        targetMarker = window.L.marker(e.latlng, { icon: tIcon, zIndexOffset: 450 }).addTo(map);
      }
      updateGpsHud();
    });

    drawActiveHoleOnMap();
  }

  function drawActiveHoleOnMap() {
    const hole = getActiveHole();
    if (!hole) return;

    // Clear target when changing holes
    targetPos = null;
    if (targetMarker) {
      targetMarker.remove();
      targetMarker = null;
    }

    if (gpsMode !== 'live') {
      const targetSim = gpsMode === 'sim-fairway' ? 'fairway' : 'tee';
      activateSimPosition(targetSim);
    }

    if (!map || !window.L || !holeLayers) return;
    holeLayers.clearLayers();

    // Synthesize a smooth sculpted fairway ribbon if this Par 4/5 lacks an OSM fairway polygon
    if (mapStyle === 'scorecard' && holeNeedsFallbackFairway(hole)) {
      const fbPoly = buildFallbackFairwayPolygon(hole);
      if (fbPoly) {
        window.L.polygon(fbPoly, {
          color: '#88cf78',
          weight: 1.4,
          fillColor: '#5da952',
          fillOpacity: 0.94,
          interactive: false
        }).addTo(holeLayers);
      }
    }

    // 100 / 150 / 200-yard green distance arcs
    addYardageArcs(hole);

    // Hole routing centerline
    if (hole.route && hole.route.length >= 2) {
      window.L.polyline(hole.route, {
        color: '#ffffff',
        weight: 2,
        opacity: mapStyle === 'scorecard' ? 0.58 : 0.45,
        dashArray: '5 7',
        interactive: false
      }).addTo(holeLayers);
    }

    // Exact putting green polygon from OpenStreetMap (highlighted for active hole)
    if (hole.green && hole.green.length >= 3) {
      window.L.polygon(hole.green, {
        color: '#f2d393',
        weight: 2.5,
        fillColor: mapStyle === 'scorecard' ? '#8de072' : '#4ade80',
        fillOpacity: mapStyle === 'scorecard' ? 0.95 : 0.28,
        interactive: false
      }).addTo(holeLayers);
    }

    // Tee marker
    const teeIcon = window.L.divIcon({
      className: 'gps-tee-badge',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
      html: 'T'
    });
    window.L.marker(hole.tee, { icon: teeIcon, interactive: false }).addTo(holeLayers);

    // Front & Back edge dots
    const edgeIcon = (lbl) => window.L.divIcon({
      className: 'gps-edge-dot',
      iconSize: [16, 16],
      iconAnchor: [8, 8],
      html: lbl
    });
    window.L.marker(hole.front, { icon: edgeIcon('F'), interactive: false }).addTo(holeLayers);
    window.L.marker(hole.back, { icon: edgeIcon('B'), interactive: false }).addTo(holeLayers);

    // Center green flag pin
    const flagIcon = window.L.divIcon({
      className: 'gps-flag-pin',
      iconSize: [26, 26],
      iconAnchor: [13, 22],
      html: '⛳'
    });
    window.L.marker(hole.center, { icon: flagIcon, interactive: false, zIndexOffset: 300 }).addTo(holeLayers);

    // Auto-orient hole: Tee at bottom, Green at top (or North Up when toggled)
    const heading = computeHoleHeadingDeg(hole);
    const bearingDeg = teeUpMode ? (360 - heading) % 360 : 0;
    fitRotatedHoleView(hole, bearingDeg);

    updateGpsHud();
  }

  // ---------- Render Shared Course & Hole Bar ----------
  function renderCourseBar() {
    const course = getActiveCourse();
    const hole = getActiveHole();
    if (!course || !hole) return;

    document.querySelectorAll('[data-course]').forEach((btn) => {
      const active = btn.dataset.course === state.course;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const titleEl = document.getElementById('hole-title');
    const metaEl = document.getElementById('hole-meta');
    if (titleEl) titleEl.textContent = `Hole ${hole.number}`;
    if (metaEl) metaEl.textContent = `Par ${hole.par} · ${hole.yards} yd · Hcp ${hole.hcp}`;

    const strip = document.getElementById('hole-strip');
    if (strip) {
      strip.innerHTML = course.holes.map((h) => {
        const active = h.number === state.hole;
        const anyScored = state.players.some((p) => {
          const e = getPlayerHole(state.course, p, h.number);
          return e && typeof e.strokes === 'number';
        });
        return `
          <button type="button" class="hole-pill${active ? ' is-active' : ''}${anyScored ? ' is-scored' : ''}" data-hole-num="${h.number}" aria-pressed="${active}">
            <strong>${h.number}</strong>
            <small>P${h.par}</small>
          </button>
        `;
      }).join('');
    }

    // Update GPS side quick card
    const quickHeading = document.getElementById('gps-quick-heading');
    if (quickHeading) quickHeading.textContent = `${course.short} · Hole ${hole.number} (Par ${hole.par})`;

    const bgLink = document.getElementById('gps-bluegolf-link');
    if (bgLink) {
      bgLink.href = course.bluegolf;
      bgLink.textContent = course.id === 'redwing' ? 'RWGC Scorecard ↗' : 'BlueGolf Map ↗';
    }

    const quickSummary = document.getElementById('gps-quick-summary');
    if (quickSummary) {
      quickSummary.innerHTML = state.players.map((p) => {
        const entry = getPlayerHole(state.course, p, hole.number);
        const val = entry && typeof entry.strokes === 'number'
          ? `<span class="sc-val ${scoreColorClass(entry.strokes, hole.par)}">${entry.strokes}</span>`
          : '<span class="gps-unscored">—</span>';
        const extras = entry && (entry.putts || entry.lost)
          ? `<small>${entry.putts || 0}p${entry.lost ? ` · ${entry.lost} lost` : ''}</small>`
          : '';
        return `<div class="gps-quick-row"><span>${escapeHtml(p)}</span><div class="gps-quick-val">${extras}${val}</div></div>`;
      }).join('');
    }

    const pinNotice = document.getElementById('gps-pin-notice');
    if (pinNotice) {
      const greenDepth = distYards(hole.front[0], hole.front[1], hole.back[0], hole.back[1]);
      const srcNote = course.id === 'redwing' ? 'RWGC layout' : 'OSM green geometry';
      pinNotice.textContent = `Green depth: ~${greenDepth} yd · White tees: ${hole.yards} yd (${srcNote})`;
    }
  }

  // ---------- Scorecard Entry & 18-Hole Table ----------
  // Working draft for current hole before Save & Advance
  let holeDraft = {};

  function loadHoleDraft() {
    const hole = getActiveHole();
    holeDraft = {};
    state.players.forEach((p) => {
      const existing = getPlayerHole(state.course, p, hole.number);
      holeDraft[p] = existing
        ? { strokes: existing.strokes, putts: existing.putts || 0, lost: existing.lost || 0, saved: true, dirty: false }
        : { strokes: null, putts: 2, lost: 0, saved: false, dirty: false };
    });
  }

  function renderScorecardEntry() {
    const course = getActiveCourse();
    const hole = getActiveHole();
    const heading = document.getElementById('score-hole-heading');
    if (heading) heading.textContent = `${course.short} · Hole ${hole.number} · Par ${hole.par} (${hole.yards} yd)`;

    const grid = document.getElementById('hole-entry-cards');
    if (!grid) return;

    grid.innerHTML = state.players.map((player, idx) => {
      const d = holeDraft[player] || { strokes: null, putts: 2, lost: 0 };
      const strokes = d.strokes;
      const cls = scoreColorClass(strokes, hole.par);
      const tag = scoreTagText(strokes, hole.par);

      const quickVals = [
        { label: 'Birdie', val: Math.max(1, hole.par - 1) },
        { label: 'Par', val: hole.par },
        { label: 'Bogey', val: hole.par + 1 },
        { label: 'Double', val: hole.par + 2 },
        { label: '+3', val: hole.par + 3 }
      ];

      return `
        <div class="hole-player-card" data-player-idx="${idx}">
          <div class="hole-player-top">
            <strong>${escapeHtml(player)}</strong>
            <span class="hole-score-tag ${cls}">${escapeHtml(tag)}</span>
          </div>

          <div class="hole-quick-chips">
            ${quickVals.map((q) => `
              <button type="button" class="hole-qchip${strokes === q.val ? ' is-active' : ''}" data-pidx="${idx}" data-quick-strokes="${q.val}">
                <span>${q.label}</span>
                <small>${q.val}</small>
              </button>
            `).join('')}
          </div>

          <div class="hole-steppers">
            <div class="stepper-box">
              <span class="stepper-lbl">Strokes</span>
              <div class="stepper-ctrl">
                <button type="button" class="step-btn" data-pidx="${idx}" data-field="strokes" data-delta="-1" aria-label="Decrease strokes">&minus;</button>
                <span class="step-val ${cls}">${strokes !== null ? strokes : '—'}</span>
                <button type="button" class="step-btn" data-pidx="${idx}" data-field="strokes" data-delta="1" aria-label="Increase strokes">+</button>
              </div>
            </div>

            <div class="stepper-box">
              <span class="stepper-lbl">Putts</span>
              <div class="stepper-ctrl">
                <button type="button" class="step-btn" data-pidx="${idx}" data-field="putts" data-delta="-1" aria-label="Decrease putts">&minus;</button>
                <span class="step-val">${d.putts}</span>
                <button type="button" class="step-btn" data-pidx="${idx}" data-field="putts" data-delta="1" aria-label="Increase putts">+</button>
              </div>
            </div>

            <div class="stepper-box">
              <span class="stepper-lbl">Lost Balls</span>
              <div class="stepper-ctrl">
                <button type="button" class="step-btn" data-pidx="${idx}" data-field="lost" data-delta="-1" aria-label="Decrease lost balls">&minus;</button>
                <span class="step-val${d.lost > 0 ? ' is-lost' : ''}">${d.lost}</span>
                <button type="button" class="step-btn" data-pidx="${idx}" data-field="lost" data-delta="1" aria-label="Increase lost balls">+</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderScoreSheetTable() {
    const course = getActiveCourse();
    const title = document.getElementById('sheet-course-title');
    if (title) title.textContent = `${course.name} · 18-Hole Card`;

    const wrap = document.getElementById('live-scorecard-table');
    if (!wrap) return;

    const holes = course.holes;
    const front = holes.slice(0, 9);
    const back = holes.slice(9, 18);
    const frontPar = front.reduce((s, h) => s + h.par, 0);
    const backPar = back.reduce((s, h) => s + h.par, 0);

    const headerCells = (arr) => arr.map((h) => `
      <th><button type="button" class="sheet-hole-btn${h.number === state.hole ? ' is-active' : ''}" data-jump-hole="${h.number}">${h.number}</button></th>
    `).join('');

    const parCells = (arr) => arr.map((h) => `<td>${h.par}</td>`).join('');

    const playerRows = state.players.map((p) => {
      let fSum = 0, bSum = 0, fCount = 0, bCount = 0, putts = 0, lost = 0;
      const cellHtml = (arr, isFront) => arr.map((h) => {
        const e = getPlayerHole(state.course, p, h.number);
        if (!e || typeof e.strokes !== 'number') return '<td class="sc-empty">&mdash;</td>';
        if (isFront) { fSum += e.strokes; fCount++; } else { bSum += e.strokes; bCount++; }
        putts += e.putts || 0;
        lost += e.lost || 0;
        return `<td><span class="sc-val ${scoreColorClass(e.strokes, h.par)}">${e.strokes}</span></td>`;
      }).join('');

      const fHtml = cellHtml(front, true);
      const bHtml = cellHtml(back, false);
      const tot = fCount + bCount > 0 ? fSum + bSum : '—';
      return `
        <tr>
          <th class="sheet-player-col">${escapeHtml(p)}</th>
          ${fHtml}
          <td class="sc-sum-val">${fCount ? fSum : '—'}</td>
          ${bHtml}
          <td class="sc-sum-val">${bCount ? bSum : '—'}</td>
          <td class="sc-sum-val">${tot}</td>
          <td>${putts || '—'}</td>
          <td>${lost || '—'}</td>
        </tr>
      `;
    }).join('');

    wrap.innerHTML = `
      <table class="sc-table live-sheet-table">
        <thead>
          <tr>
            <th class="sheet-player-col">Hole</th>
            ${headerCells(front)}
            <th class="sc-sum">Out</th>
            ${headerCells(back)}
            <th class="sc-sum">In</th>
            <th class="sc-sum">Tot</th>
            <th>Putts</th>
            <th>Lost</th>
          </tr>
          <tr class="sc-par-row">
            <th class="sheet-player-col">Par</th>
            ${parCells(front)}
            <td class="sc-sum">${frontPar}</td>
            ${parCells(back)}
            <td class="sc-sum">${backPar}</td>
            <td class="sc-sum">${frontPar + backPar}</td>
            <td>&mdash;</td>
            <td>&mdash;</td>
          </tr>
        </thead>
        <tbody>${playerRows}</tbody>
      </table>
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
    `;
  }

  function saveCurrentHole(advance) {
    if (!ensureWriteAllowed()) return;
    const course = getActiveCourse();
    const hole = getActiveHole();
    let anyChanged = false;

    state.players.forEach((p) => {
      const d = holeDraft[p];
      if (!d || typeof d.strokes !== 'number') return;
      const prev = getPlayerHole(state.course, p, hole.number);
      const isNewOrChanged = !prev || prev.strokes !== d.strokes || prev.lost !== d.lost || prev.putts !== d.putts;
      const entry = { strokes: d.strokes, putts: d.putts || 0, lost: d.lost || 0 };
      setPlayerHole(state.course, p, hole.number, entry);
      d.saved = true;
      d.dirty = false;
      if (isNewOrChanged) {
        anyChanged = true;
        if (SYNC && SYNC.isLive()) {
          SYNC.writeScore(course.id, p, hole.number, entry);
        }
        evaluateHoleHighlights(course.id, course.short, hole.number, hole.par, p, entry);
      }
    });

    if (!anyChanged) {
      // Auto-fill Par for unscored players only if user hit Save without tapping? Better: notify softly
      const anyEntered = state.players.some((p) => holeDraft[p] && typeof holeDraft[p].strokes === 'number');
      if (!anyEntered) {
        showToast('📝', `Tap a score (like Par or +) before saving Hole ${hole.number}.`, 'info');
        return;
      }
    }

    saveState();

    if (advance) {
      if (state.hole < 18) {
        state.hole++;
      } else if (state.course === 'redwing') {
        showToast('⛳', 'Red Wing Exhibition Round complete! Check the Exhibition Leaderboard.', 'good');
      } else if (state.course === 'lowlands') {
        state.course = 'highlands';
        state.hole = 1;
        showToast('⛳', 'Lowlands complete! Switched to Round 2 · The Highlands.', 'good');
      } else {
        showToast('🏆', 'All 36 Main Event holes scored! Check the Live Leaderboard.', 'good');
      }
      saveState();
      loadHoleDraft();
      drawActiveHoleOnMap();
    }

    renderAll();
  }

  // ---------- Group Editor & 2027 Roster Quick-Pick ----------
  function renderGroupRosterChips() {
    const box = document.getElementById('group-roster-chips');
    if (!box) return;
    if (!roster2027.length) {
      box.innerHTML = '';
      return;
    }
    const currentSet = new Set(state.players.map((n) => n.trim().toLowerCase()));
    const isExhib = state.course === 'redwing';
    const sorted = [...roster2027].sort((a, b) => {
      if (isExhib && a.exhibition !== b.exhibition) return a.exhibition ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    box.innerHTML = sorted.map((p) => {
      const sel = currentSet.has(p.name.toLowerCase());
      const badge = isExhib && p.exhibition ? '<small>Exhib</small>' : '';
      return `<button type="button" class="roster-chip${sel ? ' is-selected' : ''}${isExhib && p.exhibition ? ' is-exhib' : ''}" data-group-pick="${escapeHtml(p.name)}"><span>${escapeHtml(p.name)}</span>${badge}</button>`;
    }).join('');
  }

  function renderGroupEditor() {
    renderGroupRosterChips();
    const wrap = document.getElementById('group-player-inputs');
    if (!wrap) return;
    wrap.innerHTML = state.players.map((name, idx) => `
      <div class="group-input-row">
        <input type="text" class="group-name-input" value="${escapeHtml(name)}" placeholder="Player ${idx + 1} name" data-group-idx="${idx}">
        ${state.players.length > 1 ? `<button type="button" class="group-rm-btn" data-rm-player="${idx}" aria-label="Remove player">&times;</button>` : ''}
      </div>
    `).join('');
  }

  // ---------- Live Leaderboard & Bluffs Wire ----------
  function computeLeaderboard() {
    const isExhib = state.boardScope === 'exhibition';
    const scopeCourses = isExhib ? ['redwing'] : ['lowlands', 'highlands'];
    const allNames = new Set(state.players);
    scopeCourses.forEach((cid) => {
      Object.keys(state.scores[cid] || {}).forEach((n) => allNames.add(n));
    });

    const rows = Array.from(allNames).map((name) => {
      const calcRound = (cid) => {
        const holes = (COURSES[cid] && COURSES[cid].holes) || [];
        let gross = 0, parPlayed = 0, played = 0, putts = 0, lost = 0;
        const cards = [];
        holes.forEach((h) => {
          const e = getPlayerHole(cid, name, h.number);
          if (e && typeof e.strokes === 'number') {
            gross += e.strokes;
            parPlayed += h.par;
            played++;
            putts += e.putts || 0;
            lost += e.lost || 0;
            cards.push(e.strokes);
          } else {
            cards.push(null);
          }
        });
        return { gross, parPlayed, played, putts, lost, cards };
      };

      if (isExhib) {
        const ex = calcRound('redwing');
        return {
          name,
          r1: ex,
          r2: { gross: 0, parPlayed: 0, played: 0, putts: 0, lost: 0, cards: [] },
          totalPlayed: ex.played,
          gross: ex.gross,
          toPar: ex.gross - ex.parPlayed,
          putts: ex.putts,
          lost: ex.lost
        };
      }

      const r1 = calcRound('lowlands');
      const r2 = calcRound('highlands');
      const totalPlayed = r1.played + r2.played;
      const gross = r1.gross + r2.gross;
      const toPar = gross - (r1.parPlayed + r2.parPlayed);
      const putts = r1.putts + r2.putts;
      const lost = r1.lost + r2.lost;
      return { name, r1, r2, totalPlayed, gross, toPar, putts, lost };
    });

    rows.sort((a, b) => {
      if (a.totalPlayed === 0 && b.totalPlayed === 0) return a.name.localeCompare(b.name);
      if (a.totalPlayed === 0) return 1;
      if (b.totalPlayed === 0) return -1;
      return state.liveSort === 'lord' ? b.gross - a.gross : a.gross - b.gross;
    });

    return rows;
  }

  function renderLeaderboard() {
    const isExhib = state.boardScope === 'exhibition';
    const rows = computeLeaderboard();
    const scored = rows.filter((r) => r.totalPlayed > 0);
    const totalLost = rows.reduce((s, r) => s + r.lost, 0);

    const kpiLordLabel = document.getElementById('kpi-lord-label');
    const kpiLord = document.getElementById('kpi-lord');
    const kpiLordSub = document.getElementById('kpi-lord-sub');
    const kpiLowLabel = document.getElementById('kpi-low-label');
    const kpiLow = document.getElementById('kpi-low');
    const kpiLowSub = document.getElementById('kpi-low-sub');
    const kpiLost = document.getElementById('kpi-lost');
    const sortToggle = document.getElementById('live-sort-toggle');
    const exhibNote = document.getElementById('board-exhib-note');

    if (kpiLordLabel) kpiLordLabel.textContent = isExhib ? 'Exhibition Leader' : 'Lord of the Duffs';
    if (kpiLowLabel) kpiLowLabel.textContent = isExhib ? 'High Gross' : 'Low Gross';
    if (exhibNote) exhibNote.hidden = !isExhib;

    if (sortToggle) {
      const btns = isExhib
        ? [
            { val: 'low', label: 'Low Gross (Low → High)' },
            { val: 'lord', label: 'Highest Gross (High → Low)' }
          ]
        : [
            { val: 'lord', label: 'Lord of the Duffs (High → Low)' },
            { val: 'low', label: 'Low Gross (Low → High)' }
          ];
      sortToggle.innerHTML = btns.map((b) => {
        const active = state.liveSort === b.val;
        return `<button type="button" class="sort-btn${active ? ' is-active' : ''}" data-live-sort="${b.val}" aria-pressed="${active}">${b.label}</button>`;
      }).join('');
    }

    if (scored.length) {
      const byHigh = [...scored].sort((a, b) => b.gross - a.gross);
      const byLow = [...scored].sort((a, b) => a.gross - b.gross);
      const primary = isExhib ? byLow[0] : byHigh[0];
      const secondary = isExhib ? byHigh[0] : byLow[0];
      if (kpiLord) kpiLord.textContent = String(primary.gross);
      if (kpiLordSub) kpiLordSub.textContent = isExhib
        ? `${primary.name} (${fmtToPar(primary.toPar)} · Thru ${primary.totalPlayed})`
        : `${primary.name} (Thru ${primary.totalPlayed})`;
      if (kpiLow) kpiLow.textContent = String(secondary.gross);
      if (kpiLowSub) kpiLowSub.textContent = `${secondary.name} (${fmtToPar(secondary.toPar)})`;
    } else {
      if (kpiLord) kpiLord.textContent = '—';
      if (kpiLordSub) kpiLordSub.textContent = isExhib ? 'Lowest score leads' : 'Highest score leads';
      if (kpiLow) kpiLow.textContent = '—';
      if (kpiLowSub) kpiLowSub.textContent = 'No scores posted yet';
    }
    if (kpiLost) kpiLost.textContent = String(totalLost);

    document.querySelectorAll('[data-board-scope]').forEach((btn) => {
      const active = btn.dataset.boardScope === (state.boardScope || 'main');
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const wrap = document.getElementById('live-leaderboard-wrap');
    if (!wrap) return;

    const maxHoles = isExhib ? 18 : 36;
    const trs = rows.map((r, idx) => {
      const isLeader = idx === 0 && r.totalPlayed > 0 && (isExhib ? state.liveSort === 'low' : state.liveSort === 'lord');
      const r1Text = r.r1.played ? `${r.r1.gross}` : '—';
      const r2Text = r.r2.played ? `${r.r2.gross}` : '—';
      const totText = r.totalPlayed ? `${r.gross}` : '—';
      const toParText = r.totalPlayed ? fmtToPar(r.toPar) : '—';
      const thruText = r.totalPlayed === maxHoles ? 'F' : (r.totalPlayed ? String(r.totalPlayed) : '—');
      const roundCols = isExhib
        ? ''
        : `<td class="lb-num lb-hide-sm">${r1Text}</td><td class="lb-num lb-hide-sm">${r2Text}</td>`;
      const leaderTag = isExhib ? 'Leader' : 'Lord Pace';
      return `
        <tr class="lb-row${isLeader ? ' is-lord' : ''}">
          <td class="lb-pos">${r.totalPlayed ? idx + 1 : '—'}</td>
          <td class="lb-player">
            <span class="lb-name">${escapeHtml(r.name)}</span>
            ${isLeader ? `<span class="lord-pill">${leaderTag}</span>` : ''}
          </td>
          <td class="lb-num">${thruText}</td>
          ${roundCols}
          <td class="lb-num lb-total">${totText}</td>
          <td class="lb-num">${toParText}</td>
          <td class="lb-num lb-hide-md">${r.putts || '—'}</td>
          <td class="lb-num">${r.lost ? `<span class="lost-pill">${r.lost}</span>` : '0'}</td>
        </tr>
      `;
    }).join('');

    const roundHeaders = isExhib
      ? ''
      : '<th class="lb-num lb-hide-sm">R1</th><th class="lb-num lb-hide-sm">R2</th>';

    wrap.innerHTML = `
      <table class="lb-table">
        <thead>
          <tr>
            <th class="lb-pos">#</th>
            <th>Player</th>
            <th class="lb-num">Thru</th>
            ${roundHeaders}
            <th class="lb-num">Tot</th>
            <th class="lb-num">Par</th>
            <th class="lb-num lb-hide-md">Putts</th>
            <th class="lb-num">Lost</th>
          </tr>
        </thead>
        <tbody>${trs}</tbody>
      </table>
    `;
  }

  function renderWire() {
    const soundBtn = document.getElementById('btn-wire-sound');
    if (soundBtn) {
      soundBtn.textContent = state.wireSound ? 'Alerts: On' : 'Alerts: Muted';
      soundBtn.classList.toggle('is-active', Boolean(state.wireSound));
      soundBtn.setAttribute('aria-pressed', String(Boolean(state.wireSound)));
    }
    const feed = document.getElementById('wire-feed');
    if (!feed) return;
    feed.innerHTML = state.wire.map((ev) => `
      <li class="wire-item is-${ev.kind || 'info'}">
        <span class="wire-icon" aria-hidden="true">${ev.icon}</span>
        <div class="wire-copy">
          <p>${escapeHtml(ev.text)}</p>
          <small>${escapeHtml(ev.time)}</small>
        </div>
      </li>
    `).join('');
  }

  // ---------- Tee Times & 2027 Roster Picker ----------
  function renderTeeTimes() {
    document.querySelectorAll('[data-tee-round]').forEach((btn) => {
      const active = btn.dataset.teeRound === state.teeRound;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const grid = document.getElementById('tee-groups-grid');
    if (!grid) return;

    const groups = state.teeTimes[state.teeRound] || [];
    grid.innerHTML = groups.map((g, gIdx) => {
      const filledPlayers = g.players.filter(Boolean);
      const filled = filledPlayers.length;
      const slotsHtml = g.players.map((p, sIdx) => {
        if (p) {
          return `
            <li class="tee-slot is-filled">
              <span>${escapeHtml(p)}</span>
              <button type="button" class="tee-drop-btn" data-tee-drop="${gIdx}:${sIdx}" aria-label="Remove ${escapeHtml(p)}">&times;</button>
            </li>
          `;
        }
        return `
          <li class="tee-slot is-open">
            <button type="button" class="tee-claim-btn" data-tee-claim="${gIdx}:${sIdx}">+ Claim Spot</button>
          </li>
        `;
      }).join('');

      const scoreGroupBtn = filled > 0
        ? `<button type="button" class="tee-score-btn" data-tee-score-group="${gIdx}">Score This Group &rarr;</button>`
        : '';

      return `
        <article class="panel tee-group-card">
          <div class="tee-group-head">
            <span class="tee-time-pill">${escapeHtml(g.time)}</span>
            <span class="tee-spots-left">${filled}/4 filled</span>
          </div>
          <ul class="tee-slot-list" role="list">${slotsHtml}</ul>
          ${scoreGroupBtn}
        </article>
      `;
    }).join('');
  }

  function openRosterPicker(gIdx, sIdx) {
    if (!ensureWriteAllowed()) return;
    const dialog = document.getElementById('roster-picker-dialog');
    const grid = document.getElementById('roster-picker-grid');
    const title = document.getElementById('roster-picker-title');
    const eyebrow = document.getElementById('roster-picker-eyebrow');
    const note = document.getElementById('roster-picker-note');
    const customInput = document.getElementById('roster-custom-input');
    const group = (state.teeTimes[state.teeRound] || [])[gIdx];
    if (!dialog || !grid || !group) return;

    pendingTeeSlot = { round: state.teeRound, gIdx, sIdx };
    const isExhib = state.teeRound === 'exhibition';
    const roundNames = { exhibition: 'Exhibition Round · Red Wing GC', lowlands: 'R1 · The Lowlands', highlands: 'R2 · The Highlands' };
    if (eyebrow) eyebrow.textContent = roundNames[state.teeRound] || '2027 Confirmed Field';
    if (title) title.textContent = `Claim ${group.time} Spot`;
    if (customInput) customInput.value = '';

    // Find names already claimed in this round
    const takenNames = new Set();
    (state.teeTimes[state.teeRound] || []).forEach((g) => {
      (g.players || []).forEach((p) => { if (p) takenNames.add(p.trim().toLowerCase()); });
    });

    if (roster2027.length) {
      if (note) {
        note.textContent = isExhib
          ? 'Tap a confirmed 2027 player (Exhibition signups listed first) or type a guest name:'
          : 'Tap a confirmed 2027 player below or type a guest name:';
      }
      const sorted = [...roster2027].sort((a, b) => {
        if (isExhib && a.exhibition !== b.exhibition) return a.exhibition ? -1 : 1;
        const aTaken = takenNames.has(a.name.toLowerCase());
        const bTaken = takenNames.has(b.name.toLowerCase());
        if (aTaken !== bTaken) return aTaken ? 1 : -1;
        return a.name.localeCompare(b.name);
      });
      grid.innerHTML = sorted.map((p) => {
        const isTaken = takenNames.has(p.name.toLowerCase());
        const tag = isTaken ? '<small>In group</small>' : (isExhib && p.exhibition ? '<small>Exhib</small>' : '');
        return `<button type="button" class="roster-chip${isTaken ? ' is-taken' : ''}${isExhib && p.exhibition ? ' is-exhib' : ''}" data-pick-tee-name="${escapeHtml(p.name)}"><span>${escapeHtml(p.name)}</span>${tag}</button>`;
      }).join('');
    } else {
      if (note) note.textContent = 'Enter a player name below to claim this tee-time spot:';
      grid.innerHTML = '';
    }

    if (typeof dialog.showModal === 'function') dialog.showModal();
  }

  function commitTeeSlotClaim(rawName) {
    const name = String(rawName || '').trim();
    if (!name || !pendingTeeSlot) return;
    const { round, gIdx, sIdx } = pendingTeeSlot;
    const group = state.teeTimes[round] && state.teeTimes[round][gIdx];
    if (!group) return;

    group.players[sIdx] = name;
    saveState();
    renderTeeTimes();
    if (SYNC && SYNC.isLive()) {
      SYNC.writeTeeSlot(round, gIdx, sIdx, name, state.teeTimes);
    }
    showToast('🕒', `${name} joined the ${group.time} group!`, 'good');
    pendingTeeSlot = null;
    document.getElementById('roster-picker-dialog')?.close();
  }

  // ---------- Live Sync Settings & Optional PIN Gate ----------
  function updateSyncStatusUi(info) {
    lastSyncStatus = info || lastSyncStatus;
    const pill = document.getElementById('btn-sync-status');
    const txt = document.getElementById('sync-status-text');
    const resetBtn = document.getElementById('btn-reset-demo');
    if (pill) {
      pill.classList.remove('is-local', 'is-connected', 'is-offline');
      pill.classList.add(`is-${lastSyncStatus.state || 'local'}`);
    }
    if (txt) txt.textContent = lastSyncStatus.label || 'Local Preview';
    if (resetBtn) resetBtn.textContent = lastSyncStatus.isLive ? 'Reset Event' : 'Reset Demo';

    const modalState = document.getElementById('sync-modal-state');
    const modalDesc = document.getElementById('sync-modal-desc');
    if (modalState && modalDesc) {
      if (lastSyncStatus.isLive && lastSyncStatus.isConnected) {
        modalState.textContent = `Live Sync Connected · Room "${lastSyncStatus.eventId}"`;
        modalDesc.textContent = 'Scores, Bluffs Wire alerts, and Tee-Time signups are syncing in real time across all connected phones.';
      } else if (lastSyncStatus.isLive) {
        modalState.textContent = lastSyncStatus.pending > 0
          ? `Offline Mode · ${lastSyncStatus.pending} update(s) queued`
          : 'Connecting to Firebase…';
        modalDesc.textContent = 'Changes stay safely queued on your phone and will sync automatically as soon as cell service returns.';
      } else {
        modalState.textContent = 'Local Preview Mode';
        modalDesc.innerHTML = 'Scores are saved on this device only. Connect a free Firebase Realtime Database below (or in <code>site/data/firebase-config.js</code>) to sync scores, tee times, and Bluffs Wire alerts across all phones.';
      }
    }
  }

  function openSyncDialog(focusPin = false) {
    const dialog = document.getElementById('sync-dialog');
    if (!dialog) return;
    const cfg = SYNC ? SYNC.getConfig() : { eventId: 'duffs2027-test', editPin: '', firebase: {} };
    const fb = cfg.firebase || {};
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
    setVal('sync-db-url', fb.databaseURL);
    setVal('sync-api-key', fb.apiKey);
    setVal('sync-project-id', fb.projectId);
    setVal('sync-event-id', cfg.eventId || 'duffs2027-test');
    setVal('sync-edit-pin', cfg.editPin || '');
    setVal('sync-paste-json', '');
    setVal('sync-pin-unlock-input', '');

    const pinBox = document.getElementById('sync-pin-box');
    const needsPin = Boolean(SYNC && !SYNC.isWriteUnlocked());
    if (pinBox) pinBox.hidden = !needsPin;

    updateSyncStatusUi(lastSyncStatus);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    if (focusPin && needsPin) {
      document.getElementById('sync-pin-unlock-input')?.focus();
    }
  }

  function ensureWriteAllowed() {
    if (!SYNC || SYNC.isWriteUnlocked()) return true;
    showToast('🔒', 'Enter the 4-digit Scorekeeper PIN to save scores or edit tee times.', 'warn');
    openSyncDialog(true);
    return false;
  }

  function parseFirebasePaste(raw) {
    if (!raw || !raw.trim()) return null;
    const out = {};
    const keys = ['apiKey', 'authDomain', 'databaseURL', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
    keys.forEach((k) => {
      const re = new RegExp(`["']?${k}["']?\\s*:\\s*["']([^"']+)["']`);
      const m = raw.match(re);
      if (m && m[1]) out[k] = m[1].trim();
    });
    return Object.keys(out).length ? out : null;
  }

  function initLiveSync() {
    if (!SYNC) return;

    SYNC.on('status', (info) => {
      updateSyncStatusUi(info);
      if (info.isLive && info.isConnected && !didSeedTees) {
        didSeedTees = true;
        SYNC.seedTeeTimesIfEmpty(state.teeTimes);
      }
    });

    SYNC.on('scores', (remoteScores) => {
      state.scores = remoteScores;
      const hole = getActiveHole();
      state.players.forEach((p) => {
        const d = holeDraft[p];
        if (!d || !d.dirty) {
          const existing = getPlayerHole(state.course, p, hole.number);
          holeDraft[p] = existing
            ? { strokes: existing.strokes, putts: existing.putts || 0, lost: existing.lost || 0, saved: true, dirty: false }
            : { strokes: null, putts: 2, lost: 0, saved: false, dirty: false };
        }
      });
      saveState();
      renderCourseBar();
      renderScorecardEntry();
      renderScoreSheetTable();
      renderLeaderboard();
    });

    SYNC.on('wire', (payload) => {
      if (!payload) return;
      if (payload.mode === 'snapshot') {
        if (payload.items && payload.items.length) {
          state.wire = payload.items;
          saveState();
          renderWire();
        }
      } else if (payload.mode === 'new' && payload.item) {
        if (!state.wire.some((w) => w.id === payload.item.id)) {
          state.wire.unshift(payload.item);
          if (state.wire.length > 40) state.wire.length = 40;
          saveState();
          renderWire();
        }
        if (payload.item.clientId !== SYNC.CLIENT_ID) {
          showToast(payload.item.icon || '⛳', payload.item.text || '', payload.item.kind || 'info');
          playAlertChime(payload.item.kind || 'info');
        }
      }
    });

    SYNC.on('teeTimes', (remoteTees) => {
      ['exhibition', 'lowlands', 'highlands'].forEach((roundId) => {
        if (Array.isArray(remoteTees[roundId]) && remoteTees[roundId].length) {
          state.teeTimes[roundId] = remoteTees[roundId];
        }
      });
      saveState();
      renderTeeTimes();
    });

    SYNC.start();

    // Load live confirmed 2027 roster from Google Sheets (cached offline)
    SYNC.fetch2027Roster().then((list) => {
      if (Array.isArray(list) && list.length) {
        roster2027 = list;
        renderGroupRosterChips();
      }
    });
  }

  // ---------- Tab Navigation ----------
  function selectTab(tab) {
    state.activeTab = tab;
    saveState();

    document.querySelectorAll('[data-play-tab]').forEach((btn) => {
      const active = btn.dataset.playTab === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    ['gps', 'score', 'board', 'tees'].forEach((id) => {
      const panel = document.getElementById(`ppanel-${id}`);
      if (panel) panel.hidden = id !== tab;
    });

    const courseBar = document.getElementById('play-course-bar');
    if (courseBar) courseBar.hidden = !(tab === 'gps' || tab === 'score');

    if (tab === 'gps') {
      initMapIfNeeded();
      if (map) {
        setTimeout(() => {
          map.invalidateSize();
          drawActiveHoleOnMap();
        }, 50);
      }
    }
  }

  function renderAll() {
    renderCourseBar();
    renderScorecardEntry();
    renderScoreSheetTable();
    renderLeaderboard();
    renderWire();
    renderTeeTimes();
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    document.querySelectorAll('[data-play-tab]').forEach((btn) => {
      btn.addEventListener('click', () => selectTab(btn.dataset.playTab));
    });

    document.querySelectorAll('[data-course]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.course === btn.dataset.course) return;
        state.course = btn.dataset.course;
        state.hole = 1;
        saveState();
        loadHoleDraft();
        renderAll();
        drawActiveHoleOnMap();
      });
    });

    const stepHole = (delta) => {
      state.hole = ((state.hole - 1 + delta + 18) % 18) + 1;
      saveState();
      loadHoleDraft();
      renderAll();
      drawActiveHoleOnMap();
    };

    document.getElementById('hole-prev')?.addEventListener('click', () => stepHole(-1));
    document.getElementById('hole-next')?.addEventListener('click', () => stepHole(1));
    document.getElementById('btn-score-prev')?.addEventListener('click', () => stepHole(-1));

    document.getElementById('hole-strip')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-hole-num]');
      if (!btn) return;
      state.hole = Number(btn.dataset.holeNum);
      saveState();
      loadHoleDraft();
      renderAll();
      drawActiveHoleOnMap();
    });

    // GPS controls
    document.getElementById('btn-live-gps')?.addEventListener('click', activateLiveGps);
    document.getElementById('btn-sim-tee')?.addEventListener('click', () => activateSimPosition('tee'));
    document.getElementById('btn-sim-fairway')?.addEventListener('click', () => activateSimPosition('fairway'));
    document.querySelectorAll('[data-map-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (mapStyle === btn.dataset.mapStyle) return;
        mapStyle = btn.dataset.mapStyle;
        applyMapStyle();
        drawActiveHoleOnMap();
      });
    });
    document.getElementById('btn-orient-mode')?.addEventListener('click', () => {
      teeUpMode = !teeUpMode;
      const hole = getActiveHole();
      const heading = computeHoleHeadingDeg(hole);
      const bearingDeg = teeUpMode ? (360 - heading) % 360 : 0;
      fitRotatedHoleView(hole, bearingDeg);
    });
    document.getElementById('btn-clear-target')?.addEventListener('click', () => {
      targetPos = null;
      if (targetMarker) { targetMarker.remove(); targetMarker = null; }
      updateGpsHud();
    });
    document.getElementById('btn-jump-score')?.addEventListener('click', () => selectTab('score'));

    // Screen Wake Lock toggle
    document.getElementById('btn-wake-lock')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      if (!('wakeLock' in navigator)) {
        showToast('📱', 'Screen Wake Lock is not supported on this browser.', 'info');
        return;
      }
      try {
        if (wakeLock) {
          await wakeLock.release();
          wakeLock = null;
          btn.classList.remove('is-active');
          btn.setAttribute('aria-pressed', 'false');
        } else {
          wakeLock = await navigator.wakeLock.request('screen');
          btn.classList.add('is-active');
          btn.setAttribute('aria-pressed', 'true');
          wakeLock.addEventListener('release', () => {
            wakeLock = null;
            btn.classList.remove('is-active');
            btn.setAttribute('aria-pressed', 'false');
          });
        }
      } catch (_) {
        showToast('📱', 'Could not enable Keep Awake on this device.', 'info');
      }
    });

    // Scorecard entry interactions
    document.getElementById('hole-entry-cards')?.addEventListener('click', (e) => {
      const hole = getActiveHole();
      const qBtn = e.target.closest('[data-quick-strokes]');
      if (qBtn) {
        const player = state.players[Number(qBtn.dataset.pidx)];
        if (!player || !holeDraft[player]) return;
        holeDraft[player].strokes = Number(qBtn.dataset.quickStrokes);
        holeDraft[player].dirty = true;
        renderScorecardEntry();
        return;
      }

      const sBtn = e.target.closest('[data-delta]');
      if (sBtn) {
        const player = state.players[Number(sBtn.dataset.pidx)];
        const field = sBtn.dataset.field;
        const delta = Number(sBtn.dataset.delta);
        if (!player || !holeDraft[player]) return;
        if (field === 'strokes') {
          const cur = holeDraft[player].strokes === null ? hole.par : holeDraft[player].strokes;
          holeDraft[player].strokes = Math.max(1, Math.min(20, cur + delta));
        } else if (field === 'putts') {
          holeDraft[player].putts = Math.max(0, Math.min(10, (holeDraft[player].putts || 0) + delta));
        } else if (field === 'lost') {
          holeDraft[player].lost = Math.max(0, Math.min(10, (holeDraft[player].lost || 0) + delta));
        }
        holeDraft[player].dirty = true;
        renderScorecardEntry();
      }
    });

    document.getElementById('btn-save-advance')?.addEventListener('click', () => saveCurrentHole(true));

    // Sheet hole jump
    document.getElementById('live-scorecard-table')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-jump-hole]');
      if (!btn) return;
      state.hole = Number(btn.dataset.jumpHole);
      saveState();
      loadHoleDraft();
      renderAll();
      drawActiveHoleOnMap();
      document.getElementById('score-hole-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Group editor + live 2027 roster quick-pick chips
    const editorEl = document.getElementById('score-group-editor');
    document.getElementById('btn-edit-group')?.addEventListener('click', () => {
      if (!editorEl) return;
      editorEl.hidden = !editorEl.hidden;
      if (!editorEl.hidden) renderGroupEditor();
    });

    document.getElementById('group-roster-chips')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-group-pick]');
      if (!chip) return;
      const currentInputs = Array.from(document.querySelectorAll('#group-player-inputs .group-name-input'))
        .map((inp) => inp.value.trim())
        .filter(Boolean);
      if (currentInputs.length) state.players = currentInputs.slice(0, 4);

      const pickedName = chip.dataset.groupPick;
      const idx = state.players.findIndex((n) => n.trim().toLowerCase() === pickedName.toLowerCase());
      if (idx >= 0) {
        if (state.players.length > 1) {
          state.players.splice(idx, 1);
          renderGroupEditor();
        }
        return;
      }
      if (state.players.length >= 4) {
        showToast('⛳', 'Group already has 4 players — tap a player to remove them first.', 'info');
        return;
      }
      state.players.push(pickedName);
      renderGroupEditor();
    });

    document.getElementById('group-player-inputs')?.addEventListener('click', (e) => {
      const rm = e.target.closest('[data-rm-player]');
      if (!rm) return;
      const idx = Number(rm.dataset.rmPlayer);
      if (state.players.length > 1) {
        state.players.splice(idx, 1);
        renderGroupEditor();
      }
    });

    document.getElementById('btn-add-player')?.addEventListener('click', () => {
      if (state.players.length >= 4) {
        showToast('⛳', 'Maximum of 4 players per foursome.', 'info');
        return;
      }
      state.players.push(`Duff ${state.players.length + 1}`);
      renderGroupEditor();
    });

    document.getElementById('btn-save-group')?.addEventListener('click', () => {
      const inputs = Array.from(document.querySelectorAll('#group-player-inputs .group-name-input'));
      const names = inputs.map((inp) => inp.value.trim()).filter(Boolean);
      if (!names.length) return;
      state.players = names.slice(0, 4);
      saveState();
      if (editorEl) editorEl.hidden = true;
      loadHoleDraft();
      renderAll();
    });

    // Export full 54-hole JSON scorebook & Reset Demo/Event
    document.getElementById('btn-export-json')?.addEventListener('click', () => {
      const prevScope = state.boardScope;
      state.boardScope = 'main';
      const mainBoard = computeLeaderboard();
      state.boardScope = 'exhibition';
      const exhibBoard = computeLeaderboard();
      state.boardScope = prevScope;

      const cfg = SYNC ? SYNC.getConfig() : { eventId: 'local-preview' };
      const payload = {
        eventId: cfg.eventId || 'local-preview',
        exportedAt: new Date().toISOString(),
        activeGroup: state.players,
        mainEventLeaderboard: mainBoard,
        exhibitionLeaderboard: exhibBoard,
        scores: state.scores,
        teeTimes: state.teeTimes
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `duffs-2027-${(cfg.eventId || 'scorebook').replace(/[^a-z0-9_-]/gi, '')}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('📦', 'Exported complete 54-hole JSON scorebook!', 'good');
    });

    document.getElementById('btn-reset-demo')?.addEventListener('click', () => {
      if (!ensureWriteAllowed()) return;
      const isLive = Boolean(SYNC && SYNC.isLive());
      const promptMsg = isLive
        ? `Reset ALL live scores, Bluffs Wire, and Tee Times in shared room "${lastSyncStatus.eventId}" for everyone?`
        : 'Clear all local demo scores and reset the Bluffs Wire?';
      if (!window.confirm(promptMsg)) return;
      state.scores = { redwing: {}, lowlands: {}, highlands: {} };
      state.wire = [{ id: 'reset', kind: 'info', icon: '⛳', text: 'Round reset — ready for Hole 1!', time: 'Now' }];
      state.hole = 1;
      if (isLive) {
        state.teeTimes = deepClone(DEFAULT_TEE_TIMES);
        SYNC.clearQueue();
        SYNC.resetRemoteEvent(state.teeTimes).catch(() => {});
      }
      saveState();
      loadHoleDraft();
      renderAll();
      drawActiveHoleOnMap();
    });

    // Live leaderboard scope, sort, sound toggle & Test Alert
    document.querySelectorAll('[data-board-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextScope = btn.dataset.boardScope;
        if (state.boardScope === nextScope) return;
        state.boardScope = nextScope;
        // Exhibition Round defaults to traditional Low Gross; Main Event defaults to Lord of the Duffs
        state.liveSort = nextScope === 'exhibition' ? 'low' : 'lord';
        saveState();
        renderLeaderboard();
      });
    });

    document.getElementById('live-sort-toggle')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-live-sort]');
      if (!btn) return;
      state.liveSort = btn.dataset.liveSort;
      saveState();
      renderLeaderboard();
    });

    document.getElementById('btn-wire-sound')?.addEventListener('click', () => {
      state.wireSound = !state.wireSound;
      saveState();
      renderWire();
      if (state.wireSound) playAlertChime('good');
    });

    const sampleAlerts = [
      { icon: '🐦', text: 'Jeff Helget drained a Birdie (3) on Lowlands #1!', kind: 'good' },
      { icon: '💥', text: 'Nathan Guimont carded an iconic 12 on Highlands #10 — Lord of the Duffs pace!', kind: 'glory' },
      { icon: '💦', text: 'Kurt Bonham donated 3 golf balls to the bluffs on Lowlands #9!', kind: 'warn' }
    ];
    let alertCycle = 0;
    document.getElementById('btn-test-toast')?.addEventListener('click', () => {
      const a = sampleAlerts[alertCycle % sampleAlerts.length];
      alertCycle++;
      pushWireEvent(a.icon, a.text, a.kind, true);
      playAlertChime(a.kind);
    });

    // Tee Times tabs, 2027 Roster Picker & "Score This Group"
    document.querySelectorAll('[data-tee-round]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.teeRound = btn.dataset.teeRound;
        saveState();
        renderTeeTimes();
      });
    });

    document.getElementById('tee-groups-grid')?.addEventListener('click', (e) => {
      const scoreGroupBtn = e.target.closest('[data-tee-score-group]');
      if (scoreGroupBtn) {
        const gIdx = Number(scoreGroupBtn.dataset.teeScoreGroup);
        const group = (state.teeTimes[state.teeRound] || [])[gIdx];
        if (!group) return;
        const groupPlayers = group.players.filter(Boolean);
        if (!groupPlayers.length) return;
        const roundToCourse = { exhibition: 'redwing', lowlands: 'lowlands', highlands: 'highlands' };
        const targetCourse = roundToCourse[state.teeRound] || 'lowlands';
        state.players = groupPlayers.slice(0, 4);
        state.course = targetCourse;
        state.hole = 1;
        saveState();
        loadHoleDraft();
        renderAll();
        drawActiveHoleOnMap();
        selectTab('score');
        showToast('⛳', `Loaded ${group.time} foursome on ${COURSES[targetCourse].short}!`, 'good');
        return;
      }

      const claimBtn = e.target.closest('[data-tee-claim]');
      if (claimBtn) {
        const [gIdx, sIdx] = claimBtn.dataset.teeClaim.split(':').map(Number);
        openRosterPicker(gIdx, sIdx);
        return;
      }

      const dropBtn = e.target.closest('[data-tee-drop]');
      if (dropBtn) {
        if (!ensureWriteAllowed()) return;
        const [gIdx, sIdx] = dropBtn.dataset.teeDrop.split(':').map(Number);
        const removed = state.teeTimes[state.teeRound][gIdx].players[sIdx];
        state.teeTimes[state.teeRound][gIdx].players[sIdx] = '';
        saveState();
        renderTeeTimes();
        if (SYNC && SYNC.isLive()) {
          SYNC.writeTeeSlot(state.teeRound, gIdx, sIdx, '', state.teeTimes);
        }
        showToast('🕒', `Removed ${removed} from ${state.teeTimes[state.teeRound][gIdx].time}.`, 'info');
      }
    });

    // Roster Picker Dialog events
    document.getElementById('roster-picker-grid')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-pick-tee-name]');
      if (!chip) return;
      commitTeeSlotClaim(chip.dataset.pickTeeName);
    });

    document.getElementById('roster-custom-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('roster-custom-input');
      if (input && input.value.trim()) {
        commitTeeSlotClaim(input.value.trim());
      }
    });

    // Sync Status & Config Dialog events
    document.getElementById('btn-sync-status')?.addEventListener('click', () => openSyncDialog(false));

    document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.closeDialog)?.close();
      });
    });

    // Close native <dialog> on backdrop click
    ['roster-picker-dialog', 'sync-dialog'].forEach((id) => {
      const dlg = document.getElementById(id);
      dlg?.addEventListener('click', (e) => {
        if (e.target === dlg) dlg.close();
      });
    });

    document.getElementById('sync-paste-json')?.addEventListener('input', (e) => {
      const parsed = parseFirebasePaste(e.target.value);
      if (!parsed) return;
      if (parsed.databaseURL) document.getElementById('sync-db-url').value = parsed.databaseURL;
      if (parsed.apiKey) document.getElementById('sync-api-key').value = parsed.apiKey;
      if (parsed.projectId) document.getElementById('sync-project-id').value = parsed.projectId;
    });

    document.getElementById('sync-pin-unlock-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('btn-sync-pin-unlock')?.click();
      }
    });

    document.getElementById('btn-sync-pin-unlock')?.addEventListener('click', () => {
      const input = document.getElementById('sync-pin-unlock-input');
      if (!SYNC || !input) return;
      if (SYNC.verifyPin(input.value)) {
        document.getElementById('sync-pin-box').hidden = true;
        showToast('🔓', 'Scorekeeper unlocked on this device!', 'good');
        document.getElementById('sync-dialog')?.close();
      } else {
        showToast('🔒', 'Incorrect PIN — please try again.', 'warn');
        input.select();
      }
    });

    document.getElementById('sync-config-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!SYNC) return;
      const dbUrl = (document.getElementById('sync-db-url')?.value || '').trim();
      const apiKey = (document.getElementById('sync-api-key')?.value || '').trim();
      const projectId = (document.getElementById('sync-project-id')?.value || '').trim();
      const eventId = (document.getElementById('sync-event-id')?.value || 'duffs2027-test').trim();
      const editPin = (document.getElementById('sync-edit-pin')?.value || '').trim();
      if (!/^https:\/\/.+/i.test(dbUrl)) {
        showToast('⚠️', 'Please enter a valid Firebase Realtime Database URL (https://…).', 'warn');
        return;
      }
      const pasted = parseFirebasePaste(document.getElementById('sync-paste-json')?.value || '') || {};
      SYNC.saveLocalFirebaseOverride({
        eventId,
        editPin,
        firebase: {
          ...pasted,
          databaseURL: dbUrl,
          apiKey,
          projectId
        }
      });
      document.getElementById('sync-dialog')?.close();
      showToast('⚡', 'Firebase config saved — connecting live sync…', 'good');
      setTimeout(() => window.location.reload(), 450);
    });

    document.getElementById('btn-sync-disconnect')?.addEventListener('click', () => {
      if (!SYNC) return;
      SYNC.saveLocalFirebaseOverride(null);
      document.getElementById('sync-dialog')?.close();
      showToast('📱', 'Cleared browser override — returning to config file / Local mode…', 'info');
      setTimeout(() => window.location.reload(), 450);
    });
  }

  loadHoleDraft();
  bindEvents();
  const urlParams = new URLSearchParams(window.location.search);
  const hashTab = (window.location.hash || '').replace(/^#/, '').toLowerCase();
  const requestedTab = (urlParams.get('tab') || hashTab || '').toLowerCase();
  if (urlParams.get('scope') === 'exhibition') {
    state.boardScope = 'exhibition';
    state.liveSort = 'low';
  } else if (urlParams.get('scope') === 'main') {
    state.boardScope = 'main';
    state.liveSort = 'lord';
  }
  const initialTab = (requestedTab === 'leaderboard' || requestedTab === 'board')
    ? 'board'
    : (['gps', 'score', 'tees'].includes(requestedTab) ? requestedTab : (state.activeTab || 'gps'));
  renderAll();
  selectTab(initialTab);
  initLiveSync();
})();
