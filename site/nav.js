(() => {
  'use strict';

  const SITE_NAV = [
    {
      id: 'charter',
      file: 'index.html',
      label: 'The Charter',
      shortLabel: 'Charter',
      href: './index.html',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M9 8h6M9 12h6M9 16h4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
      items: [
        {
          label: 'Trip Itinerary',
          href: './index.html#itinerary',
          desc: 'May 23–24 schedule & calendar',
          children: [
            { label: 'The Pre-Game', href: './index.html#pre-game', desc: 'Sun · Exhibition, banquet & after dark' },
            { label: 'The Main Event', href: './index.html#main-event', desc: 'Mon · Lowlands, Highlands & scorecards' }
          ]
        },
        { label: 'What’s at Stake', href: './index.html#stakes', desc: 'Lord of the Duffs & Duffle Pig' },
        { label: 'Essentials to Pack', href: './index.html#packing', desc: 'Synced attendee checklist' },
        { label: 'Lodging & Carpools', href: './index.html#lodging', desc: 'Cabin capacity & ride board' }
      ]
    },
    {
      id: 'field',
      file: 'attendees.html',
      label: 'The Field',
      shortLabel: 'Field',
      href: './attendees.html',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M3.5 19.5c.6-3.3 2.7-5 5.5-5s4.9 1.7 5.5 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="16.8" cy="9.2" r="2.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.8 14.8c2.1.3 3.8 1.7 4.4 4.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
      items: [
        { label: 'Confirmed Field', href: './attendees.html#roster', desc: 'Live roster, headshots & bios' },
        { label: 'Payment Tracker', href: './attendees.html#payments', desc: 'Entry, lodging & SWAG balances' },
        { label: '2027 Bluffs Book', href: './attendees.html#picks', desc: 'Bragging-rights props & crowd odds' },
        { label: '2027 Carpool Board', href: './attendees.html#carpools', desc: 'Volunteer drivers & open seats' }
      ]
    },
    {
      id: 'swag',
      file: 'swag.html',
      label: 'The SWAG',
      shortLabel: 'SWAG',
      href: './swag.html',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h16v10a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5v-10Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M3 6.5h18v3H3v-3Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M12 6.5v14.5M12 6.5C12 4.3 10.3 3 8.8 3 7.5 3 6.8 3.9 6.8 4.9c0 1.1 1 1.6 2.7 1.6H12Zm0 0c0-2.2 1.7-3.5 3.2-3.5 1.3 0 2 .9 2 1.9 0 1.1-1 1.6-2.7 1.6H12Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      items: [
        { label: '2027 Included Kit', href: './swag.html#included', desc: 'Ball, sticker, tees & metal marker' },
        { label: '2027 SWAG Poll', href: './swag.html#poll', desc: 'Vote on paid SWAG & marker upgrade' },
        { label: 'Past Kits (’23–’26)', href: './swag.html#kits', desc: 'Historical complimentary kit vault' },
        { label: 'Past Paid SWAG', href: './swag.html#paid', desc: 'YETI koozie, golf towel & markers' }
      ]
    },
    {
      id: 'history',
      file: 'history.html',
      label: 'The History',
      shortLabel: 'History',
      href: './history.html',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0V4Z" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M7 6H4.5a1.5 1.5 0 0 0 0 3H7M17 6h2.5a1.5 1.5 0 0 1 0 3H17M12 13v4M8.5 20h7M10 17h4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      items: [
        { label: 'Evolution (2022–2027)', href: './history.html#evolution', desc: 'Year-by-year milestones & SWAG link' },
        { label: 'Past Lords of the Duffs', href: './history.html#champions', desc: 'Roll of Honor portraits & crests' },
        { label: 'Booby Prize & Duffle Pig', href: './history.html#trophy-case', desc: 'Trophy case & Duffer McSwine' },
        { label: 'Full Leaderboards', href: './history.html#scoreboards', desc: 'Hole-by-hole Squabbit scorebooks' },
        { label: 'All-Time Records', href: './history.html#records', desc: 'Hall of Glory & Infamy' },
        { label: 'Bluffs House of Horrors', href: './history.html#horrors', desc: 'Hardest holes & blowup hall' },
        { label: 'Career Leaderboard', href: './history.html#career', desc: 'Multi-year standings' },
        { label: 'Photo Archive', href: './history.html#photos', desc: 'Highlights & Google Photos albums' }
      ]
    },
    {
      id: 'founders',
      file: 'founders.html',
      label: 'The Founders',
      shortLabel: 'Founders',
      href: './founders.html',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.5 5.1 5.6.8-4.05 3.95.96 5.6L12 16.3 7 18.95l.96-5.6L3.9 9.4l5.6-.8L12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>',
      items: [
        { label: 'Origin Story (2022)', href: './founders.html#origin', desc: 'Red Wing Brewery & Original Six' },
        { label: 'Creed & Articles', href: './founders.html#creed', desc: 'Official motto & Order bylaws' },
        { label: 'Hall of Founders', href: './founders.html#founders', desc: 'Ceremonial portraits & dossiers' },
        { label: 'Race to Break 100', href: './founders.html#race-to-99', desc: 'Kurt vs. Doug vs. Bad Peter' },
        { label: 'The Founders Cup', href: './founders.html#founders-cup', desc: 'Head-to-head & Back-18 Index' },
        { label: 'Iron Duff Matrix', href: './founders.html#iron-duffs', desc: '2022–2027 attendance streaks' },
        { label: 'Skunkworks Crests', href: './founders.html#crests', desc: 'Official logos (2023–2027)' }
      ]
    }
  ];

  const MENU_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>';
  const CHEVRON_ICON = '<svg class="nav-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const SEARCH_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><line x1="16.65" y1="16.65" x2="21" y2="21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

  function getCurrentFile() {
    const raw = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (!raw || raw === 'index' || raw === 'index.html') return 'index.html';
    return raw.endsWith('.html') ? raw : `${raw}.html`;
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

  // Handle clicking a link that targets a hash on the CURRENT page smoothly
  function navigateOrScroll(href, onAfter) {
    const currentFile = getCurrentFile();
    const parts = String(href || '').split('#');
    const targetFileRaw = (parts[0] || '').split('/').pop().toLowerCase() || 'index.html';
    const targetFile = targetFileRaw.endsWith('.html') ? targetFileRaw : `${targetFileRaw}.html`;
    const hash = parts[1] ? `#${parts[1]}` : '';

    if (targetFile === currentFile && hash) {
      if (typeof onAfter === 'function') onAfter();
      if (window.location.hash !== hash) {
        window.location.hash = hash;
      }
      // On attendees.html, tabs live inside #roster — scroll cleanly to #roster
      const directEl = document.getElementById(parts[1]);
      const scrollTarget = directEl || (currentFile === 'attendees.html' ? document.getElementById('roster') : null);
      if (scrollTarget) {
        requestAnimationFrame(() => {
          scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      return true;
    }
    return false;
  }

  // ---------- 1. Desktop Hover / Click Dropdowns on .site-nav ----------
  function initDesktopDropdowns() {
    const navInner = document.querySelector('.site-nav-inner');
    if (!navInner) return;

    const currentFile = getCurrentFile();
    const byFile = Object.fromEntries(SITE_NAV.map((p) => [p.file, p]));
    const openGroups = new Set();

    function closeAll(exceptEl) {
      navInner.querySelectorAll('.nav-group.is-open').forEach((g) => {
        if (g !== exceptEl) {
          g.classList.remove('is-open');
          const toggle = g.querySelector('.nav-dd-toggle');
          if (toggle) toggle.setAttribute('aria-expanded', 'false');
        }
      });
    }

    Array.from(navInner.querySelectorAll(':scope > a')).forEach((link) => {
      if (link.classList.contains('nav-brand-logo')) return;
      const hrefFileRaw = (link.getAttribute('href') || '').split('#')[0].split('/').pop().toLowerCase() || 'index.html';
      const hrefFile = hrefFileRaw.endsWith('.html') ? hrefFileRaw : `${hrefFileRaw}.html`;
      const page = byFile[hrefFile];
      if (!page || !page.items || !page.items.length) return;

      const group = document.createElement('div');
      group.className = 'nav-group';
      if (page.file === currentFile) group.classList.add('is-current');

      link.parentNode.insertBefore(group, link);
      group.appendChild(link);

      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'nav-dd-toggle';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', `${page.label} sections`);
      toggle.innerHTML = CHEVRON_ICON;
      group.appendChild(toggle);

      const menu = document.createElement('div');
      menu.className = 'nav-dropdown';
      menu.setAttribute('role', 'menu');
      menu.innerHTML = `
        <div class="nav-dd-head">
          <span>${escapeHtml(page.label)}</span>
          <a class="nav-dd-all" href="${escapeHtml(page.href)}">Overview &rarr;</a>
        </div>
        <ul class="nav-dd-list" role="list">
          ${page.items.map((item) => `
            <li${item.children && item.children.length ? ' class="nav-dd-has-children"' : ''}>
              <a class="nav-dd-link" href="${escapeHtml(item.href)}" role="menuitem">
                <strong>${escapeHtml(item.label)}</strong>
                <span>${escapeHtml(item.desc)}</span>
              </a>
              ${item.children && item.children.length ? `
                <ul class="nav-dd-sublist" role="list">
                  ${item.children.map((sub) => `
                    <li>
                      <a class="nav-dd-link nav-dd-sublink" href="${escapeHtml(sub.href)}" role="menuitem">
                        <strong>${escapeHtml(sub.label)}</strong>
                        <span>${escapeHtml(sub.desc)}</span>
                      </a>
                    </li>
                  `).join('')}
                </ul>
              ` : ''}
            </li>
          `).join('')}
        </ul>
      `;
      group.appendChild(menu);
      openGroups.add(group);

      let hoverCloseTimer = null;
      const isDesktop = () => window.matchMedia('(min-width: 960px)').matches;

      group.addEventListener('mouseenter', () => {
        if (!isDesktop()) return;
        if (hoverCloseTimer) {
          window.clearTimeout(hoverCloseTimer);
          hoverCloseTimer = null;
        }
        closeAll(group);
        group.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
      });

      group.addEventListener('mouseleave', () => {
        if (!isDesktop()) return;
        hoverCloseTimer = window.setTimeout(() => {
          group.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
        }, 140);
      });

      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const willOpen = !group.classList.contains('is-open');
        closeAll(group);
        group.classList.toggle('is-open', willOpen);
        toggle.setAttribute('aria-expanded', String(willOpen));
      });

      menu.addEventListener('click', (e) => {
        const a = e.target.closest('a[href]');
        if (!a) return;
        const handled = navigateOrScroll(a.getAttribute('href'), () => closeAll(null));
        if (handled) e.preventDefault();
        else closeAll(null);
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.nav-group')) closeAll(null);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAll(null);
    });
  }

  // ---------- 2. Slide-Out Full-App Navigation Drawer ----------
  let drawerEl = null;
  let backdropEl = null;
  let lastTriggerEl = null;

  function buildDrawer() {
    if (drawerEl) return drawerEl;
    const currentFile = getCurrentFile();

    backdropEl = document.createElement('div');
    backdropEl.className = 'nav-drawer-backdrop';
    backdropEl.hidden = true;
    document.body.appendChild(backdropEl);

    drawerEl = document.createElement('aside');
    drawerEl.id = 'duffs-nav-drawer';
    drawerEl.className = 'nav-drawer';
    drawerEl.setAttribute('role', 'dialog');
    drawerEl.setAttribute('aria-modal', 'true');
    drawerEl.setAttribute('aria-label', 'Full site navigation');
    drawerEl.hidden = true;

    const sectionsHtml = SITE_NAV.map((page) => {
      const isCur = page.file === currentFile;
      return `
        <section class="drawer-section${isCur ? ' is-current' : ''}">
          <div class="drawer-section-head">
            <a class="drawer-page-link" href="${escapeHtml(page.href)}">
              <span class="drawer-page-icon">${page.icon}</span>
              <strong>${escapeHtml(page.label)}</strong>
              ${isCur ? '<span class="drawer-here-pill">Here</span>' : ''}
            </a>
          </div>
          <ul class="drawer-subgrid" role="list">
            ${page.items.map((item) => {
              if (item.children && item.children.length) {
                return `
                  <li class="drawer-parent-block">
                    <a class="drawer-sublink drawer-sublink-parent" href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>
                    <ul class="drawer-nested-list" role="list">
                      ${item.children.map((sub) => `
                        <li><a class="drawer-sublink drawer-sublink-child" href="${escapeHtml(sub.href)}">&rdsh; ${escapeHtml(sub.label)}</a></li>
                      `).join('')}
                    </ul>
                  </li>
                `;
              }
              return `
                <li>
                  <a class="drawer-sublink" href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>
                </li>
              `;
            }).join('')}
          </ul>
        </section>
      `;
    }).join('');

    drawerEl.innerHTML = `
      <div class="drawer-header">
        <div class="drawer-brand">
          <img src="./images/duffs-logo-440.webp" width="56" height="32" alt="">
          <div>
            <span class="drawer-eyebrow">Order of the Duffs</span>
            <strong>Site Directory</strong>
          </div>
        </div>
        <button type="button" class="drawer-close" data-drawer-close aria-label="Close menu">&times;</button>
      </div>

      <div class="drawer-search-wrap">
        <button type="button" class="drawer-search-btn" data-drawer-search>
          ${SEARCH_ICON}
          <span>Search courses, players, carpools, fees…</span>
        </button>
      </div>

      <div class="drawer-body">
        ${sectionsHtml}
      </div>

      <div class="drawer-footer">
        <button type="button" class="drawer-foot-btn is-gold" data-drawer-auth>Duff Sign In / Account</button>
        <button type="button" class="drawer-foot-btn" data-drawer-guide>Site Guide</button>
      </div>
    `;

    document.body.appendChild(drawerEl);

    backdropEl.addEventListener('click', closeDrawer);
    drawerEl.querySelector('[data-drawer-close]').addEventListener('click', closeDrawer);

    drawerEl.querySelector('[data-drawer-search]').addEventListener('click', () => {
      closeDrawer();
      if (typeof window.openDuffsSearch === 'function') window.openDuffsSearch('');
    });

    drawerEl.querySelector('[data-drawer-auth]').addEventListener('click', () => {
      closeDrawer();
      if (window.DUFFS_AUTH && typeof window.DUFFS_AUTH.openModal === 'function') {
        window.DUFFS_AUTH.openModal();
      }
    });

    drawerEl.querySelector('[data-drawer-guide]').addEventListener('click', () => {
      closeDrawer();
      if (typeof window.openDuffsTour === 'function') {
        window.openDuffsTour(0);
      }
    });

    drawerEl.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a) return;
      const handled = navigateOrScroll(a.getAttribute('href'), closeDrawer);
      if (handled) e.preventDefault();
      else closeDrawer();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawerEl && !drawerEl.hidden) {
        closeDrawer();
      }
    });

    function syncDrawerAuthLabel() {
      const btn = drawerEl.querySelector('[data-drawer-auth]');
      if (!btn) return;
      const user = window.DUFFS_AUTH && typeof window.DUFFS_AUTH.getUser === 'function'
        ? window.DUFFS_AUTH.getUser()
        : null;
      btn.textContent = user ? `Account · ${user.firstName || user.name}` : 'Duff Sign In';
    }
    syncDrawerAuthLabel();
    if (window.DUFFS_AUTH && typeof window.DUFFS_AUTH.onChange === 'function') {
      window.DUFFS_AUTH.onChange(syncDrawerAuthLabel);
    }

    return drawerEl;
  }

  function openDrawer(triggerEl) {
    buildDrawer();
    lastTriggerEl = triggerEl || document.activeElement;
    backdropEl.hidden = false;
    drawerEl.hidden = false;
    document.body.classList.add('nav-drawer-open');
    requestAnimationFrame(() => {
      backdropEl.classList.add('is-open');
      drawerEl.classList.add('is-open');
      const closeBtn = drawerEl.querySelector('[data-drawer-close]');
      if (closeBtn) closeBtn.focus();
    });
    updateMenuButtons(true);
  }

  function closeDrawer() {
    if (!drawerEl || drawerEl.hidden) return;
    backdropEl.classList.remove('is-open');
    drawerEl.classList.remove('is-open');
    document.body.classList.remove('nav-drawer-open');
    updateMenuButtons(false);
    window.setTimeout(() => {
      if (!drawerEl.classList.contains('is-open')) {
        drawerEl.hidden = true;
        backdropEl.hidden = true;
      }
    }, 240);
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      try { lastTriggerEl.focus(); } catch (_) {}
    }
  }

  function updateMenuButtons(isOpen) {
    document.querySelectorAll('[data-drawer-toggle]').forEach((btn) => {
      btn.setAttribute('aria-expanded', String(isOpen));
      btn.classList.toggle('is-active', isOpen);
    });
  }

  // ---------- 3. Native-App Mobile Bottom Tab Bar (< 960px) ----------
  function initMobileBottomBar() {
    const currentFile = getCurrentFile();
    const bar = document.createElement('nav');
    bar.className = 'mobile-tab-bar';
    bar.setAttribute('aria-label', 'App navigation');

    const tabsHtml = SITE_NAV.map((p) => {
      const active = p.file === currentFile;
      return `
        <a class="mtb-item${active ? ' is-active' : ''}" href="${escapeHtml(p.href)}"${active ? ' aria-current="page"' : ''}>
          <span class="mtb-icon">${p.icon}</span>
          <span class="mtb-label">${escapeHtml(p.shortLabel)}</span>
        </a>
      `;
    }).join('');

    bar.innerHTML = `
      ${tabsHtml}
      <button type="button" class="mtb-item mtb-menu-btn" data-drawer-toggle aria-controls="duffs-nav-drawer" aria-expanded="false">
        <span class="mtb-icon">${MENU_ICON}</span>
        <span class="mtb-label">Menu</span>
      </button>
    `;

    document.body.appendChild(bar);
    document.body.classList.add('has-mobile-tab-bar');

    bar.querySelector('[data-drawer-toggle]').addEventListener('click', (e) => {
      if (drawerEl && !drawerEl.hidden && drawerEl.classList.contains('is-open')) {
        closeDrawer();
      } else {
        openDrawer(e.currentTarget);
      }
    });
  }

  // ---------- 4. Live Scrollspy for .jump-nav ----------
  function initJumpNavScrollspy() {
    const jumpNav = document.querySelector('.jump-nav');
    if (!jumpNav) return;

    const links = Array.from(jumpNav.querySelectorAll('a[href^="#"]'));
    if (!links.length) return;

    const targets = links
      .map((a) => {
        const id = a.getAttribute('href').slice(1);
        const el = id ? document.getElementById(id) : null;
        return el ? { a, el, id } : null;
      })
      .filter(Boolean);

    if (!targets.length) return;

    let activeId = '';

    function setActive(id) {
      if (!id || id === activeId) return;
      activeId = id;
      let activeLink = null;
      targets.forEach((t) => {
        const match = t.id === id;
        t.a.classList.toggle('is-active', match);
        if (match) {
          t.a.setAttribute('aria-current', 'location');
          activeLink = t.a;
        } else {
          t.a.removeAttribute('aria-current');
        }
      });

      // Keep active pill centered on single-row horizontal mobile strip
      if (activeLink && !window.matchMedia('(min-width: 960px)').matches) {
        const scroller = jumpNav.querySelector('.jump-nav-inner');
        if (scroller && scroller.scrollWidth > scroller.clientWidth + 4) {
          const targetLeft = activeLink.offsetLeft - (scroller.clientWidth / 2) + (activeLink.offsetWidth / 2);
          scroller.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
        }
      }
    }

    function computeActiveFromScroll() {
      const offset = window.matchMedia('(min-width: 960px)').matches ? 150 : 120;
      let current = targets[0].id;
      for (const t of targets) {
        const rect = t.el.getBoundingClientRect();
        if (rect.top <= offset) {
          current = t.id;
        } else {
          break;
        }
      }
      setActive(current);
    }

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        computeActiveFromScroll();
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    computeActiveFromScroll();
  }

  function init() {
    initDesktopDropdowns();
    initMobileBottomBar();
    initJumpNavScrollspy();
    window.openDuffsNavDrawer = openDrawer;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
