window.CJ = window.CJ || {};

(function () {
  const patterns = {};
  let glowSprite = null;

  function getGlowSprite() {
    if (glowSprite) return glowSprite;
    glowSprite = makeCanvas(64, 64, (g) => {
      const grad = g.createRadialGradient(32, 32, 2, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255, 224, 112, 0.78)');
      grad.addColorStop(1, 'rgba(255, 160, 40, 0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
    });
    return glowSprite;
  }

  function makeCanvas(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    drawFn(c.getContext('2d'), w, h);
    return c;
  }

  function seededRand(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  function getPattern(ctx, kind) {
    if (patterns[kind]) return patterns[kind];
    let tile;
    const rand = seededRand(kind.split('').reduce((a, b) => a + b.charCodeAt(0) * 31, 17));

    if (kind === 'asphalt' || kind === 'asphalt_v' || kind === 'asphalt_east') {
      const base = kind === 'asphalt_east' ? '#3d3735' : '#323438';
      tile = makeCanvas(96, 96, (g, w, h) => {
        g.fillStyle = base;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 180; i++) {
          g.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)';
          g.fillRect(rand() * w, rand() * h, 2, 2);
        }
        if (kind === 'asphalt_east') {
          // Subtle red laterite dust near road edge
          for (let i = 0; i < 35; i++) {
            g.fillStyle = 'rgba(185,90,58,0.12)';
            g.fillRect(rand() * w, rand() * h, 3, 2);
          }
        }
      });
    } else if (kind === 'concrete' || kind === 'concrete_light' || kind === 'concrete_dark') {
      const base = kind === 'concrete_light' ? '#ddd2bf' : kind === 'concrete_dark' ? '#9e978d' : '#c8beae';
      tile = makeCanvas(80, 80, (g, w, h) => {
        g.fillStyle = base;
        g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(60,50,40,0.14)';
        g.lineWidth = 1;
        g.strokeRect(0.5, 0.5, w - 1, h - 1);
        for (let i = 0; i < 70; i++) {
          g.fillStyle = rand() > 0.5 ? 'rgba(255,250,240,0.12)' : 'rgba(55,45,35,0.08)';
          g.fillRect(rand() * w, rand() * h, 2, 2);
        }
      });
    } else if (kind === 'tile_market') {
      tile = makeCanvas(64, 64, (g) => {
        g.fillStyle = '#f5f4f0';
        g.fillRect(0, 0, 64, 64);
        g.fillStyle = '#e7eaec';
        g.fillRect(0, 0, 32, 32);
        g.fillRect(32, 32, 32, 32);
        g.strokeStyle = 'rgba(110,122,130,0.16)';
        g.strokeRect(0.5, 0.5, 63, 63);
        g.beginPath(); g.moveTo(32, 0); g.lineTo(32, 64); g.moveTo(0, 32); g.lineTo(64, 32); g.stroke();
      });
    } else if (kind === 'tile_lagos') {
      tile = makeCanvas(64, 64, (g) => {
        g.fillStyle = '#f3ebd8';
        g.fillRect(0, 0, 64, 64);
        g.fillStyle = '#d3e9e8';
        g.fillRect(0, 0, 32, 32);
        g.fillRect(32, 32, 32, 32);
        g.strokeStyle = 'rgba(70,100,105,0.18)';
        g.strokeRect(0.5, 0.5, 31, 31);
        g.strokeRect(32.5, 32.5, 31, 31);
        g.strokeRect(32.5, 0.5, 31, 31);
        g.strokeRect(0.5, 32.5, 31, 31);
      });
    } else if (kind === 'tile_buka') {
      tile = makeCanvas(64, 64, (g) => {
        g.fillStyle = '#f2dec2';
        g.fillRect(0, 0, 64, 64);
        g.fillStyle = '#e5b98e';
        g.fillRect(0, 0, 32, 32);
        g.fillRect(32, 32, 32, 32);
        g.strokeStyle = 'rgba(110,65,35,0.18)';
        g.strokeRect(0.5, 0.5, 63, 63);
        g.beginPath();
        g.moveTo(32, 0); g.lineTo(32, 64);
        g.moveTo(0, 32); g.lineTo(64, 32);
        g.stroke();
      });
    } else if (kind === 'tile_east') {
      tile = makeCanvas(64, 64, (g) => {
        g.fillStyle = '#f0e5d1';
        g.fillRect(0, 0, 64, 64);
        g.fillStyle = '#e3d3b8';
        g.fillRect(0, 0, 32, 32);
        g.fillRect(32, 32, 32, 32);
        g.fillStyle = 'rgba(184,84,48,0.22)';
        g.beginPath();
        g.moveTo(32, 27); g.lineTo(37, 32); g.lineTo(32, 37); g.lineTo(27, 32);
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(105,72,48,0.16)';
        g.strokeRect(0.5, 0.5, 63, 63);
      });
    } else if (kind === 'laterite' || kind === 'laterite_light') {
      const base = kind === 'laterite_light' ? '#cf7954' : '#be5d3b';
      tile = makeCanvas(96, 96, (g, w, h) => {
        g.fillStyle = base;
        g.fillRect(0, 0, w, h);
        // Warm dusty patches
        for (let i = 0; i < 14; i++) {
          g.fillStyle = rand() > 0.5 ? 'rgba(225,130,85,0.22)' : 'rgba(130,48,26,0.18)';
          g.beginPath();
          g.ellipse(rand() * w, rand() * h, 8 + rand() * 14, 5 + rand() * 9, rand() * 3, 0, Math.PI * 2);
          g.fill();
        }
        // Tiny red pebbles
        for (let i = 0; i < 95; i++) {
          g.fillStyle = rand() > 0.5 ? 'rgba(248,186,142,0.22)' : 'rgba(88,28,14,0.22)';
          g.fillRect(rand() * w, rand() * h, 2, 2);
        }
      });
    } else if (kind === 'grass_lagos' || kind === 'grass_east') {
      const base = kind === 'grass_east' ? '#3d8f47' : '#589c4e';
      tile = makeCanvas(64, 64, (g, w, h) => {
        g.fillStyle = base;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 28; i++) {
          const x = rand() * w;
          const y = rand() * h;
          g.strokeStyle = rand() > 0.5 ? 'rgba(255,255,200,0.16)' : 'rgba(18,58,24,0.26)';
          g.lineWidth = 1.4;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + (rand() - 0.5) * 4, y - 5);
          g.stroke();
        }
      });
    } else {
      return '#888';
    }
    patterns[kind] = ctx.createPattern(tile, 'repeat');
    return patterns[kind];
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // Draw floor zone including Lagos lagoon, kerbs, and Eastern rolling hills
  function drawZone(ctx, z, t, timeOfDay) {
    if (z.kind === 'kerb_lagos' || z.kind === 'kerb_lagos_v') {
      const horiz = z.kind === 'kerb_lagos';
      const step = 36;
      const len = horiz ? z.w : z.h;
      for (let i = 0; i < len; i += step) {
        const alt = Math.floor(i / step) % 2 === 0;
        ctx.fillStyle = alt ? '#f5f0e6' : '#d63e2f';
        if (horiz) ctx.fillRect(z.x + i, z.y, Math.min(step, len - i), z.h);
        else ctx.fillRect(z.x, z.y + i, z.w, Math.min(step, len - i));
      }
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      if (horiz) ctx.fillRect(z.x, z.y + z.h - 4, z.w, 4);
      else ctx.fillRect(z.x + z.w - 4, z.y, 4, z.h);
      return;
    }

    if (z.kind === 'lagoon') {
      const grad = ctx.createLinearGradient(0, z.y, 0, z.y + z.h);
      if (timeOfDay === 'sunset') {
        grad.addColorStop(0, '#c8604b');
        grad.addColorStop(0.45, '#3b6d8c');
        grad.addColorStop(1, '#1c4d66');
      } else {
        grad.addColorStop(0, '#2a8fb8');
        grad.addColorStop(1, '#186382');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(z.x, z.y, z.w, z.h);
      // Animated sunlit ripples
      ctx.lineWidth = 2;
      for (let y = 14; y < z.h - 8; y += 16) {
        for (let x = 20; x < z.w; x += 115) {
          const ox = Math.sin(t * 1.4 + y * 0.2 + x * 0.01) * 14;
          ctx.strokeStyle = timeOfDay === 'sunset' ? 'rgba(255,214,135,0.34)' : 'rgba(220,250,255,0.32)';
          ctx.beginPath();
          ctx.moveTo(x + ox, z.y + y);
          ctx.lineTo(x + ox + 42, z.y + y);
          ctx.stroke();
        }
      }
      return;
    }

    if (z.kind === 'east_hills') {
      const isDusk = timeOfDay === 'dusk';
      const sky = ctx.createLinearGradient(0, z.y, 0, z.y + z.h);
      if (isDusk) {
        sky.addColorStop(0, '#1e1b3a');
        sky.addColorStop(0.65, '#4b3154');
        sky.addColorStop(1, '#8c4b47');
      } else {
        sky.addColorStop(0, '#6bb8e8');
        sky.addColorStop(0.65, '#b6e2f5');
        sky.addColorStop(1, '#f4e3c1');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(z.x, z.y, z.w, z.h);

      if (isDusk) {
        ctx.fillStyle = 'rgba(255,248,214,0.85)';
        for (let i = 0; i < 42; i++) {
          const sx = (i * 197) % z.w;
          const sy = 10 + ((i * 53) % 44);
          const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i));
          ctx.globalAlpha = a;
          ctx.fillRect(sx, sy, 2, 2);
        }
        ctx.globalAlpha = 1;
      }

      // Layered rolling Nsukka / Owerri green hills
      const layers = isDusk
        ? [{ y: 66, amp: 24, freq: 0.005, c: '#263f38' }, { y: 88, amp: 20, freq: 0.0072, c: '#1c3328' }, { y: 108, amp: 14, freq: 0.009, c: '#15281e' }]
        : [{ y: 62, amp: 26, freq: 0.0048, c: '#5b9e6d' }, { y: 86, amp: 22, freq: 0.007, c: '#3d824d' }, { y: 108, amp: 14, freq: 0.0095, c: '#296336' }];
      layers.forEach((L, idx) => {
        ctx.fillStyle = L.c;
        ctx.beginPath();
        ctx.moveTo(0, z.h);
        for (let x = 0; x <= z.w; x += 24) {
          const hy = L.y + Math.sin(x * L.freq + idx * 1.8) * L.amp + Math.cos(x * L.freq * 0.45) * (L.amp * 0.45);
          ctx.lineTo(x, hy);
        }
        ctx.lineTo(z.w, z.h);
        ctx.closePath();
        ctx.fill();
      });
      return;
    }

    ctx.fillStyle = getPattern(ctx, z.kind);
    ctx.fillRect(z.x, z.y, z.w, z.h);

    // Subtle dashed lane lines on asphalt roads
    if (z.kind === 'asphalt' || z.kind === 'asphalt_east') {
      ctx.fillStyle = 'rgba(247, 198, 0, 0.58)';
      const cy = z.y + z.h * 0.52;
      for (let x = 20; x < z.w; x += 88) ctx.fillRect(x, cy, 46, 5);
    } else if (z.kind === 'asphalt_v') {
      ctx.fillStyle = 'rgba(247, 198, 0, 0.58)';
      const cx = z.x + z.w * 0.5;
      for (let y = z.y + 20; y < z.y + z.h; y += 88) ctx.fillRect(cx, y, 5, 46);
    }
    // Crisp curb border around tiled areas
    if (z.kind.startsWith('tile_')) {
      ctx.strokeStyle = 'rgba(45,30,18,0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(z.x + 1, z.y + 1, z.w - 2, z.h - 2);
    }
  }

  // Draw 2.5D solid collider object
  function drawCollider(ctx, c, t) {
    // Contact shadow
    ctx.fillStyle = 'rgba(18,12,8,0.25)';
    ctx.fillRect(c.x + 5, c.y + 8, c.w, c.h);

    if (c.kind === 'fence' || c.kind === 'fence_east') {
      ctx.fillStyle = c.kind === 'fence_east' ? '#e7d5b8' : '#d6cbb8';
      ctx.fillRect(c.x, c.y + c.h - 10, c.w, 10);
      ctx.fillStyle = '#2d3538';
      for (let x = c.x + 8; x < c.x + c.w; x += 18) {
        ctx.fillRect(x, c.y - 6, 3, c.h - 2);
      }
      ctx.fillRect(c.x, c.y - 4, c.w, 3);
      return;
    }

    if (c.kind === 'lagoon_rail') {
      ctx.fillStyle = '#e8dfd0';
      ctx.fillRect(c.x, c.y + 6, c.w, 14);
      ctx.fillStyle = '#bfb4a2';
      for (let x = c.x + 10; x < c.x + c.w; x += 48) {
        ctx.fillRect(x, c.y - 2, 10, 22);
      }
      ctx.fillStyle = '#f5efe4';
      ctx.fillRect(c.x, c.y - 4, c.w, 6);
      return;
    }

    if (c.kind.startsWith('wall_') || c.kind.startsWith('kiosk_wall_')) {
      const palette = {
        kiosk_wall_blue: ['#2c9eb0', '#1c6d7a', '#6ad2e0'],
        kiosk_wall_coral: ['#e35a3d', '#a63922', '#ff9e85'],
        kiosk_wall_yellow: ['#e8b617', '#ad830a', '#ffe37a'],
        wall_east: ['#ede0c8', '#b89f7c', '#fff6e6'],
        wall_low_east: ['#d9c4a3', '#a38964', '#f2e5ce'],
        wall_low: ['#8e8579', '#615a51', '#b5ada1'],
        wall_side: ['#9e9589', '#696158', '#c4bbb0']
      }[c.kind] || ['#999', '#666', '#ccc'];
      const hLift = c.kind.includes('low') ? 8 : 16;
      ctx.fillStyle = palette[1];
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.fillStyle = palette[0];
      ctx.fillRect(c.x, c.y - hLift, c.w, c.h);
      ctx.fillStyle = palette[2];
      ctx.fillRect(c.x, c.y - hLift, c.w, 4);
      ctx.strokeStyle = 'rgba(20,14,10,0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(c.x + 0.5, c.y - hLift + 0.5, c.w - 1, c.h + hLift - 1);
      return;
    }

    if (c.kind === 'pillar_lagos' || c.kind === 'pillar_east') {
      const isE = c.kind === 'pillar_east';
      ctx.fillStyle = isE ? '#b89d76' : '#c99d00';
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.fillStyle = isE ? '#f2e5ce' : '#f7c600';
      ctx.fillRect(c.x, c.y - 22, c.w, c.h);
      ctx.fillStyle = isE ? '#9c3d28' : '#1a1208';
      ctx.fillRect(c.x - 3, c.y - 26, c.w + 6, 7);
      return;
    }

    if (c.kind === 'shelf') {
      ctx.fillStyle = '#5c3c24';
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.fillStyle = '#825736';
      ctx.fillRect(c.x, c.y - 18, c.w, c.h);
      // Colorful snack packs stacked on shelf
      const colors = ['#f25c3b', '#f7c600', '#1fb870', '#3ca7e8', '#e84393', '#fff'];
      const horiz = c.w >= c.h;
      if (horiz) {
        for (let i = 6; i < c.w - 12; i += 16) {
          ctx.fillStyle = colors[Math.floor(i / 16) % colors.length];
          ctx.fillRect(c.x + i, c.y - 13, 12, 16);
          ctx.fillStyle = colors[(Math.floor(i / 16) + 2) % colors.length];
          ctx.fillRect(c.x + i + 2, c.y + 4, 10, 10);
        }
      } else {
        for (let i = 6; i < c.h - 12; i += 16) {
          ctx.fillStyle = colors[Math.floor(i / 16) % colors.length];
          ctx.fillRect(c.x + 6, c.y - 14 + i, 14, 12);
          ctx.fillStyle = colors[(Math.floor(i / 16) + 3) % colors.length];
          ctx.fillRect(c.x + 22, c.y - 14 + i, 14, 12);
        }
      }
      ctx.strokeStyle = 'rgba(20,12,6,0.45)';
      ctx.strokeRect(c.x + 0.5, c.y - 18 + 0.5, c.w - 1, c.h + 18 - 1);
      return;
    }

    if (c.kind === 'counter_glass' || c.kind === 'counter_buka' || c.kind === 'counter_east') {
      const top = c.kind === 'counter_glass' ? '#9be0eb' : c.kind === 'counter_buka' ? '#f0d7b4' : '#e8d8bc';
      const front = c.kind === 'counter_glass' ? '#256c78' : c.kind === 'counter_buka' ? '#a84323' : '#2c6e49';
      ctx.fillStyle = front;
      ctx.fillRect(c.x, c.y + 6, c.w, c.h - 6);
      ctx.fillStyle = top;
      ctx.fillRect(c.x, c.y - 12, c.w, c.h);
      if (c.kind === 'counter_glass') {
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(c.x + 8, c.y - 8, c.w - 16, 6);
      } else {
        // Big stainless Jollof/Okpa pots on counter
        for (let i = 28; i < c.w - 28; i += 64) {
          ctx.fillStyle = '#bfc8cc';
          ctx.beginPath();
          ctx.arc(c.x + i, c.y + 8, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#5a6366';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#e5ecee';
          ctx.beginPath();
          ctx.arc(c.x + i - 3, c.y + 5, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(20,12,8,0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(c.x + 0.5, c.y - 12 + 0.5, c.w - 1, c.h + 12 - 1);
      return;
    }

    if (c.kind === 'bole_stand') {
      ctx.fillStyle = '#403835';
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.fillStyle = '#2a2422';
      ctx.fillRect(c.x + 4, c.y - 10, c.w - 8, c.h - 4);
      // Glowing charcoal embers
      const glow = 0.65 + 0.35 * Math.sin(t * 5);
      ctx.fillStyle = `rgba(255, 102, 26, ${glow})`;
      ctx.fillRect(c.x + 12, c.y - 4, c.w - 24, c.h - 16);
      // Roasting plantains (bole!)
      for (let i = 20; i < c.w - 20; i += 22) {
        ctx.fillStyle = '#f2b830';
        roundRect(ctx, c.x + i, c.y - 2, 12, 20, 4);
        ctx.fill();
        ctx.fillStyle = '#5c2b0e';
        ctx.fillRect(c.x + i + 2, c.y + 3, 8, 2);
        ctx.fillRect(c.x + i + 2, c.y + 10, 8, 2);
      }
      return;
    }

    if (c.kind === 'crates_blue' || c.kind === 'crates_green') {
      const col = c.kind === 'crates_blue' ? '#1e6bb8' : '#1d8a4e';
      const dark = c.kind === 'crates_blue' ? '#124478' : '#10542f';
      const cols = Math.max(1, Math.floor(c.w / 28));
      const rows = Math.max(1, Math.floor(c.h / 28));
      const cw = c.w / cols;
      const ch = c.h / rows;
      for (let r = 0; r < rows; r++) {
        for (let k = 0; k < cols; k++) {
          const bx = c.x + k * cw;
          const by = c.y + r * ch;
          ctx.fillStyle = dark;
          ctx.fillRect(bx + 1, by + 1, cw - 2, ch - 2);
          ctx.fillStyle = col;
          ctx.fillRect(bx + 1, by - 14, cw - 2, ch - 2);
          ctx.strokeStyle = 'rgba(0,0,0,0.35)';
          ctx.strokeRect(bx + 1.5, by - 13.5, cw - 3, ch - 3);
          // Bottle tops peeking out
          ctx.fillStyle = '#f7c600';
          ctx.beginPath();
          ctx.arc(bx + cw * 0.33, by - 14 + ch * 0.35, 3, 0, Math.PI * 2);
          ctx.arc(bx + cw * 0.67, by - 14 + ch * 0.35, 3, 0, Math.PI * 2);
          ctx.arc(bx + cw * 0.33, by - 14 + ch * 0.68, 3, 0, Math.PI * 2);
          ctx.arc(bx + cw * 0.67, by - 14 + ch * 0.68, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return;
    }

    if (c.kind === 'fridge') {
      ctx.fillStyle = '#c41e3a';
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.fillStyle = '#f03e52';
      ctx.fillRect(c.x, c.y - 20, c.w, c.h);
      ctx.fillStyle = '#d4f1f9';
      ctx.fillRect(c.x + 8, c.y + 8, c.w - 16, c.h - 14);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COLD', c.x + c.w / 2, c.y - 4);
      return;
    }

    if (c.kind === 'generator') {
      const vib = Math.sin(t * 48) * 1.1;
      ctx.fillStyle = '#222';
      ctx.fillRect(c.x + vib, c.y - 8, c.w, c.h + 8);
      ctx.fillStyle = '#d93829';
      ctx.fillRect(c.x + 4 + vib, c.y - 4, c.w - 14, c.h - 8);
      ctx.fillStyle = '#f7c600';
      ctx.fillRect(c.x + c.w - 12 + vib, c.y, 8, 16);
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x + vib, c.y - 8, c.w, c.h + 8);
      return;
    }

    if (c.kind === 'table_plastic' || c.kind === 'table_buka' || c.kind === 'table_wood') {
      // Stools / chairs tucked around
      ctx.fillStyle = c.kind === 'table_plastic' ? '#2c78c9' : '#6e4526';
      ctx.beginPath();
      ctx.arc(c.x - 9, c.y + c.h / 2, 10, 0, Math.PI * 2);
      ctx.arc(c.x + c.w + 9, c.y + c.h / 2, 10, 0, Math.PI * 2);
      ctx.fill();
      // Legs/front
      ctx.fillStyle = c.kind === 'table_plastic' ? '#1c4d82' : c.kind === 'table_buka' ? '#9c2d23' : '#57341b';
      roundRect(ctx, c.x, c.y + 4, c.w, c.h - 2, 8);
      ctx.fill();
      // Tabletop
      ctx.fillStyle = c.kind === 'table_plastic' ? '#4998e8' : c.kind === 'table_buka' ? '#f5efe2' : '#9c6638';
      roundRect(ctx, c.x, c.y - 6, c.w, c.h - 4, 8);
      ctx.fill();
      if (c.kind === 'table_buka') {
        // Ankara-inspired red checkered cloth runner
        ctx.fillStyle = 'rgba(218, 62, 47, 0.72)';
        roundRect(ctx, c.x + 8, c.y, c.w - 16, c.h - 16, 4);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(20,12,6,0.35)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, c.x, c.y - 6, c.w, c.h - 4, 8);
      ctx.stroke();
      return;
    }

    if (c.kind === 'bench_wood') {
      ctx.fillStyle = '#5c381c';
      roundRect(ctx, c.x, c.y + 4, c.w, c.h - 4, 4);
      ctx.fill();
      ctx.fillStyle = '#8f592d';
      roundRect(ctx, c.x, c.y - 2, c.w, c.h - 8, 4);
      ctx.fill();
      return;
    }

    if (c.kind === 'tree_trunk') {
      ctx.fillStyle = '#59371e';
      ctx.beginPath();
      ctx.arc(c.x + c.w / 2, c.y + c.h / 2, c.w * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#361f0e';
      ctx.lineWidth = 2;
      ctx.stroke();
      return;
    }

    if (c.kind === 'atm') {
      ctx.fillStyle = '#1b4332';
      roundRect(ctx, c.x, c.y - 16, c.w, c.h + 16, 6);
      ctx.fill();
      ctx.fillStyle = '#2d6a4f';
      roundRect(ctx, c.x + 3, c.y - 13, c.w - 6, c.h, 4);
      ctx.fill();
      ctx.fillStyle = '#5ef0ff';
      ctx.fillRect(c.x + 10, c.y - 6, c.w - 20, 18);
      ctx.fillStyle = '#ffe055';
      ctx.font = '800 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ATM', c.x + c.w / 2, c.y + 24);
      return;
    }

    if (c.kind === 'noticeboard') {
      ctx.fillStyle = '#5c381c';
      roundRect(ctx, c.x, c.y - 18, c.w, c.h + 14, 4);
      ctx.fill();
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(c.x + 5, c.y - 13, c.w - 10, c.h + 4);
      ctx.fillStyle = '#fff'; ctx.fillRect(c.x + 10, c.y - 9, 18, 12);
      ctx.fillStyle = '#ffe055'; ctx.fillRect(c.x + 34, c.y - 10, 20, 14);
      ctx.fillStyle = '#ff9c7d'; ctx.fillRect(c.x + 60, c.y - 8, 16, 12);
      return;
    }

    if (c.kind === 'cooler') {
      ctx.fillStyle = '#e5eef2';
      roundRect(ctx, c.x + 2, c.y - 8, c.w - 4, c.h + 8, 6);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(c.x + c.w / 2, c.y + 4, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.arc(c.x + c.w / 2 - 4, c.y, 4, 0, Math.PI * 2); ctx.fill();
      return;
    }

    if (c.kind === 'parked_car') {
      drawCar(ctx, c.x, c.y, c.color || '#e63946', 1, false);
    }
  }

  // Draw ground-level hiding cover
  function drawCover(ctx, cov, t, playerInside) {
    if (cov.kind === 'booth') {
      const s = cov.r * 1.45;
      ctx.save();
      ctx.globalAlpha = playerInside ? 0.55 : 0.96;
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      roundRect(ctx, cov.x - s / 2 + 4, cov.y - s / 2 + 6, s, s, 8);
      ctx.fill();
      ctx.fillStyle = '#254a5c';
      roundRect(ctx, cov.x - s / 2, cov.y - s / 2, s, s, 8);
      ctx.fill();
      ctx.fillStyle = '#1b3644';
      ctx.fillRect(cov.x - s / 2 + 6, cov.y - s / 2 + 6, s - 12, s - 12);
      ctx.strokeStyle = playerInside ? '#36e292' : '#7ec8e3';
      ctx.lineWidth = playerInside ? 3 : 2;
      ctx.strokeRect(cov.x - s / 2 + 4, cov.y - s / 2 + 4, s - 8, s - 8);
      ctx.fillStyle = '#a7f3d0';
      ctx.font = '800 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('HIDE', cov.x, cov.y + 3);
      ctx.restore();
      return;
    }
    if (cov.kind === 'mango_shade') {
      ctx.fillStyle = playerInside ? 'rgba(20, 68, 30, 0.36)' : 'rgba(20, 52, 24, 0.28)';
      ctx.beginPath();
      ctx.arc(cov.x, cov.y, cov.r, 0, Math.PI * 2);
      ctx.fill();
      if (playerInside) {
        ctx.strokeStyle = 'rgba(54, 226, 146, 0.8)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      return;
    }
    // Lush tropical bush
    const sway = Math.sin(t * 2 + cov.x * 0.05) * 1.8;
    ctx.save();
    ctx.globalAlpha = playerInside ? 0.62 : 1;
    ctx.fillStyle = 'rgba(15, 25, 12, 0.24)';
    ctx.beginPath();
    ctx.ellipse(cov.x + 4, cov.y + 8, cov.r, cov.r * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    const blobs = [
      [0, 0, 0.78, '#236e34'],
      [-0.45, -0.2, 0.56, '#2f8a42'],
      [0.45, -0.18, 0.54, '#2a7d3b'],
      [-0.25, 0.36, 0.52, '#1f612d'],
      [0.3, 0.34, 0.52, '#2d823e'],
      [0, -0.38, 0.48, '#3ca350']
    ];
    for (const [bx, by, br, col] of blobs) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cov.x + bx * cov.r + sway * 0.5, cov.y + by * cov.r, cov.r * br, 0, Math.PI * 2);
      ctx.fill();
    }
    if (playerInside) {
      ctx.strokeStyle = '#36e292';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(cov.x, cov.y, cov.r + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // Draw iconic Lagos & Eastern Nigerian props
  function drawDanfo(ctx, x, y, vertical, route, t, dir) {
    const bob = Math.sin(t * 14 + x) * 0.5;
    ctx.save();
    ctx.translate(x, y + bob);
    if (vertical) {
      ctx.translate(33, 94);
      ctx.rotate(dir === 1 ? -Math.PI / 2 : Math.PI / 2);
      ctx.translate(-94, -33);
    } else if (dir === 1) {
      ctx.translate(94, 33);
      ctx.scale(-1, 1);
      ctx.translate(-94, -33);
    }
    const w = 188, h = 66;
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    roundRect(ctx, 4, 8, w, h, 14);
    ctx.fill();
    // Iconic Lagos Danfo yellow body
    ctx.fillStyle = '#f7c600';
    roundRect(ctx, 0, 0, w, h, 14);
    ctx.fill();
    // Iconic black double racing stripes!
    ctx.fillStyle = '#181410';
    ctx.fillRect(4, 12, w - 8, 5);
    ctx.fillRect(4, h - 17, w - 8, 5);
    // Roof panel & rack
    ctx.fillStyle = '#ffe055';
    roundRect(ctx, 30, 19, w - 62, h - 38, 6);
    ctx.fill();
    ctx.strokeStyle = '#332900';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 22, w - 86, h - 44);
    // Windshield
    ctx.fillStyle = '#254354';
    roundRect(ctx, 8, 10, 18, h - 20, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(180,235,255,0.4)';
    ctx.fillRect(11, 14, 5, h - 28);
    // Rear window
    ctx.fillStyle = '#223642';
    roundRect(ctx, w - 20, 14, 10, h - 28, 3);
    ctx.fill();
    // Headlights
    ctx.fillStyle = '#fff9c4';
    ctx.fillRect(-1, 12, 4, 10);
    ctx.fillRect(-1, h - 22, 4, 10);
    // Route text on roof
    ctx.fillStyle = '#1c1404';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(route || 'LAGOS', w / 2, h / 2);
    ctx.strokeStyle = '#1a1204';
    ctx.lineWidth = 2;
    roundRect(ctx, 0, 0, w, h, 14);
    ctx.stroke();
    ctx.restore();
  }

  function drawKeke(ctx, x, y, dir, t) {
    const bob = Math.sin(t * 18 + x) * 0.6;
    ctx.save();
    ctx.translate(x + 48, y + 26 + bob);
    if (dir < 0) ctx.scale(-1, 1);
    const w = 96, h = 52;
    ctx.translate(-w / 2, -h / 2);
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    roundRect(ctx, 4, 8, w, h, 14);
    ctx.fill();
    // Yellow Keke Napep body & canopy
    ctx.fillStyle = '#f7c600';
    roundRect(ctx, 0, 2, w - 16, h - 4, 12);
    ctx.fill();
    // Nose cone (front wheel area)
    ctx.fillStyle = '#f7c600';
    ctx.beginPath();
    ctx.moveTo(w - 22, 6);
    ctx.quadraticCurveTo(w + 6, h / 2, w - 22, h - 6);
    ctx.closePath();
    ctx.fill();
    // Iconic dark black canvas roof hood
    ctx.fillStyle = '#1e1c1a';
    roundRect(ctx, 8, 8, w - 42, h - 16, 8);
    ctx.fill();
    // Green/black Eastern accent stripe
    ctx.fillStyle = '#1fb870';
    ctx.fillRect(12, 12, w - 50, 4);
    ctx.fillRect(12, h - 16, w - 50, 4);
    // Windscreen
    ctx.fillStyle = '#2d5366';
    roundRect(ctx, w - 32, 10, 12, h - 20, 4);
    ctx.fill();
    // Bright headlight
    ctx.fillStyle = '#fff9c4';
    ctx.beginPath();
    ctx.arc(w - 4, h / 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1408';
    ctx.lineWidth = 2;
    roundRect(ctx, 0, 2, w - 16, h - 4, 12);
    ctx.stroke();
    ctx.restore();
  }

  function drawPalm(ctx, x, y, scale, t) {
    const s = scale || 1;
    const sway = Math.sin(t * 1.5 + x * 0.03) * 0.06;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // Ground shadow
    ctx.fillStyle = 'rgba(15,20,10,0.22)';
    ctx.beginPath();
    ctx.ellipse(16, 18, 42, 30, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Fronds
    for (let i = 0; i < 7; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 7 + sway);
      ctx.fillStyle = i % 2 === 0 ? '#2b823c' : '#3a9c4b';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(22, -14, 48, -2);
      ctx.quadraticCurveTo(22, 12, 0, 0);
      ctx.fill();
      ctx.strokeStyle = '#1d5c29';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(44, -2);
      ctx.stroke();
      ctx.restore();
    }
    // Coconuts cluster
    ctx.fillStyle = '#6e421f';
    ctx.beginPath();
    ctx.arc(-4, 2, 5, 0, Math.PI * 2);
    ctx.arc(5, 1, 5, 0, Math.PI * 2);
    ctx.arc(0, -5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMangoCanopy(ctx, x, y, r, t, playerUnder) {
    const sway = Math.sin(t * 1.2 + x * 0.02) * 2;
    ctx.save();
    ctx.globalAlpha = playerUnder ? 0.36 : 0.88;
    const blobs = [
      [0, -10, 0.82, '#216930'],
      [-0.45, -18, 0.56, '#2b823c'],
      [0.46, -14, 0.58, '#267536'],
      [-0.36, 20, 0.54, '#1b5727'],
      [0.36, 18, 0.56, '#246e33'],
      [0, -34, 0.5, '#359948']
    ];
    for (const [bx, by, br, col] of blobs) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x + bx * r + sway, y + by * (r * 0.72), r * br, 0, Math.PI * 2);
      ctx.fill();
    }
    // Tiny golden-orange ripe mangoes!
    const mangoes = [[-26, -24], [24, -18], [-12, 14], [32, 12], [4, -40]];
    for (const [mx, my] of mangoes) {
      ctx.fillStyle = '#f7a600';
      ctx.beginPath();
      ctx.ellipse(x + mx + sway, y + my, 4.5, 6, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCar(ctx, x, y, color, dir, headlights) {
    ctx.save();
    const w = 138, h = 56;
    ctx.translate(x + w / 2, y + h / 2);
    if (dir < 0) ctx.scale(-1, 1);
    ctx.translate(-w / 2, -h / 2);
    if (headlights) {
      const g = ctx.createLinearGradient(w, h / 2, w + 120, h / 2);
      g.addColorStop(0, 'rgba(255,246,190,0.42)');
      g.addColorStop(1, 'rgba(255,246,190,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(w, 6); ctx.lineTo(w + 120, -24); ctx.lineTo(w + 120, h + 24); ctx.lineTo(w, h - 6); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    roundRect(ctx, 3, 7, w, h, 14);
    ctx.fill();
    ctx.fillStyle = color || '#e63946';
    roundRect(ctx, 0, 0, w, h, 14);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    roundRect(ctx, 28, 7, w - 58, h - 14, 8);
    ctx.fill();
    ctx.fillStyle = '#243b4a';
    roundRect(ctx, w - 34, 8, 16, h - 16, 4);
    roundRect(ctx, 16, 10, 14, h - 20, 4);
    ctx.fill();
    ctx.fillStyle = '#fff9c4';
    ctx.fillRect(w - 3, 9, 4, 10);
    ctx.fillRect(w - 3, h - 19, 4, 10);
    ctx.fillStyle = '#ff3b2f';
    ctx.fillRect(-1, 10, 3, 10);
    ctx.fillRect(-1, h - 20, 3, 10);
    ctx.strokeStyle = 'rgba(15,10,8,0.55)';
    ctx.lineWidth = 1.8;
    roundRect(ctx, 0, 0, w, h, 14);
    ctx.stroke();
    ctx.restore();
  }

  function drawBoat(ctx, x, y, t) {
    const bob = Math.sin(t * 2.1 + x * 0.01) * 3;
    ctx.save();
    ctx.translate(x + Math.sin(t * 0.6 + x) * 14, y + bob);
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath(); ctx.ellipse(0, 8, 38, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6e6';
    ctx.beginPath();
    ctx.moveTo(-36, 0); ctx.quadraticCurveTo(0, -16, 40, 0); ctx.quadraticCurveTo(0, 14, -36, 0);
    ctx.fill();
    ctx.fillStyle = '#f25c3b';
    ctx.fillRect(-16, -6, 26, 10);
    ctx.restore();
  }

  function drawCritter(ctx, cr, t) {
    ctx.save();
    const hop = Math.abs(Math.sin(t * (cr.kind === 'chicken' ? 12 : 7) + cr.phase)) * 2.5;
    ctx.translate(cr.x, cr.y - hop);
    if (cr.vx < -1) ctx.scale(-1, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(0, 6 + hop, cr.kind === 'goat' ? 11 : 6, 4, 0, 0, Math.PI * 2); ctx.fill();
    if (cr.kind === 'goat') {
      ctx.fillStyle = '#d4b895';
      roundRect(ctx, -11, -7, 20, 12, 5); ctx.fill();
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(-5, -6, 7, 6);
      ctx.fillStyle = '#d4b895';
      ctx.beginPath(); ctx.arc(10, -7, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#222';
      ctx.fillRect(-8, 4, 2.5, 4); ctx.fillRect(4, 4, 2.5, 4);
      ctx.fillRect(11, -8, 1.8, 1.8);
    } else {
      ctx.fillStyle = '#fff8ee';
      ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(5, -4, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e63946';
      ctx.fillRect(4, -8, 3, 2);
      ctx.fillStyle = '#f7a600';
      ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(12, -3); ctx.lineTo(8, -2); ctx.fill();
    }
    ctx.restore();
  }

  function drawBreaker(ctx, br, t, blackoutActive, near) {
    ctx.save();
    ctx.translate(br.x, br.y);
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    roundRect(ctx, -13, -15, 28, 32, 5); ctx.fill();
    ctx.fillStyle = blackoutActive ? '#374151' : '#263238';
    roundRect(ctx, -14, -18, 28, 32, 5); ctx.fill();
    ctx.strokeStyle = near ? '#ffe055' : blackoutActive ? '#6b7280' : '#ff7a5c';
    ctx.lineWidth = near ? 3 : 2;
    ctx.stroke();
    ctx.fillStyle = blackoutActive ? '#9ca3af' : (Math.sin(t * 8) > 0 ? '#ffe055' : '#ff5252');
    ctx.font = '800 15px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⚡', 0, -2);
    ctx.restore();
  }

  function drawInteractable(ctx, ia, t, near, used) {
    ctx.save();
    const bob = Math.sin(t * 4 + ia.x) * 2;
    ctx.translate(ia.x, ia.y + bob);
    ctx.fillStyle = used ? 'rgba(150,150,150,0.2)' : near ? 'rgba(54,226,146,0.38)' : 'rgba(247,198,0,0.22)';
    ctx.beginPath(); ctx.arc(0, 0, near ? 20 : 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = used ? '#9ca3af' : near ? '#36e292' : '#ffe055';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const icon = ia.kind === 'water' ? '💧' : ia.kind === 'atm' ? '🏧' : ia.kind === 'npc_chat' ? '💬' : ia.kind === 'errand' ? '📦' : ia.kind === 'study' ? '📚' : ia.kind === 'rest' ? '🛏️' : '📋';
    ctx.fillText(icon, 0, 1);
    ctx.restore();
  }

  function drawDisguiseRack(ctx, dg, t, near) {
    const bob = Math.sin(t * 4 + dg.x) * 2;
    ctx.save();
    ctx.translate(dg.x, dg.y + bob);
    ctx.fillStyle = near ? 'rgba(54,226,146,0.34)' : 'rgba(56,220,255,0.22)';
    ctx.beginPath(); ctx.arc(0, 0, near ? 22 : 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = near ? '#36e292' : '#5ef0ff';
    ctx.lineWidth = near ? 3 : 2;
    ctx.stroke();
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(dg.kind === 'vest' ? '🦺' : '👔', 0, 1);
    if (near) {
      ctx.translate(0, -bob - 26);
      const txt = `E • ${dg.label}`;
      ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
      const tw = ctx.measureText(txt).width + 12;
      ctx.fillStyle = '#142026'; roundRect(ctx, -tw / 2, -9, tw, 18, 6); ctx.fill();
      ctx.strokeStyle = '#5ef0ff'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#a5f3fc'; ctx.fillText(txt, 0, 0.5);
    }
    ctx.restore();
  }

  function drawDoor(ctx, dr, t, near) {
    const open = dr.openAmt || 0; // 0 closed .. 1 open
    ctx.save();
    // Subtle threshold mat
    ctx.fillStyle = 'rgba(20,14,10,0.16)';
    ctx.fillRect(dr.x, dr.y, dr.w, dr.h);
    if (dr.style === 'glass') {
      // Smoothly parting automatic sliding glass doors!
      ctx.fillStyle = 'rgba(130, 224, 245, 0.72)';
      ctx.strokeStyle = near ? '#ffe055' : '#1b5a69';
      ctx.lineWidth = 2;
      if (dr.horiz) {
        const half = (dr.w / 2) * (1 - open * 0.88);
        ctx.fillRect(dr.x, dr.y - 6, half, dr.h);
        ctx.strokeRect(dr.x, dr.y - 6, half, dr.h);
        ctx.fillRect(dr.x + dr.w - half, dr.y - 6, half, dr.h);
        ctx.strokeRect(dr.x + dr.w - half, dr.y - 6, half, dr.h);
      } else {
        const half = (dr.h / 2) * (1 - open * 0.88);
        ctx.fillRect(dr.x, dr.y, dr.w, half);
        ctx.strokeRect(dr.x, dr.y, dr.w, half);
        ctx.fillRect(dr.x, dr.y + dr.h - half, dr.w, half);
        ctx.strokeRect(dr.x, dr.y + dr.h - half, dr.w, half);
      }
    } else {
      // Hinged swinging wooden door
      ctx.fillStyle = '#7c4a24';
      ctx.strokeStyle = near ? '#ffe055' : '#3a200d';
      ctx.lineWidth = 2;
      if (dr.horiz) {
        ctx.translate(dr.x, dr.y + dr.h / 2);
        ctx.rotate(-open * Math.PI * 0.48);
        ctx.fillRect(0, -10, dr.w, 16);
        ctx.strokeRect(0, -10, dr.w, 16);
        ctx.fillStyle = '#ffe055';
        ctx.beginPath(); ctx.arc(dr.w - 14, -2, 3, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.translate(dr.x + dr.w / 2, dr.y);
        ctx.rotate(open * Math.PI * 0.48);
        ctx.fillRect(-8, 0, 16, dr.h);
        ctx.strokeRect(-8, 0, 16, dr.h);
        ctx.fillStyle = '#ffe055';
        ctx.beginPath(); ctx.arc(0, dr.h - 14, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawUmbrella(ctx, x, y, color, t) {
    const bob = Math.sin(t * 5 + x * 0.04) * 1.4;
    ctx.save();
    ctx.translate(x, y - 28 + bob);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19); ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawErrandBeacon(ctx, er, t) {
    const pulse = 0.65 + 0.35 * Math.sin(t * 6);
    ctx.save();
    ctx.translate(er.x, er.y);
    ctx.strokeStyle = `rgba(255, 165, 38, ${0.95 * pulse})`;
    ctx.fillStyle = `rgba(255, 165, 38, ${0.24 * pulse})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 0, 26 + pulse * 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(er.icon || '📦', 0, Math.sin(t * 5) * 3);
    ctx.restore();
  }

  function drawPropGround(ctx, p, t) {
    if (p.kind === 'danfo') drawDanfo(ctx, p.x, p.y, false, p.route, t, p.dir);
    else if (p.kind === 'danfo_v') drawDanfo(ctx, p.x, p.y, true, p.route, t, p.dir);
    else if (p.kind === 'keke') drawKeke(ctx, p.x, p.y, p.dir, t);
    else if (p.kind === 'boat') drawBoat(ctx, p.x, p.y, t);
    else if (p.kind === 'jerrycans') {
      [[0, 0], [18, 6], [8, 22]].forEach(([ox, oy]) => {
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(p.x + ox + 2, p.y + oy + 4, 15, 19);
        ctx.fillStyle = '#f7c600';
        roundRect(ctx, p.x + ox, p.y + oy, 15, 19, 3);
        ctx.fill();
        ctx.fillStyle = '#d93829';
        ctx.fillRect(p.x + ox + 4, p.y + oy - 3, 6, 4);
      });
    } else if (p.kind === 'okpa_pot') {
      ctx.fillStyle = '#40464a';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3c8c40';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPropOverhead(ctx, p, t, player, timeOfDay) {
    if (p.kind === 'canopy') {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(p.x + 4, p.y + 8, p.w, p.h);
      const sw = 22;
      for (let i = 0; i < p.w; i += sw) {
        ctx.fillStyle = Math.floor(i / sw) % 2 === 0 ? p.c1 : p.c2;
        ctx.fillRect(p.x + i, p.y, Math.min(sw, p.w - i), p.h);
      }
      ctx.strokeStyle = 'rgba(20,12,8,0.4)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
    } else if (p.kind === 'zinc_roof') {
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.fillRect(p.x + 4, p.y + 10, p.w, p.h);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y - 16, p.w, p.h);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      for (let i = 0; i < p.w; i += 10) {
        ctx.fillRect(p.x + i, p.y - 16, 4, p.h);
      }
      ctx.strokeStyle = 'rgba(20,10,6,0.45)';
      ctx.strokeRect(p.x + 0.5, p.y - 15.5, p.w - 1, p.h - 1);
    } else if (p.kind === 'sign') {
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      roundRect(ctx, p.x + 3, p.y + 4, p.w, 26, 5);
      ctx.fill();
      ctx.fillStyle = p.bg;
      roundRect(ctx, p.x, p.y, p.w, 26, 5);
      ctx.fill();
      ctx.strokeStyle = '#1a1208';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = p.fg;
      ctx.font = '800 12px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.text, p.x + p.w / 2, p.y + 13.5);
    } else if (p.kind === 'palm') {
      drawPalm(ctx, p.x, p.y, p.scale, t);
    } else if (p.kind === 'mango_canopy') {
      const dist = player ? Math.hypot(player.x - p.x, player.y - p.y) : 999;
      drawMangoCanopy(ctx, p.x, p.y, p.r, t, dist < p.r + 12);
    } else if (p.kind === 'string_lights') {
      const isLit = timeOfDay === 'sunset' || timeOfDay === 'dusk';
      ctx.strokeStyle = 'rgba(30,22,18,0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const mx = (p.x1 + p.x2) / 2;
      const my = (p.y1 + p.y2) / 2 + 22;
      ctx.moveTo(p.x1, p.y1);
      ctx.quadraticCurveTo(mx, my, p.x2, p.y2);
      ctx.stroke();
      const count = 11;
      for (let i = 1; i < count; i++) {
        const u = i / count;
        const bx = (1 - u) * (1 - u) * p.x1 + 2 * (1 - u) * u * mx + u * u * p.x2;
        const by = (1 - u) * (1 - u) * p.y1 + 2 * (1 - u) * u * my + u * u * p.y2;
        if (isLit) {
          const rad = timeOfDay === 'dusk' ? 28 : 16;
          ctx.drawImage(getGlowSprite(), bx - rad, by - rad, rad * 2, rad * 2);
        }
        ctx.fillStyle = i % 3 === 0 ? '#ffe680' : i % 3 === 1 ? '#ffae42' : '#fff5cc';
        ctx.beginPath();
        ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Draw collectible food & Dine-and-Dash meals
  function drawFoodItem(ctx, item, def, t, isNearest) {
    const isMeal = def.kind === 'meal';
    const bob = Math.sin(t * 4 + item.x * 0.05) * (isMeal ? 1.5 : 3);
    const x = item.x;
    const y = item.y;

    // Glowing indicator ring
    const pulse = 0.65 + 0.35 * Math.sin(t * 4.5 + item.x);
    ctx.save();
    ctx.strokeStyle = isMeal
      ? `rgba(255, 120, 66, ${isNearest ? 1 : 0.75 * pulse})`
      : `rgba(247, 198, 0, ${isNearest ? 1 : 0.7 * pulse})`;
    ctx.fillStyle = isMeal
      ? `rgba(255, 120, 66, ${0.18 * pulse})`
      : `rgba(247, 198, 0, ${0.18 * pulse})`;
    ctx.lineWidth = isNearest ? 3 : 2;
    ctx.beginPath();
    ctx.arc(x, y, (isMeal ? 22 : 17) + (isNearest ? 3 : 0), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eating progress arc if partially eaten meal
    if (isMeal && item.progress > 0) {
      const frac = Math.min(1, item.progress / def.eatTime);
      ctx.strokeStyle = '#36e292';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(x, y, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.stroke();
    }

    ctx.translate(x, y + bob);
    // Draw distinct crisp icon for each Nigerian snack/meal
    if (def.id === 'gala') {
      ctx.rotate(-0.35);
      ctx.fillStyle = '#e63926';
      roundRect(ctx, -11, -5, 22, 10, 4);
      ctx.fill();
      ctx.fillStyle = '#f7c600';
      ctx.fillRect(-5, -5, 10, 10);
    } else if (def.id === 'meatpie') {
      ctx.fillStyle = '#e8a845';
      ctx.beginPath();
      ctx.arc(0, 3, 11, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9c6216';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else if (def.id === 'zobo') {
      ctx.fillStyle = '#9e1138';
      roundRect(ctx, -5, -8, 10, 17, 3);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(-3, -11, 6, 3);
      ctx.fillStyle = 'rgba(255,200,220,0.45)';
      ctx.fillRect(-3, -4, 2, 10);
    } else if (def.id === 'puffpuff' || def.id === 'buns') {
      [[-5, 3], [5, 3], [0, -4]].forEach(([ox, oy]) => {
        ctx.fillStyle = def.id === 'buns' ? '#b86820' : '#d98a30';
        ctx.beginPath();
        ctx.arc(ox, oy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#75410e';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });
    } else if (def.id === 'okpa') {
      // Iconic bright golden okpa wrapped in banana leaf / nylon
      ctx.fillStyle = '#2f8a3c';
      roundRect(ctx, -11, -7, 22, 14, 5);
      ctx.fill();
      ctx.fillStyle = '#f59f1f';
      roundRect(ctx, -8, -5, 16, 10, 3);
      ctx.fill();
    } else if (def.id === 'bole') {
      ctx.rotate(-0.4);
      ctx.fillStyle = '#f0b429';
      roundRect(ctx, -12, -5, 24, 10, 5);
      ctx.fill();
      ctx.fillStyle = '#5c2b0e';
      ctx.fillRect(-6, -4, 3, 8);
      ctx.fillRect(3, -4, 3, 8);
    } else if (def.id === 'agege') {
      ctx.fillStyle = '#d98a36';
      roundRect(ctx, -12, -8, 24, 16, 6); ctx.fill();
      ctx.fillStyle = '#f5c070';
      roundRect(ctx, -9, -6, 18, 8, 4); ctx.fill();
    } else if (def.id === 'donut') {
      ctx.fillStyle = '#e09145';
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e84393';
      ctx.beginPath(); ctx.arc(0, -1, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff6e6';
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
    } else if (def.id === 'malt') {
      ctx.fillStyle = '#3d1f0a';
      roundRect(ctx, -5, -8, 10, 17, 3); ctx.fill();
      ctx.fillStyle = '#f7c600';
      ctx.fillRect(-4, -2, 8, 6);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-3, -11, 6, 3);
    } else if (def.id === 'shawarma') {
      ctx.rotate(-0.4);
      ctx.fillStyle = '#f5e1be';
      roundRect(ctx, -13, -5, 26, 10, 4); ctx.fill();
      ctx.fillStyle = '#e84c2e';
      ctx.fillRect(-4, -5, 7, 10);
    } else if (def.id === 'spag') {
      // Iconic Korede Spag orange bowl!
      ctx.fillStyle = '#fff6e6';
      ctx.beginPath(); ctx.arc(0, 1, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f26419';
      ctx.beginPath(); ctx.arc(0, 1, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(-2, 0, 4, 0, Math.PI * 1.4); ctx.stroke();
    } else if (def.id === 'ewa') {
      // Covenant Café 2 Ewa Agoyin & soft bread!
      ctx.fillStyle = '#d98a36';
      roundRect(ctx, -11, -7, 13, 14, 4); ctx.fill();
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath(); ctx.arc(6, 1, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8c088';
      ctx.beginPath(); ctx.arc(5, 0, 4, 0, Math.PI * 2); ctx.fill();
    } else if (def.id === 'suya') {
      ctx.rotate(-0.35);
      ctx.strokeStyle = '#d4a373'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(13, 0); ctx.stroke();
      ctx.fillStyle = '#7c2d12';
      [-6, 0, 6].forEach((ox) => { ctx.beginPath(); ctx.arc(ox, 0, 4, 0, Math.PI * 2); ctx.fill(); });
    } else if (isMeal) {
      // Plate!
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8c7a62';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Main dish color
      ctx.fillStyle = def.id === 'jollof' ? '#e85127' : def.id === 'friedrice' ? '#70b848' : def.id === 'abacha' ? '#e08926' : '#c9431e';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      // Dodo plantain / meat garnish
      ctx.fillStyle = '#f7c600';
      ctx.beginPath();
      ctx.arc(-4, -3, 3.2, 0, Math.PI * 2);
      ctx.arc(4, 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6e2c14';
      ctx.beginPath();
      ctx.ellipse(2, -4, 4, 2.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Chin-chin / chips pack
      ctx.fillStyle = def.id === 'chips' ? '#f7c600' : '#3ca7e8';
      roundRect(ctx, -8, -10, 16, 20, 3);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-5, -5, 10, 10);
    }

    // Small tag above when nearest or meal
    if (isNearest || isMeal) {
      ctx.translate(0, -bob - (isMeal ? 28 : 24));
      const label = isNearest ? (isMeal ? `HOLD E • ${def.name}` : `E • ${def.name}`) : 'HOT MEAL';
      ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = isNearest ? '#1c140e' : 'rgba(28,20,14,0.82)';
      roundRect(ctx, -tw / 2, -9, tw, 18, 6);
      ctx.fill();
      ctx.strokeStyle = isNearest ? '#f7c600' : '#ff7b47';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = isNearest ? '#ffe055' : '#ffbfa6';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 0.5);
    }
    ctx.restore();
  }

  // Character visual styles
  const CHAR_STYLES = {
    chidi: { skin: '#6e3f24', shirt: '#1fa3b1', accent: '#f7c600', pants: '#1f2937', hair: '#15110f', backpack: '#e89d15', kind: 'student' },
    seyi: { skin: '#59311b', shirt: '#f25c3b', accent: '#fff', pants: '#222', hair: '#14100e', glasses: true, afro: true },
    iya: { skin: '#5e341c', shirt: '#e84c2e', accent: '#f7c600', pants: '#7a1f5c', headwrap: '#8c2268', headwrap2: '#f7c600', kind: 'auntie' },
    adaeze: { skin: '#704024', shirt: '#9d174d', accent: '#f7c600', pants: '#1f2428', headwrap: '#f7c600', headwrap2: '#9d174d', badge: '#36e292' },
    kola: { skin: '#4d2915', shirt: '#fff6e6', accent: '#1fb870', pants: '#1f2428', bandana: '#f7c600', apron: '#1fb870', tray: true },
    nkechi: { skin: '#754326', shirt: '#1d8a4e', accent: '#f7c600', pants: '#1c3b70', headwrap: '#1d448a', headwrap2: '#f7c600', kind: 'auntie', spoon: true },
    chinedu: { skin: '#66391f', shirt: '#f27829', accent: '#fff', pants: '#292524', hair: '#14100e', apron: '#3d281a' },
    sani: { skin: '#522c17', shirt: '#f5f0e6', accent: '#1fa3b1', pants: '#e0d6c3', cap: '#1e6e7c', badge: '#f7c600' },
    musa: { skin: '#4a2815', shirt: '#233b5c', accent: '#f7c600', pants: '#17273d', cap: '#162840', badge: '#f7c600' },
    tunde: { skin: '#6b3d22', shirt: '#8b35e8', accent: '#36e292', pants: '#1b1d24', bucketHat: '#f7c600', phone: true }
  };

  // Top-down 2.5D animated character sprite
  function drawCharacter(ctx, id, opts) {
    const { x, y, angle = 0, walk = 0, crouch = false, reading = false, eating = false, hidden = false, scale = 1, state = 'patrol', danceMove = -1, danceTime = 0, disguise = null, outfitTier = 0 } = opts;
    const st = CHAR_STYLES[id] || CHAR_STYLES.chidi;

    ctx.save();
    ctx.translate(x, y);
    if (hidden) ctx.globalAlpha = 0.58;

    const bob = danceMove >= 0 ? Math.abs(Math.sin(danceTime * 9)) * 7 : Math.abs(Math.sin(walk)) * (crouch ? 1.5 : 3);
    const sx = scale * (crouch ? 1.06 : 1);
    const sy = scale * (crouch ? 0.84 : 1);
    ctx.scale(sx, sy);

    // Shadow
    ctx.fillStyle = 'rgba(12,8,5,0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dance tilt/wiggle
    let tilt = 0;
    if (danceMove === 0) tilt = Math.sin(danceTime * 11) * 0.24; // Panic Shaku
    else if (danceMove === 1) tilt = Math.sin(danceTime * 14) * 0.32; // Awkward Zanku
    else if (danceMove === 2) tilt = Math.sin(danceTime * 7) * 0.14; // Shy Two-Step
    else if (danceMove === 3) tilt = Math.cos(danceTime * 15) * 0.28; // Legwork Hop
    ctx.translate(0, -bob);
    ctx.rotate(tilt);

    const stride = danceMove >= 0 ? Math.sin(danceTime * 10) * 6 : Math.sin(walk) * 5;
    const facingX = danceMove >= 0 ? 0 : Math.cos(angle);
    const facingY = danceMove >= 0 ? 1 : Math.sin(angle);

    // Feet / slippers
    ctx.fillStyle = '#1d1916';
    ctx.beginPath();
    ctx.ellipse(-6 + stride * 0.4, 9, 4.5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(6 - stride * 0.4, 9, 4.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Backpack (Chidi)
    if (st.backpack && facingY > -0.6) {
      ctx.fillStyle = st.backpack;
      roundRect(ctx, -12, -13, 24, 18, 6);
      ctx.fill();
      ctx.strokeStyle = '#754b00';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Torso / Wrapper
    const bodyW = st.kind === 'auntie' ? 28 : 24;
    ctx.fillStyle = st.pants;
    roundRect(ctx, -bodyW / 2 + 1, 0, bodyW - 2, 10, 4);
    ctx.fill();

    const shirtCol = (id === 'chidi' && !disguise && outfitTier >= 2) ? '#fff8eb'
      : (id === 'chidi' && !disguise && outfitTier === 1) ? '#1e3a5f'
      : st.shirt;
    ctx.fillStyle = shirtCol;
    roundRect(ctx, -bodyW / 2, -14, bodyW, 18, 7);
    ctx.fill();
    if (id === 'chidi' && !disguise && outfitTier >= 2) {
      // Gold embroidered Odogwu Agbada trim!
      ctx.fillStyle = '#f7c600';
      ctx.fillRect(-3, -13, 6, 15);
      ctx.fillRect(-7, -11, 14, 2.5);
    } else if (id === 'chidi' && !disguise && outfitTier === 1) {
      // Crisp smart-casual white tee + gold lapel
      ctx.fillStyle = '#fff';
      ctx.fillRect(-3.5, -13, 7, 15);
      ctx.fillStyle = '#f7c600';
      ctx.fillRect(-5, -13, 1.8, 10);
      ctx.fillRect(3.2, -13, 1.8, 10);
    }
    ctx.strokeStyle = 'rgba(18,12,8,0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Apron / badge / straps
    if (st.apron) {
      ctx.fillStyle = st.apron;
      roundRect(ctx, -8, -10, 16, 17, 3);
      ctx.fill();
    }
    if (st.badge) {
      ctx.fillStyle = st.badge;
      ctx.beginPath();
      ctx.arc(5, -7, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (st.backpack && !disguise) {
      ctx.fillStyle = '#f7c600';
      ctx.fillRect(-7, -13, 2.6, 14);
      ctx.fillRect(4.4, -13, 2.6, 14);
    }
    if (disguise === 'vest') {
      ctx.fillStyle = '#9d174d';
      roundRect(ctx, -11, -13, 22, 16, 4); ctx.fill();
      ctx.fillStyle = '#ffe055';
      ctx.fillRect(-10, -3, 20, 2.5);
      ctx.fillStyle = '#36e292';
      ctx.beginPath(); ctx.arc(5, -8, 2.4, 0, Math.PI * 2); ctx.fill();
    } else if (disguise === 'apron') {
      ctx.fillStyle = '#1fb870';
      roundRect(ctx, -9, -11, 18, 18, 3); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(-6, -4, 12, 3);
    }

    // Swinging / dancing hands
    let lhX = -13, lhY = -4 + stride * 0.5, rhX = 13, rhY = -4 - stride * 0.5;
    if (danceMove === 0) {
      // Shaku: one arm out high, one crossed
      lhX = -18; lhY = -12 + Math.sin(danceTime * 11) * 5;
      rhX = 10; rhY = -6;
    } else if (danceMove === 1) {
      // Zanku: arms pumping wildly
      lhX = -16; lhY = -18 + Math.cos(danceTime * 14) * 6;
      rhX = 16; rhY = -18 - Math.cos(danceTime * 14) * 6;
    } else if (danceMove === 2) {
      lhX = -14; lhY = -2;
      rhX = 14; rhY = -2;
    } else if (danceMove === 3) {
      lhX = -19; lhY = -10;
      rhX = 19; rhY = -16 + Math.sin(danceTime * 15) * 6;
    }
    ctx.fillStyle = st.skin;
    ctx.beginPath();
    ctx.arc(lhX, lhY, 4, 0, Math.PI * 2);
    ctx.arc(rhX, rhY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Props held in hand
    if (st.tray) {
      ctx.fillStyle = '#d9e2e6';
      ctx.beginPath();
      ctx.ellipse(facingX * 14, facingY * 8 - 8, 9, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#627078';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    if (st.phone) {
      ctx.fillStyle = '#60f7ff';
      roundRect(ctx, facingX * 14 - 3, facingY * 10 - 11, 7, 11, 2);
      ctx.fill();
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Head
    const headY = -20;
    ctx.fillStyle = st.skin;
    ctx.beginPath();
    ctx.arc(0, headY, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(18,10,6,0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Hair / Gele / Cap / Bucket Hat
    if (st.headwrap) {
      ctx.fillStyle = st.headwrap;
      ctx.beginPath();
      ctx.arc(0, headY - 3, 12.5, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(5, headY - 12, 8, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = st.headwrap2;
      ctx.fillRect(-10, headY - 7, 20, 3);
    } else if (st.cap) {
      ctx.fillStyle = st.cap;
      ctx.beginPath();
      ctx.arc(0, headY - 3, 12, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#0d1826';
      ctx.beginPath();
      ctx.ellipse(facingX * 5, headY - 4, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f7c600';
      ctx.beginPath();
      ctx.arc(facingX * 3, headY - 8, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (st.bandana) {
      ctx.fillStyle = '#15110f';
      ctx.beginPath();
      ctx.arc(0, headY - 3, 11.5, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = st.bandana;
      ctx.fillRect(-11, headY - 8, 22, 4.5);
    } else if (st.bucketHat) {
      ctx.fillStyle = st.bucketHat;
      ctx.beginPath();
      ctx.ellipse(0, headY - 5, 15, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, headY - 6, 10, Math.PI, 0);
      ctx.fill();
    } else {
      // Crisp low-fade haircut
      ctx.fillStyle = st.hair || '#15110f';
      ctx.beginPath();
      ctx.arc(0, headY - 3, 11.5, Math.PI * 0.95, Math.PI * 0.05);
      ctx.fill();
    }

    // Eyes (only when facing somewhat down/sideways or dancing)
    if (facingY > -0.45 || danceMove >= 0) {
      const ex = facingX * 3.5;
      const ey = headY + 1 + facingY * 1.2;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex - 4, ey, 2.3, 0, Math.PI * 2);
      ctx.arc(ex + 4, ey, 2.3, 0, Math.PI * 2);
      ctx.fill();
      const shift = reading ? Math.sin(danceTime * 3 + walk * 0.2) * 1.2 : 0;
      ctx.fillStyle = '#120c08';
      ctx.beginPath();
      ctx.arc(ex - 4 + facingX * 0.8 + shift, ey, 1.2, 0, Math.PI * 2);
      ctx.arc(ex + 4 + facingX * 0.8 + shift, ey, 1.2, 0, Math.PI * 2);
      ctx.fill();

      if (danceMove >= 0) {
        // Nervous goofy grin!
        ctx.fillStyle = '#fff';
        roundRect(ctx, -3.5, ey + 4, 7, 3.2, 1.5);
        ctx.fill();
      } else if (eating) {
        // Munching mouth
        ctx.fillStyle = '#36130b';
        ctx.beginPath();
        ctx.arc(ex, ey + 5, 2.2 + Math.abs(Math.sin(danceTime * 16)) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (state === 'alert') {
        ctx.fillStyle = '#36130b';
        ctx.beginPath();
        ctx.arc(ex, ey + 5, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Open Engineering Textbook when blending in!
    if (reading) {
      ctx.save();
      ctx.translate(facingX * 10, -8);
      ctx.fillStyle = '#1d5bbf';
      roundRect(ctx, -12, -9, 24, 16, 2);
      ctx.fill();
      ctx.fillStyle = '#fffaf0';
      ctx.fillRect(-10, -7, 9, 12);
      ctx.fillRect(1, -7, 9, 12);
      ctx.strokeStyle = '#0e2d61';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-12, -9, 24, 16);
      ctx.restore();
    }

    ctx.restore();
  }

  // Ambient chilling student NPC
  function drawAmbientStudent(ctx, p, t) {
    const shirts = ['#f25c3b', '#3ca7e8', '#1fb870', '#f7c600'];
    const skins = ['#66381e', '#4f2b16', '#7d4829', '#5a311a'];
    const v = p.variant || 0;
    const bob = Math.sin(t * 2.5 + p.x) * 1;
    ctx.save();
    ctx.translate(p.x, p.y + bob);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = shirts[v % shirts.length];
    roundRect(ctx, -11, -10, 22, 16, 6);
    ctx.fill();
    ctx.fillStyle = skins[v % skins.length];
    ctx.beginPath();
    ctx.arc(0, -17, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14100e';
    ctx.beginPath();
    ctx.arc(0, -20, 9.5, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  }

  // Close-up expressive portrait renderer for HUD, Cutscenes, Cast & Epilogue
  function drawPortrait(canvas, id, mood) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const st = CHAR_STYLES[id] || CHAR_STYLES.chidi;
    ctx.clearRect(0, 0, w, h);

    // Warm themed background
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 4, w * 0.5, h * 0.5, w * 0.72);
    if (mood === 'panic') {
      bg.addColorStop(0, '#c93824'); bg.addColorStop(1, '#3b100b');
    } else if (mood === 'sweat') {
      bg.addColorStop(0, '#b87d14'); bg.addColorStop(1, '#382406');
    } else if (id === 'nkechi' || id === 'chinedu') {
      bg.addColorStop(0, '#c85a32'); bg.addColorStop(1, '#3b1b10');
    } else if (id === 'musa') {
      bg.addColorStop(0, '#2e5180'); bg.addColorStop(1, '#101d2e');
    } else if (id === 'tunde') {
      bg.addColorStop(0, '#782dc9'); bg.addColorStop(1, '#260d42');
    } else {
      bg.addColorStop(0, '#2d7a78'); bg.addColorStop(1, '#132e2e');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const s = w / 96;
    ctx.save();
    ctx.translate(cx, h * 0.58);
    ctx.scale(s, s);

    // Shoulders
    ctx.fillStyle = st.shirt;
    roundRect(ctx, -34, 14, 68, 34, 16);
    ctx.fill();
    if (st.apron) {
      ctx.fillStyle = st.apron;
      roundRect(ctx, -18, 20, 36, 26, 5);
      ctx.fill();
    }
    if (st.backpack) {
      ctx.fillStyle = '#f7c600';
      ctx.fillRect(-18, 16, 6, 26);
      ctx.fillRect(12, 16, 6, 26);
    }

    // Neck & Head
    ctx.fillStyle = st.skin;
    ctx.fillRect(-8, 6, 16, 14);
    ctx.beginPath();
    ctx.ellipse(0, -10, 22, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,5,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Hair / headwear
    if (st.headwrap) {
      ctx.fillStyle = st.headwrap;
      ctx.beginPath();
      ctx.arc(0, -18, 24, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(10, -34, 14, 10, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = st.headwrap2;
      ctx.fillRect(-22, -23, 44, 6);
    } else if (st.cap) {
      ctx.fillStyle = st.cap;
      ctx.beginPath();
      ctx.arc(0, -18, 23, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#0c1826';
      ctx.beginPath();
      ctx.ellipse(0, -19, 27, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f7c600';
      ctx.beginPath();
      ctx.arc(0, -29, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (st.bandana) {
      ctx.fillStyle = '#14100e';
      ctx.beginPath();
      ctx.arc(0, -17, 22, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = st.bandana;
      ctx.fillRect(-22, -25, 44, 8);
    } else if (st.bucketHat) {
      ctx.fillStyle = st.bucketHat;
      ctx.beginPath();
      ctx.ellipse(0, -21, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -22, 19, Math.PI, 0);
      ctx.fill();
    } else if (st.afro) {
      ctx.fillStyle = st.hair;
      ctx.beginPath();
      ctx.arc(0, -22, 27, Math.PI * 0.85, Math.PI * 0.15);
      ctx.fill();
    } else {
      ctx.fillStyle = st.hair || '#14100e';
      ctx.beginPath();
      ctx.arc(0, -18, 22, Math.PI * 0.94, Math.PI * 0.06);
      ctx.fill();
    }

    // Eyes
    const eyeR = mood === 'panic' ? 5.2 : 4;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-8.5, -10, eyeR, 0, Math.PI * 2);
    ctx.arc(8.5, -10, eyeR, 0, Math.PI * 2);
    ctx.fill();
    const px = mood === 'read' ? 1.8 : 0;
    ctx.fillStyle = '#140c08';
    ctx.beginPath();
    ctx.arc(-8.5 + px, -10, 2.1, 0, Math.PI * 2);
    ctx.arc(8.5 + px, -10, 2.1, 0, Math.PI * 2);
    ctx.fill();

    if (st.glasses) {
      ctx.strokeStyle = '#f7c600';
      ctx.lineWidth = 2;
      ctx.strokeRect(-15, -15, 12, 10);
      ctx.strokeRect(3, -15, 12, 10);
      ctx.beginPath(); ctx.moveTo(-3, -10); ctx.lineTo(3, -10); ctx.stroke();
    }

    // Eyebrows
    ctx.strokeStyle = '#140c08';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    if (mood === 'panic' || mood === 'sweat') {
      ctx.moveTo(-14, -16); ctx.lineTo(-4, -19);
      ctx.moveTo(4, -19); ctx.lineTo(14, -16);
    } else if (id === 'musa' || id === 'iya') {
      ctx.moveTo(-14, -18); ctx.lineTo(-4, -16);
      ctx.moveTo(4, -16); ctx.lineTo(14, -18);
    } else {
      ctx.moveTo(-14, -17); ctx.lineTo(-4, -17.5);
      ctx.moveTo(4, -17.5); ctx.lineTo(14, -17);
    }
    ctx.stroke();

    // Mouth
    ctx.strokeStyle = '#2b120a';
    ctx.fillStyle = '#fff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (mood === 'panic') {
      ctx.fillStyle = '#3d100a';
      ctx.ellipse(0, 2, 6, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (mood === 'sweat') {
      ctx.moveTo(-6, 3); ctx.quadraticCurveTo(0, -1, 6, 3); ctx.stroke();
    } else if (mood === 'eat') {
      ctx.fillStyle = '#f25c3b';
      ctx.arc(0, 2, 5, 0, Math.PI * 2); ctx.fill();
    } else if (mood === 'happy' || id === 'seyi' || id === 'nkechi') {
      ctx.arc(0, -1, 7, 0.15, Math.PI - 0.15);
      ctx.fill(); ctx.stroke();
    } else {
      ctx.arc(0, -2, 6, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }

    // Sweat drop
    if (mood === 'sweat' || mood === 'panic') {
      ctx.fillStyle = '#70e4ff';
      ctx.beginPath();
      ctx.moveTo(16, -24);
      ctx.quadraticCurveTo(21, -16, 16, -13);
      ctx.quadraticCurveTo(11, -16, 16, -24);
      ctx.fill();
    }

    // Tiny textbook peek
    if (mood === 'read') {
      ctx.fillStyle = '#1d5bbf';
      roundRect(ctx, -20, 4, 40, 26, 3);
      ctx.fill();
      ctx.fillStyle = '#fffaf0';
      ctx.fillRect(-16, 8, 14, 18);
      ctx.fillRect(2, 8, 14, 18);
    }

    // Graduation cap for Epilogue!
    if (mood === 'grad') {
      ctx.fillStyle = '#141418';
      ctx.beginPath();
      ctx.moveTo(0, -44); ctx.lineTo(30, -32); ctx.lineTo(0, -22); ctx.lineTo(-30, -32);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f7c600';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(24, -22); ctx.lineTo(24, -10); ctx.stroke();
    }

    ctx.restore();
  }

  window.CJ.ART = {
    roundRect,
    drawZone,
    drawCollider,
    drawCover,
    drawDanfo,
    drawKeke,
    drawCar,
    drawBoat,
    drawCritter,
    drawBreaker,
    drawInteractable,
    drawDisguiseRack,
    drawDoor,
    drawUmbrella,
    drawErrandBeacon,
    drawPropGround,
    drawPropOverhead,
    drawFoodItem,
    drawCharacter,
    drawAmbientStudent,
    drawPortrait
  };
})();
