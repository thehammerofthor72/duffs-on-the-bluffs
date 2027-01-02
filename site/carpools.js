(() => {
  'use strict';

  const DEPARTURE_WINDOWS = [
    { value: 'sun-am', label: 'Sunday Morning (Pre-Exhibition)' },
    { value: 'sun-mid', label: 'Sunday Midday (For Exhibition Round)' },
    { value: 'sun-pm', label: 'Sunday Afternoon / Evening (Banquet & Cabin)' },
    { value: 'mon-am', label: 'Monday Early Morning (Main Event Only)' },
    { value: 'flex', label: 'Flexible / TBD' }
  ];

  const CONTACT_METHODS = [
    { value: 'text', label: 'Text (SMS)' },
    { value: 'call', label: 'Call' },
    { value: 'email', label: 'Email' }
  ];

  let carsMap = {};       // { driverKey: { driverName, origin, window, timingNote, seats, vehicle, routeNote, riders: {...}, updatedAt } }
  let contactsMap = {};   // Signed-in verified Duffs only: { memberKey: { phone, email, preferred, updatedAt } }
  let seekersMap = {};    // { memberKey: { name, origin, window, note, updatedAt } }
  let loadedOnce = false;
  let busy = false;
  let statusMsg = '';
  let statusKind = '';    // 'ok' | 'err' | ''

  // Inline UI states
  let driverFormOpen = false;
  let seekerFormOpen = false;
  let claimCarKey = null; // driverKey currently showing inline claim form
  let copiedKey = '';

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

  function getWindowLabel(val) {
    const found = DEPARTURE_WINDOWS.find((w) => w.value === val);
    return found ? found.label : (val || 'Flexible / TBD');
  }

  function getContactMethodLabel(val) {
    const found = CONTACT_METHODS.find((m) => m.value === val);
    return found ? found.label : 'Text (SMS)';
  }

  function sanitizePhoneHref(phone) {
    const digits = String(phone || '').replace(/[^\d+]/g, '');
    return digits.length >= 7 ? digits : '';
  }

  function formatPhoneDisplay(phone) {
    const raw = String(phone || '').trim();
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 10) {
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
    if (digits.length === 11 && digits[0] === '1') {
      return `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
    }
    return raw;
  }

  function getProfilePhoto(name) {
    const profiles = window.DUFFS_PROFILES;
    if (!profiles || !name) return '';
    const norm = String(name).replace(/[\u2018\u2019]/g, "'").toLowerCase().replace(/\s+/g, ' ').trim();
    const alias = {
      'robbie cayton': 'rob cayton',
      'dave reimer': 'david reimer',
      'tom cannon': 'thomas cannon',
      'thom cannon': 'thomas cannon',
      'nate guimont': 'nathan guimont',
      'jutty skyberg': 'justin skyberg'
    }[norm] || norm;
    const hit = profiles[alias];
    return hit && hit.photo ? hit.photo : '';
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'D';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function renderAvatar(name, cls) {
    const photo = getProfilePhoto(name);
    if (photo) {
      return `<img class="${cls}" src="${escapeHtml(photo)}" width="80" height="106" alt="" loading="lazy">`;
    }
    return `<span class="${cls} ${cls}-fallback" aria-hidden="true">${escapeHtml(getInitials(name))}</span>`;
  }

  function getRidersList(car) {
    if (!car || !car.riders || typeof car.riders !== 'object') return [];
    return Object.entries(car.riders)
      .filter(([, r]) => r && r.name)
      .map(([key, r]) => ({ key, ...r }))
      .sort((a, b) => (a.claimedAt || 0) - (b.claimedAt || 0));
  }

  function findUserCarKey(userKey) {
    if (!userKey) return null;
    for (const [dKey, car] of Object.entries(carsMap)) {
      if (car && car.riders && car.riders[userKey]) return dKey;
    }
    return null;
  }

  async function fetchCarpools() {
    const dbUrl = getDbUrl();
    if (!dbUrl) {
      loadedOnce = true;
      render();
      return;
    }

    const eventId = encodeURIComponent(getEventId());
    const user = getUser();
    const auth = window.DUFFS_AUTH;

    try {
      const [carsRes, seekersRes] = await Promise.all([
        fetch(`${dbUrl}/carpools/${eventId}/cars.json`, { cache: 'no-store' }),
        fetch(`${dbUrl}/carpools/${eventId}/seekers.json`, { cache: 'no-store' })
      ]);

      if (carsRes.ok) {
        const d = await carsRes.json();
        carsMap = (d && typeof d === 'object') ? d : {};
      }
      if (seekersRes.ok) {
        const d = await seekersRes.json();
        seekersMap = (d && typeof d === 'object') ? d : {};
      }

      if (user && auth && typeof auth.dbRequest === 'function') {
        try {
          const cData = await auth.dbRequest(`carpools/${eventId}/contacts`, 'GET');
          contactsMap = (cData && typeof cData === 'object') ? cData : {};
        } catch (err) {
          console.warn('Could not load signed-in carpool contacts:', err);
          contactsMap = {};
        }
      } else {
        contactsMap = {};
      }
    } catch (err) {
      console.warn('Could not load carpools:', err);
    }

    loadedOnce = true;
    render();
  }

  async function saveDriverCarpool(formEl) {
    const user = getUser();
    const auth = window.DUFFS_AUTH;
    if (!user || !auth || typeof auth.dbRequest !== 'function') return;

    const origin = (formEl.querySelector('[name="origin"]')?.value || '').trim().slice(0, 80);
    const depWindow = formEl.querySelector('[name="window"]')?.value || 'sun-mid';
    const timingNote = (formEl.querySelector('[name="timingNote"]')?.value || '').trim().slice(0, 110);
    const seats = Math.max(1, Math.min(7, Number(formEl.querySelector('[name="seats"]')?.value || 3)));
    const vehicle = (formEl.querySelector('[name="vehicle"]')?.value || '').trim().slice(0, 90);
    const routeNote = (formEl.querySelector('[name="routeNote"]')?.value || '').trim().slice(0, 160);
    const phone = (formEl.querySelector('[name="phone"]')?.value || '').trim().slice(0, 32);
    const email = (formEl.querySelector('[name="email"]')?.value || '').trim().slice(0, 96);
    const preferred = formEl.querySelector('[name="preferred"]')?.value || 'text';

    if (!origin) {
      statusKind = 'err';
      statusMsg = 'Please enter where you are driving from (city or neighborhood).';
      render();
      return;
    }

    const existing = carsMap[user.key];
    const existingRiders = (existing && existing.riders && typeof existing.riders === 'object') ? existing.riders : {};
    if (Object.keys(existingRiders).length > seats) {
      statusKind = 'err';
      statusMsg = `You already have ${Object.keys(existingRiders).length} claimed riders — pick at least ${Object.keys(existingRiders).length} seats or remove a rider first.`;
      render();
      return;
    }

    busy = true;
    statusMsg = '';
    statusKind = '';
    render();

    const eventId = encodeURIComponent(getEventId());
    const userKeyEnc = encodeURIComponent(user.key);

    const carPayload = {
      driverName: user.name,
      origin,
      window: depWindow,
      timingNote,
      seats,
      vehicle,
      routeNote,
      riders: existingRiders,
      updatedAt: Date.now()
    };

    const contactPayload = {
      phone,
      email: email || user.email || '',
      preferred,
      updatedAt: Date.now()
    };

    try {
      // If user was previously riding in someone else's car, leave it first
      const prevRidingKey = findUserCarKey(user.key);
      if (prevRidingKey && prevRidingKey !== user.key) {
        await auth.dbRequest(`carpools/${eventId}/cars/${encodeURIComponent(prevRidingKey)}/riders/${userKeyEnc}`, 'DELETE');
        if (carsMap[prevRidingKey] && carsMap[prevRidingKey].riders) {
          delete carsMap[prevRidingKey].riders[user.key];
        }
      }

      // If user was listed as "Looking for a Ride", clear that entry
      if (seekersMap[user.key]) {
        await auth.dbRequest(`carpools/${eventId}/seekers/${userKeyEnc}`, 'DELETE');
        delete seekersMap[user.key];
      }

      await Promise.all([
        auth.dbRequest(`carpools/${eventId}/cars/${userKeyEnc}`, 'PUT', carPayload),
        auth.dbRequest(`carpools/${eventId}/contacts/${userKeyEnc}`, 'PUT', contactPayload)
      ]);

      carsMap[user.key] = carPayload;
      contactsMap[user.key] = contactPayload;
      driverFormOpen = false;
      busy = false;
      statusKind = 'ok';
      statusMsg = existing ? 'Your carpool listing has been updated!' : 'You’re on the board as a volunteer driver — thanks for hauling fellow Duffs!';
      window.dispatchEvent(new CustomEvent('duffs:todo-refresh'));
    } catch (err) {
      busy = false;
      statusKind = 'err';
      statusMsg = `Could not save carpool: ${err.message || err}`;
    }
    render();
  }

  async function removeDriverCarpool(driverKey) {
    const user = getUser();
    const auth = window.DUFFS_AUTH;
    if (!user || !auth || typeof auth.dbRequest !== 'function') return;
    if (user.key !== driverKey && !isChairman()) return;

    const car = carsMap[driverKey];
    const riders = getRidersList(car);
    const label = driverKey === user.key ? 'your carpool' : `${car?.driverName || 'this'}’s carpool`;
    const msg = riders.length
      ? `Remove ${label}? (${riders.length} ${riders.length === 1 ? 'Duff has' : 'Duffs have'} claimed a seat — let them know if plans changed!)`
      : `Remove ${label} from the Carpool Board?`;
    if (!window.confirm(msg)) return;

    busy = true;
    statusMsg = '';
    render();

    const eventId = encodeURIComponent(getEventId());
    try {
      await auth.dbRequest(`carpools/${eventId}/cars/${encodeURIComponent(driverKey)}`, 'DELETE');
      delete carsMap[driverKey];
      driverFormOpen = false;
      busy = false;
      statusKind = 'ok';
      statusMsg = 'Carpool listing removed.';
      window.dispatchEvent(new CustomEvent('duffs:todo-refresh'));
    } catch (err) {
      busy = false;
      statusKind = 'err';
      statusMsg = `Could not remove carpool: ${err.message || err}`;
    }
    render();
  }

  async function confirmClaimSeat(driverKey, formEl) {
    const user = getUser();
    const auth = window.DUFFS_AUTH;
    if (!user || !auth || typeof auth.dbRequest !== 'function') return;

    const car = carsMap[driverKey];
    if (!car) return;
    if (driverKey === user.key) return;

    const riders = getRidersList(car);
    const totalSeats = Number(car.seats || 0);
    const alreadyInThisCar = Boolean(car.riders && car.riders[user.key]);
    if (!alreadyInThisCar && riders.length >= totalSeats) {
      statusKind = 'err';
      statusMsg = 'That car just filled up! Try another car or post in Looking for a Ride.';
      claimCarKey = null;
      render();
      return;
    }

    const pickupNote = (formEl.querySelector('[name="pickupNote"]')?.value || '').trim().slice(0, 120);
    const phone = (formEl.querySelector('[name="riderPhone"]')?.value || '').trim().slice(0, 32);

    busy = true;
    statusMsg = '';
    render();

    const eventId = encodeURIComponent(getEventId());
    const userKeyEnc = encodeURIComponent(user.key);

    try {
      // Leave any previous car if switching
      const prevCarKey = findUserCarKey(user.key);
      if (prevCarKey && prevCarKey !== driverKey) {
        await auth.dbRequest(`carpools/${eventId}/cars/${encodeURIComponent(prevCarKey)}/riders/${userKeyEnc}`, 'DELETE');
        if (carsMap[prevCarKey] && carsMap[prevCarKey].riders) {
          delete carsMap[prevCarKey].riders[user.key];
        }
      }

      // Clear Looking-for-a-Ride entry if present
      if (seekersMap[user.key]) {
        await auth.dbRequest(`carpools/${eventId}/seekers/${userKeyEnc}`, 'DELETE');
        delete seekersMap[user.key];
      }

      const riderPayload = {
        name: user.name,
        pickupNote,
        claimedAt: Date.now()
      };

      const writes = [
        auth.dbRequest(`carpools/${eventId}/cars/${encodeURIComponent(driverKey)}/riders/${userKeyEnc}`, 'PUT', riderPayload)
      ];

      // Save rider's private contact so the driver can reach out too
      const existingContact = contactsMap[user.key] || {};
      const nextContact = {
        phone: phone || existingContact.phone || '',
        email: existingContact.email || user.email || '',
        preferred: phone ? 'text' : (existingContact.preferred || 'email'),
        updatedAt: Date.now()
      };
      writes.push(auth.dbRequest(`carpools/${eventId}/contacts/${userKeyEnc}`, 'PUT', nextContact));

      await Promise.all(writes);

      if (!carsMap[driverKey].riders) carsMap[driverKey].riders = {};
      carsMap[driverKey].riders[user.key] = riderPayload;
      contactsMap[user.key] = nextContact;
      claimCarKey = null;
      busy = false;
      statusKind = 'ok';
      statusMsg = `Seat claimed in ${car.driverName}’s car! Use the contact buttons on the card to coordinate pickup.`;
      window.dispatchEvent(new CustomEvent('duffs:todo-refresh'));
    } catch (err) {
      busy = false;
      statusKind = 'err';
      statusMsg = `Could not claim seat: ${err.message || err}`;
    }
    render();
  }

  async function removeRiderFromCar(driverKey, riderKey) {
    const user = getUser();
    const auth = window.DUFFS_AUTH;
    if (!user || !auth || typeof auth.dbRequest !== 'function') return;
    if (user.key !== riderKey && user.key !== driverKey && !isChairman()) return;

    const car = carsMap[driverKey];
    const riderName = car && car.riders && car.riders[riderKey] ? car.riders[riderKey].name : 'this rider';
    if (user.key !== riderKey) {
      if (!window.confirm(`Remove ${riderName} from ${car?.driverName || 'this'}’s carpool?`)) return;
    }

    busy = true;
    statusMsg = '';
    render();

    const eventId = encodeURIComponent(getEventId());
    try {
      await auth.dbRequest(`carpools/${eventId}/cars/${encodeURIComponent(driverKey)}/riders/${encodeURIComponent(riderKey)}`, 'DELETE');
      if (carsMap[driverKey] && carsMap[driverKey].riders) {
        delete carsMap[driverKey].riders[riderKey];
      }
      busy = false;
      statusKind = 'ok';
      statusMsg = user.key === riderKey
        ? `You left ${car?.driverName || 'the'} carpool — seat reopened.`
        : `${riderName} removed from the carpool.`;
      window.dispatchEvent(new CustomEvent('duffs:todo-refresh'));
    } catch (err) {
      busy = false;
      statusKind = 'err';
      statusMsg = `Could not update seat: ${err.message || err}`;
    }
    render();
  }

  async function saveSeeker(formEl) {
    const user = getUser();
    const auth = window.DUFFS_AUTH;
    if (!user || !auth || typeof auth.dbRequest !== 'function') return;

    const origin = (formEl.querySelector('[name="seekerOrigin"]')?.value || '').trim().slice(0, 80);
    const depWindow = formEl.querySelector('[name="seekerWindow"]')?.value || 'sun-mid';
    const note = (formEl.querySelector('[name="seekerNote"]')?.value || '').trim().slice(0, 140);
    const phone = (formEl.querySelector('[name="seekerPhone"]')?.value || '').trim().slice(0, 32);

    if (!origin) {
      statusKind = 'err';
      statusMsg = 'Please enter where you are looking for a ride from.';
      render();
      return;
    }

    busy = true;
    statusMsg = '';
    render();

    const eventId = encodeURIComponent(getEventId());
    const userKeyEnc = encodeURIComponent(user.key);

    const payload = {
      name: user.name,
      origin,
      window: depWindow,
      note,
      updatedAt: Date.now()
    };

    const existingContact = contactsMap[user.key] || {};
    const contactPayload = {
      phone: phone || existingContact.phone || '',
      email: existingContact.email || user.email || '',
      preferred: phone ? 'text' : (existingContact.preferred || 'email'),
      updatedAt: Date.now()
    };

    try {
      await Promise.all([
        auth.dbRequest(`carpools/${eventId}/seekers/${userKeyEnc}`, 'PUT', payload),
        auth.dbRequest(`carpools/${eventId}/contacts/${userKeyEnc}`, 'PUT', contactPayload)
      ]);
      seekersMap[user.key] = payload;
      contactsMap[user.key] = contactPayload;
      seekerFormOpen = false;
      busy = false;
      statusKind = 'ok';
      statusMsg = 'Added to Looking for a Ride! Volunteer drivers can now see your area and reach out.';
      window.dispatchEvent(new CustomEvent('duffs:todo-refresh'));
    } catch (err) {
      busy = false;
      statusKind = 'err';
      statusMsg = `Could not save ride request: ${err.message || err}`;
    }
    render();
  }

  async function removeSeeker(memberKey) {
    const user = getUser();
    const auth = window.DUFFS_AUTH;
    if (!user || !auth || typeof auth.dbRequest !== 'function') return;
    if (user.key !== memberKey && !isChairman()) return;

    busy = true;
    statusMsg = '';
    render();

    const eventId = encodeURIComponent(getEventId());
    try {
      await auth.dbRequest(`carpools/${eventId}/seekers/${encodeURIComponent(memberKey)}`, 'DELETE');
      delete seekersMap[memberKey];
      busy = false;
      statusKind = 'ok';
      statusMsg = 'Removed from Looking for a Ride.';
      window.dispatchEvent(new CustomEvent('duffs:todo-refresh'));
    } catch (err) {
      busy = false;
      statusKind = 'err';
      statusMsg = `Could not remove request: ${err.message || err}`;
    }
    render();
  }

  function buildContactLinks(memberKey, labelPrefix) {
    const c = contactsMap[memberKey];
    if (!c || (!c.phone && !c.email)) {
      return '<span class="cp-contact-empty">No contact info added yet.</span>';
    }
    const telHref = sanitizePhoneHref(c.phone);
    const parts = [];
    if (telHref) {
      parts.push(`<a class="cp-contact-btn is-primary" href="sms:${escapeHtml(telHref)}">Text ${escapeHtml(labelPrefix)}</a>`);
      parts.push(`<a class="cp-contact-btn" href="tel:${escapeHtml(telHref)}">Call</a>`);
    }
    if (c.email) {
      const subj = encodeURIComponent('2027 Duffs on the Bluffs Carpool');
      parts.push(`<a class="cp-contact-btn${!telHref ? ' is-primary' : ''}" href="mailto:${escapeHtml(c.email)}?subject=${subj}">Email</a>`);
    }
    const copyVal = c.phone ? formatPhoneDisplay(c.phone) : c.email;
    const isCopied = copiedKey === memberKey;
    parts.push(`<button type="button" class="cp-contact-btn cp-copy-btn" data-cp-copy="${escapeHtml(copyVal)}" data-cp-copy-key="${escapeHtml(memberKey)}">${isCopied ? 'Copied &#10003;' : 'Copy'}</button>`);

    const detailTxt = [
      c.phone ? formatPhoneDisplay(c.phone) : '',
      c.email || ''
    ].filter(Boolean).join(' · ');

    return `
      <div class="cp-contact-detail">
        <span>${escapeHtml(detailTxt)}</span>
        ${c.preferred ? `<span class="cp-pref-tag">Prefers ${escapeHtml(getContactMethodLabel(c.preferred))}</span>` : ''}
      </div>
      <div class="cp-contact-actions">${parts.join('')}</div>
    `;
  }

  function renderDriverForm(user) {
    const existing = carsMap[user.key] || {};
    const existingContact = contactsMap[user.key] || {};
    const curSeats = Number(existing.seats || 3);
    const curWin = existing.window || 'sun-mid';
    const curPref = existingContact.preferred || 'text';
    const isEditing = Boolean(carsMap[user.key]);

    return `
      <article class="panel cp-form-card" id="cp-driver-form-card">
        <div class="cp-form-head">
          <div>
            <p class="eyebrow">${isEditing ? 'Update Listing' : 'Volunteer Driver Sign-Up'}</p>
            <h3>${isEditing ? 'Edit Your Carpool' : 'Offer a Ride to Red Wing'}</h3>
          </div>
          <button type="button" class="cp-close-btn" data-cp-close-driver aria-label="Close form">&times;</button>
        </div>

        <form class="cp-form" id="cp-driver-form">
          <div class="cp-form-grid">
            <label class="cp-field">
              <span>Where are you driving from? *</span>
              <input type="text" name="origin" required maxlength="80" placeholder="e.g., South Minneapolis, Eagan, St. Paul, Rochester" value="${escapeHtml(existing.origin || '')}">
            </label>

            <label class="cp-field">
              <span>When are you heading to Red Wing? *</span>
              <select name="window">
                ${DEPARTURE_WINDOWS.map((w) => `<option value="${w.value}"${w.value === curWin ? ' selected' : ''}>${escapeHtml(w.label)}</option>`).join('')}
              </select>
            </label>

            <label class="cp-field">
              <span>Departure time &amp; return plan</span>
              <input type="text" name="timingNote" maxlength="110" placeholder="e.g., Leaving ~10:30 AM Sun · heading back Mon evening" value="${escapeHtml(existing.timingNote || '')}">
            </label>

            <label class="cp-field">
              <span>Passenger seats available (not counting you) *</span>
              <select name="seats">
                ${[1, 2, 3, 4, 5, 6, 7].map((n) => `<option value="${n}"${n === curSeats ? ' selected' : ''}>${n} ${n === 1 ? 'passenger seat' : 'passenger seats'}</option>`).join('')}
              </select>
            </label>

            <label class="cp-field">
              <span>Vehicle &amp; golf bag space (optional)</span>
              <input type="text" name="vehicle" maxlength="90" placeholder="e.g., Honda Odyssey · fits 5 bags + coolers" value="${escapeHtml(existing.vehicle || '')}">
            </label>

            <label class="cp-field">
              <span>Route / pickup notes (optional)</span>
              <input type="text" name="routeNote" maxlength="160" placeholder="e.g., Taking Hwy 52 south — easy stop near IGH or Hastings" value="${escapeHtml(existing.routeNote || '')}">
            </label>
          </div>

          <fieldset class="cp-contact-fieldset">
            <legend>Driver Contact for Coordination <span class="cp-private-pill">Confirmed Duffs Only</span></legend>
            <p class="cp-fieldset-hint">Shared only with signed-in confirmed 2027 Duffs so riders can text, call, or email you to coordinate pickup. Hidden from public visitors.</p>
            <div class="cp-form-grid cp-form-grid-3">
              <label class="cp-field">
                <span>Cell / Text Number</span>
                <input type="tel" name="phone" maxlength="32" placeholder="(612) 555-0199" value="${escapeHtml(existingContact.phone || '')}">
              </label>
              <label class="cp-field">
                <span>Email</span>
                <input type="email" name="email" maxlength="96" value="${escapeHtml(existingContact.email || user.email || '')}">
              </label>
              <label class="cp-field">
                <span>Preferred Contact</span>
                <select name="preferred">
                  ${CONTACT_METHODS.map((m) => `<option value="${m.value}"${m.value === curPref ? ' selected' : ''}>${escapeHtml(m.label)}</option>`).join('')}
                </select>
              </label>
            </div>
          </fieldset>

          <div class="cp-form-actions">
            <button type="submit" class="cp-btn is-primary" ${busy ? 'disabled' : ''}>${busy ? 'Saving…' : (isEditing ? 'Save Changes' : 'Post My Carpool')}</button>
            <button type="button" class="cp-btn" data-cp-close-driver ${busy ? 'disabled' : ''}>Cancel</button>
            ${isEditing ? `<button type="button" class="cp-btn is-danger" data-cp-delete-car="${escapeHtml(user.key)}" ${busy ? 'disabled' : ''}>Cancel My Carpool</button>` : ''}
          </div>
        </form>
      </article>
    `;
  }

  function renderSeekerForm(user) {
    const existing = seekersMap[user.key] || {};
    const existingContact = contactsMap[user.key] || {};
    const curWin = existing.window || 'sun-mid';

    return `
      <article class="panel cp-form-card" id="cp-seeker-form-card">
        <div class="cp-form-head">
          <div>
            <p class="eyebrow">Raise Your Hand</p>
            <h3>Looking for a Ride to Red Wing</h3>
          </div>
          <button type="button" class="cp-close-btn" data-cp-close-seeker aria-label="Close form">&times;</button>
        </div>

        <form class="cp-form" id="cp-seeker-form">
          <div class="cp-form-grid">
            <label class="cp-field">
              <span>Where do you need a ride from? *</span>
              <input type="text" name="seekerOrigin" required maxlength="80" placeholder="e.g., St. Louis Park, Woodbury, Uptown" value="${escapeHtml(existing.origin || '')}">
            </label>
            <label class="cp-field">
              <span>When are you hoping to head down?</span>
              <select name="seekerWindow">
                ${DEPARTURE_WINDOWS.map((w) => `<option value="${w.value}"${w.value === curWin ? ' selected' : ''}>${escapeHtml(w.label)}</option>`).join('')}
              </select>
            </label>
            <label class="cp-field">
              <span>Notes (optional)</span>
              <input type="text" name="seekerNote" maxlength="140" placeholder="e.g., Happy to pitch in for gas & meet near a highway" value="${escapeHtml(existing.note || '')}">
            </label>
            <label class="cp-field">
              <span>Cell / Text Number (confirmed Duffs only)</span>
              <input type="tel" name="seekerPhone" maxlength="32" placeholder="(612) 555-0199" value="${escapeHtml(existingContact.phone || '')}">
            </label>
          </div>
          <div class="cp-form-actions">
            <button type="submit" class="cp-btn is-primary" ${busy ? 'disabled' : ''}>${busy ? 'Saving…' : 'Post Ride Request'}</button>
            <button type="button" class="cp-btn" data-cp-close-seeker ${busy ? 'disabled' : ''}>Cancel</button>
          </div>
        </form>
      </article>
    `;
  }

  function renderCarCard(driverKey, car, user) {
    const riders = getRidersList(car);
    const totalSeats = Math.max(1, Number(car.seats || 1));
    const claimedCount = riders.length;
    const openSeats = Math.max(0, totalSeats - claimedCount);
    const pct = Math.min(100, Math.round((claimedCount / totalSeats) * 100));
    const capClass = openSeats === 0 ? 'is-full' : (openSeats === 1 ? 'is-near' : 'is-roomy');

    const isDriver = Boolean(user && user.key === driverKey);
    const isRider = Boolean(user && car.riders && car.riders[user.key]);
    const isDrivingOwn = Boolean(user && carsMap[user.key]);
    const canManageCar = isDriver || isChairman();
    const myContact = user ? (contactsMap[user.key] || {}) : {};
    const showingClaim = claimCarKey === driverKey;

    const riderChips = riders.map((r) => {
      const isMe = Boolean(user && user.key === r.key);
      const canRemove = isMe || canManageCar;
      const rContact = (user && canManageCar) ? contactsMap[r.key] : null;
      const rTel = rContact ? sanitizePhoneHref(rContact.phone) : '';
      return `
        <li class="cp-seat-chip is-claimed${isMe ? ' is-me' : ''}">
          ${renderAvatar(r.name, 'cp-seat-avatar')}
          <div class="cp-seat-copy">
            <div class="cp-seat-name-row">
              <strong>${escapeHtml(r.name)}</strong>
              ${isMe ? '<span class="you-tag">You</span>' : ''}
            </div>
            ${r.pickupNote ? `<span class="cp-seat-note">${escapeHtml(r.pickupNote)}</span>` : ''}
            ${(user && canManageCar && rContact && (rTel || rContact.email)) ? `
              <span class="cp-rider-contact">
                ${rTel ? `<a href="sms:${escapeHtml(rTel)}">Text ${escapeHtml(formatPhoneDisplay(rContact.phone))}</a>` : ''}
                ${rContact.email ? `<a href="mailto:${escapeHtml(rContact.email)}?subject=${encodeURIComponent('2027 Duffs Carpool')}">Email</a>` : ''}
              </span>
            ` : ''}
          </div>
          ${canRemove ? `<button type="button" class="cp-seat-remove" data-cp-remove-rider="${escapeHtml(driverKey)}" data-cp-rider-key="${escapeHtml(r.key)}" title="${isMe ? 'Leave this carpool' : 'Remove rider'}" aria-label="${isMe ? 'Leave this carpool' : `Remove ${escapeHtml(r.name)}`}">&times;</button>` : ''}
        </li>
      `;
    });

    const openChips = [];
    for (let i = 0; i < openSeats; i++) {
      openChips.push(`
        <li class="cp-seat-chip is-open">
          <span class="cp-open-dot" aria-hidden="true">+</span>
          <span class="cp-open-label">Open Seat</span>
        </li>
      `);
    }

    // Group SMS link for driver if >= 2 riders have phone numbers
    let groupTextHtml = '';
    if (user && isDriver && riders.length >= 2) {
      const phones = riders
        .map((r) => sanitizePhoneHref(contactsMap[r.key]?.phone))
        .filter(Boolean);
      if (phones.length >= 2) {
        groupTextHtml = `<a class="cp-contact-btn is-primary" href="sms:${escapeHtml(phones.join(','))}">Group Text Your Riders (${phones.length})</a>`;
      }
    }

    let actionBlock = '';
    if (!user) {
      actionBlock = `
        <div class="cp-card-lock">
          <span>Sign in as a confirmed Duff to claim a seat &amp; see ${escapeHtml(car.driverName.split(' ')[0])}’s contact info.</span>
          <button type="button" class="packing-auth-btn" data-auth-open data-auth-reason="Sign in as a confirmed 2027 Duff to claim a carpool seat or coordinate with drivers.">Sign In &rarr;</button>
        </div>
      `;
    } else if (isDriver) {
      actionBlock = `
        <div class="cp-card-coord">
          <div class="cp-coord-head">
            <span class="cp-coord-label">Your Carpool Controls</span>
            <div class="cp-coord-btns">
              ${groupTextHtml}
              <button type="button" class="cp-contact-btn" data-cp-open-driver>Edit Listing</button>
              <button type="button" class="cp-contact-btn is-danger-ghost" data-cp-delete-car="${escapeHtml(driverKey)}">Remove</button>
            </div>
          </div>
        </div>
      `;
    } else {
      const firstName = (car.driverName || 'Driver').split(' ')[0];
      let seatBtn = '';
      if (isRider) {
        seatBtn = `
          <div class="cp-claimed-bar">
            <span class="cp-claimed-pill">Seat Claimed &#10003;</span>
            <button type="button" class="cp-btn cp-btn-sm" data-cp-remove-rider="${escapeHtml(driverKey)}" data-cp-rider-key="${escapeHtml(user.key)}" ${busy ? 'disabled' : ''}>Leave Car</button>
          </div>
        `;
      } else if (isDrivingOwn) {
        seatBtn = '<span class="cp-hint-pill">You are listed as a driver</span>';
      } else if (openSeats === 0) {
        seatBtn = '<span class="cp-full-pill">Car Full</span>';
      } else if (!showingClaim) {
        const prevCarKey = findUserCarKey(user.key);
        seatBtn = `<button type="button" class="cp-btn is-primary cp-btn-sm" data-cp-start-claim="${escapeHtml(driverKey)}" ${busy ? 'disabled' : ''}>${prevCarKey ? 'Switch to This Car' : 'Claim a Seat'}</button>`;
      }

      const claimFormHtml = showingClaim ? `
        <form class="cp-claim-form" data-cp-claim-form="${escapeHtml(driverKey)}">
          <p class="cp-claim-title">Claim a seat with ${escapeHtml(car.driverName)}</p>
          <label class="cp-field">
            <span>Pickup area or note for the driver (optional)</span>
            <input type="text" name="pickupNote" maxlength="120" placeholder="e.g., Coming from Edina — happy to meet at your place">
          </label>
          <label class="cp-field">
            <span>Your cell / text number so ${escapeHtml(firstName)} can reach you (optional, Duffs only)</span>
            <input type="tel" name="riderPhone" maxlength="32" placeholder="(612) 555-0199" value="${escapeHtml(myContact.phone || '')}">
          </label>
          <div class="cp-form-actions">
            <button type="submit" class="cp-btn is-primary cp-btn-sm" ${busy ? 'disabled' : ''}>${busy ? 'Claiming…' : 'Confirm Seat'}</button>
            <button type="button" class="cp-btn cp-btn-sm" data-cp-cancel-claim>Cancel</button>
          </div>
        </form>
      ` : '';

      actionBlock = `
        <div class="cp-card-coord">
          <div class="cp-seat-cta-row">
            ${seatBtn}
            ${isChairman() ? `<button type="button" class="cp-contact-btn is-danger-ghost" data-cp-delete-car="${escapeHtml(driverKey)}">Admin Remove</button>` : ''}
          </div>
          ${claimFormHtml}
          <div class="cp-coord-box">
            <span class="cp-coord-label">Coordinate with ${escapeHtml(firstName)}</span>
            ${buildContactLinks(driverKey, firstName)}
          </div>
        </div>
      `;
    }

    return `
      <article class="panel cp-car-card${isDriver ? ' is-mine' : ''}${isRider ? ' is-riding' : ''}">
        <header class="cp-car-head">
          <div class="cp-driver-id">
            ${renderAvatar(car.driverName, 'cp-driver-avatar')}
            <div class="cp-driver-meta">
              <div class="cp-driver-name-row">
                <h3>${escapeHtml(car.driverName)}</h3>
                ${isDriver ? '<span class="you-tag">Your Car</span>' : '<span class="cp-driver-tag">Driver</span>'}
              </div>
              <p class="cp-origin-line"><strong>From:</strong> ${escapeHtml(car.origin)}</p>
            </div>
          </div>

          <div class="cp-cap-meter ${capClass}" style="--cp-pct: ${pct}%">
            <span class="cp-cap-fill" aria-hidden="true"></span>
            <span class="cp-cap-text">${openSeats === 0 ? `Full (${totalSeats}/${totalSeats})` : `${openSeats} of ${totalSeats} open`}</span>
          </div>
        </header>

        <dl class="cp-car-details">
          <div>
            <dt>Heading Down</dt>
            <dd>${escapeHtml(getWindowLabel(car.window))}${car.timingNote ? `<small>${escapeHtml(car.timingNote)}</small>` : ''}</dd>
          </div>
          ${car.vehicle ? `
            <div>
              <dt>Vehicle &amp; Gear</dt>
              <dd>${escapeHtml(car.vehicle)}</dd>
            </div>
          ` : ''}
          ${car.routeNote ? `
            <div class="cp-detail-wide">
              <dt>Route &amp; Pickup Notes</dt>
              <dd>${escapeHtml(car.routeNote)}</dd>
            </div>
          ` : ''}
        </dl>

        <div class="cp-seats-section">
          <p class="cp-seats-label">Passenger Seats (${claimedCount} / ${totalSeats} claimed)</p>
          <ul class="cp-seats-list" role="list">
            ${riderChips.join('')}
            ${openChips.join('')}
          </ul>
        </div>

        ${actionBlock}
      </article>
    `;
  }

  function render() {
    const root = document.getElementById('carpools-app');
    if (!root) return;

    const user = getUser();
    const carEntries = Object.entries(carsMap)
      .filter(([, c]) => c && c.driverName)
      .sort((a, b) => {
        const openA = Math.max(0, Number(a[1].seats || 0) - getRidersList(a[1]).length);
        const openB = Math.max(0, Number(b[1].seats || 0) - getRidersList(b[1]).length);
        if ((openB > 0) !== (openA > 0)) return openB > 0 ? 1 : -1;
        return (a[1].driverName || '').localeCompare(b[1].driverName || '');
      });

    const seekerEntries = Object.entries(seekersMap)
      .filter(([key, s]) => s && s.name && !carsMap[key] && !findUserCarKey(key))
      .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0));

    let totalSeats = 0;
    let totalClaimed = 0;
    carEntries.forEach(([, car]) => {
      const s = Math.max(1, Number(car.seats || 1));
      totalSeats += s;
      totalClaimed += Math.min(s, getRidersList(car).length);
    });
    const totalOpen = Math.max(0, totalSeats - totalClaimed);

    const myCar = user ? carsMap[user.key] : null;
    const myRidingKey = user ? findUserCarKey(user.key) : null;
    const mySeeking = user ? Boolean(seekersMap[user.key]) : false;

    let heroBarHtml = '';
    if (!user) {
      heroBarHtml = `
        <article class="panel cp-intro-card">
          <div class="cp-intro-copy">
            <p class="eyebrow">Ride Coordination · Red Wing, MN</p>
            <h3>2027 Carpool Board</h3>
            <p>Volunteer to drive, list how many fellow Duffs you can carry, and claim open seats from your part of town. Sign in as a confirmed Duff to offer a ride, claim a seat, or see driver contact info.</p>
          </div>
          <div class="cp-intro-actions">
            <button type="button" class="cp-btn is-primary" data-auth-open data-auth-reason="Sign in as a confirmed 2027 Duff to volunteer as a driver, claim a carpool seat, or coordinate with drivers.">Duff Sign In &rarr;</button>
          </div>
        </article>
      `;
    } else {
      let statusLine = 'You aren’t in a carpool yet — volunteer to drive, claim an open seat below, or raise your hand if you need a ride.';
      if (myCar) {
        const rCount = getRidersList(myCar).length;
        statusLine = `You’re driving from <strong>${escapeHtml(myCar.origin)}</strong> (${rCount} of ${myCar.seats} passenger seats claimed).`;
      } else if (myRidingKey && carsMap[myRidingKey]) {
        statusLine = `You’ve claimed a seat with <strong>${escapeHtml(carsMap[myRidingKey].driverName)}</strong> from ${escapeHtml(carsMap[myRidingKey].origin)}.`;
      } else if (mySeeking) {
        statusLine = `You’re listed under <strong>Looking for a Ride</strong> from ${escapeHtml(seekersMap[user.key].origin)}.`;
      }

      heroBarHtml = `
        <article class="panel cp-intro-card">
          <div class="cp-intro-copy">
            <p class="eyebrow">Signed in as ${escapeHtml(user.name)}</p>
            <h3>2027 Carpool Board</h3>
            <p>${statusLine}</p>
          </div>
          <div class="cp-intro-actions">
            <button type="button" class="cp-btn is-primary" data-cp-open-driver>${myCar ? 'Edit My Carpool' : '+ Volunteer to Drive'}</button>
            ${(!myCar && !myRidingKey) ? `<button type="button" class="cp-btn" data-cp-open-seeker>${mySeeking ? 'Edit Ride Request' : 'Need a Ride?'}</button>` : ''}
          </div>
        </article>
      `;
    }

    const alertHtml = statusMsg
      ? `<div class="book-alert ${statusKind === 'err' ? 'is-err' : 'is-ok'}" role="status">${escapeHtml(statusMsg)}</div>`
      : '';

    const carsHtml = !loadedOnce
      ? '<article class="panel roster-panel"><p class="roster-empty">Loading 2027 Carpool Board&hellip;</p></article>'
      : (carEntries.length
        ? `<div class="cp-grid">${carEntries.map(([k, c]) => renderCarCard(k, c, user)).join('')}</div>`
        : `
          <article class="panel cp-empty-card">
            <h4>No Volunteer Drivers Yet</h4>
            <p>Be the first Duff to open your trunk! Post where you’re driving from, when you’re heading down to Red Wing, and how many seats (and golf bags) you can haul.</p>
            ${user
              ? '<button type="button" class="cp-btn is-primary" data-cp-open-driver>+ Volunteer to Drive</button>'
              : '<button type="button" class="cp-btn is-primary" data-auth-open data-auth-reason="Sign in as a confirmed 2027 Duff to volunteer as a carpool driver.">Sign In to Volunteer &rarr;</button>'}
          </article>
        `);

    const seekersHtml = seekerEntries.length ? `
      <section class="cp-seekers-section">
        <div class="cp-seekers-head">
          <div>
            <p class="eyebrow">Need a Lift?</p>
            <h3>Duffs Looking for a Ride (${seekerEntries.length})</h3>
          </div>
          ${(user && !myCar && !myRidingKey && !mySeeking) ? '<button type="button" class="cp-btn cp-btn-sm" data-cp-open-seeker>+ Add Yourself</button>' : ''}
        </div>
        <ul class="cp-seekers-list" role="list">
          ${seekerEntries.map(([mKey, s]) => {
            const isMe = Boolean(user && user.key === mKey);
            const canDel = isMe || isChairman();
            const firstName = (s.name || 'Duff').split(' ')[0];
            return `
              <li class="panel cp-seeker-card${isMe ? ' is-mine' : ''}">
                <div class="cp-seeker-top">
                  ${renderAvatar(s.name, 'cp-seat-avatar')}
                  <div class="cp-seeker-meta">
                    <div class="cp-seat-name-row">
                      <strong>${escapeHtml(s.name)}</strong>
                      ${isMe ? '<span class="you-tag">You</span>' : ''}
                    </div>
                    <span class="cp-seeker-where">From <strong>${escapeHtml(s.origin)}</strong> &middot; ${escapeHtml(getWindowLabel(s.window))}</span>
                    ${s.note ? `<p class="cp-seeker-note">${escapeHtml(s.note)}</p>` : ''}
                  </div>
                  ${canDel ? `<button type="button" class="cp-seat-remove" data-cp-remove-seeker="${escapeHtml(mKey)}" title="Remove ride request" aria-label="Remove ride request">&times;</button>` : ''}
                </div>
                ${user ? `<div class="cp-seeker-contact">${buildContactLinks(mKey, firstName)}</div>` : ''}
              </li>
            `;
          }).join('')}
        </ul>
      </section>
    ` : '';

    root.innerHTML = `
      ${heroBarHtml}

      <dl class="roster-stats cp-stats" aria-label="Carpool summary">
        <div>
          <dt>Volunteer Drivers</dt>
          <dd>${loadedOnce ? carEntries.length : '&mdash;'}</dd>
          <dd class="roster-stat-sub">Vehicles headed to Red Wing</dd>
        </div>
        <div>
          <dt>Open Seats</dt>
          <dd>${loadedOnce ? totalOpen : '&mdash;'}</dd>
          <dd class="roster-stat-sub">${loadedOnce ? `${totalClaimed} of ${totalSeats} seats claimed` : 'Loading seats…'}</dd>
        </div>
        <div>
          <dt>Looking for a Ride</dt>
          <dd>${loadedOnce ? seekerEntries.length : '&mdash;'}</dd>
          <dd class="roster-stat-sub">Waiting on a carpool match</dd>
        </div>
      </dl>

      ${alertHtml}
      ${(user && driverFormOpen) ? renderDriverForm(user) : ''}
      ${(user && seekerFormOpen) ? renderSeekerForm(user) : ''}

      ${carsHtml}
      ${seekersHtml}

      <p class="roster-footnote">Carpool seats sync live in Firebase for confirmed 2027 Duffs. Driver phone numbers and emails are strictly private to signed-in confirmed Duffs.</p>
    `;

    bindEvents(root);
  }

  function bindEvents(root) {
    root.querySelectorAll('[data-cp-open-driver]').forEach((btn) => {
      btn.addEventListener('click', () => {
        driverFormOpen = true;
        seekerFormOpen = false;
        claimCarKey = null;
        statusMsg = '';
        render();
        const card = document.getElementById('cp-driver-form-card');
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    root.querySelectorAll('[data-cp-close-driver]').forEach((btn) => {
      btn.addEventListener('click', () => {
        driverFormOpen = false;
        statusMsg = '';
        render();
      });
    });

    root.querySelectorAll('[data-cp-open-seeker]').forEach((btn) => {
      btn.addEventListener('click', () => {
        seekerFormOpen = true;
        driverFormOpen = false;
        claimCarKey = null;
        statusMsg = '';
        render();
        const card = document.getElementById('cp-seeker-form-card');
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    root.querySelectorAll('[data-cp-close-seeker]').forEach((btn) => {
      btn.addEventListener('click', () => {
        seekerFormOpen = false;
        statusMsg = '';
        render();
      });
    });

    const driverForm = root.querySelector('#cp-driver-form');
    if (driverForm) {
      driverForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveDriverCarpool(driverForm);
      });
    }

    const seekerForm = root.querySelector('#cp-seeker-form');
    if (seekerForm) {
      seekerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveSeeker(seekerForm);
      });
    }

    root.querySelectorAll('[data-cp-delete-car]').forEach((btn) => {
      btn.addEventListener('click', () => removeDriverCarpool(btn.dataset.cpDeleteCar));
    });

    root.querySelectorAll('[data-cp-start-claim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        claimCarKey = btn.dataset.cpStartClaim;
        driverFormOpen = false;
        seekerFormOpen = false;
        statusMsg = '';
        render();
      });
    });

    root.querySelectorAll('[data-cp-cancel-claim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        claimCarKey = null;
        render();
      });
    });

    root.querySelectorAll('[data-cp-claim-form]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        confirmClaimSeat(form.dataset.cpClaimForm, form);
      });
    });

    root.querySelectorAll('[data-cp-remove-rider]').forEach((btn) => {
      btn.addEventListener('click', () => {
        removeRiderFromCar(btn.dataset.cpRemoveRider, btn.dataset.cpRiderKey);
      });
    });

    root.querySelectorAll('[data-cp-remove-seeker]').forEach((btn) => {
      btn.addEventListener('click', () => {
        removeSeeker(btn.dataset.cpRemoveSeeker);
      });
    });

    root.querySelectorAll('[data-cp-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const val = btn.dataset.cpCopy || '';
        const key = btn.dataset.cpCopyKey || '';
        try {
          await navigator.clipboard.writeText(val);
          copiedKey = key;
          render();
          window.setTimeout(() => {
            if (copiedKey === key) {
              copiedKey = '';
              render();
            }
          }, 1800);
        } catch (_) {
          window.prompt('Copy contact info:', val);
        }
      });
    });
  }

  function init() {
    if (!document.getElementById('carpools-app')) return;
    render();
    fetchCarpools();

    if (window.DUFFS_AUTH && typeof window.DUFFS_AUTH.onChange === 'function') {
      window.DUFFS_AUTH.onChange(() => {
        driverFormOpen = false;
        seekerFormOpen = false;
        claimCarKey = null;
        fetchCarpools();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
