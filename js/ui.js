window.CJ = window.CJ || {};

(function () {
  const { FOODS, CAST, HUBS, STAGES, UPGRADES, RADIO_STATIONS, JOBS, POWER_TIERS, HOUSING_TIERS, STUDY_QUIZ, getChatThreads } = window.CJ.DATA;
  const ART = window.CJ.ART;
  const AUDIO = window.CJ.AUDIO;
  const GAME = window.CJ.GAME;

  const $ = (id) => document.getElementById(id);

  let cutsceneLines = [];
  let cutsceneIdx = 0;

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function hideAllScreens() {
    ['screen-title', 'screen-stages', 'screen-story', 'screen-cutscene',
     'screen-pause', 'screen-clear', 'screen-caught', 'screen-faint', 'screen-epilogue',
     'screen-phone', 'screen-atm', 'screen-quiz'
    ].forEach((id) => $(id).classList.add('hidden'));
  }

  function updateMuteLabels(muted) {
    $('btn-mute').textContent = muted ? '🔇' : '🔊';
    $('btn-title-mute').textContent = muted ? '🔇 Sound: OFF' : '🔊 Sound: ON';
  }

  function renderWorldMap() {
    const save = GAME.getSave();
    const hubGrid = $('hub-grid');
    hubGrid.innerHTML = '';
    HUBS.forEach((h) => {
      const card = document.createElement('div');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.className = 'hub-card';
      card.innerHTML = `<div><h4>🚶 ${h.title}</h4><p>${h.regionLabel} • Open free-roam lobby</p></div><span class="hub-pill">EXPLORE</span>`;
      const go = () => { AUDIO.unlock(); enterHub(h.id); };
      card.addEventListener('click', go);
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      hubGrid.appendChild(card);
    });

    const grid = $('stage-grid');
    grid.innerHTML = '';
    let totalStars = 0;
    STAGES.forEach((st, idx) => {
      const earned = save.stars[st.id] || 0;
      totalStars += earned;
      const starHtml = [1, 2, 3].map((n) => `<span class="${n <= earned ? '' : 'star-off'}">★</span>`).join('');
      const best = save.bestTime[st.id] ? `Best ${fmtTime(save.bestTime[st.id])}` : st.difficulty;
      const mealTxt = st.quota.meals > 0 ? ` + ${st.quota.meals} Meal${st.quota.meals > 1 ? 's' : ''}` : '';

      const card = document.createElement('div');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.className = `stage-card region-${st.region}`;
      card.innerHTML = `
        <div class="stage-card-top">
          <span class="region-badge ${st.region}">STAGE ${st.number} • ${st.regionLabel}</span>
          <span class="stage-stars">${starHtml}</span>
        </div>
        <h3>${st.title}</h3>
        <p>${st.description}</p>
        <div class="stage-card-meta">
          <span>Goal: ${st.quota.snacks} Snacks${mealTxt}</span>
          <span>${best}</span>
        </div>
      `;
      const launch = () => { AUDIO.unlock(); startStageWithStory(idx); };
      card.addEventListener('click', launch);
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); launch(); } });
      grid.appendChild(card);
    });

    $('total-ledger-summary').textContent = `Stars: ${totalStars} / ${STAGES.length * 3}  •  Cred: ⚡${save.xp || 0}  •  Gbese: ₦${(save.totalIou || 0).toLocaleString()}`;
  }

  function renderCast() {
    const grid = $('cast-grid');
    if (grid.childElementCount > 0) return;
    CAST.forEach((c) => {
      const card = document.createElement('div');
      card.className = 'cast-card';
      const cvs = document.createElement('canvas');
      cvs.width = 96; cvs.height = 96;
      ART.drawPortrait(cvs, c.id, 'calm');
      const info = document.createElement('div');
      info.className = 'cast-info';
      info.innerHTML = `<h4>${c.name}</h4><span class="cast-role">${c.role}</span><p>${c.bio}</p>`;
      card.appendChild(cvs); card.appendChild(info);
      grid.appendChild(card);
    });
  }

  // ---- PHONE APP ----
  function fmtNaira(v) {
    return Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function renderPhone() {
    const save = GAME.getSave();
    const rank = GAME.getLifeRank();
    const maxE = GAME.getMaxEnergy();
    $('phone-cred').textContent = `⚡ ${save.xp || 0}`;

    // Life (Lagos Life Career, Study, Power, Housing & Weather!)
    const lifeEl = $('pt-life');
    if (lifeEl) {
      const wm = GAME.getWeatherMode();
      const jobsHtml = JOBS.map((j) => {
        const ok = (save.intel || 1) >= j.reqInt && (save.hustle || 1) >= j.reqHustle && (save.power || 0) >= j.reqPower;
        const payMult = 1 + ((save.power || 0) >= 3 ? 0.28 : (save.power || 0) >= 2 ? 0.12 : 0) + ((save.housing || 0) >= 2 ? 0.15 : 0);
        const pay = Math.round(j.pay * payMult);
        return `<div class="job-card ${ok ? '' : 'locked'}">
          <div class="job-info">
            <h4>${j.name}</h4>
            <p>${j.desc}</p>
            <div class="job-req">INT ${j.reqInt} • HST ${j.reqHustle}${j.reqPower ? ` • PWR ${j.reqPower}` : ''} • -${j.energy}E</div>
          </div>
          <div style="text-align:right">
            <div class="job-pay">+₦${pay.toLocaleString()}</div>
            <button class="btn-perk" data-job="${j.id}" ${ok && (save.energy ?? 100) >= Math.round(j.energy * ((save.power || 0) >= 1 ? 0.9 : 1)) ? '' : 'disabled'}>WORK</button>
          </div>
        </div>`;
      }).join('');

      const pwrNext = POWER_TIERS[(save.power || 0) + 1];
      const hsgNext = HOUSING_TIERS[(save.housing || 0) + 1];
      const pwrCur = POWER_TIERS[save.power || 0];
      const hsgCur = HOUSING_TIERS[save.housing || 0];

      lifeEl.innerHTML = `
        <div class="life-summary">
          <div class="life-top">
            <span class="life-bank">₦${fmtNaira(save.bank)}</span>
            <span class="life-rank">${rank.title}</span>
          </div>
          <div class="life-stats">
            <span>🧠 INT ${save.intel || 1}</span>
            <span>💼 HST ${save.hustle || 1}</span>
            <span>⚡ E ${Math.round(save.energy ?? 100)}/${maxE}</span>
            <span>⭐ REP ${save.rep || 0}</span>
          </div>
          <div class="life-quick-row">
            <button class="btn btn-secondary btn-sm" id="btn-life-study">📚 Study Quiz</button>
            <button class="btn btn-ghost btn-sm" id="btn-life-rest">🛏️ Rest (+Day)</button>
          </div>
        </div>
        <div class="life-section-title">WEATHER CONTROL</div>
        <div class="weather-row">
          ${[['auto','Auto'],['clear','☀️ Clear'],['rain','🌧️ Rain'],['harmattan','🌬️ Haze']].map(([id,lbl]) => `<button class="wbtn ${wm===id?'active':''}" data-w="${id}">${lbl}</button>`).join('')}
        </div>
        <div class="life-section-title">UPGRADE YOUR LIFE</div>
        <div class="job-card">
          <div class="job-info"><h4>⚡ ${pwrCur.name}</h4><p>${pwrNext ? `Next: ${pwrNext.name} (${pwrNext.bonus})` : 'Max Power! 24/7 Solar!'}</p></div>
          ${pwrNext ? `<button class="btn-perk" id="btn-buy-pwr" ${(save.bank||0)>=pwrNext.cost?'':'disabled'}>₦${pwrNext.cost.toLocaleString()}</button>` : '<span class="job-pay">MAX</span>'}
        </div>
        <div class="job-card">
          <div class="job-info"><h4>🏠 ${hsgCur.name}</h4><p>${hsgNext ? `Next: ${hsgNext.name} (${hsgNext.bonus})` : 'Max Luxury! GRA Odogwu!'}</p></div>
          ${hsgNext ? `<button class="btn-perk" id="btn-buy-hsg" ${(save.bank||0)>=hsgNext.cost?'':'disabled'}>₦${hsgNext.cost.toLocaleString()}</button>` : '<span class="job-pay">MAX</span>'}
        </div>
        <div class="life-section-title">CAREERS &amp; CAMPUS GIGS (DAY ${save.day || 1})</div>
        ${jobsHtml}
      `;
      lifeEl.querySelector('#btn-life-study').addEventListener('click', () => { openQuiz(); GAME.setMode('quiz'); });
      lifeEl.querySelector('#btn-life-rest').addEventListener('click', () => { GAME.restEnergy(); renderPhone(); });
      lifeEl.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => { GAME.setWeather(b.dataset.w); renderPhone(); }));
      lifeEl.querySelectorAll('[data-job]').forEach((b) => b.addEventListener('click', () => {
        const res = GAME.doJob(b.dataset.job);
        if (!res.ok) alert(res.msg);
        renderPhone();
      }));
      lifeEl.querySelector('#btn-buy-pwr')?.addEventListener('click', () => { if (GAME.buyPower((save.power || 0) + 1)) renderPhone(); });
      lifeEl.querySelector('#btn-buy-hsg')?.addEventListener('click', () => { if (GAME.buyHousing((save.housing || 0) + 1)) renderPhone(); });
    }

    // Chats
    const chatsEl = $('pt-chats');
    chatsEl.innerHTML = '';
    getChatThreads(save).forEach((th) => {
      const box = document.createElement('div');
      box.className = 'chat-thread';
      box.innerHTML = `<div class="chat-thread-head">${th.name}</div>` +
        th.messages.map((m) => `<div class="chat-msg ${m.from === 'You' ? 'me' : ''}">${m.text}</div>`).join('');
      chatsEl.appendChild(box);
    });

    // Perks
    const perksEl = $('pt-perks');
    perksEl.innerHTML = '';
    UPGRADES.forEach((u) => {
      const lv = save.perks[u.id] || 0;
      const maxed = lv >= u.costs.length;
      const cost = maxed ? 0 : u.costs[lv];
      const canBuy = !maxed && (save.xp || 0) >= cost;
      const card = document.createElement('div');
      card.className = 'perk-card';
      const pips = u.costs.map((_, i) => `<span class="perk-pip ${i < lv ? 'on' : ''}"></span>`).join('');
      card.innerHTML = `
        <span class="perk-icon">${u.icon}</span>
        <div class="perk-info">
          <h4>${u.name}</h4>
          <p>${u.desc}</p>
          <div class="perk-pips">${pips}</div>
        </div>
        <button class="btn-perk" ${canBuy ? '' : 'disabled'}>${maxed ? 'MAX' : `⚡${cost}`}</button>
      `;
      card.querySelector('.btn-perk').addEventListener('click', () => {
        if (GAME.buyUpgrade(u.id)) renderPhone();
      });
      perksEl.appendChild(card);
    });

    // Radio
    const radioEl = $('pt-radio');
    radioEl.innerHTML = '';
    const active = save.radio || 'auto';
    RADIO_STATIONS.forEach((st) => {
      const card = document.createElement('div');
      card.className = `radio-card ${st.id === active ? 'active' : ''}`;
      card.innerHTML = `<div><h4>${st.name}</h4><p>${st.vibe}</p></div><span>${st.id === active ? '▶ ON' : 'TUNE'}</span>`;
      card.addEventListener('click', () => {
        AUDIO.unlock();
        GAME.setRadio(st.id);
        renderPhone();
      });
      radioEl.appendChild(card);
    });

    // Lifetime IOU Ledger
    const iouEl = $('pt-iou');
    const hist = save.lootHistory || {};
    const rows = Object.keys(hist).map((id) => {
      const f = FOODS[id];
      if (!f) return '';
      return `<div class="receipt-row"><span>${f.name} ×${hist[id]}</span><span>₦${(f.price * hist[id]).toLocaleString()}</span></div>`;
    }).filter(Boolean).join('');
    iouEl.innerHTML = `
      <div class="receipt-box">
        <div class="receipt-head"><span>MY SECRET GBESE BOOK</span><span>PAY ×2</span></div>
        <div class="receipt-items" style="max-height:260px">${rows || '<div class="receipt-row"><span>Zero gbese! Clean record!</span><span>₦0</span></div>'}</div>
        <div class="receipt-total"><span>TOTAL GBESE</span><span>₦${(save.totalIou || 0).toLocaleString()}</span></div>
        <div class="receipt-row" style="margin-top:4px;font-weight:700"><span>PAYDAY GOAL (×2)</span><span>₦${((save.totalIou || 0) * 2).toLocaleString()}</span></div>
      </div>
    `;
  }

  function renderAtm() {
    const save = GAME.getSave();
    const rank = GAME.getLifeRank();
    $('atm-balance').textContent = `₦${(save.bank || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    $('atm-savings').textContent = `₦${(save.savings || 0).toLocaleString()}`;
    $('atm-rank').textContent = `Rank: ${rank.title} • Net Worth ₦${GAME.getNetWorth().toLocaleString()}`;
    $('atm-note').textContent = rank.atmNote;
    const iou = save.totalIou || 0;
    const iouBtn = $('btn-atm-iou');
    iouBtn.textContent = iou > 0 ? `Clear Gbese (₦${iou.toLocaleString()})` : 'No Gbese Left ✓';
    iouBtn.disabled = iou <= 0 || (save.bank || 0) <= 0;
    $('btn-atm-dep').disabled = (save.bank || 0) < 20;
    $('btn-atm-wd').disabled = (save.savings || 0) <= 0;
    $('atm-log').innerHTML = (save.ledgerLog || []).map((r) =>
      `<div class="atm-row ${r.type === 'CR' ? 'cr' : 'dr'}"><span>${r.label}</span><span>${r.type === 'CR' ? '+' : '-'}₦${r.amount.toLocaleString()}</span></div>`
    ).join('') || '<div class="atm-row"><span>No alerts yet</span><span>—</span></div>';
  }

  let quizPtr = Math.floor(Math.random() * STUDY_QUIZ.length);
  function openQuiz() {
    const q = STUDY_QUIZ[quizPtr % STUDY_QUIZ.length];
    quizPtr += 1;
    $('quiz-q').textContent = q.q;
    const opts = $('quiz-opts');
    opts.innerHTML = '';
    q.opts.forEach((txt, i) => {
      const b = document.createElement('button');
      b.className = 'btn btn-secondary';
      b.textContent = txt;
      b.addEventListener('click', () => {
        GAME.awardQuizResult(i === q.ans);
        GAME.setMode('playing');
      });
      opts.appendChild(b);
    });
  }

  function renderEncore(enc) {
    const box = $('encore-box');
    if (!box) return;
    if (!enc || !enc.active) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    $('encore-score').textContent = `${enc.hits}/${enc.needed} Hits • ${Math.max(0, enc.maxMisses - enc.misses)} Lives`;
    $('encore-feedback').textContent = enc.feedbackTimer > 0 ? enc.feedback : 'Hit A / W / D / S (or SPACE) in the gold zone!';
    $('encore-beats').innerHTML = enc.beats.map((b) => `<div class="encore-beat" style="left:${(b.pos * 100).toFixed(1)}%">${b.key}</div>`).join('');
  }

  function togglePhone() {
    AUDIO.unlock();
    const m = GAME.getMode();
    if (m === 'playing') {
      AUDIO.sfx.phone();
      $('phone-dot').classList.add('read');
      renderPhone();
      GAME.setMode('phone');
    } else if (m === 'phone') {
      GAME.setMode('playing');
    }
  }

  // ---- FLOW ----
  function enterHub(hubId) {
    hideAllScreens();
    const save = GAME.getSave();
    const h = HUBS.find((x) => x.id === hubId) || HUBS[0];
    const firstTime = !save.visitedHubs[h.id];
    GAME.loadHub(h.id, firstTime && h.dialogue ? 'cutscene' : 'playing');
    if (firstTime) {
      GAME.markHubVisited(h.id);
      if (h.dialogue) {
        cutsceneLines = h.dialogue; cutsceneIdx = 0;
        $('cutscene-stage-tag').textContent = `${h.regionLabel} • OPEN LOBBY`;
        showCutsceneLine();
      }
    }
  }

  function startStageWithStory(idx) {
    hideAllScreens();
    GAME.loadStage(idx, 'cutscene');
    const st = STAGES[idx];
    cutsceneLines = st.dialogue || [];
    cutsceneIdx = 0;
    $('cutscene-stage-tag').textContent = `STAGE ${st.number} • ${st.location.toUpperCase()}`;
    if (cutsceneLines.length) showCutsceneLine();
    else GAME.setMode('playing');
  }

  function showCutsceneLine() {
    const line = cutsceneLines[cutsceneIdx];
    if (!line) { GAME.setMode('playing'); return; }
    $('cutscene-speaker').textContent = line.name;
    $('cutscene-role').textContent = line.role;
    $('cutscene-line').textContent = line.text;
    ART.drawPortrait($('cutscene-portrait'), line.speaker, line.speaker === 'chidi' && cutsceneIdx === 0 ? 'sweat' : 'calm');
    $('btn-cutscene-next').textContent = cutsceneIdx === cutsceneLines.length - 1 ? "Let's Go! ▶" : 'Next ▸';
    $('cutscene-dots').innerHTML = cutsceneLines.map((_, i) => `<span class="cutscene-dot ${i === cutsceneIdx ? 'active' : ''}"></span>`).join('');
  }

  function advanceCutscene() {
    cutsceneIdx += 1;
    if (cutsceneIdx >= cutsceneLines.length) GAME.setMode('playing');
    else showCutsceneLine();
  }

  function showEpilogue() {
    GAME.setMode('epilogue');
    hideAllScreens();
    const save = GAME.getSave();
    const totalStars = Object.values(save.stars || {}).reduce((a, b) => a + b, 0);
    ART.drawPortrait($('epilogue-portrait'), 'chidi', 'grad');
    $('epilogue-stats').innerHTML = `
      <span>STARS: ${totalStars} / ${STAGES.length * 3}</span>
      <span>PAID ×2: ₦${((save.totalIou || 0) * 2).toLocaleString()}</span>
      <span>DIGNITY: 100%</span>
    `;
    $('screen-epilogue').classList.remove('hidden');
  }

  function bindTouchControls() {
    window.addEventListener('touchstart', () => {
      if (window.innerWidth <= 1180) document.body.classList.add('is-touch');
    }, { once: true, passive: true });

    const zone = $('joystick-zone');
    const knob = $('joystick-knob');
    if (!zone) return;
    let activeId = null;
    const maxR = 34;
    const updateStick = (cx0, cy0) => {
      const r = zone.getBoundingClientRect();
      let dx = cx0 - (r.left + r.width / 2), dy = cy0 - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      GAME.touch.dx = dx / maxR; GAME.touch.dy = dy / maxR;
    };
    const resetStick = () => { activeId = null; knob.style.transform = 'translate(-50%, -50%)'; GAME.touch.dx = 0; GAME.touch.dy = 0; };
    zone.addEventListener('touchstart', (e) => { e.preventDefault(); AUDIO.unlock(); if (activeId === null && e.changedTouches[0]) { activeId = e.changedTouches[0].identifier; updateStick(e.changedTouches[0].clientX, e.changedTouches[0].clientY); } }, { passive: false });
    zone.addEventListener('touchmove', (e) => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === activeId) updateStick(t.clientX, t.clientY); }, { passive: false });
    zone.addEventListener('touchend', resetStick);
    zone.addEventListener('touchcancel', resetStick);

    const holdBtn = (id, prop) => {
      const el = $(id); if (!el) return;
      const set = (v) => (e) => { e.preventDefault(); AUDIO.unlock(); GAME.touch[prop] = v; el.classList.toggle('active', v); };
      el.addEventListener('touchstart', set(true), { passive: false });
      el.addEventListener('touchend', set(false), { passive: false });
      el.addEventListener('touchcancel', set(false), { passive: false });
    };
    holdBtn('tbtn-grab', 'grab');
    holdBtn('tbtn-sneak', 'sneak');
    holdBtn('tbtn-sprint', 'sprint');
    holdBtn('tbtn-book', 'book');
    holdBtn('tbtn-scout', 'scout');
    $('tbtn-toss')?.addEventListener('touchstart', (e) => { e.preventDefault(); AUDIO.unlock(); GAME.tossCap(); }, { passive: false });
    $('tbtn-phone')?.addEventListener('touchstart', (e) => { e.preventDefault(); togglePhone(); }, { passive: false });
  }

  function init() {
    $('btn-play').addEventListener('click', () => { AUDIO.unlock(); enterHub('lagos'); });
    $('btn-stages').addEventListener('click', () => { renderWorldMap(); $('screen-stages').classList.remove('hidden'); });
    $('btn-story').addEventListener('click', () => { renderCast(); $('screen-story').classList.remove('hidden'); });
    $('btn-title-mute').addEventListener('click', () => { AUDIO.unlock(); AUDIO.setMuted(!AUDIO.isMuted()); updateMuteLabels(AUDIO.isMuted()); });

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.close;
        $(target).classList.add('hidden');
        if (target === 'screen-stages' && GAME.getMode() === 'paused') $('screen-pause').classList.remove('hidden');
        else if (target === 'screen-stages' && GAME.getMode() === 'epilogue') $('screen-epilogue').classList.remove('hidden');
      });
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active'); $(btn.dataset.tab).classList.add('active');
      });
    });

    // Phone tabs
    const pTitles = { 'pt-life': 'Lagos Life & Gigs', 'pt-chats': 'CampusChat', 'pt-perks': 'Hustle Perks', 'pt-radio': 'Campus FM', 'pt-iou': 'My Gbese Book' };
    $('phone-title').textContent = pTitles['pt-life'];
    document.querySelectorAll('.ptab').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.ptab').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.ppane').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active'); $(btn.dataset.ptab).classList.add('active');
        $('phone-title').textContent = pTitles[btn.dataset.ptab] || 'Phone';
      });
    });
    $('btn-phone').addEventListener('click', togglePhone);
    $('btn-phone-close').addEventListener('click', togglePhone);

    $('btn-cutscene-next').addEventListener('click', advanceCutscene);
    $('btn-cutscene-skip').addEventListener('click', () => GAME.setMode('playing'));

    $('btn-mute').addEventListener('click', () => { AUDIO.unlock(); AUDIO.setMuted(!AUDIO.isMuted()); updateMuteLabels(AUDIO.isMuted()); });
    $('btn-pause').addEventListener('click', () => { if (GAME.getMode() === 'playing') GAME.setMode('paused'); });

    $('btn-resume').addEventListener('click', () => GAME.setMode('playing'));
    $('btn-phone-pause').addEventListener('click', () => { renderPhone(); GAME.setMode('phone'); });
    $('btn-restart-pause').addEventListener('click', () => {
      if (GAME.getIsHub()) GAME.loadHub(GAME.getHubId(), 'playing');
      else GAME.loadStage(GAME.getStageIndex(), 'playing');
    });
    $('btn-hub-pause').addEventListener('click', () => enterHub(GAME.getHubId()));
    $('btn-stages-pause').addEventListener('click', () => { renderWorldMap(); $('screen-pause').classList.add('hidden'); $('screen-stages').classList.remove('hidden'); });
    $('btn-menu-pause').addEventListener('click', () => GAME.loadHub('lagos', 'title'));

    $('btn-atm-close').addEventListener('click', () => GAME.setMode('playing'));
    $('btn-atm-dep').addEventListener('click', () => { GAME.depositSavings(Math.floor((GAME.getSave().bank || 0) * 0.5)); renderAtm(); });
    $('btn-atm-wd').addEventListener('click', () => { GAME.withdrawSavings(GAME.getSave().savings || 0); renderAtm(); });
    $('btn-atm-iou').addEventListener('click', () => { const s = GAME.getSave(); GAME.payOffIou(Math.min(s.bank || 0, s.totalIou || 0)); renderAtm(); });
    $('btn-quiz-close').addEventListener('click', () => GAME.setMode('playing'));

    document.querySelectorAll('.btn-dance').forEach((btn) => btn.addEventListener('click', () => GAME.handleEncoreInput(Number(btn.dataset.move))));
    $('btn-caught-retry').addEventListener('click', () => GAME.loadStage(GAME.getStageIndex(), 'playing'));
    $('btn-caught-hub').addEventListener('click', () => enterHub(GAME.getHubId()));
    $('btn-caught-stages').addEventListener('click', () => { renderWorldMap(); $('screen-stages').classList.remove('hidden'); });

    $('btn-faint-retry').addEventListener('click', () => GAME.loadStage(GAME.getStageIndex(), 'playing'));
    $('btn-faint-hub').addEventListener('click', () => enterHub(GAME.getHubId()));

    $('btn-clear-replay').addEventListener('click', () => GAME.loadStage(GAME.getStageIndex(), 'playing'));
    $('btn-clear-hub').addEventListener('click', () => enterHub(GAME.getHubId()));
    $('btn-clear-next').addEventListener('click', () => {
      const next = GAME.getStageIndex() + 1;
      if (next === 3) enterHub('east'); // Seamless ride to the East Hub after Lagos!
      else if (next < STAGES.length) startStageWithStory(next);
      else showEpilogue();
    });

    $('btn-epi-stages').addEventListener('click', () => { $('screen-epilogue').classList.add('hidden'); renderWorldMap(); $('screen-stages').classList.remove('hidden'); });
    $('btn-epi-menu').addEventListener('click', () => GAME.loadHub('lagos', 'title'));

    bindTouchControls();

    GAME.init({
      onStageLoaded(m, hub) {
        const rb = $('hud-region');
        rb.textContent = hub ? m.regionLabel : `S${m.number} • ${m.regionLabel}`;
        rb.className = `region-badge ${m.region}`;
        $('hud-stage-name').textContent = m.title;
        $('pause-stage-label').textContent = hub ? `${m.title} (Open Campus Lobby)` : `Stage ${m.number}: ${m.title} (${m.location})`;
        $('btn-hub-pause').classList.toggle('hidden', hub);
        $('pill-book').classList.toggle('hidden', hub);
        $('pill-toss').classList.toggle('hidden', hub);
        ART.drawPortrait($('hud-portrait'), 'chidi', hub ? 'happy' : 'calm');
      },
      onModeChange(m) {
        hideAllScreens();
        $('hud').classList.toggle('hidden', m !== 'playing');
        if (m === 'title') $('screen-title').classList.remove('hidden');
        else if (m === 'cutscene') $('screen-cutscene').classList.remove('hidden');
        else if (m === 'paused') $('screen-pause').classList.remove('hidden');
        else if (m === 'phone') $('screen-phone').classList.remove('hidden');
        else if (m === 'atm') $('screen-atm').classList.remove('hidden');
        else if (m === 'quiz') $('screen-quiz').classList.remove('hidden');
        else if (m === 'caught') $('screen-caught').classList.remove('hidden');
        else if (m === 'faint') $('screen-faint').classList.remove('hidden');
        else if (m === 'clear') $('screen-clear').classList.remove('hidden');
      },
      onHud({ player, run, map, isHub, save, heat, heatCooling, blackoutTimer, scouting, quotaReady, activeWeather, activeErrand, lifeRank, nearestItem, nearestPortal, nearestBreaker, nearestInteract, nearestDisguise, nearestDoor, mood, moodChanged, anyAlert, anySusp }) {
        if (moodChanged) ART.drawPortrait($('hud-portrait'), 'chidi', mood);
        $('hud-portrait-ring').className = 'portrait-ring' + (anyAlert ? ' danger' : anySusp ? ' warn' : player.hidden ? ' hidden-mode' : '');

        const hp = Math.round(player.hunger);
        $('hunger-fill').style.width = `${hp}%`;
        $('hunger-num').textContent = isHub ? 'SAFE' : `${hp}%`;
        document.querySelector('.bar-hunger').classList.toggle('low', !isHub && hp <= 25);

        $('stamina-fill').style.width = `${Math.round(player.stamina)}%`;
        $('status-tag').textContent = anyAlert ? 'RUN!' : player.hidden ? 'HIDDEN' : player.reading ? 'BOOK' : player.crouch ? 'SNEAK' : player.sprint ? 'JAPA' : isHub ? 'ROAM' : 'OK';
        $('hud-bank').textContent = `₦${fmtNaira(save.bank)}`;
        $('hud-cred').textContent = `⚡ ${save.xp || 0}`;
        $('hud-int').textContent = `🧠${save.intel || 1}`;
        const dgEl = $('hud-disguise');
        dgEl.classList.toggle('hidden', !player.disguise);
        dgEl.className = 'disguise-badge' + (!player.disguise ? ' hidden' : player.disguiseBlown ? ' blown' : '');
        dgEl.textContent = player.disguiseBlown ? '👔 BLOWN' : '👔 STAFF';
        const wEl = $('hud-weather');
        wEl.classList.toggle('hidden', activeWeather === 'clear');
        if (activeWeather !== 'clear') wEl.textContent = activeWeather === 'rain' ? '🌧️ RAIN' : '🌬️ HAZE';
        $('hud-scout').classList.toggle('hidden', !scouting);
        $('hud-blackout').classList.toggle('hidden', blackoutTimer <= 0);
        if (blackoutTimer > 0) $('hud-blackout').textContent = `⚡ NEPA ${Math.ceil(blackoutTimer)}s`;

        const hs = $('heat-stars');
        hs.classList.toggle('hidden', isHub || heat === 0);
        hs.className = 'heat-stars' + (isHub || heat === 0 ? ' hidden' : heatCooling ? ' cooling' : heat >= 3 ? ' hot' : '');
        Array.from(hs.children).forEach((el, i) => el.classList.toggle('on', i < heat));

        const obj = $('hud-objective');
        if (isHub) {
          obj.classList.remove('ready-japa');
          $('hud-iou').textContent = lifeRank ? lifeRank.title.toUpperCase() : 'OPEN LOBBY';
          if (activeErrand) {
            $('hud-tasks').innerHTML = `<span class="task-chip japa-now">${activeErrand.icon} ${activeErrand.title} • ${Math.ceil(activeErrand.timeLeft)}s</span>`;
          } else {
            $('hud-tasks').innerHTML = `<span class="task-chip">Roam, study 📚, run 📦 errands, or press <strong>E</strong> at a venue</span>`;
          }
        } else {
          $('hud-iou').textContent = `GBESE ₦${run.iou.toLocaleString()}`;
          obj.classList.toggle('ready-japa', quotaReady);
          if (quotaReady) {
            $('hud-tasks').innerHTML = `<span class="task-chip japa-now">➜ JAPA TO ${map.exit.label}!</span>`;
          } else {
            let html = `<span class="task-chip ${run.snacks >= map.quota.snacks ? 'done' : ''}">🥨 ${Math.min(run.snacks, map.quota.snacks)}/${map.quota.snacks}</span>`;
            if (map.quota.meals > 0) {
              html += `<span class="task-chip ${run.meals >= map.quota.meals ? 'done' : ''}">🍛 ${Math.min(run.meals, map.quota.meals)}/${map.quota.meals}</span>`;
            }
            if (map.sideGoal) {
              html += `<span class="task-chip ${run.sideDone ? 'done' : ''}">★ ${run.sideDone ? 'Bonus Done!' : map.sideGoal.text}</span>`;
            }
            $('hud-tasks').innerHTML = html;
          }
        }

        $('caps-count').textContent = player.caps;
        const tc = $('tcaps-count'); if (tc) tc.textContent = player.caps;
        const canAffordNearest = nearestItem && (save.bank || 0) >= FOODS[nearestItem.food].price;
        $('pill-grab').classList.toggle('ready', !!(nearestItem || nearestPortal || nearestBreaker || nearestInteract || nearestDisguise || nearestDoor));
        $('pill-grab').classList.toggle('active', player.eating);
        $('pill-buy').classList.toggle('ready', !!canAffordNearest);
        $('pill-buy').classList.toggle('hidden', isHub);
        $('pill-sneak').classList.toggle('active', player.crouch);
        $('pill-sprint').classList.toggle('active', player.sprint);
        $('pill-book').classList.toggle('active', player.reading);
        $('pill-scout').classList.toggle('active', scouting);
        $('pill-toss').classList.toggle('empty', player.caps <= 0);

        const prompt = $('context-prompt');
        if (nearestPortal) {
          prompt.innerHTML = `<kbd>E</kbd> <strong>${nearestPortal.title}</strong> (${nearestPortal.label})`;
          prompt.classList.remove('hidden');
        } else if (nearestDisguise) {
          prompt.innerHTML = `<kbd>E</kbd> 👔 Wear <strong>${nearestDisguise.label}</strong> (fools staff!)`;
          prompt.classList.remove('hidden');
        } else if (nearestBreaker) {
          prompt.innerHTML = `<kbd>E</kbd> ⚡ <strong>${nearestBreaker.label}</strong> (DOWN NEPA!)`;
          prompt.classList.remove('hidden');
        } else if (nearestDoor) {
          prompt.innerHTML = `<kbd>E</kbd> Open Door`;
          prompt.classList.remove('hidden');
        } else if (nearestInteract) {
          prompt.innerHTML = `<kbd>E</kbd> <strong>${nearestInteract.label}</strong>`;
          prompt.classList.remove('hidden');
        } else if (nearestItem) {
          const def = FOODS[nearestItem.food];
          const buyTag = canAffordNearest ? ` &nbsp;•&nbsp; <kbd>B</kbd> <strong style="color:#6bffb8">BUY ₦${def.price.toLocaleString()} (LEGAL)</strong>` : '';
          prompt.innerHTML = (def.kind === 'meal'
            ? `<kbd>HOLD E</kbd> Sneak-Eat <strong>${def.name}</strong>`
            : `<kbd>E</kbd> Snatch <strong>${def.name}</strong>`) + buyTag;
          prompt.classList.remove('hidden');
        } else if (player.inCover && !player.hidden) {
          prompt.innerHTML = `<kbd>SPACE</kbd> Crouch to hide inside cover`;
          prompt.classList.remove('hidden');
        } else {
          prompt.classList.add('hidden');
        }
      },
      onBanner(text, kind) {
        const el = $('alert-banner');
        if (!text) { el.classList.add('hidden'); return; }
        el.textContent = text;
        el.className = `alert-banner ${kind || 'info'}`;
      },
      onSubtitle(speaker, text) {
        const el = $('subtitle-toast');
        if (!text) { el.classList.add('hidden'); return; }
        $('sub-speaker').textContent = speaker || 'Chidi';
        $('sub-text').textContent = text;
        el.classList.remove('hidden');
      },
      onCaught(info, enc) {
        $('phone-dot').classList.remove('read');
        $('caught-sub').textContent = `${info.catcher} caught you! Campus Gist TV is live with ${info.viewers.toLocaleString()} viewers.`;
        document.querySelectorAll('.btn-dance').forEach((b) => b.classList.toggle('active', Number(b.dataset.move) === 0));
        renderEncore(enc);
      },
      onEncoreUpdate: renderEncore,
      onEncoreEnd() {
        $('encore-box').classList.add('hidden');
      },
      onOpenAtm: renderAtm,
      onOpenQuiz: openQuiz,
      onDanceMove(m) {
        document.querySelectorAll('.btn-dance').forEach((b) => b.classList.toggle('active', Number(b.dataset.move) === m));
      },
      onClear(res) {
        $('phone-dot').classList.remove('read');
        $('clear-eyebrow').textContent = `STAGE ${res.stage.number} CLEARED • ${res.stage.regionLabel}`;
        $('clear-title').textContent = res.isFinal ? 'Exam Eve Conquered!' : 'Belly Full, Dignity Intact!';
        $('clear-stars').innerHTML = [1, 2, 3].map((n) => `<span class="${n <= res.stars ? 'star-on' : 'star-off'}">★</span>`).join('');
        $('clear-rank').textContent = res.rank;
        $('clear-xp').textContent = `+${res.earnedXp} CRED`;
        $('receipt-time').textContent = fmtTime(res.run.elapsed);
        $('receipt-items').innerHTML = res.run.loot.map((f) => `<div class="receipt-row"><span>${f.name}${f.paid ? ' (PAID ✓)' : ''}</span><span>${f.paid ? '₦0' : '₦' + f.price.toLocaleString()}</span></div>`).join('');
        $('receipt-total-val').textContent = `₦${res.run.iou.toLocaleString()}`;
        $('star-breakdown').innerHTML = `
          <span class="sb-item earned">★ Escaped Uncaught</span>
          <span class="sb-item ${res.ghost ? 'earned' : ''}">${res.ghost ? '★' : '☆'} Zero Alerts</span>
          <span class="sb-item ${res.totalBonus || res.fast ? 'earned' : ''}">${res.totalBonus || res.fast ? '★' : '☆'} Bonus or &le;${res.stage.parTime}s</span>
          ${res.stage.sideGoal ? `<span class="sb-item ${res.run.sideDone ? 'earned' : ''}">${res.run.sideDone ? '⚡' : '○'} ${res.stage.sideGoal.text}</span>` : ''}
        `;
        $('clear-arc-note').textContent = res.stage.arcNote;
        $('btn-clear-next').textContent = res.isFinal ? 'Read Epilogue ▸' : (res.stage.number === 3 ? 'Ride Bus East ▸' : `Stage ${res.stage.number + 1} ▸`);
      },
      onTogglePhone: togglePhone,
      onLaunchStage: startStageWithStory,
      onTravelHub: enterHub,
      onCutsceneAdvance: advanceCutscene,
      onMuteChange: updateMuteLabels
    });
  }

  window.addEventListener('DOMContentLoaded', init);
})();
