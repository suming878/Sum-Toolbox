// ==========================================================================
// 【Sum工具箱独立模块：coop.js v3.0 · 竖屏立体多层《双人成行》50关 + 钥匙/传送门/机关】
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_coop_v3) return;
  win.__st_sum_coop_v3 = true;

  const K_MY_ID = 'st_sum_friend_myid_v1';
  const K_SHOP = 'st_sum_music_shop_v1';
  const K_PROG = 'st_sum_coop_prog_v3';
  const TOPIC_PRE = 'st_sum_cloud_v6/coop3_room/';
  const INV_PRE = 'st_sum_cloud_v6/coop3_inv/';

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

  function loadProg() {
    try { return Object.assign({ unlocked: 1, current: 0 }, JSON.parse(lsGet(K_PROG) || '{}')); }
    catch (e) { return { unlocked: 1, current: 0 }; }
  }
  function saveProg(p) { lsSet(K_PROG, JSON.stringify(p)); }
  let prog = loadProg();

  function addStars(n) {
    try {
      const s = Object.assign({ stars: 3, owned: ['none'], equipped: 'none', lastCheckin: '' }, JSON.parse(lsGet(K_SHOP) || '{}'));
      s.stars = (s.stars || 0) + n;
      lsSet(K_SHOP, JSON.stringify(s));
    } catch (e) {}
  }

  const SVG = {
    app: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="4"/><path d="M8 10v4"/><path d="M6 12h4"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/><circle cx="17.5" cy="13" r="1" fill="currentColor"/></svg>`,
    down: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    left: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    right: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
    up: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`,
    swap: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>`,
    reset: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
    send: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`
  };

  // ========== 竖屏 360x440 立体多层 50 关设计 ==========
  const CW = 360, CH = 440;
  function build50Levels() {
    const levels = [];
    const walls = [{ x: 0, y: 0, w: 10, h: CH }, { x: CW - 10, y: 0, w: 10, h: CH }];

    for (let i = 0; i < 50; i++) {
      const n = i + 1;
      const ch = Math.floor(i / 10);
      const sub = i % 10;
      const lv = {
        num: n,
        hint: '',
        spawns: [{ x: 26, y: 374 }, { x: 58, y: 374 }],
        goal: { x: 292, y: 66, w: 34, h: 42 },
        key: { x: 46, y: 84, got: false },
        solids: [...walls],
        buttons: [],
        bridges: [],
        springs: [],
        movers: [],
        spikes: [],
        portals: []
      };

      if (ch === 0) {
        // 第1章 (1-10)：多层搭桥 + 拿钥匙开门
        lv.hint = '先配合拿取金色钥匙解锁大门，再一起抵达顶层终点';
        const off = (sub % 3) * 10;
        lv.solids.push(
          { x: 10, y: 404, w: 340, h: 36 },
          { x: 10, y: 318, w: 135 - off, h: 14 },
          { x: 225 + off, y: 318, w: 125 - off, h: 14 },
          { x: 95, y: 230, w: 170, h: 14 },
          { x: 10, y: 142, w: 125, h: 14 },
          { x: 235, y: 142, w: 115, h: 14 }
        );
        lv.springs.push({ x: 306, y: 396, w: 26, h: 8 });
        lv.buttons.push(
          { id: 'b1', x: 158, y: 224, w: 28, h: 6, color: '#F43F5E' },
          { id: 'b2', x: 256, y: 136, w: 28, h: 6, color: '#3B82F6' }
        );
        lv.bridges.push(
          { id: 'br1', x: 145 - off, y: 318, w: 80 + off * 2, h: 10, color: '#F43F5E', req: ['b1', 'b2'], mode: 'or' },
          { id: 'br2', x: 135, y: 142, w: 100, h: 10, color: '#3B82F6', req: ['b1', 'b2'], mode: 'or' }
        );
        lv.springs.push({ x: 34, y: 310, w: 24, h: 8 });
        if (sub >= 3) lv.spikes.push({ x: 164, y: 396, w: 26 + sub * 2, h: 8 });
        lv.key = { x: 46, y: 112, got: false };
        lv.goal = { x: 296, y: 100, w: 34, h: 42 };
      } else if (ch === 1) {
        // 第2章 (11-20)：踩头高台 + 激光闸门
        lv.hint = '踩队友头顶借力上高台，踩住机关解除顶层闸门';
        const shift = (sub % 4) * 8;
        lv.solids.push(
          { x: 10, y: 404, w: 340, h: 36 },
          { x: 110 + shift, y: 330, w: 130, h: 14 },
          { x: 10, y: 252, w: 120, h: 14 },
          { x: 220, y: 252, w: 130, h: 14 },
          { x: 95, y: 174, w: 170, h: 14 },
          { x: 10, y: 106, w: 340, h: 14 }
        );
        lv.springs.push({ x: 36, y: 244, w: 24, h: 8 }, { x: 300, y: 244, w: 24, h: 8 });
        lv.buttons.push(
          { id: 'b1', x: 166, y: 168, w: 28, h: 6, color: '#F43F5E' },
          { id: 'b2', x: 44, y: 100, w: 28, h: 6, color: '#3B82F6' }
        );
        lv.bridges.push(
          { id: 'g1', x: 252, y: 36, w: 12, h: 70, color: '#F43F5E', req: ['b1', 'b2'], mode: 'invert' }
        );
        lv.spikes.push({ x: 150, y: 396, w: 30, h: 8 });
        if (sub >= 4) lv.spikes.push({ x: 160, y: 100, w: 24, h: 6 });
        lv.key = { x: 172, y: 74, got: false };
        lv.goal = { x: 294, y: 64, w: 34, h: 42 };
      } else if (ch === 2) {
        // 第3章 (21-30)：双色传送门迷宫
        lv.hint = '利用成对传送门穿梭高低层，分工拿钥匙并踩下机关';
        lv.solids.push(
          { x: 10, y: 404, w: 155, h: 36 },
          { x: 195, y: 404, w: 155, h: 36 },
          { x: 10, y: 292, w: 145, h: 14 },
          { x: 205, y: 292, w: 145, h: 14 },
          { x: 80, y: 196, w: 200, h: 14 },
          { x: 10, y: 112, w: 130, h: 14 },
          { x: 220, y: 112, w: 130, h: 14 }
        );
        lv.portals.push(
          { id: 'pA', x: 126, y: 368, w: 22, h: 32, toX: 222, toY: 256, color: '#8B5CF6' },
          { id: 'pB', x: 312, y: 256, w: 22, h: 32, toX: 34, toY: 76, color: '#0EA5E9' }
        );
        lv.buttons.push(
          { id: 'b1', x: 258, y: 286, w: 28, h: 6, color: '#F43F5E' },
          { id: 'b2', x: 86, y: 106, w: 28, h: 6, color: '#3B82F6' }
        );
        lv.bridges.push(
          { id: 'br1', x: 155, y: 292, w: 50, h: 10, color: '#F43F5E', req: ['b1'], mode: 'or' },
          { id: 'br2', x: 140, y: 112, w: 80, h: 10, color: '#3B82F6', req: ['b1', 'b2'], mode: 'or' }
        );
        lv.springs.push({ x: 36, y: 284, w: 24, h: 8 });
        if (sub >= 3) lv.spikes.push({ x: 162, y: 188, w: 32, h: 8 });
        lv.key = { x: 170, y: 162, got: false };
        lv.goal = { x: 294, y: 70, w: 34, h: 42 };
      } else if (ch === 3) {
        // 第4章 (31-40)：双电梯垂直配合
        lv.hint = '配合乘坐升降电梯，一人守住机关，另一人取钥匙并接应';
        const spd = 0.018 + sub * 0.0016;
        lv.solids.push(
          { x: 10, y: 404, w: 145, h: 36 },
          { x: 205, y: 404, w: 145, h: 36 },
          { x: 10, y: 274, w: 115, h: 14 },
          { x: 235, y: 274, w: 115, h: 14 },
          { x: 10, y: 132, w: 120, h: 14 },
          { x: 230, y: 132, w: 120, h: 14 }
        );
        lv.movers.push(
          { x: 155, y: 392, w: 50, h: 10, x1: 155, y1: 392, x2: 155, y2: 266, speed: spd },
          { x: 155, y: 250, w: 50, h: 10, x1: 155, y1: 250, x2: 155, y2: 134, speed: spd * 1.15 }
        );
        lv.buttons.push(
          { id: 'b1', x: 52, y: 268, w: 28, h: 6, color: '#F43F5E' },
          { id: 'b2', x: 278, y: 268, w: 28, h: 6, color: '#3B82F6' }
        );
        lv.bridges.push(
          { id: 'br1', x: 130, y: 132, w: 100, h: 10, color: '#F43F5E', req: ['b1', 'b2'], mode: 'or' }
        );
        lv.spikes.push({ x: 252, y: 396, w: 32, h: 8 });
        lv.key = { x: 46, y: 98, got: false };
        lv.goal = { x: 294, y: 90, w: 34, h: 42 };
      } else {
        // 第5章 (41-50)：终极高塔（电梯+传送门+弹簧+尖刺+双门）
        lv.hint = '终极高塔试炼！结合传送门、电梯、弹簧与双机关通关';
        const spd = 0.02 + sub * 0.0018;
        lv.solids.push(
          { x: 10, y: 404, w: 130, h: 36 },
          { x: 220, y: 404, w: 130, h: 36 },
          { x: 10, y: 300, w: 105, h: 14 },
          { x: 245, y: 300, w: 105, h: 14 },
          { x: 105, y: 210, w: 150, h: 14 },
          { x: 10, y: 118, w: 115, h: 14 },
          { x: 235, y: 118, w: 115, h: 14 }
        );
        lv.movers.push({ x: 155, y: 392, w: 50, h: 10, x1: 155, y1: 392, x2: 155, y2: 290, speed: spd });
        lv.springs.push({ x: 300, y: 292, w: 24, h: 8 });
        lv.portals.push({ id: 'pA', x: 28, y: 264, w: 22, h: 32, toX: 34, toY: 82, color: '#8B5CF6' });
        lv.buttons.push(
          { id: 'b1', x: 166, y: 204, w: 28, h: 6, color: '#F43F5E' },
          { id: 'b2', x: 76, y: 112, w: 28, h: 6, color: '#3B82F6' }
        );
        lv.bridges.push(
          { id: 'br1', x: 125, y: 118, w: 110, h: 10, color: '#F43F5E', req: ['b1', 'b2'], mode: 'or' }
        );
        lv.spikes.push({ x: 124, y: 202, w: 24, h: 8 }, { x: 212, y: 202, w: 24, h: 8 });
        lv.key = { x: 170, y: 78, got: false };
        lv.goal = { x: 294, y: 76, w: 34, h: 42 };
      }

      levels.push(lv);
    }
    return levels;
  }

  const LEVELS = build50Levels();

  // ========== 联机与物理状态 ==========
  let client = null, curRoom = '', partner = null, myRole = 0;
  let onlineMode = false;
  let lvlIdx = Math.min(prog.current || 0, LEVELS.length - 1);
  let activeSoloIdx = 0;
  let players = [];
  let particles = [];
  let keyGot = false;
  let keys = { left: false, right: false, jump: false };
  let rafId = null, tickCount = 0, lastSyncTs = 0, winLock = false;

  const clouds = [
    { x: 40, y: 54, w: 54, s: 0.12 },
    { x: 210, y: 88, w: 68, s: 0.08 },
    { x: 130, y: 162, w: 46, s: 0.1 }
  ];

  function makePlayer(idx, sp) {
    return {
      idx, x: sp.x, y: sp.y, w: 22, h: 26,
      vx: 0, vy: 0, onGround: false, coyote: 0, portalCd: 0,
      facing: 1, squashX: 1, squashY: 1, blink: 0,
      color: idx === 0 ? '#F43F5E' : '#3B82F6',
      scarf: idx === 0 ? '#FDA4AF' : '#93C5FD',
      name: idx === 0 ? '小梅' : '小科',
      bubble: '', bubbleUntil: 0
    };
  }

  function loadLevel(i, broadcast = false) {
    lvlIdx = Math.max(0, Math.min(LEVELS.length - 1, i));
    prog.current = lvlIdx;
    saveProg(prog);
    const lv = LEVELS[lvlIdx];
    const oldB0 = players[0] ? { b: players[0].bubble, u: players[0].bubbleUntil } : null;
    const oldB1 = players[1] ? { b: players[1].bubble, u: players[1].bubbleUntil } : null;
    players = [makePlayer(0, lv.spawns[0]), makePlayer(1, lv.spawns[1])];
    if (oldB0) { players[0].bubble = oldB0.b; players[0].bubbleUntil = oldB0.u; }
    if (oldB1) { players[1].bubble = oldB1.b; players[1].bubbleUntil = oldB1.u; }
    keyGot = false;
    particles = [];
    winLock = false;
    updateHUD();
    if (broadcast && onlineMode && client && client.connected && curRoom) {
      try { client.publish(`${TOPIC_PRE}${curRoom}`, JSON.stringify({ from: myId, action: 'level', lvlIdx }), { qos: 0 }); } catch (e) {}
    }
  }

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
        clientId: `sum_coop3_${myId}_${Math.random().toString(16).slice(2, 6)}`,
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
              if (d.keyGot) keyGot = true;
            } else if (d.action === 'chat' && players[d.role]) {
              players[d.role].bubble = String(d.text || '').slice(0, 28);
              players[d.role].bubbleUntil = Date.now() + 6000;
            } else if (d.action === 'level') {
              loadLevel(d.lvlIdx, false);
            }
          }
        } catch (e) {}
      });
    });
  }
  initMQTT();

  function sendChatBubble(text) {
    const clean = (text || '').trim().slice(0, 28);
    if (!clean) return;
    const role = onlineMode ? myRole : activeSoloIdx;
    if (players[role]) {
      players[role].bubble = clean;
      players[role].bubbleUntil = Date.now() + 6000;
    }
    if (onlineMode && client && client.connected && curRoom) {
      try {
        client.publish(`${TOPIC_PRE}${curRoom}`, JSON.stringify({ from: myId, action: 'chat', role, text: clean }), { qos: 0 });
      } catch (e) {}
    }
  }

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
          <div style="font-size:12px;color:#4B5563;">正在第 ${(d.lvlIdx || 0) + 1} 关等你一起闯关</div>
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

  // ========== 物理引擎 ==========
  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function spawnDust(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x, y, vx: (Math.random() - 0.5) * 2.4, vy: -Math.random() * 1.8,
        life: 18 + Math.random() * 12, maxLife: 30, size: 2.5 + Math.random() * 2, color
      });
    }
  }

  function stepPhysics() {
    const lv = LEVELS[lvlIdx];
    tickCount++;

    clouds.forEach(c => { c.x += c.s; if (c.x > CW + 40) c.x = -c.w - 20; });

    const moverRects = lv.movers.map(m => {
      const t = (Math.sin(tickCount * m.speed) + 1) / 2;
      const nx = m.x1 + (m.x2 - m.x1) * t;
      const ny = m.y1 + (m.y2 - m.y1) * t;
      const dx = nx - m.x, dy = ny - m.y;
      m.x = nx; m.y = ny;
      return { x: m.x, y: m.y, w: m.w, h: m.h, dx, dy };
    });

    const pressed = {};
    lv.buttons.forEach(b => {
      pressed[b.id] = players.some(p => overlap(p, { x: b.x, y: b.y - 4, w: b.w, h: b.h + 4 }));
    });

    const activeBridges = [];
    lv.bridges.forEach(br => {
      const anyOn = br.req.some(id => pressed[id]);
      const active = br.mode === 'invert' ? !anyOn : anyOn;
      if (active) activeBridges.push(br);
    });
    const colliders = [...lv.solids, ...activeBridges, ...moverRects];

    players.forEach((p, idx) => {
      const isControlled = onlineMode ? (idx === myRole) : (idx === activeSoloIdx);
      p.squashX += (1 - p.squashX) * 0.22;
      p.squashY += (1 - p.squashY) * 0.22;
      if (Math.random() < 0.008) p.blink = 8;
      if (p.blink > 0) p.blink--;
      if (p.portalCd > 0) p.portalCd--;

      if (onlineMode && !isControlled) return;

      if (isControlled) {
        if (keys.left) { p.vx = -2.65; p.facing = -1; }
        else if (keys.right) { p.vx = 2.65; p.facing = 1; }
        else { p.vx *= 0.72; if (Math.abs(p.vx) < 0.1) p.vx = 0; }

        if (keys.jump && (p.onGround || p.coyote > 0)) {
          p.vy = -6.9; p.onGround = false; p.coyote = 0;
          p.squashX = 0.76; p.squashY = 1.26;
          spawnDust(p.x + p.w / 2, p.y + p.h, '#94A3B8', 5);
        }
      } else {
        p.vx *= 0.75;
      }

      p.vy = Math.min(8.5, p.vy + 0.32);

      p.x += p.vx;
      for (const c of colliders) {
        if (overlap(p, c)) {
          if (p.vx > 0) p.x = c.x - p.w;
          else if (p.vx < 0) p.x = c.x + c.w;
          p.vx = 0;
        }
      }

      const wasGround = p.onGround;
      p.onGround = false;
      p.y += p.vy;

      for (const c of colliders) {
        if (overlap(p, c)) {
          if (p.vy > 0) {
            p.y = c.y - p.h; p.vy = 0; p.onGround = true;
            if (c.dx) p.x += c.dx;
            if (c.dy) p.y += c.dy;
          } else if (p.vy < 0) {
            p.y = c.y + c.h; p.vy = 0;
          }
        }
      }

      // 踩队友头顶二段跳
      const other = players[1 - idx];
      if (other && p.vy >= 0) {
        const feet = { x: p.x + 2, y: p.y + p.h - 5, w: p.w - 4, h: 7 };
        const head = { x: other.x, y: other.y, w: other.w, h: 7 };
        if (overlap(feet, head) && p.y + p.h <= other.y + 10) {
          p.y = other.y - p.h; p.vy = 0; p.onGround = true;
        }
      }

      // 弹簧弹射
      lv.springs.forEach(sp => {
        if (overlap(p, sp)) {
          p.vy = -9.8; p.onGround = false;
          p.squashX = 0.7; p.squashY = 1.34;
          spawnDust(sp.x + sp.w / 2, sp.y, '#F59E0B', 8);
        }
      });

      // 传送门
      if (p.portalCd <= 0) {
        lv.portals.forEach(pt => {
          if (overlap(p, pt)) {
            p.x = pt.toX; p.y = pt.toY; p.vy = -2; p.portalCd = 45;
            spawnDust(pt.toX + 10, pt.toY + 14, pt.color, 10);
          }
        });
      }

      // 拿金色钥匙
      if (!keyGot && lv.key && overlap(p, { x: lv.key.x - 10, y: lv.key.y - 10, w: 20, h: 20 })) {
        keyGot = true;
        spawnDust(lv.key.x, lv.key.y, '#F59E0B', 14);
      }

      // 尖刺或掉落重生
      const hitSpike = lv.spikes.some(sk => overlap(p, sk));
      if (hitSpike || p.y > CH + 20) {
        spawnDust(p.x + p.w / 2, p.y + p.h / 2, p.color, 9);
        p.x = lv.spawns[idx].x; p.y = lv.spawns[idx].y; p.vx = 0; p.vy = 0;
      }

      if (p.onGround) {
        p.coyote = 6;
        if (!wasGround) { p.squashX = 1.22; p.squashY = 0.8; }
      } else if (p.coyote > 0) p.coyote--;
    });

    const now = Date.now();
    if (onlineMode && client && client.connected && curRoom && now - lastSyncTs > 48) {
      lastSyncTs = now;
      const me = players[myRole];
      try {
        client.publish(`${TOPIC_PRE}${curRoom}`, JSON.stringify({
          from: myId, action: 'pos', role: myRole, keyGot,
          x: Math.round(me.x * 10) / 10, y: Math.round(me.y * 10) / 10,
          vx: Math.round(me.vx * 10) / 10, vy: Math.round(me.vy * 10) / 10,
          facing: me.facing
        }), { qos: 0 });
      } catch (e) {}
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx; pt.y += pt.vy; pt.life--;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    if (!winLock && keyGot && players.every(p => overlap(p, lv.goal))) {
      winLock = true;
      addStars(3);
      if (lvlIdx + 2 > prog.unlocked) {
        prog.unlocked = Math.min(LEVELS.length, lvlIdx + 2);
        saveProg(prog);
      }
      spawnDust(lv.goal.x + 17, lv.goal.y + 20, '#F59E0B', 24);
      const hintEl = doc.getElementById('scoop_hint');
      if (hintEl) hintEl.textContent = `第 ${lv.num} 关通关！+3 星星，即将进入下一关...`;
      win.setTimeout(() => loadLevel((lvlIdx + 1) % LEVELS.length, true), 1200);
    }

    return { pressed, activeBridges, moverRects };
  }

  // ========== 极简插画级纯白美学渲染 ==========
  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawGame(ctx, state) {
    const lv = LEVELS[lvlIdx];
    const now = Date.now();

    // 1. 柔和清透天空渐变（雾蓝 -> 奶油纯白）
    const bg = ctx.createLinearGradient(0, 0, 0, CH);
    bg.addColorStop(0, '#EEF2F8');
    bg.addColorStop(0.55, '#F8FAFC');
    bg.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CW, CH);

    // 远景极简几何山峦（增加空间层次）
    ctx.fillStyle = 'rgba(203, 213, 225, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, CH); ctx.lineTo(80, 260); ctx.lineTo(190, CH); ctx.fill();
    ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.beginPath();
    ctx.moveTo(140, CH); ctx.lineTo(270, 220); ctx.lineTo(CW, CH); ctx.fill();

    // 柔和飘动云朵
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    clouds.forEach(c => {
      drawRoundRect(ctx, c.x, c.y, c.w, 14, 7); ctx.fill();
      drawRoundRect(ctx, c.x + 12, c.y - 7, c.w * 0.5, 12, 6); ctx.fill();
    });

    // 2. 立体带阴影建筑平台
    lv.solids.forEach(s => {
      if (s.w <= 12) {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(s.x, s.y, s.w, s.h);
        return;
      }
      // 柔和投影
      ctx.fillStyle = 'rgba(15, 23, 42, 0.05)';
      drawRoundRect(ctx, s.x, s.y + 4, s.w, s.h, 5); ctx.fill();
      // 主体
      ctx.fillStyle = '#FFFFFF';
      drawRoundRect(ctx, s.x, s.y, s.w, s.h, 5); ctx.fill();
      // 顶面深灰精致描边
      ctx.fillStyle = '#1E293B';
      drawRoundRect(ctx, s.x, s.y, s.w, 4.5, 2.5); ctx.fill();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      drawRoundRect(ctx, s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1, 5); ctx.stroke();
    });

    // 3. 移动升降电梯
    state.moverRects.forEach(m => {
      ctx.fillStyle = '#1E293B';
      drawRoundRect(ctx, m.x, m.y, m.w, m.h, 4); ctx.fill();
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(m.x + 8, m.y + 4, m.w - 16, 2);
    });

    // 4. 弹簧床
    lv.springs.forEach(sp => {
      ctx.fillStyle = '#F59E0B';
      drawRoundRect(ctx, sp.x, sp.y, sp.w, 4, 2); ctx.fill();
      ctx.fillStyle = '#64748B';
      ctx.fillRect(sp.x + 5, sp.y + 4, 3, 4);
      ctx.fillRect(sp.x + sp.w - 8, sp.y + 4, 3, 4);
    });

    // 5. 尖刺障碍
    lv.spikes.forEach(sk => {
      ctx.fillStyle = '#EF4444';
      const cnt = Math.max(2, Math.floor(sk.w / 8));
      const sw = sk.w / cnt;
      for (let i = 0; i < cnt; i++) {
        ctx.beginPath();
        ctx.moveTo(sk.x + i * sw, sk.y + sk.h);
        ctx.lineTo(sk.x + i * sw + sw / 2, sk.y);
        ctx.lineTo(sk.x + (i + 1) * sw, sk.y + sk.h);
        ctx.closePath();
        ctx.fill();
      }
    });

    // 6. 传送门
    lv.portals.forEach(pt => {
      const pulse = Math.sin(tickCount * 0.1) * 2;
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = 0.16;
      drawRoundRect(ctx, pt.x - 2 - pulse / 2, pt.y - 2, pt.w + 4 + pulse, pt.h + 2, 12); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 2;
      drawRoundRect(ctx, pt.x, pt.y, pt.w, pt.h, 10); ctx.stroke();
      ctx.lineWidth = 1;
    });

    // 7. 机关光桥/激光闸门
    lv.bridges.forEach(br => {
      const isOn = state.activeBridges.includes(br);
      if (isOn) {
        ctx.fillStyle = br.color;
        drawRoundRect(ctx, br.x, br.y, br.w, br.h, 4); ctx.fill();
      } else {
        ctx.strokeStyle = br.color;
        ctx.globalAlpha = 0.3;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(br.x + 0.5, br.y + 0.5, br.w - 1, br.h - 1);
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }
    });

    // 8. 压力按钮
    lv.buttons.forEach(b => {
      const isDown = state.pressed[b.id];
      const h = isDown ? 2 : b.h;
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(b.x - 2, b.y + b.h - 2, b.w + 4, 2);
      ctx.fillStyle = b.color;
      drawRoundRect(ctx, b.x, b.y + (b.h - h), b.w, h, 2); ctx.fill();
    });

    // 9. 金色钥匙（未拿到时悬浮呼吸）
    if (!keyGot && lv.key) {
      const ky = lv.key.y + Math.sin(tickCount * 0.09) * 3;
      ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
      ctx.beginPath(); ctx.arc(lv.key.x, ky, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(lv.key.x - 3, ky, 4.5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(lv.key.x + 1.5, ky); ctx.lineTo(lv.key.x + 9, ky); ctx.lineTo(lv.key.x + 9, ky + 3.5); ctx.stroke();
      ctx.lineWidth = 1;
    }

    // 10. 终点拱门（拿到钥匙后亮起金色）
    const g = lv.goal;
    ctx.fillStyle = keyGot ? 'rgba(245, 158, 11, 0.18)' : 'rgba(148, 163, 184, 0.14)';
    drawRoundRect(ctx, g.x - 2, g.y - 2, g.w + 4, g.h + 2, 17); ctx.fill();
    ctx.strokeStyle = keyGot ? '#F59E0B' : '#94A3B8';
    ctx.lineWidth = 2.2;
    drawRoundRect(ctx, g.x, g.y, g.w, g.h, 15); ctx.stroke();
    ctx.lineWidth = 1;

    // 11. 可爱立体 Q 版角色 + 头顶聊天气泡
    players.forEach((p, idx) => {
      const isCtrl = onlineMode ? (idx === myRole) : (idx === activeSoloIdx);
      const cx = p.x + p.w / 2;
      const by = p.y + p.h;
      const w = p.w * p.squashX;
      const h = p.h * p.squashY;
      const x = cx - w / 2;
      const y = by - h;

      // 投影
      ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
      ctx.beginPath(); ctx.ellipse(cx, by + 1, 9, 3, 0, 0, Math.PI * 2); ctx.fill();

      // 小耳朵
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(x + 5, y + 1, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + w - 5, y + 1, 3.8, 0, Math.PI * 2); ctx.fill();

      // 身体
      ctx.fillStyle = p.color;
      drawRoundRect(ctx, x, y, w, h - 3, 8); ctx.fill();

      // 小脸
      ctx.fillStyle = '#FFFFFF';
      drawRoundRect(ctx, x + 3, y + 4, w - 6, 11, 5); ctx.fill();

      // 围巾
      ctx.fillStyle = p.scarf;
      drawRoundRect(ctx, x + 2, y + 15.5, w - 4, 3.5, 1.5); ctx.fill();

      // 动态小脚
      const step = (Math.abs(p.vx) > 0.3 && p.onGround) ? Math.sin(tickCount * 0.42) * 2.5 : 0;
      ctx.fillStyle = '#1E293B';
      drawRoundRect(ctx, x + 4, by - 3.5 + Math.min(0, step), 4.5, 3.5, 1.5); ctx.fill();
      drawRoundRect(ctx, x + w - 8.5, by - 3.5 + Math.min(0, -step), 4.5, 3.5, 1.5); ctx.fill();

      // 眼睛与腮红
      if (p.blink <= 0) {
        const ex = p.facing > 0 ? 1.5 : -1.5;
        ctx.fillStyle = '#1E293B';
        ctx.beginPath(); ctx.arc(cx - 3.5 + ex, y + 9.2, 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 3.5 + ex, y + 9.2, 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
        ctx.beginPath(); ctx.arc(cx - 5.5 + ex, y + 11.5, 1.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 5.5 + ex, y + 11.5, 1.4, 0, Math.PI * 2); ctx.fill();
      }

      // 当前操控指示
      if (isCtrl && (!p.bubble || now > p.bubbleUntil)) {
        const bob = Math.sin(tickCount * 0.14) * 2;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(cx - 3.5, y - 10 + bob);
        ctx.lineTo(cx + 3.5, y - 10 + bob);
        ctx.lineTo(cx, y - 5 + bob);
        ctx.closePath();
        ctx.fill();
      }

      // 头顶纯白聊天气泡
      if (p.bubble && now < p.bubbleUntil) {
        ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        const tw = Math.min(140, ctx.measureText(p.bubble).width);
        const bw = tw + 16, bh = 22;
        const bx = Math.max(12, Math.min(CW - 12 - bw, cx - bw / 2));
        const byTop = Math.max(8, y - bh - 10);

        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1;
        drawRoundRect(ctx, bx, byTop, bw, bh, 9);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#111827';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.bubble, bx + bw / 2, byTop + bh / 2 + 0.5, 134);
      }
    });

    // 12. 粒子
    particles.forEach(pt => {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size / 2, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function gameLoop() {
    const cv = doc.getElementById('scoop_canvas');
    if (!cv) { rafId = null; return; }
    const ctx = cv.getContext('2d');
    const state = stepPhysics();
    drawGame(ctx, state);
    rafId = win.requestAnimationFrame(gameLoop);
  }

  function updateHUD() {
    const root = doc.getElementById('sum_coop_full');
    if (!root) return;
    const lv = LEVELS[lvlIdx];
    root.querySelector('#scoop_lvl_pill').textContent = `第 ${lv.num} / 50 关 ▾`;
    root.querySelector('#scoop_hint').textContent = lv.hint;
    const swapBtn = root.querySelector('#scoop_btn_swap');
    if (swapBtn) swapBtn.style.display = onlineMode ? 'none' : 'flex';
  }

  function openLevelPicker() {
    doc.getElementById('scoop_lvl_ov')?.remove();
    const ov = doc.createElement('div'); ov.id = 'scoop_lvl_ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,.35);display:flex;align-items:flex-end;justify-content:center;';
    const renderGrid = () => {
      ov.innerHTML = `
        <div style="width:100%;max-height:78%;background:#FFF;border-radius:22px 22px 0 0;padding:16px 16px calc(20px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:12px;box-sizing:border-box;overflow-y:auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:15px;font-weight:700;color:#111827;">选择关卡 (共 50 关)</span>
            <div style="display:flex;gap:6px;">
              <button id="scoop_unlock_all" style="background:#F3F4F6;color:#374151;border:none;border-radius:99px;padding:5px 11px;font-size:11.5px;font-weight:600;cursor:pointer;">全解锁</button>
              <button id="scoop_lv_c" style="background:#18181B;color:#FFF;border:none;border-radius:99px;padding:5px 12px;font-size:11.5px;font-weight:600;cursor:pointer;">关闭</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;" id="scoop_lv_grid"></div>
        </div>
      `;
      ov.querySelector('#scoop_lv_c').onclick = () => ov.remove();
      ov.querySelector('#scoop_unlock_all').onclick = () => { prog.unlocked = 50; saveProg(prog); renderGrid(); };
      const grid = ov.querySelector('#scoop_lv_grid');
      LEVELS.forEach((lv, i) => {
        const locked = i + 1 > prog.unlocked;
        const cur = i === lvlIdx;
        const btn = doc.createElement('button');
        btn.style.cssText = `height:42px;border-radius:12px;border:1px solid ${cur ? '#18181B' : '#ECEEF2'};background:${cur ? '#18181B' : (locked ? '#F9FAFC' : '#FFFFFF')};color:${cur ? '#FFF' : (locked ? '#D1D5DB' : '#111827')};font-size:13px;font-weight:700;cursor:${locked ? 'not-allowed' : 'pointer'};`;
        btn.textContent = String(lv.num);
        if (!locked) btn.onclick = () => { loadLevel(i, true); ov.remove(); };
        grid.appendChild(btn);
      });
    };
    doc.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    renderGrid();
  }

  function openFriendInvite() {
    syncFromIDB(() => {
      doc.getElementById('scoop_pk_ov')?.remove();
      const ov = doc.createElement('div'); ov.id = 'scoop_pk_ov';
      ov.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,.35);display:flex;align-items:flex-end;justify-content:center;';
      ov.innerHTML = `<div style="width:100%;max-height:72%;background:#FFF;border-radius:22px 22px 0 0;padding:16px 16px calc(20px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;box-sizing:border-box;overflow-y:auto;"><div style="display:flex;justify-content:space-between;align-items:center;"><b style="font-size:15px;color:#111827;">邀请好友一起闯关</b><button id="scoop_pk_c" style="background:#F3F4F6;color:#4B5563;border:none;border-radius:99px;padding:5px 12px;font-size:12px;cursor:pointer;">关闭</button></div><div id="scoop_pk_list" style="display:flex;flex-direction:column;gap:8px;"></div></div>`;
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
          joinCoopRoom(fr, true); ov.remove();
          if (win.toastr) win.toastr.info(`已向「${fr.name}」发送双人成行邀请`, 'Sum好友联机');
        };
        box.appendChild(row);
      });
    });
  }

  function injectCSS() {
    if (doc.getElementById('sum_coop_v3_css')) return;
    const st = doc.createElement('style');
    st.id = 'sum_coop_v3_css';
    st.textContent = `
      #sum_coop_full {
        position: fixed; inset: 0; z-index: 999998; background: #F8FAFC;
        display: flex; flex-direction: column; justify-content: space-between;
        padding: calc(env(safe-area-inset-top, 0px) + 8px) 14px calc(env(safe-area-inset-bottom, 0px) + 12px);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
        box-sizing: border-box; user-select: none; -webkit-user-select: none;
      }
      .scoop-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex: none; }
      .scoop-icon-btn {
        width: 34px; height: 34px; border-radius: 50%; border: 1px solid #E2E8F0;
        background: #FFFFFF; color: #334155; display: flex; align-items: center; justify-content: center; cursor: pointer;
      }
      .scoop-pill {
        background: #FFFFFF; color: #0F172A; border: 1px solid #E2E8F0; border-radius: 99px;
        padding: 6px 14px; font-size: 12.5px; font-weight: 700; cursor: pointer;
        box-shadow: 0 2px 6px rgba(15,23,42,.04);
      }
      .scoop-inv-btn {
        background: #18181B; color: #FFFFFF; border: none; border-radius: 99px;
        padding: 7px 13px; font-size: 12px; font-weight: 600; cursor: pointer;
      }
      .scoop-stage-wrap {
        flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
        gap: 6px; min-height: 0; margin: 8px 0;
      }
      #scoop_canvas {
        height: 100%; max-height: 100%; max-width: 100%; aspect-ratio: 360 / 440;
        border-radius: 20px; border: 1px solid #E2E8F0;
        box-shadow: 0 12px 32px rgba(15,23,42,0.08);
        background: #F8FAFC; display: block; object-fit: contain;
      }
      .scoop-hint { font-size: 11.5px; color: #64748B; text-align: center; flex: none; }

      .scoop-chat-bar {
        display: flex; align-items: center; gap: 8px; background: #FFFFFF;
        border: 1px solid #E2E8F0; border-radius: 99px; padding: 3px 4px 3px 14px;
        box-shadow: 0 4px 12px rgba(15,23,42,.04); margin-bottom: 8px; flex: none;
      }
      .scoop-chat-bar input {
        flex: 1; border: none; background: transparent; font-size: 12.5px; color: #111827;
        outline: none; min-width: 0; user-select: text; -webkit-user-select: text;
      }
      .scoop-chat-bar button {
        width: 28px; height: 28px; border-radius: 50%; border: none;
        background: #18181B; color: #FFFFFF; display: flex; align-items: center; justify-content: center; cursor: pointer; flex: none;
      }

      .scoop-pad { display: flex; align-items: center; justify-content: space-between; padding: 0 4px; flex: none; }
      .scoop-dpad { display: flex; gap: 12px; }
      .scoop-rpad { display: flex; gap: 12px; align-items: center; }
      .scoop-key {
        width: 54px; height: 54px; border-radius: 50%;
        background: #FFFFFF; border: 1px solid #E2E8F0; color: #18181B;
        box-shadow: 0 6px 14px rgba(15,23,42,0.06);
        display: flex; align-items: center; justify-content: center; cursor: pointer; touch-action: none;
      }
      .scoop-key:active { background: #F1F5F9; transform: scale(0.94); }
      .scoop-key.jump { width: 58px; height: 58px; background: #18181B; border-color: #18181B; color: #FFFFFF; }
      .scoop-key.swap { width: 44px; height: 44px; background: #FFF1F2; border-color: #FECDD3; color: #E11D48; }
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
    if (doc.activeElement && doc.activeElement.tagName === 'INPUT') return;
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
        <button id="scoop_exit" class="scoop-icon-btn" title="退出">${SVG.down}</button>
        <button id="scoop_lvl_pill" class="scoop-pill" type="button">第 1 / 50 关 ▾</button>
        <div style="display:flex;gap:6px;align-items:center;">
          <button id="scoop_reset" class="scoop-icon-btn" title="重开本关">${SVG.reset}</button>
          <button id="scoop_inv" class="scoop-inv-btn" type="button">邀好友</button>
        </div>
      </div>

      <div class="scoop-stage-wrap">
        <canvas id="scoop_canvas" width="${CW}" height="${CH}"></canvas>
        <div id="scoop_hint" class="scoop-hint"></div>
      </div>

      <div class="scoop-chat-bar">
        <input id="scoop_chat_inp" placeholder="打字发头顶气泡，和队友实时沟通..." autocomplete="off">
        <button id="scoop_chat_send" type="button">${SVG.send}</button>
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
    root.querySelector('#scoop_lvl_pill').onclick = openLevelPicker;
    root.querySelector('#scoop_reset').onclick = () => loadLevel(lvlIdx, true);
    root.querySelector('#scoop_inv').onclick = openFriendInvite;

    const chatInp = root.querySelector('#scoop_chat_inp');
    const doSend = () => {
      const v = (chatInp.value || '').trim();
      if (!v) return;
      chatInp.value = '';
      chatInp.blur();
      sendChatBubble(v);
    };
    root.querySelector('#scoop_chat_send').onclick = doSend;
    chatInp.onkeydown = e => { if (e.key === 'Enter') doSend(); };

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
