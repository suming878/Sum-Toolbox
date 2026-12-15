// ==========================================================================
// 【Sum工具箱独立模块：coop.js v1.0 · 像素风《双人成行》实时联机闯关（零Emoji）】
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_coop_v1) return;
  win.__st_sum_coop_v1 = true;

  const K_MY_ID = 'st_sum_friend_myid_v1';
  const K_SHOP = 'st_sum_music_shop_v1';
  const TOPIC_PRE = 'st_sum_cloud_v6/coop_room/';
  const INV_PRE = 'st_sum_cloud_v6/coop_inv/';

  const lsGet = k => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };
  const myId = lsGet(K_MY_ID) || `sum-${Math.random().toString(36).slice(2, 6)}`;

  let myProfile = { name: lsGet('st_sum_friend_myname_v1') || '我', avatar: '' };
  let friendsCache = [];

  function syncFromIDB(cb) {
    if (!win.indexedDB) { cb && cb(); return; }
    try {
      const req = win.indexedDB.open('ST_Sum_Friends_DB_v1', 1);
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv')) { cb && cb(); return; }
        const tx = db.transaction('kv', 'readonly').objectStore('kv');
        const g1 = tx.get('profile_full'), g2 = tx.get('friends_full');
        let done = 0;
        const fin = () => { if (++done === 2 && cb) cb(); };
        g1.onsuccess = () => { if (g1.result?.v) myProfile = Object.assign(myProfile, g1.result.v); fin(); };
        g1.onerror = fin;
        g2.onsuccess = () => { if (Array.isArray(g2.result?.v)) friendsCache = g2.result.v; fin(); };
        g2.onerror = fin;
      };
      req.onerror = () => cb && cb();
    } catch (e) { cb && cb(); }
  }
  syncFromIDB();

  function addStars(n) {
    try {
      const s = Object.assign({ stars: 3, owned: ['none'], equipped: 'none', lastCheckin: '' }, JSON.parse(lsGet(K_SHOP) || '{}'));
      s.stars = (s.stars || 0) + n;
      lsSet(K_SHOP, JSON.stringify(s));
    } catch (e) {}
  }

  const SVG = {
    app: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="4"/><path d="M8 10v4"/><path d="M6 12h4"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/><circle cx="17.5" cy="13" r="1" fill="currentColor"/></svg>`,
    left: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    right: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
    up: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`,
    swap: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>`,
    reset: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`
  };

  // ========== 4 个手工设计的双人合作关卡（画布 480x270） ==========
  const LEVELS = [
    {
      name: '第一关 · 初遇之桥',
      hint: '一人踩住发光按钮展开桥梁，另一人过桥后再踩对面按钮接应！',
      spawns: [{ x: 30, y: 200 }, { x: 64, y: 200 }],
      goal: { x: 422, y: 176, w: 34, h: 44 },
      solids: [
        { x: 0, y: 220, w: 185, h: 50 },
        { x: 285, y: 220, w: 195, h: 50 },
        { x: 0, y: 0, w: 12, h: 270 },
        { x: 468, y: 0, w: 12, h: 270 }
      ],
      buttons: [
        { id: 'b1', x: 136, y: 214, w: 28, h: 6, color: '#FF7597', target: 'br1' },
        { id: 'b2', x: 312, y: 214, w: 28, h: 6, color: '#56CFE1', target: 'br1' }
      ],
      bridges: [
        { id: 'br1', x: 185, y: 220, w: 100, h: 12, color: '#FF7597', req: ['b1', 'b2'], mode: 'or' }
      ],
      movers: []
    },
    {
      name: '第二关 · 踩头飞跃',
      hint: '跳到队友头顶进行二段跳，登上高台踩下机关降下石门！',
      spawns: [{ x: 34, y: 200 }, { x: 74, y: 200 }],
      goal: { x: 422, y: 176, w: 34, h: 44 },
      solids: [
        { x: 0, y: 220, w: 480, h: 50 },
        { x: 140, y: 142, w: 110, h: 14 },
        { x: 290, y: 92, w: 120, h: 14 },
        { x: 0, y: 0, w: 12, h: 270 },
        { x: 468, y: 0, w: 12, h: 270 }
      ],
      buttons: [
        { id: 'b1', x: 340, y: 86, w: 28, h: 6, color: '#56CFE1', target: 'gate1' }
      ],
      bridges: [
        { id: 'gate1', x: 365, y: 140, w: 16, h: 80, color: '#56CFE1', req: ['b1'], mode: 'invert' }
      ],
      movers: []
    },
    {
      name: '第三关 · 星空电梯',
      hint: '一人乘移动平台上去踩下机关，帮队友架起通往终点的星光桥！',
      spawns: [{ x: 28, y: 200 }, { x: 64, y: 200 }],
      goal: { x: 422, y: 76, w: 34, h: 44 },
      solids: [
        { x: 0, y: 220, w: 165, h: 50 },
        { x: 230, y: 160, w: 115, h: 14 },
        { x: 35, y: 108, w: 115, h: 14 },
        { x: 365, y: 120, w: 115, h: 150 },
        { x: 0, y: 0, w: 12, h: 270 },
        { x: 468, y: 0, w: 12, h: 270 }
      ],
      buttons: [
        { id: 'b1', x: 75, y: 102, w: 28, h: 6, color: '#FF7597', target: 'br1' },
        { id: 'b2', x: 382, y: 114, w: 28, h: 6, color: '#56CFE1', target: 'br1' }
      ],
      bridges: [
        { id: 'br1', x: 255, y: 120, w: 110, h: 12, color: '#FF7597', req: ['b1', 'b2'], mode: 'or' }
      ],
      movers: [
        { x: 170, y: 208, w: 50, h: 10, x1: 170, y1: 208, x2: 170, y2: 112, speed: 0.018 }
      ]
    },
    {
      name: '第四关 · 双人成行',
      hint: '结合踩头跳、电梯与双机关，两人一起抵达星光之巅！',
      spawns: [{ x: 28, y: 200 }, { x: 64, y: 200 }],
      goal: { x: 223, y: 38, w: 34, h: 44 },
      solids: [
        { x: 0, y: 220, w: 140, h: 50 },
        { x: 340, y: 220, w: 140, h: 50 },
        { x: 175, y: 82, w: 130, h: 14 },
        { x: 30, y: 144, w: 90, h: 14 },
        { x: 360, y: 144, w: 90, h: 14 },
        { x: 0, y: 0, w: 12, h: 270 },
        { x: 468, y: 0, w: 12, h: 270 }
      ],
      buttons: [
        { id: 'b1', x: 60, y: 138, w: 26, h: 6, color: '#FF7597', target: 'brL' },
        { id: 'b2', x: 392, y: 138, w: 26, h: 6, color: '#56CFE1', target: 'brR' }
      ],
      bridges: [
        { id: 'brL', x: 140, y: 220, w: 200, h: 12, color: '#FF7597', req: ['b1'], mode: 'or' },
        { id: 'brR', x: 120, y: 126, w: 55, h: 10, color: '#56CFE1', req: ['b2'], mode: 'or' }
      ],
      movers: [
        { x: 305, y: 144, w: 48, h: 10, x1: 305, y1: 144, x2: 305, y2: 88, speed: 0.02 }
      ]
    }
  ];

  // ========== 联机与游戏核心状态 ==========
  let client = null, curRoom = '', partner = null, myRole = 0; // 0=小梅(粉), 1=小科(蓝)
  let onlineMode = false;
  let lvlIdx = 0;
  let activeSoloIdx = 0; // 单人模式当前操控角色
  let players = [];
  let particles = [];
  let starsBg = Array.from({ length: 42 }, () => ({
    x: Math.random() * 480, y: Math.random() * 210,
    s: Math.random() < 0.3 ? 2 : 1, p: Math.random() * 6.28
  }));
  let keys = { left: false, right: false, jump: false };
  let rafId = null, tickCount = 0, lastSyncTs = 0, winLock = false;

  function makePlayer(idx, sp) {
    return {
      idx, x: sp.x, y: sp.y, w: 16, h: 20,
      vx: 0, vy: 0, onGround: false, coyote: 0,
      facing: 1, squashX: 1, squashY: 1, blink: 0,
      color: idx === 0 ? '#FF7597' : '#56CFE1',
      scarf: idx === 0 ? '#FFE5EC' : '#CAF0F8',
      name: idx === 0 ? '小梅' : '小科'
    };
  }

  function loadLevel(i, broadcast = false) {
    lvlIdx = (i + LEVELS.length) % LEVELS.length;
    const lv = LEVELS[lvlIdx];
    players = [makePlayer(0, lv.spawns[0]), makePlayer(1, lv.spawns[1])];
    particles = [];
    winLock = false;
    updateHUD();
    if (broadcast && onlineMode && client && client.connected && curRoom) {
      try { client.publish(`${TOPIC_PRE}${curRoom}`, JSON.stringify({ from: myId, action: 'level', lvlIdx }), { qos: 0 }); } catch (e) {}
    }
  }

  // ========== MQTT 联机同步 ==========
  function loadMQTT(cb) {
    if (win.mqtt) return cb();
    if (doc.getElementById('st_sum_mqtt_cdn')) {
      const w = win.setInterval(() => { if (win.mqtt) { win.clearInterval(w); cb(); } }, 250);
      return;
    }
    const sc = doc.createElement('script');
    sc.id = 'st_sum_mqtt_cdn';
    sc.src = 'https://cdn.jsdelivr.net/npm/mqtt@5.3.4/dist/mqtt.min.js';
    sc.onload = () => cb();
    doc.head.appendChild(sc);
  }

  function initMQTT() {
    if (client) return;
    loadMQTT(() => {
      client = win.mqtt.connect('wss://broker.emqx.io:8084/mqtt', {
        clientId: `sum_coop_${myId}_${Math.random().toString(16).slice(2, 6)}`,
        clean: true, keepalive: 30, reconnectPeriod: 3000
      });
      client.on('connect', () => {
        client.subscribe(`${INV_PRE}${myId}`);
        if (curRoom) client.subscribe(`${TOPIC_PRE}${curRoom}`);
      });
      client.on('message', (topic, raw) => {
        try {
          const d = JSON.parse(raw.toString());
          if (!d || d.from === myId) return;
          if (topic === `${INV_PRE}${myId}`) { showInvitePopup(d); return; }
          if (topic === `${TOPIC_PRE}${curRoom}`) {
            if (d.action === 'pos' && players[d.role]) {
              const p = players[d.role];
              p.x = d.x; p.y = d.y; p.vx = d.vx; p.vy = d.vy; p.facing = d.facing;
            } else if (d.action === 'level') {
              loadLevel(d.lvlIdx, false);
            }
          }
        } catch (e) {}
      });
    });
  }
  initMQTT();

  function joinCoopRoom(fr, isHost) {
    if (!fr || !fr.id) return;
    if (curRoom && client && client.connected) client.unsubscribe(`${TOPIC_PRE}${curRoom}`);
    partner = fr;
    curRoom = [myId, fr.id].sort().join('_');
    onlineMode = true;
    myRole = isHost ? 0 : 1;
    if (client && client.connected) {
      client.subscribe(`${TOPIC_PRE}${curRoom}`);
      if (isHost) {
        client.publish(`${INV_PRE}${fr.id}`, JSON.stringify({
          from: myId, name: myProfile.name || '好友', room: curRoom, lvlIdx, ts: Date.now()
        }), { qos: 0 });
      }
    }
    updateHUD();
  }

  function showInvitePopup(d) {
    syncFromIDB(() => {
      doc.getElementById('sum_coop_inv')?.remove();
      const fr = friendsCache.find(x => x.id === d.from) || { id: d.from, name: d.name || '好友', avatar: '' };
      const el = doc.createElement('div');
      el.id = 'sum_coop_inv';
      el.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);left:50%;transform:translateX(-50%);width:calc(100% - 24px);max-width:400px;z-index:9999999;background:#FFFFFF;border:1px solid #ECEEF2;border-radius:16px;padding:10px 12px;box-shadow:0 10px 28px rgba(17,24,39,.14);display:flex;align-items:center;gap:10px;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;box-sizing:border-box;';
      el.innerHTML = `
        <div style="width:38px;height:38px;border-radius:50%;background:#F3F4F6;overflow:hidden;flex:none;display:flex;align-items:center;justify-content:center;font-weight:700;color:#4B5563;">${fr.avatar ? `<img src="${fr.avatar}" style="width:100%;height:100%;object-fit:cover;">` : fr.name.slice(0, 1)}</div>
        <div style="min-width:0;flex:1;">
          <div style="font-size:13px;font-weight:700;color:#111827;">${fr.name} <span style="font-size:11px;font-weight:400;color:#9CA3AF;">邀请玩双人成行</span></div>
          <div style="font-size:12px;color:#4B5563;">快来和我一起像素闯关！</div>
        </div>
        <button id="scoop_acc" style="background:#18181B;color:#FFF;border:none;border-radius:99px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;flex:none;">接受</button>
        <button id="scoop_ign" style="background:#F3F4F6;color:#6B7280;border:none;border-radius:99px;padding:6px 10px;font-size:12px;cursor:pointer;flex:none;">关闭</button>
      `;
      doc.body.appendChild(el);
      el.querySelector('#scoop_ign').onclick = () => el.remove();
      el.querySelector('#scoop_acc').onclick = () => {
        el.remove();
        openCoopFull();
        joinCoopRoom(fr, false);
        loadLevel(d.lvlIdx || 0, false);
      };
      win.setTimeout(() => el.remove(), 14000);
    });
  }

  // ========== 物理碰撞与游戏循环 ==========
  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function spawnDust(x, y, color, count = 5) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x, y, vx: (Math.random() - 0.5) * 2.2, vy: -Math.random() * 1.6,
        life: 18 + Math.random() * 12, maxLife: 30, size: 2 + Math.floor(Math.random() * 2), color
      });
    }
  }

  function stepPhysics() {
    const lv = LEVELS[lvlIdx];
    tickCount++;

    // 1. 更新移动平台
    const moverRects = lv.movers.map(m => {
      const t = (Math.sin(tickCount * m.speed) + 1) / 2;
      const nx = m.x1 + (m.x2 - m.x1) * t;
      const ny = m.y1 + (m.y2 - m.y1) * t;
      const dx = nx - m.x, dy = ny - m.y;
      m.x = nx; m.y = ny;
      return { x: m.x, y: m.y, w: m.w, h: m.h, dx, dy };
    });

    // 2. 检测按钮状态
    const pressed = {};
    lv.buttons.forEach(b => {
      const hit = players.some(p => overlap(p, { x: b.x, y: b.y - 4, w: b.w, h: b.h + 4 }));
      pressed[b.id] = hit;
    });

    // 3. 汇总当前生效的实体碰撞箱
    const activeBridges = [];
    lv.bridges.forEach(br => {
      const anyOn = br.req.some(id => pressed[id]);
      const active = br.mode === 'invert' ? !anyOn : anyOn;
      if (active) activeBridges.push(br);
    });
    const colliders = [...lv.solids, ...activeBridges, ...moverRects];

    // 4. 更新角色物理
    players.forEach((p, idx) => {
      const isControlled = onlineMode ? (idx === myRole) : (idx === activeSoloIdx);

      // 挤压动画回弹
      p.squashX += (1 - p.squashX) * 0.22;
      p.squashY += (1 - p.squashY) * 0.22;
      if (Math.random() < 0.008) p.blink = 8;
      if (p.blink > 0) p.blink--;

      if (onlineMode && !isControlled) return; // 联机模式下对方角色由网络同步位置

      if (isControlled) {
        if (keys.left) { p.vx = -2.35; p.facing = -1; }
        else if (keys.right) { p.vx = 2.35; p.facing = 1; }
        else { p.vx *= 0.72; if (Math.abs(p.vx) < 0.1) p.vx = 0; }

        if (keys.jump && (p.onGround || p.coyote > 0)) {
          p.vy = -5.75;
          p.onGround = false;
          p.coyote = 0;
          p.squashX = 0.78; p.squashY = 1.26;
          spawnDust(p.x + p.w / 2, p.y + p.h, '#FFF', 6);
        }
      } else {
        p.vx *= 0.75;
      }

      p.vy = Math.min(7.5, p.vy + 0.30);

      // 水平移动
      p.x += p.vx;
      for (const c of colliders) {
        if (overlap(p, c)) {
          if (p.vx > 0) p.x = c.x - p.w;
          else if (p.vx < 0) p.x = c.x + c.w;
          p.vx = 0;
        }
      }

      // 垂直移动
      const wasGround = p.onGround;
      p.onGround = false;
      p.y += p.vy;

      for (const c of colliders) {
        if (overlap(p, c)) {
          if (p.vy > 0) {
            p.y = c.y - p.h;
            p.vy = 0;
            p.onGround = true;
            if (c.dx) p.x += c.dx;
            if (c.dy) p.y += c.dy;
          } else if (p.vy < 0) {
            p.y = c.y + c.h;
            p.vy = 0;
          }
        }
      }

      // 经典双人机制：踩队友头顶！
      const other = players[1 - idx];
      if (other && p.vy >= 0) {
        const feetBox = { x: p.x + 2, y: p.y + p.h - 4, w: p.w - 4, h: 6 };
        const headBox = { x: other.x, y: other.y, w: other.w, h: 6 };
        if (overlap(feetBox, headBox) && p.y + p.h <= other.y + 8) {
          p.y = other.y - p.h;
          p.vy = 0;
          p.onGround = true;
        }
      }

      if (p.onGround) {
        p.coyote = 6;
        if (!wasGround) {
          p.squashX = 1.24; p.squashY = 0.78;
          spawnDust(p.x + p.w / 2, p.y + p.h, 'rgba(255,255,255,0.65)', 4);
        }
      } else if (p.coyote > 0) {
        p.coyote--;
      }

      // 掉出屏幕重生
      if (p.y > 280) {
        p.x = lv.spawns[idx].x; p.y = lv.spawns[idx].y; p.vx = 0; p.vy = 0;
      }
    });

    // 5. 联机广播自己的位置 (约 20Hz)
    const now = Date.now();
    if (onlineMode && client && client.connected && curRoom && now - lastSyncTs > 48) {
      lastSyncTs = now;
      const me = players[myRole];
      try {
        client.publish(`${TOPIC_PRE}${curRoom}`, JSON.stringify({
          from: myId, action: 'pos', role: myRole,
          x: Math.round(me.x * 10) / 10, y: Math.round(me.y * 10) / 10,
          vx: Math.round(me.vx * 10) / 10, vy: Math.round(me.vy * 10) / 10,
          facing: me.facing
        }), { qos: 0 });
      } catch (e) {}
    }

    // 6. 粒子更新
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx; pt.y += pt.vy; pt.life--;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // 7. 检测双人同时到达终点门
    if (!winLock && players.every(p => overlap(p, lv.goal))) {
      winLock = true;
      addStars(3);
      spawnDust(lv.goal.x + 17, lv.goal.y + 20, '#FFD166', 24);
      const hintEl = doc.getElementById('scoop_hint');
      if (hintEl) hintEl.textContent = `通关成功！获得 +3 星星，即将进入下一关...`;
      win.setTimeout(() => loadLevel(lvlIdx + 1, true), 1400);
    }

    return { pressed, activeBridges, moverRects };
  }

  // ========== 精致像素画布渲染 ==========
  function drawGame(ctx, state) {
    const lv = LEVELS[lvlIdx];
    // 1. 梦幻星空渐变背景
    const grad = ctx.createLinearGradient(0, 0, 0, 270);
    grad.addColorStop(0, '#161B33');
    grad.addColorStop(1, '#262B4D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 480, 270);

    // 远景微光星星
    starsBg.forEach(s => {
      const a = 0.35 + 0.55 * Math.sin(tickCount * 0.04 + s.p);
      ctx.fillStyle = `rgba(255, 248, 220, ${a.toFixed(2)})`;
      ctx.fillRect(Math.floor(s.x), Math.floor(s.y), s.s, s.s);
    });

    // 2. 暖木/砖石平台（带高光草边和阴影）
    lv.solids.forEach(s => {
      if (s.w <= 16) { // 边界墙
        ctx.fillStyle = '#1E223D';
        ctx.fillRect(s.x, s.y, s.w, s.h);
        return;
      }
      ctx.fillStyle = '#3B3F63';
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.fillStyle = '#535985';
      ctx.fillRect(s.x, s.y, s.w, 4);
      ctx.fillStyle = '#7C83B8';
      ctx.fillRect(s.x, s.y, s.w, 2);
      // 像素砖块纹理
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      for (let bx = s.x + 12; bx < s.x + s.w - 4; bx += 20) {
        ctx.fillRect(bx, s.y + 6, 2, Math.min(10, s.h - 6));
      }
    });

    // 3. 移动平台
    state.moverRects.forEach(m => {
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(Math.floor(m.x), Math.floor(m.y), m.w, m.h);
      ctx.fillStyle = '#FFE5B4';
      ctx.fillRect(Math.floor(m.x), Math.floor(m.y), m.w, 3);
    });

    // 4. 发光魔法桥 / 机关门
    lv.bridges.forEach(br => {
      const isOn = state.activeBridges.includes(br);
      if (isOn) {
        ctx.fillStyle = br.color;
        ctx.fillRect(br.x, br.y, br.w, br.h);
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillRect(br.x + 2, br.y + 2, br.w - 4, 2);
      } else {
        ctx.strokeStyle = br.color;
        ctx.globalAlpha = 0.28;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(br.x + 0.5, br.y + 0.5, br.w - 1, br.h - 1);
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }
    });

    // 5. 压力按钮
    lv.buttons.forEach(b => {
      const isDown = state.pressed[b.id];
      const h = isDown ? 2 : b.h;
      const y = b.y + (b.h - h);
      ctx.fillStyle = '#2B2F4A';
      ctx.fillRect(b.x - 2, b.y + b.h - 2, b.w + 4, 2);
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, y, b.w, h);
    });

    // 6. 终点双人传送门
    const g = lv.goal;
    const pulse = Math.sin(tickCount * 0.08) * 2;
    ctx.fillStyle = 'rgba(255, 209, 102, 0.16)';
    ctx.fillRect(g.x - 3 - pulse / 2, g.y - 3 - pulse / 2, g.w + 6 + pulse, g.h + 3 + pulse);
    ctx.fillStyle = '#FFD166';
    ctx.fillRect(g.x, g.y, g.w, 4);
    ctx.fillRect(g.x, g.y, 4, g.h);
    ctx.fillRect(g.x + g.w - 4, g.y, 4, g.h);
    ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
    ctx.fillRect(g.x + 4, g.y + 4, g.w - 8, g.h - 4);

    // 7. 绘制可爱像素双人角色
    players.forEach((p, idx) => {
      const isCtrl = onlineMode ? (idx === myRole) : (idx === activeSoloIdx);
      const cx = Math.floor(p.x + p.w / 2);
      const by = Math.floor(p.y + p.h);
      const w = Math.round(p.w * p.squashX);
      const h = Math.round(p.h * p.squashY);
      const x = Math.floor(cx - w / 2);
      const y = Math.floor(by - h);

      // 头顶当前操控小三角指示器
      if (isCtrl) {
        const bob = Math.floor(Math.sin(tickCount * 0.14) * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - 2, y - 9 + bob, 4, 2);
        ctx.fillRect(cx - 1, y - 7 + bob, 2, 2);
      }

      // 可爱小耳朵/呆毛
      ctx.fillStyle = p.color;
      ctx.fillRect(x + 2, y - 3, 3, 3);
      ctx.fillRect(x + w - 5, y - 3, 3, 3);

      // 身体主体
      ctx.fillStyle = p.color;
      ctx.fillRect(x, y, w, h - 2);
      // 柔和脸蛋
      ctx.fillStyle = '#FFF5EB';
      ctx.fillRect(x + 2, y + 3, w - 4, 8);
      // 围巾
      ctx.fillStyle = p.scarf;
      ctx.fillRect(x + 1, y + 11, w - 2, 3);
      // 小脚
      const step = (Math.abs(p.vx) > 0.3 && p.onGround) ? Math.floor(Math.sin(tickCount * 0.4) * 2) : 0;
      ctx.fillStyle = '#1E1B2E';
      ctx.fillRect(x + 3, by - 2 + Math.min(0, step), 3, 2);
      ctx.fillRect(x + w - 6, by - 2 + Math.min(0, -step), 3, 2);

      // 眨眼 & 朝向眼睛
      if (p.blink <= 0) {
        const exOff = p.facing > 0 ? 1 : -1;
        ctx.fillStyle = '#1E1B2E';
        ctx.fillRect(cx - 4 + exOff, y + 5, 2, 3);
        ctx.fillRect(cx + 2 + exOff, y + 5, 2, 3);
        // 腮红
        ctx.fillStyle = 'rgba(255, 117, 151, 0.55)';
        ctx.fillRect(cx - 5 + exOff, y + 8, 2, 1);
        ctx.fillRect(cx + 3 + exOff, y + 8, 2, 1);
      }
    });

    // 8. 粒子特效
    particles.forEach(pt => {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.floor(pt.x), Math.floor(pt.y), pt.size, pt.size);
    });
    ctx.globalAlpha = 1;
  }

  function gameLoop() {
    const cv = doc.getElementById('scoop_canvas');
    if (!cv) { rafId = null; return; }
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const state = stepPhysics();
    drawGame(ctx, state);
    rafId = win.requestAnimationFrame(gameLoop);
  }

  function updateHUD() {
    const root = doc.getElementById('sum_coop_full');
    if (!root) return;
    const lv = LEVELS[lvlIdx];
    root.querySelector('#scoop_lvl_name').textContent = lv.name;
    root.querySelector('#scoop_hint').textContent = lv.hint;
    const modeTag = root.querySelector('#scoop_mode_tag');
    if (onlineMode && partner) {
      modeTag.textContent = `联机中 · ${partner.name} (${myRole === 0 ? '你是小梅' : '你是小科'})`;
    } else {
      modeTag.textContent = `单人双控 · 当前：${activeSoloIdx === 0 ? '小梅(粉)' : '小科(蓝)'}`;
    }
    const swapBtn = root.querySelector('#scoop_btn_swap');
    if (swapBtn) swapBtn.style.display = onlineMode ? 'none' : 'flex';
  }

  function openFriendInvite() {
    syncFromIDB(() => {
      doc.getElementById('scoop_pk_ov')?.remove();
      const ov = doc.createElement('div'); ov.id = 'scoop_pk_ov';
      ov.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;';
      ov.innerHTML = `<div style="width:100%;max-height:72%;background:#FFF;border-radius:20px 20px 0 0;padding:16px 16px calc(20px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;box-sizing:border-box;overflow-y:auto;"><div style="display:flex;justify-content:space-between;align-items:center;"><b style="font-size:15px;color:#111827;">邀请好友一起玩双人成行</b><button id="scoop_pk_c" style="background:#F3F4F6;color:#4B5563;border:none;border-radius:99px;padding:5px 12px;font-size:12px;cursor:pointer;">关闭</button></div><div id="scoop_pk_list" style="display:flex;flex-direction:column;gap:8px;"></div></div>`;
      doc.body.appendChild(ov);
      ov.onclick = e => { if (e.target === ov) ov.remove(); };
      ov.querySelector('#scoop_pk_c').onclick = () => ov.remove();
      const box = ov.querySelector('#scoop_pk_list');
      if (!friendsCache.length) { box.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12.5px;padding:24px 0;">还没有添加好友</div>'; return; }
      friendsCache.forEach(fr => {
        const row = doc.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:#F7F8FA;border-radius:14px;';
        row.innerHTML = `<div style="display:flex;align-items:center;gap:10px;"><div style="width:36px;height:36px;border-radius:50%;background:#E5E7EB;overflow:hidden;display:flex;align-items:center;justify-content:center;font-weight:700;color:#4B5563;">${fr.avatar ? `<img src="${fr.avatar}" style="width:100%;height:100%;object-fit:cover;">` : (fr.name || '友').slice(0, 1)}</div><span style="font-size:13.5px;font-weight:600;color:#111827;">${fr.name}</span></div><button style="background:#18181B;color:#FFF;border:none;border-radius:99px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;">邀请</button>`;
        row.querySelector('button').onclick = () => {
          joinCoopRoom(fr, true);
          ov.remove();
          if (win.toastr) win.toastr.info(`已向「${fr.name}」发送双人成行邀请`, 'Sum好友联机');
        };
        box.appendChild(row);
      });
    });
  }

  function injectCSS() {
    if (doc.getElementById('sum_coop_v1_css')) return;
    const st = doc.createElement('style');
    st.id = 'sum_coop_v1_css';
    st.textContent = `
      #sum_coop_full {
        position: fixed; inset: 0; z-index: 999998; background: #121629;
        display: flex; flex-direction: column; justify-content: space-between;
        padding: calc(env(safe-area-inset-top, 0px) + 10px) 14px calc(env(safe-area-inset-bottom, 0px) + 14px);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
        box-sizing: border-box; user-select: none; -webkit-user-select: none; touch-action: none;
      }
      .scoop-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex: none; }
      .scoop-btn {
        background: rgba(255,255,255,0.1); color: #F8FAFC; border: 1px solid rgba(255,255,255,0.14);
        border-radius: 99px; padding: 6px 12px; font-size: 12px; font-weight: 600;
        display: inline-flex; align-items: center; gap: 5px; cursor: pointer;
      }
      .scoop-btn.accent { background: #FF7597; color: #FFF; border-color: #FF7597; }
      .scoop-stage-wrap {
        flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
        gap: 10px; min-height: 0; margin: 8px 0;
      }
      #scoop_canvas {
        width: 100%; max-width: 560px; aspect-ratio: 16 / 9;
        border-radius: 14px; border: 2px solid rgba(255,255,255,0.15);
        box-shadow: 0 16px 40px rgba(0,0,0,0.45);
        image-rendering: pixelated; background: #161B33; display: block;
      }
      .scoop-hint { font-size: 12px; color: rgba(255,255,255,0.75); text-align: center; padding: 0 8px; line-height: 1.4; }
      .scoop-pad {
        display: flex; align-items: center; justify-content: space-between;
        padding: 4px 6px 6px; flex: none;
      }
      .scoop-dpad { display: flex; gap: 12px; }
      .scoop-rpad { display: flex; gap: 12px; align-items: center; }
      .scoop-key {
        width: 58px; height: 58px; border-radius: 50%;
        background: rgba(255,255,255,0.12); border: 1.5px solid rgba(255,255,255,0.2);
        color: #FFFFFF; display: flex; align-items: center; justify-content: center;
        cursor: pointer; touch-action: none;
      }
      .scoop-key:active { background: rgba(255,255,255,0.28); transform: scale(0.94); }
      .scoop-key.jump { width: 64px; height: 64px; background: #56CFE1; border-color: #90E0EF; color: #0F172A; }
      .scoop-key.swap { width: 48px; height: 48px; background: rgba(255,117,151,0.24); border-color: #FF7597; color: #FFE5EC; }
    `;
    doc.head.appendChild(st);
  }

  function bindHold(el, keyName) {
    const down = e => { e.preventDefault(); keys[keyName] = true; };
    const up = e => { e.preventDefault(); keys[keyName] = false; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  }

  function onKeyDown(e) {
    if (!doc.getElementById('sum_coop_full')) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') keys.jump = true;
    if ((e.key === 'Tab' || e.key === 'q' || e.key === 'Q') && !onlineMode) {
      e.preventDefault(); activeSoloIdx = 1 - activeSoloIdx; updateHUD();
    }
  }
  function onKeyUp(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') keys.jump = false;
  }

  function openCoopFull() {
    injectCSS();
    doc.getElementById('sum_coop_full')?.remove();
    const root = doc.createElement('div');
    root.id = 'sum_coop_full';
    root.innerHTML = `
      <div class="scoop-top">
        <button id="scoop_exit" class="scoop-btn">退出</button>
        <div style="text-align:center;min-width:0;flex:1;">
          <div id="scoop_lvl_name" style="font-size:13.5px;font-weight:700;color:#FFF;"></div>
          <div id="scoop_mode_tag" style="font-size:10.5px;color:#94A3B8;margin-top:1px;"></div>
        </div>
        <div style="display:flex;gap:6px;">
          <button id="scoop_reset" class="scoop-btn" title="重开本关">${SVG.reset}</button>
          <button id="scoop_inv" class="scoop-btn accent">邀好友</button>
        </div>
      </div>

      <div class="scoop-stage-wrap">
        <canvas id="scoop_canvas" width="480" height="270"></canvas>
        <div id="scoop_hint" class="scoop-hint"></div>
      </div>

      <div class="scoop-pad">
        <div class="scoop-dpad">
          <button id="scoop_btn_l" class="scoop-key" type="button">${SVG.left}</button>
          <button id="scoop_btn_r" class="scoop-key" type="button">${SVG.right}</button>
        </div>
        <div class="scoop-rpad">
          <button id="scoop_btn_swap" class="scoop-key swap" type="button" title="切换角色">${SVG.swap}</button>
          <button id="scoop_btn_j" class="scoop-key jump" type="button">${SVG.up}</button>
        </div>
      </div>
    `;
    doc.body.appendChild(root);

    bindHold(root.querySelector('#scoop_btn_l'), 'left');
    bindHold(root.querySelector('#scoop_btn_r'), 'right');
    bindHold(root.querySelector('#scoop_btn_j'), 'jump');
    root.querySelector('#scoop_btn_swap').onclick = () => { activeSoloIdx = 1 - activeSoloIdx; updateHUD(); };
    root.querySelector('#scoop_reset').onclick = () => loadLevel(lvlIdx, true);
    root.querySelector('#scoop_inv').onclick = openFriendInvite;
    root.querySelector('#scoop_exit').onclick = () => {
      win.cancelAnimationFrame(rafId); rafId = null;
      win.removeEventListener('keydown', onKeyDown);
      win.removeEventListener('keyup', onKeyUp);
      onlineMode = false; partner = null;
      root.remove();
    };

    win.addEventListener('keydown', onKeyDown);
    win.addEventListener('keyup', onKeyUp);

    loadLevel(lvlIdx, false);
    if (!rafId) rafId = win.requestAnimationFrame(gameLoop);
  }

  // 自动挂载到主页「App」网格
  win.setInterval(() => {
    const appGrid = doc.querySelector('.sfr-app-grid');
    if (appGrid && !doc.getElementById('sfr_open_app_coop')) {
      const item = doc.createElement('div');
      item.id = 'sfr_open_app_coop';
      item.className = 'sfr-app-item';
      item.innerHTML = `<div class="sfr-app-icon">${SVG.app}</div><div class="sfr-app-lbl">双人成行</div>`;
      item.onclick = openCoopFull;
      appGrid.insertBefore(item, appGrid.firstChild);
    }
  }, 450);
})();
