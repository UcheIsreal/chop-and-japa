window.CJ = window.CJ || {};

(function () {
  function boxBorder(w, topY, bottomY, opts) {
    const t = 28;
    const o = opts || {};
    return [
      { x: 0, y: topY - t, w, h: t, kind: o.top || 'fence', blocksSight: false },
      { x: 0, y: bottomY, w, h: t, kind: o.bottom || 'wall_low', blocksSight: false },
      { x: 0, y: topY, w: t, h: bottomY - topY, kind: o.side || 'wall_side', blocksSight: true },
      { x: w - t, y: topY, w: t, h: bottomY - topY, kind: o.side || 'wall_side', blocksSight: true }
    ];
  }

  // ===========================================================================
  // 2 OPEN EXPLORABLE CAMPUS HUB LOBBIES
  // ===========================================================================
  const HUBS = [
    {
      id: 'lagos',
      region: 'lagos',
      regionLabel: 'UNILAG HUB',
      title: 'UNILAG New Hall & Love Garden',
      subtitle: 'Roam King Jaja Hall & Senate Love Garden, chat with Seyi, check the ATM, or travel to UNILAG, OAU & UI.',
      timeOfDay: 'morning',
      width: 1720,
      height: 1060,
      spawn: { x: 840, y: 760 },
      zones: [
        { x: 0, y: 0, w: 1720, h: 164, kind: 'asphalt' },
        { x: 0, y: 164, w: 1720, h: 20, kind: 'kerb_lagos' },
        { x: 0, y: 184, w: 1720, h: 876, kind: 'concrete' },
        // Central Akoka campus roundabout lawn
        { x: 640, y: 420, w: 420, h: 210, kind: 'grass_lagos' },
        { x: 775, y: 480, w: 150, h: 90, kind: 'tile_lagos' },
        // Walkways
        { x: 240, y: 200, w: 120, h: 660, kind: 'concrete_light' },
        { x: 790, y: 190, w: 120, h: 230, kind: 'concrete_light' },
        { x: 790, y: 630, w: 120, h: 360, kind: 'concrete_light' },
        { x: 1320, y: 200, w: 130, h: 680, kind: 'concrete_light' },
        { x: 180, y: 680, w: 1320, h: 120, kind: 'concrete_light' },
        // Hostel courtyard floor (bottom)
        { x: 560, y: 840, w: 580, h: 180, kind: 'tile_lagos' },
        // Venue patio aprons
        { x: 110, y: 230, w: 340, h: 170, kind: 'tile_lagos' },
        { x: 680, y: 210, w: 360, h: 170, kind: 'tile_market' },
        { x: 1180, y: 230, w: 360, h: 170, kind: 'tile_buka' }
      ],
      colliders: [
        ...boxBorder(1720, 184, 1026),
        // 3 venue facades along the upper boulevard
        { x: 120, y: 224, w: 320, h: 68, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 690, y: 208, w: 340, h: 68, kind: 'kiosk_wall_yellow', blocksSight: true },
        { x: 1190, y: 224, w: 340, h: 68, kind: 'kiosk_wall_coral', blocksSight: true },
        // Chidi's Jaja/Akoka Hostel block at bottom
        { x: 580, y: 952, w: 540, h: 68, kind: 'kiosk_wall_blue', blocksSight: true },
        // ATM booth & Noticeboard (left of plaza)
        { x: 455, y: 500, w: 58, h: 48, kind: 'atm', blocksSight: false },
        { x: 1135, y: 505, w: 88, h: 28, kind: 'noticeboard', blocksSight: false },
        // Generator & hostel benches
        { x: 465, y: 885, w: 56, h: 44, kind: 'generator', blocksSight: false },
        { x: 660, y: 868, w: 110, h: 36, kind: 'bench_wood', blocksSight: false },
        { x: 930, y: 868, w: 110, h: 36, kind: 'bench_wood', blocksSight: false },
        // Center fountain/monument
        { x: 816, y: 498, w: 68, h: 52, kind: 'pillar_lagos', blocksSight: false },
        // Express Bus Shelter on far right
        { x: 1560, y: 470, w: 112, h: 170, kind: 'kiosk_wall_yellow', blocksSight: true },
        // Pure water cooler
        { x: 1205, y: 878, w: 40, h: 40, kind: 'cooler', blocksSight: false }
      ],
      covers: [
        { x: 675, y: 460, r: 36, kind: 'bush' },
        { x: 1020, y: 460, r: 36, kind: 'bush' },
        { x: 675, y: 590, r: 36, kind: 'bush' },
        { x: 1020, y: 590, r: 36, kind: 'bush' }
      ],
      portals: [
        { x: 215, y: 315, w: 130, h: 66, type: 'stage', stageIdx: 0, label: 'STAGE 1 • UNILAG', title: 'New Hall & 2001', color: '#1fa3b1' },
        { x: 795, y: 298, w: 130, h: 66, type: 'stage', stageIdx: 1, label: 'STAGE 2 • OAU', title: 'New Buka & SUB', color: '#f7c600' },
        { x: 1295, y: 315, w: 130, h: 66, type: 'stage', stageIdx: 2, label: 'STAGE 3 • UI', title: 'Awba Dam Canteen', color: '#f25c3b' },
        { x: 1458, y: 510, w: 92, h: 105, type: 'hub', hubId: 'east', label: 'EXPRESS BUS', title: 'UNN / FUTO & Private →', color: '#36e292' }
      ],
      interactables: [
        { x: 484, y: 572, kind: 'atm', label: 'Check ATM Balance', msg: 'UNILAG ATM: "Insufficient Funds. Balance: ₦42.50. Please try again after exams."' },
        { x: 1179, y: 560, kind: 'board', label: 'Senate Love Garden Board', msg: 'NOTICE: "Inter-Varsity Exam Tour ON! UNILAG, OAU, UI, UNN, FUTO, Covenant & Babcock — pay for your food! — Oga Musa"' },
        { x: 1225, y: 942, kind: 'water', label: 'Drink Free Pure Water', msg: 'Ahhh! Chilled UNILAG sachet water by Moremi axis (₦0).' },
        { x: 778, y: 836, kind: 'errand', label: 'Side-Hustle Delivery (+₦ & CRED)' },
        { x: 850, y: 920, kind: 'rest', label: 'Rest in King Jaja Hall' },
        { x: 1005, y: 825, kind: 'study', label: 'Study at Love Garden (+2 INT)' },
        { x: 715, y: 836, kind: 'npc_chat', speaker: 'seyi', name: 'Seyi', label: 'Talk to Seyi', lines: [
          "Seyi: \"Start right here at UNILAG Café 2001 & Korede Spag on the left, then catch the Great Ife shuttle to OAU New Buka and UI Botanical Canteen!\"",
          "Seyi: \"Need legit Naira? Grab the 📦 errand right beside me or open Phone (TAB) → 💼 Life to study, work gigs, and pay like an Odogwu!\""
        ]}
      ],
      traffic: [
        { y: 58, dir: 1, speed: 125, kind: 'danfo', route: 'UNILAG / YABA', offset: 100 },
        { y: 58, dir: 1, speed: 125, kind: 'car', color: '#e63946', offset: 860 },
        { y: 118, dir: -1, speed: 140, kind: 'danfo', route: 'BARIGA / AKOKA', offset: 420 },
        { y: 118, dir: -1, speed: 140, kind: 'car', color: '#3a86ff', offset: 1240 }
      ],
      walkers: [
        { x: 350, y: 730, pts: [{ x: 350, y: 730 }, { x: 1220, y: 730 }], variant: 0, speed: 46 },
        { x: 1180, y: 750, pts: [{ x: 1180, y: 750 }, { x: 420, y: 750 }], variant: 1, speed: 42 },
        { x: 300, y: 460, pts: [{ x: 300, y: 420 }, { x: 300, y: 690 }], variant: 2, speed: 40 },
        { x: 1380, y: 420, pts: [{ x: 1380, y: 420 }, { x: 1380, y: 700 }], variant: 3, speed: 44 },
        { x: 580, y: 380, pts: [{ x: 520, y: 390 }, { x: 1140, y: 390 }], variant: 0, speed: 48 }
      ],
      props: [
        { kind: 'sign', x: 132, y: 196, w: 296, text: 'UNILAG • 2001 & KOREDE', bg: '#1fa3b1', fg: '#fff6e6' },
        { kind: 'sign', x: 705, y: 180, w: 310, text: 'OAU • NEW BUKA & SUB', bg: '#f7c600', fg: '#1a1208' },
        { kind: 'sign', x: 1210, y: 196, w: 300, text: 'UI • AWBA DAM CANTEEN', bg: '#f25c3b', fg: '#fff6e6' },
        { kind: 'sign', x: 705, y: 924, w: 290, text: 'KING JAJA HALL • UNILAG', bg: '#1f2937', fg: '#ffe055' },
        { kind: 'sign', x: 1525, y: 442, w: 168, text: 'BUS → UNN / FUTO', bg: '#1fb870', fg: '#062415' },
        { kind: 'canopy', x: 120, y: 290, w: 320, h: 28, c1: '#f25c3b', c2: '#fff6e6' },
        { kind: 'canopy', x: 1190, y: 290, w: 340, h: 28, c1: '#1fb870', c2: '#fff6e6' },
        { kind: 'palm', x: 75, y: 310, scale: 1.15 },
        { kind: 'palm', x: 75, y: 610, scale: 1.05 },
        { kind: 'palm', x: 75, y: 890, scale: 1.15 },
        { kind: 'palm', x: 1620, y: 860, scale: 1.15 },
        { kind: 'palm', x: 540, y: 280, scale: 0.95 },
        { kind: 'palm', x: 1120, y: 280, scale: 0.95 },
        { kind: 'jerrycans', x: 530, y: 892 },
        { kind: 'gen_smoke', x: 492, y: 885 },
        { kind: 'danfo_v', x: 1582, y: 486, dir: -1, route: 'UNN / OTA' },
        { kind: 'student_npc', x: 965, y: 855, variant: 2 },
        { kind: 'student_npc', x: 1005, y: 855, variant: 3 },
        { kind: 'hub_npc', id: 'seyi', x: 715, y: 854 }
      ],
      dialogue: [
        { speaker: 'chidi', name: 'Chidi', role: '400L UNILAG ENG', text: "Monday morning outside King Jaja Hall & Senate Love Garden. My ATM balance is ₦42.50, and Seyi finished our last garri at 2 AM." },
        { speaker: 'seyi', name: 'Seyi', role: 'JAJA HALL ROOMMATE', text: "Welcome to the UNILAG Hub! Walk right up to UNILAG Café 2001, catch the shuttle to OAU New Buka or UI Awba Dam Canteen—or earn legit Naira with errands & gigs!" },
        { speaker: 'seyi', name: 'Seyi', role: 'JAJA HALL ROOMMATE', text: "Ready to tour the East & private universities? Hop on the Express Bus on the far right straight to UNN Freedom Square, FUTO Eziobodo, Covenant & Babcock!" }
      ]
    },
    {
      id: 'east',
      region: 'east',
      regionLabel: 'UNN • FUTO HUB',
      title: 'UNN Freedom Square & FUTO Eziobodo',
      subtitle: 'Nsukka green hills, FUTO Eziobodo suya, wandering goats, Keke traffic, and gates to UNN, Covenant & Babcock.',
      timeOfDay: 'afternoon',
      width: 1720,
      height: 1060,
      spawn: { x: 360, y: 610 },
      zones: [
        { x: 0, y: 0, w: 1720, h: 150, kind: 'east_hills' },
        { x: 0, y: 150, w: 1720, h: 740, kind: 'laterite' },
        { x: 0, y: 890, w: 1720, h: 170, kind: 'asphalt_east' },
        // Lush emerald lawns
        { x: 650, y: 440, w: 410, h: 200, kind: 'grass_east' },
        { x: 50, y: 175, w: 200, h: 200, kind: 'grass_east' },
        { x: 1470, y: 175, w: 200, h: 220, kind: 'grass_east' },
        // Dusty footpaths
        { x: 220, y: 690, w: 1260, h: 110, kind: 'laterite_light' },
        { x: 350, y: 240, w: 110, h: 520, kind: 'laterite_light' },
        { x: 800, y: 240, w: 110, h: 520, kind: 'laterite_light' },
        { x: 1260, y: 240, w: 110, h: 520, kind: 'laterite_light' },
        // Venue aprons
        { x: 260, y: 200, w: 310, h: 170, kind: 'tile_east' },
        { x: 700, y: 195, w: 320, h: 170, kind: 'tile_market' },
        { x: 1140, y: 200, w: 320, h: 170, kind: 'tile_buka' }
      ],
      colliders: [
        ...boxBorder(1720, 150, 882, { top: 'fence_east', bottom: 'wall_low_east', side: 'wall_east' }),
        // 3 Eastern venue facades
        { x: 270, y: 196, w: 290, h: 68, kind: 'wall_east', blocksSight: true },
        { x: 710, y: 192, w: 300, h: 68, kind: 'wall_east', blocksSight: true },
        { x: 1150, y: 196, w: 300, h: 68, kind: 'wall_east', blocksSight: true },
        // Express Bus back to Lagos (far left)
        { x: 52, y: 470, w: 110, h: 165, kind: 'kiosk_wall_yellow', blocksSight: true },
        // Giant central mango tree trunk
        { x: 838, y: 524, w: 36, h: 36, kind: 'tree_trunk', blocksSight: true },
        // Mallam Sani's hub suya stand
        { x: 1475, y: 500, w: 130, h: 48, kind: 'bole_stand', blocksSight: false },
        // ATM & Pure water
        { x: 560, y: 510, w: 58, h: 48, kind: 'atm', blocksSight: false },
        { x: 1105, y: 515, w: 40, h: 40, kind: 'cooler', blocksSight: false }
      ],
      covers: [
        { x: 856, y: 542, r: 88, kind: 'mango_shade' },
        { x: 140, y: 275, r: 46, kind: 'bush' },
        { x: 1570, y: 280, r: 48, kind: 'bush' }
      ],
      portals: [
        { x: 350, y: 286, w: 130, h: 66, type: 'stage', stageIdx: 3, label: 'STAGE 4 • UNN', title: "Chiti's & Odim Gate", color: '#1fb870' },
        { x: 795, y: 282, w: 130, h: 66, type: 'stage', stageIdx: 4, label: 'STAGE 5 • CU', title: 'CUSM & Café 2', color: '#f7c600' },
        { x: 1235, y: 286, w: 130, h: 66, type: 'stage', stageIdx: 5, label: 'STAGE 6 • BU', title: 'Babrite & Strip', color: '#f25c3b' },
        { x: 170, y: 506, w: 92, h: 105, type: 'hub', hubId: 'lagos', label: 'EXPRESS BUS', title: '← Ride Back to UNILAG', color: '#36e292' }
      ],
      interactables: [
        { x: 589, y: 580, kind: 'atm', label: 'Check ATM Balance', msg: 'UNN SUB ATM: "Balance still needs work—study at Freedom Square or deliver Eziobodo Suya!"' },
        { x: 1125, y: 576, kind: 'water', label: 'Drink Free Pure Water', msg: 'Fresh cold water courtesy of UNN SUB & FUTO Asiabaka Square!' },
        { x: 1472, y: 572, kind: 'errand', label: 'Side-Hustle Delivery (+₦ & CRED)' },
        { x: 785, y: 545, kind: 'study', label: 'Study at Freedom Square (+2 INT)' },
        { x: 930, y: 545, kind: 'rest', label: 'Rest by Franco / Hall D' },
        { x: 1540, y: 572, kind: 'npc_chat', speaker: 'sani', name: 'Mallam Sani', label: 'Chat with Mallam Sani', lines: [
          "Mallam Sani: \"Welcome to UNN Freedom Square & FUTO Eziobodo! Whether you rep Nsukka, Owerri Ihiagwa, or Bukka 9, grab hot suya first!\"",
          "Mallam Sani: \"From here you can visit UNN Chiti's & Odim Gate, Covenant's CUSM & Café 2, or Babcock's Babrite & Amphitheatre!\""
        ]}
      ],
      traffic: [
        { y: 940, dir: 1, speed: 108, kind: 'keke', offset: 140 },
        { y: 940, dir: 1, speed: 108, kind: 'keke', offset: 920 },
        { y: 1002, dir: -1, speed: 118, kind: 'keke', offset: 520 },
        { y: 1002, dir: -1, speed: 118, kind: 'car', color: '#2a9d8f', offset: 1320 }
      ],
      walkers: [
        { x: 400, y: 740, pts: [{ x: 320, y: 740 }, { x: 1380, y: 740 }], variant: 1, speed: 44 },
        { x: 1300, y: 760, pts: [{ x: 1360, y: 760 }, { x: 340, y: 760 }], variant: 3, speed: 40 },
        { x: 640, y: 390, pts: [{ x: 520, y: 390 }, { x: 1180, y: 390 }], variant: 2, speed: 42 }
      ],
      critters: [
        { x: 700, y: 580, kind: 'goat' },
        { x: 990, y: 490, kind: 'goat' },
        { x: 740, y: 470, kind: 'chicken' },
        { x: 960, y: 590, kind: 'chicken' },
        { x: 490, y: 820, kind: 'chicken' }
      ],
      props: [
        { kind: 'zinc_roof', x: 270, y: 192, w: 290, h: 36, color: '#9c3d28' },
        { kind: 'zinc_roof', x: 710, y: 188, w: 300, h: 36, color: '#1e6e7c' },
        { kind: 'zinc_roof', x: 1150, y: 192, w: 300, h: 36, color: '#276744' },
        { kind: 'sign', x: 278, y: 168, w: 274, text: "UNN • CHITI'S & ODIM", bg: '#1fb870', fg: '#fff6e6' },
        { kind: 'sign', x: 720, y: 164, w: 280, text: 'COVENANT • CUSM & CAFÉ 2', bg: '#f7c600', fg: '#1a1208' },
        { kind: 'sign', x: 1160, y: 168, w: 280, text: 'BABCOCK • BABRITE', bg: '#f25c3b', fg: '#fff6e6' },
        { kind: 'sign', x: 28, y: 440, w: 158, text: '← BUS TO UNILAG', bg: '#1fb870', fg: '#062415' },
        { kind: 'sign', x: 1458, y: 470, w: 166, text: 'FUTO EZIOBODO SUYA', bg: '#c85a32', fg: '#fff6e6' },
        { kind: 'danfo_v', x: 72, y: 482, dir: 1, route: 'UNILAG' },
        { kind: 'mango_canopy', x: 856, y: 542, r: 94 },
        { kind: 'palm', x: 80, y: 780, scale: 1.1 },
        { kind: 'palm', x: 1630, y: 780, scale: 1.1 },
        { kind: 'palm', x: 635, y: 260, scale: 0.95 },
        { kind: 'palm', x: 1075, y: 260, scale: 0.95 },
        { kind: 'grill_smoke', x: 1540, y: 508 },
        { kind: 'hub_npc', id: 'sani', x: 1540, y: 488 }
      ],
      dialogue: [
        { speaker: 'chidi', name: 'Chidi', role: '400L ENGINEERING', text: "UNN Freedom Square & FUTO Eziobodo! Nsukka red earth, green hills, Bukka 9 vibes, and yellow Keke Napeps humming past Odim Gate." },
        { speaker: 'sani', name: 'Mallam Sani', role: 'FUTO EZIOBODO SUYA', text: "Welcome East, engineer! Explore Freedom Square, run suya errands for real Naira, and visit UNN Chiti's, Covenant University, or Babcock University!" }
      ]
    }
  ];

  // ===========================================================================
  // 6 ICONIC NIGERIAN UNIVERSITY STAGES
  // 1: UNILAG | 2: OAU | 3: UI | 4: UNN | 5: COVENANT | 6: BABCOCK
  // ===========================================================================
  const STAGES = [
    // -------------------------------------------------------------------------
    // STAGE 1: UNILAG — NEW HALL: CAFÉ 2001, IYA MORIA & KOREDE SPAG
    // -------------------------------------------------------------------------
    {
      id: 0, number: 1, region: 'lagos', regionLabel: 'UNILAG', hubId: 'lagos',
      title: 'UNILAG: Café 2001 & Korede Spag',
      location: 'New Hall / Akoka, UNILAG',
      timeOfDay: 'morning',
      description: 'UNILAG New Hall food court! Slip past Yem-Yem shelves, Iya Moria cold room, and Korede Spag courtyard by Moremi Garden—then bolt to UNILAG Main Gate!',
      difficulty: 'Warm-Up',
      width: 1840, height: 1200,
      quota: { snacks: 5, meals: 0 },
      sideGoal: { id: 'extra2', text: 'Grab 2 bonus snacks', xp: 60 },
      baseXp: 140,
      startCaps: 5, startHunger: 78, hungerDrain: 0.72, parTime: 95,
      spawn: { x: 165, y: 1050 },
      exit: { x: 76, y: 204, w: 136, h: 78, label: 'UNILAG GATE' },
      zones: [
        { x: 0, y: 0, w: 1840, h: 152, kind: 'asphalt' },
        { x: 0, y: 152, w: 1840, h: 20, kind: 'kerb_lagos' },
        { x: 0, y: 172, w: 1840, h: 1028, kind: 'concrete' },
        // Hostel lawn bottom-left
        { x: 28, y: 860, w: 300, h: 295, kind: 'grass_lagos' },
        { x: 105, y: 860, w: 130, h: 295, kind: 'concrete_light' },
        // Main Provision Mini-Mart (left-center)
        { x: 380, y: 280, w: 720, h: 520, kind: 'tile_lagos' },
        // Cold-Drinks Storeroom (top-right inside plaza)
        { x: 1100, y: 280, w: 480, h: 280, kind: 'concrete_light' },
        // Outdoor Cool Spot Eating Patio (bottom-right)
        { x: 1100, y: 560, w: 500, h: 360, kind: 'tile_buka' },
        // Back delivery alley strip (bottom)
        { x: 380, y: 920, w: 1220, h: 130, kind: 'concrete_dark' }
      ],
      colliders: [
        ...boxBorder(1840, 172, 1168),
        // Mini-mart outer walls with generous 130px+ doors
        { x: 380, y: 266, w: 340, h: 28, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 870, y: 266, w: 230, h: 28, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 380, y: 294, w: 26, h: 160, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 380, y: 600, w: 26, h: 200, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 380, y: 786, w: 220, h: 28, kind: 'kiosk_wall_coral', blocksSight: true },
        { x: 750, y: 786, w: 350, h: 28, kind: 'kiosk_wall_coral', blocksSight: true },
        // Partition between Mini-Mart and Storeroom/Patio
        { x: 1086, y: 294, w: 26, h: 130, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 1086, y: 560, w: 26, h: 120, kind: 'kiosk_wall_blue', blocksSight: true },
        // Storeroom outer top & right walls
        { x: 1112, y: 266, w: 320, h: 28, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 1564, y: 266, w: 26, h: 300, kind: 'kiosk_wall_blue', blocksSight: true },
        // Mini-mart interior shelves (4 spacious aisles!)
        { x: 520, y: 390, w: 210, h: 36, kind: 'shelf', blocksSight: true },
        { x: 520, y: 540, w: 210, h: 36, kind: 'shelf', blocksSight: true },
        { x: 520, y: 675, w: 210, h: 36, kind: 'shelf', blocksSight: true },
        // Glass snack counter
        { x: 840, y: 390, w: 185, h: 42, kind: 'counter_glass', blocksSight: true },
        { x: 840, y: 590, w: 170, h: 36, kind: 'shelf', blocksSight: true },
        // Storeroom fridges & crates
        { x: 1190, y: 310, w: 80, h: 42, kind: 'fridge', blocksSight: true },
        { x: 1310, y: 310, w: 80, h: 42, kind: 'fridge', blocksSight: true },
        { x: 1300, y: 440, w: 120, h: 52, kind: 'crates_blue', blocksSight: true },
        // Cool spot outdoor dining tables
        { x: 1210, y: 660, w: 112, h: 58, kind: 'table_plastic', blocksSight: false },
        { x: 1410, y: 660, w: 112, h: 58, kind: 'table_plastic', blocksSight: false },
        { x: 1310, y: 800, w: 112, h: 58, kind: 'table_plastic', blocksSight: false },
        // Outdoor courtyard sight blockers & props
        { x: 215, y: 420, w: 68, h: 120, kind: 'crates_green', blocksSight: true },
        { x: 215, y: 660, w: 68, h: 96, kind: 'crates_blue', blocksSight: true },
        { x: 1645, y: 490, w: 58, h: 46, kind: 'generator', blocksSight: false },
        { x: 520, y: 955, w: 110, h: 42, kind: 'crates_blue', blocksSight: true },
        { x: 960, y: 955, w: 110, h: 42, kind: 'crates_green', blocksSight: true },
        { x: 230, y: 178, w: 32, h: 56, kind: 'pillar_lagos', blocksSight: true }
      ],
      covers: [
        { x: 95, y: 780, r: 44, kind: 'bush' },
        { x: 310, y: 320, r: 40, kind: 'bush' },
        { x: 310, y: 785, r: 40, kind: 'bush' },
        { x: 1680, y: 330, r: 44, kind: 'bush' },
        { x: 1680, y: 760, r: 44, kind: 'bush' },
        { x: 800, y: 1090, r: 44, kind: 'bush' },
        { x: 1148, y: 500, r: 34, kind: 'booth' }
      ],
      breakers: [
        { x: 1674, y: 560, label: 'Cut Generator Power' }
      ],
      disguises: [
        { x: 1480, y: 400, kind: 'apron', label: '2001 Staff Apron' }
      ],
      doors: [
        { x: 380, y: 454, w: 26, h: 146, horiz: false, style: 'glass' },
        { x: 720, y: 266, w: 150, h: 28, horiz: true, style: 'glass' },
        { x: 1086, y: 424, w: 26, h: 136, horiz: false, style: 'wood' },
        { x: 600, y: 786, w: 150, h: 28, horiz: true, style: 'wood' }
      ],
      rooms: [
        { x: 1100, y: 280, w: 478, h: 280, label: 'IYA MORIA COLD ROOM' }
      ],
      interactables: [
        { x: 1525, y: 318, kind: 'water', label: 'Free Pure Water' },
        { x: 455, y: 325, kind: 'poster', label: 'Read New Hall Sign', msg: 'SIGN: "NO CREDIT AT CAFÉ 2001! EVEN IF YOU STAY IN NEW HALL OR KING JAJA!"' }
      ],
      items: [
        { x: 625, y: 356, food: 'gala' },
        { x: 625, y: 506, food: 'chinchin' },
        { x: 625, y: 642, food: 'agege' },
        { x: 930, y: 356, food: 'meatpie' },
        { x: 925, y: 556, food: 'puffpuff' },
        { x: 1230, y: 382, food: 'zobo' },
        { x: 1350, y: 382, food: 'malt' },
        { x: 1466, y: 628, food: 'spag' },
        { x: 1366, y: 768, food: 'spag' },
        { x: 318, y: 480, food: 'gala' }
      ],
      capPickups: [
        { x: 330, y: 1040, amount: 2 },
        { x: 790, y: 228, amount: 2 },
        { x: 1220, y: 1085, amount: 2 }
      ],
      npcs: [
        {
          id: 'iya', name: 'Iya Basira', x: 785, y: 500,
          speed: 78, chaseSpeed: 164, visionRange: 250, visionAngle: 1.05, suspicionRate: 1.0,
          waypoints: [
            { x: 785, y: 340, wait: 1.4, look: 0 },
            { x: 785, y: 500, wait: 1.2, look: Math.PI },
            { x: 460, y: 490, wait: 1.3, look: 0 },
            { x: 460, y: 740, wait: 1.2, look: 0 },
            { x: 785, y: 740, wait: 1.3, look: -Math.PI * 0.5 },
            { x: 1040, y: 500, wait: 1.4, look: Math.PI }
          ],
          barks: { suspicious: ['Hmm? Who is in my aisle?', 'Rat again?'], alert: ['HEY! Drop my Gala!', 'OLE! Come back here!'] }
        },
        {
          id: 'kola', name: 'Broda Kola', x: 1280, y: 590,
          speed: 84, chaseSpeed: 168, visionRange: 235, visionAngle: 1.0, suspicionRate: 1.02,
          waypoints: [
            { x: 1210, y: 560, wait: 1.3, look: Math.PI * 0.5 },
            { x: 1500, y: 560, wait: 1.3, look: Math.PI * 0.6 },
            { x: 1500, y: 840, wait: 1.4, look: Math.PI },
            { x: 1170, y: 840, wait: 1.2, look: 0 },
            { x: 1170, y: 430, wait: 1.1, look: 0 }
          ],
          barks: { suspicious: ['Customer, wait o…', 'Did someone enter the store?'], alert: ['Hey! You never pay!', 'Stop that boy!'] }
        },
        {
          id: 'musa', name: 'Oga Musa', x: 640, y: 215,
          speed: 70, chaseSpeed: 160, visionRange: 265, visionAngle: 0.9, suspicionRate: 1.0,
          waypoints: [
            { x: 340, y: 218, wait: 1.6, look: Math.PI * 0.5 },
            { x: 1160, y: 218, wait: 1.5, look: Math.PI * 0.5 },
            { x: 1620, y: 225, wait: 1.4, look: Math.PI * 0.7 },
            { x: 1000, y: 218, wait: 1.3, look: Math.PI * 0.5 },
            { x: 340, y: 218, wait: 1.2, look: Math.PI * 0.5 },
            { x: 340, y: 540, wait: 1.3, look: 0 }
          ],
          barks: { suspicious: ['Who goes there?', 'Show your ID!'], alert: ['HALT! Campus Security!', 'Block the gate!'] }
        }
      ],
      traffic: [
        { y: 52, dir: 1, speed: 130, kind: 'danfo', route: 'UNILAG / YABA', offset: 200 },
        { y: 108, dir: -1, speed: 145, kind: 'danfo', route: 'BARIGA / AKOKA', offset: 950 },
        { y: 52, dir: 1, speed: 130, kind: 'car', color: '#f4a261', offset: 1120 }
      ],
      walkers: [
        { x: 1160, y: 740, pts: [{ x: 1160, y: 740 }, { x: 1550, y: 740 }], variant: 1, speed: 36 },
        { x: 680, y: 1090, pts: [{ x: 460, y: 1090 }, { x: 1380, y: 1090 }], variant: 2, speed: 42 }
      ],
      storyBeats: [
        { x: 600, y: 520, r: 160, speaker: 'Chidi', text: "Café 2001 & Yem-Yem aisles! Fresh UNILAG bread on the shelf—and Korede Spag out on the Moremi Garden patio!" },
        { x: 1340, y: 420, r: 140, speaker: 'Seyi (Earbud)', text: "You found the Iya Moria cold room! Cold Zobo, Malt, and a staff apron are right inside." }
      ],
      props: [
        { kind: 'sign', x: 400, y: 238, w: 300, text: 'YEM-YEM & CAFÉ 2001', bg: '#f7c600', fg: '#1a1208' },
        { kind: 'sign', x: 1140, y: 238, w: 260, text: 'IYA MORIA COLD ROOM', bg: '#1fa3b1', fg: '#fff6e6' },
        { kind: 'canopy', x: 380, y: 294, w: 340, h: 30, c1: '#f25c3b', c2: '#fff6e6' },
        { kind: 'canopy', x: 1112, y: 556, w: 452, h: 30, c1: '#1fb870', c2: '#fff6e6' },
        { kind: 'jerrycans', x: 1656, y: 615 },
        { kind: 'gen_smoke', x: 1672, y: 490 },
        { kind: 'palm', x: 75, y: 440, scale: 1.1 },
        { kind: 'palm', x: 75, y: 640, scale: 1.0 },
        { kind: 'palm', x: 1765, y: 980, scale: 1.2 },
        { kind: 'palm', x: 260, y: 1110, scale: 1.0 },
        { kind: 'student_npc', x: 1242, y: 646, variant: 0 },
        { kind: 'student_npc', x: 1288, y: 646, variant: 3 }
      ],
      dialogue: [
        { speaker: 'chidi', name: 'Chidi', role: '400L UNILAG ENG', text: "New Hall & Café 2001! Yem-Yem shelves on the left, Iya Moria cold room on the right, and Korede Spag by Moremi Garden!" },
        { speaker: 'seyi', name: 'Seyi (Phone)', role: 'JAJA HALL ROOMMATE', text: "Grab 5 quick items (or pay cleanly with B if you earned Naira!) and bolt to UNILAG Main Gate. Flip the generator out back if things heat up!" }
      ],
      arcNote: "Chapter 1 (UNILAG): Out past Dan-Fodio Blvd with Korede Spag in hand! Next stop on the exchange tour: Great Ife — OAU!"
    },

    // -------------------------------------------------------------------------
    // STAGE 2: OAU (OBAFEMI AWOLOWO UNIVERSITY) — NEW BUKA & SUB SUPERSTORE
    // -------------------------------------------------------------------------
    {
      id: 1, number: 2, region: 'lagos', regionLabel: 'OAU • IFE', hubId: 'lagos',
      title: 'OAU: New Buka & SUB Complex',
      location: 'Ile-Ife, Obafemi Awolowo Univ.',
      timeOfDay: 'morning',
      description: 'Great Ife! Explore OAU’s sprawling SUB Commercial Complex & New Buka—6 grocery aisles, Forks & Luxury Kitchen deli, CCTV cameras, and Awo/ETF backroom!',
      difficulty: 'Moderate',
      width: 2000, height: 1280,
      quota: { snacks: 6, meals: 0 },
      sideGoal: { id: 'blackout', text: 'Trigger a NEPA blackout', xp: 75 },
      baseXp: 190,
      startCaps: 6, startHunger: 78, hungerDrain: 0.76, parTime: 115,
      spawn: { x: 990, y: 1165 },
      exit: { x: 118, y: 1090, w: 148, h: 80, label: 'MAYFAIR GATE' },
      zones: [
        // Top back-alley delivery lane
        { x: 0, y: 0, w: 2000, h: 170, kind: 'concrete_dark' },
        { x: 0, y: 170, w: 2000, h: 810, kind: 'concrete' },
        // Bottom parking lot & street
        { x: 0, y: 980, w: 2000, h: 300, kind: 'asphalt' },
        // HUGE Supermarket interior floor
        { x: 240, y: 210, w: 1520, h: 710, kind: 'tile_market' },
        // Staff Backroom & Breaker Office (top-left inside store)
        { x: 240, y: 210, w: 410, h: 220, kind: 'concrete_light' },
        // Bakery & Hot Deli Zone (top-right inside store)
        { x: 1290, y: 210, w: 470, h: 250, kind: 'tile_buka' },
        // Checkout foyer mat (bottom-center)
        { x: 760, y: 800, w: 480, h: 120, kind: 'tile_lagos' },
        // Sidewalk strip above parking lot
        { x: 0, y: 940, w: 2000, h: 42, kind: 'concrete_light' }
      ],
      colliders: [
        ...boxBorder(2000, 170, 1246),
        // Supermarket outer perimeter walls (front, left, right, back doors!)
        { x: 240, y: 198, w: 500, h: 28, kind: 'kiosk_wall_yellow', blocksSight: true },
        { x: 920, y: 198, w: 840, h: 28, kind: 'kiosk_wall_yellow', blocksSight: true },
        { x: 240, y: 226, w: 26, h: 290, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 240, y: 660, w: 26, h: 260, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 1734, y: 226, w: 26, h: 290, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 1734, y: 660, w: 26, h: 260, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 240, y: 906, w: 620, h: 28, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 1120, y: 906, w: 640, h: 28, kind: 'kiosk_wall_blue', blocksSight: true },
        // Backroom partition walls
        { x: 266, y: 416, w: 210, h: 26, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 636, y: 226, w: 26, h: 120, kind: 'kiosk_wall_blue', blocksSight: true },
        // 6 Long Supermarket Grocery Aisles! (2 columns × 3 rows or 6 vertical aisles!)
        { x: 400, y: 520, w: 46, h: 240, kind: 'shelf', blocksSight: true },
        { x: 590, y: 520, w: 46, h: 240, kind: 'shelf', blocksSight: true },
        { x: 780, y: 460, w: 46, h: 280, kind: 'shelf', blocksSight: true },
        { x: 970, y: 460, w: 46, h: 280, kind: 'shelf', blocksSight: true },
        { x: 1160, y: 460, w: 46, h: 280, kind: 'shelf', blocksSight: true },
        { x: 1350, y: 540, w: 46, h: 220, kind: 'shelf', blocksSight: true },
        // Cold drinks chiller wall (far right)
        { x: 1650, y: 560, w: 58, h: 190, kind: 'fridge', blocksSight: true },
        // Bakery & Hot Deli glass counter (top-right)
        { x: 1360, y: 315, w: 260, h: 42, kind: 'counter_glass', blocksSight: true },
        // Checkout cashier lanes (bottom-center)
        { x: 520, y: 830, w: 120, h: 36, kind: 'counter_glass', blocksSight: false },
        { x: 1340, y: 830, w: 120, h: 36, kind: 'counter_glass', blocksSight: false },
        // Backroom stacked crates & storage
        { x: 310, y: 260, w: 110, h: 52, kind: 'crates_blue', blocksSight: true },
        { x: 480, y: 260, w: 100, h: 52, kind: 'crates_green', blocksSight: true },
        // Back-alley crates
        { x: 1140, y: 234, w: 96, h: 44, kind: 'crates_green', blocksSight: true },
        // Parking lot cars (decorative sight blockers)
        { x: 420, y: 1020, w: 150, h: 56, kind: 'parked_car', color: '#e63946', blocksSight: true },
        { x: 640, y: 1020, w: 150, h: 56, kind: 'parked_car', color: '#457b9d', blocksSight: true },
        { x: 1320, y: 1020, w: 150, h: 56, kind: 'parked_car', color: '#2a9d8f', blocksSight: true }
      ],
      covers: [
        { x: 320, y: 365, r: 34, kind: 'booth' },
        { x: 1680, y: 300, r: 34, kind: 'booth' },
        { x: 990, y: 330, r: 36, kind: 'bush' },
        { x: 120, y: 400, r: 46, kind: 'bush' },
        { x: 1875, y: 420, r: 46, kind: 'bush' },
        { x: 1875, y: 800, r: 44, kind: 'bush' }
      ],
      cameras: [
        { x: 274, y: 234, baseAngle: Math.PI * 0.28, sweep: 0.75, speed: 0.9, range: 270, fov: 0.68 },
        { x: 1720, y: 234, baseAngle: Math.PI * 0.72, sweep: 0.85, speed: 0.85, range: 290, fov: 0.68 },
        { x: 990, y: 234, baseAngle: Math.PI * 0.5, sweep: 1.05, speed: 0.75, range: 280, fov: 0.65 }
      ],
      breakers: [
        { x: 430, y: 382, label: 'Flip SUB Complex Breaker' },
        { x: 1805, y: 310, label: 'Cut Exterior Fuse Box' }
      ],
      disguises: [
        { x: 380, y: 348, kind: 'vest', label: 'OAU SUB Staff Vest' }
      ],
      doors: [
        { x: 860, y: 906, w: 260, h: 28, horiz: true, style: 'glass' },
        { x: 476, y: 416, w: 160, h: 26, horiz: true, style: 'wood' },
        { x: 240, y: 516, w: 26, h: 144, horiz: false, style: 'wood' },
        { x: 1734, y: 516, w: 26, h: 144, horiz: false, style: 'wood' }
      ],
      rooms: [
        { x: 254, y: 212, w: 394, h: 216, label: 'AWO / ETF BACKROOM' },
        { x: 1290, y: 212, w: 456, h: 250, label: 'NEW BUKA DELI' }
      ],
      interactables: [
        { x: 700, y: 255, kind: 'water', label: 'SUB Water Dispenser' },
        { x: 1090, y: 958, kind: 'atm', label: 'OAU SUB ATM', msg: 'OAU ATM: "Great Ife! Check your real balance here or save 50% at 8%/day."' }
      ],
      items: [
        { x: 515, y: 580, food: 'gala' },
        { x: 515, y: 700, food: 'chips' },
        { x: 705, y: 550, food: 'chinchin' },
        { x: 895, y: 620, food: 'donut' },
        { x: 1085, y: 520, food: 'buns' },
        { x: 1275, y: 650, food: 'puffpuff' },
        { x: 1490, y: 386, food: 'agege' },
        { x: 1560, y: 386, food: 'meatpie' },
        { x: 1615, y: 620, food: 'malt' },
        { x: 1615, y: 700, food: 'zobo' },
        { x: 530, y: 345, food: 'shawarma' }
      ],
      capPickups: [
        { x: 330, y: 840, amount: 2 },
        { x: 1085, y: 380, amount: 2 },
        { x: 1520, y: 840, amount: 2 },
        { x: 130, y: 760, amount: 2 }
      ],
      npcs: [
        {
          id: 'adaeze', name: 'Adaeze', x: 1270, y: 420,
          speed: 88, chaseSpeed: 170, visionRange: 255, visionAngle: 1.0, suspicionRate: 1.15,
          waypoints: [
            { x: 1270, y: 420, wait: 1.2, look: 0 },
            { x: 1580, y: 420, wait: 1.4, look: Math.PI * 0.5 },
            { x: 1520, y: 790, wait: 1.2, look: Math.PI },
            { x: 1270, y: 790, wait: 1.0, look: -Math.PI * 0.5 },
            { x: 1270, y: 420, wait: 1.1, look: 0 }
          ],
          barks: { suspicious: ['Excuse me, do you need a basket?', 'Check aisle 5…'], alert: ['SECURITY! Unpaid Agege bread!', 'Stop right there!'] }
        },
        {
          id: 'kola', name: 'Broda Kola', x: 705, y: 410,
          speed: 84, chaseSpeed: 168, visionRange: 240, visionAngle: 0.98, suspicionRate: 1.05,
          waypoints: [
            { x: 705, y: 410, wait: 1.1, look: Math.PI * 0.5 },
            { x: 705, y: 790, wait: 1.2, look: 0 },
            { x: 1085, y: 790, wait: 1.1, look: -Math.PI * 0.5 },
            { x: 1085, y: 410, wait: 1.2, look: Math.PI }
          ],
          barks: { suspicious: ['Who is hiding behind the cereals?', 'Hello?'], alert: ['OYA! Drop that snack!', 'Come back to checkout!'] }
        },
        {
          id: 'iya', name: 'Iya Basira', x: 515, y: 790,
          speed: 76, chaseSpeed: 162, visionRange: 235, visionAngle: 1.02, suspicionRate: 1.05,
          waypoints: [
            { x: 325, y: 790, wait: 1.2, look: -Math.PI * 0.5 },
            { x: 325, y: 480, wait: 1.3, look: 0 },
            { x: 515, y: 480, wait: 1.1, look: Math.PI * 0.5 },
            { x: 515, y: 790, wait: 1.2, look: 0 },
            { x: 900, y: 790, wait: 1.2, look: -Math.PI * 0.5 }
          ],
          barks: { suspicious: ['Ah-ah, I know that backpack!', 'Wait o!'], alert: ['IT IS HIM! The Akoka boy!', 'Catch him!'] }
        },
        {
          id: 'musa', name: 'Oga Musa', x: 860, y: 980,
          speed: 76, chaseSpeed: 166, visionRange: 270, visionAngle: 0.9, suspicionRate: 1.08,
          waypoints: [
            { x: 340, y: 960, wait: 1.4, look: -Math.PI * 0.5 },
            { x: 1640, y: 960, wait: 1.5, look: -Math.PI * 0.5 },
            { x: 1840, y: 600, wait: 1.2, look: Math.PI },
            { x: 1640, y: 960, wait: 1.1, look: Math.PI }
          ],
          barks: { suspicious: ['Bag check please!', 'Who went around the side?'], alert: ['HALT! Receipt please!', 'Lock the doors!'] }
        }
      ],
      traffic: [
        { y: 1190, dir: 1, speed: 140, kind: 'danfo', route: 'CAMPUS GATE / MAYFAIR', offset: 300 },
        { y: 1190, dir: 1, speed: 140, kind: 'car', color: '#f7c600', offset: 1200 }
      ],
      walkers: [
        { x: 895, y: 430, pts: [{ x: 895, y: 420 }, { x: 895, y: 770 }], variant: 0, speed: 34 },
        { x: 1470, y: 500, pts: [{ x: 1470, y: 500 }, { x: 1470, y: 760 }], variant: 3, speed: 36 }
      ],
      storyBeats: [
        { x: 990, y: 860, r: 150, speaker: 'Chidi', text: "Great Ife! Six full OAU SUB aisles, Forks & Luxury Kitchen inside New Buka, and sweeping CCTV cameras!" },
        { x: 460, y: 360, r: 150, speaker: 'Seyi (Earbud)', text: "The breaker box AND a Staff Vest are inside the Awo/ETF backroom! Kill CCTV and shout DOWN NEPA!" }
      ],
      props: [
        { kind: 'sign', x: 430, y: 878, w: 360, text: 'OAU SUB & NEW BUKA', bg: '#f7c600', fg: '#1a1208' },
        { kind: 'sign', x: 1380, y: 278, w: 220, text: 'FORKS & LUXURY DELI', bg: '#f25c3b', fg: '#fff6e6' },
        { kind: 'sign', x: 300, y: 196, w: 220, text: 'AWO / ETF BACKROOM', bg: '#1f2937', fg: '#ffe055' },
        { kind: 'sign', x: 800, y: 170, w: 220, text: 'ANGOLA / MOZA EXIT', bg: '#1fb870', fg: '#062415' },
        { kind: 'steam', x: 1490, y: 332 },
        { kind: 'steam', x: 1560, y: 332 },
        { kind: 'palm', x: 75, y: 280, scale: 1.1 },
        { kind: 'palm', x: 75, y: 860, scale: 1.1 },
        { kind: 'palm', x: 1925, y: 280, scale: 1.1 },
        { kind: 'palm', x: 1925, y: 880, scale: 1.1 }
      ],
      dialogue: [
        { speaker: 'adaeze', name: 'Adaeze', role: 'OAU SUB SUPERVISOR', text: "Great Ife! Fresh bread and shawarma are out at New Buka & SUB—keep the CCTV rolling so nobody slips out toward Mayfair Gate!" },
        { speaker: 'chidi', name: 'Chidi', role: '400L ENGINEERING', text: "From UNILAG to Obafemi Awolowo University! Awo Hall boys gave me the full layout—let's scout New Buka Deli and the backroom breaker." }
      ],
      arcNote: "Chapter 2 (OAU): Out past Mayfair Gate with pockets warm from New Buka! Next stop: the Premier University — UI Ibadan!"
    },

    // -------------------------------------------------------------------------
    // STAGE 3: UI (UNIVERSITY OF IBADAN) — AWBA DAM & BOTANICAL GARDEN CANTEEN
    // -------------------------------------------------------------------------
    {
      id: 2, number: 3, region: 'lagos', regionLabel: 'UI • IBADAN', hubId: 'lagos',
      title: 'UI: Awba Dam & Botanical Canteen',
      location: 'University of Ibadan, Oyo',
      timeOfDay: 'sunset',
      description: 'Golden sunset over UI’s Awba Dam! Master Dine & Dash at the legendary Botanical Garden Pounded Yam Canteen, Ipaye Cool Spot, and Zik/Indy kitchen!',
      difficulty: 'Moderate',
      width: 1960, height: 1280,
      quota: { snacks: 4, meals: 2 },
      sideGoal: { id: 'egusi', text: 'Eat Botanical Pounded Yam', xp: 90, foodId: 'egusi' },
      baseXp: 230,
      startCaps: 6, startHunger: 74, hungerDrain: 0.8, parTime: 130,
      spawn: { x: 250, y: 1120 },
      exit: { x: 176, y: 230, w: 96, h: 138, label: 'AGBOWO EXIT' },
      zones: [
        { x: 0, y: 0, w: 1960, h: 146, kind: 'lagoon' },
        { x: 0, y: 146, w: 1960, h: 24, kind: 'concrete_dark' },
        { x: 0, y: 170, w: 158, h: 1110, kind: 'asphalt_v' },
        { x: 158, y: 170, w: 18, h: 1110, kind: 'kerb_lagos_v' },
        { x: 176, y: 170, w: 1784, h: 1110, kind: 'concrete' },
        // VIP Lagoon Terrace (top)
        { x: 380, y: 230, w: 860, h: 270, kind: 'tile_east' },
        // Main Grand Buka Dining Hall (center)
        { x: 380, y: 500, w: 960, h: 520, kind: 'tile_buka' },
        // Steaming Commercial Kitchen (right)
        { x: 1340, y: 260, w: 460, h: 540, kind: 'tile_lagos' },
        // Restroom / Storage wing (bottom-right)
        { x: 1340, y: 800, w: 460, h: 220, kind: 'concrete_light' }
      ],
      colliders: [
        { x: 0, y: 140, w: 1960, h: 28, kind: 'lagoon_rail', blocksSight: false },
        { x: 0, y: 1250, w: 1960, h: 30, kind: 'wall_low', blocksSight: false },
        { x: 148, y: 170, w: 28, h: 1080, kind: 'wall_side', blocksSight: true },
        { x: 1932, y: 170, w: 28, h: 1080, kind: 'wall_side', blocksSight: true },
        // VIP / Dining Hall divider wall with wide arches
        { x: 380, y: 486, w: 260, h: 26, kind: 'kiosk_wall_yellow', blocksSight: true },
        { x: 800, y: 486, w: 240, h: 26, kind: 'kiosk_wall_yellow', blocksSight: true },
        // Left & bottom Buka walls
        { x: 380, y: 512, w: 26, h: 180, kind: 'kiosk_wall_coral', blocksSight: true },
        { x: 380, y: 830, w: 26, h: 190, kind: 'kiosk_wall_coral', blocksSight: true },
        { x: 380, y: 1006, w: 300, h: 28, kind: 'kiosk_wall_coral', blocksSight: true },
        { x: 860, y: 1006, w: 480, h: 28, kind: 'kiosk_wall_coral', blocksSight: true },
        // Kitchen divider & right wall
        { x: 1326, y: 260, w: 26, h: 200, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 1326, y: 610, w: 26, h: 200, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 1784, y: 260, w: 26, h: 320, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 1784, y: 720, w: 26, h: 300, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 1352, y: 260, w: 432, h: 26, kind: 'kiosk_wall_blue', blocksSight: true },
        // Kitchen prep & Jollof pot counters
        { x: 1460, y: 380, w: 220, h: 44, kind: 'counter_buka', blocksSight: true },
        { x: 1460, y: 610, w: 220, h: 44, kind: 'counter_buka', blocksSight: true },
        { x: 1680, y: 850, w: 80, h: 44, kind: 'fridge', blocksSight: true },
        // Crate/screen sightline blockers in main hall
        { x: 690, y: 660, w: 48, h: 170, kind: 'crates_green', blocksSight: true },
        { x: 1010, y: 660, w: 48, h: 170, kind: 'crates_blue', blocksSight: true },
        // VIP & Main hall dining tables (low!)
        { x: 500, y: 320, w: 120, h: 62, kind: 'table_buka', blocksSight: false },
        { x: 840, y: 320, w: 120, h: 62, kind: 'table_buka', blocksSight: false },
        { x: 1100, y: 320, w: 110, h: 60, kind: 'table_buka', blocksSight: false },
        { x: 500, y: 610, w: 114, h: 60, kind: 'table_buka', blocksSight: false },
        { x: 500, y: 840, w: 114, h: 60, kind: 'table_buka', blocksSight: false },
        { x: 820, y: 620, w: 114, h: 60, kind: 'table_buka', blocksSight: false },
        { x: 820, y: 860, w: 114, h: 60, kind: 'table_buka', blocksSight: false },
        { x: 1130, y: 620, w: 114, h: 60, kind: 'table_buka', blocksSight: false },
        { x: 1130, y: 860, w: 114, h: 60, kind: 'table_buka', blocksSight: false },
        // Generator outside right
        { x: 1848, y: 880, w: 56, h: 46, kind: 'generator', blocksSight: false }
      ],
      covers: [
        { x: 270, y: 580, r: 44, kind: 'bush' },
        { x: 270, y: 840, r: 44, kind: 'bush' },
        { x: 1440, y: 920, r: 34, kind: 'booth' },
        { x: 1560, y: 920, r: 34, kind: 'booth' },
        { x: 1080, y: 1130, r: 44, kind: 'bush' },
        { x: 560, y: 1130, r: 44, kind: 'bush' }
      ],
      breakers: [
        { x: 1874, y: 950, label: 'Cut Canteen Generator' }
      ],
      disguises: [
        { x: 1680, y: 745, kind: 'apron', label: 'Botanical Canteen Apron' }
      ],
      doors: [
        { x: 1326, y: 460, w: 26, h: 150, horiz: false, style: 'wood' },
        { x: 1784, y: 580, w: 26, h: 140, horiz: false, style: 'wood' },
        { x: 380, y: 692, w: 26, h: 138, horiz: false, style: 'glass' }
      ],
      rooms: [
        { x: 1340, y: 274, w: 456, h: 526, label: 'ZIK & INDY KITCHEN' },
        { x: 1340, y: 800, w: 456, h: 220, label: 'TEDDER RESTROOMS' }
      ],
      interactables: [
        { x: 1390, y: 860, kind: 'water', label: 'Wash Basin / Cold Water' },
        { x: 740, y: 196, kind: 'poster', label: 'Admire Awba Dam Sunset', msg: 'Golden sunset ripples over UI’s Awba Dam. Zikites & Indyites are singing across the lawn!' }
      ],
      items: [
        // 3 Dine & Dash hot meals (need 2!)
        { x: 900, y: 290, food: 'egusi' },
        { x: 876, y: 590, food: 'jollof' },
        { x: 1186, y: 830, food: 'friedrice' },
        // Quick snacks
        { x: 556, y: 290, food: 'malt' },
        { x: 556, y: 580, food: 'meatpie' },
        { x: 556, y: 810, food: 'zobo' },
        { x: 1570, y: 455, food: 'suya' },
        { x: 1570, y: 575, food: 'puffpuff' },
        { x: 1710, y: 410, food: 'shawarma' },
        { x: 876, y: 830, food: 'chips' }
      ],
      capPickups: [
        { x: 310, y: 1010, amount: 2 },
        { x: 1200, y: 245, amount: 2 },
        { x: 1850, y: 440, amount: 2 },
        { x: 1510, y: 1120, amount: 2 }
      ],
      npcs: [
        {
          id: 'kola', name: 'Broda Kola', x: 760, y: 740,
          speed: 92, chaseSpeed: 172, visionRange: 250, visionAngle: 1.0, suspicionRate: 1.12,
          waypoints: [
            { x: 760, y: 560, wait: 1.0, look: 0 },
            { x: 1080, y: 560, wait: 1.0, look: Math.PI * 0.5 },
            { x: 1080, y: 950, wait: 1.1, look: Math.PI },
            { x: 760, y: 950, wait: 1.0, look: -Math.PI * 0.5 },
            { x: 450, y: 750, wait: 1.1, look: 0 }
          ],
          barks: { suspicious: ['Customer, wait o…', 'Did someone touch that plate?'], alert: ['OYA! Pay for that Jollof!', 'Stop the dine-and-dash!'] }
        },
        {
          id: 'iya', name: 'Iya Basira', x: 1560, y: 510,
          speed: 78, chaseSpeed: 162, visionRange: 240, visionAngle: 1.05, suspicionRate: 1.08,
          waypoints: [
            { x: 1410, y: 340, wait: 1.3, look: 0 },
            { x: 1720, y: 340, wait: 1.3, look: Math.PI * 0.5 },
            { x: 1720, y: 520, wait: 1.2, look: Math.PI },
            { x: 1410, y: 520, wait: 1.2, look: Math.PI * 0.5 },
            { x: 1410, y: 730, wait: 1.3, look: 0 }
          ],
          barks: { suspicious: ['Who entered my kitchen?!', 'Ehen?!'], alert: ['IYA MI O! You again?!', 'Grab him!'] }
        },
        {
          id: 'adaeze', name: 'Adaeze', x: 720, y: 420,
          speed: 84, chaseSpeed: 168, visionRange: 255, visionAngle: 0.98, suspicionRate: 1.12,
          waypoints: [
            { x: 430, y: 420, wait: 1.3, look: -Math.PI * 0.4 },
            { x: 1200, y: 420, wait: 1.3, look: -Math.PI * 0.6 },
            { x: 1200, y: 245, wait: 1.2, look: Math.PI },
            { x: 430, y: 245, wait: 1.2, look: 0 }
          ],
          barks: { suspicious: ['VIP reservation please?', 'Wait a second…'], alert: ['SECURITY! VIP intruder!', 'Freeze!'] }
        },
        {
          id: 'musa', name: 'Oga Musa', x: 300, y: 205,
          speed: 74, chaseSpeed: 166, visionRange: 275, visionAngle: 0.88, suspicionRate: 1.08,
          flashlight: true,
          waypoints: [
            { x: 300, y: 205, wait: 1.4, look: 0 },
            { x: 1420, y: 205, wait: 1.5, look: Math.PI * 0.5 },
            { x: 320, y: 205, wait: 1.2, look: Math.PI * 0.5 },
            { x: 320, y: 740, wait: 1.3, look: 0 }
          ],
          barks: { suspicious: ['Torchlight check…', 'Who is by the waterfront?'], alert: ['HALT! Nobody leaves unpaid!', 'Sound the whistle!'] }
        }
      ],
      traffic: [
        { x: 48, dir: 1, speed: 120, kind: 'danfo_v', route: 'AGBOWO', offset: 120 },
        { x: 108, dir: -1, speed: 135, kind: 'danfo_v', route: 'UI SUB / OJOO', offset: 680 }
      ],
      walkers: [
        { x: 640, y: 760, pts: [{ x: 640, y: 560 }, { x: 640, y: 940 }], variant: 2, speed: 34 },
        { x: 1270, y: 600, pts: [{ x: 1270, y: 540 }, { x: 1270, y: 920 }], variant: 0, speed: 38 }
      ],
      storyBeats: [
        { x: 740, y: 420, r: 160, speaker: 'Chidi', text: "Awba Dam VIP Terrace! That legendary UI Botanical Garden Pounded Yam is right there—watch Adaeze!" },
        { x: 1500, y: 900, r: 140, speaker: 'Seyi (Earbud)', text: "Smart! Those Tedder/Mellanby restroom booths cool down Heat stars almost twice as fast." }
      ],
      props: [
        { kind: 'boat', x: 640, y: 62 },
        { kind: 'boat', x: 1480, y: 74 },
        { kind: 'sign', x: 400, y: 458, w: 250, text: 'AWBA DAM VIP TERRACE', bg: '#f7c600', fg: '#1a1208' },
        { kind: 'sign', x: 1440, y: 232, w: 260, text: 'BOTANICAL CANTEEN', bg: '#f25c3b', fg: '#fff6e6' },
        { kind: 'sign', x: 1420, y: 785, w: 205, text: 'TEDDER RESTROOMS', bg: '#1f2937', fg: '#36e292' },
        { kind: 'string_lights', x1: 390, y1: 240, x2: 1230, y2: 470 },
        { kind: 'string_lights', x1: 390, y1: 520, x2: 1320, y2: 760 },
        { kind: 'string_lights', x1: 390, y1: 980, x2: 1320, y2: 760 },
        { kind: 'steam', x: 900, y: 338 },
        { kind: 'steam', x: 876, y: 638 },
        { kind: 'steam', x: 1186, y: 878 },
        { kind: 'steam', x: 1560, y: 392 },
        { kind: 'gen_smoke', x: 1874, y: 880 },
        { kind: 'palm', x: 1885, y: 220, scale: 1.2 },
        { kind: 'palm', x: 1885, y: 600, scale: 1.1 },
        { kind: 'palm', x: 760, y: 1190, scale: 1.15 },
        { kind: 'student_npc', x: 1130, y: 306, variant: 1 },
        { kind: 'student_npc', x: 1176, y: 306, variant: 2 },
        { kind: 'student_npc', x: 1160, y: 606, variant: 3 }
      ],
      dialogue: [
        { speaker: 'chidi', name: 'Chidi', role: '400L ENGINEERING', text: "University of Ibadan at sunset! Awba Dam shimmering out back, Ipaye Cool Spot vibes, and the famous Botanical Garden pounded yam canteen!" },
        { speaker: 'seyi', name: 'Seyi (Phone)', role: 'JAJA HALL ROOMMATE', text: "Grab 4 snacks AND finish 2 hot meals—or press B to pay with bank cash—then bolt straight out toward Agbowo Gate!" }
      ],
      arcNote: "Chapter 3 (UI Ibadan): South-West tour complete! At dawn, Chidi boards the Express Bus East toward UNN Nsukka & FUTO!"
    },

    // -------------------------------------------------------------------------
    // STAGE 4: UNN (UNIVERSITY OF NIGERIA, NSUKKA) — CHITI'S, 11:45 & ODIM GATE
    // -------------------------------------------------------------------------
    {
      id: 3, number: 4, region: 'east', regionLabel: 'UNN • NSUKKA', hubId: 'east',
      title: "UNN: Chiti's, 11:45 & Odim Gate",
      location: 'University of Nigeria, Nsukka',
      timeOfDay: 'afternoon',
      description: 'Lion’s Den! Red-earth Nsukka compound with rolling green hills, Chiti’s Akenzua Refectory, 11:45 Pantry, Odim Gate Okpa & Bole, and Franco Chill Hut!',
      difficulty: 'Tricky',
      width: 1960, height: 1280,
      quota: { snacks: 5, meals: 2 },
      sideGoal: { id: 'ghost', text: 'Escape with zero alerts', xp: 100 },
      baseXp: 240,
      startCaps: 6, startHunger: 76, hungerDrain: 0.78, parTime: 130,
      spawn: { x: 145, y: 260 },
      exit: { x: 1620, y: 1010, w: 144, h: 78, label: 'ODIM GATE KEKE' },
      zones: [
        { x: 0, y: 0, w: 1960, h: 152, kind: 'east_hills' },
        { x: 0, y: 152, w: 1960, h: 956, kind: 'laterite' },
        { x: 0, y: 1108, w: 1960, h: 172, kind: 'asphalt_east' },
        { x: 28, y: 168, w: 260, h: 240, kind: 'grass_east' },
        { x: 28, y: 760, w: 290, h: 310, kind: 'grass_east' },
        { x: 1640, y: 170, w: 280, h: 380, kind: 'grass_east' },
        // Main Okpa Veranda (top-center)
        { x: 380, y: 240, w: 940, h: 420, kind: 'tile_east' },
        // Pantry / Storage Room (top-right attached)
        { x: 1320, y: 240, w: 280, h: 290, kind: 'concrete_light' },
        // Bole & Fish Garden (bottom-left)
        { x: 380, y: 720, w: 500, h: 300, kind: 'laterite_light' },
        // Palm-Shade Chill Hut (bottom-center-right)
        { x: 980, y: 720, w: 520, h: 300, kind: 'tile_buka' }
      ],
      colliders: [
        ...boxBorder(1960, 152, 1098, { top: 'fence_east', bottom: 'wall_low_east', side: 'wall_east' }),
        // Main Veranda walls
        { x: 380, y: 226, w: 380, h: 28, kind: 'wall_east', blocksSight: true },
        { x: 920, y: 226, w: 400, h: 28, kind: 'wall_east', blocksSight: true },
        { x: 1306, y: 254, w: 26, h: 120, kind: 'wall_east', blocksSight: true },
        { x: 1320, y: 226, w: 280, h: 28, kind: 'wall_east', blocksSight: true },
        { x: 1584, y: 254, w: 26, h: 270, kind: 'wall_east', blocksSight: true },
        { x: 560, y: 640, w: 260, h: 26, kind: 'wall_east', blocksSight: true },
        { x: 980, y: 640, w: 240, h: 26, kind: 'wall_east', blocksSight: true },
        // Okpa steaming counter
        { x: 960, y: 340, w: 260, h: 44, kind: 'counter_east', blocksSight: true },
        // Veranda crates divider
        { x: 760, y: 420, w: 48, h: 140, kind: 'crates_green', blocksSight: true },
        // 3 Mango tree trunks (canopies hide player!)
        { x: 560, y: 430, w: 34, h: 34, kind: 'tree_trunk', blocksSight: true },
        { x: 140, y: 560, w: 34, h: 34, kind: 'tree_trunk', blocksSight: true },
        { x: 1740, y: 680, w: 34, h: 34, kind: 'tree_trunk', blocksSight: true },
        // Bole charcoal grill stand
        { x: 470, y: 830, w: 160, h: 44, kind: 'bole_stand', blocksSight: true },
        // Dining tables
        { x: 430, y: 310, w: 110, h: 58, kind: 'table_wood', blocksSight: false },
        { x: 890, y: 520, w: 114, h: 60, kind: 'table_wood', blocksSight: false },
        { x: 1100, y: 520, w: 114, h: 60, kind: 'table_wood', blocksSight: false },
        { x: 1090, y: 820, w: 114, h: 60, kind: 'table_buka', blocksSight: false },
        { x: 1310, y: 820, w: 114, h: 60, kind: 'table_buka', blocksSight: false },
        { x: 700, y: 840, w: 110, h: 56, kind: 'table_wood', blocksSight: false },
        // Pantry crates
        { x: 1430, y: 290, w: 100, h: 48, kind: 'crates_blue', blocksSight: true }
      ],
      covers: [
        { x: 577, y: 447, r: 82, kind: 'mango_shade' },
        { x: 157, y: 577, r: 82, kind: 'mango_shade' },
        { x: 1757, y: 697, r: 82, kind: 'mango_shade' },
        { x: 160, y: 920, r: 48, kind: 'bush' },
        { x: 840, y: 192, r: 36, kind: 'bush' },
        { x: 1780, y: 300, r: 48, kind: 'bush' },
        { x: 1368, y: 468, r: 34, kind: 'booth' }
      ],
      interactables: [
        { x: 1525, y: 465, kind: 'water', label: 'Free Pure Water' },
        { x: 1040, y: 290, kind: 'poster', label: 'Read Mama Nkechi Sign', msg: 'SIGN: "Eat well, study hard, and greet your elders. — Mama Nkechi"' }
      ],
      disguises: [
        { x: 1480, y: 430, kind: 'apron', label: "Chiti's Refectory Apron" }
      ],
      doors: [
        { x: 1306, y: 374, w: 26, h: 146, horiz: false, style: 'wood' }
      ],
      rooms: [
        { x: 1320, y: 240, w: 276, h: 288, label: '11:45 PANTRY' }
      ],
      items: [
        // 3 Hot meals (need 2)
        { x: 946, y: 490, food: 'abacha' },
        { x: 485, y: 280, food: 'okpapap' },
        { x: 1146, y: 790, food: 'jollof' },
        // Quick snacks
        { x: 1080, y: 415, food: 'okpa' },
        { x: 1180, y: 415, food: 'okpa' },
        { x: 550, y: 905, food: 'bole' },
        { x: 755, y: 810, food: 'buns' },
        { x: 1366, y: 790, food: 'suya' },
        { x: 1480, y: 375, food: 'zobo' },
        { x: 670, y: 310, food: 'chips' }
      ],
      capPickups: [
        { x: 240, y: 440, amount: 2 },
        { x: 920, y: 780, amount: 2 },
        { x: 1640, y: 520, amount: 2 },
        { x: 1200, y: 1050, amount: 2 }
      ],
      npcs: [
        {
          id: 'nkechi', name: 'Mama Nkechi', x: 850, y: 420,
          speed: 80, chaseSpeed: 164, visionRange: 250, visionAngle: 1.05, suspicionRate: 1.08,
          waypoints: [
            { x: 850, y: 300, wait: 1.3, look: 0 },
            { x: 850, y: 420, wait: 0.9, look: 0 },
            { x: 1250, y: 420, wait: 1.4, look: Math.PI * 0.6 },
            { x: 1250, y: 605, wait: 1.3, look: Math.PI },
            { x: 850, y: 605, wait: 1.2, look: -Math.PI * 0.5 }
          ],
          barks: { suspicious: ['Nwanne, who is there?', 'Biko, what fell?'], alert: ['Ah-ah! My hot okpa!', 'Chinedu, hold him!'] }
        },
        {
          id: 'chinedu', name: 'Chinedu', x: 660, y: 740,
          speed: 96, chaseSpeed: 176, visionRange: 235, visionAngle: 0.98, suspicionRate: 1.1,
          waypoints: [
            { x: 410, y: 740, wait: 1.1, look: Math.PI * 0.5 },
            { x: 410, y: 950, wait: 1.2, look: 0 },
            { x: 860, y: 950, wait: 1.2, look: -Math.PI * 0.5 },
            { x: 860, y: 740, wait: 1.1, look: Math.PI },
            { x: 330, y: 460, wait: 1.2, look: 0 }
          ],
          barks: { suspicious: ['Bro, wait first…', 'Something moved by the bole!'], alert: ['OYA! Drop that roasted bole!', 'Stop running!'] }
        },
        {
          id: 'kola', name: 'Broda Kola', x: 1240, y: 740,
          speed: 88, chaseSpeed: 170, visionRange: 240, visionAngle: 0.98, suspicionRate: 1.08,
          waypoints: [
            { x: 1030, y: 740, wait: 1.2, look: Math.PI * 0.5 },
            { x: 1460, y: 740, wait: 1.2, look: Math.PI * 0.5 },
            { x: 1460, y: 960, wait: 1.3, look: Math.PI },
            { x: 1030, y: 960, wait: 1.2, look: 0 }
          ],
          barks: { suspicious: ['Customer, are you dining?', 'Wait o!'], alert: ['Hey! I remember you from Lagos!', 'Stop!'] }
        },
        {
          id: 'musa', name: 'Oga Musa', x: 1520, y: 690,
          speed: 74, chaseSpeed: 165, visionRange: 265, visionAngle: 0.88, suspicionRate: 1.06,
          waypoints: [
            { x: 1640, y: 620, wait: 1.4, look: Math.PI },
            { x: 1640, y: 200, wait: 1.4, look: Math.PI * 0.7 },
            { x: 1640, y: 960, wait: 1.5, look: Math.PI },
            { x: 960, y: 1050, wait: 1.3, look: -Math.PI * 0.5 }
          ],
          barks: { suspicious: ['Check that mango tree…', 'Who is passing the veranda?'], alert: ['HALT! Security on duty!', 'Wait there!'] }
        }
      ],
      traffic: [
        { y: 1158, dir: 1, speed: 110, kind: 'keke', offset: 180 },
        { y: 1158, dir: 1, speed: 110, kind: 'keke', offset: 1050 },
        { y: 1218, dir: -1, speed: 122, kind: 'keke', offset: 640 }
      ],
      critters: [
        { x: 240, y: 820, kind: 'goat' },
        { x: 1800, y: 420, kind: 'goat' },
        { x: 310, y: 310, kind: 'chicken' },
        { x: 1690, y: 860, kind: 'chicken' },
        { x: 640, y: 1050, kind: 'chicken' }
      ],
      storyBeats: [
        { x: 920, y: 460, r: 170, speaker: 'Mama Nkechi', text: "(Overheard) \"Pack extra pure water for the tired UNN & FUTO students by GS Building. My own Ada finishes nursing school this year!\"" },
        { x: 1020, y: 560, r: 160, speaker: 'Chidi', text: "My conscience just hit me. Every single item goes into my Gbese Book—first paycheck, I'm paying everyone back DOUBLE." }
      ],
      props: [
        { kind: 'zinc_roof', x: 380, y: 222, w: 380, h: 36, color: '#9c3d28' },
        { kind: 'zinc_roof', x: 920, y: 222, w: 400, h: 36, color: '#276744' },
        { kind: 'zinc_roof', x: 1320, y: 222, w: 280, h: 36, color: '#9c3d28' },
        { kind: 'sign', x: 410, y: 196, w: 320, text: "UNN • CHITI'S & 11:45", bg: '#1fb870', fg: '#fff6e6' },
        { kind: 'sign', x: 460, y: 800, w: 184, text: 'ODIM GATE OKPA & BOLE', bg: '#c85a32', fg: '#fff6e6' },
        { kind: 'sign', x: 1105, y: 696, w: 250, text: 'FRANCO & SUB CHILL HUT', bg: '#f7c600', fg: '#1a1208' },
        { kind: 'mango_canopy', x: 577, y: 447, r: 88 },
        { kind: 'mango_canopy', x: 157, y: 577, r: 88 },
        { kind: 'mango_canopy', x: 1757, y: 697, r: 88 },
        { kind: 'okpa_pot', x: 1010, y: 356 },
        { kind: 'steam', x: 1010, y: 350 },
        { kind: 'steam', x: 946, y: 536 },
        { kind: 'steam', x: 1146, y: 838 },
        { kind: 'grill_smoke', x: 550, y: 838 },
        { kind: 'palm', x: 85, y: 740, scale: 1.1 },
        { kind: 'palm', x: 1875, y: 210, scale: 1.15 },
        { kind: 'palm', x: 1875, y: 980, scale: 1.1 },
        { kind: 'student_npc', x: 1130, y: 506, variant: 0 },
        { kind: 'student_npc', x: 1176, y: 506, variant: 1 }
      ],
      dialogue: [
        { speaker: 'chidi', name: 'Chidi', role: '400L ENGINEERING', text: "University of Nigeria, Nsukka! Chiti's Akenzua Refectory, 11:45 Pantry, Franco chill hut, and hot Okpa di oku sizzling by Odim Gate!" },
        { speaker: 'seyi', name: 'Seyi (Phone)', role: 'JAJA HALL ROOMMATE', text: "Mind the red Nsukka laterite dust—it leaves footprints! Grab 5 snacks plus 2 hot meals, then catch the Keke outside Odim Gate." }
      ],
      arcNote: "Chapter 4 (UNN Nsukka): Chidi underlines 'Mama Nkechi — pay back ×2!' Next stop: Canaanland — Covenant University!"
    },

    // -------------------------------------------------------------------------
    // STAGE 5: COVENANT UNIVERSITY (OTA) — CUSM MALL & CAFÉ 2
    // -------------------------------------------------------------------------
    {
      id: 4, number: 5, region: 'east', regionLabel: 'COVENANT', hubId: 'east',
      title: 'Covenant: CUSM Mall & Café 2',
      location: 'Canaanland, Ota (CU)',
      timeOfDay: 'afternoon',
      description: 'Covenant University’s iconic CUSM Shopping Mall connected to Café 2 & Café 1 Deli! 5 stocked grocery aisles, Ewa Agoyin & iced tea, CCTV, and Hebron Chapel shuttle!',
      difficulty: 'Tricky',
      width: 2040, height: 1320,
      quota: { snacks: 5, meals: 2 },
      sideGoal: { id: 'blackout', text: 'Cut CUSM mall power once', xp: 85 },
      baseXp: 270,
      startCaps: 6, startHunger: 74, hungerDrain: 0.82, parTime: 135,
      spawn: { x: 170, y: 1020 },
      exit: { x: 1740, y: 1020, w: 148, h: 78, label: 'HEBRON SHUTTLE' },
      zones: [
        { x: 0, y: 0, w: 2040, h: 146, kind: 'east_hills' },
        { x: 0, y: 146, w: 2040, h: 1000, kind: 'laterite' },
        { x: 0, y: 1146, w: 2040, h: 174, kind: 'asphalt_east' },
        // Massive CUSM Shopping Mall & Café 2 building
        { x: 260, y: 220, w: 1520, h: 720, kind: 'tile_east' },
        // Grocery wing (left half)
        { x: 260, y: 220, w: 860, h: 720, kind: 'tile_market' },
        // Indoor Café & Shawarma Lounge (right half)
        { x: 1120, y: 220, w: 660, h: 720, kind: 'tile_buka' },
        // Bakery counter zone (top-right)
        { x: 1340, y: 220, w: 440, h: 220, kind: 'tile_lagos' },
        // Courtyard front sidewalk
        { x: 260, y: 940, w: 1520, h: 110, kind: 'concrete_light' }
      ],
      colliders: [
        ...boxBorder(2040, 146, 1136, { top: 'fence_east', bottom: 'wall_low_east', side: 'wall_east' }),
        // Outer perimeter walls
        { x: 260, y: 206, w: 620, h: 28, kind: 'wall_east', blocksSight: true },
        { x: 1060, y: 206, w: 720, h: 28, kind: 'wall_east', blocksSight: true },
        { x: 260, y: 234, w: 26, h: 280, kind: 'wall_east', blocksSight: true },
        { x: 260, y: 660, w: 26, h: 280, kind: 'wall_east', blocksSight: true },
        { x: 1754, y: 234, w: 26, h: 280, kind: 'wall_east', blocksSight: true },
        { x: 1754, y: 660, w: 26, h: 280, kind: 'wall_east', blocksSight: true },
        { x: 260, y: 926, w: 320, h: 28, kind: 'wall_east', blocksSight: true },
        { x: 760, y: 926, w: 500, h: 28, kind: 'wall_east', blocksSight: true },
        { x: 1440, y: 926, w: 340, h: 28, kind: 'wall_east', blocksSight: true },
        // Center partition between Grocery & Café Lounge
        { x: 1106, y: 234, w: 26, h: 220, kind: 'wall_east', blocksSight: true },
        { x: 1106, y: 620, w: 26, h: 306, kind: 'wall_east', blocksSight: true },
        // 5 horizontal wide grocery shelves
        { x: 390, y: 340, w: 260, h: 38, kind: 'shelf', blocksSight: true },
        { x: 390, y: 490, w: 260, h: 38, kind: 'shelf', blocksSight: true },
        { x: 390, y: 640, w: 260, h: 38, kind: 'shelf', blocksSight: true },
        { x: 390, y: 780, w: 260, h: 38, kind: 'shelf', blocksSight: true },
        { x: 780, y: 420, w: 48, h: 280, kind: 'shelf', blocksSight: true },
        { x: 960, y: 420, w: 48, h: 280, kind: 'shelf', blocksSight: true },
        // Bakery & Shawarma counter (top-right)
        { x: 1420, y: 320, w: 240, h: 44, kind: 'counter_glass', blocksSight: true },
        // Café lounge tables & crate divider
        { x: 1410, y: 560, w: 48, h: 160, kind: 'crates_green', blocksSight: true },
        { x: 1210, y: 490, w: 114, h: 60, kind: 'table_buka', blocksSight: false },
        { x: 1210, y: 720, w: 114, h: 60, kind: 'table_buka', blocksSight: false },
        { x: 1540, y: 520, w: 114, h: 60, kind: 'table_wood', blocksSight: false },
        { x: 1540, y: 740, w: 114, h: 60, kind: 'table_wood', blocksSight: false },
        // Chillers
        { x: 1680, y: 370, w: 54, h: 100, kind: 'fridge', blocksSight: true },
        // Outdoor mango trees
        { x: 118, y: 420, w: 34, h: 34, kind: 'tree_trunk', blocksSight: true },
        { x: 1890, y: 420, w: 34, h: 34, kind: 'tree_trunk', blocksSight: true }
      ],
      covers: [
        { x: 135, y: 437, r: 80, kind: 'mango_shade' },
        { x: 1907, y: 437, r: 80, kind: 'mango_shade' },
        { x: 325, y: 280, r: 34, kind: 'booth' },
        { x: 1172, y: 865, r: 34, kind: 'booth' },
        { x: 960, y: 180, r: 34, kind: 'bush' },
        { x: 1000, y: 1070, r: 44, kind: 'bush' }
      ],
      cameras: [
        { x: 1090, y: 244, baseAngle: Math.PI * 0.72, sweep: 0.9, speed: 0.85, range: 280, fov: 0.65 },
        { x: 1740, y: 244, baseAngle: Math.PI * 0.75, sweep: 0.9, speed: 0.9, range: 290, fov: 0.66 },
        { x: 294, y: 910, baseAngle: -Math.PI * 0.25, sweep: 0.85, speed: 0.8, range: 260, fov: 0.62 }
      ],
      breakers: [
        { x: 1020, y: 265, label: 'Flip CUSM Mall Breaker' },
        { x: 1810, y: 740, label: 'Cut Café 2 Fuse Box' }
      ],
      disguises: [
        { x: 1280, y: 290, kind: 'vest', label: 'CUSM Mall Staff Vest' }
      ],
      doors: [
        { x: 1106, y: 454, w: 26, h: 166, horiz: false, style: 'glass' },
        { x: 260, y: 514, w: 26, h: 146, horiz: false, style: 'wood' },
        { x: 1754, y: 514, w: 26, h: 146, horiz: false, style: 'wood' }
      ],
      rooms: [
        { x: 1120, y: 220, w: 646, h: 718, label: 'CAFÉ 2 & DELI' }
      ],
      interactables: [
        { x: 1175, y: 270, kind: 'water', label: 'Café 2 Iced Water' }
      ],
      items: [
        // 3 Hot meals (need 2)
        { x: 1266, y: 460, food: 'chicken' },
        { x: 1596, y: 490, food: 'jollof' },
        { x: 1596, y: 710, food: 'friedrice' },
        // Quick snacks (including Covenant's iconic Ewa Agoyin & Bread!)
        { x: 520, y: 306, food: 'gala' },
        { x: 520, y: 456, food: 'donut' },
        { x: 520, y: 606, food: 'chinchin' },
        { x: 520, y: 746, food: 'agege' },
        { x: 890, y: 560, food: 'malt' },
        { x: 1510, y: 392, food: 'ewa' },
        { x: 1590, y: 392, food: 'meatpie' },
        { x: 1640, y: 420, food: 'zobo' }
      ],
      capPickups: [
        { x: 670, y: 1010, amount: 2 },
        { x: 710, y: 290, amount: 2 },
        { x: 1350, y: 860, amount: 2 },
        { x: 1860, y: 600, amount: 2 }
      ],
      npcs: [
        {
          id: 'adaeze', name: 'Adaeze', x: 715, y: 560,
          speed: 90, chaseSpeed: 172, visionRange: 255, visionAngle: 1.0, suspicionRate: 1.15,
          waypoints: [
            { x: 715, y: 290, wait: 1.1, look: Math.PI },
            { x: 715, y: 860, wait: 1.1, look: Math.PI },
            { x: 330, y: 860, wait: 1.1, look: 0 },
            { x: 330, y: 420, wait: 1.2, look: 0 },
            { x: 715, y: 420, wait: 1.0, look: 0 }
          ],
          barks: { suspicious: ['Check the bakery!', 'Basket please!'], alert: ['CAUGHT ON CAMERA!', 'Security!'] }
        },
        {
          id: 'nkechi', name: 'Mama Nkechi', x: 1360, y: 420,
          speed: 82, chaseSpeed: 165, visionRange: 245, visionAngle: 1.05, suspicionRate: 1.1,
          waypoints: [
            { x: 1200, y: 390, wait: 1.2, look: 0 },
            { x: 1600, y: 420, wait: 1.3, look: Math.PI * 0.5 },
            { x: 1700, y: 640, wait: 1.3, look: Math.PI },
            { x: 1700, y: 860, wait: 1.2, look: Math.PI },
            { x: 1360, y: 860, wait: 1.1, look: -Math.PI * 0.5 }
          ],
          barks: { suspicious: ['Who is near the shawarma?', 'Wait o!'], alert: ['Nwanne, drop that tray!', 'Come back here!'] }
        },
        {
          id: 'chinedu', name: 'Chinedu', x: 890, y: 360,
          speed: 96, chaseSpeed: 176, visionRange: 240, visionAngle: 0.96, suspicionRate: 1.12,
          waypoints: [
            { x: 890, y: 320, wait: 1.0, look: Math.PI * 0.5 },
            { x: 890, y: 820, wait: 1.0, look: 0 },
            { x: 1055, y: 820, wait: 1.0, look: -Math.PI * 0.5 },
            { x: 1055, y: 320, wait: 1.0, look: Math.PI }
          ],
          barks: { suspicious: ['Hold on, who dashed past?', 'Hey!'], alert: ['STOP THAT SCHOLAR!', 'Chasing him!'] }
        },
        {
          id: 'musa', name: 'Oga Musa', x: 1000, y: 990,
          speed: 78, chaseSpeed: 168, visionRange: 275, visionAngle: 0.88, suspicionRate: 1.08,
          waypoints: [
            { x: 360, y: 990, wait: 1.3, look: -Math.PI * 0.5 },
            { x: 1680, y: 990, wait: 1.4, look: -Math.PI * 0.5 },
            { x: 1350, y: 990, wait: 1.0, look: -Math.PI * 0.5 },
            { x: 1350, y: 640, wait: 1.2, look: Math.PI }
          ],
          barks: { suspicious: ['Security inspection!', 'Show receipt!'], alert: ['HALT! Lockdown!', 'Wait there!'] }
        }
      ],
      traffic: [
        { y: 1200, dir: 1, speed: 112, kind: 'keke', offset: 220 },
        { y: 1262, dir: -1, speed: 126, kind: 'car', color: '#e76f51', offset: 960 },
        { y: 1200, dir: 1, speed: 112, kind: 'keke', offset: 1320 }
      ],
      critters: [
        { x: 120, y: 780, kind: 'goat' },
        { x: 1920, y: 820, kind: 'chicken' }
      ],
      storyBeats: [
        { x: 1260, y: 540, r: 160, speaker: 'Chidi', text: "Covenant’s CUSM Mall on the left, Café 2 EPL hangout on the right! That Ewa Agoyin & soft bread smells unreal..." }
      ],
      props: [
        { kind: 'zinc_roof', x: 260, y: 202, w: 620, h: 36, color: '#1e6e7c' },
        { kind: 'zinc_roof', x: 1060, y: 202, w: 720, h: 36, color: '#9c3d28' },
        { kind: 'sign', x: 520, y: 896, w: 300, text: 'CU SHOPPING MALL (CUSM)', bg: '#f7c600', fg: '#1a1208' },
        { kind: 'sign', x: 1200, y: 896, w: 280, text: 'CAFÉ 2 • EPL HANGOUT', bg: '#f25c3b', fg: '#fff6e6' },
        { kind: 'sign', x: 1430, y: 284, w: 220, text: 'CAFÉ 1 & EWA AGOYIN', bg: '#1fb870', fg: '#062415' },
        { kind: 'mango_canopy', x: 135, y: 437, r: 86 },
        { kind: 'mango_canopy', x: 1907, y: 437, r: 86 },
        { kind: 'steam', x: 1266, y: 508 },
        { kind: 'steam', x: 1510, y: 336 },
        { kind: 'palm', x: 85, y: 220, scale: 1.1 },
        { kind: 'palm', x: 1960, y: 220, scale: 1.1 },
        { kind: 'student_npc', x: 1245, y: 706, variant: 2 }
      ],
      dialogue: [
        { speaker: 'chidi', name: 'Chidi', role: '400L ENGINEERING', text: "Canaanland, Ota — Covenant University! CUSM Shopping Mall, Café 1 & Café 2 match-day lounge right past Daniel & Joseph Hall!" },
        { speaker: 'seyi', name: 'Seyi (Phone)', role: 'JAJA HALL ROOMMATE', text: "Adaeze runs tight security here with 3 CCTV cameras! Use the breaker box, grab Ewa Agoyin + 2 Café 2 meals, and bolt to Hebron Chapel Shuttle!" }
      ],
      arcNote: "Chapter 5 (Covenant University): Out of Canaanland full of Café 2 Chicken & Ewa Agoyin! One final campus left: Babcock University!"
    },

    // -------------------------------------------------------------------------
    // STAGE 6: BABCOCK UNIVERSITY — BABRITE, AMPHITHEATRE & THE STRIP (FINALE!)
    // -------------------------------------------------------------------------
    {
      id: 5, number: 6, region: 'east', regionLabel: 'BABCOCK', hubId: 'east',
      title: 'Babcock: Babrite & Amphitheatre',
      location: 'Ilishan-Remo, Babcock Univ.',
      timeOfDay: 'dusk',
      description: 'Lantern-lit finale at Babcock University! Babrite Guest House VIP, Amphitheatre Plaza, The Strip & Ilishan Grill, Babrite Superstore, Welch/Mandela Gen House, and Tunde Gist!',
      difficulty: 'Grand Finale',
      width: 2120, height: 1360,
      quota: { snacks: 6, meals: 2 },
      sideGoal: { id: 'vipfeast', text: 'Devour the Babrite VIP Feast', xp: 140, foodId: 'nkwobi' },
      baseXp: 360,
      startCaps: 7, startHunger: 78, hungerDrain: 0.8, parTime: 165,
      spawn: { x: 1920, y: 1090 },
      exit: { x: 110, y: 1060, w: 152, h: 82, label: 'ILISHAN GATE' },
      zones: [
        { x: 0, y: 0, w: 2120, h: 152, kind: 'east_hills' },
        { x: 0, y: 152, w: 2120, h: 1030, kind: 'laterite' },
        { x: 0, y: 1182, w: 2120, h: 178, kind: 'asphalt_east' },
        // Grand Central Senate Courtyard
        { x: 560, y: 240, w: 1000, h: 740, kind: 'tile_east' },
        // VIP Senate Hall Dais (top-center)
        { x: 700, y: 240, w: 720, h: 250, kind: 'tile_buka' },
        // West Night Suya & Bole Alley
        { x: 110, y: 420, w: 360, h: 480, kind: 'concrete_light' },
        // East 24/7 Provision Mart
        { x: 1640, y: 420, w: 360, h: 480, kind: 'tile_lagos' },
        // Generator House (top-right corner)
        { x: 1740, y: 200, w: 240, h: 150, kind: 'concrete_dark' }
      ],
      colliders: [
        ...boxBorder(2120, 152, 1172, { top: 'fence_east', bottom: 'wall_low_east', side: 'wall_east' }),
        // VIP Senate archway walls
        { x: 560, y: 226, w: 340, h: 30, kind: 'wall_east', blocksSight: true },
        { x: 1220, y: 226, w: 340, h: 30, kind: 'wall_east', blocksSight: true },
        // VIP serving counter
        { x: 930, y: 310, w: 260, h: 42, kind: 'counter_buka', blocksSight: true },
        // Twin central plaza crate pillars
        { x: 780, y: 580, w: 56, h: 180, kind: 'crates_green', blocksSight: true },
        { x: 1280, y: 580, w: 56, h: 180, kind: 'crates_blue', blocksSight: true },
        // Central lower courtyard wall
        { x: 880, y: 950, w: 360, h: 28, kind: 'wall_east', blocksSight: true },
        // West Suya & Bole stall wall + twin grills
        { x: 110, y: 406, w: 330, h: 26, kind: 'wall_east', blocksSight: true },
        { x: 160, y: 530, w: 140, h: 44, kind: 'bole_stand', blocksSight: true },
        { x: 160, y: 740, w: 140, h: 44, kind: 'bole_stand', blocksSight: true },
        // East 24/7 Provision Mart wall + shelves
        { x: 1660, y: 406, w: 330, h: 26, kind: 'kiosk_wall_blue', blocksSight: true },
        { x: 1730, y: 540, w: 160, h: 38, kind: 'shelf', blocksSight: true },
        { x: 1730, y: 720, w: 160, h: 38, kind: 'shelf', blocksSight: true },
        // Generator unit
        { x: 1830, y: 245, w: 62, h: 48, kind: 'generator', blocksSight: false },
        // Dining tables
        { x: 640, y: 370, w: 118, h: 62, kind: 'table_buka', blocksSight: false },
        { x: 1000, y: 420, w: 120, h: 62, kind: 'table_buka', blocksSight: false },
        { x: 1360, y: 370, w: 118, h: 62, kind: 'table_buka', blocksSight: false },
        { x: 1000, y: 690, w: 120, h: 62, kind: 'table_wood', blocksSight: false },
        // Flank mango trees
        { x: 320, y: 270, w: 34, h: 34, kind: 'tree_trunk', blocksSight: true },
        { x: 1640, y: 270, w: 34, h: 34, kind: 'tree_trunk', blocksSight: true }
      ],
      covers: [
        { x: 337, y: 287, r: 82, kind: 'mango_shade' },
        { x: 1657, y: 287, r: 82, kind: 'mango_shade' },
        { x: 1060, y: 560, r: 42, kind: 'bush' },
        { x: 520, y: 1040, r: 46, kind: 'bush' },
        { x: 1580, y: 1040, r: 46, kind: 'bush' },
        { x: 615, y: 890, r: 34, kind: 'booth' },
        { x: 1495, y: 890, r: 34, kind: 'booth' }
      ],
      cameras: [
        { x: 580, y: 266, baseAngle: Math.PI * 0.28, sweep: 0.9, speed: 0.85, range: 280, fov: 0.65 },
        { x: 1540, y: 266, baseAngle: Math.PI * 0.72, sweep: 0.9, speed: 0.85, range: 280, fov: 0.65 }
      ],
      breakers: [
        { x: 1860, y: 318, label: 'Kill Welch/Mandela Generator' },
        { x: 400, y: 458, label: 'Cut The Strip Fuse' }
      ],
      disguises: [
        { x: 1920, y: 295, kind: 'vest', label: 'Babrite Crew Vest' }
      ],
      doors: [],
      rooms: [
        { x: 700, y: 240, w: 720, h: 250, label: 'BABRITE VIP HALL' },
        { x: 1640, y: 420, w: 360, h: 480, label: 'BABRITE SUPERSTORE' }
      ],
      interactables: [
        { x: 1060, y: 920, kind: 'water', label: 'Free Pure Water' }
      ],
      items: [
        // 3 VIP Hot Meals (need 2)
        { x: 1060, y: 390, food: 'nkwobi' },
        { x: 698, y: 340, food: 'peppersoup' },
        { x: 1418, y: 340, food: 'jollof' },
        // Quick snacks
        { x: 230, y: 605, food: 'suya' },
        { x: 230, y: 815, food: 'bole' },
        { x: 380, y: 640, food: 'okpa' },
        { x: 1060, y: 660, food: 'meatpie' },
        { x: 1810, y: 506, food: 'shawarma' },
        { x: 1810, y: 686, food: 'malt' },
        { x: 1810, y: 790, food: 'puffpuff' },
        { x: 1060, y: 790, food: 'zobo' }
      ],
      capPickups: [
        { x: 1820, y: 960, amount: 2 },
        { x: 160, y: 330, amount: 2 },
        { x: 1060, y: 1040, amount: 3 },
        { x: 1060, y: 196, amount: 2 }
      ],
      npcs: [
        {
          id: 'nkechi', name: 'Mama Nkechi', x: 1060, y: 270,
          speed: 84, chaseSpeed: 168, visionRange: 250, visionAngle: 1.05, suspicionRate: 1.12,
          flashlight: true,
          waypoints: [
            { x: 870, y: 280, wait: 1.2, look: Math.PI * 0.6 },
            { x: 1060, y: 275, wait: 0.7, look: Math.PI * 0.5 },
            { x: 1250, y: 280, wait: 1.2, look: Math.PI * 0.4 },
            { x: 1250, y: 500, wait: 1.2, look: Math.PI },
            { x: 870, y: 500, wait: 1.2, look: 0 }
          ],
          barks: { suspicious: ['Who is at the VIP Feast?!', 'Wait o…'], alert: ['Stop that boy!', 'My Babrite VIP Feast!'] }
        },
        {
          id: 'chinedu', name: 'Chinedu', x: 460, y: 660,
          speed: 96, chaseSpeed: 176, visionRange: 245, visionAngle: 0.98, suspicionRate: 1.12,
          flashlight: true,
          waypoints: [
            { x: 500, y: 490, wait: 1.1, look: Math.PI },
            { x: 500, y: 880, wait: 1.1, look: Math.PI },
            { x: 240, y: 880, wait: 1.1, look: -Math.PI * 0.5 },
            { x: 380, y: 680, wait: 1.0, look: Math.PI },
            { x: 500, y: 490, wait: 0.9, look: 0 }
          ],
          barks: { suspicious: ['Hey, who moved by the suya?', 'Hold on…'], alert: ['STOP! Drop that suya!', 'Catch him!'] }
        },
        {
          id: 'kola', name: 'Broda Kola', x: 920, y: 820,
          speed: 90, chaseSpeed: 172, visionRange: 250, visionAngle: 1.0, suspicionRate: 1.12,
          flashlight: true,
          waypoints: [
            { x: 700, y: 560, wait: 1.0, look: 0 },
            { x: 700, y: 860, wait: 1.0, look: 0 },
            { x: 1410, y: 860, wait: 1.1, look: -Math.PI * 0.5 },
            { x: 1410, y: 560, wait: 1.0, look: Math.PI }
          ],
          barks: { suspicious: ['Checking tables…', 'Wait o!'], alert: ['IT IS THE PHANTOM SCHOLAR!', 'Hold him!'] }
        },
        {
          id: 'musa', name: 'Oga Musa', x: 1060, y: 1050,
          speed: 80, chaseSpeed: 168, visionRange: 290, visionAngle: 0.88, suspicionRate: 1.1,
          flashlight: true,
          waypoints: [
            { x: 420, y: 1080, wait: 1.3, look: -Math.PI * 0.5 },
            { x: 1700, y: 1080, wait: 1.3, look: -Math.PI * 0.5 },
            { x: 1580, y: 680, wait: 1.2, look: Math.PI },
            { x: 1580, y: 1080, wait: 1.0, look: Math.PI }
          ],
          barks: { suspicious: ['Who goes in the dark?!', 'Flashlight check!'], alert: ['TOTAL LOCKDOWN!', 'Nobody escapes Oga Musa!'] }
        },
        {
          id: 'tunde', name: 'Tunde Gist', x: 1600, y: 580,
          speed: 90, chaseSpeed: 160, visionRange: 270, visionAngle: 0.94, suspicionRate: 1.75,
          flashlight: true, isBlogger: true,
          waypoints: [
            { x: 1600, y: 480, wait: 1.0, look: 0 },
            { x: 1600, y: 880, wait: 1.0, look: 0 },
            { x: 2020, y: 860, wait: 1.0, look: -Math.PI * 0.5 },
            { x: 2020, y: 380, wait: 1.0, look: Math.PI },
            { x: 1600, y: 380, wait: 1.0, look: Math.PI }
          ],
          barks: { suspicious: ['Omo! Zoom in chat!', 'Is that VIRAL content?!'], alert: ['LIVE ON CAMPUS GIST TV!!', 'EVERYBODY LOOK AT HIM!'] }
        }
      ],
      traffic: [
        { y: 1236, dir: 1, speed: 112, kind: 'keke', offset: 120 },
        { y: 1298, dir: -1, speed: 125, kind: 'keke', offset: 820 },
        { y: 1236, dir: 1, speed: 112, kind: 'car', color: '#457b9d', offset: 1450 }
      ],
      storyBeats: [
        { x: 1620, y: 660, r: 170, speaker: 'Tunde Gist', text: "(Livestreaming) \"Chat, 4,000 viewers at Babcock Amphitheatre! Stay locked—the Phantom Scholar is here in Ilishan-Remo!\"" },
        { x: 1060, y: 500, r: 170, speaker: 'Chidi', text: "Babrite Guest House VIP Feast! Cut the Welch/Mandela generator in the northeast corner if you need a blackout!" }
      ],
      props: [
        { kind: 'zinc_roof', x: 560, y: 222, w: 340, h: 36, color: '#276744' },
        { kind: 'zinc_roof', x: 1220, y: 222, w: 340, h: 36, color: '#276744' },
        { kind: 'zinc_roof', x: 110, y: 402, w: 330, h: 34, color: '#9c3d28' },
        { kind: 'zinc_roof', x: 1660, y: 402, w: 330, h: 34, color: '#1e6e7c' },
        { kind: 'sign', x: 890, y: 196, w: 340, text: 'BABCOCK AMPHITHEATRE & VIP', bg: '#f7c600', fg: '#1a1208' },
        { kind: 'sign', x: 130, y: 374, w: 280, text: 'THE STRIP & ILISHAN GRILL', bg: '#f25c3b', fg: '#fff6e6' },
        { kind: 'sign', x: 1680, y: 374, w: 280, text: 'BABRITE SUPERSTORE', bg: '#1fa3b1', fg: '#fff6e6' },
        { kind: 'sign', x: 1755, y: 174, w: 210, text: 'WELCH / MANDELA GEN', bg: '#1f2937', fg: '#ff7a5c' },
        { kind: 'string_lights', x1: 140, y1: 420, x2: 1060, y2: 240 },
        { kind: 'string_lights', x1: 1060, y1: 240, x2: 1960, y2: 420 },
        { kind: 'string_lights', x1: 580, y1: 540, x2: 1540, y2: 540 },
        { kind: 'string_lights', x1: 580, y1: 860, x2: 1540, y2: 860 },
        { kind: 'string_lights', x1: 580, y1: 540, x2: 1540, y2: 860 },
        { kind: 'mango_canopy', x: 337, y: 287, r: 88 },
        { kind: 'mango_canopy', x: 1657, y: 287, r: 88 },
        { kind: 'grill_smoke', x: 230, y: 538 },
        { kind: 'grill_smoke', x: 230, y: 748 },
        { kind: 'gen_smoke', x: 1860, y: 245 },
        { kind: 'steam', x: 1060, y: 438 },
        { kind: 'steam', x: 698, y: 388 },
        { kind: 'steam', x: 1418, y: 388 },
        { kind: 'palm', x: 75, y: 220, scale: 1.1 },
        { kind: 'palm', x: 2045, y: 220, scale: 1.1 },
        { kind: 'palm', x: 2045, y: 980, scale: 1.05 },
        { kind: 'student_npc', x: 1036, y: 676, variant: 0 },
        { kind: 'student_npc', x: 1084, y: 676, variant: 3 }
      ],
      dialogue: [
        { speaker: 'chidi', name: 'Chidi', role: '400L ENGINEERING', text: "Grand finale at Babcock University, Ilishan-Remo! Babrite Superstore, The Strip, Welch & Nelson Mandela Hall lights, and the iconic Amphitheatre!" },
        { speaker: 'seyi', name: 'Seyi (Phone)', role: 'JAJA HALL ROOMMATE', text: "Watch Tunde Gist livestreaming! Clear 6 snacks & 2 hot meals—including the Babrite VIP Feast—then escape to Ilishan Gate!" }
      ],
      arcNote: "Grand Finale (Babcock University): Under the glowing Amphitheatre lanterns, Chidi conquers all 6 iconic Nigerian campuses!"
    }
  ];

  // Attach straight onto CJ.DATA so every module sees HUBS & STAGES cleanly
  window.CJ.DATA.HUBS = HUBS;
  window.CJ.DATA.STAGES = STAGES;
})();
