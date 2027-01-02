(() => {
  'use strict';

  const STORAGE_KEY = 'duffs-welcome-tour-v3';

  const SLIDES = [
    {
      eyebrow: '6th Annual Invitational',
      title: 'Welcome to Duffs on the Bluffs',
      intro: 'Your home base for the 2027 Invitational (May 23–24 in Red Wing) — organized into five dedicated wings:',
      bodyHtml: `
        <div class="tour-grid">
          <div class="tour-mini-card">
            <span class="tour-mini-badge">01</span>
            <div>
              <strong>The Charter</strong>
              <p>Itinerary, tabbed course cards (specs, history, photos &amp; scorecards), live weather, synced packing list, and lodging.</p>
            </div>
          </div>
          <div class="tour-mini-card">
            <span class="tour-mini-badge">02</span>
            <div>
              <strong>The Field</strong>
              <p>Expandable player profiles &amp; scouting reports, Payment Tracker, 2027 Bluffs Book prop picks, and the live Carpool Board.</p>
            </div>
          </div>
          <div class="tour-mini-card">
            <span class="tour-mini-badge">03</span>
            <div>
              <strong>The SWAG</strong>
              <p>2027 included kit, live Paid SWAG &amp; custom die-cut marker upgrade poll, plus the 2023–2026 SWAG archive.</p>
            </div>
          </div>
          <div class="tour-mini-card">
            <span class="tour-mini-badge">04</span>
            <div>
              <strong>The History</strong>
              <p>Past Lords of the Duffs, Booby Prize &amp; Duffle Pig Trophy Case, hole-by-hole scorebooks, House of Horrors, and photos.</p>
            </div>
          </div>
          <div class="tour-mini-card">
            <span class="tour-mini-badge">05</span>
            <div>
              <strong>The Founders</strong>
              <p>The May 23, 2022 origin story, Creed, Great Race to Break 100, Founders Cup, Iron Duffs &amp; Crest Gallery.</p>
            </div>
          </div>
        </div>
      `
    },
    {
      eyebrow: 'Attendee Accounts',
      title: 'Sign In as a Confirmed Duff',
      intro: 'Public visitors browse read-only, while confirmed 2027 Duffs sign in with Google or a one-tap email link (no password needed):',
      bodyHtml: `
        <div class="tour-extras">
          <div class="tour-extra-row">
            <span class="tour-extra-icon" aria-hidden="true">☑</span>
            <div>
              <strong>Your Floating “2027 To-Do” Checklist</strong>
              <p>Once signed in, tap the <strong>2027 To-Do</strong> button in the bottom-right corner on any page to track your <strong>SWAG votes</strong>, optional <strong>Carpool signup</strong> &amp; <strong>Bluffs Book picks</strong> (plus upcoming Banquet signups) and jump straight to each one.</p>
            </div>
          </div>
          <div class="tour-extra-row">
            <span class="tour-extra-icon" aria-hidden="true">★</span>
            <div>
              <strong>SWAG Poll, Carpool Board &amp; Bluffs Book</strong>
              <p>Vote on the 3-ball sleeve, die-cut ball marker &amp; paid SWAG, claim or offer carpool seats with private driver contact info, and lock in bragging-rights prop picks.</p>
            </div>
          </div>
          <div class="tour-extra-row">
            <span class="tour-extra-icon" aria-hidden="true">⛳</span>
            <div>
              <strong>Synced Packing List &amp; Live Scoring Ready</strong>
              <p>Check off essentials across devices, spot “You” highlights on rosters &amp; leaderboards, and unlock built-in live scoring, GPS, and banquet signups as they launch.</p>
            </div>
          </div>
        </div>
        <div class="tour-try-row">
          <button type="button" class="tour-try-btn" data-tour-try-auth>Duff Sign In Now &rarr;</button>
        </div>
      `
    },
    {
      eyebrow: 'Fastest Way Around',
      title: 'Find Anything Fast with Search',
      intro: 'Need course directions, carpools, trophy lore, fees, or a Duff’s past scores? Just tap Search from any page.',
      bodyHtml: `
        <div class="tour-search-demo" aria-hidden="true">
          <div class="tour-search-bar">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><line x1="16.65" y1="16.65" x2="21" y2="21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
            <span>Try “carpools”, “bluffs book”, “directions”, or a player’s name…</span>
          </div>
          <div class="tour-demo-pills">
            <span>Course Directions ↗</span>
            <span>2027 Bluffs Book</span>
            <span>Carpool Board</span>
            <span>Trophy Case</span>
          </div>
        </div>
        <ul class="tour-tips">
          <li><strong>On your phone:</strong> tap the <strong>Search</strong> icon in the top bar or open <strong>Menu</strong> from the bottom tab bar.</li>
          <li><strong>On desktop:</strong> click <strong>Search</strong> in the sticky bar or press <kbd>/</kbd> (or <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>K</kbd>) anytime.</li>
          <li><strong>One-tap shortcuts:</strong> results include direct Google Maps directions, calendar downloads, and quick jumps straight to tabs and photo albums.</li>
        </ul>
        <div class="tour-try-row">
          <button type="button" class="tour-try-btn" data-tour-try-search>Try Search Now &rarr;</button>
        </div>
      `
    },
    {
      eyebrow: 'Built for Trip Weekend',
      title: 'Handy Extras & Phone App',
      intro: 'A few built-in touches so everything stays effortless from spring planning to the 36th green:',
      bodyHtml: `
        <div class="tour-extras">
          <div class="tour-extra-row">
            <span class="tour-extra-icon" aria-hidden="true">✓</span>
            <div>
              <strong>Calendar, Lodging Estimates &amp; Galleries</strong>
              <p>Tap <strong>Mark Your Calendar</strong> to block out May 23–24, track live overnight headcount &amp; per-person cabin cost estimates, and tap any SWAG or Trophy Case photo to inspect full-size.</p>
            </div>
          </div>
          <div class="tour-extra-row">
            <span class="tour-extra-icon" aria-hidden="true">☀</span>
            <div>
              <strong>Auto-Updating Red Wing Weather</strong>
              <p>Forecast cards automatically unlock live conditions 15 days before tee-off (May 8–9, 2027).</p>
            </div>
          </div>
          <div class="tour-extra-row">
            <span class="tour-extra-icon" aria-hidden="true">☾</span>
            <div class="tour-extra-body">
              <strong>Installable App &amp; Automatic Dark Mode</strong>
              <p>Install to your Home Screen for one-tap offline access at the course. Colors automatically match your device’s Light or Dark Mode.</p>
              <div class="tour-install-wrap" data-tour-install-wrap></div>
            </div>
          </div>
        </div>
        <p class="tour-motto">Re-open this guide anytime from <strong>Site Guide</strong> in the footer. As always — <strong>SWING BELOW THE BALLS!</strong></p>
      `
    }
  ];

  function hasSeenTour() {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }

  function markTourSeen() {
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors in private browsing
    }
  }

  function initTour() {
    const dialog = document.createElement('dialog');
    dialog.className = 'tour-dialog';
    dialog.id = 'duffs-welcome-tour';
    dialog.setAttribute('aria-labelledby', 'tour-slide-title');

    dialog.innerHTML = `
      <div class="tour-sheet">
        <div class="tour-top">
          <div class="tour-brand">
            <img src="./images/duffs-logo-440.webp" width="56" height="32" alt="">
            <span>Quick Site Guide</span>
          </div>
          <button type="button" class="tour-skip-btn" id="tour-skip" aria-label="Skip welcome guide">Skip</button>
        </div>

        <div class="tour-stage" id="tour-stage">
          <p class="eyebrow" id="tour-slide-eyebrow"></p>
          <h2 class="tour-title" id="tour-slide-title"></h2>
          <p class="tour-intro" id="tour-slide-intro"></p>
          <div class="tour-content" id="tour-slide-content"></div>
        </div>

        <div class="tour-footer">
          <div class="tour-dots" id="tour-dots" role="tablist" aria-label="Guide steps"></div>
          <div class="tour-nav-btns">
            <button type="button" class="tour-btn-secondary" id="tour-prev">Back</button>
            <button type="button" class="tour-btn-primary" id="tour-next">Next &rarr;</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(dialog);

    const stageEl = dialog.querySelector('#tour-stage');
    const eyebrowEl = dialog.querySelector('#tour-slide-eyebrow');
    const titleEl = dialog.querySelector('#tour-slide-title');
    const introEl = dialog.querySelector('#tour-slide-intro');
    const contentEl = dialog.querySelector('#tour-slide-content');
    const dotsEl = dialog.querySelector('#tour-dots');
    const prevBtn = dialog.querySelector('#tour-prev');
    const nextBtn = dialog.querySelector('#tour-next');
    const skipBtn = dialog.querySelector('#tour-skip');

    let step = 0;

    function renderSlide() {
      const slide = SLIDES[step];
      eyebrowEl.textContent = `${slide.eyebrow} · ${step + 1} of ${SLIDES.length}`;
      titleEl.textContent = slide.title;
      introEl.textContent = slide.intro;
      contentEl.innerHTML = slide.bodyHtml;
      stageEl.scrollTop = 0;

      dotsEl.innerHTML = SLIDES.map((s, idx) => `
        <button type="button" class="tour-dot${idx === step ? ' is-active' : ''}" role="tab" aria-selected="${idx === step}" aria-label="Step ${idx + 1}: ${s.title}" data-tour-dot="${idx}"></button>
      `).join('');

      prevBtn.hidden = step === 0;
      const isLast = step === SLIDES.length - 1;
      nextBtn.innerHTML = isLast ? 'Start Exploring &rarr;' : 'Next &rarr;';
      skipBtn.textContent = isLast ? 'Close' : 'Skip';
      renderInstallWidget();
    }

    function renderInstallWidget(manualPlatform) {
      const wrap = contentEl.querySelector('[data-tour-install-wrap]');
      if (!wrap) return;
      const pwa = window.DUFFS_PWA;
      if (pwa && pwa.isStandalone) {
        wrap.innerHTML = '<span class="tour-installed-pill">✓ Installed on this device</span>';
        return;
      }

      const canNativePrompt = pwa && pwa.canPrompt();
      const label = canNativePrompt
        ? 'Install App Now'
        : (pwa && pwa.isIOS ? 'How to Install on iPhone' : 'Install App');

      let helperHtml = '';
      if (manualPlatform === 'ios') {
        helperHtml = `
          <div class="tour-install-tip">
            <p>Apple doesn’t allow one-tap web installs in Safari, so it takes two quick taps:</p>
            <ol>
              <li>Tap the <strong>Share</strong> icon <svg class="tour-ios-share" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0-12-4 4m4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> at the bottom of Safari.</li>
              <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
            </ol>
          </div>
        `;
      } else if (manualPlatform === 'mac-safari') {
        helperHtml = `<div class="tour-install-tip"><p>In Safari on Mac, click <strong>File → Add to Dock…</strong> (or the Share button in the toolbar).</p></div>`;
      } else if (manualPlatform === 'browser') {
        helperHtml = `<div class="tour-install-tip"><p>Use your browser’s <strong>Install</strong> icon in the address bar (or menu → <strong>Install app / Add to Home screen</strong>).</p></div>`;
      } else if (manualPlatform === 'local') {
        helperHtml = `<div class="tour-install-tip"><p>One-tap install activates automatically on the live site (<strong>duffs.app</strong>) in Chrome or Edge, and shows iOS steps on iPhone.</p></div>`;
      }

      wrap.innerHTML = `
        <button type="button" class="tour-install-btn" data-tour-install>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>${label}</span>
        </button>
        ${helperHtml}
      `;
    }

    function openTour(startStep) {
      step = typeof startStep === 'number' ? Math.max(0, Math.min(SLIDES.length - 1, startStep)) : 0;
      renderSlide();
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
      document.body.classList.add('tour-open');
    }

    function closeTour() {
      markTourSeen();
      if (dialog.open) dialog.close();
    }

    dialog.addEventListener('close', () => {
      markTourSeen();
      document.body.classList.remove('tour-open');
    });

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeTour();
    });

    skipBtn.addEventListener('click', closeTour);

    prevBtn.addEventListener('click', () => {
      if (step > 0) {
        step--;
        renderSlide();
      }
    });

    nextBtn.addEventListener('click', () => {
      if (step < SLIDES.length - 1) {
        step++;
        renderSlide();
      } else {
        closeTour();
      }
    });

    dotsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tour-dot]');
      if (!btn) return;
      step = Number(btn.dataset.tourDot);
      renderSlide();
    });

    contentEl.addEventListener('click', async (e) => {
      if (e.target.closest('[data-tour-try-auth]')) {
        closeTour();
        if (window.DUFFS_AUTH && typeof window.DUFFS_AUTH.openModal === 'function') {
          window.DUFFS_AUTH.openModal();
        }
        return;
      }
      if (e.target.closest('[data-tour-try-search]')) {
        closeTour();
        if (typeof window.openDuffsSearch === 'function') {
          window.openDuffsSearch('');
        }
        return;
      }
      if (e.target.closest('[data-tour-install]')) {
        const pwa = window.DUFFS_PWA;
        if (!pwa) {
          renderInstallWidget('browser');
          return;
        }
        const res = await pwa.install();
        if (res && res.outcome === 'manual') {
          renderInstallWidget(res.platform);
        } else {
          renderInstallWidget();
        }
      }
    });

    window.addEventListener('duffs:pwa-state', () => {
      if (dialog.open) renderInstallWidget();
    });

    // Keyboard navigation between slides
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' && step < SLIDES.length - 1) {
        step++;
        renderSlide();
      } else if (e.key === 'ArrowLeft' && step > 0) {
        step--;
        renderSlide();
      }
    });

    // Touch swipe support on mobile / PWA
    let touchStartX = 0;
    let touchStartY = 0;
    stageEl.addEventListener('touchstart', (e) => {
      if (!e.touches || e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    stageEl.addEventListener('touchend', (e) => {
      if (!e.changedTouches || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0 && step < SLIDES.length - 1) {
          step++;
          renderSlide();
        } else if (dx > 0 && step > 0) {
          step--;
          renderSlide();
        }
      }
    }, { passive: true });

    // Subtle "Site Guide" re-open link in the footer on all pages
    const footerLinks = document.querySelector('.site-footer .footer-links');
    if (footerLinks && !document.getElementById('footer-tour-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'footer-tour-btn';
      btn.className = 'footer-guide-btn';
      btn.textContent = 'Site Guide';
      btn.addEventListener('click', () => openTour(0));
      const topLink = footerLinks.querySelector('a[href="#top"]');
      if (topLink) footerLinks.insertBefore(btn, topLink);
      else footerLinks.appendChild(btn);
    }

    // Expose globally so Search can launch the guide too
    window.openDuffsTour = openTour;

    // Auto-show on first visit (or anytime ?tour=1 is in the URL for previewing)
    const params = new URLSearchParams(window.location.search);
    const forceTour = params.get('tour') === '1';
    if (forceTour || !hasSeenTour()) {
      window.setTimeout(() => {
        // Avoid colliding if another modal (like Search or Lightbox) is already open
        if (!document.querySelector('dialog[open]')) {
          openTour(0);
        }
      }, forceTour ? 120 : 450);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTour);
  } else {
    initTour();
  }
})();
