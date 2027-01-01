(() => {
  'use strict';

  const QUICK_CHIPS = [
    { label: 'Course Directions', query: 'directions' },
    { label: 'Lodging', query: 'lodging' },
    { label: 'Fees & Pay', query: 'pay' },
    { label: 'Schedule', query: 'schedule' },
    { label: 'Tee Times', query: 'tee times' },
    { label: 'Packing List', query: 'packing' },
    { label: 'Live Scoring', query: 'live scoring' },
    { label: 'Past Winners', query: 'lord of the duffs' },
    { label: 'Photos', query: 'photos' }
  ];

  // Curated site-wide index covering every page, course, fee, meal, trophy, album, and FAQ.
  const STATIC_ITEMS = [
    {
      id: 'swag-poll-2027',
      title: '2027 Paid SWAG & Ball Marker Upgrade Poll',
      category: 'SWAG',
      pageLabel: 'The SWAG',
      href: './swag.html#poll',
      featured: true,
      summary: 'Vote on 6 optional 2027 paid SWAG contenders (die-cut divot tool, custom golf hat, performance polo, etched lowball glass, personalized ~$6.70 etched bag tag, and ~$20 enamel bag tag) plus the ~$1/person contoured ball marker upgrade.',
      keywords: 'swag poll vote voting 2027 paid swag divot tool repair tool ball marker upgrade die cut die-cut gs-jj skunkworks hat cap rope polo shirt apparel lowball glass whiskey rocks bag tag personalized etched enamel',
      actions: [
        { label: 'Vote in 2027 SWAG Poll', href: './swag.html#poll' }
      ]
    },
    {
      id: 'bluffs-book',
      title: '2027 Bluffs Book · Props & Predictions',
      category: 'Field',
      pageLabel: 'The Field',
      href: './attendees.html#picks',
      featured: true,
      summary: 'Lock in bragging-rights picks for 2027 Lord of the Duffs, Low Gross, Over/Unders, First Founder to Break 100, and The Sully Prop with live crowd odds.',
      keywords: 'bluffs book sportsbook betting bets props predictions picks over under sully founder break 100 lord of the duffs pickem',
      actions: [
        { label: 'Open Bluffs Book', href: './attendees.html#picks' }
      ]
    },
    {
      id: 'carpools-board',
      title: '2027 Carpool Board · Rides to Red Wing',
      category: 'Field',
      pageLabel: 'The Field',
      href: './attendees.html#carpools',
      featured: true,
      summary: 'Volunteer to drive, list available seats & departure details, claim a spot in a Duff’s car, or raise your hand if you need a ride to Red Wing.',
      keywords: 'carpool carpools ride rides drive driver passenger seats transportation travel red wing honda odyssey lift pickup coordinate',
      actions: [
        { label: 'Open Carpool Board', href: './attendees.html#carpools' }
      ]
    },
    {
      id: 'house-of-horrors',
      title: 'Bluffs House of Horrors & Hardest Holes',
      category: 'History',
      pageLabel: 'The History',
      href: './history.html#horrors',
      summary: '2024–2026 hole-by-hole difficulty rankings for Lowlands & Highlands, Bluff Killers, Birdie Bait, and the Single-Hole Blowup Hall of Fame.',
      keywords: 'house of horrors hardest holes easiest holes blowup disaster hall of fame nemesis hole stats analytics lowlands highlands',
      actions: [
        { label: 'View Hole Stats', href: './history.html#horrors' }
      ]
    },
    {
      id: 'mississippi-national',
      title: 'Mississippi National Golf Links (Main Event)',
      category: 'Course',
      pageLabel: 'Charter',
      href: './index.html#main-event',
      featured: true,
      summary: 'Monday, May 24, 2027 · Red Wing, MN · $70 greens fees (both 18-hole courses w/ cart) + $10 entry fee.',
      keywords: 'course location address map directions red wing golf links lowlands highlands main event monday 36 holes cost price fee greens cart where play',
      actions: [
        { label: 'Directions', href: 'https://www.google.com/maps/search/?api=1&query=Mississippi%20National%20Golf%20Links%2C%20Red%20Wing%20MN', external: true },
        { label: 'Website', href: 'https://www.golfredwing.com/', external: true },
        { label: 'Scorecards', href: 'https://www.golfredwing.com/scorecards', external: true }
      ]
    },
    {
      id: 'red-wing-gc',
      title: 'Red Wing Golf Course (Exhibition Round)',
      category: 'Course',
      pageLabel: 'Charter',
      href: './index.html#exhibition',
      featured: true,
      summary: 'Sunday afternoon, May 23, 2027 · $34 to ride 18 holes · Par 71, White tees, 5,848 yd, Rating 71.7, Slope 132.',
      keywords: 'exhibition round sunday warm up course location address map directions red wing golf club cost price fee 34 cart par length rating slope scorecard where play',
      actions: [
        { label: 'Directions', href: 'https://www.google.com/maps/search/?api=1&query=Red%20Wing%20Golf%20Course%2C%20Red%20Wing%20MN', external: true },
        { label: 'Website', href: 'https://www.redwinggolfcourse.com/', external: true },
        { label: 'Scorecard', href: 'https://www.redwinggolfcourse.com/scorecard', external: true },
        { label: 'Course Tour', href: 'https://www.youtube.com/watch?v=N9If3J0Dwm8', external: true }
      ]
    },
    {
      id: 'lowlands',
      title: 'Round 1 · The Lowlands',
      category: 'Course',
      pageLabel: 'Charter',
      href: './index.html#lowlands',
      summary: 'Monday morning starting course at Mississippi National · Par 71, White tees, 6,195 yd, Rating 70.2, Slope 130.',
      keywords: 'lowlands round 1 morning starting course mississippi national par 71 white tees yardage length rating slope hole map video tour tee times',
      actions: [
        { label: 'Course Tour', href: 'https://youtu.be/19GAvJvCjAQ', external: true },
        { label: 'Hole Map', href: 'https://course.bluegolf.com/bluegolf/course/course/mississippinatlglink/holemap.htm', external: true }
      ]
    },
    {
      id: 'highlands',
      title: 'Round 2 · The Highlands',
      category: 'Course',
      pageLabel: 'Charter',
      href: './index.html#highlands',
      summary: 'Monday afternoon finishing course at Mississippi National · Par 71, White tees, 5,931 yd, Rating 69.1, Slope 126.',
      keywords: 'highlands round 2 afternoon finishing course mississippi national par 71 white tees yardage length rating slope hole map video tour tee times',
      actions: [
        { label: 'Course Tour', href: 'https://youtu.be/-VO8SmEn73g', external: true },
        { label: 'Hole Map', href: 'https://course.bluegolf.com/bluegolf/course/course/mississippinatlglhighland/holemap.htm', external: true }
      ]
    },
    {
      id: 'the-jewel',
      title: 'The Jewel Golf Club (Unsanctioned Exhibition)',
      category: 'Course',
      pageLabel: 'Attendees',
      href: './attendees.html#roster',
      summary: 'Alternative unsanctioned Sunday exhibition round option in Lake City, MN tracked on The Field page.',
      keywords: 'jewel golf club unsanctioned exhibition lake city sunday alternate course location directions map who is playing',
      actions: [
        { label: 'Directions', href: 'https://www.google.com/maps/search/?api=1&query=The%20Jewel%20Golf%20Club%2C%20Lake%20City%20MN', external: true }
      ]
    },
    {
      id: 'lodging',
      title: 'Overnight Lodging Options & Carpools',
      category: 'Logistics',
      pageLabel: 'The Charter',
      href: './index.html#lodging',
      featured: true,
      summary: 'Pending overnight headcount: River Pools Cabin (up to 16), Birchwood Acres on Lake Pepin (up to 20), or Country Inn & Suites Red Wing (20+ room block).',
      keywords: 'lodging hotel cabin airbnb vrbo stay sleep room bed overnight carpool transportation drive ride river pools maiden rock indoor pool birchwood acres lake pepin stockholm country inn suites red wing room block where staying',
      actions: [
        { label: 'River Pools', href: 'https://rushriverresorts.com/riverpoolscabin/', external: true },
        { label: 'Birchwood Acres', href: 'https://birchwoodacresonlakepepin.com/', external: true },
        { label: 'Country Inn', href: 'https://www.choicehotels.com/minnesota/red-wing/country-inn-suites-hotels/mn274', external: true }
      ]
    },
    {
      id: 'payments',
      title: 'Payment Tracker (Preliminary)',
      category: 'Money',
      pageLabel: 'The Field',
      href: './attendees.html#payments',
      featured: true,
      summary: 'Preliminary 2027 dues tracker ($10 base entry fee; lodging & SWAG TBD). PayPal & Cash App buttons will activate once final dues are set.',
      keywords: 'pay payment money fees cost venmo paypal cashapp cash app jeff helget balance due paid up owe how much entry fee 10 dollars lodging swag',
      actions: []
    },
    {
      id: 'itinerary',
      title: '2027 Trip Dates & Itinerary',
      category: 'Schedule',
      pageLabel: 'Charter',
      href: './index.html#itinerary',
      featured: true,
      summary: 'May 23–24, 2027 in Red Wing, MN · Sunday Pre-Game (Exhibition + Banquet) & Monday Main Event (36 holes).',
      keywords: 'dates when schedule itinerary calendar sunday monday may 23 24 2027 pre-game main event timeline agenda weekend mark your calendar add to calendar ics',
      actions: [
        { label: 'Mark Your Calendar', href: './duffs-2027.ics?v=2', download: 'duffs-on-the-bluffs-2027.ics' }
      ]
    },
    {
      id: 'tee-times',
      title: 'Tee Times (Exhibition & Main Event)',
      category: 'Schedule',
      pageLabel: 'Charter',
      href: './index.html#main-event',
      summary: 'Tee times are TBD (booked in early spring). Once live, tee-time selection will open right here in the Duffs app.',
      keywords: 'tee time times start morning afternoon when do we tee off groupings pairings foursomes squabbit',
      actions: []
    },
    {
      id: 'rsvp-attendees',
      title: 'The Field (2027 Roster & RSVP)',
      category: 'The Field',
      pageLabel: 'The Field',
      href: './attendees.html#roster',
      featured: true,
      summary: 'Live roster of confirmed Duffs, Exhibition Round counts, and Unable to Attend list synced from the 2027 form.',
      keywords: 'who is going coming attendees roster field list register signup sign up rsvp form update attendance count confirmed',
      actions: [
        { label: 'Register / RSVP', href: 'https://docs.google.com/forms/d/e/1FAIpQLSfZ6BT4_XbVbyn0-pz_eDD_W52ZpNMwak3OuBniwpQMZjgc5w/viewform', external: true }
      ]
    },
    {
      id: 'fees-breakdown',
      title: 'Trip Costs & Fees Summary',
      category: 'Money',
      pageLabel: 'Charter',
      href: './index.html#main-event',
      summary: '$10 entry fee (SWAG) · $70 Main Event (36 holes w/ cart) · $34 Exhibition (18 holes w/ cart) · Optional $6 for sleeve of 3 balls.',
      keywords: 'cost price budget how much money total fee greens fee entry fee 10 70 34 6 dollars cart balls',
      actions: [
        { label: 'Payment Tracker', href: './attendees.html#payments' }
      ]
    },
    {
      id: 'weather',
      title: 'Red Wing Weather Forecast',
      category: 'Logistics',
      pageLabel: 'Charter',
      href: './index.html#exhibition',
      summary: 'Typical late May in Red Wing: ~71° / 50°F. Live Open-Meteo forecast automatically unlocks on May 8–9, 2027.',
      keywords: 'weather forecast rain temperature temp hot cold wind sun may red wing open meteo nws',
      actions: []
    },
    {
      id: 'banquet',
      title: 'The Duffs Banquet & Sunday Evening',
      category: 'Food & Fun',
      pageLabel: 'Charter',
      href: './index.html#banquet',
      summary: 'Sunday evening after the Exhibition Round — Red Wing restaurant contenders (Kelly’s, Barrel House, Smokin’ Oak, Bayside, Rancho Loco, Fiesta Mexicana) or cabin potluck, followed by Duffs After Dark.',
      keywords: 'banquet dinner sunday night food eat potluck restaurant kellys taphouse barrel house smokin oak bayside saloon rancho loco fiesta mexicana duffs after dark festivities drinks beer video games swimming pool hot tub hooliganry tomfoolery',
      actions: []
    },
    {
      id: 'breakfast',
      title: 'Monday Breakfast Options',
      category: 'Food & Fun',
      pageLabel: 'Charter',
      href: './index.html#breakfast',
      summary: 'Pack food for the cabin, or stop in Red Wing: Caribou Coffee, Bev’s Cafe, Mandy’s Coffee & Café, Perkins, or Kwik Trip (24 hrs).',
      keywords: 'breakfast morning coffee food eat caribou coffee bevs bev cafe greasy spoon mandys perkins kwik trip glazers donuts 5 am 6 am 7 am cabin',
      actions: [
        { label: 'Caribou Map', href: 'https://www.google.com/maps/search/?api=1&query=Caribou+Coffee+Red+Wing+MN', external: true },
        { label: "Mandy's Map", href: 'https://www.google.com/maps/search/?api=1&query=Mandy%27s+Coffee+%26+Cafe+419+W+3rd+St+Red+Wing+MN', external: true },
        { label: 'Perkins Map', href: 'https://www.google.com/maps/search/?api=1&query=Perkins+812+Withers+Harbor+Dr+Red+Wing+MN', external: true }
      ]
    },
    {
      id: 'lunch-dinner',
      title: 'Clubhouse Lunch & Monday Dinner',
      category: 'Food & Fun',
      pageLabel: 'Charter',
      href: './index.html#lunch',
      summary: 'Quick clubhouse lunch special between Round 1 & Round 2 at Mississippi National (usually a burger with fries for $10); optional dinner on the way home.',
      keywords: 'lunch clubhouse food eat between rounds break special burger fries 10 dollars monday night dinner beer optional drive home',
      actions: []
    },
    {
      id: 'packing',
      title: 'Essentials to Pack (Interactive Checklist)',
      category: 'Checklist',
      pageLabel: 'The Charter',
      href: './index.html#packing',
      summary: 'Golf Stuff sub-checklist (clubs, balls, tees, glove, shoes, rangefinder, ball marker, divot tool) plus charger, toiletries, bug spray, cooler, clothes, rain gear & snacks.',
      keywords: 'pack packing list bring checklist golf stuff clubs balls tees glove shoes rangefinder ball marker divot tool clothes apparel socks rain gear hat sunglasses sunscreen bug spray swimsuit pool hot tub toiletries advil ibuprofen phone charger power bank battery cash card cooler water snacks edibles beer seltzer cigars',
      actions: []
    },
    {
      id: 'swag',
      title: 'The SWAG · 2027 Kit & Historical Archive',
      category: 'SWAG',
      pageLabel: 'The SWAG',
      href: './swag.html#included',
      summary: '2027 included kit (ball, sticker, tees & metal ball marker), live 2027 Paid SWAG & Marker Upgrade Poll, plus the 2023–2026 SWAG archive and past paid add-ons (YETI koozie, golf towel, pre-DOTB4 marker).',
      keywords: 'swag merch stuff we all get commemorative golf ball sleeve 3 sticker wooden tees metal ball marker logo skunkworks optional archive historical past 2023 2024 2025 2026 yeti colster koozie coozie towel paid upgrade',
      actions: [
        { label: '2027 Included Kit', href: './swag.html#included' },
        { label: 'Past Kits (’23–’26)', href: './swag.html#kits' }
      ]
    },
    {
      id: 'squabbit',
      title: '2027 Live Scoring, Golf GPS & Leaderboard',
      category: 'Scoring',
      pageLabel: 'Charter',
      href: './index.html#squabbit',
      summary: 'Launching prior to the 2027 event: built-in in-app live scoring, Golf GPS, live leaderboards, and tee-time selection — right here in the Duffs app (replacing Squabbit)!',
      keywords: 'squabbit app live scoring leaderboard scorecard gps yardage ios android iphone phone select tee time',
      actions: []
    },
    {
      id: 'scoring-rules',
      title: 'Scoring Rules & Official Motto',
      category: 'Scoring',
      pageLabel: 'Charter',
      href: './index.html#scoring',
      summary: 'Stroke play — track every stroke, no matter how high! No shame in a high score, only GLORY. SWING BELOW THE BALLS!',
      keywords: 'rules scoring stroke play format mulligans handicap how does it work motto swing below the balls glory',
      actions: []
    },
    {
      id: 'stakes-trophies',
      title: 'Lord of the Duffs Trophy, Booby Prizes & Duffle Pig',
      category: 'Trophies',
      pageLabel: 'Charter',
      href: './index.html#stakes',
      summary: 'Highest 36-hole score wins the traveling trophy & Kurt Bonham’s booby prize. First to find a past Duffs ball wins The Duffle Pig.',
      keywords: 'lord of the duffs trophy prize stakes booby prize kurt bonham czar duffle pig lost ball commemorative taco bell hinged club highest score loser winner',
      actions: [
        { label: 'Trophy Case', href: './history.html#trophy-case' }
      ]
    },
    {
      id: 'trophy-case',
      title: 'Booby Prize & Duffle Pig Trophy Case',
      category: 'Trophies',
      pageLabel: 'The History',
      href: './history.html#trophy-case',
      featured: true,
      summary: 'Museum gallery of every Kurt Bonham Booby Prize (2023 Ball Retriever, 2024 Birdie Bath, 2025 90 Orange Nitro Crossfire Balls, 2026 Taco Bell Headcover & Angle Iron) plus The Duffle Pig (Duffer McSwine figurine).',
      keywords: 'trophy case booby prize prizes duffle pig duffer mcswine figurine kurt bonham taco bell driver headcover angle iron level best adjustable club hinged club 90 orange nitro crossfire golf balls birdie bath portable ball cleaner washer telescoping ball retriever unclaimed bounty',
      actions: [
        { label: 'Open Trophy Case', href: './history.html#trophy-case' }
      ]
    },
    {
      id: 'evolution-timeline',
      title: 'Evolution of the Invitational (2022–2027)',
      category: 'History',
      pageLabel: 'The History',
      href: './history.html#evolution',
      summary: 'Year-by-year milestones from the Original Six (2022) through Squabbit scoring, Wolves Game 7, 300+ scores, and 2027.',
      keywords: 'timeline evolution milestones years 2022 2023 2024 2025 2026 2027 growth history story',
      actions: []
    },
    {
      id: 'roll-of-honor',
      title: 'Past Lords of the Duffs & Booby Prizes (2023–2026)',
      category: 'History',
      pageLabel: 'History',
      href: './history.html#champions',
      summary: '2026: Nathan Guimont (307, Taco Bell cover & hinged club) · 2025: Josh O’Connor (309, 90 Nitro balls) · 2024: Luke Dlouhy (267, ball washer) · 2023: Josh O’Connor (ball retriever).',
      keywords: 'past winners champions roll of honor lords of the duffs 2026 2025 2024 2023 nathan guimont josh oconnor luke dlouhy booby prizes taco bell hinged club nitro balls portable ball washer collapsible ball retriever',
      actions: []
    },
    {
      id: 'scorebooks',
      title: 'Year-by-Year Scorebooks & Hole-by-Hole Cards',
      category: 'History',
      pageLabel: 'History',
      href: './history.html#scoreboards',
      summary: 'Expandable 36-hole Squabbit scorecards for 2026, 2025, and 2024 (plus pre-Squabbit notes for 2023 & 2022).',
      keywords: 'leaderboard scorebook scorecards scores results history 2026 2025 2024 2023 2022 pre-squabbit hole by hole putts',
      actions: []
    },
    {
      id: 'records',
      title: 'All-Time Records & Career Leaderboard',
      category: 'History',
      pageLabel: 'History',
      href: './history.html#records',
      summary: 'Hall of Glory & Infamy — lowest/highest rounds, single-hole blowups, birdies, and multi-year career standings.',
      keywords: 'records all time best worst lowest highest score birdie eagle blowup career leaderboard stats standings',
      actions: []
    },
    {
      id: 'photos',
      title: 'Photo Archive & Full Google Photos Albums',
      category: 'Photos',
      pageLabel: 'History',
      href: './history.html#photos',
      summary: 'Selected highlight gallery (including Timberwolves Game 7 at Kelly’s) and shared Google Photos albums for 2023–2026.',
      keywords: 'photos pictures pics gallery albums google photos upload memories timberwolves nuggets game 7 kellys bar cabin trophy highlights',
      actions: [
        { label: '2026 Album', href: 'https://photos.app.goo.gl/CycRHceCBTLnv2Uh9', external: true },
        { label: '2025 Album', href: 'https://photos.app.goo.gl/cgMkdLTLKmCVAgjj7', external: true },
        { label: '2024 Album', href: 'https://photos.app.goo.gl/vRLLmWnazUrNFFx59', external: true },
        { label: '2023 Album', href: 'https://photos.app.goo.gl/rMxcTCGfTciP74gm9', external: true }
      ]
    },
    {
      id: 'origin-story',
      title: 'Origin Story & Order Creed (May 23, 2022)',
      category: 'Founders',
      pageLabel: 'Founders',
      href: './founders.html#origin',
      summary: 'Six original Duffs at Red Wing Brewery & Country Inn, plus the official Order of the Duffs Creed, motto ("SWING BELOW THE BALLS!"), and Articles.',
      keywords: 'origin story history how it began 2022 inaugural first year red wing brewery riverwater ipa cheese logs country inn suites original six creed articles bylaws motto swing below the balls',
      actions: [
        { label: 'Read the Creed', href: './founders.html#creed' }
      ]
    },
    {
      id: 'founders-race-cup',
      title: 'Race to Break 100, Founders Cup & Iron Duffs',
      category: 'Founders',
      pageLabel: 'Founders',
      href: './founders.html#race-to-99',
      summary: 'Kurt vs. Doug vs. Bad Peter sub-100 tracker, Founders Cup Back-18 Suspicion Index, 2022–2027 Iron Duff attendance matrix, and Skunkworks crest gallery.',
      keywords: 'race to break 100 sub 100 99 kurt bonham doug moll peter griffin founders cup back 18 suspicion index lowlands highlands iron duff attendance streak jutty return skunkworks crests logos',
      actions: [
        { label: 'Race to 99', href: './founders.html#race-to-99' },
        { label: 'Founders Cup', href: './founders.html#founders-cup' }
      ]
    },
    {
      id: 'founders-hall',
      title: 'Hall of Founders (Class of 2022)',
      category: 'Founders',
      pageLabel: 'Founders',
      href: './founders.html#founders',
      summary: 'Jeff Helget (Chairman), Peter Griffin (Czar of Suspicious Score Improvement on the Back 18), Doug Moll (Czar of Exotic Libations), Justin “Jutty” Skyberg (Czar of Performance Altering Substances), Peter Larson (Poet Laureate), & Kurt Bonham (El Zar del Premio al Bobo).',
      keywords: 'founding members founders portraits hall of founders jeff helget chairman peter griffin czar suspicious score improvement back 18 doug moll czar exotic libations justin jutty skyberg performance altering substances peter larson poet laureate swing below the balls kurt bonham el zar del premio al bobo czar booby prizes',
      actions: []
    },
    {
      id: 'site-guide',
      title: 'Quick Site Guide & Welcome Tour',
      category: 'Guide',
      pageLabel: 'Guide',
      href: '#open-tour',
      summary: 'Re-open the 4-step overview of the site, Confirmed Duff Sign In, search tips, synced packing list, and installable phone app.',
      keywords: 'tutorial tour guide help welcome overview how to use site instructions tips',
      actions: []
    },
    {
      id: 'attendee-login',
      title: 'Confirmed Duff Sign In & Account',
      category: 'Account',
      pageLabel: 'Account',
      href: '#open-auth',
      summary: 'Sign in with Google or a passwordless email link (verified for confirmed 2027 Duffs) to sync your Packing List, highlight your stats, and unlock interactive features.',
      keywords: 'login sign in signin google email magic link account duff member attendee chairman admin allowlist profile',
      actions: []
    },
    {
      id: 'install-app',
      title: 'Install as Phone / Desktop App (PWA)',
      category: 'App',
      pageLabel: 'App',
      href: '#install-app',
      summary: 'Add Duffs on the Bluffs to your Home Screen for one-tap offline access at the course (one-tap on Android/Chrome, 2-tap Share menu on iPhone).',
      keywords: 'install app pwa phone home screen iphone android ios download offline icon mobile',
      actions: []
    }
  ];

  const FOUNDER_PROFILES = {
    'jeff helget': 'Founder & Chairman of the Committee of Duffs',
    'peter griffin': 'Founding Member and Czar of Suspicious Score Improvement on the Back 18',
    'doug moll': 'Founding Member and Czar of Exotic Libations',
    'justin skyberg': 'Founding Member and Czar of Performance Altering Substances',
    'peter larson': 'Founding Member and Poet Laureate · Coined "SWING BELOW THE BALLS!"',
    'kurt bonham': 'Founding Member and El Zar del Premio al Bobo'
  };

  const LORD_YEARS = {
    'nathan guimont': [2026],
    "josh o'connor": [2023, 2025],
    'luke dlouhy': [2024]
  };

  let playerItems = [];
  let playersLoaded = false;
  let playersLoading = false;

  function normalize(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u2018\u2019]/g, "'")
      .toLowerCase()
      .replace(/[^a-z0-9'\s$]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function buildPlayerItems() {
    if (playersLoaded) return;
    const data = window.DUFFS_HISTORY;
    if (!data || !Array.isArray(data.events)) return;

    const byName = new Map();
    data.events.forEach((ev) => {
      (ev.players || []).forEach((p) => {
        const key = normalize(p.name);
        if (!key) return;
        if (!byName.has(key)) {
          byName.set(key, { name: p.name, appearances: [] });
        }
        byName.get(key).appearances.push({
          year: ev.year,
          gross: p.gross,
          complete: Boolean(p.complete),
          holes: p.holesPlayed
        });
      });
    });

    // Ensure any founder not in Squabbit (if ever applicable) is still represented
    playerItems = Array.from(byName.entries()).map(([key, info]) => {
      const sorted = info.appearances.sort((a, b) => b.year - a.year);
      const scoresStr = sorted
        .map((a) => `${a.year}: ${a.gross}${a.complete ? '' : ` (${a.holes}h)`}`)
        .join(' · ');
      const lordYrs = LORD_YEARS[key] || [];
      const founderRole = FOUNDER_PROFILES[key] || '';
      const badges = [];
      if (founderRole) badges.push(founderRole);
      if (lordYrs.length) {
        badges.push(lordYrs.length > 1 ? `Lord of the Duffs (${lordYrs.join(', ')})` : `Lord of the Duffs (${lordYrs[0]})`);
      }
      const prefix = badges.length ? `${badges.join(' · ')} — ` : '';
      const isJutty = key === 'justin skyberg';
      return {
        id: `player-${key.replace(/\s+/g, '-')}`,
        title: isJutty ? 'Justin “Jutty” Skyberg' : info.name,
        category: founderRole ? 'Founder & Player' : 'Player',
        pageLabel: 'History',
        href: './history.html#career',
        summary: `${prefix}Squabbit scores: ${scoresStr}.`,
        keywords: `${info.name} ${isJutty ? 'jutty ' : ''}${founderRole} ${lordYrs.length ? 'lord of the duffs winner champion ' : ''}player golfer alum history score career ${sorted.map((a) => a.year).join(' ')}`,
        actions: founderRole
          ? [{ label: 'Founder Bio', href: './founders.html#founders' }]
          : []
      };
    });

    playersLoaded = true;
  }

  function ensureHistoryData(onReady) {
    if (window.DUFFS_HISTORY) {
      buildPlayerItems();
      if (onReady) onReady();
      return;
    }
    if (playersLoading) return;
    playersLoading = true;
    const script = document.createElement('script');
    script.src = './data/history-data.js';
    script.async = true;
    script.onload = () => {
      buildPlayerItems();
      if (onReady) onReady();
    };
    script.onerror = () => {
      playersLoading = false;
    };
    document.head.appendChild(script);
  }

  function scoreItem(item, queryNorm, tokens) {
    const titleNorm = normalize(item.title);
    const summaryNorm = normalize(item.summary);
    const keywordsNorm = normalize(item.keywords);
    const categoryNorm = normalize(item.category);
    const haystack = `${titleNorm} ${categoryNorm} ${keywordsNorm} ${summaryNorm}`;

    let score = 0;

    // Exact phrase match bonus
    if (titleNorm.includes(queryNorm)) score += 60;
    else if (keywordsNorm.includes(queryNorm)) score += 32;
    else if (summaryNorm.includes(queryNorm)) score += 24;

    let matchedTokens = 0;
    for (const tok of tokens) {
      let tokScore = 0;
      const wordBoundary = new RegExp(`(?:^|\\s)${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
      if (wordBoundary.test(titleNorm)) tokScore = 30;
      else if (titleNorm.includes(tok)) tokScore = 20;
      else if (wordBoundary.test(categoryNorm)) tokScore = 18;
      else if (wordBoundary.test(keywordsNorm)) tokScore = 16;
      else if (keywordsNorm.includes(tok)) tokScore = 11;
      else if (wordBoundary.test(summaryNorm)) tokScore = 10;
      else if (summaryNorm.includes(tok)) tokScore = 7;

      if (tokScore > 0) {
        matchedTokens++;
        score += tokScore;
      } else if (tok.length >= 4 && haystack.includes(tok.slice(0, -1))) {
        // Lightweight plural / trailing-letter tolerance (e.g. "courses" -> "course")
        matchedTokens += 0.7;
        score += 6;
      }
    }

    if (matchedTokens === 0) return 0;

    // Require high token coverage for multi-word queries, ignoring common stop words
    const meaningful = tokens.filter((t) => t.length >= 2 && !/^(the|and|for|are|what|where|when|how|who|does|our|can|get|from|with|about|into|this|that|there|is|in|to|of|on|at|do|we|a|i)$/.test(t));
    if (meaningful.length > 0) {
      let meaningfulHits = 0;
      for (const m of meaningful) {
        if (haystack.includes(m) || (m.length >= 4 && haystack.includes(m.slice(0, -1)))) {
          meaningfulHits++;
        }
      }
      if (meaningfulHits === 0) return 0;
      if (meaningfulHits === meaningful.length) score += 25;
      else score *= meaningfulHits / meaningful.length;
    }

    return score;
  }

  function searchItems(rawQuery) {
    const queryNorm = normalize(rawQuery);
    if (!queryNorm) {
      return STATIC_ITEMS.filter((item) => item.featured);
    }

    const tokens = queryNorm.split(' ').filter(Boolean);
    const allItems = [...STATIC_ITEMS, ...playerItems];

    return allItems
      .map((item) => ({ item, score: scoreItem(item, queryNorm, tokens) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((entry) => entry.item);
  }

  function getCurrentPageFile() {
    const path = window.location.pathname || '';
    const last = path.replace(/\/+$/, '').split('/').pop();
    if (!last) return 'index.html';
    const lower = last.toLowerCase();
    return lower.endsWith('.html') ? lower : `${lower}.html`;
  }

  function flashTarget(el) {
    if (!el) return;
    el.classList.remove('search-target-flash');
    void el.offsetWidth;
    el.classList.add('search-target-flash');
    window.setTimeout(() => el.classList.remove('search-target-flash'), 1900);
  }

  function navigateToResult(href, dialog) {
    if (!href) return;
    if (dialog && dialog.open) dialog.close();

    if (href === '#open-auth') {
      if (window.DUFFS_AUTH && typeof window.DUFFS_AUTH.openModal === 'function') {
        window.DUFFS_AUTH.openModal();
      }
      return;
    }
    if (href === '#open-tour') {
      if (typeof window.openDuffsTour === 'function') {
        window.openDuffsTour(0);
      }
      return;
    }
    if (href === '#install-app') {
      if (window.DUFFS_PWA && window.DUFFS_PWA.canPrompt()) {
        window.DUFFS_PWA.install();
      } else if (typeof window.openDuffsTour === 'function') {
        window.openDuffsTour(3);
      }
      return;
    }

    // Parse relative link like "./index.html#lodging"
    const clean = href.replace(/^\.\//, '');
    const [filePart, hashPart] = clean.split('#');
    const targetFile = (filePart || 'index.html').toLowerCase();
    const currentFile = getCurrentPageFile();

    if (targetFile === currentFile && hashPart) {
      const targetHash = `#${hashPart}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      } else {
        window.dispatchEvent(new Event('hashchange'));
      }
      // For attendees.html #payments / #picks, scroll to the roster section containing the tabs
      const targetEl = document.getElementById(hashPart) ||
        ((hashPart === 'payments' || hashPart === 'picks') ? document.getElementById('roster') : null);
      if (targetEl) {
        window.requestAnimationFrame(() => {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          flashTarget(targetEl);
        });
      }
      return;
    }

    window.location.href = href;
  }

  function createSearchUI() {
    const dialog = document.createElement('dialog');
    dialog.className = 'search-dialog';
    dialog.id = 'site-search-dialog';
    dialog.setAttribute('aria-label', 'Search Duffs on the Bluffs');

    dialog.innerHTML = `
      <div class="search-sheet">
        <div class="search-header">
          <div class="search-input-wrap">
            <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/>
              <line x1="16.65" y1="16.65" x2="21" y2="21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
            </svg>
            <input type="search" id="site-search-input" class="search-input" placeholder="Search courses, lodging, fees, players…" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Search Duffs on the Bluffs">
            <button type="button" id="site-search-clear" class="search-clear" aria-label="Clear search" hidden>&times;</button>
          </div>
          <button type="button" id="site-search-close" class="search-close-btn">Done</button>
        </div>
        <div class="search-body" id="site-search-body">
          <div class="search-chips-wrap" id="site-search-chips-wrap">
            <p class="search-section-label">Quick topics</p>
            <div class="search-chips" id="site-search-chips"></div>
          </div>
          <div class="search-results-head">
            <p class="search-section-label" id="site-search-status">Quick answers</p>
            <span class="search-kbd-hint" aria-hidden="true">↑↓ navigate · Enter open · Esc close</span>
          </div>
          <div class="search-results" id="site-search-results" role="listbox" aria-label="Search results"></div>
        </div>
      </div>
    `;

    document.body.appendChild(dialog);

    // Floating thumb-reachable search button for mobile / PWA once top nav scrolls away
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'search-fab';
    fab.setAttribute('aria-label', 'Search Duffs on the Bluffs');
    fab.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.3"/>
        <line x1="16.65" y1="16.65" x2="21" y2="21" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>
      </svg>
      <span>Search</span>
    `;
    document.body.appendChild(fab);

    const input = dialog.querySelector('#site-search-input');
    const clearBtn = dialog.querySelector('#site-search-clear');
    const closeBtn = dialog.querySelector('#site-search-close');
    const chipsWrap = dialog.querySelector('#site-search-chips-wrap');
    const chipsEl = dialog.querySelector('#site-search-chips');
    const statusEl = dialog.querySelector('#site-search-status');
    const resultsEl = dialog.querySelector('#site-search-results');

    let activeIndex = -1;
    let currentResults = [];

    // Render quick chips
    chipsEl.innerHTML = QUICK_CHIPS.map((chip) => `
      <button type="button" class="search-chip" data-chip-query="${escapeHtml(chip.query)}">${escapeHtml(chip.label)}</button>
    `).join('');

    chipsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-chip-query]');
      if (!btn) return;
      input.value = btn.dataset.chipQuery;
      renderResults();
      const bodyEl = dialog.querySelector('#site-search-body');
      if (bodyEl) bodyEl.scrollTop = 0;
    });

    function updateActiveHighlight() {
      const cards = resultsEl.querySelectorAll('.search-result');
      cards.forEach((card, idx) => {
        const isActive = idx === activeIndex;
        card.classList.toggle('is-selected', isActive);
        card.setAttribute('aria-selected', String(isActive));
        if (isActive) card.scrollIntoView({ block: 'nearest' });
      });
    }

    function renderResults() {
      const query = input.value.trim();
      clearBtn.hidden = query.length === 0;
      chipsWrap.hidden = query.length > 0;

      currentResults = searchItems(query);
      activeIndex = -1;

      if (!query) {
        statusEl.textContent = 'Popular lookups';
      } else if (currentResults.length === 0) {
        statusEl.textContent = 'No matches';
      } else {
        statusEl.textContent = `${currentResults.length} ${currentResults.length === 1 ? 'result' : 'results'}`;
      }

      if (currentResults.length === 0) {
        resultsEl.innerHTML = `
          <div class="search-empty">
            <p>No exact match for <strong>“${escapeHtml(query)}”</strong>.</p>
            <p>Try searching for a course (Mississippi National, Red Wing), lodging, fees, packing list, Squabbit, photos, or a Duff’s name.</p>
          </div>
        `;
        return;
      }

      resultsEl.innerHTML = currentResults.map((item, idx) => {
        const actionsHtml = (item.actions && item.actions.length)
          ? `<div class="search-result-actions">${item.actions.map((act) => {
              const attrs = act.external
                ? 'target="_blank" rel="noopener"'
                : (act.download ? `download="${escapeHtml(act.download)}"` : '');
              const arrow = act.external ? ' ↗' : '';
              return `<a class="search-action-pill" href="${escapeHtml(act.href)}" ${attrs}>${escapeHtml(act.label)}${arrow}</a>`;
            }).join('')}</div>`
          : '';

        return `
          <div class="search-result" role="option" aria-selected="false" data-result-idx="${idx}">
            <a class="search-result-main" href="${escapeHtml(item.href)}">
              <div class="search-result-top">
                <span class="search-result-title">${escapeHtml(item.title)}</span>
                <span class="search-result-badge">${escapeHtml(item.category)}</span>
              </div>
              <p class="search-result-summary">${escapeHtml(item.summary)}</p>
            </a>
            ${actionsHtml}
          </div>
        `;
      }).join('');
    }

    resultsEl.addEventListener('click', (e) => {
      // Allow direct external / download action pills to open normally
      const actionPill = e.target.closest('.search-action-pill');
      if (actionPill) {
        if (!actionPill.target && !actionPill.hasAttribute('download')) {
          e.preventDefault();
          navigateToResult(actionPill.getAttribute('href'), dialog);
        } else {
          dialog.close();
        }
        return;
      }

      const mainLink = e.target.closest('.search-result-main');
      if (mainLink) {
        e.preventDefault();
        navigateToResult(mainLink.getAttribute('href'), dialog);
      }
    });

    function openSearch(initialQuery) {
      if (typeof initialQuery === 'string') {
        input.value = initialQuery;
      }
      renderResults();
      ensureHistoryData(() => {
        if (dialog.open && input.value.trim()) renderResults();
      });
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
      document.body.classList.add('search-open');
      // Focus synchronously inside user gesture for iOS Safari / PWA keyboard
      input.focus({ preventScroll: true });
      if (input.value) input.select();
    }

    function closeSearch() {
      if (dialog.open) dialog.close();
    }

    dialog.addEventListener('close', () => {
      document.body.classList.remove('search-open');
    });

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeSearch();
    });

    closeBtn.addEventListener('click', closeSearch);

    clearBtn.addEventListener('click', () => {
      input.value = '';
      renderResults();
      input.focus();
    });

    input.addEventListener('input', renderResults);

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!currentResults.length) return;
        activeIndex = (activeIndex + 1) % currentResults.length;
        updateActiveHighlight();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!currentResults.length) return;
        activeIndex = activeIndex <= 0 ? currentResults.length - 1 : activeIndex - 1;
        updateActiveHighlight();
      } else if (e.key === 'Enter') {
        if (!currentResults.length) return;
        const chosen = currentResults[activeIndex >= 0 ? activeIndex : 0];
        if (chosen) {
          e.preventDefault();
          navigateToResult(chosen.href, dialog);
        }
      }
    });

    // Wire all nav search buttons + floating mobile button
    document.querySelectorAll('[data-search-open]').forEach((btn) => {
      btn.addEventListener('click', () => openSearch());
    });
    fab.addEventListener('click', () => openSearch());
    window.openDuffsSearch = openSearch;

    // Keyboard shortcuts: Cmd/Ctrl + K or "/" outside inputs
    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      const isEditable = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (dialog.open) closeSearch();
        else openSearch();
      } else if (e.key === '/' && !isEditable && !dialog.open && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        openSearch();
      }
    });

    // Show floating search FAB on mobile only when the top .site-nav has scrolled out of view
    const siteNav = document.querySelector('.site-nav');
    if (siteNav && 'IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        // Show FAB when nav is scrolled past above the viewport
        const scrolledPast = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;
        fab.classList.toggle('is-visible', scrolledPast);
      }, { threshold: 0 });
      obs.observe(siteNav);
    }

    // Build player index immediately if history-data.js is already loaded on this page
    if (window.DUFFS_HISTORY) {
      buildPlayerItems();
    }

    initStickyBrandMorph();
  }

  // Smoothly shrink & glide the hero Duffs logo into the sticky header bar on scroll (desktop & mobile)
  function initStickyBrandMorph() {
    const heroLogo = document.querySelector('.duffs-logo, .subpage-logo');
    const heroSection = document.querySelector('.hero, .subpage-hero');
    const navStack = document.querySelector('.nav-stack');
    const navInner = document.querySelector('.site-nav-inner');
    const siteNav = document.querySelector('.site-nav');
    if (!heroLogo || !heroSection || !navStack || !navInner || !siteNav) return;

    const currentPage = getCurrentPageFile();
    const isHome = currentPage === 'index.html';

    // Desktop sticky nav logo slot
    const brandLink = document.createElement('a');
    brandLink.className = 'nav-brand-logo';
    brandLink.href = isHome ? '#top' : './index.html';
    brandLink.setAttribute('aria-label', isHome ? 'Back to top — Duffs on the Bluffs' : 'Duffs on the Bluffs home');
    const brandImg = document.createElement('img');
    brandImg.src = './images/duffs-logo-440.webp';
    brandImg.width = 440;
    brandImg.height = 250;
    brandImg.alt = '';
    brandLink.appendChild(brandImg);
    navInner.insertBefore(brandLink, navInner.firstChild);

    // Mobile compact sticky header bar (< 960px) — streamlined for native bottom tab bar
    const mobileBar = document.createElement('div');
    mobileBar.className = 'mobile-brand-bar';
    const pageTitleMap = {
      'index.html': 'The Charter',
      'attendees.html': 'The Field',
      'history.html': 'The History',
      'founders.html': 'The Founders'
    };
    const currentLabel = pageTitleMap[currentPage] || 'Duffs 2027';
    mobileBar.innerHTML = `
      <a class="mobile-brand-logo" href="${isHome ? '#top' : './index.html'}" aria-label="${isHome ? 'Back to top — Duffs on the Bluffs' : 'Duffs on the Bluffs home'}">
        <img src="./images/duffs-logo-440.webp" width="440" height="250" alt="">
      </a>
      <span class="mobile-brand-title">${currentLabel}</span>
      <div class="mobile-brand-actions">
        <button type="button" class="mobile-brand-search" data-search-open aria-label="Search site">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><line x1="16.65" y1="16.65" x2="21" y2="21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
          <span>Search</span>
        </button>
        <button type="button" class="mobile-brand-auth" data-auth-mobile-btn data-auth-open hidden aria-label="Attendee account"></button>
      </div>
    `;
    document.body.appendChild(mobileBar);
    if (window.DUFFS_AUTH && typeof window.DUFFS_AUTH.refreshUI === 'function') {
      window.DUFFS_AUTH.refreshUI();
    }
    const mobileLogoLink = mobileBar.querySelector('.mobile-brand-logo');
    const mobileLogoImg = mobileBar.querySelector('.mobile-brand-logo img');

    if (isHome) {
      const scrollTop = (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      brandLink.addEventListener('click', scrollTop);
      if (mobileLogoLink) mobileLogoLink.addEventListener('click', scrollTop);
    }

    const flyer = document.createElement('img');
    flyer.className = 'scroll-brand-flyer';
    flyer.src = heroLogo.currentSrc || heroLogo.getAttribute('src') || './images/duffs-logo-1000.webp';
    flyer.alt = '';
    flyer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(flyer);

    const desktopMql = window.matchMedia('(min-width: 960px)');
    const reducedMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    function resetAll() {
      heroLogo.style.visibility = '';
      brandLink.style.setProperty('--brand-p', '0');
      brandLink.classList.remove('is-docked');
      mobileBar.style.setProperty('--mbar-p', '0');
      mobileBar.classList.remove('is-active');
      if (mobileLogoLink) mobileLogoLink.classList.remove('is-docked');
      flyer.classList.remove('is-flying');
    }

    function update() {
      rafId = 0;
      const isDesktop = desktopMql.matches;
      const heroRect = heroSection.getBoundingClientRect();
      const endY = Math.max(120, heroRect.bottom + window.scrollY);
      const y = Math.max(0, window.scrollY);
      const rawP = Math.max(0, Math.min(1, y / endY));

      if (isDesktop) {
        // Ensure mobile bar is cleared on desktop
        mobileBar.style.setProperty('--mbar-p', '0');
        mobileBar.classList.remove('is-active');
        if (mobileLogoLink) mobileLogoLink.classList.remove('is-docked');

        if (reducedMql.matches) {
          flyer.classList.remove('is-flying');
          heroLogo.style.visibility = '';
          const docked = rawP >= 0.85;
          brandLink.style.setProperty('--brand-p', docked ? '1' : '0');
          brandLink.classList.toggle('is-docked', docked);
          return;
        }

        if (rawP <= 0.002) {
          resetAll();
          return;
        }

        const t = rawP * rawP * (3 - 2 * rawP);
        brandLink.style.setProperty('--brand-p', t.toFixed(4));

        if (rawP >= 0.998) {
          heroLogo.style.visibility = 'hidden';
          flyer.classList.remove('is-flying');
          brandLink.classList.add('is-docked');
          return;
        }

        brandLink.classList.remove('is-docked');
        const hRect = heroLogo.getBoundingClientRect();
        if (!hRect.width || !hRect.height) return;

        const dockRect = brandLink.getBoundingClientRect();
        const navRect = siteNav.getBoundingClientRect();
        const targetW = parseFloat(window.getComputedStyle(brandImg).width) || 72;
        const aspect = hRect.height / hRect.width;
        const targetH = targetW * aspect;
        const targetLeft = dockRect.left;
        const targetTop = navRect.top + (navRect.height - targetH) / 2;

        const curLeft = hRect.left + (targetLeft - hRect.left) * t;
        const curTop = hRect.top + (targetTop - hRect.top) * t;
        const scale = (hRect.width + (targetW - hRect.width) * t) / hRect.width;

        heroLogo.style.visibility = 'hidden';
        flyer.style.width = `${hRect.width}px`;
        flyer.style.height = `${hRect.height}px`;
        flyer.style.transform = `translate3d(${curLeft.toFixed(2)}px, ${curTop.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        flyer.classList.add('is-flying');
        return;
      }

      // Mobile (< 960px): glide hero logo smoothly into the compact sticky mobile brand bar
      brandLink.style.setProperty('--brand-p', '0');
      brandLink.classList.remove('is-docked');

      if (reducedMql.matches) {
        flyer.classList.remove('is-flying');
        heroLogo.style.visibility = '';
        const docked = rawP >= 0.85;
        mobileBar.style.setProperty('--mbar-p', docked ? '1' : '0');
        mobileBar.classList.toggle('is-active', docked);
        if (mobileLogoLink) mobileLogoLink.classList.toggle('is-docked', docked);
        return;
      }

      if (rawP <= 0.005) {
        resetAll();
        return;
      }

      const t = rawP * rawP * (3 - 2 * rawP);
      // Slide mobile bar down gently during the second half of the hero scroll
      const barP = Math.max(0, Math.min(1, (rawP - 0.3) / 0.7));
      const barEase = barP * barP * (3 - 2 * barP);
      mobileBar.style.setProperty('--mbar-p', barEase.toFixed(4));
      mobileBar.classList.toggle('is-active', barEase > 0.6);

      if (rawP >= 0.995) {
        heroLogo.style.visibility = 'hidden';
        flyer.classList.remove('is-flying');
        if (mobileLogoLink) mobileLogoLink.classList.add('is-docked');
        return;
      }

      if (mobileLogoLink) mobileLogoLink.classList.remove('is-docked');
      const hRect = heroLogo.getBoundingClientRect();
      if (!hRect.width || !hRect.height || !mobileLogoLink || !mobileLogoImg) return;

      const barH = mobileBar.offsetHeight || 50;
      const targetW = parseFloat(window.getComputedStyle(mobileLogoImg).width) || 56;
      const aspect = hRect.height / hRect.width;
      const targetH = targetW * aspect;
      const targetLeft = mobileLogoLink.offsetLeft;
      const targetTop = (barH - targetH) / 2;

      const curLeft = hRect.left + (targetLeft - hRect.left) * t;
      const curTop = hRect.top + (targetTop - hRect.top) * t;
      const scale = (hRect.width + (targetW - hRect.width) * t) / hRect.width;

      heroLogo.style.visibility = 'hidden';
      flyer.style.width = `${hRect.width}px`;
      flyer.style.height = `${hRect.height}px`;
      flyer.style.transform = `translate3d(${curLeft.toFixed(2)}px, ${curTop.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      flyer.classList.add('is-flying');
    }

    function schedule() {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    if (heroLogo.complete) schedule();
    else heroLogo.addEventListener('load', schedule, { once: true });
    schedule();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createSearchUI);
  } else {
    createSearchUI();
  }
})();
