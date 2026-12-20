window.CJ = window.CJ || {};

(function () {
  const {
    FOODS, HUBS, STAGES, UPGRADES, ERRANDS, JOBS, POWER_TIERS, HOUSING_TIERS, LIFE_RANKS,
    DANCE_SIGNS, DANCE_MOVES, AMBIENT_BANTER_LAGOS, AMBIENT_BANTER_EAST
  } = window.CJ.DATA;
  const ART = window.CJ.ART;
  const AUDIO = window.CJ.AUDIO;

  const SAVE_KEY = 'chop_and_japa_save_v2';
  const PLAYER_R = 14;
  const NPC_R = 14;

  let canvas, ctx, miniCanvas, miniCtx;
  let floorCache = null;
  let floorCacheId = '';
  let viewW = 1280, viewH = 720, dpr = 1;
  let mobilePerf = false;
  let slowFrames = 0;
  let dprDowngraded = false;
  let frameCount = 0;
  let needsStaticRedraw = true;
  let lastTs = 0;
  let time = 0;

  let mode = 'title'; // title | cutscene | playing | paused | phone | caught | faint | clear | epilogue
  let isHub = false;
  let currentHubId = 'lagos';
  let currentStageIdx = 0;
  let map = STAGES[0]; // active hub or stage

  const cam = { x: 800, y: 500, zoom: 1.0, shake: 0 };
  let attractTimer = 0;
  const attractList = [{ type: 'hub', id: 'lagos' }, { type: 'hub', id: 'east' }, { type: 'stage', idx: 1 }, { type: 'stage', idx: 5 }];
  let attractPtr = 0;

  // World entities
  let player = null;
  let npcs = [];
  let items = [];
  let capPickups = [];
  let flyingCaps = [];
  let ripples = [];
  let particles = [];
  let floaters = [];
  let footprints = [];
  let motes = [];
  let traffic = [];
  let walkers = [];
  let critters = [];
  let cameras = [];
  let breakers = [];
  let interactables = [];
  let storyBeats = [];
  let disguises = [];
  let doors = [];
  let rooms = [];
  let raindrops = [];
  let puddles = [];

  // Run & stealth systems
  let run = null;
  let nearestItem = null;
  let nearestPortal = null;
  let nearestBreaker = null;
  let nearestInteract = null;
  let nearestDisguise = null;
  let nearestDoor = null;
  let caughtInfo = null;
  let danceMove = 0;
  let danceTimer = 0;
  let encore = null;
  let activeErrand = null;
  let errandIdx = 0;
  let weatherMode = 'auto'; // auto | clear | rain | harmattan
  let activeWeather = 'clear';
  let weatherIntensity = 0;
  let weatherTimer = 22;
  let hubDayTime = 0;
  let prevBuy = false;
  let prevModeBeforeModal = 'playing';
  const ENFORCERS = new Set(['adaeze', 'musa', 'tunde']);
  const UMBRELLA_COLORS = ['#f25c3b', '#f7c600', '#1fb870', '#3ca7e8', '#e84393', '#a855f7'];
  let hudTick = 0;
  let blackoutTimer = 0;
  let blackoutCooldown = 0;
  let heat = 0; // 0..5 GTA-style Campus Wanted stars
  let heatDecay = 0;
  let heatSeenRecently = false;
  let scouting = false;

  // Input
  const keys = {};
  const touch = { dx: 0, dy: 0, grab: false, sneak: false, sprint: false, book: false, scout: false, buy: false };
  const mouse = { x: 0, y: 0, inside: false, rightDown: false, worldX: 0, worldY: 0 };
  let prevRead = false;
  let prevUse = false;
  let wasQuotaReady = false;
  let stepAccum = 0;
  let printAccum = 0;
  let muddySteps = 0;
  let munchAccum = 0;
  let smokeAccum = 0;
  let banterAccum = 3.0;
  let prevMood = '';
  let bannerTimer = 0;
  let subtitleTimer = 0;
  let hooks = {};

  function defaultSave() {
    return {
      stars: {},
      bestTime: {},
      cleared: {},
      totalIou: 0,
      xp: 80,
      perks: { slippers: 0, chewer: 0, pockets: 0, scholar: 0, stomach: 0 },
      lootHistory: {},
      caughtCount: 0,
      visitedHubs: {},
      radio: 'auto',
      // 3.0 Lagos Life economy & stats
      bank: 42.5,
      savings: 0,
      intel: 1,
      studyXp: 0,
      hustle: 1,
      rep: 0,
      energy: 100,
      power: 0,
      housing: 0,
      day: 1,
      paidCount: 0,
      ledgerLog: [{ type: 'CR', amount: 42.5, label: 'Opening Balance (Sapa)' }]
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...defaultSave(), ...parsed, perks: { ...defaultSave().perks, ...(parsed.perks || {}) } };
      }
    } catch {}
    return defaultSave();
  }

  function writeSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
  }

  let save = loadSave();
  AUDIO.setRadio(save.radio || 'auto');

  function perk(id) { return save.perks[id] || 0; }

  function buyUpgrade(id) {
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return false;
    const lv = perk(id);
    if (lv >= def.costs.length) return false;
    const cost = def.costs[lv];
    if (save.xp < cost) return false;
    save.xp -= cost;
    save.perks[id] = lv + 1;
    writeSave();
    AUDIO.sfx.upgrade();
    if (id === 'pockets' && player) player.caps += 2;
    return true;
  }

  // ---- LAGOS LIFE ECONOMY & LEVELING ----
  function getMaxEnergy() {
    const h = HOUSING_TIERS[save.housing || 0] || HOUSING_TIERS[0];
    return h.maxEnergy || 100;
  }

  function getNetWorth() {
    return Math.round(((save.bank || 0) + (save.savings || 0)) * 100) / 100;
  }

  function getLifeRank() {
    const nw = getNetWorth();
    let best = LIFE_RANKS[0];
    for (const r of LIFE_RANKS) if (nw >= r.min) best = r;
    return best;
  }

  function getOutfitTier() {
    if ((save.housing || 0) >= 3 || getNetWorth() >= 75000) return 2;
    if ((save.housing || 0) >= 1 || getNetWorth() >= 15000) return 1;
    return 0;
  }

  function logBank(type, amount, label) {
    save.ledgerLog = save.ledgerLog || [];
    save.ledgerLog.unshift({ type, amount: Math.round(amount * 100) / 100, label });
    if (save.ledgerLog.length > 14) save.ledgerLog.pop();
  }

  function addBank(amount, label, quiet) {
    save.bank = Math.round(((save.bank || 0) + amount) * 100) / 100;
    if (amount > 0) logBank('CR', amount, label);
    else if (amount < 0) logBank('DR', Math.abs(amount), label);
    writeSave();
    if (!quiet && amount > 0) {
      AUDIO.sfx.cash();
      showSubtitle('BANK ALERT', `CR: +₦${amount.toLocaleString()} (${label}) • Bal: ₦${save.bank.toLocaleString()}`, 3.6);
    }
  }

  function addStudyXp(pts) {
    save.studyXp = (save.studyXp || 0) + pts;
    let leveled = 0;
    while (save.studyXp >= 100 && (save.intel || 1) < 20) {
      save.studyXp -= 100;
      save.intel = (save.intel || 1) + 1;
      leveled += 1;
    }
    writeSave();
    if (leveled > 0) {
      AUDIO.sfx.upgrade();
      showBanner(`🧠 INTELLIGENCE UP! INT ${save.intel}`, 'info', 2.4);
    }
  }

  function awardQuizResult(correct) {
    const intGain = correct ? 2 : 1;
    save.intel = Math.min(20, (save.intel || 1) + intGain);
    if (correct) {
      save.xp = (save.xp || 0) + 30;
      save.rep = (save.rep || 0) + 8;
      AUDIO.sfx.upgrade();
      showBanner(`🧠 SHARP SCHOLAR! +${intGain} INT • +30 CRED`, 'info', 2.4);
    } else {
      save.xp = (save.xp || 0) + 10;
      AUDIO.sfx.book();
      showBanner(`📖 GOOD TRY! +${intGain} INT FROM READING`, 'warn', 2.2);
    }
    writeSave();
  }

  function doJob(jobId) {
    const j = JOBS.find((x) => x.id === jobId);
    if (!j) return { ok: false, msg: 'Unknown job.' };
    if ((save.intel || 1) < j.reqInt) return { ok: false, msg: `Requires INT ${j.reqInt}. Read & study first!` };
    if ((save.hustle || 1) < j.reqHustle) return { ok: false, msg: `Requires Hustle ${j.reqHustle}.` };
    if ((save.power || 0) < j.reqPower) return { ok: false, msg: `Upgrade Power to Lv ${j.reqPower} first!` };
    const eCost = Math.max(8, Math.round(j.energy * ((save.power || 0) >= 1 ? 0.9 : 1)));
    if ((save.energy ?? 100) < eCost) return { ok: false, msg: `Need ${eCost} Energy! Rest in the Hub or click Rest.` };

    save.energy = Math.max(0, (save.energy ?? 100) - eCost);
    if (player && !isHub) player.hunger = clamp(player.hunger - j.hunger, 5, 100);
    const payMult = 1 + ((save.power || 0) >= 3 ? 0.28 : (save.power || 0) >= 2 ? 0.12 : 0) + ((save.housing || 0) >= 2 ? 0.15 : 0);
    const earned = Math.round(j.pay * payMult);
    save.hustle = Math.min(20, (save.hustle || 1) + 1);
    save.rep = (save.rep || 0) + j.rep;
    save.xp = (save.xp || 0) + j.xp;
    addBank(earned, j.name, false);
    return { ok: true, earned, msg: `Earned +₦${earned.toLocaleString()} & +${j.xp} Cred!` };
  }

  function buyPower(lv) {
    const t = POWER_TIERS[lv];
    if (!t || (save.power || 0) >= lv) return false;
    if ((save.bank || 0) < t.cost) return false;
    addBank(-t.cost, `Bought ${t.name}`, true);
    save.power = lv;
    save.rep = (save.rep || 0) + 15;
    writeSave();
    AUDIO.sfx.upgrade();
    showBanner(`⚡ POWER UPGRADED: ${t.name.toUpperCase()}!`, 'info', 2.4);
    return true;
  }

  function buyHousing(lv) {
    const t = HOUSING_TIERS[lv];
    if (!t || (save.housing || 0) >= lv) return false;
    if ((save.bank || 0) < t.cost) return false;
    addBank(-t.cost, `Moved to ${t.name}`, true);
    save.housing = lv;
    save.energy = t.maxEnergy;
    save.rep = (save.rep || 0) + 25 * lv;
    writeSave();
    AUDIO.sfx.upgrade();
    showBanner(`🏠 UPGRADED LIFE: ${t.name.toUpperCase()}!`, 'info', 2.8);
    return true;
  }

  function depositSavings(amt) {
    const v = Math.min(save.bank || 0, Math.max(0, amt));
    if (v <= 0) return false;
    save.bank = Math.round((save.bank - v) * 100) / 100;
    save.savings = Math.round(((save.savings || 0) + v) * 100) / 100;
    logBank('DR', v, 'Deposit to High-Yield Savings');
    writeSave(); AUDIO.sfx.cash(); return true;
  }

  function withdrawSavings(amt) {
    const v = Math.min(save.savings || 0, Math.max(0, amt));
    if (v <= 0) return false;
    save.savings = Math.round((save.savings - v) * 100) / 100;
    save.bank = Math.round(((save.bank || 0) + v) * 100) / 100;
    logBank('CR', v, 'Withdraw from Savings');
    writeSave(); AUDIO.sfx.cash(); return true;
  }

  function payOffIou(amt) {
    const owed = save.totalIou || 0;
    const v = Math.min(owed, save.bank || 0, Math.max(0, amt));
    if (v <= 0) return false;
    save.bank = Math.round((save.bank - v) * 100) / 100;
    save.totalIou = Math.max(0, Math.round(owed - v));
    save.rep = (save.rep || 0) + Math.max(10, Math.round(v / 120));
    logBank('DR', v, 'Cleared Vendor Gbese');
    writeSave(); AUDIO.sfx.upgrade();
    showBanner(save.totalIou === 0 ? '💚 ALL GBESE CLEARED! RESPECT +MAX!' : `💚 PAID ₦${v.toLocaleString()} OFF YOUR GBESE!`, 'info', 2.8);
    return true;
  }

  function restEnergy() {
    save.day = (save.day || 1) + 1;
    save.energy = getMaxEnergy();
    if (player && isHub) player.hunger = 100;
    let msg = `Day ${save.day}: Fully rested! Energy ${save.energy}/${save.energy}.`;
    if ((save.savings || 0) >= 50) {
      const interest = Math.round(save.savings * 0.08);
      if (interest > 0) {
        save.savings += interest;
        logBank('CR', interest, `Day ${save.day} Savings Interest (8%)`);
        msg += ` +₦${interest.toLocaleString()} savings interest!`;
      }
    }
    writeSave();
    AUDIO.sfx.upgrade();
    showBanner(`🛏️ ${msg}`, 'info', 2.8);
  }

  // ---- MATH ----
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function angleDiff(a, b) {
    let d = (b - a + Math.PI) % (Math.PI * 2);
    if (d < 0) d += Math.PI * 2;
    return d - Math.PI;
  }
  function lerpAngle(a, b, t) { return a + angleDiff(a, b) * t; }
  function circleIntersectsRect(cx, cy, r, rect) {
    const nx = clamp(cx, rect.x, rect.x + rect.w);
    const ny = clamp(cy, rect.y, rect.y + rect.h);
    const dx = cx - nx, dy = cy - ny;
    return dx * dx + dy * dy < r * r;
  }

  function resolveCircleColliders(ent, r) {
    for (const c of map.colliders) {
      const nx = clamp(ent.x, c.x, c.x + c.w);
      const ny = clamp(ent.y, c.y, c.y + c.h);
      const dx = ent.x - nx, dy = ent.y - ny;
      const d2 = dx * dx + dy * dy;
      if (d2 < r * r) {
        const d = Math.sqrt(d2);
        if (d > 0.0001) {
          const push = r - d;
          ent.x += (dx / d) * push;
          ent.y += (dy / d) * push;
        } else {
          const dl = ent.x - c.x, dr = c.x + c.w - ent.x, dt = ent.y - c.y, db = c.y + c.h - ent.y;
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) ent.x = c.x - r;
          else if (m === dr) ent.x = c.x + c.w + r;
          else if (m === dt) ent.y = c.y - r;
          else ent.y = c.y + c.h + r;
        }
      }
    }
    ent.x = clamp(ent.x, r + 4, map.width - r - 4);
    ent.y = clamp(ent.y, r + 4, map.height - r - 4);
  }

  function rayRectDist(ox, oy, dx, dy, maxD, r) {
    let tmin = 0, tmax = maxD;
    if (Math.abs(dx) < 1e-8) {
      if (ox < r.x || ox > r.x + r.w) return maxD;
    } else {
      let t1 = (r.x - ox) / dx, t2 = (r.x + r.w - ox) / dx;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
      if (tmin > tmax) return maxD;
    }
    if (Math.abs(dy) < 1e-8) {
      if (oy < r.y || oy > r.y + r.h) return maxD;
    } else {
      let t1 = (r.y - oy) / dy, t2 = (r.y + r.h - oy) / dy;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
      if (tmin > tmax) return maxD;
    }
    return tmin >= 0 ? tmin : maxD;
  }

  function castSightRay(ox, oy, angle, maxD) {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let best = maxD;
    for (const c of map.colliders) {
      if (!c.blocksSight) continue;
      const d = rayRectDist(ox, oy, dx, dy, best, c);
      if (d < best) best = d;
    }
    for (const dr of doors) {
      if (dr.style === 'wood' && (dr.openAmt || 0) < 0.35) {
        const d = rayRectDist(ox, oy, dx, dy, best, dr);
        if (d < best) best = d;
      }
    }
    return best;
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (dist < 4) return true;
    return castSightRay(x1, y1, Math.atan2(y2 - y1, x2 - x1), dist) >= dist - 3;
  }

  function isPointBlocked(x, y, r, targetMap) {
    const m = targetMap || map;
    if (x < r || y < r || x > m.width - r || y > m.height - r) return true;
    for (const c of m.colliders) if (circleIntersectsRect(x, y, r, c)) return true;
    return false;
  }

  function isOnLaterite(x, y) {
    for (let i = map.zones.length - 1; i >= 0; i--) {
      const z = map.zones[i];
      if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
        return z.kind === 'laterite' || z.kind === 'laterite_light';
      }
    }
    return false;
  }

  // ---- MAP SETUP (HUB OR STAGE) ----
  function initMapEntities(m) {
    map = m;
    player = {
      x: m.spawn.x, y: m.spawn.y, vx: 0, vy: 0, angle: -Math.PI / 2, walk: 0,
      hunger: m.startHunger ?? 100, stamina: 100,
      caps: (m.startCaps ?? 4) + perk('pockets') * 2,
      crouch: false, sprint: false, reading: false, eating: false, hidden: false, inCover: false,
      disguise: null, disguiseLabel: '', disguiseBlown: false, invulnTimer: 0
    };

    npcs = (m.npcs || []).map((n) => ({
      ...n,
      angle: n.waypoints[0]?.look ?? 0,
      walk: 0, state: 'patrol', suspicion: 0, wpIdx: 0,
      waitTimer: 0.4 + Math.random() * 0.6,
      targetX: n.x, targetY: n.y, investigateTimer: 0, lostTimer: 0, stunTimer: 0,
      barkText: '', barkTimer: 0
    }));

    items = (m.items || []).map((it, i) => ({ uid: i, x: it.x, y: it.y, food: it.food, taken: false, progress: 0 }));
    capPickups = (m.capPickups || []).map((p, i) => ({ uid: i, ...p, taken: false }));
    cameras = (m.cameras || []).map((cm, i) => ({ uid: i, ...cm, angle: cm.baseAngle, phase: i * 1.4, susp: 0, beepCd: 0 }));
    breakers = (m.breakers || []).map((b, i) => ({ uid: i, ...b }));
    interactables = (m.interactables || []).map((ia, i) => ({ uid: i, ...ia, used: false, lineIdx: 0 }));
    storyBeats = (m.storyBeats || []).map((sb) => ({ ...sb, fired: false }));
    disguises = (m.disguises || []).map((d, i) => ({ uid: i, ...d, taken: false }));
    doors = (m.doors || []).map((d, i) => ({ uid: i, ...d, openAmt: 0, targetOpen: 0, closeTimer: 0 }));
    rooms = (m.rooms || []).map((r, i) => ({ uid: i, ...r, reveal: 0 }));
    raindrops = Array.from({ length: mobilePerf ? 52 : 110 }, () => ({ x: Math.random() * 1600, y: Math.random() * 1000, len: 14 + Math.random() * 14, sp: 520 + Math.random() * 240 }));
    buildFloorCache(m);
    puddles = [];
    activeErrand = null;
    encore = null;
    if (weatherMode === 'auto') { activeWeather = 'clear'; weatherTimer = 18 + Math.random() * 14; }
    else activeWeather = weatherMode;

    traffic = (m.traffic || []).map((tr) => ({
      ...tr,
      pos: tr.offset || 0
    }));
    walkers = (m.walkers || []).map((wk, i) => ({
      ...wk, idx: 1 % wk.pts.length, x: wk.x, y: wk.y, phase: i * 1.7, bark: '', barkTimer: 0
    }));
    critters = (m.critters || []).map((cr, i) => ({
      ...cr, vx: 0, vy: 0, timer: 1 + Math.random() * 2, homeX: cr.x, homeY: cr.y, phase: i * 1.3
    }));

    // Ambient floating pollen/leaves or fireflies
    const moteCount = m.timeOfDay === 'dusk' ? (mobilePerf ? 18 : 38) : (mobilePerf ? 10 : 22);
    motes = Array.from({ length: moteCount }, () => ({
      x: Math.random() * m.width,
      y: Math.random() * m.height,
      vx: (Math.random() - 0.5) * 18,
      vy: m.timeOfDay === 'dusk' ? (Math.random() - 0.5) * 14 : 6 + Math.random() * 10,
      phase: Math.random() * Math.PI * 2,
      size: m.timeOfDay === 'dusk' ? 2.4 : 3.2
    }));

    flyingCaps = []; ripples = []; particles = []; floaters = []; footprints = [];
    nearestItem = null; nearestPortal = null; nearestBreaker = null; nearestInteract = null;
    caughtInfo = null; wasQuotaReady = false; prevMood = '';
    blackoutTimer = 0; blackoutCooldown = 0;
    heat = 0; heatDecay = 0; heatSeenRecently = false;
    scouting = false; muddySteps = 0;

    run = isHub ? null : {
      snacks: 0, meals: 0, iou: 0, paid: 0, loot: [], elapsed: 0, alerts: 0,
      didBlackout: false, sideDone: false, cctvAlerts: 0, usedEncore: false
    };

    cam.zoom = getTargetZoom(false);
    cam.x = player.x;
    cam.y = player.y;
    cam.shake = 0;
  }

  function loadHub(hubId, nextMode) {
    const h = HUBS.find((x) => x.id === hubId) || HUBS[0];
    isHub = true;
    currentHubId = h.id;
    initMapEntities(h);
    if (nextMode) setMode(nextMode);
    if (hooks.onStageLoaded) hooks.onStageLoaded(map, true);
  }

  function loadStage(idx, nextMode) {
    isHub = false;
    currentStageIdx = clamp(idx, 0, STAGES.length - 1);
    const st = STAGES[currentStageIdx];
    currentHubId = st.hubId || 'lagos';
    initMapEntities(st);
    if (nextMode) setMode(nextMode);
    if (hooks.onStageLoaded) hooks.onStageLoaded(map, false);
  }

  function buildFloorCache(m) {
    const key = `${isHub ? 'h' : 's'}:${m.id}:${m.timeOfDay}`;
    if (floorCache && floorCacheId === key) return;
    try {
      const fc = document.createElement('canvas');
      fc.width = m.width;
      fc.height = m.height;
      const g = fc.getContext('2d', { alpha: false });
      g.fillStyle = '#140f0d';
      g.fillRect(0, 0, m.width, m.height);
      for (const z of m.zones) {
        if (z.kind === 'lagoon' || z.kind === 'east_hills') continue;
        ART.drawZone(g, z, 0, m.timeOfDay);
      }
      floorCache = fc;
      floorCacheId = key;
    } catch {
      floorCache = null;
    }
  }

  function setMode(m) {
    mode = m;
    needsStaticRedraw = true;
    if (m === 'playing') {
      updateMusic();
      syncHud();
    } else if (m === 'caught') {
      AUDIO.setMode('dance');
    } else if (m === 'cutscene' || m === 'phone') {
      AUDIO.setMode(map.region === 'east' ? 'east' : 'lagos');
    } else {
      AUDIO.setMode('idle');
    }
    if (m !== 'playing') AUDIO.setRainLevel(0);
    if (hooks.onModeChange) hooks.onModeChange(m, map, isHub);
  }

  function updateMusic() {
    if (mode !== 'playing') return;
    if (!isHub && (heat >= 2 || npcs.some((n) => n.state === 'alert'))) {
      AUDIO.setMode('chase');
    } else {
      AUDIO.setMode(map.region === 'east' ? 'east' : 'lagos');
    }
  }

  function addHeat(amount) {
    if (isHub) return;
    const prev = heat;
    heat = clamp(heat + amount, 0, 5);
    heatDecay = 7.0;
    heatSeenRecently = true;
    if (heat >= 4 && prev < 4) {
      showBanner('★★★★ VIRAL ALERT! CAMPUS LOCKDOWN!', 'chase', 2.8);
      for (const n of npcs) {
        if (n.state !== 'alert') {
          n.state = 'investigate';
          n.targetX = player.x;
          n.targetY = player.y;
          n.investigateTimer = 6.0;
          n.suspicion = 0.8;
        }
      }
    }
    updateMusic();
  }

  // ---- FX & SUBTITLES ----
  function spawnParticles(x, y, color, count, speed, life, size) {
    const cap = mobilePerf ? 75 : 160;
    const n = mobilePerf ? Math.max(1, Math.ceil(count * 0.65)) : count;
    for (let i = 0; i < n; i++) {
      if (particles.length >= cap) particles.shift();
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.8) * speed;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12,
        color, life: life * (0.6 + Math.random() * 0.5), maxLife: life,
        size: size * (0.7 + Math.random() * 0.6)
      });
    }
  }

  function spawnFloater(x, y, text, color, scale) {
    floaters.push({ x, y, text, color: color || '#ffe055', life: 1.4, maxLife: 1.4, scale: scale || 1 });
  }

  function showBanner(text, kind, dur) {
    bannerTimer = dur || 2.4;
    if (hooks.onBanner) hooks.onBanner(text, kind);
  }

  function showSubtitle(speaker, text, dur) {
    subtitleTimer = dur || 4.4;
    if (hooks.onSubtitle) hooks.onSubtitle(speaker, text);
  }

  function npcBark(n, type) {
    const arr = n.barks?.[type];
    if (!arr || !arr.length) return;
    n.barkText = arr[Math.floor(Math.random() * arr.length)];
    n.barkTimer = 2.6;
  }

  function addRipple(x, y, maxR, color) {
    ripples.push({ x, y, r: 10, maxR, color: color || '#f7c600', alpha: 1 });
  }

  // ---- ACTIONS ----
  function tossCap(targetX, targetY) {
    if (mode !== 'playing' || !player || player.caps <= 0) return;
    AUDIO.unlock();
    player.caps -= 1;
    const maxRange = 285 + perk('pockets') * 45;
    let tx = targetX, ty = targetY;
    if (tx === undefined || ty === undefined) {
      tx = player.x + Math.cos(player.angle) * (maxRange * 0.72);
      ty = player.y + Math.sin(player.angle) * (maxRange * 0.72);
    } else {
      const dx = tx - player.x, dy = ty - player.y;
      const d = Math.hypot(dx, dy);
      if (d > maxRange) { tx = player.x + (dx / d) * maxRange; ty = player.y + (dy / d) * maxRange; }
    }
    tx = clamp(tx, 38, map.width - 38);
    ty = clamp(ty, 160, map.height - 40);
    flyingCaps.push({ sx: player.x, sy: player.y - 10, tx, ty, t: 0, dur: 0.36 });
    player.angle = Math.atan2(ty - player.y, tx - player.x);
    AUDIO.sfx.toss();
  }

  function onCapLand(x, y) {
    AUDIO.sfx.clink();
    addRipple(x, y, 270, '#ffe055');
    spawnParticles(x, y, '#fff3b0', 7, 65, 0.35, 3);
    spawnFloater(x, y - 14, '*CLINK!*', '#ffe055', 0.9);
    const candidates = npcs
      .filter((n) => n.state !== 'alert' && Math.hypot(n.x - x, n.y - y) <= 290)
      .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
    candidates.slice(0, 2).forEach((n) => {
      n.state = 'investigate'; n.targetX = x; n.targetY = y;
      n.investigateTimer = 4.2; n.suspicion = Math.max(n.suspicion, 0.36);
      npcBark(n, 'suspicious');
    });
  }

  function emitNoise(x, y, radius) {
    addRipple(x, y, radius, 'rgba(255,255,255,0.55)');
    for (const n of npcs) {
      if (n.state === 'alert') continue;
      if (Math.hypot(n.x - x, n.y - y) <= radius) {
        n.state = 'investigate'; n.targetX = x; n.targetY = y;
        n.investigateTimer = 2.6; n.suspicion = Math.max(n.suspicion, 0.35);
      }
    }
  }

  function triggerBreaker(br) {
    if (blackoutTimer > 0 || blackoutCooldown > 0) {
      showBanner('Breaker recharging… wait a moment!', 'warn', 1.6);
      return;
    }
    blackoutTimer = 11.5;
    blackoutCooldown = 20;
    AUDIO.sfx.powerDown();
    cam.shake = 6;
    if (run) {
      run.didBlackout = true;
      checkSideGoal();
    }
    showBanner('⚡ DOWN NEPA! POWER & CCTV OUT (11s)', 'info', 2.8);
    spawnParticles(br.x, br.y, '#ffe055', 14, 120, 0.45, 3);
    for (const n of npcs) {
      if (n.state !== 'alert' && Math.random() < 0.7) {
        n.barkText = 'AH! NEPA take light again?!';
        n.barkTimer = 2.6;
      }
    }
  }

  function blowDisguise() {
    if (player && player.disguise && !player.disguiseBlown) {
      player.disguiseBlown = true;
      showBanner('👔 DISGUISE BLOWN! THEY KNOW YOU!', 'warn', 2.4);
    }
  }

  function triggerAlert(n, chain) {
    const wasAlert = n.state === 'alert';
    n.state = 'alert';
    n.suspicion = 1;
    n.targetX = player.x;
    n.targetY = player.y;
    n.lostTimer = 4.6;
    if (!wasAlert) {
      blowDisguise();
      if (run) run.alerts += 1;
      npcBark(n, 'alert');
      AUDIO.sfx.whistle();
      cam.shake = Math.max(cam.shake, 7);
      addHeat(n.isBlogger ? 2 : 1);
      showBanner(`${n.name.toUpperCase()} SPOTTED YOU! JAPA!`, 'chase', 2.4);
      if (!chain) {
        const yellR = n.isBlogger ? 580 : 380;
        addRipple(n.x, n.y, yellR, '#f25c3b');
        for (const other of npcs) {
          if (other === n || other.state === 'alert') continue;
          if (Math.hypot(other.x - n.x, other.y - n.y) <= yellR) {
            if (n.isBlogger || heat >= 4) triggerAlert(other, true);
            else {
              other.state = 'investigate'; other.targetX = player.x; other.targetY = player.y;
              other.investigateTimer = 4.5; other.suspicion = 0.65;
            }
          }
        }
      }
    }
  }

  function quotaMet() {
    return !isHub && run && run.snacks >= map.quota.snacks && run.meals >= map.quota.meals;
  }

  function checkSideGoal() {
    if (!run || !map.sideGoal || run.sideDone) return;
    const sg = map.sideGoal;
    const totalQuota = map.quota.snacks + map.quota.meals;
    if (sg.id === 'extra2' && run.loot.length >= totalQuota + 2) run.sideDone = true;
    else if (sg.id === 'blackout' && run.didBlackout) run.sideDone = true;
    else if (sg.foodId && run.loot.some((f) => f.id === sg.foodId)) run.sideDone = true;
    if (run.sideDone) {
      spawnFloater(player.x, player.y - 36, `BONUS GOAL +${sg.xp} CRED!`, '#36e292', 1.1);
    }
  }

  function collectFood(item, paidLegally) {
    const def = FOODS[item.food];
    item.taken = true;
    player.hunger = clamp(player.hunger + def.hunger, 0, 100);
    if (paidLegally) {
      addBank(-def.price, `Bought ${def.name}`, true);
      run.paid += def.price;
      save.paidCount = (save.paidCount || 0) + 1;
      save.rep = (save.rep || 0) + 6;
      save.xp = (save.xp || 0) + 12;
      writeSave();
      AUDIO.sfx.cash();
      player.invulnTimer = Math.max(player.invulnTimer, 2.2);
      spawnParticles(item.x, item.y, '#36e292', 14, 105, 0.5, 3.8);
      spawnFloater(item.x, item.y - 22, `💳 PAID ₦${def.price}! (RECEIPT)`, '#36e292', 1.08);
      // Nearest vendor appreciates paying customer!
      const near = npcs.slice().sort((a, b) => Math.hypot(a.x - item.x, a.y - item.y) - Math.hypot(b.x - item.x, b.y - item.y))[0];
      if (near && near.state !== 'alert') {
        near.barkText = 'Thank you, customer! God bless!';
        near.barkTimer = 2.4;
      }
    } else {
      run.iou += def.price;
      if (def.kind === 'meal') {
        AUDIO.sfx.mealDone();
        spawnParticles(item.x, item.y, '#36e292', 18, 115, 0.55, 4);
        spawnFloater(item.x, item.y - 22, `DEVOURED ${def.name.toUpperCase()}!`, '#36e292', 1.1);
      } else {
        AUDIO.sfx.grab();
        spawnParticles(item.x, item.y, '#ffe055', 11, 90, 0.42, 3.5);
        spawnFloater(item.x, item.y - 18, `+${def.name} (₦${def.price})`, '#ffe055', 0.98);
      }
    }
    run.loot.push({ ...def, paid: !!paidLegally });
    if (def.kind === 'meal') run.meals += 1;
    else run.snacks += 1;
    checkSideGoal();
    if (!wasQuotaReady && quotaMet()) {
      wasQuotaReady = true;
      AUDIO.sfx.quotaReady();
      showBanner(`BELLY QUOTA MET! RUN TO ${map.exit.label}!`, 'info', 3.4);
    }
  }

  function triggerCaught(catcher) {
    AUDIO.sfx.caught();
    save.caughtCount = (save.caughtCount || 0) + 1;
    writeSave();
    const lastItem = run.loot.length ? run.loot[run.loot.length - 1].name.toUpperCase() : 'GALA';
    const rawSign = DANCE_SIGNS[Math.floor(Math.random() * DANCE_SIGNS.length)];
    let signText = rawSign.replace('{ITEM}', lastItem).replace('{TOTAL}', run.iou.toLocaleString());
    if (run.loot.length === 0 && rawSign.includes('{ITEM}')) signText = 'I NEVER EVEN BITE AM O!';

    const crowdAngles = [
      -Math.PI * 0.92, -Math.PI * 0.72, -Math.PI * 0.52, -Math.PI * 0.30, -Math.PI * 0.08,
      Math.PI * 0.08, Math.PI * 0.24, Math.PI * 0.76, Math.PI * 0.92
    ];
    caughtInfo = {
      catcher: catcher.name,
      catcherId: catcher.id,
      signText,
      viewers: 1200 + Math.floor(Math.random() * 4800),
      crowd: crowdAngles.map((a, i) => ({
        angle: a, dist: 122 + (i % 2) * 18, variant: i % 4, phase: (i * 1.1) % (Math.PI * 2), hasPhone: i % 2 === 0
      }))
    };
    danceMove = 0; danceTimer = 0; floaters = [];
    if (run && !run.usedEncore) {
      encore = {
        active: true, hits: 0, needed: 4, misses: 0, maxMisses: 3,
        beats: [], spawnTimer: 0.45, feedback: 'HIT 4 BEATS TO SLIP AWAY!', feedbackTimer: 2.0,
        speed: 0.46, uid: 1
      };
    } else {
      encore = { active: false, failed: true, hits: 0, needed: 4, misses: 0, maxMisses: 3, beats: [] };
    }
    setMode('caught');
    if (hooks.onCaught) hooks.onCaught(caughtInfo, encore);
  }

  function handleEncoreInput(moveIdx) {
    setDanceMove(moveIdx < 0 ? danceMove + 1 : moveIdx);
    if (!encore || !encore.active) return;
    const keysMap = ['A', 'W', 'D', 'S'];
    const pressedKey = moveIdx === -1 ? 'ANY' : keysMap[moveIdx];
    const idx = encore.beats.findIndex((b) => !b.done && b.pos >= 0.05 && b.pos <= 0.31 && (pressedKey === 'ANY' || b.key === pressedKey));
    if (idx !== -1) {
      const b = encore.beats[idx];
      encore.beats.splice(idx, 1);
      encore.hits += 1;
      const perfect = Math.abs(b.pos - 0.18) < 0.055;
      encore.feedback = perfect ? 'PERFECT! ✨' : 'SMOOTH! 🔥';
      encore.feedbackTimer = 0.85;
      AUDIO.sfx.hit();
      spawnFloater(viewW / 2, viewH / 2 - 70, perfect ? 'PERFECT!!' : 'OOOH! 🔥', '#6bffb8', 1.25);
      if (encore.hits >= encore.needed) {
        encore.active = false;
        run.usedEncore = true;
        AUDIO.sfx.encore();
        heat = Math.min(heat, 1);
        player.invulnTimer = 3.2;
        player.stamina = 100;
        for (const n of npcs) {
          n.state = 'investigate'; n.suspicion = 0.35; n.stunTimer = 2.8;
          n.barkText = 'Wait—he can actually dance?!'; n.barkTimer = 2.6;
          const dx = n.x - player.x, dy = n.y - player.y, d = Math.hypot(dx, dy) || 1;
          if (d < 115) { n.x += (dx / d) * (120 - d); n.y += (dy / d) * (120 - d); resolveCircleColliders(n, NPC_R); }
        }
        floaters = [];
        setMode('playing');
        showBanner('🔥 ENCORE SLIP-AWAY! CROWD DISTRACTED — RUN!', 'info', 3.4);
      }
    } else {
      encore.misses += 1;
      encore.feedback = 'OFF-BEAT! 😅';
      encore.feedbackTimer = 0.75;
      AUDIO.sfx.miss();
      if (encore.misses >= encore.maxMisses) {
        encore.active = false; encore.failed = true;
        if (hooks.onEncoreEnd) hooks.onEncoreEnd(false);
      }
    }
    if (hooks.onEncoreUpdate && encore) hooks.onEncoreUpdate(encore);
  }

  function updateEncore(dt) {
    if (!encore || !encore.active) return;
    if (encore.feedbackTimer > 0) encore.feedbackTimer -= dt;
    encore.spawnTimer -= dt;
    if (encore.spawnTimer <= 0) {
      encore.spawnTimer = 0.92;
      const pool = ['A', 'W', 'D', 'S'];
      encore.beats.push({ id: encore.uid++, key: pool[Math.floor(Math.random() * pool.length)], pos: 1.0, done: false });
    }
    for (let i = encore.beats.length - 1; i >= 0; i--) {
      const b = encore.beats[i];
      b.pos -= encore.speed * dt;
      if (b.pos < 0.02) {
        encore.beats.splice(i, 1);
        encore.misses += 1;
        encore.feedback = 'MISSED BEAT! 😅';
        encore.feedbackTimer = 0.75;
        AUDIO.sfx.miss();
        if (encore.misses >= encore.maxMisses) {
          encore.active = false; encore.failed = true;
          if (hooks.onEncoreEnd) hooks.onEncoreEnd(false);
        }
      }
    }
    if (hooks.onEncoreUpdate) hooks.onEncoreUpdate(encore);
  }

  function triggerClear() {
    AUDIO.sfx.win();
    const ghost = run.alerts === 0;
    if (map.sideGoal?.id === 'ghost' && ghost) run.sideDone = true;
    const totalBonus = run.loot.length > (map.quota.snacks + map.quota.meals);
    const fast = run.elapsed <= map.parTime;
    const stars = 1 + (ghost ? 1 : 0) + (totalBonus || fast ? 1 : 0);

    const earnedXp = (map.baseXp || 150) + (ghost ? 60 : 0) + (totalBonus ? 40 : 0) + (run.sideDone && map.sideGoal ? map.sideGoal.xp : 0);
    save.stars[map.id] = Math.max(save.stars[map.id] || 0, stars);
    save.cleared[map.id] = true;
    if (!save.bestTime[map.id] || run.elapsed < save.bestTime[map.id]) save.bestTime[map.id] = run.elapsed;
    save.totalIou = (save.totalIou || 0) + run.iou;
    save.xp = (save.xp || 0) + earnedXp;
    for (const f of run.loot) if (!f.paid) save.lootHistory[f.id] = (save.lootHistory[f.id] || 0) + 1;
    writeSave();

    const perfectRanks = [
      'Ghost of UNILAG',
      'Great Ife Phantom',
      'UI Awba Legend',
      'Certified Okpa Ninja',
      'Hebron Eagle Shadow',
      'Babrite VIP Phantom'
    ];
    const rank = stars === 3
      ? (perfectRanks[map.id] || 'Campus Legend')
      : stars === 2 ? 'Smooth Campus Operator' : 'Narrow-Escape Scholar';

    const result = {
      stage: map, run: { ...run }, stars, ghost, totalBonus, fast, rank, earnedXp,
      isFinal: map.id === STAGES.length - 1
    };
    setMode('clear');
    if (hooks.onClear) hooks.onClear(result);
  }

  // ---- UPDATES ----
  function updatePlayer(dt) {
    let ix = touch.dx, iy = touch.dy;
    if (keys.KeyW || keys.ArrowUp) iy -= 1;
    if (keys.KeyS || keys.ArrowDown) iy += 1;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;
    const mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; }

    scouting = !!(mouse.rightDown || keys.KeyV || touch.scout);
    const wantUse = !!(keys.KeyE || touch.grab);
    const justPressedUse = wantUse && !prevUse;
    const wantBook = !!(keys.KeyQ || touch.book) && !isHub;
    const wantSneak = !!(keys.Space || keys.KeyC || touch.sneak);
    const wantSprint = !!(keys.ShiftLeft || keys.ShiftRight || touch.sprint) && mag > 0.1 && (isHub || player.stamina > 2) && !wantBook;

    if (wantBook && !prevRead) AUDIO.sfx.book();
    prevRead = wantBook;

    player.reading = wantBook;
    player.crouch = wantSneak && !wantSprint;
    player.sprint = wantSprint;

    // Nearest objects
    nearestItem = null;
    if (!isHub) {
      let bestD = 60;
      for (const it of items) {
        if (it.taken) continue;
        const d = Math.hypot(player.x - it.x, player.y - it.y);
        if (d < bestD) { bestD = d; nearestItem = it; }
      }
    }
    nearestPortal = null;
    if (isHub && map.portals) {
      for (const po of map.portals) {
        if (circleIntersectsRect(player.x, player.y, PLAYER_R + 10, po)) { nearestPortal = po; break; }
      }
    }
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.reading && !isHub) addStudyXp(dt * 12); // Reading textbook in-game slowly builds INT!
    nearestBreaker = null;
    for (const br of breakers) {
      if (Math.hypot(player.x - br.x, player.y - br.y) <= 46) { nearestBreaker = br; break; }
    }
    nearestDisguise = null;
    for (const dg of disguises) {
      if (!dg.taken && Math.hypot(player.x - dg.x, player.y - dg.y) <= 48) { nearestDisguise = dg; break; }
    }
    nearestDoor = null;
    for (const dr of doors) {
      const cx = dr.x + dr.w / 2, cy = dr.y + dr.h / 2;
      const rad = Math.max(dr.w, dr.h) * 0.55 + 26;
      if (Math.hypot(player.x - cx, player.y - cy) <= rad && dr.openAmt < 0.7) { nearestDoor = dr; break; }
    }
    nearestInteract = null;
    for (const ia of interactables) {
      if (Math.hypot(player.x - ia.x, player.y - ia.y) <= 48) { nearestInteract = ia; break; }
    }

    // B (or mobile BUY button) = Buy food legally with your real Naira bank balance!
    const wantBuy = !!(keys.KeyB || touch.buy);
    touch.buy = false;
    const justPressedBuy = wantBuy && !prevBuy;
    prevBuy = wantBuy;

    // Use / E actions (priority: Buy -> Portal -> Breaker -> Disguise -> Door -> Interactable -> Food)
    player.eating = false;
    if (justPressedBuy && nearestItem && !isHub) {
      const def = FOODS[nearestItem.food];
      if ((save.bank || 0) >= def.price) {
        collectFood(nearestItem, true);
      } else {
        AUDIO.sfx.miss();
        showBanner(`Need ₦${def.price.toLocaleString()}! Work a gig in Phone (TAB) or press E to sneak.`, 'warn', 2.4);
      }
    } else if (justPressedUse && nearestPortal) {
      prevUse = wantUse;
      AUDIO.sfx.grab();
      if (nearestPortal.type === 'stage' && hooks.onLaunchStage) hooks.onLaunchStage(nearestPortal.stageIdx);
      else if (nearestPortal.type === 'hub' && hooks.onTravelHub) hooks.onTravelHub(nearestPortal.hubId);
      return;
    } else if (justPressedUse && nearestBreaker) {
      triggerBreaker(nearestBreaker);
    } else if (justPressedUse && nearestDisguise) {
      const dg = nearestDisguise;
      dg.taken = true;
      player.disguise = dg.kind; player.disguiseLabel = dg.label; player.disguiseBlown = false;
      AUDIO.sfx.disguise();
      spawnParticles(dg.x, dg.y, '#5ef0ff', 14, 95, 0.45, 3.5);
      showBanner(`👔 EQUIPPED ${dg.label.toUpperCase()}! NORMAL STAFF FOOLED`, 'info', 2.8);
    } else if (justPressedUse && nearestDoor) {
      nearestDoor.targetOpen = 1; nearestDoor.closeTimer = 6.5; AUDIO.sfx.door();
    } else if (justPressedUse && nearestInteract) {
      const ia = nearestInteract;
      if (ia.kind === 'atm') {
        prevModeBeforeModal = mode;
        if (hooks.onOpenAtm) hooks.onOpenAtm();
        setMode('atm');
      } else if (ia.kind === 'study') {
        prevModeBeforeModal = mode;
        if (hooks.onOpenQuiz) hooks.onOpenQuiz();
        setMode('quiz');
      } else if (ia.kind === 'rest') {
        restEnergy();
      } else if (ia.kind === 'errand') {
        const list = ERRANDS[currentHubId] || ERRANDS.lagos;
        const chosen = list[errandIdx % list.length];
        errandIdx += 1;
        activeErrand = { ...chosen, timeLeft: chosen.time };
        const previewNaira = 750 + Math.round(chosen.xp * 4);
        AUDIO.sfx.phone();
        showBanner(`📦 ERRAND: ${chosen.title.toUpperCase()} (+₦${previewNaira} & +${chosen.xp} CRED)`, 'info', 2.6);
        showSubtitle('SIDE HUSTLE', chosen.desc, 4.4);
      } else if (ia.kind === 'water') {
        if (!ia.used) {
          ia.used = true;
          player.hunger = clamp(player.hunger + 14, 0, 100);
          AUDIO.sfx.grab();
          spawnFloater(ia.x, ia.y - 16, '+PURE WATER (FREE!)', '#5ef0ff', 0.95);
        } else {
          showSubtitle('Chidi', 'Cooler is empty for now!', 2.2);
        }
      } else if (ia.kind === 'npc_chat') {
        const line = ia.lines[ia.lineIdx % ia.lines.length];
        ia.lineIdx += 1;
        AUDIO.sfx.phone();
        showSubtitle(ia.name, line.replace(/^[^:]+:\s*/, ''), 4.6);
      } else {
        AUDIO.sfx.book();
        showSubtitle(ia.kind === 'atm' ? 'CAMPUS ATM' : 'NOTICE', ia.msg, 4.4);
      }
    } else if (nearestItem && wantUse && !wantBook) {
      const def = FOODS[nearestItem.food];
      if (def.kind === 'snack') {
        if (justPressedUse || wantUse) collectFood(nearestItem);
      } else {
        player.eating = true;
        ix *= 0.18; iy *= 0.18;
        const eatMult = 1 + perk('chewer') * 0.22;
        nearestItem.progress += dt * eatMult;
        munchAccum += dt;
        if (munchAccum >= 0.26) {
          munchAccum = 0;
          AUDIO.sfx.munch();
          spawnParticles(player.x + Math.cos(player.angle) * 8, player.y - 10, '#f7c600', 3, 45, 0.3, 2.5);
        }
        if (nearestItem.progress >= def.eatTime) {
          collectFood(nearestItem);
          player.eating = false;
        }
      }
    } else {
      munchAccum = 0.2;
    }
    prevUse = wantUse;

    // Movement with perks
    let speed = isHub ? 225 : 196;
    if (player.reading) speed = 82 + perk('scholar') * 16;
    else if (player.sprint) speed = isHub ? 320 : 298;
    else if (player.crouch) speed = 116 * (1 + perk('slippers') * 0.16);
    if (scouting) speed *= 0.45;

    if (!isHub) {
      const regenMult = 1 + perk('stomach') * 0.22;
      if (player.sprint) player.stamina = Math.max(0, player.stamina - 24 * dt);
      else player.stamina = Math.min(100, player.stamina + (mag > 0.1 ? 22 : 32) * regenMult * dt);
    } else {
      player.stamina = 100;
    }

    player.vx = ix * speed;
    player.vy = iy * speed;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    resolveCircleColliders(player, PLAYER_R);

    if (mag > 0.08 && !player.eating) {
      player.angle = lerpAngle(player.angle, Math.atan2(iy, ix), Math.min(1, dt * 16));
      player.walk += dt * (player.sprint ? 16 : player.crouch ? 7 : 11);
      stepAccum += dt;
      const stepRate = player.sprint ? 0.24 : player.crouch ? 0.55 : 0.36;
      if (stepAccum >= stepRate) {
        stepAccum = 0;
        if (!player.crouch) AUDIO.sfx.step(player.sprint);
        if (player.sprint) {
          spawnParticles(player.x, player.y + 8, map.region === 'east' ? '#d9845b' : '#e0d6c5', 2, 32, 0.35, 3);
          if (!isHub) {
            const rainMask = activeWeather === 'rain' ? (1 - 0.45 * weatherIntensity) : 1;
            const noiseR = Math.max(42, 130 * (1 - perk('slippers') * 0.2) * rainMask);
            emitNoise(player.x, player.y, noiseR);
          }
        }
      }
      // Subtle Eastern red-laterite dusty footprints!
      if (map.region === 'east') {
        if (isOnLaterite(player.x, player.y)) muddySteps = 7;
        printAccum += dt;
        if (printAccum >= 0.18 && muddySteps > 0) {
          printAccum = 0;
          if (!isOnLaterite(player.x, player.y)) muddySteps -= 1;
          footprints.push({ x: player.x + (Math.random() - 0.5) * 6, y: player.y + 9, alpha: 0.42 });
          if (footprints.length > (mobilePerf ? 24 : 48)) footprints.shift();
        }
      }
    } else {
      stepAccum = 0;
    }

    // Cover check (booths hide automatically even without crouching!)
    player.inCover = false;
    let inBooth = false;
    for (const cov of map.covers) {
      if (Math.hypot(player.x - cov.x, player.y - cov.y) <= cov.r - 2) {
        player.inCover = true;
        if (cov.kind === 'booth') inBooth = true;
        break;
      }
    }
    player.hidden = (inBooth || (player.inCover && player.crouch)) && !player.eating;

    // Bottle-cap pickups
    for (const cp of capPickups) {
      if (cp.taken) continue;
      if (Math.hypot(player.x - cp.x, player.y - cp.y) <= 32) {
        cp.taken = true;
        player.caps += cp.amount;
        AUDIO.sfx.capPickup();
        spawnFloater(cp.x, cp.y - 12, `+${cp.amount} CAPS`, '#ffe055', 0.9);
      }
    }

    // Story walk-and-talk subtitle triggers
    for (const sb of storyBeats) {
      if (!sb.fired && Math.hypot(player.x - sb.x, player.y - sb.y) <= sb.r) {
        sb.fired = true;
        showSubtitle(sb.speaker, sb.text, 4.8);
      }
    }

    // Active Hub Side-Hustle Errand completion (pays REAL Naira + Street Cred!)
    if (isHub && activeErrand) {
      activeErrand.timeLeft -= dt;
      if (Math.hypot(player.x - activeErrand.x, player.y - activeErrand.y) <= 44) {
        const earned = activeErrand.xp;
        const naira = 750 + Math.round(earned * 4);
        const title = activeErrand.title;
        activeErrand = null;
        save.xp = (save.xp || 0) + earned;
        save.rep = (save.rep || 0) + 10;
        save.hustle = Math.min(20, (save.hustle || 1) + 1);
        addBank(naira, title, true);
        AUDIO.sfx.cash();
        spawnParticles(player.x, player.y, '#ffe055', 16, 110, 0.5, 4);
        spawnFloater(player.x, player.y - 24, `+₦${naira} & +${earned} CRED!`, '#36e292', 1.15);
        showBanner(`✅ ${title.toUpperCase()} — PAID +₦${naira} TO BANK!`, 'info', 2.8);
      } else if (activeErrand.timeLeft <= 0) {
        showBanner('Errand timer expired — grab another anytime!', 'warn', 2.2);
        activeErrand = null;
      }
    }

    if (!isHub) {
      const drain = map.hungerDrain * Math.max(0.45, 1 - perk('stomach') * 0.15);
      player.hunger = Math.max(0, player.hunger - drain * dt);
      if (player.hunger <= 0) { setMode('faint'); return; }
      if (quotaMet() && circleIntersectsRect(player.x, player.y, PLAYER_R + 4, map.exit)) {
        triggerClear();
      }
    }
  }

  function updateCameras(dt, active) {
    for (const cm of cameras) {
      if (blackoutTimer > 0) { cm.susp = Math.max(0, cm.susp - dt * 1.5); continue; }
      cm.angle = cm.baseAngle + Math.sin(time * cm.speed + cm.phase) * cm.sweep;
      if (cm.beepCd > 0) cm.beepCd -= dt;
      if (!active || !player || player.hidden) { cm.susp = Math.max(0, cm.susp - dt * 1.2); continue; }
      const d = Math.hypot(player.x - cm.x, player.y - cm.y);
      if (d <= cm.range) {
        const diff = Math.abs(angleDiff(cm.angle, Math.atan2(player.y - cm.y, player.x - cm.x)));
        if (diff <= cm.fov * 0.5 && hasLineOfSight(cm.x, cm.y, player.x, player.y)) {
          const mult = player.reading ? 0.35 : player.crouch ? 0.72 : 1.0;
          cm.susp = clamp(cm.susp + dt * 1.35 * mult, 0, 1);
          if (cm.beepCd <= 0) { cm.beepCd = 0.28; AUDIO.sfx.cctvBeep(); }
          if (cm.susp >= 1) {
            cm.susp = 0.2;
            if (run) run.cctvAlerts += 1;
            blowDisguise();
            addHeat(1);
            addRipple(cm.x, cm.y, 440, '#ff3b2f');
            showBanner('📹 CCTV SPOTTED YOU! +1★ HEAT', 'chase', 2.2);
            const nearest = npcs.slice().sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0];
            if (nearest && nearest.state !== 'alert') {
              nearest.state = 'investigate';
              nearest.targetX = player.x; nearest.targetY = player.y;
              nearest.investigateTimer = 5.0; nearest.suspicion = 0.75;
            }
          }
          continue;
        }
      }
      cm.susp = Math.max(0, cm.susp - dt * 0.9);
    }
  }

  function moveNpcToward(n, tx, ty, speed, dt) {
    const dx = tx - n.x, dy = ty - n.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) return true;
    const desired = Math.atan2(dy, dx);
    const probes = [0, 0.45, -0.45, 0.95, -0.95, 1.45, -1.45];
    let chosen = desired;
    for (const off of probes) {
      const a = desired + off;
      if (!isPointBlocked(n.x + Math.cos(a) * 26, n.y + Math.sin(a) * 26, NPC_R)) {
        chosen = a; break;
      }
    }
    n.x += Math.cos(chosen) * speed * dt;
    n.y += Math.sin(chosen) * speed * dt;
    resolveCircleColliders(n, NPC_R);
    n.angle = lerpAngle(n.angle, chosen, Math.min(1, dt * 8));
    n.walk += dt * (speed > 120 ? 14 : 9);
    return dist <= 12;
  }

  function updateNpcs(dt, canSeePlayer) {
    let anySees = false;
    const weatherSight = activeWeather === 'rain' ? (1 - 0.12 * weatherIntensity) : activeWeather === 'harmattan' ? (1 - 0.10 * weatherIntensity) : 1;
    const rangeMult = (blackoutTimer > 0 ? 0.58 : 1.0) * weatherSight;
    const heatBoost = 1 + Math.max(0, heat - 1) * 0.045;
    const bookMult = Math.max(0.08, 0.25 - perk('scholar') * 0.06);

    for (const n of npcs) {
      if (n.barkTimer > 0) n.barkTimer -= dt;
      if (n.stunTimer > 0) { n.stunTimer -= dt; continue; }
      const effRange = n.visionRange * rangeMult;
      let sees = false, visFactor = 0;

      if (canSeePlayer && player && player.invulnTimer <= 0) {
        const dx = player.x - n.x, dy = player.y - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= effRange) {
          const diff = Math.abs(angleDiff(n.angle, Math.atan2(dy, dx)));
          if ((diff <= n.visionAngle * 0.5 || dist < 34) && hasLineOfSight(n.x, n.y, player.x, player.y)) {
            let sm = player.sprint ? 1.28 : player.crouch ? 0.65 : 1.0;
            if (player.hidden) sm = dist < 40 ? 0.7 : 0;
            else if (player.inCover) sm *= 0.5;
            if (player.reading && n.state !== 'alert') sm *= bookMult;
            if (player.eating) sm *= 1.12;
            if (player.disguise && !player.disguiseBlown && n.state !== 'alert') {
              if (ENFORCERS.has(n.id)) sm *= 0.7;
              else if (!player.eating && dist > 38) sm = 0;
            }
            if (sm > 0) {
              sees = true; anySees = true;
              visFactor = clamp(1.35 - dist / effRange, 0.35, 1.35) * sm * n.suspicionRate;
            }
          }
        }
      }

      if (sees) {
        const prev = n.suspicion;
        n.suspicion = clamp(n.suspicion + (n.state === 'alert' ? 2.5 : 0.9) * visFactor * dt, 0, 1);
        n.targetX = player.x; n.targetY = player.y;
        if (n.state === 'alert') n.lostTimer = 4.5;
        else if (n.suspicion >= 1) triggerAlert(n, false);
        else if (n.suspicion >= 0.36 && prev < 0.36) {
          n.state = 'suspicious'; AUDIO.sfx.suspicious(); npcBark(n, 'suspicious');
          if (heat === 0) addHeat(1);
        }
      } else {
        if (n.state === 'alert') {
          n.lostTimer -= dt;
          if (n.lostTimer <= 0) {
            n.state = 'investigate'; n.investigateTimer = 2.6; n.suspicion = 0.55;
            updateMusic();
          }
        } else {
          n.suspicion = Math.max(0, n.suspicion - 0.28 * dt);
        }
      }

      if (n.state === 'alert') {
        moveNpcToward(n, n.targetX, n.targetY, n.chaseSpeed * heatBoost, dt);
        if (canSeePlayer && Math.hypot(player.x - n.x, player.y - n.y) <= PLAYER_R + NPC_R + 2) {
          triggerCaught(n); return;
        }
      } else if (n.state === 'suspicious') {
        n.angle = lerpAngle(n.angle, Math.atan2(n.targetY - n.y, n.targetX - n.x), Math.min(1, dt * 6));
        moveNpcToward(n, n.targetX, n.targetY, n.speed * 0.65, dt);
        if (!sees && n.suspicion < 0.22) n.state = 'patrol';
      } else if (n.state === 'investigate') {
        const arrived = moveNpcToward(n, n.targetX, n.targetY, n.speed * 1.05, dt);
        if (arrived) {
          n.investigateTimer -= dt;
          n.angle += Math.sin(time * 3.5 + n.wpIdx) * 1.4 * dt;
          if (n.investigateTimer <= 0) n.state = 'patrol';
        } else {
          n.investigateTimer -= dt * 0.4;
          if (n.investigateTimer <= 0) n.state = 'patrol';
        }
      } else {
        const wp = n.waypoints[n.wpIdx];
        if (wp) {
          if (moveNpcToward(n, wp.x, wp.y, n.speed, dt)) {
            if (wp.look !== undefined) n.angle = lerpAngle(n.angle, wp.look, Math.min(1, dt * 3.5));
            n.waitTimer -= dt;
            if (n.waitTimer <= 0) {
              n.wpIdx = (n.wpIdx + 1) % n.waypoints.length;
              n.waitTimer = wp.wait ?? 1.2;
            }
          }
        }
      }
    }

    // GTA Heat cooldown when unseen
    if (canSeePlayer && heat > 0) {
      if (anySees) { heatSeenRecently = true; heatDecay = 7.0; }
      else {
        heatSeenRecently = false;
        heatDecay -= dt * (player.hidden ? 1.85 : 1.0);
        if (heatDecay <= 0) {
          heat = Math.max(0, heat - 1);
          heatDecay = 6.5;
          if (heat === 0) showBanner('Heat cleared! Back in the shadows.', 'info', 2.0);
          updateMusic();
        }
      }
    }
  }

  function updateLivingWorld(dt) {
    // Live moving traffic (Danfos, Keke Napeps, cars)
    for (const tr of traffic) {
      const span = tr.kind === 'danfo_v' ? map.height + 280 : map.width + 280;
      tr.pos += tr.speed * tr.dir * dt;
      if (tr.dir > 0 && tr.pos > span) tr.pos = -220;
      if (tr.dir < 0 && tr.pos < -220) tr.pos = span;
    }
    // Strolling ambient students + occasional banter
    banterAccum -= dt;
    for (const wk of walkers) {
      if (wk.barkTimer > 0) wk.barkTimer -= dt;
      const target = wk.pts[wk.idx];
      const dx = target.x - wk.x, dy = target.y - wk.y;
      const d = Math.hypot(dx, dy);
      if (d < 8) wk.idx = (wk.idx + 1) % wk.pts.length;
      else {
        wk.x += (dx / d) * wk.speed * dt;
        wk.y += (dy / d) * wk.speed * dt;
      }
    }
    if (banterAccum <= 0 && walkers.length > 0) {
      banterAccum = 4.2 + Math.random() * 3.5;
      const wk = walkers[Math.floor(Math.random() * walkers.length)];
      const pool = map.region === 'east' ? AMBIENT_BANTER_EAST : AMBIENT_BANTER_LAGOS;
      wk.bark = pool[Math.floor(Math.random() * pool.length)];
      wk.barkTimer = 3.2;
    }
    // Eastern campus goats & chickens
    for (const cr of critters) {
      cr.timer -= dt;
      if (cr.timer <= 0) {
        cr.timer = 1.4 + Math.random() * 2.4;
        if (Math.random() < 0.4) { cr.vx = 0; cr.vy = 0; }
        else {
          const a = Math.random() * Math.PI * 2;
          const sp = cr.kind === 'chicken' ? 30 : 20;
          cr.vx = Math.cos(a) * sp; cr.vy = Math.sin(a) * sp;
          if (Math.hypot(cr.x - cr.homeX, cr.y - cr.homeY) > 120) {
            const ba = Math.atan2(cr.homeY - cr.y, cr.homeX - cr.x);
            cr.vx = Math.cos(ba) * sp; cr.vy = Math.sin(ba) * sp;
          }
        }
      }
      const nx = cr.x + cr.vx * dt, ny = cr.y + cr.vy * dt;
      if (!isPointBlocked(nx, ny, 10)) { cr.x = nx; cr.y = ny; } else { cr.vx *= -1; cr.vy *= -1; }
    }
    // Ambient pollen / fireflies
    for (const mt of motes) {
      mt.x += (mt.vx + Math.sin(time + mt.phase) * 8) * dt;
      mt.y += mt.vy * dt;
      if (mt.x < 0) mt.x = map.width; if (mt.x > map.width) mt.x = 0;
      if (mt.y < 0) mt.y = map.height; if (mt.y > map.height) mt.y = 0;
    }
    // Fade footprints
    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].alpha -= dt * 0.08;
      if (footprints[i].alpha <= 0) footprints.splice(i, 1);
    }
  }

  function updateDoorsAndFog(dt) {
    for (const dr of doors) {
      const cx = dr.x + dr.w / 2, cy = dr.y + dr.h / 2;
      const rad = Math.max(dr.w, dr.h) * 0.5 + 32;
      let someoneNear = player && Math.hypot(player.x - cx, player.y - cy) <= (dr.style === 'glass' ? rad + 18 : rad - 10);
      if (!someoneNear) for (const n of npcs) if (Math.hypot(n.x - cx, n.y - cy) <= rad + 16) { someoneNear = true; break; }
      if (someoneNear) {
        if (dr.targetOpen === 0 && dr.openAmt < 0.1) AUDIO.sfx.door();
        dr.targetOpen = 1; dr.closeTimer = 4.5;
      } else if (dr.closeTimer > 0) {
        dr.closeTimer -= dt; if (dr.closeTimer <= 0) dr.targetOpen = 0;
      }
      dr.openAmt += (dr.targetOpen - dr.openAmt) * Math.min(1, dt * 8);
    }
    for (const rm of rooms) {
      let see = false;
      if (player && player.x >= rm.x - 22 && player.x <= rm.x + rm.w + 22 && player.y >= rm.y - 22 && player.y <= rm.y + rm.h + 22) see = true;
      if (!see && scouting && ((cam.x >= rm.x && cam.x <= rm.x + rm.w && cam.y >= rm.y && cam.y <= rm.y + rm.h) || (mouse.worldX >= rm.x && mouse.worldX <= rm.x + rm.w && mouse.worldY >= rm.y && mouse.worldY <= rm.y + rm.h))) see = true;
      if (!see) for (const dr of doors) if (dr.openAmt > 0.35 && dr.x + dr.w >= rm.x - 24 && dr.x <= rm.x + rm.w + 24 && dr.y + dr.h >= rm.y - 24 && dr.y <= rm.y + rm.h + 24) { see = true; break; }
      rm.reveal = see ? Math.min(1, rm.reveal + dt * 4.5) : Math.max(0, rm.reveal - dt * 0.85);
    }
  }

  function updateWeather(dt) {
    if (isHub && mode === 'playing') {
      hubDayTime = (hubDayTime + dt) % 120;
      save.energy = Math.min(getMaxEnergy(), (save.energy ?? 100) + dt * 0.8);
    }
    if (weatherMode === 'auto') {
      weatherTimer -= dt;
      if (weatherTimer <= 0) {
        if (activeWeather === 'clear') {
          activeWeather = map.region === 'east' ? 'harmattan' : 'rain';
          weatherTimer = 24 + Math.random() * 14;
          if (mode === 'playing') showBanner(activeWeather === 'rain' ? '🌧️ LAGOS RAINSTORM! SPRINT NOISE -45%' : '🌬️ HARMATTAN HAZE! REDUCED VISIBILITY', 'info', 2.6);
        } else { activeWeather = 'clear'; weatherTimer = 26 + Math.random() * 16; }
      }
    } else activeWeather = weatherMode;
    weatherIntensity += ((activeWeather === 'clear' ? 0 : 1) - weatherIntensity) * Math.min(1, dt * 0.9);
    AUDIO.setRainLevel(activeWeather === 'rain' && mode === 'playing' ? weatherIntensity : 0);
    if (weatherIntensity > 0.05) {
      if (activeWeather === 'rain') {
        for (const rd of raindrops) {
          rd.x -= rd.sp * 0.24 * dt; rd.y += rd.sp * dt;
          if (rd.y > viewH + 20) { rd.y = -20; rd.x = Math.random() * (viewW + 260); }
          if (rd.x < -40) rd.x = viewW + 40;
        }
        if (Math.random() < dt * 10 * weatherIntensity) {
          puddles.push({ x: Math.random() * map.width, y: Math.random() * map.height, r: 2, maxR: 12 + Math.random() * 10, alpha: 0.55 });
          if (puddles.length > 36) puddles.shift();
        }
      } else if (activeWeather === 'harmattan') {
        for (const rd of raindrops) {
          rd.x -= rd.sp * 0.42 * dt; rd.y += rd.sp * 0.08 * dt;
          if (rd.x < -60) { rd.x = viewW + 60; rd.y = Math.random() * viewH; }
          if (rd.y > viewH + 20) rd.y = -20;
        }
      }
    }
    for (let i = puddles.length - 1; i >= 0; i--) {
      const pu = puddles[i]; pu.r += dt * 18; pu.alpha = Math.max(0, 0.55 * (1 - pu.r / pu.maxR));
      if (pu.r >= pu.maxR) puddles.splice(i, 1);
    }
  }

  function updateWorldFx(dt) {
    if (blackoutTimer > 0) {
      blackoutTimer -= dt;
      if (blackoutTimer <= 0) {
        blackoutTimer = 0;
        AUDIO.sfx.powerUp();
        showBanner('💡 UP NEPA! LIGHTS & CCTV RESTORED!', 'warn', 2.4);
      }
    }
    if (blackoutCooldown > 0) blackoutCooldown = Math.max(0, blackoutCooldown - dt);

    for (let i = flyingCaps.length - 1; i >= 0; i--) {
      const fc = flyingCaps[i]; fc.t += dt;
      if (fc.t >= fc.dur) { onCapLand(fc.tx, fc.ty); flyingCaps.splice(i, 1); }
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += (rp.maxR - rp.r) * Math.min(1, dt * 6.5) + 80 * dt;
      rp.alpha = Math.max(0, 1 - rp.r / rp.maxR);
      if (rp.r >= rp.maxR) ripples.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 0.94; p.vy *= 0.94;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i]; f.life -= dt; f.y -= 28 * dt;
      if (f.life <= 0) floaters.splice(i, 1);
    }
    smokeAccum += dt;
    if (smokeAccum >= 0.24) {
      smokeAccum = 0;
      for (const p of map.props) {
        if (p.kind === 'steam' || p.kind === 'grill_smoke' || p.kind === 'gen_smoke') {
          if (p.kind === 'gen_smoke' && blackoutTimer > 0) continue;
          particles.push({
            x: p.x + (Math.random() - 0.5) * 14, y: p.y - 6,
            vx: (Math.random() - 0.3) * 12, vy: -(18 + Math.random() * 14),
            color: p.kind === 'gen_smoke' ? 'rgba(180,180,190,0.45)' : 'rgba(255,250,240,0.42)',
            life: 0.95, maxLife: 0.95, size: p.kind === 'grill_smoke' ? 7 : 5
          });
        }
      }
    }
  }

  function getTargetZoom(isScout) {
    const cover = map ? Math.max(viewW / map.width, viewH / map.height) : 1;
    let base;
    if (viewW < viewH && viewW <= 680) {
      // Portrait phone: show generous horizontal slice around Chidi
      base = clamp(viewW / 540, 0.68, 1.0);
    } else if (viewH <= 500) {
      // Landscape phone: crisp wide handheld view
      base = clamp(viewH / 520, 0.66, 0.92);
    } else {
      base = clamp(Math.min(viewW / 1080, viewH / 680), 0.66, 1.3);
    }
    const ideal = isScout ? base * 0.78 : base;
    return Math.max(ideal, cover);
  }

  function updateCamera(dt) {
    const targetZoom = getTargetZoom(mode === 'playing' && scouting);
    cam.zoom += (targetZoom - cam.zoom) * Math.min(1, dt * 7);

    let tx = player ? player.x : map.width / 2;
    let ty = player ? player.y : map.height / 2;
    if (mode === 'title') {
      attractTimer += dt;
      if (attractTimer > 8.5) {
        attractTimer = 0;
        attractPtr = (attractPtr + 1) % attractList.length;
        const next = attractList[attractPtr];
        if (next.type === 'hub') loadHub(next.id);
        else loadStage(next.idx);
      }
      tx = map.width * 0.5 + Math.sin(time * 0.22) * 320;
      ty = map.height * 0.46 + Math.cos(time * 0.17) * 150;
    } else if (mode === 'cutscene') {
      tx = map.width * 0.48; ty = map.height * 0.46;
    } else if (mode === 'playing') {
      const useMouseLook = !mobilePerf && mouse.inside;
      const nx = useMouseLook ? clamp((mouse.x - viewW / 2) / (viewW / 2), -1, 1) : Math.cos(player.angle);
      const ny = useMouseLook ? clamp((mouse.y - viewH / 2) / (viewH / 2), -1, 1) : Math.sin(player.angle);
      const reach = scouting ? (mobilePerf ? 195 : 260) : (useMouseLook ? 48 : 34);
      tx += nx * reach;
      ty += ny * reach;
    }

    const halfW = viewW / (2 * cam.zoom), halfH = viewH / (2 * cam.zoom);
    const topPad = (mobilePerf && mode === 'playing') ? 92 / cam.zoom : 0;
    const botPad = (mobilePerf && mode === 'playing') ? 118 / cam.zoom : 0;
    tx = map.width > halfW * 2 ? clamp(tx, halfW, map.width - halfW) : map.width / 2;
    ty = map.height + topPad + botPad > halfH * 2
      ? clamp(ty, halfH - topPad, map.height - halfH + botPad)
      : map.height / 2;

    cam.x += (tx - cam.x) * Math.min(1, dt * (scouting ? 5.5 : 7.5));
    cam.y += (ty - cam.y) * Math.min(1, dt * (scouting ? 5.5 : 7.5));
    cam.shake = Math.max(0, cam.shake - dt * 18);

    mouse.worldX = (mouse.x - viewW / 2) / cam.zoom + cam.x;
    mouse.worldY = (mouse.y - viewH / 2) / cam.zoom + cam.y;
  }

  function update(dt) {
    time += dt;
    if (bannerTimer > 0) { bannerTimer -= dt; if (bannerTimer <= 0 && hooks.onBanner) hooks.onBanner('', ''); }
    if (subtitleTimer > 0) { subtitleTimer -= dt; if (subtitleTimer <= 0 && hooks.onSubtitle) hooks.onSubtitle('', ''); }

    if (mode === 'title' || mode === 'cutscene') {
      updateLivingWorld(dt); updateDoorsAndFog(dt); updateWeather(dt);
      updateNpcs(dt, false); updateCameras(dt, false); updateWorldFx(dt); updateCamera(dt);
    } else if (mode === 'playing') {
      if (run) run.elapsed += dt;
      updatePlayer(dt);
      if (mode === 'playing') {
        updateLivingWorld(dt); updateDoorsAndFog(dt); updateWeather(dt);
        if (!isHub) { updateNpcs(dt, true); updateCameras(dt, true); }
        updateWorldFx(dt); updateCamera(dt);
      }
      hudTick += dt;
      if (hudTick >= 0.05) { hudTick = 0; syncHud(); }
    } else if (mode === 'caught') {
      danceTimer += dt; updateEncore(dt); updateWorldFx(dt);
      if (Math.random() < dt * 2.4 && caughtInfo) {
        const em = ['😂', '👏', '📱', '🔥', 'HAHA!', 'OMO!'][Math.floor(Math.random() * 6)];
        const side = Math.random() < 0.5 ? -1 : 1;
        spawnFloater(viewW / 2 + side * (115 + Math.random() * 75), viewH / 2 - 40 + (Math.random() - 0.5) * 90, em, '#ffe055', 1.15);
      }
    }
  }

  function syncHud() {
    if (!hooks.onHud || !player) return;
    const anyAlert = !isHub && npcs.some((n) => n.state === 'alert');
    const anySusp = !isHub && npcs.some((n) => n.suspicion > 0.25);
    const mood = anyAlert ? 'panic' : anySusp ? 'sweat' : player.eating ? 'eat' : player.reading ? 'read' : isHub ? 'happy' : 'calm';
    const moodChanged = mood !== prevMood;
    prevMood = mood;
    const playerScreenY = (player.y - cam.y) * cam.zoom + viewH / 2;
    hooks.onHud({
      player, run, map, isHub, save, heat, heatCooling: heat > 0 && !heatSeenRecently,
      blackoutTimer, scouting, quotaReady: quotaMet(), playerScreenY,
      activeWeather, weatherMode, activeErrand, lifeRank: getLifeRank(), maxEnergy: getMaxEnergy(),
      nearestItem, nearestPortal, nearestBreaker, nearestInteract, nearestDisguise, nearestDoor,
      mood, moodChanged, anyAlert, anySusp
    });
  }

  // ---- RENDERING ----
  function drawCone(ox, oy, angle, fov, range, fillInner, fillOuter, stroke) {
    const rays = mobilePerf ? 13 : 22;
    const half = fov * 0.5;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    for (let i = 0; i <= rays; i++) {
      const a = angle - half + (fov * i) / rays;
      const d = castSightRay(ox, oy, a, range);
      ctx.lineTo(ox + Math.cos(a) * d, oy + Math.sin(a) * d);
    }
    ctx.closePath();
    const g = ctx.createRadialGradient(ox, oy, 8, ox, oy, range);
    g.addColorStop(0, fillInner); g.addColorStop(1, fillOuter);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }

  function drawPortals() {
    if (!isHub || !map.portals) return;
    for (const po of map.portals) {
      const near = po === nearestPortal;
      const pulse = 0.65 + 0.35 * Math.sin(time * 4.5);
      const cleared = po.type === 'stage' && save.cleared[po.stageIdx];
      const stars = po.type === 'stage' ? (save.stars[po.stageIdx] || 0) : 0;
      ctx.save();
      ctx.fillStyle = near ? 'rgba(54,226,146,0.42)' : `rgba(247,198,0,${0.18 + 0.14 * pulse})`;
      ART.roundRect(ctx, po.x, po.y, po.w, po.h, 12); ctx.fill();
      ctx.strokeStyle = near ? '#4dffaa' : po.color || '#ffe055';
      ctx.lineWidth = near ? 3.5 : 2.5;
      ctx.setLineDash([8, 5]); ctx.stroke(); ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(20,14,10,0.88)';
      ART.roundRect(ctx, po.x + 6, po.y + po.h / 2 - 20, po.w - 12, 40, 8); ctx.fill();
      ctx.fillStyle = near ? '#6bffb8' : '#ffe055';
      ctx.font = '800 10px monospace'; ctx.textAlign = 'center';
      ctx.fillText(near ? `PRESS E • ${po.label}` : (cleared ? `${po.label} ${'★'.repeat(stars)}` : po.label), po.x + po.w / 2, po.y + po.h / 2 - 5, po.w - 18);
      ctx.fillStyle = '#fff6e6';
      ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(po.title, po.x + po.w / 2, po.y + po.h / 2 + 11, po.w - 18);
      ctx.restore();
    }
  }

  function drawExitGate() {
    if (isHub || !map.exit) return;
    const ex = map.exit;
    const ready = quotaMet();
    const pulse = 0.65 + 0.35 * Math.sin(time * 6);
    ctx.save();
    ctx.fillStyle = ready ? `rgba(31, 196, 118, ${0.28 + 0.2 * pulse})` : 'rgba(255,255,255,0.08)';
    ART.roundRect(ctx, ex.x, ex.y, ex.w, ex.h, 12); ctx.fill();
    ctx.strokeStyle = ready ? '#4dffaa' : 'rgba(255,246,230,0.38)';
    ctx.lineWidth = ready ? 3.5 : 2;
    ctx.setLineDash(ready ? [10, 6] : [6, 6]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = ready ? '#062615' : 'rgba(20,14,10,0.78)';
    ART.roundRect(ctx, ex.x + 8, ex.y + ex.h / 2 - 13, ex.w - 16, 26, 7); ctx.fill();
    ctx.fillStyle = ready ? '#6bffb8' : '#d6c7b4';
    ctx.font = '800 11px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ready ? `➜ ${ex.label}!` : ex.label, ex.x + ex.w / 2, ex.y + ex.h / 2, ex.w - 20);
    ctx.restore();
  }

  function drawWorld() {
    const halfW = viewW / (2 * cam.zoom);
    const halfH = viewH / (2 * cam.zoom);
    const vL = cam.x - halfW - 140;
    const vR = cam.x + halfW + 140;
    const vT = cam.y - halfH - 140;
    const vB = cam.y + halfH + 140;
    const inView = (x, y, pad) => {
      const p = pad || 0;
      return x + p >= vL && x - p <= vR && y + p >= vT && y - p <= vB;
    };

    ctx.save();
    const sx = cam.shake > 0.1 ? (Math.random() - 0.5) * cam.shake * 2 : 0;
    const sy = cam.shake > 0.1 ? (Math.random() - 0.5) * cam.shake * 2 : 0;
    ctx.translate(viewW / 2 + sx, viewH / 2 + sy);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    // 1. Floor zones (fast single-blit offscreen cache + live animated lagoon/hills!)
    if (floorCache) {
      const csx = Math.max(0, Math.floor(cam.x - halfW - 12));
      const csy = Math.max(0, Math.floor(cam.y - halfH - 12));
      const csw = Math.min(map.width - csx, Math.ceil(halfW * 2 + 24));
      const csh = Math.min(map.height - csy, Math.ceil(halfH * 2 + 24));
      if (csw > 0 && csh > 0) ctx.drawImage(floorCache, csx, csy, csw, csh, csx, csy, csw, csh);
      for (const z of map.zones) {
        if ((z.kind === 'lagoon' || z.kind === 'east_hills') && z.x + z.w >= vL && z.x <= vR && z.y + z.h >= vT && z.y <= vB) {
          ART.drawZone(ctx, z, time, map.timeOfDay);
        }
      }
    } else {
      for (const z of map.zones) {
        if (z.x + z.w >= vL && z.x <= vR && z.y + z.h >= vT && z.y <= vB) ART.drawZone(ctx, z, time, map.timeOfDay);
      }
    }

    // 2. Dusty red laterite footprints
    for (const fp of footprints) {
      if (!inView(fp.x, fp.y, 12)) continue;
      ctx.fillStyle = `rgba(145, 58, 32, ${fp.alpha})`;
      ctx.beginPath(); ctx.ellipse(fp.x, fp.y, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    for (const pu of puddles) {
      ctx.strokeStyle = `rgba(175, 225, 255, ${pu.alpha})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(pu.x, pu.y, pu.r, 0, Math.PI * 2); ctx.stroke();
    }

    // 3. Portals & Exit
    drawPortals();
    drawExitGate();

    // 4. CCTV cones & NPC vision cones (frustum-culled!)
    const rangeMult = blackoutTimer > 0 ? 0.58 : 1.0;
    for (const cm of cameras) {
      if (!inView(cm.x, cm.y, cm.range)) continue;
      if (blackoutTimer <= 0) {
        const hot = cm.susp > 0.15;
        drawCone(cm.x, cm.y, cm.angle, cm.fov, cm.range,
          hot ? 'rgba(255,60,48,0.48)' : 'rgba(56,220,255,0.28)',
          'rgba(56,220,255,0.03)',
          hot ? 'rgba(255,80,68,0.85)' : 'rgba(56,220,255,0.58)');
      }
      ctx.fillStyle = blackoutTimer > 0 ? '#555' : (cm.susp > 0.15 ? '#ff3b2f' : '#38dcff');
      ctx.beginPath(); ctx.arc(cm.x, cm.y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.stroke();
    }
    for (const n of npcs) {
      const r = n.visionRange * rangeMult;
      if (!inView(n.x, n.y, r)) continue;
      const isA = n.state === 'alert';
      const isS = n.state === 'suspicious' || n.state === 'investigate' || n.suspicion > 0.2;
      const isLit = n.flashlight || map.timeOfDay === 'dusk' || blackoutTimer > 0;
      drawCone(n.x, n.y, n.angle, n.visionAngle, r,
        isA ? 'rgba(242,72,50,0.52)' : isS ? 'rgba(255,196,36,0.46)' : isLit ? (n.isBlogger ? 'rgba(130,240,255,0.44)' : 'rgba(255,242,170,0.46)') : 'rgba(255,208,66,0.38)',
        'rgba(255,208,66,0.06)',
        isA ? 'rgba(255,100,80,0.75)' : isS ? 'rgba(255,190,40,0.7)' : 'rgba(186,124,12,0.46)');
    }

    // 5. Sound ripples
    for (const rp of ripples) {
      ctx.save(); ctx.globalAlpha = rp.alpha * 0.78; ctx.strokeStyle = rp.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }

    // 6. Mango shade cover
    for (const cov of map.covers) {
      if (cov.kind === 'mango_shade') {
        const inside = player && Math.hypot(player.x - cov.x, player.y - cov.y) <= cov.r - 2;
        ART.drawCover(ctx, cov, time, inside);
      }
    }

    // 7. Ground props & Live moving traffic
    for (const p of map.props) ART.drawPropGround(ctx, p, time);
    const headlights = map.timeOfDay === 'sunset' || map.timeOfDay === 'dusk' || blackoutTimer > 0;
    for (const tr of traffic) {
      if (tr.kind === 'danfo') ART.drawDanfo(ctx, tr.pos, tr.y - 33, false, tr.route, time, tr.dir);
      else if (tr.kind === 'danfo_v') ART.drawDanfo(ctx, tr.x - 33, tr.pos, true, tr.route, time, tr.dir);
      else if (tr.kind === 'keke') ART.drawKeke(ctx, tr.pos, tr.y - 26, tr.dir, time);
      else if (tr.kind === 'car') ART.drawCar(ctx, tr.pos, tr.y - 28, tr.color, tr.dir, headlights);
    }

    // 8. Aim reticle (desktop mouse only!)
    if (mode === 'playing' && !isHub && !mobilePerf && mouse.inside && player.caps > 0) {
      const dx = mouse.worldX - player.x, dy = mouse.worldY - player.y;
      const d = Math.hypot(dx, dy);
      if (d > 48) {
        const md = Math.min(d, 285 + perk('pockets') * 45);
        const ax = player.x + (dx / d) * md, ay = player.y + (dy / d) * md;
        ctx.save(); ctx.strokeStyle = 'rgba(255,224,85,0.34)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 6]);
        ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(ax, ay); ctx.stroke();
        ctx.setLineDash([]); ctx.beginPath(); ctx.arc(ax, ay, 8, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    }

    // 9. Cap pickups, Breakers, Interactables
    for (const cp of capPickups) {
      if (cp.taken) continue;
      const bob = Math.sin(time * 5 + cp.x) * 2;
      ctx.save(); ctx.translate(cp.x, cp.y + bob);
      ctx.fillStyle = 'rgba(247,198,0,0.22)'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe055';
      ctx.beginPath(); ctx.arc(-3, 2, 4.5, 0, Math.PI * 2); ctx.arc(3.5, -2, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7a5900'; ctx.lineWidth = 1.3; ctx.stroke(); ctx.restore();
    }
    for (const br of breakers) ART.drawBreaker(ctx, br, time, blackoutTimer > 0, br === nearestBreaker);
    for (const ia of interactables) ART.drawInteractable(ctx, ia, time, ia === nearestInteract, ia.used);
    for (const dg of disguises) if (!dg.taken) ART.drawDisguiseRack(ctx, dg, time, dg === nearestDisguise);
    for (const dr of doors) ART.drawDoor(ctx, dr, time, dr === nearestDoor);
    if (isHub && activeErrand) ART.drawErrandBeacon(ctx, activeErrand, time);

    // 10. Y-sorted entities (frustum-culled for 60 FPS on mobile!)
    const drawList = [];
    for (const c of map.colliders) {
      if (c.x + c.w >= vL && c.x <= vR && c.y + c.h >= vT && c.y <= vB) {
        drawList.push({ y: c.y + c.h, fn: () => ART.drawCollider(ctx, c, time) });
      }
    }
    for (const cov of map.covers) {
      if (cov.kind !== 'mango_shade' && inView(cov.x, cov.y, cov.r + 12)) {
        const inside = player && Math.hypot(player.x - cov.x, player.y - cov.y) <= cov.r - 2;
        drawList.push({ y: cov.y + cov.r * 0.45, fn: () => ART.drawCover(ctx, cov, time, inside) });
      }
    }
    for (const p of map.props) {
      if (p.kind === 'student_npc') drawList.push({ y: p.y + 8, fn: () => ART.drawAmbientStudent(ctx, p, time) });
      else if (p.kind === 'hub_npc') drawList.push({ y: p.y + 10, fn: () => ART.drawCharacter(ctx, p.id, { x: p.x, y: p.y, angle: Math.PI / 2, walk: 0 }) });
    }
    for (const wk of walkers) {
      drawList.push({
        y: wk.y + 8,
        fn: () => {
          ART.drawAmbientStudent(ctx, { x: wk.x, y: wk.y, variant: wk.variant }, time * 2 + wk.phase);
          if (activeWeather === 'rain' && weatherIntensity > 0.35 && !isInsideRoom(wk.x, wk.y)) {
            ART.drawUmbrella(ctx, wk.x, wk.y, UMBRELLA_COLORS[wk.variant % UMBRELLA_COLORS.length], time);
          }
          if (wk.barkTimer > 0 && wk.bark) {
            ctx.save(); ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
            const tw = ctx.measureText(wk.bark).width + 12;
            ctx.translate(wk.x, wk.y - 36);
            ctx.fillStyle = 'rgba(255,250,240,0.92)'; ART.roundRect(ctx, -tw / 2, -9, tw, 18, 7); ctx.fill();
            ctx.fillStyle = '#24180e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(wk.bark, 0, 0.5); ctx.restore();
          }
        }
      });
    }
    for (const cr of critters) drawList.push({ y: cr.y + 6, fn: () => ART.drawCritter(ctx, cr, time) });
    for (const it of items) {
      if (it.taken) continue;
      drawList.push({ y: it.y + 12, fn: () => ART.drawFoodItem(ctx, it, FOODS[it.food], time, it === nearestItem) });
    }
    for (const n of npcs) {
      drawList.push({
        y: n.y + 10,
        fn: () => {
          ART.drawCharacter(ctx, n.id, { x: n.x, y: n.y, angle: n.angle, walk: n.walk, state: n.state });
          if (activeWeather === 'rain' && weatherIntensity > 0.35 && !isInsideRoom(n.x, n.y)) {
            ART.drawUmbrella(ctx, n.x, n.y, UMBRELLA_COLORS[n.id.charCodeAt(0) % UMBRELLA_COLORS.length], time);
          }
          if (player && player.disguise && !player.disguiseBlown && ENFORCERS.has(n.id) && n.state !== 'alert') {
            ctx.save(); ctx.translate(n.x, n.y - 40);
            ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(5, 0); ctx.lineTo(0, 6); ctx.lineTo(-5, 0); ctx.closePath();
            ctx.fill(); ctx.stroke(); ctx.restore();
          }
          if (n.suspicion > 0.08 || n.state === 'alert' || n.state === 'investigate') {
            ctx.save(); ctx.translate(n.x, n.y - 44);
            ctx.fillStyle = n.state === 'alert' ? '#f2442e' : '#f7c600';
            ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#1c120a'; ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = n.state === 'alert' ? '#fff' : '#1c120a';
            ctx.font = '800 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(n.state === 'alert' ? '!' : '?', 0, 0.5);
            if (n.state !== 'alert' && n.suspicion > 0.08) {
              ctx.strokeStyle = '#f2442e'; ctx.lineWidth = 3;
              ctx.beginPath(); ctx.arc(0, 0, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * n.suspicion); ctx.stroke();
            }
            ctx.restore();
          }
          if (n.barkTimer > 0 && n.barkText) {
            ctx.save(); ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
            const tw = ctx.measureText(n.barkText).width + 14;
            ctx.translate(n.x, n.y - 68);
            ctx.fillStyle = '#fffaf0'; ART.roundRect(ctx, -tw / 2, -11, tw, 22, 8); ctx.fill();
            ctx.strokeStyle = '#1c120a'; ctx.lineWidth = 1.6; ctx.stroke();
            ctx.fillStyle = '#1c120a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(n.barkText, 0, 0.5); ctx.restore();
          }
        }
      });
    }
    if (player && mode !== 'title') {
      drawList.push({
        y: player.y + 10,
        fn: () => {
          ART.drawCharacter(ctx, 'chidi', {
            x: player.x, y: player.y, angle: player.angle, walk: player.walk,
            crouch: player.crouch, reading: player.reading, eating: player.eating,
            hidden: player.hidden || (player.invulnTimer > 0 && Math.floor(time * 12) % 2 === 0),
            disguise: player.disguiseBlown ? null : player.disguise,
            outfitTier: getOutfitTier(),
            danceTime: time
          });
          if (player.hidden || player.reading) {
            ctx.save(); ctx.translate(player.x, player.y - 44);
            const txt = player.hidden ? 'HIDDEN' : 'STUDYING...';
            ctx.font = '800 9.5px monospace';
            const tw = ctx.measureText(txt).width + 10;
            ctx.fillStyle = player.hidden ? 'rgba(16,122,73,0.92)' : 'rgba(29,91,191,0.92)';
            ART.roundRect(ctx, -tw / 2, -8, tw, 16, 6); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(txt, 0, 0.5); ctx.restore();
          }
        }
      });
    }
    drawList.sort((a, b) => a.y - b.y);
    for (const d of drawList) d.fn();

    // 11. Flying bottle caps
    for (const fc of flyingCaps) {
      const u = fc.t / fc.dur;
      const x = fc.sx + (fc.tx - fc.sx) * u, y = fc.sy + (fc.ty - fc.sy) * u;
      const arc = Math.sin(u * Math.PI) * 58;
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(x, y + 6, 4.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe055'; ctx.beginPath(); ctx.arc(x, y - arc, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.stroke();
    }

    // 12. Overhead props (culled)
    const tod = blackoutTimer > 0 ? 'morning' : map.timeOfDay;
    for (const p of map.props) {
      if (p.kind === 'string_lights') {
        if (Math.max(p.x1, p.x2) >= vL && Math.min(p.x1, p.x2) <= vR && Math.max(p.y1, p.y2) >= vT - 30 && Math.min(p.y1, p.y2) <= vB) {
          ART.drawPropOverhead(ctx, p, time, player, tod);
        }
      } else if (inView(p.x + (p.w || 0) / 2, p.y + (p.h || 0) / 2, Math.max(p.w || 0, p.h || 0, p.r || 90))) {
        ART.drawPropOverhead(ctx, p, time, player, tod);
      }
    }

    // 12b. Soft Interior Fog-of-War over unexplored rooms
    for (const rm of rooms) {
      if (rm.reveal >= 0.99) continue;
      const a = 0.62 * (1 - rm.reveal);
      ctx.save();
      ctx.fillStyle = `rgba(18, 14, 24, ${a})`;
      ctx.fillRect(rm.x, rm.y, rm.w, rm.h);
      ctx.strokeStyle = `rgba(247, 198, 0, ${0.28 * (1 - rm.reveal)})`;
      ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
      ctx.strokeRect(rm.x + 2, rm.y + 2, rm.w - 4, rm.h - 4);
      ctx.setLineDash([]);
      if (a > 0.25 && rm.label) {
        ctx.fillStyle = `rgba(255, 240, 210, ${0.74 * (1 - rm.reveal)})`;
        ctx.font = '800 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`🔒 ${rm.label}`, rm.x + rm.w / 2, rm.y + rm.h / 2 - 8);
        ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Hold RMB / V to peer inside', rm.x + rm.w / 2, rm.y + rm.h / 2 + 10);
      }
      ctx.restore();
    }

    // 13. Ambient motes / fireflies
    for (const mt of motes) {
      if (!inView(mt.x, mt.y, 8)) continue;
      const a = 0.25 + 0.55 * Math.abs(Math.sin(time * 2.2 + mt.phase));
      ctx.fillStyle = map.timeOfDay === 'dusk' ? `rgba(255,235,120,${a})` : `rgba(255,244,195,${a * 0.55})`;
      ctx.beginPath(); ctx.arc(mt.x, mt.y, mt.size, 0, Math.PI * 2); ctx.fill();
    }

    // 14. Particles & world floaters
    for (const p of particles) {
      ctx.save(); ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1); ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    if (mode !== 'caught') {
      for (const f of floaters) {
        ctx.save(); ctx.globalAlpha = clamp(f.life / f.maxLife, 0, 1);
        ctx.font = `800 ${Math.round(13 * f.scale)}px "Bricolage Grotesque", sans-serif`;
        ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(18,10,6,0.9)';
        ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); ctx.restore();
      }
    }
    ctx.restore();

    // 15. Time-of-day / NEPA Blackout atmospheric overlay
    if (blackoutTimer > 0) {
      const g = ctx.createRadialGradient(viewW / 2, viewH / 2, 70, viewW / 2, viewH / 2, viewW * 0.6);
      g.addColorStop(0, 'rgba(8, 10, 26, 0.34)');
      g.addColorStop(1, 'rgba(4, 6, 18, 0.78)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
    } else if (map.timeOfDay === 'sunset') {
      const g = ctx.createLinearGradient(0, 0, 0, viewH);
      g.addColorStop(0, 'rgba(240,112,58,0.22)'); g.addColorStop(0.55, 'rgba(247,170,66,0.10)'); g.addColorStop(1, 'rgba(64,24,58,0.24)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
    } else if (map.timeOfDay === 'dusk') {
      const g = ctx.createRadialGradient(viewW / 2, viewH / 2, viewH * 0.18, viewW / 2, viewH / 2, viewW * 0.72);
      g.addColorStop(0, 'rgba(22,18,48,0.20)'); g.addColorStop(1, 'rgba(10,8,28,0.54)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
    } else if (isHub) {
      const sunsetAmt = Math.max(0, Math.sin((hubDayTime / 120) * Math.PI * 2 - 0.6)) * 0.24;
      if (sunsetAmt > 0.01) { ctx.fillStyle = `rgba(242,118,56,${sunsetAmt})`; ctx.fillRect(0, 0, viewW, viewH); }
    }

    // 15b. Dynamic Weather overlay (Rain / Harmattan)
    if (weatherIntensity > 0.04) {
      if (activeWeather === 'rain') {
        ctx.fillStyle = `rgba(20,42,72,${0.22 * weatherIntensity})`; ctx.fillRect(0, 0, viewW, viewH);
        ctx.strokeStyle = `rgba(185,228,255,${0.42 * weatherIntensity})`; ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (const rd of raindrops) { ctx.moveTo(rd.x, rd.y); ctx.lineTo(rd.x - rd.len * 0.24, rd.y + rd.len); }
        ctx.stroke();
      } else if (activeWeather === 'harmattan') {
        ctx.fillStyle = `rgba(218,146,72,${0.24 * weatherIntensity})`; ctx.fillRect(0, 0, viewW, viewH);
        ctx.strokeStyle = `rgba(255,220,165,${0.26 * weatherIntensity})`; ctx.lineWidth = 2;
        ctx.beginPath();
        for (const rd of raindrops) { ctx.moveTo(rd.x, rd.y); ctx.lineTo(rd.x + rd.len * 1.9, rd.y - rd.len * 0.25); }
        ctx.stroke();
      }
    }

    // 16. Off-screen directional pointer (Exit or Active Hub Errand)
    const navTarget = (mode === 'playing' && quotaMet() && map.exit)
      ? { x: map.exit.x + map.exit.w / 2, y: map.exit.y + map.exit.h / 2, color: '#36e292' }
      : (mode === 'playing' && isHub && activeErrand)
        ? { x: activeErrand.x, y: activeErrand.y, color: '#ffae2b' }
        : null;
    if (navTarget) {
      const sx2 = (navTarget.x - cam.x) * cam.zoom + viewW / 2, sy2 = (navTarget.y - cam.y) * cam.zoom + viewH / 2;
      if (sx2 < 45 || sx2 > viewW - 45 || sy2 < 85 || sy2 > viewH - 85) {
        const ang = Math.atan2(sy2 - viewH / 2, sx2 - viewW / 2);
        const px = clamp(viewW / 2 + Math.cos(ang) * (viewW * 0.42), 68, viewW - 68);
        const py = clamp(viewH / 2 + Math.sin(ang) * (viewH * 0.36), 118, viewH - 110);
        ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
        ctx.fillStyle = navTarget.color; ctx.strokeStyle = '#062414'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-14, -14); ctx.lineTo(-7, 0); ctx.lineTo(-14, 14);
        ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    }

    // 17. Subtle red chase pulse
    if (mode === 'playing' && !isHub && (heat >= 2 && heatSeenRecently || npcs.some((n) => n.state === 'alert'))) {
      const a = 0.14 + 0.12 * Math.abs(Math.sin(time * 7));
      const g = ctx.createRadialGradient(viewW / 2, viewH / 2, viewH * 0.32, viewW / 2, viewH / 2, viewW * 0.65);
      g.addColorStop(0, 'rgba(242,60,40,0)'); g.addColorStop(1, `rgba(242,60,40,${a})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
    }

    // 18. Subtle viewfinder frame while Peering / Scouting
    if (mode === 'playing' && scouting) {
      ctx.save();
      ctx.strokeStyle = 'rgba(247, 198, 0, 0.48)';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 10]);
      ctx.strokeRect(24, 24, viewW - 48, viewH - 48);
      ctx.restore();
    }
  }

  function drawDanceOfShame() {
    drawWorld();
    ctx.fillStyle = 'rgba(12, 8, 14, 0.80)';
    ctx.fillRect(0, 0, viewW, viewH);
    const cx = viewW / 2, cy = viewH / 2 + 12;
    const sway = Math.sin(danceTimer * 2.2) * 18;
    const cone = ctx.createLinearGradient(cx, 0, cx, cy + 75);
    cone.addColorStop(0, 'rgba(255,240,150,0.08)');
    cone.addColorStop(0.65, 'rgba(255,224,96,0.24)');
    cone.addColorStop(1, 'rgba(255,224,96,0.42)');
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.moveTo(cx - 55, 0); ctx.lineTo(cx + 55, 0); ctx.lineTo(cx + 150 + sway, cy + 68); ctx.lineTo(cx - 150 + sway, cy + 68); ctx.closePath(); ctx.fill();

    const ringPulse = 1 + Math.sin(danceTimer * 8) * 0.04;
    ctx.fillStyle = 'rgba(255,226,102,0.28)';
    ctx.beginPath(); ctx.ellipse(cx, cy + 44, 118 * ringPulse, 52 * ringPulse, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffe055'; ctx.lineWidth = 3; ctx.stroke();

    if (caughtInfo) {
      const members = caughtInfo.crowd.map((m) => ({
        x: cx + Math.cos(m.angle) * (m.dist * 1.42),
        y: cy + Math.sin(m.angle) * (m.dist * 0.68) + 8, ...m
      }));
      members.push({ x: cx - 156, y: cy + 20, isCatcher: true, id: caughtInfo.catcherId });
      members.sort((a, b) => a.y - b.y);
      const drawM = (m) => {
        if (m.isCatcher) ART.drawCharacter(ctx, m.id, { x: m.x, y: m.y, scale: 1.55, danceMove: 2, danceTime: danceTimer * 0.9 });
        else {
          const hop = Math.abs(Math.sin(danceTimer * 7 + m.phase)) * 8;
          ART.drawAmbientStudent(ctx, { x: m.x, y: m.y - hop, variant: m.variant }, danceTimer);
          if (m.hasPhone) { ctx.fillStyle = '#70f3ff'; ctx.fillRect(m.x + 8, m.y - hop - 24, 6, 9); }
        }
      };
      for (const m of members) if (m.y < cy + 14) drawM(m);
      ART.drawCharacter(ctx, 'chidi', { x: cx, y: cy + 16, scale: 2.15, danceMove, danceTime: danceTimer, outfitTier: getOutfitTier() });
      for (const m of members) if (m.y >= cy + 14) drawM(m);

      // Comedic cardboard sign drawn cleanly on top
      ctx.save();
      const sBob = Math.abs(Math.sin(danceTimer * 9)) * 6;
      ctx.translate(cx, cy + 56 - sBob * 0.5);
      ctx.rotate(Math.sin(danceTimer * 6) * 0.04);
      const txt = caughtInfo.signText;
      ctx.font = '800 13px "Bricolage Grotesque", sans-serif';
      const sw = Math.max(182, ctx.measureText(txt).width + 28);
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ART.roundRect(ctx, -sw / 2 + 3, -15, sw, 34, 6); ctx.fill();
      ctx.fillStyle = '#e8c48e'; ART.roundRect(ctx, -sw / 2, -18, sw, 34, 6); ctx.fill();
      ctx.strokeStyle = '#5c3d1e'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#241409'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, 0, 0); ctx.restore();
    }
    for (const f of floaters) {
      ctx.save(); ctx.globalAlpha = clamp(f.life / f.maxLife, 0, 1);
      ctx.font = `800 ${Math.round(18 * f.scale)}px "Bricolage Grotesque", sans-serif`;
      ctx.textAlign = 'center'; ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); ctx.restore();
    }
  }

  function drawMinimap() {
    if (!miniCtx || mode !== 'playing') return;
    const mw = miniCanvas.width, mh = miniCanvas.height;
    const sx = mw / map.width, sy = mh / map.height;
    miniCtx.clearRect(0, 0, mw, mh);
    miniCtx.fillStyle = map.region === 'east' ? '#3b2117' : '#1e2124';
    miniCtx.fillRect(0, 0, mw, mh);
    miniCtx.fillStyle = 'rgba(255,246,230,0.28)';
    for (const c of map.colliders) miniCtx.fillRect(c.x * sx, c.y * sy, Math.max(1.5, c.w * sx), Math.max(1.5, c.h * sy));

    if (isHub && map.portals) {
      for (const po of map.portals) {
        miniCtx.fillStyle = po.color || '#ffe055';
        miniCtx.fillRect(po.x * sx, po.y * sy, Math.max(5, po.w * sx), Math.max(4, po.h * sy));
      }
    } else if (map.exit) {
      const ex = map.exit;
      miniCtx.fillStyle = quotaMet() ? '#36e292' : 'rgba(54,226,146,0.34)';
      miniCtx.fillRect(ex.x * sx, ex.y * sy, Math.max(6, ex.w * sx), Math.max(5, ex.h * sy));
    }
    for (const br of breakers) {
      miniCtx.fillStyle = '#38dcff';
      miniCtx.fillRect(br.x * sx - 1.5, br.y * sy - 1.5, 3, 3);
    }
    for (const it of items) {
      if (it.taken) continue;
      const isMeal = FOODS[it.food].kind === 'meal';
      miniCtx.fillStyle = isMeal ? '#ff7a47' : '#ffe055';
      miniCtx.beginPath(); miniCtx.arc(it.x * sx, it.y * sy, isMeal ? 3 : 2, 0, Math.PI * 2); miniCtx.fill();
    }
    for (const n of npcs) {
      miniCtx.fillStyle = n.state === 'alert' ? '#ff3b2f' : '#ff9f43';
      miniCtx.beginPath(); miniCtx.arc(n.x * sx, n.y * sy, 2.8, 0, Math.PI * 2); miniCtx.fill();
    }
    if (player) {
      miniCtx.fillStyle = '#4df0ff'; miniCtx.strokeStyle = '#fff'; miniCtx.lineWidth = 1.2;
      miniCtx.beginPath(); miniCtx.arc(player.x * sx, player.y * sy, 3.6, 0, Math.PI * 2); miniCtx.fill(); miniCtx.stroke();
    }
  }

  function render() {
    const isFrozenModal = mode === 'paused' || mode === 'phone' || mode === 'atm' || mode === 'quiz' || mode === 'clear' || mode === 'faint' || mode === 'epilogue';
    if (isFrozenModal) {
      if (!needsStaticRedraw) return;
      needsStaticRedraw = false;
    }
    ctx.fillStyle = '#140f0d';
    ctx.fillRect(0, 0, viewW, viewH);
    if (mode === 'caught') {
      drawDanceOfShame();
    } else {
      drawWorld();
      frameCount += 1;
      if (!mobilePerf && frameCount % 4 === 0) drawMinimap();
    }
  }

  function loop(ts) {
    requestAnimationFrame(loop);
    if (document.hidden) { lastTs = 0; return; }
    if (!lastTs) lastTs = ts;
    const rawDt = (ts - lastTs) / 1000;
    lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    // Automatic dynamic DPR downgrade on struggling mobile phones
    if (mobilePerf && !dprDowngraded && mode === 'playing') {
      if (rawDt > 0.028) {
        slowFrames += 1;
        if (slowFrames >= 24 && dpr > 1) {
          dprDowngraded = true;
          resize();
        }
      } else {
        slowFrames = Math.max(0, slowFrames - 1);
      }
    }

    update(dt);
    render();
  }

  function resize() {
    viewW = window.innerWidth; viewH = window.innerHeight;
    mobilePerf = (navigator.maxTouchPoints > 0 && Math.min(viewW, viewH) <= 920) || viewW <= 680 || viewH <= 500;
    const maxDpr = mobilePerf ? (dprDowngraded ? 1 : 1.25) : 2;
    dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    canvas.width = Math.floor(viewW * dpr); canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cam.zoom = getTargetZoom(scouting);
    needsStaticRedraw = true;
  }

  function setDanceMove(m) {
    const count = DANCE_MOVES.length;
    danceMove = ((m % count) + count) % count;
    AUDIO.sfx.danceSwitch();
    if (hooks.onDanceMove) hooks.onDanceMove(danceMove);
  }

  // Built-in map geometry & BFS reachability verifier (runs with ?audit=1)
  function auditAllMaps() {
    const issues = [];
    const CELL = 20;
    const all = [...HUBS.map((h) => ({ m: h, label: `HUB:${h.id}` })), ...STAGES.map((s) => ({ m: s, label: `S${s.number}` }))];
    for (const { m, label } of all) {
      if (isPointBlocked(m.spawn.x, m.spawn.y, 14, m)) issues.push(`${label} spawn blocked`);
      const gw = Math.ceil(m.width / CELL), gh = Math.ceil(m.height / CELL);
      const vis = new Uint8Array(gw * gh);
      const sx = Math.floor(m.spawn.x / CELL), sy = Math.floor(m.spawn.y / CELL);
      const q = [[sx, sy]]; vis[sy * gw + sx] = 1;
      for (let h = 0; h < q.length; h++) {
        const [cx, cy] = q[h];
        for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
          const idx = ny * gw + nx;
          if (vis[idx]) continue;
          if (!isPointBlocked(nx * CELL + 10, ny * CELL + 10, 12, m)) { vis[idx] = 1; q.push([nx, ny]); }
        }
      }
      const reach = (x, y) => {
        const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL);
        for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
          const nx = gx + ox, ny = gy + oy;
          if (nx >= 0 && ny >= 0 && nx < gw && ny < gh && vis[ny * gw + nx]) return true;
        }
        return false;
      };
      if (m.exit && !reach(m.exit.x + m.exit.w / 2, m.exit.y + m.exit.h / 2)) issues.push(`${label} exit unreachable`);
      (m.portals || []).forEach((p) => { if (!reach(p.x + p.w / 2, p.y + p.h / 2)) issues.push(`${label} portal ${p.label} unreachable`); });
      (m.items || []).forEach((it, i) => {
        if (isPointBlocked(it.x, it.y, 10, m)) issues.push(`${label} item#${i}(${it.food}) blocked`);
        else if (!reach(it.x, it.y)) issues.push(`${label} item#${i}(${it.food}) unreachable`);
      });
      (m.breakers || []).forEach((b, i) => { if (!reach(b.x, b.y)) issues.push(`${label} breaker#${i} unreachable`); });
      (m.disguises || []).forEach((d, i) => {
        if (isPointBlocked(d.x, d.y, 12, m)) issues.push(`${label} disguise#${i} blocked`);
        else if (!reach(d.x, d.y)) issues.push(`${label} disguise#${i} unreachable`);
      });
      (m.interactables || []).forEach((ia, i) => {
        if (!reach(ia.x, ia.y)) issues.push(`${label} interact#${i}(${ia.kind}) unreachable`);
      });
      if (label.startsWith('HUB:')) {
        (ERRANDS[m.id] || []).forEach((er) => {
          if (!reach(er.x, er.y)) issues.push(`${label} errand ${er.id} unreachable`);
        });
      }
      (m.npcs || []).forEach((n) => {
        if (isPointBlocked(n.x, n.y, 14, m)) issues.push(`${label} npc ${n.id} spawn blocked`);
        n.waypoints.forEach((w, wi) => { if (isPointBlocked(w.x, w.y, 14, m)) issues.push(`${label} npc ${n.id} wp#${wi} blocked`); });
      });
    }
    const summary = issues.length ? `FAIL(${issues.length}): ${issues.join(' | ')}` : `PASS(${all.length} maps, 0 issues)`;
    document.body.setAttribute('data-audit', summary);
    if (issues.length) console.warn('[MAP AUDIT]', summary);
    const badge = document.createElement('div');
    badge.id = 'audit-badge';
    badge.textContent = `AUDIT: ${summary}`;
    badge.style.cssText = 'position:fixed;bottom:6px;left:6px;z-index:9999;background:#000;color:#0f0;font:700 11px monospace;padding:4px 8px;border:1px solid #0f0;max-width:90vw;';
    if (issues.length) { badge.style.color = '#ff6b6b'; badge.style.borderColor = '#ff6b6b'; }
    document.body.appendChild(badge);
    return summary;
  }

  function init(callbacks) {
    hooks = callbacks || {};
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d', { alpha: false });
    miniCanvas = document.getElementById('minimap-canvas');
    miniCtx = miniCanvas ? miniCanvas.getContext('2d') : null;
    resize();
    window.addEventListener('resize', resize);

    window.addEventListener('keydown', (e) => {
      AUDIO.unlock();
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
      keys[e.code] = true;

      if (e.code === 'Tab' && (mode === 'playing' || mode === 'phone')) {
        if (hooks.onTogglePhone) hooks.onTogglePhone();
      } else if (e.code === 'KeyM') {
        AUDIO.setMuted(!AUDIO.isMuted());
        if (hooks.onMuteChange) hooks.onMuteChange(AUDIO.isMuted());
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (mode === 'phone' && hooks.onTogglePhone) hooks.onTogglePhone();
        else if (mode === 'atm' || mode === 'quiz') setMode(prevModeBeforeModal || 'playing');
        else if (mode === 'playing') setMode('paused');
        else if (mode === 'paused') setMode('playing');
      } else if (e.code === 'KeyF' && mode === 'playing') {
        tossCap();
      } else if (mode === 'cutscene' && (e.code === 'Space' || e.code === 'Enter')) {
        if (hooks.onCutsceneAdvance) hooks.onCutsceneAdvance();
      } else if (mode === 'caught') {
        if (e.code === 'KeyA' || e.code === 'ArrowLeft') handleEncoreInput(0);
        else if (e.code === 'KeyW' || e.code === 'ArrowUp') handleEncoreInput(1);
        else if (e.code === 'KeyD' || e.code === 'ArrowRight') handleEncoreInput(2);
        else if (e.code === 'KeyS' || e.code === 'ArrowDown') handleEncoreInput(3);
        else if (e.code === 'Space') handleEncoreInput(-1);
      }
    });

    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    window.addEventListener('blur', () => { Object.keys(keys).forEach((k) => { keys[k] = false; }); mouse.rightDown = false; });

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.inside = true;
    });
    canvas.addEventListener('mouseleave', () => { mouse.inside = false; mouse.rightDown = false; });
    canvas.addEventListener('pointerdown', (e) => {
      AUDIO.unlock();
      if (e.pointerType !== 'mouse') return; // Touch uses dedicated CAP button — never waste caps on accidental taps!
      if (e.button === 2) { mouse.rightDown = true; return; }
      if (mode === 'playing' && !isHub && e.button === 0) {
        const r = canvas.getBoundingClientRect();
        const wx = (e.clientX - r.left - viewW / 2) / cam.zoom + cam.x;
        const wy = (e.clientY - r.top - viewH / 2) / cam.zoom + cam.y;
        tossCap(wx, wy);
      }
    });
    window.addEventListener('pointerup', (e) => { if (e.button === 2) mouse.rightDown = false; });

    if (location.search.includes('audit=1')) auditAllMaps();

    loadHub('lagos', 'title');
    requestAnimationFrame(loop);
  }

  function isInsideRoom(x, y) {
    for (const rm of rooms) if (x >= rm.x && x <= rm.x + rm.w && y >= rm.y && y <= rm.y + rm.h) return true;
    // Also treat supermarket / tiled building interiors as roofed during rain
    if (!isHub) {
      for (let i = map.zones.length - 1; i >= 0; i--) {
        const z = map.zones[i];
        if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
          return z.kind === 'tile_market' || z.kind === 'tile_lagos' || z.kind === 'tile_east';
        }
      }
    }
    return false;
  }

  function setWeather(modeStr) {
    weatherMode = modeStr || 'auto';
    if (weatherMode === 'auto') { weatherTimer = 14; activeWeather = 'clear'; }
    else {
      activeWeather = weatherMode;
      if (mode === 'playing') showBanner(activeWeather === 'rain' ? '🌧️ LAGOS RAINSTORM!' : activeWeather === 'harmattan' ? '🌬️ HARMATTAN HAZE!' : '☀️ CLEAR SKIES', 'info', 1.8);
    }
  }

  function setRadio(station) {
    save.radio = station;
    AUDIO.setRadio(station);
    writeSave();
  }

  function markHubVisited(id) {
    save.visitedHubs[id] = true;
    writeSave();
  }

  window.CJ.GAME = {
    init, loadHub, loadStage, setMode, buyUpgrade, setRadio, setWeather, markHubVisited, auditAllMaps,
    handleEncoreInput, doJob, buyPower, buyHousing, depositSavings, withdrawSavings, payOffIou, restEnergy, awardQuizResult,
    getLifeRank, getMaxEnergy, getNetWorth,
    getWeatherMode: () => weatherMode,
    getMode: () => mode,
    getIsHub: () => isHub,
    getHubId: () => currentHubId,
    getStageIndex: () => currentStageIdx,
    getSave: () => save,
    setDanceMove, tossCap, touch
  };
})();
