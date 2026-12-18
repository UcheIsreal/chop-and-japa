window.CJ = window.CJ || {};

(function () {
  let ctx = null;
  let muted = false;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let rainGain = null;
  let noiseBuffer = null;

  let mode = 'idle'; // idle | lagos | east | lofi | chase | dance
  let radioStation = 'auto'; // auto | lagos | east | lofi | off
  let stepIndex = 0;
  let nextStepTime = 0;
  let timerId = null;

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.7;
      masterGain.connect(ctx.destination);

      musicGain = ctx.createGain();
      musicGain.gain.value = 0.24;
      musicGain.connect(masterGain);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.55;
      sfxGain.connect(masterGain);

      // Shared white noise buffer for shakers, footsteps, claps
      const len = ctx.sampleRate * 1.2;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

      // Soft continuous tropical rain ambience node (faded via setRainLevel)
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = noiseBuffer;
      rainSrc.loop = true;
      const rainFlt = ctx.createBiquadFilter();
      rainFlt.type = 'lowpass';
      rainFlt.frequency.value = 1350;
      rainGain = ctx.createGain();
      rainGain.gain.value = 0;
      rainSrc.connect(rainFlt);
      rainFlt.connect(rainGain);
      rainGain.connect(masterGain);
      rainSrc.start();

      startScheduler();
      return true;
    } catch {
      return false;
    }
  }

  function unlock() {
    ensureCtx();
  }

  function setMuted(val) {
    muted = !!val;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.7, ctx.currentTime, 0.03);
    }
  }

  function isMuted() {
    return muted;
  }

  function setRainLevel(lvl) {
    if (!rainGain || !ctx) return;
    const v = muted ? 0 : Math.max(0, Math.min(1, lvl)) * 0.14;
    rainGain.gain.setTargetAtTime(v, ctx.currentTime, 0.25);
  }

  function setRadio(station) {
    radioStation = station || 'auto';
  }

  function getRadio() {
    return radioStation;
  }

  function getActiveTrack() {
    if (mode === 'idle' || mode === 'dance') return mode;
    if (radioStation === 'off') return 'idle';
    if (mode === 'chase' && radioStation === 'auto') return 'chase';
    if (radioStation !== 'auto') return radioStation;
    return mode;
  }
  function setMode(newMode) {
    if (mode === newMode) return;
    mode = newMode;
    stepIndex = 0;
    if (ctx) nextStepTime = ctx.currentTime + 0.04;
  }

  function tone(freq, dur, type, vol, dest, time, slideTo) {
    if (!ctx) return;
    const t = time || ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(dest || sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, filterFreq, vol, dest, time, q) {
    if (!ctx || !noiseBuffer) return;
    const t = time || ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(filterFreq || 3000, t);
    flt.Q.value = q || 1.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest || sfxGain);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  // Lighthearted Afrobeat / Highlife 16-step sequencer
  const LAGOS_BASS = [110, 0, 0, 110, 0, 0, 130.8, 0, 146.8, 0, 0, 130.8, 0, 98, 0, 0];
  const LAGOS_PLUCK = [440, 0, 523.3, 0, 0, 659.3, 0, 587.3, 0, 523.3, 440, 0, 392, 0, 523.3, 0];
  const EAST_BASS = [130.8, 0, 0, 164.8, 0, 0, 196, 0, 146.8, 0, 174.6, 0, 196, 0, 164.8, 0];
  const EAST_PLUCK = [523.3, 659.3, 0, 784, 0, 659.3, 587.3, 0, 659.3, 0, 523.3, 587.3, 0, 440, 523.3, 0];
  const CHASE_BASS = [110, 0, 110, 130.8, 0, 146.8, 110, 0, 164.8, 0, 146.8, 130.8, 110, 0, 98, 110];
  const DANCE_LEAD = [523.3, 0, 659.3, 587.3, 0, 784, 0, 659.3, 587.3, 659.3, 523.3, 0, 440, 0, 587.3, 0];
  const DANCE_BASS = [130.8, 0, 196, 0, 146.8, 0, 196, 0, 164.8, 0, 196, 0, 130.8, 0, 98, 0];

  const LOFI_CHORDS = [
    [220, 261.6, 329.6, 392], 0, 0, 0,
    [174.6, 220, 261.6, 329.6], 0, 0, 0,
    [196, 246.9, 293.7, 349.2], 0, 0, 0,
    [164.8, 196, 246.9, 293.7], 0, 0, 0
  ];

  function scheduleStep(s, t) {
    const track = getActiveTrack();
    if (track === 'idle') return;
    if (track === 'lofi') {
      if (s === 0 || s === 8) tone(92, 0.18, 'sine', 0.34, musicGain, t, 44);
      if (s === 4 || s === 12) noise(0.08, 1800, 0.11, musicGain, t, 1.4);
      if (s % 2 === 1) noise(0.03, 5200, 0.03, musicGain, t, 2.8);
      const ch = LOFI_CHORDS[s];
      if (ch) ch.forEach((f) => tone(f, 0.65, 'sine', 0.08, musicGain, t));
      return;
    }
    if (track === 'lagos' || track === 'east') {
      const isEast = track === 'east';
      const bass = isEast ? EAST_BASS[s] : LAGOS_BASS[s];
      const pluck = isEast ? EAST_PLUCK[s] : LAGOS_PLUCK[s];
      // Afrobeat 3-3-4-2-4 kick/shekere bounce
      if (s === 0 || s === 6 || s === 12) {
        tone(118, 0.14, 'sine', 0.42, musicGain, t, 46);
      }
      if (s === 3 || s === 10) {
        // Rim / log drum accent
        tone(isEast ? 310 : 250, 0.08, 'triangle', 0.24, musicGain, t, 140);
      }
      if (s % 2 === 1) {
        noise(0.055, 5800, 0.09, musicGain, t, 2.5);
      } else {
        noise(0.035, 6800, 0.04, musicGain, t, 3.0);
      }
      if (bass) tone(bass, 0.24, 'triangle', 0.28, musicGain, t);
      if (pluck && (s % 4 !== 2 || Math.random() > 0.25)) {
        tone(pluck, isEast ? 0.22 : 0.15, isEast ? 'sine' : 'triangle', 0.14, musicGain, t);
      }
    } else if (track === 'chase') {
      if (s % 4 === 0 || s === 6 || s === 14) {
        tone(138, 0.11, 'sine', 0.5, musicGain, t, 48);
      }
      if (s === 2 || s === 4 || s === 10 || s === 12) {
        tone(340, 0.07, 'triangle', 0.28, musicGain, t, 190);
      }
      noise(0.045, 7200, s % 2 === 1 ? 0.14 : 0.06, musicGain, t, 2.2);
      const b = CHASE_BASS[s];
      if (b) tone(b, 0.13, 'sawtooth', 0.11, musicGain, t);
    } else if (track === 'dance') {
      if (s % 4 === 0) tone(130, 0.13, 'sine', 0.45, musicGain, t, 52);
      if (s % 4 === 2) noise(0.11, 1850, 0.26, musicGain, t, 1.1); // Crowd clap!
      if (s % 2 === 1) noise(0.04, 6200, 0.08, musicGain, t, 2.5);
      if (DANCE_BASS[s]) tone(DANCE_BASS[s], 0.18, 'triangle', 0.3, musicGain, t);
      if (DANCE_LEAD[s]) tone(DANCE_LEAD[s], 0.16, 'square', 0.07, musicGain, t);
    }
  }

  function startScheduler() {
    if (timerId) return;
    nextStepTime = ctx.currentTime + 0.05;
    timerId = setInterval(() => {
      const track = getActiveTrack();
      if (!ctx || muted || track === 'idle') return;
      const bpm = track === 'chase' ? 142 : track === 'dance' ? 124 : track === 'lofi' ? 78 : track === 'east' ? 106 : 108;
      const stepDur = 60 / bpm / 4;
      while (nextStepTime < ctx.currentTime + 0.14) {
        scheduleStep(stepIndex, nextStepTime);
        stepIndex = (stepIndex + 1) % 16;
        nextStepTime += stepDur;
      }
    }, 35);
  }

  // SFX
  const sfx = {
    grab() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(520, 0.08, 'triangle', 0.35, sfxGain, t, 760);
      tone(780, 0.12, 'sine', 0.28, sfxGain, t + 0.06, 1040);
    },
    munch() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      noise(0.07, 1400 + Math.random() * 500, 0.25, sfxGain, t, 1.4);
      tone(220 + Math.random() * 60, 0.05, 'triangle', 0.12, sfxGain, t, 150);
    },
    mealDone() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      [523.3, 659.3, 784, 1046.5].forEach((f, i) => {
        tone(f, 0.18, 'triangle', 0.28, sfxGain, t + i * 0.06);
      });
    },
    clink() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(2850, 0.09, 'sine', 0.32, sfxGain, t, 2400);
      tone(4200, 0.07, 'triangle', 0.18, sfxGain, t);
      tone(3100, 0.07, 'sine', 0.18, sfxGain, t + 0.085, 2700);
    },
    toss() {
      if (!ensureCtx() || muted) return;
      tone(340, 0.11, 'sine', 0.18, sfxGain, ctx.currentTime, 680);
    },
    book() {
      if (!ensureCtx() || muted) return;
      noise(0.09, 2600, 0.18, sfxGain, ctx.currentTime, 1.2);
    },
    step(sprint) {
      if (!ensureCtx() || muted) return;
      noise(0.035, sprint ? 950 : 650, sprint ? 0.11 : 0.04, sfxGain, ctx.currentTime, 1.4);
    },
    suspicious() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(360, 0.14, 'triangle', 0.22, sfxGain, t, 540);
    },
    whistle() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(2200, 0.16, 'sine', 0.28, sfxGain, t, 2650);
      tone(2650, 0.22, 'sine', 0.26, sfxGain, t + 0.14, 2100);
      tone(2400, 0.18, 'triangle', 0.12, sfxGain, t + 0.08, 2750);
    },
    quotaReady() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      [440, 554.4, 659.3, 880].forEach((f, i) => {
        tone(f, 0.22, 'triangle', 0.26, sfxGain, t + i * 0.075);
      });
    },
    win() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      [523.3, 659.3, 784, 659.3, 1046.5].forEach((f, i) => {
        tone(f, 0.26, 'triangle', 0.3, sfxGain, t + i * 0.09);
      });
    },
    caught() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(520, 0.18, 'sawtooth', 0.18, sfxGain, t, 390);
      tone(390, 0.18, 'sawtooth', 0.18, sfxGain, t + 0.17, 290);
      tone(290, 0.34, 'sawtooth', 0.2, sfxGain, t + 0.34, 185);
      // Crowd burst clap
      for (let i = 0; i < 6; i++) {
        noise(0.14, 1400 + i * 180, 0.18, sfxGain, t + 0.2 + i * 0.07, 0.9);
      }
    },
    capPickup() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(1900, 0.07, 'sine', 0.2, sfxGain, t, 2600);
      tone(2600, 0.08, 'sine', 0.18, sfxGain, t + 0.05, 3200);
    },
    danceSwitch() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(420 + Math.random() * 240, 0.1, 'triangle', 0.22, sfxGain, t, 760);
      noise(0.08, 1900, 0.18, sfxGain, t + 0.03, 1.2);
    },
    powerDown() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(280, 0.48, 'sawtooth', 0.2, sfxGain, t, 42);
      tone(160, 0.55, 'triangle', 0.28, sfxGain, t, 32);
    },
    powerUp() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(110, 0.28, 'triangle', 0.22, sfxGain, t, 320);
      tone(440, 0.22, 'sine', 0.2, sfxGain, t + 0.16, 660);
    },
    cctvBeep() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(1680, 0.07, 'square', 0.1, sfxGain, t);
    },
    upgrade() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      [523.3, 659.3, 784, 1046.5].forEach((f, i) => tone(f, 0.18, 'triangle', 0.26, sfxGain, t + i * 0.06));
    },
    phone() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(880, 0.07, 'sine', 0.2, sfxGain, t);
      tone(1174, 0.09, 'sine', 0.2, sfxGain, t + 0.08);
    },
    honk() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(370, 0.14, 'sawtooth', 0.08, sfxGain, t);
      tone(466, 0.14, 'sawtooth', 0.08, sfxGain, t);
    },
    door() {
      if (!ensureCtx() || muted) return;
      noise(0.14, 1100, 0.16, sfxGain, ctx.currentTime, 1.1);
      tone(190, 0.1, 'triangle', 0.12, sfxGain, ctx.currentTime, 260);
    },
    disguise() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      noise(0.14, 2400, 0.18, sfxGain, t, 1.2);
      tone(480, 0.1, 'triangle', 0.22, sfxGain, t + 0.06, 720);
      tone(720, 0.14, 'sine', 0.22, sfxGain, t + 0.14, 960);
    },
    hit() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(660, 0.09, 'triangle', 0.28, sfxGain, t, 990);
      tone(990, 0.12, 'sine', 0.2, sfxGain, t + 0.04);
    },
    miss() {
      if (!ensureCtx() || muted) return;
      tone(185, 0.16, 'sawtooth', 0.16, sfxGain, ctx.currentTime, 120);
    },
    encore() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      [523.3, 659.3, 784, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.22, 'triangle', 0.28, sfxGain, t + i * 0.065));
    },
    cash() {
      if (!ensureCtx() || muted) return;
      const t = ctx.currentTime;
      tone(1046.5, 0.09, 'sine', 0.26, sfxGain, t);
      tone(1568, 0.18, 'triangle', 0.28, sfxGain, t + 0.075);
      tone(2093, 0.22, 'sine', 0.2, sfxGain, t + 0.14);
    }
  };

  window.CJ.AUDIO = { unlock, setMuted, isMuted, setMode, setRadio, getRadio, setRainLevel, sfx };
})();
