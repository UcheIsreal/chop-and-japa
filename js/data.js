window.CJ = window.CJ || {};

(function () {
  const FOODS = {
    gala: { id: 'gala', name: 'Gala Roll', price: 250, hunger: 18, kind: 'snack', eatTime: 0 },
    meatpie: { id: 'meatpie', name: 'Hot Meat Pie', price: 500, hunger: 26, kind: 'snack', eatTime: 0 },
    zobo: { id: 'zobo', name: 'Cold Zobo', price: 300, hunger: 20, kind: 'snack', eatTime: 0 },
    chinchin: { id: 'chinchin', name: 'Chin-Chin Pack', price: 350, hunger: 18, kind: 'snack', eatTime: 0 },
    chips: { id: 'chips', name: 'Plantain Chips', price: 300, hunger: 17, kind: 'snack', eatTime: 0 },
    puffpuff: { id: 'puffpuff', name: 'Puff-Puff Bag', price: 400, hunger: 22, kind: 'snack', eatTime: 0 },
    okpa: { id: 'okpa', name: 'Hot Okpa Wrap', price: 500, hunger: 28, kind: 'snack', eatTime: 0 },
    bole: { id: 'bole', name: 'Roasted Bole', price: 600, hunger: 30, kind: 'snack', eatTime: 0 },
    buns: { id: 'buns', name: 'Crispy Buns', price: 300, hunger: 18, kind: 'snack', eatTime: 0 },
    agege: { id: 'agege', name: 'Warm Agege Bread', price: 700, hunger: 30, kind: 'snack', eatTime: 0 },
    donut: { id: 'donut', name: 'Jam Doughnut', price: 450, hunger: 22, kind: 'snack', eatTime: 0 },
    malt: { id: 'malt', name: 'Chilled Malt', price: 550, hunger: 22, kind: 'snack', eatTime: 0 },
    shawarma: { id: 'shawarma', name: 'Campus Shawarma', price: 1200, hunger: 36, kind: 'snack', eatTime: 0 },
    suya: { id: 'suya', name: 'Spicy Beef Suya', price: 1000, hunger: 34, kind: 'snack', eatTime: 0 },
    jollof: { id: 'jollof', name: 'Party Jollof Plate', price: 1500, hunger: 44, kind: 'meal', eatTime: 2.7 },
    friedrice: { id: 'friedrice', name: 'Fried Rice & Dodo', price: 1600, hunger: 44, kind: 'meal', eatTime: 2.7 },
    egusi: { id: 'egusi', name: 'Egusi & Pounded Yam', price: 1900, hunger: 50, kind: 'meal', eatTime: 3.0 },
    chicken: { id: 'chicken', name: 'Chicken & Chips', price: 2100, hunger: 48, kind: 'meal', eatTime: 2.8 },
    abacha: { id: 'abacha', name: 'Abacha & Fish', price: 1400, hunger: 42, kind: 'meal', eatTime: 2.5 },
    okpapap: { id: 'okpapap', name: 'Okpa & Akamu', price: 1100, hunger: 38, kind: 'meal', eatTime: 2.4 },
    peppersoup: { id: 'peppersoup', name: 'Pepper Soup & Yam', price: 1800, hunger: 48, kind: 'meal', eatTime: 2.8 },
    nkwobi: { id: 'nkwobi', name: 'Senate VIP Feast', price: 2500, hunger: 55, kind: 'meal', eatTime: 3.1 }
  };

  const CAST = [
    {
      id: 'chidi',
      name: 'Chidi Okafor',
      role: 'PROTAGONIST • 400L ENG',
      bio: 'Sharp, perpetually broke final-year student surviving Exam Week on ₦42.50. Armed with a heavy textbook, bottle caps, a cracked phone, and a secret IOU notebook.'
    },
    {
      id: 'seyi',
      name: 'Seyi "Broke-Sage"',
      role: 'ROOMMATE & CO-CONSPIRATOR',
      bio: 'Finished the last scoop of garri at 2 AM while cramming Thermodynamics. Hangs out in the Akoka Hub Plaza feeding Chidi intel over CampusChat.'
    },
    {
      id: 'iya',
      name: 'Iya Basira',
      role: 'AKOKA PLAZA OWNER',
      bio: 'Legendary Lagos auntie who can spot a missing Gala from thirty paces. Easily lured away by a mysterious metallic clink near her crates.'
    },
    {
      id: 'adaeze',
      name: 'Adaeze',
      role: 'MEGA-MART SUPERVISOR',
      bio: 'Sharp-eyed floor manager running the supermarket aisles and CCTV monitors. Never misses a missing bakery tray.'
    },
    {
      id: 'kola',
      name: 'Broda Kola',
      role: 'LAGOON BUKA MANAGER',
      bio: 'Brisk, proud waiter who balances silver trays at warp speed. Zero tolerance for dine-and-dash scholars.'
    },
    {
      id: 'nkechi',
      name: 'Mama Nkechi',
      role: 'ODENIGBO OKPA AUNTIE',
      bio: 'Heart of gold, eagle eyes. Runs the beloved okpa estate on the hill while putting her own daughter through nursing school.'
    },
    {
      id: 'chinedu',
      name: 'Chinedu',
      role: 'BOLE GRILL APPRENTICE',
      bio: 'Fans the glowing plantain charcoal all afternoon. Quick on his feet and loves calling out anyone reaching for hot roasted fish.'
    },
    {
      id: 'sani',
      name: 'Mallam Sani',
      role: 'SUYA MASTER & STORYTELLER',
      bio: 'Runs the famous evening suya grill in Odenigbo. Knows every campus rumor and respects students who hustle honestly.'
    },
    {
      id: 'musa',
      name: 'Oga Musa',
      role: 'CHIEF CAMPUS SECURITY',
      bio: 'Uniform pressed, brass whistle polished, flashlight beam blazing. Commands campus lockdown whenever your Heat climbs.'
    },
    {
      id: 'tunde',
      name: 'Tunde Gist',
      role: 'CAMPUS GIST TV BLOGGER',
      bio: 'Always livestreaming. Spots you twice as fast, raises campus Heat instantly, and summons nearby guards for viral content.'
    }
  ];

  const UPGRADES = [
    {
      id: 'slippers',
      name: 'Silent Palm Slippers',
      icon: '🩴',
      desc: '+16% sneak speed & -20% sprint noise per level.',
      costs: [120, 240, 400]
    },
    {
      id: 'chewer',
      name: 'Fast Chewer',
      icon: '🍽️',
      desc: 'Finish Dine & Dash hot meals 16% faster per level.',
      costs: [120, 240, 400]
    },
    {
      id: 'pockets',
      name: 'Deep Cargo Pockets',
      icon: '🪙',
      desc: '+2 starting bottle caps & +45px throw range per level.',
      costs: [100, 210, 360]
    },
    {
      id: 'scholar',
      name: "Scholar's Aura",
      icon: '📖',
      desc: 'Textbook blocks even more suspicion & faster walk while reading.',
      costs: [140, 280, 450]
    },
    {
      id: 'stomach',
      name: 'Iron Stomach',
      icon: '🔥',
      desc: '-15% hunger drain & +22% stamina recovery per level.',
      costs: [130, 260, 420]
    }
  ];

  const RADIO_STATIONS = [
    { id: 'auto', name: 'Campus Auto FM', vibe: 'Matches Lagos / East & Chase' },
    { id: 'lagos', name: '99.1 Eko Afrobeat', vibe: 'Warm Lagos groove & log drums' },
    { id: 'east', name: '104.5 Enugu Highlife', vibe: 'Sunny Eastern guitar & kalimba' },
    { id: 'lofi', name: 'Midnight Hostel Lo-Fi', vibe: 'Chill exam-reading chords' },
    { id: 'off', name: 'Radio Off (SFX Only)', vibe: 'Pure footsteps & street vibes' }
  ];

  // Dynamic WhatsApp-style CampusChat messages unlocked as player progresses
  function getChatThreads(save) {
    const cleared = Object.keys(save.cleared || {}).filter((k) => save.cleared[k]).length;
    const totalIou = (save.totalIou || 0).toLocaleString();
    const caughtCount = save.caughtCount || 0;

    const seyiMsgs = [
      { from: 'Seyi', text: 'Bro I am SO sorry about the garri 😭 Thermodynamics almost ended me at 2 AM.' },
      { from: 'You', text: 'My bank balance is literally ₦42.50. If I faint in the exam hall I am haunting your bunk.' },
      { from: 'Seyi', text: 'Walk around Akoka Gate! Hold RIGHT-CLICK or V to peer down aisles before stepping out. And flip breaker boxes to shout DOWN NEPA! ⚡' }
    ];
    if (cleared >= 1) seyiMsgs.push({ from: 'Seyi', text: 'NO WAY you actually cleared Iya Basira’s Plaza 😂 Try the Mega-Mart next—watch those sweeping CCTV cameras!' });
    if (cleared >= 2) seyiMsgs.push({ from: 'Seyi', text: 'Adaeze is still staring at the empty bakery tray! Lagoon Buka awaits at sunset 🌅' });
    if (cleared >= 3) seyiMsgs.push({ from: 'Seyi', text: 'Take the yellow Express Bus on the east side of the hub straight to Odenigbo Hill! Bring me back hot okpa!' });
    if (cleared >= 5) seyiMsgs.push({ from: 'Seyi', text: 'One last night! Senate Night Market has Tunde Gist livestreaming. Don’t make me defend you in the group chat!' });
    if (cleared >= 6) seyiMsgs.push({ from: 'Seyi', text: 'LEGEND OF TWO CAMPUSES!! 🎓 You actually paid everyone back ×2. Respect forever.' });
    seyiMsgs.push({ from: 'Seyi', text: 'NEW 3.0: Need honest Cred? Grab the orange 📦 Side-Hustle Errand in the hub! Also watch for 👔 staff disguises in backrooms—they fool normal workers!' });

    const momMsgs = [
      { from: 'Mom ❤️', text: 'Chidi my son, good morning! How is your reading going?' },
      { from: 'Mom ❤️', text: 'I tried sending your upkeep ₦20,000 twice, bank says "inter-switch network maintenance". Please buy one meat pie and manage till it drops!' },
      { from: 'You', text: 'No worries Mom, I am... creatively managing 😅' }
    ];
    if (cleared >= 3) momMsgs.push({ from: 'Mom ❤️', text: 'Safe journey to Odenigbo! Greet people well and don’t skip breakfast o!' });
    if (cleared >= 6) momMsgs.push({ from: 'Mom ❤️', text: 'THE ALERT FINALLY DROPPED! Wait—you already graduated and paid back all the aunties?! My brilliant engineer! 🥳' });

    const gistMsgs = [
      { from: 'Campus Gist TV', text: '🚨 BREAKING: Exam Week has begun! Price of Gala holds steady at ₦250 while garri futures skyrocket.' },
      { from: 'Campus Gist TV', text: '👀 RUMOR: Students spotted holding engineering textbooks upside-down near snack counters.' }
    ];
    if (caughtCount > 0) {
      gistMsgs.push({ from: 'Campus Gist TV', text: `🔥 VIRAL CLIP (${caughtCount}×): Unidentified 400L student caught doing the Dance of Shame! Over 14K reposts!` });
    }
    if (cleared >= 2) {
      gistMsgs.push({ from: 'Campus Gist TV', text: '🕵️ Akoka Mega-Mart confirms mysterious disappearance of warm Agege bread during a brief blackout.' });
    }
    if (cleared >= 4) {
      gistMsgs.push({ from: 'Campus Gist TV', text: `📓 UPDATE: A polite phantom has reportedly racked up ₦${totalIou} in "secret IOUs" across Lagos & Odenigbo!` });
    }
    if (cleared >= 6) {
      gistMsgs.push({ from: 'Campus Gist TV', text: '💚 HEARTWARMING: The "Phantom Scholar" just walked back as a graduate and paid every single vendor DOUBLE!' });
    }

    const repMsgs = [
      { from: 'Class Rep (400L)', text: 'REMINDER: MTH 401 is 9 AM sharp. Bring calculators, ID cards, and faith.' },
      { from: 'Class Rep (400L)', text: 'Also Oga Musa says whoever keeps tossing bottle caps near Akoka Gate should please stop 💀' }
    ];
    if (cleared >= 3) repMsgs.push({ from: 'Class Rep (400L)', text: 'Practical groups 1–4 report to Odenigbo Hill campus! Express bus leaves from Akoka Gate every 10 mins.' });

    return [
      { id: 'seyi', name: 'Seyi (Roommate)', avatar: 'seyi', messages: seyiMsgs },
      { id: 'gist', name: 'Campus Gist TV 📺', avatar: 'tunde', messages: gistMsgs },
      { id: 'mom', name: 'Mom ❤️', avatar: 'nkechi', messages: momMsgs },
      { id: 'rep', name: '400L Class Rep', avatar: 'kola', messages: repMsgs }
    ];
  }

  const AMBIENT_BANTER_LAGOS = [
    'Who took my past questions?!',
    'Gala is ₦250 now, omo…',
    'Did you hear NEPA blink?',
    'That Jollof aroma is unfair!',
    'MTH 401 was pure wickedness.',
    'Oga Musa is on patrol today o.',
    'Bank network don hang again.',
    'Hold your textbook, look serious!',
    'Eko for show, sapa for real.',
    'Cold Zobo hits different!'
  ];

  const AMBIENT_BANTER_EAST = [
    'Nwanne, this okpa is hot!',
    'Odenigbo breeze is too sweet.',
    'Did you hear about the Akoka ghost?',
    'Bole & roasted fish after exam!',
    'Chinedu, fan that charcoal well!',
    'Even the goats look hungry today.',
    'Keke fare went up again o!',
    'Mama Nkechi is too kind, biko.',
    'Tunde Gist is filming everywhere!',
    'Abacha with plenty kpomo…'
  ];

  const DANCE_SIGNS = [
    'SAPA NO BE MY MATE!',
    'ABEG, MY TRANSFER DEY HANG!',
    'HUNGER WAN KILL 400L STUDENT!',
    'MY ROOMMATE FINISH MY GARRI!',
    'NA ONLY {ITEM} I CARRY O!',
    'BANK NETWORK FAIL ME!',
    'ABEG, I GET EXAM BY 9 AM!',
    'NO ALLOWANCE SINCE LAST MONTH!'
  ];

  const DANCE_MOVES = [
    { id: 0, key: 'A', name: 'Panic Shaku' },
    { id: 1, key: 'W', name: 'Awkward Zanku' },
    { id: 2, key: 'D', name: 'Shy Two-Step' },
    { id: 3, key: 'S', name: 'Legwork Hop' }
  ];

  // Legitimate Hub Side-Hustle Errands for extra Street Cred XP!
  const ERRANDS = {
    lagos: [
      { id: 'l_pq', title: 'Past Questions Express', desc: 'Deliver Seyi’s printed past questions to the student outside Akoka Mega-Mart.', x: 650, y: 380, time: 32, xp: 65, icon: '📄' },
      { id: 'l_board', title: 'Post Exam Timetable', desc: 'Pin the updated 400L exam timetable onto the Campus Noticeboard.', x: 1179, y: 560, time: 30, xp: 60, icon: '📌' },
      { id: 'l_bus', title: 'Zobo Parcel Drop', desc: 'Carry a chilled Zobo pack over to the Peace Express Bus terminal.', x: 1410, y: 560, time: 34, xp: 75, icon: '📦' },
      { id: 'l_buka', title: 'Return Buka Cooler', desc: 'Drop off the empty insulated flask outside Lagoon Buka Lounge.', x: 1240, y: 395, time: 34, xp: 70, icon: '🧊' }
    ],
    east: [
      { id: 'e_suya', title: 'Hot Suya Delivery', desc: 'Bring Mallam Sani’s spiced suya wrap to the student chilling near the big mango tree.', x: 760, y: 590, time: 32, xp: 70, icon: '🍢' },
      { id: 'e_bus', title: 'Bus Driver Water Run', desc: 'Deliver cold water to the Lagos Express Bus driver before departure.', x: 295, y: 560, time: 36, xp: 75, icon: '💧' },
      { id: 'e_mart', title: 'Lab Manual Pickup', desc: 'Drop the signed engineering manual outside Odenigbo Fresh-Mart.', x: 730, y: 365, time: 32, xp: 65, icon: '📘' },
      { id: 'e_nkechi', title: 'Okpa Leaf Bundle', desc: 'Carry fresh banana leaves over to Mama Nkechi’s Estate entrance.', x: 520, y: 365, time: 34, xp: 75, icon: '🌿' }
    ]
  };

  // Lagos-Life-inspired careers & legitimate campus hustles
  const JOBS = [
    { id: 'dispatch', name: 'Campus Dispatch Runner', tier: 1, pay: 650, energy: 14, hunger: 6, reqInt: 1, reqHustle: 1, reqPower: 0, rep: 4, xp: 15, desc: 'Deliver urgent parcels across hostels and faculties.' },
    { id: 'pos', name: 'POS Agent Shift', tier: 1, pay: 1000, energy: 20, hunger: 8, reqInt: 2, reqHustle: 1, reqPower: 0, rep: 6, xp: 20, desc: 'Handle withdrawals and calm down "network failed" queues.' },
    { id: 'tutor', name: 'Tutor 100L Juniors', tier: 2, pay: 1850, energy: 24, hunger: 8, reqInt: 4, reqHustle: 2, reqPower: 0, rep: 12, xp: 30, desc: 'Coach freshmen in calculus & physics until they shout "Prof!"' },
    { id: 'guide', name: 'Past-Question Study Guide', tier: 2, pay: 2700, energy: 26, hunger: 10, reqInt: 6, reqHustle: 3, reqPower: 0, rep: 16, xp: 35, desc: 'Compile clean solved revision notes for exam-week students.' },
    { id: 'ta', name: 'Lab & Exam-Prep Assistant', tier: 2, pay: 3900, energy: 30, hunger: 10, reqInt: 8, reqHustle: 4, reqPower: 0, rep: 22, xp: 45, desc: 'Run mock practice drills and assist lecturers with grading.' },
    { id: 'design', name: 'Freelance CAD / UI Design', tier: 3, pay: 5800, energy: 32, hunger: 10, reqInt: 10, reqHustle: 5, reqPower: 1, rep: 26, xp: 55, desc: 'Design crisp posters & CAD drawings. Needs Power Bank+.' },
    { id: 'dev', name: 'Remote Junior Web Dev', tier: 3, pay: 9800, energy: 35, hunger: 12, reqInt: 12, reqHustle: 7, reqPower: 2, rep: 35, xp: 75, desc: 'Ship client websites from campus. Needs Generator+.' },
    { id: 'consult', name: 'Engineering Consultant', tier: 3, pay: 16500, energy: 38, hunger: 12, reqInt: 15, reqHustle: 9, reqPower: 2, rep: 50, xp: 100, desc: 'Full Odogwu status! Buy everyone Party Jollof legally.' }
  ];

  const POWER_TIERS = [
    { lv: 0, name: 'Candle & Phone Torch', cost: 0, bonus: 'Starter power' },
    { lv: 1, name: 'Heavy Power Bank', cost: 2500, bonus: 'Unlocks CAD/UI gigs • -10% energy' },
    { lv: 2, name: '"I Better Pass My Neighbour"', cost: 8500, bonus: 'Unlocks Remote Dev • +12% pay' },
    { lv: 3, name: 'Solar Inverter Setup', cost: 22000, bonus: '24/7 light • +28% pay on all gigs' }
  ];

  const HOUSING_TIERS = [
    { lv: 0, name: 'Jaja Hall 4-Man Bunk', cost: 0, maxEnergy: 100, bonus: 'Classic hostel life' },
    { lv: 1, name: 'Yaba Self-Contain', cost: 6000, maxEnergy: 125, bonus: '125 Energy • Smart-Casual Jacket!' },
    { lv: 2, name: 'Mainland Modern Studio', cost: 18000, maxEnergy: 150, bonus: '150 Energy • +15% all pay' },
    { lv: 3, name: 'Lekki / Enugu GRA Suite', cost: 48000, maxEnergy: 180, bonus: '180 Energy • Gold Odogwu Agbada!' }
  ];

  const LIFE_RANKS = [
    { min: 0, title: 'Sapa Survivor', atmNote: 'Insufficient vibes. Study or run a hub errand!' },
    { min: 2500, title: 'Hustling Scholar', atmNote: 'Progress! You can finally buy your own Gala & Zobo.' },
    { min: 10000, title: 'Self-Made Student', atmNote: 'Solid buffer! Time to settle that IOU ledger.' },
    { min: 30000, title: 'Mainland Soft-Life', atmNote: 'Clean account! Walk into Mega-Mart & pay like a boss.' },
    { min: 75000, title: 'Campus Odogwu', atmNote: 'Big alerts only! Vendors greet you from afar.' },
    { min: 150000, title: 'Engineering Mogul', atmNote: 'Peak Lagos Life! You made it out of Sapa!' }
  ];

  const STUDY_QUIZ = [
    { q: 'In Ohm’s Law, V = I × R. What does R stand for?', opts: ['Resistance', 'Radiation', 'Rotation'], ans: 0 },
    { q: 'What is the capital city of Enugu State (Coal City)?', opts: ['Awka', 'Enugu', 'Owerri'], ans: 1 },
    { q: 'What is the SI unit of Force?', opts: ['Joule', 'Watt', 'Newton'], ans: 2 },
    { q: 'Quick math: What is 2⁴ + 9?', opts: ['25', '17', '33'], ans: 0 },
    { q: 'Which famous yellow bus rules Lagos streets?', opts: ['Keke', 'Danfo', 'Okada'], ans: 1 },
    { q: 'In Thermodynamics, energy cannot be created or…', opts: ['Stored', 'Destroyed', 'Measured'], ans: 1 },
    { q: 'Quick math: Solve for x if 3x − 6 = 12.', opts: ['4', '6', '8'], ans: 1 },
    { q: 'What is the main ingredient in classic Eastern Okpa?', opts: ['Bambara nut flour', 'Cassava flakes', 'Yam flour'], ans: 0 },
    { q: 'Which continent is Nigeria located in?', opts: ['Asia', 'Africa', 'Europe'], ans: 1 },
    { q: 'What is the derivative of x² with respect to x?', opts: ['2x', 'x', 'x³'], ans: 0 }
  ];

  window.CJ.DATA = {
    FOODS,
    CAST,
    UPGRADES,
    RADIO_STATIONS,
    ERRANDS,
    JOBS,
    POWER_TIERS,
    HOUSING_TIERS,
    LIFE_RANKS,
    STUDY_QUIZ,
    getChatThreads,
    AMBIENT_BANTER_LAGOS,
    AMBIENT_BANTER_EAST,
    DANCE_SIGNS,
    DANCE_MOVES
  };
})();
