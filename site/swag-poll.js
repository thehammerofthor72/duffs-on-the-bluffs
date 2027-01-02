(() => {
  'use strict';

  // =========================================================================
  // 2027 PAID SWAG & BALL MARKER UPGRADE POLL
  // Add future paid SWAG contenders to PAID_SWAG_CONTENDERS below — the UI,
  // lightbox galleries, live tally bars, and voter table adapt automatically.
  // =========================================================================

  const DIVOT_STYLE_OPTIONS = [
    { value: 'full', label: 'Full Crest' },
    { value: 'six', label: 'Stylized “6”' },
    { value: 'either', label: 'Either' }
  ];

  const PAID_SWAG_CONTENDERS = [
    {
      id: 'diecut_divot',
      title: 'Custom Die-Cut Enamel Divot Tool',
      badge: 'GS-JJ Custom Cut · 2 Styles',
      priceTag: '~$18 / ea',
      desc: 'Metal divot repair tool die-cut to either the full 2027 crest or the stylized “6” icon with hard-enamel detailing and tapered prongs. Hover & click either half above—or tap Either in the center. Designs shown are mockups and subject to change.',
      image: './images/swag-poll-diecut-divot-split-v2.jpg',
      alt: 'Split studio view comparing the Full Crest and Stylized 6 custom die-cut gold hard-enamel 2027 Duffs on the Bluffs divot repair tools on pine turf.',
      splitMedia: {
        left: {
          value: 'full',
          label: 'Full Crest',
          image: './images/swag-poll-diecut-divot.jpg',
          alt: 'Full 2027 Crest custom die-cut enamel divot repair tool on pine turf.'
        },
        right: {
          value: 'six',
          label: 'Stylized “6”',
          image: './images/swag-poll-diecut-divot-six-v2.jpg',
          alt: 'Stylized 6 lipped-out putt custom die-cut enamel divot repair tool on pine turf.'
        }
      },
      subOptions: DIVOT_STYLE_OPTIONS,
      gallery: [
        {
          src: './images/swag-poll-diecut-divot-split-v2.jpg',
          caption: '2027 Paid SWAG Contender · Split comparison of Full Crest vs. Stylized “6” die-cut divot tools (~$18/unit · mockups, subject to change).',
          alt: 'Split comparison of Full Crest and Stylized 6 die-cut divot tools on pine turf.'
        },
        {
          src: './images/swag-poll-diecut-divot.jpg',
          caption: '2027 Paid SWAG Contender · Full 2027 Crest custom die-cut enamel divot tool (~$18/unit · mockup, subject to change).',
          alt: 'Full 2027 Crest custom die-cut gold hard-enamel divot tool on pine turf.'
        },
        {
          src: './images/swag-poll-diecut-divot-six-v2.jpg',
          caption: '2027 Paid SWAG Contender · Stylized “6” lipped-out putt custom die-cut enamel divot tool (~$18/unit · mockup, subject to change).',
          alt: 'Stylized 6 custom die-cut gold hard-enamel divot tool on pine turf.'
        },
        {
          src: './images/swag-poll-diecut-divot-proof.jpg',
          caption: '2027 Paid SWAG Contender · Catalog proof showing ergonomic shoulder and tapered prongs (~$18/unit · mockup, subject to change).',
          alt: 'Catalog proof of custom die-cut 2027 Duffs on the Bluffs divot repair tool.'
        }
      ]
    },
    {
      id: 'golf_hat',
      title: 'Custom Embroidered Golf Hat',
      badge: 'Embroidered Cap',
      priceTag: '~$32 / ea',
      desc: 'Structured golf cap featuring custom embroidery of the 2027 Duffs on the Bluffs 6 crest. Design and colors shown are a mockup and subject to change.',
      image: './images/swag-poll-hat.jpg',
      alt: 'Custom embroidered 2027 Duffs on the Bluffs golf cap mockup resting on pine putting turf.',
      gallery: [
        {
          src: './images/swag-poll-hat.jpg',
          caption: '2027 Paid SWAG Contender · Custom embroidered 2027 Duffs on the Bluffs golf hat (~$32/unit · design & colors are a mockup and subject to change).',
          alt: 'Custom embroidered 2027 Duffs on the Bluffs golf cap mockup on pine turf.'
        }
      ]
    },
    {
      id: 'golf_polo',
      title: 'Custom Embroidered Golf Polo',
      badge: 'Performance Apparel',
      priceTag: '~$35 / ea',
      desc: 'Moisture-wicking performance golf polo with left-chest embroidery of the 2027 crest. Design and colors shown are a mockup and subject to change.',
      image: './images/swag-poll-polo.jpg',
      alt: 'Custom embroidered 2027 Duffs on the Bluffs performance golf polo mockup on pine turf.',
      gallery: [
        {
          src: './images/swag-poll-polo.jpg',
          caption: '2027 Paid SWAG Contender · Custom embroidered 2027 Duffs on the Bluffs performance golf polo (~$35/unit · design & colors are a mockup and subject to change).',
          alt: 'Custom embroidered 2027 Duffs on the Bluffs performance golf polo mockup on pine turf.'
        }
      ]
    },
    {
      id: 'lowball_glass',
      title: 'Laser-Etched Lowball Glass',
      badge: '11oz Crystal Rocks',
      priceTag: '~$10 / ea',
      desc: 'Heavy-base whiskey rocks glass permanently laser-etched with the 2027 Invitational crest. Design shown is a mockup and subject to change.',
      image: './images/swag-poll-glass.jpg',
      alt: 'Heavy-base crystal whiskey lowball rocks glass laser-etched with the 2027 Duffs on the Bluffs Invitational crest.',
      gallery: [
        {
          src: './images/swag-poll-glass.jpg',
          caption: '2027 Paid SWAG Contender · Laser-etched 11oz lowball glass with the 2027 crest (~$10/unit · design shown is a mockup and subject to change).',
          alt: 'Laser-etched 2027 Duffs on the Bluffs crystal lowball rocks glass.'
        }
      ]
    },
    {
      id: 'bag_tag_etched',
      title: 'Personalized Etched Metal Bag Tag',
      badge: 'Logo + Your Name',
      priceTag: '~$6.70 / ea',
      desc: 'Brushed anodized aluminum bag tag with flexible plastic loop strap, laser-etched with the 2027 crest and each Duff’s name. Design shown is a mockup and subject to change.',
      image: './images/swag-poll-bagtag-etched.jpg?v=2',
      alt: 'Brushed dark anodized aluminum golf bag tag with left-edge slot and clear plastic loop strap, laser-etched with the 2027 Duffs on the Bluffs crest and Jeff Helget name on pine turf.',
      gallery: [
        {
          src: './images/swag-poll-bagtag-etched.jpg?v=2',
          caption: '2027 Paid SWAG Contender · Personalized laser-etched aluminum bag tag with plastic loop strap, 2027 crest & each Duff’s name (~$6.70/unit · mockup, subject to change).',
          alt: 'Personalized laser-etched aluminum 2027 Duffs on the Bluffs golf bag tag with clear plastic loop strap on pine turf.'
        }
      ]
    },
    {
      id: 'bag_tag_enamel',
      title: 'Enamel & Leather Golf Bag Tag',
      badge: 'Metal Enamel · Non-Personalized',
      priceTag: '~$20 / ea',
      desc: 'Heavy metal bag tag with full-color hard-enamel 2027 crest plate and leather buckle strap (not personalized). Design shown is a mockup and subject to change.',
      image: './images/swag-poll-bagtag.jpg',
      alt: 'Brushed antique-gold metal and cream enamel 2027 Duffs on the Bluffs golf bag tag with espresso leather buckle strap on pine turf.',
      gallery: [
        {
          src: './images/swag-poll-bagtag.jpg',
          caption: '2027 Paid SWAG Contender · Metal & hard-enamel golf bag tag with leather strap (~$20/unit · non-personalized · design shown is a mockup and subject to change).',
          alt: 'Custom 2027 Duffs on the Bluffs metal enamel golf bag tag with leather strap on pine turf.'
        }
      ]
    }
  ];

  const PAID_SKIP_OPTION = {
    id: 'skip',
    label: 'Skip Optional Paid SWAG',
    sub: 'The included 2027 kit is plenty for me'
  };

  const BALL_SLEEVE_CARDS = [
    {
      value: 'single',
      title: '1 Included Golf Ball',
      priceTag: 'Included in $10 Entry',
      badge: 'Standard Kit',
      desc: 'One custom-printed 2027 Duffs on the Bluffs 6 commemorative golf ball — already included in your entry fee.',
      image: './images/swag-poll-ball-single.jpg?v=2',
      alt: 'Single commemorative white golf ball printed with the 2027 Duffs on the Bluffs 6 crest on pine turf.',
      zoomIndex: 0,
      isUpgrade: false
    },
    {
      value: 'sleeve',
      title: 'Sleeve of 3 Logo Balls',
      priceTag: 'Upgrade · +$6 / person',
      badge: '2 Extra Balls · +$6',
      desc: 'Upgrade your included single ball to a full sleeve of 3 commemorative 2027 logo balls (+$6 added to your 2027 balance).',
      image: './images/swag-poll-ball-sleeve.jpg?v=2',
      alt: 'Three commemorative white golf balls printed with the 2027 Duffs on the Bluffs 6 crest arranged on pine turf.',
      zoomIndex: 1,
      isUpgrade: true
    }
  ];

  const BALL_COMPARE_GALLERY = [
    {
      src: './images/swag-poll-ball-single.jpg?v=2',
      caption: 'Included in $10 Entry · 1 commemorative 2027 Duffs on the Bluffs 6 golf ball.',
      alt: 'Single commemorative 2027 Duffs on the Bluffs 6 golf ball on pine turf.'
    },
    {
      src: './images/swag-poll-ball-sleeve.jpg?v=2',
      caption: 'Optional Upgrade (+$6/person) · Full sleeve of 3 commemorative 2027 Duffs on the Bluffs 6 golf balls.',
      alt: 'Sleeve of three commemorative 2027 Duffs on the Bluffs 6 golf balls on pine turf.'
    }
  ];

  const MARKER_CARDS = [
    {
      value: 'no',
      title: 'Standard Round Marker',
      priceTag: 'Included · ~$4.50/ea',
      badge: 'Current Included',
      desc: 'Smooth brushed-silver round metal marker with glossy center inlay — already included in the $10 entry fee.',
      image: './images/swag-marker-2027.jpg',
      alt: 'Standard round smooth brushed-silver 2027 Duffs on the Bluffs ball marker.',
      zoomIndex: 0,
      zoomCount: 1,
      isUpgrade: false
    },
    {
      value: 'diecut_full',
      title: 'Full 2027 Crest Die-Cut',
      priceTag: 'Upgrade A · ~+$1/person',
      badge: '~$5.48/ea · Contoured Crest',
      desc: 'Hard-enamel gold metalwork contoured closely around the full 2027 Duffs on the Bluffs crest. Mockup, subject to change.',
      image: './images/swag-poll-diecut-marker.jpg',
      alt: 'Custom die-cut full 2027 Duffs on the Bluffs gold hard-enamel ball marker on pine turf.',
      zoomIndex: 1,
      zoomCount: 2,
      isUpgrade: true
    },
    {
      value: 'diecut_six',
      title: 'Contoured “6” Icon',
      priceTag: 'Upgrade B · ~+$1/person',
      badge: '~$5.48/ea · Lipped-Out “6”',
      desc: 'Compact gold hard-enamel marker die-cut strictly around the stylized lipped-out putting-cup “6”. Mockup, subject to change.',
      image: './images/swag-poll-six-marker.jpg',
      alt: 'Custom contoured 6 lipped-out putt gold hard-enamel ball marker on pine turf.',
      zoomIndex: 3,
      zoomCount: 2,
      isUpgrade: true
    }
  ];

  const MARKER_EITHER_OPTION = {
    value: 'depends',
    label: 'Either Die-Cut Works (~+$1/person)',
    sub: 'Down to upgrade — happy with whichever contoured design wins'
  };

  const MARKER_COMPARE_GALLERY = [
    {
      src: './images/swag-marker-2027.jpg',
      caption: 'Current Included Marker · Standard round smooth brushed-silver metal ball marker with glossy center inlay (~$4.50/unit, included in $10 entry).',
      alt: 'Smooth brushed-silver round metal 2027 Duffs on the Bluffs ball marker.'
    },
    {
      src: './images/swag-poll-diecut-marker.jpg',
      caption: 'Upgrade Option A · Custom die-cut full 2027 crest hard-enamel gold ball marker (~$5.48/unit, ~+$1 extra per person).',
      alt: 'Custom die-cut full 2027 Duffs on the Bluffs gold hard-enamel ball marker on pine turf.'
    },
    {
      src: './images/swag-poll-diecut-marker-proof.jpg',
      caption: 'Upgrade Option A · GS-JJ style flat catalog proof of the custom die-cut full 2027 crest ball marker (~+$1/person).',
      alt: 'Catalog proof of custom die-cut full 2027 Duffs on the Bluffs ball marker.'
    },
    {
      src: './images/swag-poll-six-marker.jpg',
      caption: 'Upgrade Option B · Custom contoured “6” lipped-out putt hard-enamel gold ball marker (~$5.48/unit, ~+$1 extra per person).',
      alt: 'Custom contoured 6 lipped-out putt gold hard-enamel ball marker on pine turf.'
    },
    {
      src: './images/swag-poll-six-marker-proof.jpg',
      caption: 'Upgrade Option B · GS-JJ style flat catalog proof of the contoured “6” lipped-out putt ball marker (~+$1/person).',
      alt: 'Catalog proof of custom contoured 6 lipped-out putt ball marker.'
    }
  ];

  // Localhost-only preview helpers (strictly disabled on live duffs.app)
  const IS_LOCAL_PREVIEW = window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';
  const LOCAL_VOTES_KEY = 'duffs-swag-poll-local-votes-v1';
  const LOCAL_CONFIG_KEY = 'duffs-swag-poll-local-config-v1';
  const LOCAL_PREVIEW_USERS = [
    { key: 'jeff_helget', name: 'Jeff Helget', firstName: 'Jeff', isChairman: true },
    { key: 'kurt_bonham', name: 'Kurt Bonham', firstName: 'Kurt', isChairman: false },
    { key: 'doug_moll', name: 'Doug Moll', firstName: 'Doug', isChairman: false },
    { key: 'josh_o_connor', name: "Josh O'Connor", firstName: 'Josh', isChairman: false },
    { key: 'caleb_kaihoi', name: 'Caleb Kaihoi', firstName: 'Caleb', isChairman: false },
    { key: 'luke_sullivan', name: 'Luke Sullivan', firstName: 'Luke', isChairman: false }
  ];

  const SAMPLE_LOCAL_VOTES = {
    kurt_bonham: {
      name: 'Kurt Bonham',
      ballSleeve: 'sleeve',
      paidChoices: ['diecut_divot', 'golf_hat', 'lowball_glass', 'bag_tag_etched'],
      divotStyle: 'six',
      markerUpgrade: 'diecut_six',
      idea: 'Custom magnetic towel would be sweet too',
      updatedAt: Date.now() - 86400000 * 2
    },
    doug_moll: {
      name: 'Doug Moll',
      ballSleeve: 'sleeve',
      paidChoices: ['lowball_glass', 'golf_polo'],
      divotStyle: '',
      markerUpgrade: 'diecut_full',
      idea: 'Insulated 6-pack golf bag cooler',
      updatedAt: Date.now() - 86400000 * 1.5
    },
    josh_o_connor: {
      name: "Josh O'Connor",
      ballSleeve: 'sleeve',
      paidChoices: ['golf_hat', 'diecut_divot', 'bag_tag_etched'],
      divotStyle: 'six',
      markerUpgrade: 'diecut_six',
      idea: '',
      updatedAt: Date.now() - 86400000
    },
    caleb_kaihoi: {
      name: 'Caleb Kaihoi',
      ballSleeve: 'single',
      paidChoices: ['golf_polo', 'diecut_divot', 'bag_tag_etched'],
      divotStyle: 'full',
      markerUpgrade: 'depends',
      idea: 'Leather yardage / scorecard holder',
      updatedAt: Date.now() - 43200000
    },
    peter_griffin: {
      name: 'Peter Griffin',
      ballSleeve: 'sleeve',
      paidChoices: ['bag_tag_enamel', 'lowball_glass'],
      divotStyle: '',
      markerUpgrade: 'diecut_full',
      idea: 'Logo golf hat clip',
      updatedAt: Date.now() - 21600000
    },
    luke_sullivan: {
      name: 'Luke Sullivan',
      ballSleeve: 'single',
      paidChoices: ['bag_tag_etched'],
      divotStyle: '',
      markerUpgrade: 'no',
      idea: '',
      updatedAt: Date.now() - 7200000
    }
  };

  let votesMap = {};          // { memberKey: { name, ballSleeve, paidChoices: [...], divotStyle, markerUpgrade, idea, updatedAt } }
  let pollConfig = { locked: false };
  let draftBall = '';         // 'single' | 'sleeve' | ''
  let draftPaid = [];         // Array of selected paid SWAG IDs (or ['skip'])
  let draftDivotStyle = '';   // 'full' | 'six' | 'either' | ''
  let draftMarker = '';
  let draftIdea = '';
  let dirty = false;
  let saving = false;
  let loadedOnce = false;
  let statusMsg = '';
  let statusKind = '';        // 'ok' | 'err' | ''
  let showVoters = false;
  let localMockKey = IS_LOCAL_PREVIEW ? 'jeff_helget' : ''; // '' = guest mode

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

  function getActiveUser() {
    const realUser = window.DUFFS_AUTH && typeof window.DUFFS_AUTH.getUser === 'function'
      ? window.DUFFS_AUTH.getUser()
      : null;
    if (realUser) return realUser;
    if (IS_LOCAL_PREVIEW && localMockKey) {
      return LOCAL_PREVIEW_USERS.find((u) => u.key === localMockKey) || null;
    }
    return null;
  }

  function isUsingLocalSandbox() {
    const realUser = window.DUFFS_AUTH && typeof window.DUFFS_AUTH.getUser === 'function'
      ? window.DUFFS_AUTH.getUser()
      : null;
    return IS_LOCAL_PREVIEW && !realUser;
  }

  function isChairman() {
    const u = getActiveUser();
    return Boolean(u && u.isChairman);
  }

  function readLocalJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeLocalJson(key, val) {
    try {
      if (val === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function normalizePaidChoices(vote) {
    if (!vote || typeof vote !== 'object') return [];
    const validIds = new Set(PAID_SWAG_CONTENDERS.map((c) => c.id));
    validIds.add(PAID_SKIP_OPTION.id);
    let raw = [];
    if (Array.isArray(vote.paidChoices)) {
      raw = vote.paidChoices;
    } else if (typeof vote.paidChoice === 'string' && vote.paidChoice.trim()) {
      raw = vote.paidChoice.split(',').map((s) => s.trim());
    }
    const clean = Array.from(new Set(raw.filter((id) => validIds.has(id))));
    if (clean.includes(PAID_SKIP_OPTION.id)) return [PAID_SKIP_OPTION.id];
    return clean;
  }

  function getDivotStyleLabel(val) {
    if (!val) return '';
    const hit = DIVOT_STYLE_OPTIONS.find((o) => o.value === val);
    return hit ? hit.label : val;
  }

  function getBallChoiceLabel(val) {
    if (!val) return '—';
    if (val === 'sleeve') return 'Sleeve of 3 (+$6)';
    if (val === 'single') return '1 Included Ball';
    return val;
  }

  function hydrateDraft() {
    const user = getActiveUser();
    if (!user) {
      draftBall = '';
      draftPaid = [];
      draftDivotStyle = '';
      draftMarker = '';
      draftIdea = '';
      dirty = false;
      return;
    }
    if (!dirty) {
      const mine = votesMap[user.key];
      draftBall = (mine && mine.ballSleeve) || '';
      draftPaid = normalizePaidChoices(mine);
      draftDivotStyle = (mine && draftPaid.includes('diecut_divot') && mine.divotStyle) || '';
      draftMarker = (mine && mine.markerUpgrade) || '';
      draftIdea = (mine && mine.idea) || '';
    }
  }

  function getSinglePaidLabel(val) {
    if (!val) return '—';
    if (val === PAID_SKIP_OPTION.id) return 'Skip Paid SWAG';
    const hit = PAID_SWAG_CONTENDERS.find((c) => c.id === val);
    return hit ? hit.title : val;
  }

  function formatPaidChoicesSummary(list, divotStyle) {
    if (!Array.isArray(list) || !list.length) return '—';
    if (list.includes(PAID_SKIP_OPTION.id)) return 'Skip Paid SWAG';
    if (list.length === 1) {
      const base = getSinglePaidLabel(list[0]);
      if (list[0] === 'diecut_divot' && divotStyle) {
        return `${base} (${getDivotStyleLabel(divotStyle)})`;
      }
      return base;
    }
    return `${list.length} items selected`;
  }

  function formatPaidChoicesList(list, divotStyle) {
    if (!Array.isArray(list) || !list.length) return '—';
    if (list.includes(PAID_SKIP_OPTION.id)) return 'Skip Paid SWAG';
    return list.map((id) => {
      const base = getSinglePaidLabel(id);
      if (id === 'diecut_divot' && divotStyle) {
        return `${base} (${getDivotStyleLabel(divotStyle)})`;
      }
      return base;
    }).join(', ');
  }

  function getMarkerChoiceLabel(val) {
    if (!val) return '—';
    const normalized = val === 'yes' ? 'diecut_full' : val;
    if (normalized === MARKER_EITHER_OPTION.value) return 'Either Die-Cut (~+$1)';
    const hit = MARKER_CARDS.find((c) => c.value === normalized);
    if (hit) return hit.value === 'no' ? 'Standard Round' : hit.title;
    return val;
  }

  async function fetchPollState() {
    if (isUsingLocalSandbox()) {
      votesMap = readLocalJson(LOCAL_VOTES_KEY, {});
      pollConfig = readLocalJson(LOCAL_CONFIG_KEY, { locked: false });
      loadedOnce = true;
      hydrateDraft();
      render();
      return;
    }

    const dbUrl = getDbUrl();
    if (!dbUrl) {
      loadedOnce = true;
      render();
      return;
    }

    const eventId = encodeURIComponent(getEventId());
    try {
      const res = await fetch(`${dbUrl}/swagPoll/${eventId}.json`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        votesMap = (data && data.votes && typeof data.votes === 'object') ? data.votes : {};
        pollConfig = {
          locked: Boolean(data && data.config && data.config.locked)
        };
      }
    } catch (err) {
      console.warn('Could not load 2027 SWAG poll:', err);
    }

    loadedOnce = true;
    hydrateDraft();
    render();
  }

  async function saveMyVote() {
    const user = getActiveUser();
    if (!user) return;
    if (pollConfig.locked && !user.isChairman) {
      statusKind = 'err';
      statusMsg = 'The 2027 SWAG Poll is locked by the Chairman.';
      render();
      return;
    }
    if (!draftBall && !draftPaid.length && !draftMarker && !draftIdea.trim()) {
      statusKind = 'err';
      statusMsg = 'Pick at least one option before submitting your vote.';
      render();
      return;
    }

    const cleanChoices = Array.isArray(draftPaid) ? [...draftPaid] : [];
    const cleanDivotStyle = cleanChoices.includes('diecut_divot') ? (draftDivotStyle || '') : '';
    const payload = {
      name: user.name,
      ballSleeve: draftBall || '',
      paidChoices: cleanChoices,
      paidChoice: cleanChoices.join(','),
      divotStyle: cleanDivotStyle,
      markerUpgrade: draftMarker || '',
      idea: String(draftIdea || '').trim().slice(0, 140),
      updatedAt: Date.now()
    };

    if (isUsingLocalSandbox()) {
      votesMap[user.key] = payload;
      writeLocalJson(LOCAL_VOTES_KEY, votesMap);
      dirty = false;
      statusKind = 'ok';
      statusMsg = `Vote saved for ${user.name} (local preview sandbox)!`;
      window.dispatchEvent(new CustomEvent('duffs:todo-refresh'));
      render();
      return;
    }

    const auth = window.DUFFS_AUTH;
    if (!auth || typeof auth.dbRequest !== 'function') return;

    saving = true;
    statusMsg = '';
    statusKind = '';
    render();

    try {
      await auth.dbRequest(
        `swagPoll/${encodeURIComponent(getEventId())}/votes/${encodeURIComponent(user.key)}`,
        'PUT',
        payload
      );
      votesMap[user.key] = payload;
      dirty = false;
      saving = false;
      statusKind = 'ok';
      statusMsg = 'Your 2027 SWAG poll vote is locked in!';
      window.dispatchEvent(new CustomEvent('duffs:todo-refresh'));
    } catch (err) {
      saving = false;
      statusKind = 'err';
      statusMsg = `Could not save vote: ${err.message || err}`;
    }
    render();
  }

  async function togglePollLock() {
    if (!isChairman()) return;
    const nextLocked = !pollConfig.locked;

    if (isUsingLocalSandbox()) {
      pollConfig = { locked: nextLocked };
      writeLocalJson(LOCAL_CONFIG_KEY, pollConfig);
      statusKind = 'ok';
      statusMsg = nextLocked ? 'Poll locked (local preview).' : 'Poll unlocked (local preview).';
      render();
      return;
    }

    const auth = window.DUFFS_AUTH;
    if (!auth || typeof auth.dbRequest !== 'function') return;
    saving = true;
    statusMsg = '';
    statusKind = '';
    render();

    try {
      await auth.dbRequest(
        `swagPoll/${encodeURIComponent(getEventId())}/config`,
        'PUT',
        { locked: nextLocked, updatedAt: Date.now() }
      );
      pollConfig = { locked: nextLocked };
      saving = false;
      statusKind = 'ok';
      statusMsg = nextLocked ? '2027 SWAG Poll locked!' : '2027 SWAG Poll reopened for voting!';
    } catch (err) {
      saving = false;
      statusKind = 'err';
      statusMsg = `Could not update poll lock: ${err.message || err}`;
    }
    render();
  }

  function computeTallies() {
    const entries = Object.entries(votesMap || {})
      .filter(([, v]) => v && v.name)
      .map(([key, v]) => ({ key, ...v }));

    const ballCounts = new Map();
    let ballTotal = 0;
    const paidCounts = new Map();
    let paidTotal = 0;
    const divotStyleCounts = new Map();
    let divotStyleTotal = 0;
    const markerCounts = new Map();
    let markerTotal = 0;
    const ideas = [];

    entries.forEach((v) => {
      if (v.ballSleeve === 'single' || v.ballSleeve === 'sleeve') {
        ballCounts.set(v.ballSleeve, (ballCounts.get(v.ballSleeve) || 0) + 1);
        ballTotal++;
      }
      const choices = normalizePaidChoices(v);
      if (choices.length) {
        paidTotal++;
        choices.forEach((id) => {
          paidCounts.set(id, (paidCounts.get(id) || 0) + 1);
        });
        if (choices.includes('diecut_divot') && v.divotStyle) {
          divotStyleCounts.set(v.divotStyle, (divotStyleCounts.get(v.divotStyle) || 0) + 1);
          divotStyleTotal++;
        }
      }
      if (v.markerUpgrade) {
        markerCounts.set(v.markerUpgrade, (markerCounts.get(v.markerUpgrade) || 0) + 1);
        markerTotal++;
      }
      if (v.idea && v.idea.trim()) {
        ideas.push({ key: v.key, name: v.name, idea: v.idea.trim(), updatedAt: v.updatedAt || 0 });
      }
    });

    // Determine leading paid contender (excluding skip)
    let topPaidCount = 0;
    PAID_SWAG_CONTENDERS.forEach((c) => {
      const cnt = paidCounts.get(c.id) || 0;
      if (cnt > topPaidCount) topPaidCount = cnt;
    });
    const leaders = new Set();
    if (topPaidCount > 0) {
      PAID_SWAG_CONTENDERS.forEach((c) => {
        if ((paidCounts.get(c.id) || 0) === topPaidCount) leaders.add(c.id);
      });
    }

    ideas.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    entries.sort((a, b) => a.name.localeCompare(b.name));

    return { entries, ballCounts, ballTotal, paidCounts, paidTotal, divotStyleCounts, divotStyleTotal, markerCounts, markerTotal, leaders, ideas };
  }

  // Lightbox galleries for the Included, Past Kits, and Past Paid sections on swag.html
  const SWAG_STATIC_GALLERIES = {
    '2027': [
      {
        src: './images/swag-balls-2027.jpg?v=2',
        caption: '2027 Included SWAG · Commemorative Duffs on the Bluffs 6 golf ball (optional +$6 for a sleeve of 3).',
        alt: 'Commemorative white golf ball printed with the 2027 Duffs on the Bluffs 6 logo.'
      },
      {
        src: './images/swag-sticker.jpg?v=2',
        caption: '2027 Included SWAG · Contoured die-cut vinyl sticker featuring the 6th Annual crest.',
        alt: 'Die-cut vinyl sticker contoured around the 2027 Duffs on the Bluffs 6 logo.'
      },
      {
        src: './images/swag-tees.jpg?v=2',
        caption: '2027 Included SWAG · ~25 two-color forest-green & gold wooden golf tees.',
        alt: 'Two-color forest-green wooden golf tees printed with gold Duffs on the Bluffs 27 lettering.'
      },
      {
        src: './images/swag-marker-2027.jpg',
        caption: '2027 Included SWAG · Smooth brushed-silver round metal ball marker with glossy center inlay (or vote in Poll 2 to upgrade to custom die-cut).',
        alt: 'Smooth brushed-silver round metal ball marker featuring the 2027 Duffs on the Bluffs 6 logo.'
      }
    ],
    kits: [
      {
        src: './images/swag-archive-2026.jpg',
        caption: '2026 Complimentary Kit (5th Annual · ¡Cinco De Fore!) · Logo ball, die-cut sticker, silver-gray tees & silver-rimmed ball marker.',
        alt: '2026 5th Annual Cinco De Fore complimentary SWAG kit.'
      },
      {
        src: './images/swag-archive-2025.jpg',
        caption: '2025 Complimentary Kit (4th Annual · DOTB4) · Ball, cliffside sticker, crimson-printed birch tees & the debut included metal ball marker.',
        alt: '2025 4th Annual DOTB4 complimentary SWAG kit.'
      },
      {
        src: './images/swag-archive-2024.jpg',
        caption: '2024 Complimentary Kit (3rd Annual) · Flying-divot logo golf ball, die-cut vinyl sticker & glossy forest-green wooden tees.',
        alt: '2024 3rd Annual complimentary SWAG kit.'
      },
      {
        src: './images/swag-archive-2023.jpg',
        caption: '2023 Complimentary Kit (2nd Annual) · Classic 2nd Annual logo golf ball, contoured vinyl sticker & white-and-pine wooden tees.',
        alt: '2023 2nd Annual complimentary SWAG kit.'
      }
    ],
    paid: [
      {
        src: './images/swag-paid-2025-coozie.jpg',
        caption: '2025 Optional Paid SWAG · Deep burgundy matte stainless YETI Colster can koozie laser-engraved with the 4th Annual cliffside crest.',
        alt: '2025 engraved burgundy YETI Colster can koozie.'
      },
      {
        src: './images/swag-paid-2024-towel.jpg',
        caption: '2024 Optional Paid SWAG · Plush forest-green cotton terrycloth golf towel with carabiner clip & white 3rd Annual logo.',
        alt: '2024 forest-green cotton golf towel with white logo.'
      },
      {
        src: './images/swag-paid-2024-marker.jpg',
        caption: '2024 Optional Paid SWAG · Brushed-silver domed metal ball marker (ball markers were optional paid upgrades prior to DOTB4 in 2025).',
        alt: '2024 brushed-silver domed enamel ball marker.'
      }
    ]
  };

  let lightboxList = [];
  let lightboxIdx = 0;

  function initSwagLightbox() {
    const dialog = document.getElementById('swag-lightbox');
    if (!dialog) return;
    const lbImg = document.getElementById('swag-lightbox-img');
    const lbCap = document.getElementById('swag-lightbox-caption');
    const lbClose = document.getElementById('swag-lightbox-close');
    const lbPrev = document.getElementById('swag-lightbox-prev');
    const lbNext = document.getElementById('swag-lightbox-next');

    function showPhoto(idx) {
      if (!lightboxList.length || !lbImg || !lbCap) return;
      lightboxIdx = (idx + lightboxList.length) % lightboxList.length;
      const item = lightboxList[lightboxIdx];
      lbImg.src = item.src;
      lbImg.alt = item.alt || '';
      lbCap.textContent = item.caption || '';
      const single = lightboxList.length <= 1;
      if (lbPrev) lbPrev.hidden = single;
      if (lbNext) lbNext.hidden = single;
    }

    function openList(list, idx) {
      if (!Array.isArray(list) || !list.length) return;
      lightboxList = list;
      showPhoto(idx || 0);
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }

    function close() {
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
      else dialog.removeAttribute('open');
    }

    window.DUFFS_SWAG_LIGHTBOX = openList;

    if (lbClose) lbClose.addEventListener('click', close);
    if (lbPrev) lbPrev.addEventListener('click', () => showPhoto(lightboxIdx - 1));
    if (lbNext) lbNext.addEventListener('click', () => showPhoto(lightboxIdx + 1));
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) close();
    });
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); showPhoto(lightboxIdx - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); showPhoto(lightboxIdx + 1); }
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-swag-group]');
      if (!btn) return;
      const list = SWAG_STATIC_GALLERIES[btn.dataset.swagGroup];
      if (list) openList(list, Number(btn.dataset.swagIndex || 0));
    });
  }

  function openGallery(list, idx) {
    if (typeof window.DUFFS_SWAG_LIGHTBOX === 'function' && Array.isArray(list) && list.length) {
      window.DUFFS_SWAG_LIGHTBOX(list, idx || 0);
      return;
    }
    if (typeof window.DUFFS_CHARTER_LIGHTBOX === 'function' && Array.isArray(list) && list.length) {
      window.DUFFS_CHARTER_LIGHTBOX(list, idx || 0);
    }
  }

  function render() {
    const root = document.getElementById('swag-poll-app');
    if (!root) return;

    const user = getActiveUser();
    const chair = isChairman();
    const isLocked = Boolean(pollConfig.locked);
    const canEdit = Boolean(user && (!isLocked || chair));
    const hasSavedVote = Boolean(user && votesMap[user.key]);
    const { entries, ballCounts, ballTotal, paidCounts, paidTotal, divotStyleCounts, divotStyleTotal, markerCounts, markerTotal, leaders, ideas } = computeTallies();

    const sleeveCount = ballCounts.get('sleeve') || 0;
    const singleBallCount = ballCounts.get('single') || 0;
    const topBallCount = Math.max(sleeveCount, singleBallCount);

    const ballCardsHtml = BALL_SLEEVE_CARDS.map((card) => {
      const cnt = ballCounts.get(card.value) || 0;
      const pct = ballTotal > 0 ? Math.round((cnt / ballTotal) * 100) : 0;
      const isSelected = draftBall === card.value;
      const isLeading = topBallCount > 0 && cnt === topBallCount;

      return `
        <article class="panel sp-contender-card sp-ball-choice-card${card.isUpgrade ? ' is-upgrade-card' : ''}${isSelected ? ' is-selected' : ''}${isLeading ? ' is-leading' : ''}${canEdit ? ' is-clickable' : ''}"${canEdit ? ` data-sp-ball="${card.value}" role="button" tabindex="0" aria-pressed="${isSelected}" aria-label="${escapeHtml(card.title)} — ${isSelected ? 'selected, click to deselect' : 'click to select'}"` : ''}>
          <div class="sp-media-wrap">
            <img class="sp-card-img" src="${escapeHtml(card.image)}" width="800" height="600" alt="${escapeHtml(card.alt)}" loading="lazy">
            <span class="sp-price-pill${card.isUpgrade ? ' is-gold-pill' : ''}">${escapeHtml(card.priceTag)}</span>
            ${isLeading ? '<span class="sp-lead-badge">Leading</span>' : ''}
            ${isSelected ? '<span class="sp-check-orb" aria-hidden="true">&#10003;</span>' : ''}
            <button type="button" class="sp-zoom-chip" data-sp-zoom-ball="${card.zoomIndex}" aria-label="Inspect ${escapeHtml(card.title)} full size">Zoom</button>
          </div>
          <div class="sp-card-body">
            <div class="sp-card-meta">
              <span class="sp-badge">${escapeHtml(card.badge)}</span>
              ${isSelected
                ? '<span class="sp-selected-tag">Selected &#10003;</span>'
                : (canEdit ? '<span class="sp-tap-hint">Click to select</span>' : '')}
            </div>
            <h4>${escapeHtml(card.title)}</h4>
            <p class="sp-card-desc">${escapeHtml(card.desc)}</p>

            <div class="sp-tally-row">
              <div class="sp-tally-head">
                <strong>${pct}%</strong>
                <span>${ballTotal > 0 ? `${cnt} of ${ballTotal} ${ballTotal === 1 ? 'voter' : 'voters'}` : '0 votes'}</span>
              </div>
              <div class="sp-bar" aria-hidden="true"><span style="--sp-pct:${pct}%"></span></div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    const fullCount = (markerCounts.get('diecut_full') || 0) + (markerCounts.get('yes') || 0);
    const sixCount = markerCounts.get('diecut_six') || 0;
    const dependsCount = markerCounts.get('depends') || 0;
    const upgradeInterestPct = markerTotal > 0 ? Math.round(((fullCount + sixCount + dependsCount) / markerTotal) * 100) : 0;

    // Localhost-only sandbox bar for effortless testing before pushing live
    const sandboxHtml = isUsingLocalSandbox()
      ? `
        <div class="sp-sandbox-bar">
          <div class="sp-sandbox-left">
            <span class="sp-sandbox-pill">Local Preview</span>
            <label class="sp-sandbox-who">
              <span>Test as:</span>
              <select id="sp-local-user">
                <option value="">Public Guest (Signed Out)</option>
                ${LOCAL_PREVIEW_USERS.map((u) => (
                  `<option value="${u.key}"${localMockKey === u.key ? ' selected' : ''}>${escapeHtml(u.name)}${u.isChairman ? ' (Chairman)' : ''}</option>`
                )).join('')}
              </select>
            </label>
          </div>
          <div class="sp-sandbox-actions">
            <button type="button" class="sp-sandbox-btn" id="sp-seed-votes">+ Seed 6 Sample Votes</button>
            <button type="button" class="sp-sandbox-btn" id="sp-reset-votes">Reset Local</button>
          </div>
        </div>
      `
      : '';

    const statusPillHtml = isLocked
      ? '<span class="book-status-pill is-locked">Poll Closed · Final Tally</span>'
      : '<span class="book-status-pill is-open">Poll Open · Cast Your Vote</span>';

    const authBannerHtml = !user
      ? `
        <div class="book-auth-banner sp-auth-banner">
          <span><strong>Public Preview:</strong> Tap any mockup to inspect full-size &amp; view live crowd tallies. Confirmed 2027 Duffs can sign in to vote.</span>
          <button type="button" class="packing-auth-btn" data-auth-open data-auth-reason="Sign in as a confirmed 2027 Duff to vote in the 2027 Paid SWAG &amp; Ball Marker Upgrade Poll.">Duff Sign In &rarr;</button>
        </div>
      `
      : '';

    // Part 1: Paid SWAG Contender Cards (whole-card click-to-select; interactive hover-expand split for divot tool)
    const contendersHtml = PAID_SWAG_CONTENDERS.map((item) => {
      const cnt = paidCounts.get(item.id) || 0;
      const pct = paidTotal > 0 ? Math.round((cnt / paidTotal) * 100) : 0;
      const isSelected = draftPaid.includes(item.id);
      const isLeading = leaders.has(item.id) && paidTotal > 0;
      const hasMultiAngles = item.gallery && item.gallery.length > 1;
      const isSplit = Boolean(item.splitMedia);

      if (isSplit) {
        const activeStyle = isSelected ? (draftDivotStyle || 'either') : '';
        const leftSel = isSelected && activeStyle === item.splitMedia.left.value;
        const rightSel = isSelected && activeStyle === item.splitMedia.right.value;
        const eitherSel = isSelected && activeStyle === 'either';
        const leftDim = isSelected && rightSel;
        const rightDim = isSelected && leftSel;

        const fullC = divotStyleCounts.get('full') || 0;
        const sixC = divotStyleCounts.get('six') || 0;
        const eithC = divotStyleCounts.get('either') || 0;
        const styleLeanHtml = divotStyleTotal > 0
          ? `<span class="sp-split-lean">Design lean: ${sixC} “6” &middot; ${fullC} Full Crest${eithC ? ` &middot; ${eithC} Either` : ''}</span>`
          : '';

        const chosenLabel = leftSel
          ? 'Full Crest ✓'
          : rightSel
            ? 'Stylized “6” ✓'
            : eitherSel
              ? 'Either Design ✓'
              : '';

        return `
          <article class="panel sp-contender-card sp-split-card${isSelected ? ' is-selected' : ''}${isLeading ? ' is-leading' : ''}${canEdit ? ' is-clickable' : ''}" data-sp-split-card="${item.id}">
            <div class="sp-media-wrap sp-split-stage${leftSel ? ' is-left-picked' : ''}${rightSel ? ' is-right-picked' : ''}${eitherSel ? ' is-either-picked' : ''}${canEdit ? ' is-interactive' : ''}">
              <button type="button" class="sp-split-half sp-split-left${leftSel ? ' is-chosen' : ''}${leftDim ? ' is-dimmed' : ''}${eitherSel ? ' is-both' : ''}" data-sp-divot-style="${item.splitMedia.left.value}" aria-pressed="${leftSel}" aria-label="Select Full Crest die-cut divot tool"${canEdit ? '' : ' disabled'}>
                <img src="${escapeHtml(item.splitMedia.left.image)}" width="800" height="600" alt="${escapeHtml(item.splitMedia.left.alt)}" loading="lazy">
                <span class="sp-split-pill">${escapeHtml(item.splitMedia.left.label)}${leftSel ? ' &#10003;' : ''}</span>
              </button>
              <button type="button" class="sp-split-half sp-split-right${rightSel ? ' is-chosen' : ''}${rightDim ? ' is-dimmed' : ''}${eitherSel ? ' is-both' : ''}" data-sp-divot-style="${item.splitMedia.right.value}" aria-pressed="${rightSel}" aria-label="Select Stylized 6 die-cut divot tool"${canEdit ? '' : ' disabled'}>
                <img src="${escapeHtml(item.splitMedia.right.image)}" width="800" height="600" alt="${escapeHtml(item.splitMedia.right.alt)}" loading="lazy">
                <span class="sp-split-pill">${escapeHtml(item.splitMedia.right.label)}${rightSel ? ' &#10003;' : ''}</span>
              </button>
              <button type="button" class="sp-either-center-pill${eitherSel ? ' is-selected' : ''}" data-sp-divot-style="either" aria-pressed="${eitherSel}" aria-label="Select die-cut divot tool — either Full Crest or Stylized 6 design works"${canEdit ? '' : ' disabled'}>
                Either${eitherSel ? ' &#10003;' : ''}
              </button>
              <span class="sp-price-pill">${escapeHtml(item.priceTag)}</span>
              ${isLeading ? '<span class="sp-lead-badge">Leading</span>' : ''}
              <button type="button" class="sp-zoom-chip" data-sp-zoom-contender="${item.id}" aria-label="Zoom ${escapeHtml(item.title)} gallery">${hasMultiAngles ? `Zoom · ${item.gallery.length}` : 'Zoom'}</button>
            </div>
            <div class="sp-card-body"${canEdit ? ` data-sp-split-deselect="${item.id}"` : ''}>
              <div class="sp-card-meta">
                <span class="sp-badge">${escapeHtml(item.badge)}</span>
                ${chosenLabel
                  ? `<span class="sp-meta-right"><span class="sp-selected-tag">${escapeHtml(chosenLabel)}</span>${canEdit ? `<button type="button" class="sp-clear-link" data-sp-paid="${item.id}">Clear</button>` : ''}</span>`
                  : (canEdit ? '<span class="sp-tap-hint">Click a side or Either</span>' : '')}
              </div>
              <h4>${escapeHtml(item.title)}</h4>
              <p class="sp-card-desc">${escapeHtml(item.desc)}</p>
              ${styleLeanHtml}

              <div class="sp-tally-row">
                <div class="sp-tally-head">
                  <strong>${pct}%</strong>
                  <span>${paidTotal > 0 ? `${cnt} of ${paidTotal} ${paidTotal === 1 ? 'voter' : 'voters'}` : '0 votes'}</span>
                </div>
                <div class="sp-bar" aria-hidden="true"><span style="--sp-pct:${pct}%"></span></div>
              </div>
            </div>
          </article>
        `;
      }

      return `
        <article class="panel sp-contender-card${isSelected ? ' is-selected' : ''}${isLeading ? ' is-leading' : ''}${canEdit ? ' is-clickable' : ''}"${canEdit ? ` data-sp-card-toggle="${item.id}" role="button" tabindex="0" aria-pressed="${isSelected}" aria-label="${escapeHtml(item.title)} — ${isSelected ? 'selected, click to deselect' : 'click to select'}"` : ''}>
          <div class="sp-media-wrap">
            <img class="sp-card-img" src="${escapeHtml(item.image)}" width="800" height="600" alt="${escapeHtml(item.alt)}" loading="lazy">
            <span class="sp-price-pill">${escapeHtml(item.priceTag)}</span>
            ${isLeading ? '<span class="sp-lead-badge">Leading</span>' : ''}
            ${isSelected ? '<span class="sp-check-orb" aria-hidden="true">&#10003;</span>' : ''}
            <button type="button" class="sp-zoom-chip" data-sp-zoom-contender="${item.id}" aria-label="Inspect ${escapeHtml(item.title)} full size">${hasMultiAngles ? `Zoom · ${item.gallery.length}` : 'Zoom'}</button>
          </div>
          <div class="sp-card-body">
            <div class="sp-card-meta">
              <span class="sp-badge">${escapeHtml(item.badge)}</span>
              ${isSelected
                ? '<span class="sp-selected-tag">Selected &#10003;</span>'
                : (canEdit ? '<span class="sp-tap-hint">Click to select</span>' : '')}
            </div>
            <h4>${escapeHtml(item.title)}</h4>
            <p class="sp-card-desc">${escapeHtml(item.desc)}</p>

            <div class="sp-tally-row">
              <div class="sp-tally-head">
                <strong>${pct}%</strong>
                <span>${paidTotal > 0 ? `${cnt} of ${paidTotal} ${paidTotal === 1 ? 'voter' : 'voters'}` : '0 votes'}</span>
              </div>
              <div class="sp-bar" aria-hidden="true"><span style="--sp-pct:${pct}%"></span></div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    const skipCount = paidCounts.get(PAID_SKIP_OPTION.id) || 0;
    const skipPct = paidTotal > 0 ? Math.round((skipCount / paidTotal) * 100) : 0;
    const skipSelected = draftPaid.includes(PAID_SKIP_OPTION.id);

    // Part 2: Click-to-Select Ball Marker Upgrade Cards (matching Poll 1 UX!)
    const markerCountsNorm = {
      no: markerCounts.get('no') || 0,
      diecut_full: (markerCounts.get('diecut_full') || 0) + (markerCounts.get('yes') || 0),
      diecut_six: markerCounts.get('diecut_six') || 0,
      depends: markerCounts.get('depends') || 0
    };
    const topMarkerCount = Math.max(markerCountsNorm.no, markerCountsNorm.diecut_full, markerCountsNorm.diecut_six);
    const activeMarkerNorm = draftMarker === 'yes' ? 'diecut_full' : draftMarker;
    const eitherMarkerCnt = markerCountsNorm.depends || 0;
    const eitherMarkerPct = markerTotal > 0 ? Math.round((eitherMarkerCnt / markerTotal) * 100) : 0;
    const eitherMarkerSel = activeMarkerNorm === MARKER_EITHER_OPTION.value;

    const renderMarkerCard = (card) => {
      const cnt = markerCountsNorm[card.value] || 0;
      const pct = markerTotal > 0 ? Math.round((cnt / markerTotal) * 100) : 0;
      const isSelected = activeMarkerNorm === card.value;
      const isEitherPartner = Boolean(card.isUpgrade && eitherMarkerSel);
      const isLeading = topMarkerCount > 0 && cnt === topMarkerCount;

      return `
        <article class="panel sp-contender-card sp-marker-choice-card${card.isUpgrade ? ' is-upgrade-card' : ''}${isSelected ? ' is-selected' : ''}${isEitherPartner ? ' is-either-partner' : ''}${isLeading ? ' is-leading' : ''}${canEdit ? ' is-clickable' : ''}"${canEdit ? ` data-sp-marker="${card.value}" role="button" tabindex="0" aria-pressed="${isSelected}" aria-label="${escapeHtml(card.title)} — ${isSelected ? 'selected, click to deselect' : 'click to select'}"` : ''}>
          <div class="sp-media-wrap">
            <img class="sp-card-img" src="${escapeHtml(card.image)}" width="800" height="600" alt="${escapeHtml(card.alt)}" loading="lazy">
            <span class="sp-price-pill${card.isUpgrade ? ' is-gold-pill' : ''}">${escapeHtml(card.priceTag)}</span>
            ${isLeading ? '<span class="sp-lead-badge">Leading</span>' : ''}
            ${(isSelected || isEitherPartner) ? '<span class="sp-check-orb" aria-hidden="true">&#10003;</span>' : ''}
            <button type="button" class="sp-zoom-chip" data-sp-zoom-marker="${card.zoomIndex}" aria-label="Inspect ${escapeHtml(card.title)} full size">${card.zoomCount > 1 ? `Zoom · ${card.zoomCount}` : 'Zoom'}</button>
          </div>
          <div class="sp-card-body">
            <div class="sp-card-meta">
              <span class="sp-badge">${escapeHtml(card.badge)}</span>
              ${isSelected
                ? '<span class="sp-selected-tag">Selected &#10003;</span>'
                : isEitherPartner
                  ? '<span class="sp-selected-tag">Either Upgrade &#10003;</span>'
                  : (canEdit ? '<span class="sp-tap-hint">Click to select</span>' : '')}
            </div>
            <h4>${escapeHtml(card.title)}</h4>
            <p class="sp-card-desc">${escapeHtml(card.desc)}</p>

            <div class="sp-tally-row">
              <div class="sp-tally-head">
                <strong>${pct}%</strong>
                <span>${markerTotal > 0 ? `${cnt} of ${markerTotal} ${markerTotal === 1 ? 'voter' : 'voters'}` : '0 votes'}</span>
              </div>
              <div class="sp-bar" aria-hidden="true"><span style="--sp-pct:${pct}%"></span></div>
            </div>
          </div>
        </article>
      `;
    };

    const standardMarkerHtml = renderMarkerCard(MARKER_CARDS[0]);
    const upgradeFullHtml = renderMarkerCard(MARKER_CARDS[1]);
    const upgradeSixHtml = renderMarkerCard(MARKER_CARDS[2]);

    // Save bar
    const saveBarHtml = user
      ? `
        <div class="book-save-bar sp-save-bar${dirty ? ' is-dirty' : ''}">
          <div class="book-save-info">
            <strong>${escapeHtml(user.name)}&rsquo;s 2027 SWAG Ballot</strong>
            <span>
              Balls: <em>${escapeHtml(getBallChoiceLabel(draftBall))}</em> &middot;
              Marker: <em>${escapeHtml(getMarkerChoiceLabel(draftMarker))}</em> &middot;
              Paid SWAG: <em>${escapeHtml(formatPaidChoicesSummary(draftPaid, draftDivotStyle))}</em>
              ${dirty ? ' &middot; Unsaved changes' : (hasSavedVote ? ' &middot; Saved &#10003;' : ' &middot; Not submitted yet')}
            </span>
          </div>
          <button type="button" class="book-save-btn" id="sp-save-btn"${(!canEdit || saving || (!draftBall && !draftPaid.length && !draftMarker && !draftIdea.trim())) ? ' disabled' : ''}>
            ${saving ? 'Saving…' : (hasSavedVote ? 'Update My Vote' : 'Submit My Vote')}
          </button>
        </div>
      `
      : '';

    // Skunkworks Idea Box (shows ideas pitched by Duffs)
    const ideasHtml = ideas.length
      ? `
        <div class="sp-ideas-feed">
          <div class="sp-ideas-head">
            <span class="eyebrow">Skunkworks Suggestion Box</span>
            <span class="sp-ideas-count">${ideas.length} ${ideas.length === 1 ? 'Idea' : 'Ideas'}</span>
          </div>
          <ul class="sp-ideas-list" role="list">
            ${ideas.map((item) => `
              <li>
                <strong>${escapeHtml(item.name)}:</strong>
                <span>&ldquo;${escapeHtml(item.idea)}&rdquo;</span>
              </li>
            `).join('')}
          </ul>
        </div>
      `
      : '';

    // Collapsible Voter Breakdown Table
    const votersRowsHtml = entries.length
      ? entries.map((v) => {
          const isMe = user && v.key === user.key;
          const vPaid = normalizePaidChoices(v);
          return `
            <tr class="${isMe ? 'is-you-row' : ''}">
              <td class="book-st-name">
                <strong>${escapeHtml(v.name)}</strong>
                ${isMe ? '<span class="you-tag">You</span>' : ''}
              </td>
              <td>${escapeHtml(getBallChoiceLabel(v.ballSleeve))}</td>
              <td>${escapeHtml(getMarkerChoiceLabel(v.markerUpgrade))}</td>
              <td>${escapeHtml(formatPaidChoicesList(vPaid, v.divotStyle))}</td>
            </tr>
          `;
        }).join('')
      : '<tr><td colspan="4" class="book-empty-cell">No votes cast yet &mdash; be the first Duff to weigh in!</td></tr>';

    const chairmanHtml = chair
      ? `
        <article class="panel sp-admin-bar">
          <div class="sp-admin-copy">
            <span class="eyebrow">Chairman Skunkworks Controls</span>
            <p>
              <strong>${entries.length}</strong> ${entries.length === 1 ? 'ballot' : 'ballots'} cast &middot;
              3-Ball Sleeves (+$6): <strong>${sleeveCount} requested</strong> &middot;
              Marker Upgrades (~+$1/ea): <strong>${fullCount} Full Crest</strong> &middot; <strong>${sixCount} &ldquo;6&rdquo; Icon</strong> &middot; <strong>${dependsCount} Either</strong>
              ${markerTotal > 0 ? `(${upgradeInterestPct}% want a contoured marker)` : ''}
            </p>
          </div>
          <button type="button" class="sort-btn${isLocked ? ' is-active' : ''}" id="sp-lock-btn"${saving ? ' disabled' : ''}>
            ${isLocked ? 'Reopen SWAG Poll' : 'Lock SWAG Poll'}
          </button>
        </article>
      `
      : '';

    root.innerHTML = `
      ${sandboxHtml}

      <div class="sp-header-card panel">
        <div class="sp-header-top">
          <div>
            <p class="eyebrow">Skunkworks R&amp;D · 2027 Kit Upgrades &amp; Optional Paid SWAG</p>
            <h3>Customize Your 2027 Kit &amp; Vote on Extra SWAG</h3>
          </div>
          ${statusPillHtml}
        </div>
        <p class="sp-header-desc">Request a full sleeve of 3 commemorative golf balls (+$6), weigh in on upgrading the included ball marker (~+$1), and vote for any optional 2027 paid SWAG items you&rsquo;d want to order. You can update your picks anytime before the poll locks.</p>
        <div class="sp-quick-stats">
          <span><strong>${loadedOnce ? entries.length : '&mdash;'}</strong> ${entries.length === 1 ? 'Duff Voted' : 'Duffs Voted'}</span>
          <span><strong>${loadedOnce ? sleeveCount : '&mdash;'}</strong> ${sleeveCount === 1 ? 'Sleeve' : 'Sleeves'} Requested (+$6)</span>
          <span><strong>${markerTotal > 0 ? `${upgradeInterestPct}%` : '&mdash;'}</strong> Open to Die-Cut Marker</span>
          <span><strong>${PAID_SWAG_CONTENDERS.length}</strong> Paid Contenders</span>
        </div>
      </div>

      ${authBannerHtml}
      ${statusMsg ? `<p class="book-alert ${statusKind === 'err' ? 'is-err' : 'is-ok'}" role="status">${escapeHtml(statusMsg)}</p>` : ''}

      <article class="panel sp-part sp-ball-card">
        <div class="sp-part-head">
          <span class="sp-part-num is-gold">Option 1 · Golf Balls</span>
          <div>
            <h4>Want a full sleeve of 3 logo golf balls instead of 1?</h4>
            <p>Every Duff gets <strong>1 commemorative 2027 golf ball</strong> in the included kit. You can upgrade to a full <strong>sleeve of 3 balls for +$6</strong> (added to your 2027 balance) &mdash; click a card below to request yours.</p>
          </div>
        </div>

        <div class="sp-ball-card-grid">
          ${ballCardsHtml}
        </div>
      </article>

      <article class="panel sp-part sp-marker-card">
        <div class="sp-part-head">
          <span class="sp-part-num is-gold">Option 2 · Ball Marker Upgrade</span>
          <div>
            <h4>Do you want to upgrade the ball markers to a contoured die-cut custom marker?</h4>
            <p>Every Duff already gets the standard round metal ball marker (~$4.50/unit) in the included kit. Upgrading to a contoured die-cut marker runs ~$5.48/unit &mdash; only <strong>~$1 extra per person</strong> for either design! Click a card below (or <strong>Either</strong> between the upgrades) to cast your pick.</p>
          </div>
        </div>

        <div class="sp-marker-card-grid">
          ${standardMarkerHtml}
          <div class="sp-marker-upgrades-pair${eitherMarkerSel ? ' is-either-active' : ''}">
            ${upgradeFullHtml}
            <button type="button" class="sp-pair-either-pill${eitherMarkerSel ? ' is-selected' : ''}" data-sp-marker="${MARKER_EITHER_OPTION.value}" aria-pressed="${eitherMarkerSel}" aria-label="Either die-cut ball marker works (~+$1/person)"${canEdit ? '' : ' disabled'}>
              <span>Either${eitherMarkerSel ? ' &#10003;' : ''}</span>
              ${markerTotal > 0 ? `<small>${eitherMarkerPct}%</small>` : '<small>~+$1</small>'}
            </button>
            ${upgradeSixHtml}
          </div>
        </div>
      </article>

      <div class="sp-section-divider" aria-hidden="true">
        <span>Optional Paid SWAG</span>
      </div>

      <section class="sp-part sp-paid-section" id="paid-poll" aria-labelledby="sp-paid-heading">
        <div class="panel sp-paid-header">
          <div class="sp-paid-header-top">
            <div>
              <p class="eyebrow">2027 Extra SWAG · Optional Add-On Poll</p>
              <h3 id="sp-paid-heading">Optional Paid SWAG Poll</h3>
            </div>
            <div class="sp-paid-header-badges">
              <span class="sp-part-num">Select All That Apply</span>
              <span class="sp-paid-count-pill"><strong>${loadedOnce ? paidTotal : '&mdash;'}</strong> ${paidTotal === 1 ? 'Voter' : 'Voters'} &middot; ${PAID_SWAG_CONTENDERS.length} Contenders</span>
            </div>
          </div>
          <p class="sp-paid-header-desc">Separate from your included kit upgrades above &mdash; click <strong>any cards</strong> below you&rsquo;d be interested in ordering for 2027 (click again to deselect, or tap <strong>Zoom</strong> to inspect full-size). Pricing is estimated per item and mockups are subject to change.</p>
        </div>

        <div class="sp-contender-grid">
          ${contendersHtml}
        </div>

        <div class="sp-secondary-row">
          <button type="button" class="sp-skip-btn${skipSelected ? ' is-selected' : ''}" data-sp-paid="${PAID_SKIP_OPTION.id}"${canEdit ? '' : ' disabled'}>
            <span class="sp-skip-left">
              <span class="sp-radio-dot" aria-hidden="true"></span>
              <span>
                <strong>${escapeHtml(PAID_SKIP_OPTION.label)}</strong>
                <small>${escapeHtml(PAID_SKIP_OPTION.sub)}</small>
              </span>
            </span>
            <span class="sp-skip-tally">${paidTotal > 0 ? `${skipPct}% (${skipCount})` : '0%'}</span>
          </button>

          <label class="sp-idea-input-wrap">
            <span>Pitch another paid SWAG idea (optional):</span>
            <input type="text" id="sp-idea-input" maxlength="140" placeholder="e.g., magnetic towel, scorecard holder, cooler bag, hat clip…" value="${escapeHtml(draftIdea)}"${canEdit ? '' : ' disabled'}>
          </label>
        </div>
      </section>

      ${saveBarHtml}
      ${ideasHtml}

      <div class="sp-voters-wrap">
        <button type="button" class="sp-voters-toggle" id="sp-voters-toggle" aria-expanded="${showVoters}">
          <span>${showVoters ? 'Hide' : 'View'} Group Breakdown (${entries.length} ${entries.length === 1 ? 'Vote' : 'Votes'})</span>
          <span aria-hidden="true">${showVoters ? '▲' : '▼'}</span>
        </button>
        ${showVoters ? `
          <div class="panel sp-voters-panel">
            <div class="lb-table-wrap">
              <table class="lb-table sp-voters-table">
                <thead>
                  <tr>
                    <th scope="col">Duff</th>
                    <th scope="col">Golf Balls</th>
                    <th scope="col">Ball Marker</th>
                    <th scope="col">Paid SWAG Picks</th>
                  </tr>
                </thead>
                <tbody>${votersRowsHtml}</tbody>
              </table>
            </div>
          </div>
        ` : ''}
      </div>

      ${chairmanHtml}
    `;

    function togglePaidItem(val) {
      if (!canEdit) return;
      if (val === PAID_SKIP_OPTION.id) {
        draftPaid = draftPaid.includes(PAID_SKIP_OPTION.id) ? [] : [PAID_SKIP_OPTION.id];
        draftDivotStyle = '';
      } else {
        const withoutSkip = draftPaid.filter((id) => id !== PAID_SKIP_OPTION.id);
        if (withoutSkip.includes(val)) {
          draftPaid = withoutSkip.filter((id) => id !== val);
          if (val === 'diecut_divot') draftDivotStyle = '';
        } else {
          draftPaid = [...withoutSkip, val];
        }
      }
      dirty = true;
      statusMsg = '';
      render();
    }

    // Whole-card click-to-select for standard contender cards
    root.querySelectorAll('[data-sp-card-toggle]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button, a, input, select')) return;
        togglePaidItem(card.dataset.spCardToggle);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target !== card) return;
          e.preventDefault();
          togglePaidItem(card.dataset.spCardToggle);
        }
      });
    });

    // Clicking the body of the split divot card when already selected deselects cleanly
    root.querySelectorAll('[data-sp-split-deselect]').forEach((body) => {
      body.addEventListener('click', (e) => {
        if (e.target.closest('button, a, input, select')) return;
        const id = body.dataset.spSplitDeselect;
        if (draftPaid.includes(id)) {
          togglePaidItem(id);
        }
      });
    });

    // Bind explicit paid toggle buttons (Skip + Deselect link)
    root.querySelectorAll('[data-sp-paid]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePaidItem(btn.dataset.spPaid);
      });
    });

    // Bind interactive split halves & "Either Design Works" button on Die-Cut Divot Tool
    // Clicking the already-active style deselects the whole divot card cleanly back to neutral 50/50!
    root.querySelectorAll('[data-sp-divot-style]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!canEdit) return;
        const styleVal = btn.dataset.spDivotStyle;
        const withoutSkip = draftPaid.filter((id) => id !== PAID_SKIP_OPTION.id);
        const alreadyPicked = withoutSkip.includes('diecut_divot');
        if (alreadyPicked && draftDivotStyle === styleVal) {
          draftPaid = withoutSkip.filter((id) => id !== 'diecut_divot');
          draftDivotStyle = '';
        } else {
          draftPaid = alreadyPicked ? withoutSkip : [...withoutSkip, 'diecut_divot'];
          draftDivotStyle = styleVal;
        }
        dirty = true;
        statusMsg = '';
        render();
      });
    });

    function toggleBallChoice(val) {
      if (!canEdit) return;
      draftBall = (draftBall === val) ? '' : val;
      dirty = true;
      statusMsg = '';
      render();
    }

    // Bind Single Ball vs. 3-Ball Sleeve click-to-select cards
    root.querySelectorAll('[data-sp-ball]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('button, a, input, select')) return;
        toggleBallChoice(el.dataset.spBall);
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target !== el) return;
          e.preventDefault();
          toggleBallChoice(el.dataset.spBall);
        }
      });
    });

    function toggleMarkerChoice(val) {
      if (!canEdit) return;
      const cur = draftMarker === 'yes' ? 'diecut_full' : draftMarker;
      draftMarker = (cur === val) ? '' : val;
      dirty = true;
      statusMsg = '';
      render();
    }

    // Bind Marker Upgrade click-to-select cards + "Either Die-Cut Works" bar
    root.querySelectorAll('[data-sp-marker]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (el.tagName !== 'BUTTON' && e.target.closest('button, a, input, select')) return;
        toggleMarkerChoice(el.dataset.spMarker);
      });
      if (el.tagName !== 'BUTTON') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            if (e.target !== el) return;
            e.preventDefault();
            toggleMarkerChoice(el.dataset.spMarker);
          }
        });
      }
    });

    // Bind Idea input (update draft without full re-render on every keystroke)
    const ideaInput = root.querySelector('#sp-idea-input');
    if (ideaInput) {
      ideaInput.addEventListener('input', () => {
        draftIdea = ideaInput.value;
        dirty = true;
        const saveBtn = root.querySelector('#sp-save-btn');
        if (saveBtn) {
          saveBtn.disabled = !canEdit || saving || (!draftBall && !draftPaid.length && !draftMarker && !draftIdea.trim());
        }
      });
    }

    // Bind Lightbox zooms (stopPropagation so Zoom never toggles card selection)
    root.querySelectorAll('[data-sp-zoom-contender]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const hit = PAID_SWAG_CONTENDERS.find((c) => c.id === btn.dataset.spZoomContender);
        if (hit && hit.gallery) openGallery(hit.gallery, 0);
      });
    });

    root.querySelectorAll('[data-sp-zoom-ball]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openGallery(BALL_COMPARE_GALLERY, Number(btn.dataset.spZoomBall || 0));
      });
    });

    root.querySelectorAll('[data-sp-zoom-marker]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openGallery(MARKER_COMPARE_GALLERY, Number(btn.dataset.spZoomMarker || 0));
      });
    });

    // Bind Save, Breakdown Toggle, Chairman Lock
    const saveBtn = root.querySelector('#sp-save-btn');
    if (saveBtn) saveBtn.addEventListener('click', saveMyVote);

    const votersToggle = root.querySelector('#sp-voters-toggle');
    if (votersToggle) {
      votersToggle.addEventListener('click', () => {
        showVoters = !showVoters;
        render();
      });
    }

    const lockBtn = root.querySelector('#sp-lock-btn');
    if (lockBtn) lockBtn.addEventListener('click', togglePollLock);

    // Bind Local Preview Sandbox controls (localhost only)
    const localSel = root.querySelector('#sp-local-user');
    if (localSel) {
      localSel.addEventListener('change', () => {
        localMockKey = localSel.value;
        dirty = false;
        statusMsg = '';
        hydrateDraft();
        render();
      });
    }

    const seedBtn = root.querySelector('#sp-seed-votes');
    if (seedBtn) {
      seedBtn.addEventListener('click', () => {
        votesMap = { ...SAMPLE_LOCAL_VOTES, ...votesMap };
        writeLocalJson(LOCAL_VOTES_KEY, votesMap);
        dirty = false;
        statusKind = 'ok';
        statusMsg = 'Seeded 6 sample votes into the local preview sandbox!';
        hydrateDraft();
        render();
      });
    }

    const resetBtn = root.querySelector('#sp-reset-votes');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        votesMap = {};
        pollConfig = { locked: false };
        writeLocalJson(LOCAL_VOTES_KEY, null);
        writeLocalJson(LOCAL_CONFIG_KEY, null);
        dirty = false;
        statusKind = 'ok';
        statusMsg = 'Local preview votes cleared.';
        hydrateDraft();
        render();
      });
    }
  }

  if (window.DUFFS_AUTH && window.DUFFS_AUTH.onChange) {
    window.DUFFS_AUTH.onChange(() => {
      dirty = false;
      statusMsg = '';
      fetchPollState();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initSwagLightbox();
      render();
      fetchPollState();
    });
  } else {
    initSwagLightbox();
    render();
    fetchPollState();
  }
})();
