// ==========================================================================
// 【Sum工具箱独立模块：farm.js v3.1 · 像素星露谷（可移动Q版小人 + 自由换装衣橱 + 好友偷菜）】
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_stardew_v31) return;
  win.__st_sum_stardew_v31 = true;

  const K_MY_ID = 'st_sum_friend_myid_v1';
  const K_SAVE = 'st_sum_stardew_v3_save';
  const K_SHOP = 'st_sum_music_shop_v1';
  const STATE_PRE = 'st_sum_cloud_v6/farm_state/';
  const ACT_PRE = 'st_sum_cloud_v6/farm_act/';

  const lsGet = k => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };
  const myId = lsGet(K_MY_ID) || `sum-${Math.random().toString(36).slice(2, 6)}`;

  const px = (rects, s = 26) =>
    `<svg width="${s}" height="${s}" viewBox="0 0 16 16" shape-rendering="crispEdges" style="display:block;flex:none;">${rects}</svg>`;

  const PX = {
    parsnip: (s = 26) => px(`<rect x="7" y="1" width="2" height="3" fill="#52B788"/><rect x="5" y="2" width="2" height="2" fill="#74C69D"/><rect x="9" y="2" width="2" height="2" fill="#74C69D"/><rect x="5" y="4" width="6" height="4" fill="#FFF3C4"/><rect x="6" y="8" width="4" height="3" fill="#FDE68A"/><rect x="7" y="11" width="2" height="3" fill="#F59E0B"/>`, s),
    berry: (s = 26) => px(`<rect x="6" y="2" width="4" height="2" fill="#40916C"/><rect x="7" y="1" width="2" height="1" fill="#52B788"/><rect x="4" y="4" width="8" height="5" fill="#EF476F"/><rect x="5" y="9" width="6" height="3" fill="#E63946"/><rect x="6" y="12" width="4" height="2" fill="#C1121F"/><rect x="6" y="6" width="1" height="1" fill="#FFE5EC"/><rect x="9" y="6" width="1" height="1" fill="#FFE5EC"/><rect x="7" y="9" width="1" height="1" fill="#FFE5EC"/>`, s),
    melon: (s = 26) => px(`<rect x="7" y="1" width="2" height="2" fill="#52B788"/><rect x="4" y="3" width="8" height="10" fill="#FF8FAB"/><rect x="3" y="5" width="10" height="6" fill="#FF8FAB"/><rect x="5" y="5" width="2" height="2" fill="#FFE5EC"/><rect x="9" y="8" width="2" height="2" fill="#FB6F92"/>`, s),
    pumpkin: (s = 26) => px(`<rect x="7" y="2" width="2" height="2" fill="#40916C"/><rect x="3" y="4" width="10" height="9" fill="#F77F00"/><rect x="2" y="6" width="12" height="5" fill="#F77F00"/><rect x="6" y="4" width="1" height="9" fill="#D62828" opacity=".35"/><rect x="9" y="4" width="1" height="9" fill="#D62828" opacity=".35"/>`, s),
    starfruit: (s = 26) => px(`<rect x="7" y="1" width="2" height="3" fill="#FFD166"/><rect x="2" y="5" width="12" height="3" fill="#F4A261"/><rect x="4" y="8" width="8" height="3" fill="#F4A261"/><rect x="3" y="11" width="3" height="3" fill="#E76F51"/><rect x="10" y="11" width="3" height="3" fill="#E76F51"/><rect x="6" y="6" width="4" height="3" fill="#FFF3B0"/>`, s),
    ancient: (s = 26) => px(`<rect x="7" y="1" width="2" height="2" fill="#40916C"/><rect x="4" y="3" width="8" height="9" fill="#4CC9F0"/><rect x="3" y="5" width="10" height="5" fill="#4895EF"/><rect x="5" y="5" width="2" height="2" fill="#CAF0F8"/><rect x="6" y="12" width="4" height="2" fill="#3F37C9"/>`, s),
    seed: (s = 22) => px(`<rect x="4" y="10" width="2" height="2" fill="#EFEBE9"/><rect x="9" y="11" width="2" height="2" fill="#D7CCC8"/><rect x="7" y="8" width="2" height="2" fill="#FFF8E1"/>`, s),
    sprout: (s = 24) => px(`<rect x="7" y="9" width="2" height="5" fill="#52B788"/><rect x="4" y="7" width="3" height="2" fill="#74C69D"/><rect x="9" y="6" width="3" height="2" fill="#95D5B2"/>`, s),
    chicken: (s = 30) => px(`<rect x="6" y="2" width="2" height="2" fill="#EF476F"/><rect x="5" y="4" width="6" height="4" fill="#FFFFFF"/><rect x="4" y="7" width="9" height="5" fill="#FFFFFF"/><rect x="3" y="8" width="2" height="2" fill="#F1F5F9"/><rect x="9" y="5" width="1" height="1" fill="#1E293B"/><rect x="11" y="6" width="2" height="1" fill="#FFB703"/><rect x="6" y="12" width="1" height="2" fill="#FB8500"/><rect x="9" y="12" width="1" height="2" fill="#FB8500"/>`, s),
    cow: (s = 30) => px(`<rect x="3" y="5" width="10" height="7" fill="#FFFFFF"/><rect x="2" y="6" width="3" height="4" fill="#FFCAD4"/><rect x="5" y="6" width="3" height="3" fill="#4A3320"/><rect x="9" y="8" width="3" height="3" fill="#4A3320"/><rect x="3" y="4" width="1" height="2" fill="#CBD5E1"/><rect x="5" y="4" width="1" height="2" fill="#CBD5E1"/><rect x="4" y="12" width="2" height="2" fill="#4A3320"/><rect x="10" y="12" width="2" height="2" fill="#4A3320"/>`, s),
    egg: (s = 22) => px(`<rect x="6" y="3" width="4" height="2" fill="#FFFDF7"/><rect x="5" y="5" width="6" height="6" fill="#FFF8E1"/><rect x="6" y="11" width="4" height="2" fill="#FFE0B2"/>`, s),
    milk: (s = 22) => px(`<rect x="6" y="2" width="4" height="2" fill="#90E0EF"/><rect x="5" y="4" width="6" height="9" fill="#FFFFFF"/><rect x="5" y="7" width="6" height="3" fill="#48CAE4"/>`, s),
    fish: (s = 24) => px(`<rect x="2" y="6" width="2" height="4" fill="#0077B6"/><rect x="4" y="5" width="8" height="6" fill="#48CAE4"/><rect x="12" y="6" width="2" height="4" fill="#0096C7"/><rect x="10" y="7" width="1" height="1" fill="#03045E"/><rect x="6" y="6" width="2" height="2" fill="#CAF0F8"/>`, s),
    house: (s = 34) => px(`<rect x="2" y="6" width="12" height="2" fill="#C1121F"/><rect x="4" y="4" width="8" height="2" fill="#E63946"/><rect x="6" y="2" width="4" height="2" fill="#E63946"/><rect x="3" y="8" width="10" height="7" fill="#FFF3E0"/><rect x="6" y="10" width="4" height="5" fill="#8D5524"/><rect x="10" y="9" width="2" height="2" fill="#90E0EF"/>`, s),
    sun: (s = 16) => px(`<rect x="5" y="5" width="6" height="6" fill="#FFB703"/><rect x="7" y="1" width="2" height="2" fill="#FFD166"/><rect x="7" y="13" width="2" height="2" fill="#FFD166"/><rect x="1" y="7" width="2" height="2" fill="#FFD166"/><rect x="13" y="7" width="2" height="2" fill="#FFD166"/>`, s),
    rain: (s = 16) => px(`<rect x="4" y="3" width="8" height="4" fill="#94A3B8"/><rect x="3" y="5" width="10" height="3" fill="#64748B"/><rect x="5" y="10" width="1" height="3" fill="#38BDF8"/><rect x="8" y="11" width="1" height="3" fill="#38BDF8"/><rect x="11" y="10" width="1" height="3" fill="#38BDF8"/>`, s),
    coin: (s = 15) => px(`<rect x="4" y="2" width="8" height="12" fill="#FFB703"/><rect x="2" y="4" width="12" height="8" fill="#FFB703"/><rect x="5" y="4" width="6" height="8" fill="#FFE66D"/><rect x="7" y="5" width="2" height="6" fill="#E07A5F"/>`, s),
    star: (s = 15) => px(`<rect x="7" y="1" width="2" height="4" fill="#F59E0B"/><rect x="2" y="5" width="12" height="3" fill="#F59E0B"/><rect x="4" y="8" width="8" height="3" fill="#F59E0B"/><rect x="3" y="11" width="3" height="3" fill="#D97706"/><rect x="10" y="11" width="3" height="3" fill="#D97706"/>`, s),
    appIcon: (s = 22) => px(`<rect x="7" y="1" width="2" height="3" fill="#52B788"/><rect x="5" y="2" width="2" height="2" fill="#74C69D"/><rect x="9" y="2" width="2" height="2" fill="#74C69D"/><rect x="5" y="4" width="6" height="4" fill="#FFF3C4"/><rect x="6" y="8" width="4" height="3" fill="#FDE68A"/><rect x="7" y="11" width="2" height="3" fill="#F59E0B"/>`, s)
  };

  // ========== Q版像素小人装扮库与渲染器 ==========
  const HAIR_STYLES = [
    { id: 'twintails', name: '双马尾' },
    { id: 'long', name: '长直发' },
    { id: 'bob', name: '波波头' },
    { id: 'short', name: '清爽短发' }
  ];
  const HAIR_COLORS = [
    { id: '#4A3228', name: '栗棕' },
    { id: '#222226', name: '墨黑' },
    { id: '#F497B6', name: '樱花粉' },
    { id: '#F3D078', name: '浅金' },
    { id: '#E2E8F0', name: '银白' },
    { id: '#8EC5FC', name: '雾蓝' }
  ];
  const OUTFITS = [
    { id: 'pink_dress', name: '草莓粉裙' },
    { id: 'overalls', name: '星露谷背带' },
    { id: 'maid', name: '黑白女仆' },
    { id: 'sailor', name: '海军水手' },
    { id: 'sweater', name: '奶油毛衣' }
  ];
  const HATS = [
    { id: 'none', name: '无头饰' },
    { id: 'bow', name: '红蝴蝶结' },
    { id: 'bunny', name: '白兔耳' },
    { id: 'straw', name: '田园草帽' },
    { id: 'beret', name: '焦糖贝雷' },
    { id: 'flower', name: '小雏菊' },
    { id: 'crown', name: '金皇冠' }
  ];

  function renderCharSVG(av, size = 40) {
    const c = av?.hairColor || '#4A3228';
    const hs = av?.hairStyle || 'twintails';
    const out = av?.outfit || 'pink_dress';
    const hat = av?.hat || 'bow';

    let backHair = '';
    if (hs === 'twintails') {
      backHair = `<rect x="2" y="6" width="2" height="5" fill="${c}"/><rect x="12" y="6" width="2" height="5" fill="${c}"/><rect x="1" y="8" width="1" height="3" fill="${c}"/><rect x="14" y="8" width="1" height="3" fill="${c}"/>`;
    } else if (hs === 'long') {
      backHair = `<rect x="3" y="6" width="10" height="7" fill="${c}"/>`;
    } else if (hs === 'bob') {
      backHair = `<rect x="3" y="6" width="10" height="4" fill="${c}"/>`;
    }

    let body = '';
    if (out === 'pink_dress') {
      body = `<rect x="5" y="10" width="6" height="4" fill="#F472B6"/><rect x="4" y="12" width="8" height="2" fill="#F472B6"/><rect x="6" y="11" width="4" height="3" fill="#FFF1F2"/><rect x="6" y="14" width="1" height="1" fill="#4A3228"/><rect x="9" y="14" width="1" height="1" fill="#4A3228"/>`;
    } else if (out === 'overalls') {
      body = `<rect x="5" y="10" width="6" height="2" fill="#FFFFFF"/><rect x="5" y="11" width="6" height="3" fill="#3B82F6"/><rect x="6" y="10" width="1" height="2" fill="#3B82F6"/><rect x="9" y="10" width="1" height="2" fill="#3B82F6"/><rect x="6" y="14" width="1" height="1" fill="#5C4033"/><rect x="9" y="14" width="1" height="1" fill="#5C4033"/>`;
    } else if (out === 'maid') {
      body = `<rect x="5" y="10" width="6" height="4" fill="#1F2937"/><rect x="4" y="12" width="8" height="2" fill="#1F2937"/><rect x="6" y="10" width="4" height="4" fill="#FFFFFF"/><rect x="6" y="14" width="1" height="1" fill="#111827"/><rect x="9" y="14" width="1" height="1" fill="#111827"/>`;
    } else if (out === 'sailor') {
      body = `<rect x="5" y="10" width="6" height="2" fill="#FFFFFF"/><rect x="5" y="10" width="6" height="1" fill="#1D4ED8"/><rect x="7" y="11" width="2" height="1" fill="#EF4444"/><rect x="4" y="12" width="8" height="2" fill="#1E3A8A"/><rect x="6" y="14" width="1" height="1" fill="#1E293B"/><rect x="9" y="14" width="1" height="1" fill="#1E293B"/>`;
    } else {
      body = `<rect x="5" y="10" width="6" height="2" fill="#FEF3C7"/><rect x="4" y="12" width="8" height="2" fill="#B45309"/><rect x="6" y="14" width="1" height="1" fill="#4A3228"/><rect x="9" y="14" width="1" height="1" fill="#4A3228"/>`;
    }

    const face = `
      <rect x="4" y="4" width="8" height="6" fill="#FFE4C4"/>
      <rect x="5" y="6" width="1" height="2" fill="#2B2118"/>
      <rect x="10" y="6" width="1" height="2" fill="#2B2118"/>
      <rect x="5" y="6" width="1" height="1" fill="#FFFFFF" opacity=".65"/>
      <rect x="10" y="6" width="1" height="1" fill="#FFFFFF" opacity=".65"/>
      <rect x="4" y="8" width="1" height="1" fill="#FFA6B8"/>
      <rect x="11" y="8" width="1" height="1" fill="#FFA6B8"/>
    `;

    const frontHair = `
      <rect x="4" y="3" width="8" height="2" fill="${c}"/>
      <rect x="3" y="4" width="1" height="3" fill="${c}"/>
      <rect x="12" y="4" width="1" height="3" fill="${c}"/>
      <rect x="5" y="5" width="2" height="1" fill="${c}"/>
      <rect x="9" y="5" width="2" height="1" fill="${c}"/>
    `;

    let hatSvg = '';
    if (hat === 'bow') {
      hatSvg = `<rect x="5" y="2" width="2" height="2" fill="#EF4444"/><rect x="9" y="2" width="2" height="2" fill="#EF4444"/><rect x="7" y="2" width="2" height="2" fill="#DC2626"/>`;
    } else if (hat === 'bunny') {
      hatSvg = `<rect x="5" y="0" width="2" height="3" fill="#FFFFFF"/><rect x="9" y="0" width="2" height="3" fill="#FFFFFF"/><rect x="5" y="1" width="1" height="2" fill="#FBCFE8"/><rect x="10" y="1" width="1" height="2" fill="#FBCFE8"/>`;
    } else if (hat === 'straw') {
      hatSvg = `<rect x="2" y="3" width="12" height="1" fill="#FDE047"/><rect x="4" y="1" width="8" height="2" fill="#FACC15"/><rect x="4" y="2" width="8" height="1" fill="#EF4444"/>`;
    } else if (hat === 'beret') {
      hatSvg = `<rect x="4" y="1" width="8" height="2" fill="#B45309"/><rect x="3" y="2" width="10" height="1" fill="#92400E"/><rect x="7" y="0" width="2" height="1" fill="#78350F"/>`;
    } else if (hat === 'flower') {
      hatSvg = `<rect x="10" y="2" width="3" height="3" fill="#FFFFFF"/><rect x="11" y="3" width="1" height="1" fill="#FACC15"/>`;
    } else if (hat === 'crown') {
      hatSvg = `<rect x="5" y="2" width="6" height="1" fill="#F59E0B"/><rect x="5" y="1" width="1" height="1" fill="#FACC15"/><rect x="7" y="1" width="2" height="1" fill="#FACC15"/><rect x="10" y="1" width="1" height="1" fill="#FACC15"/>`;
    }

    const shadow = `<rect x="5" y="15" width="6" height="1" fill="rgba(0,0,0,0.18)"/>`;
    return px(shadow + backHair + body + face + frontHair + hatSvg, size);
  }

  const CROPS = [
    { id: 'parsnip', name: '防风草', cost: 20, sell: 45, days: 2 },
    { id: 'berry', name: '草莓', cost: 50, sell: 120, days: 3 },
    { id: 'melon', name: '甜瓜', cost: 80, sell: 210, days: 4 },
    { id: 'pumpkin', name: '南瓜', cost: 100, sell: 280, days: 4 },
    { id: 'starfruit', name: '杨桃', cost: 180, sell: 480, days: 5 },
    { id: 'ancient', name: '上古果', cost: 300, sell: 850, days: 6 }
  ];

  const FISH_POOL = [
    { id: 'carp', name: '鲤鱼', sell: 45, rate: 0.45 },
    { id: 'salmon', name: '鲑鱼', sell: 100, rate: 0.30 },
    { id: 'puffer', name: '河豚', sell: 190, rate: 0.18 },
    { id: 'legend', name: '传说之鱼', sell: 550, rate: 0.07 }
  ];

  const SEASONS = ['春', '夏', '秋', '冬'];

  const DEFAULT_SAVE = {
    day: 1,
    seasonIdx: 0,
    weather: 'sun',
    gold: 200,
    energy: 120,
    maxEnergy: 120,
    selectedSeed: 'parsnip',
    avatar: { hairStyle: 'twintails', hairColor: '#4A3228', outfit: 'pink_dress', hat: 'bow' },
    plots: Array.from({ length: 36 }, (_, i) => ({
      tilled: [14, 15, 20, 21].includes(i),
      watered: false,
      cropId: null,
      age: 0
    })),
    animals: [
      { id: 'a1', type: 'chicken', name: '小白鸡', hearts: 1, petted: false, product: false }
    ],
    bag: {},
    logs: ['欢迎来到星露谷！点农田让小人走过去干活，点「衣橱」可以自由换装']
  };

  function loadSave() {
    try {
      const d = JSON.parse(lsGet(K_SAVE) || '{}');
      const s = Object.assign({}, DEFAULT_SAVE, d);
      if (!s.avatar) s.avatar = { ...DEFAULT_SAVE.avatar };
      if (!Array.isArray(s.plots) || s.plots.length !== 36) s.plots = DEFAULT_SAVE.plots.map(x => ({ ...x }));
      if (!Array.isArray(s.animals)) s.animals = DEFAULT_SAVE.animals.map(x => ({ ...x }));
      if (!s.bag || typeof s.bag !== 'object') s.bag = {};
      if (!Array.isArray(s.logs)) s.logs = [];
      return s;
    } catch (e) { return JSON.parse(JSON.stringify(DEFAULT_SAVE)); }
  }

  let st = loadSave();
  let curTab = 'farm';
  let bagSub = 'box';
  let tipText = st.logs[0] || '点农田让小人走过去干活，点「衣橱」换装';
  let myProfile = { name: lsGet('st_sum_friend_myname_v1') || '我', avatar: '' };
  let friendsCache = [];

  // 小人位置与移动状态
  let charPos = { col: 2, row: 2, facingLeft: false };
  let walkTimer = null;

  let visitingFriend = null;
  let friendFarmData = null;
  let client = null;
  let fishTimer = null, fishPos = 50, fishDir = 1, fishTarget = 50, fishActive = false;

  function getStars() { try { return (JSON.parse(lsGet(K_SHOP) || '{}').stars) || 0; } catch (e) { return 0; } }
  function addStars(n) {
    try {
      const s = Object.assign({ stars: 3, owned: ['none'], equipped: 'none', lastCheckin: '' }, JSON.parse(lsGet(K_SHOP) || '{}'));
      s.stars = (s.stars || 0) + n;
      lsSet(K_SHOP, JSON.stringify(s));
    } catch (e) {}
  }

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

  function publishMyFarm() {
    if (!client || !client.connected) return;
    const snap = {
      id: myId, name: myProfile.name || '好友',
      day: st.day, seasonIdx: st.seasonIdx, weather: st.weather,
      plots: st.plots, ts: Date.now()
    };
    try { client.publish(`${STATE_PRE}${myId}`, JSON.stringify(snap), { qos: 0, retain: true }); } catch (e) {}
  }

  function saveState() { lsSet(K_SAVE, JSON.stringify(st)); publishMyFarm(); }

  function pushLog(msg) {
    const t = new Date().toTimeString().slice(0, 5);
    st.logs.unshift(`[${t}] ${msg}`);
    st.logs = st.logs.slice(0, 20);
  }

  function initCloud() {
    if (client) return;
    loadMQTT(() => {
      client = win.mqtt.connect('wss://broker.emqx.io:8084/mqtt', {
        clientId: `sum_sdv31_${myId}_${Math.random().toString(16).slice(2, 6)}`,
        clean: true, keepalive: 30, reconnectPeriod: 3500
      });
      client.on('connect', () => {
        client.subscribe(`${ACT_PRE}${myId}`);
        publishMyFarm();
        if (visitingFriend) client.subscribe(`${STATE_PRE}${visitingFriend.id}`);
      });
      client.on('message', (topic, raw) => {
        try {
          const d = JSON.parse(raw.toString());
          if (!d) return;
          if (topic === `${ACT_PRE}${myId}` && d.from !== myId) {
            const p = st.plots[d.plotIdx];
            if (!p) return;
            if (d.action === 'steal' && p.cropId) {
              const crop = CROPS.find(c => c.id === p.cropId);
              if (crop && p.age >= crop.days) {
                p.cropId = null; p.age = 0;
                const msg = `${d.fromName || '好友'} 溜进农场偷走了你的【${crop.name}】！`;
                pushLog(msg); saveState();
                if (win.toastr) win.toastr.info(msg, 'Sum好友联机');
                renderAll();
              }
            } else if (d.action === 'water' && p.tilled && !p.watered) {
              p.watered = true;
              pushLog(`${d.fromName || '好友'} 来串门帮你浇了水`);
              saveState(); renderAll();
            }
            return;
          }
          if (visitingFriend && topic === `${STATE_PRE}${visitingFriend.id}`) {
            friendFarmData = d; renderAll();
          }
        } catch (e) {}
      });
    });
  }
  initCloud();

  function visitFriend(fr) {
    if (!fr || !fr.id) return;
    if (visitingFriend && client && client.connected) client.unsubscribe(`${STATE_PRE}${visitingFriend.id}`);
    visitingFriend = fr; friendFarmData = null; curTab = 'farm';
    setTip(`正在前往【${fr.name}】的农场...`);
    if (client && client.connected) client.subscribe(`${STATE_PRE}${fr.id}`);
    renderAll();
  }

  function leaveFriendFarm() {
    if (visitingFriend && client && client.connected) client.unsubscribe(`${STATE_PRE}${visitingFriend.id}`);
    visitingFriend = null; friendFarmData = null;
    setTip('回到了自己的星露谷农场');
    renderAll();
  }

  function setTip(msg) {
    tipText = msg;
    const el = doc.getElementById('sdv_tip_txt');
    if (el) el.textContent = msg;
  }

  function addBagItem(id, name, sell, icon, cnt = 1) {
    if (!st.bag[id]) st.bag[id] = { name, count: 0, sell, icon };
    st.bag[id].count += cnt;
  }

  function costEnergy(n) {
    if (st.energy < n) { setTip('体力不足！点右上角「睡觉」恢复体力并进入下一天'); return false; }
    st.energy -= n; return true;
  }

  function sleepNextDay() {
    if (visitingFriend) return setTip('先返回自己农场再睡觉哦');
    st.day += 1;
    if (st.day > 7) { st.day = 1; st.seasonIdx = (st.seasonIdx + 1) % 4; }
    st.energy = st.maxEnergy;
    st.weather = Math.random() < 0.28 ? 'rain' : 'sun';
    let grownCnt = 0;
    st.plots.forEach(p => {
      if (p.cropId && p.watered) { p.age += 1; grownCnt++; }
      p.watered = (st.weather === 'rain' && p.tilled);
    });
    st.animals.forEach(a => { a.product = true; a.petted = false; });
    saveState();
    setTip(st.weather === 'rain' ? `第 ${st.day} 天雨天！全田已自动浇水` : `第 ${st.day} 天晴天！${grownCnt} 块作物长大了`);
    renderAll();
  }

  // 让小人走过去再执行农田互动
  function moveCharAndAct(idx) {
    const targetCol = idx % 6;
    const targetRow = Math.floor(idx / 6);
    if (targetCol < charPos.col) charPos.facingLeft = true;
    else if (targetCol > charPos.col) charPos.facingLeft = false;
    charPos.col = targetCol;
    charPos.row = targetRow;

    const spr = doc.getElementById('sdv_char_sprite');
    if (spr) {
      spr.style.left = `${(charPos.col + 0.5) * (100 / 6)}%`;
      spr.style.top = `${(charPos.row + 0.5) * (100 / 6)}%`;
      spr.classList.add('walking');
      const inner = spr.querySelector('.sdv-char-flip');
      if (inner) inner.style.transform = charPos.facingLeft ? 'scaleX(-1)' : 'scaleX(1)';
      win.clearTimeout(walkTimer);
      walkTimer = win.setTimeout(() => {
        spr.classList.remove('walking');
        executePlotAction(idx);
      }, 240);
    } else {
      executePlotAction(idx);
    }
  }

  function executePlotAction(idx) {
    if (visitingFriend) {
      if (!friendFarmData || !Array.isArray(friendFarmData.plots)) return;
      const p = friendFarmData.plots[idx];
      if (!p) return;
      if (p.cropId) {
        const crop = CROPS.find(c => c.id === p.cropId);
        if (crop && p.age >= crop.days) {
          addBagItem(crop.id, crop.name, crop.sell, crop.id, 1);
          p.cropId = null; p.age = 0; saveState();
          if (client && client.connected) {
            client.publish(`${ACT_PRE}${visitingFriend.id}`, JSON.stringify({
              action: 'steal', from: myId, fromName: myProfile.name || '好友', plotIdx: idx, ts: Date.now()
            }), { qos: 0 });
          }
          setTip(`得手！偷走了 ${visitingFriend.name} 的【${crop.name}】，已收入仓库`);
          renderAll(); return;
        }
      }
      if (p.tilled && !p.watered) {
        p.watered = true; st.gold += 15; saveState();
        if (client && client.connected) {
          client.publish(`${ACT_PRE}${visitingFriend.id}`, JSON.stringify({
            action: 'water', from: myId, fromName: myProfile.name || '好友', plotIdx: idx, ts: Date.now()
          }), { qos: 0 });
        }
        setTip(`帮 ${visitingFriend.name} 浇了水，获得奖励 +15G！`);
        renderAll(); return;
      }
      setTip('小人走到这里看了看，暂时没法偷菜或浇水');
      return;
    }

    const p = st.plots[idx];
    if (!p.tilled) {
      if (!costEnergy(2)) return;
      p.tilled = true;
      if (st.weather === 'rain') p.watered = true;
      saveState(); setTip('开垦成功，再点一次播种'); renderAll(); return;
    }
    if (!p.cropId) {
      const crop = CROPS.find(c => c.id === st.selectedSeed) || CROPS[0];
      if (st.gold < crop.cost) { setTip(`金币不够买 ${crop.name}（需要 ${crop.cost}G）`); return; }
      if (!costEnergy(1)) return;
      st.gold -= crop.cost; p.cropId = crop.id; p.age = 0;
      saveState(); setTip(`种下了 ${crop.name}（${crop.days} 天成熟），别忘了浇水`); renderAll(); return;
    }
    const crop = CROPS.find(c => c.id === p.cropId) || CROPS[0];
    if (p.age >= crop.days) {
      addBagItem(crop.id, crop.name, crop.sell, crop.id, 1);
      p.cropId = null; p.age = 0;
      saveState(); setTip(`收获了 ${crop.name}（可卖 ${crop.sell}G），已放入仓库`); renderAll(); return;
    }
    if (!p.watered) {
      if (!costEnergy(2)) return;
      p.watered = true; saveState(); setTip(`已浇水！睡觉后 ${crop.name} 就会长大`); renderAll();
    } else {
      setTip(`${crop.name} 已浇水，还需 ${crop.days - p.age} 天成熟`);
    }
  }

  function waterAllPlots() {
    let cnt = 0; st.plots.forEach(p => { if (p.tilled && !p.watered) cnt++; });
    if (!cnt) return setTip('没有需要浇水的土地');
    const need = Math.min(cnt, 15);
    if (!costEnergy(need)) return;
    st.plots.forEach(p => { if (p.tilled) p.watered = true; });
    saveState(); setTip(`一键浇水完成（消耗 ${need} 体力）`); renderAll();
  }

  function harvestAllPlots() {
    let cnt = 0;
    st.plots.forEach(p => {
      if (p.cropId) {
        const crop = CROPS.find(c => c.id === p.cropId);
        if (crop && p.age >= crop.days) {
          addBagItem(crop.id, crop.name, crop.sell, crop.id, 1);
          p.cropId = null; p.age = 0; cnt++;
        }
      }
    });
    if (cnt > 0) { saveState(); setTip(`一键收获 ${cnt} 份作物，已存入仓库`); renderAll(); }
    else setTip('还没有成熟的作物');
  }

  // ========== 像素衣橱弹窗 ==========
  function openWardrobe() {
    doc.getElementById('sdv_wardrobe_ov')?.remove();
    const ov = doc.createElement('div');
    ov.id = 'sdv_wardrobe_ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;';

    const renderWardrobe = () => {
      const av = st.avatar;
      ov.innerHTML = `
        <div class="sdv-card" style="width:100%;max-height:82%;border-radius:18px 18px 0 0;padding:14px 14px calc(18px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;overflow-y:auto;box-sizing:border-box;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <b style="font-size:15px;color:#4A3320;">小人换装衣橱</b>
            <button id="sdv_wd_done" class="sdv-btn green">换好啦</button>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;background:#E9F5E5;border:2px solid #5C4033;border-radius:12px;padding:12px;">
            ${renderCharSVG(av, 88)}
          </div>
          <div>
            <div class="sdv-wd-lbl">发型</div>
            <div class="sdv-wd-row">${HAIR_STYLES.map(x => `<button class="sdv-wd-chip ${av.hairStyle === x.id ? 'active' : ''}" data-k="hairStyle" data-v="${x.id}">${x.name}</button>`).join('')}</div>
          </div>
          <div>
            <div class="sdv-wd-lbl">发色</div>
            <div class="sdv-wd-row">${HAIR_COLORS.map(x => `<button class="sdv-wd-chip ${av.hairColor === x.id ? 'active' : ''}" data-k="hairColor" data-v="${x.id}"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${x.id};border:1px solid #5C4033;"></span>${x.name}</button>`).join('')}</div>
          </div>
          <div>
            <div class="sdv-wd-lbl">服装</div>
            <div class="sdv-wd-row">${OUTFITS.map(x => `<button class="sdv-wd-chip ${av.outfit === x.id ? 'active' : ''}" data-k="outfit" data-v="${x.id}">${x.name}</button>`).join('')}</div>
          </div>
          <div>
            <div class="sdv-wd-lbl">头饰</div>
            <div class="sdv-wd-row">${HATS.map(x => `<button class="sdv-wd-chip ${av.hat === x.id ? 'active' : ''}" data-k="hat" data-v="${x.id}">${x.name}</button>`).join('')}</div>
          </div>
        </div>
      `;
      ov.querySelector('#sdv_wd_done').onclick = () => { ov.remove(); renderAll(); };
      ov.querySelectorAll('.sdv-wd-chip').forEach(btn => {
        btn.onclick = () => {
          st.avatar[btn.dataset.k] = btn.dataset.v;
          saveState();
          renderWardrobe();
        };
      });
    };

    doc.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) { ov.remove(); renderAll(); } };
    renderWardrobe();
  }

  function injectCSS() {
    if (doc.getElementById('sum_stardew_v31_css')) return;
    const el = doc.createElement('style');
    el.id = 'sum_stardew_v31_css';
    el.textContent = `
      @keyframes sdvHop { 0%,100%{transform:translate(-50%,-72%)} 50%{transform:translate(-50%,-88%)} }
      #sum_sdv_full {
        position: fixed; inset: 0; z-index: 999998;
        background: #8CC084;
        background-image: radial-gradient(#7BB073 14%, transparent 15%), radial-gradient(#97C98F 14%, transparent 15%);
        background-size: 20px 20px; background-position: 0 0, 10px 10px;
        display: flex; flex-direction: column;
        padding: calc(env(safe-area-inset-top, 0px) + 8px) 12px calc(env(safe-area-inset-bottom, 0px) + 10px);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", monospace;
        box-sizing: border-box; overflow: hidden; image-rendering: pixelated;
      }
      .sdv-card { background: #FFF9EE; border: 2px solid #5C4033; box-shadow: 0 3px 0 #5C4033; border-radius: 10px; }
      .sdv-btn {
        background: #F5E1B9; color: #4A3320; border: 2px solid #5C4033; box-shadow: 0 2px 0 #5C4033;
        border-radius: 8px; padding: 5px 9px; font-size: 11.5px; font-weight: 700; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      }
      .sdv-btn:active { transform: translateY(2px); box-shadow: none; }
      .sdv-btn.green { background: #65A30D; color: #FFF; border-color: #365314; box-shadow: 0 2px 0 #365314; }
      .sdv-btn.blue { background: #0284C7; color: #FFF; border-color: #0C4A6E; box-shadow: 0 2px 0 #0C4A6E; }
      .sdv-btn.rose { background: #E11D48; color: #FFF; border-color: #881337; box-shadow: 0 2px 0 #881337; }

      .sdv-top { display: flex; align-items: center; justify-content: space-between; padding: 7px 10px; gap: 6px; flex: none; }
      .sdv-stats { display: flex; align-items: center; gap: 9px; font-size: 12px; font-weight: 700; color: #4A3320; }
      .sdv-st-it { display: inline-flex; align-items: center; gap: 3px; }

      .sdv-tip-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 7px; padding: 6px 10px; flex: none; }
      .sdv-en-box { width: 70px; flex: none; }
      .sdv-en-track { height: 8px; background: #E7D5B8; border: 1.5px solid #5C4033; border-radius: 4px; overflow: hidden; }
      .sdv-en-fill { height: 100%; background: #65A30D; transition: width 0.2s; }

      .sdv-main { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; margin: 8px 0; display: flex; flex-direction: column; gap: 8px; }

      .sdv-yard {
        background: #C89B6E; border: 3px solid #5C4033; border-radius: 12px;
        padding: 8px; box-shadow: inset 0 0 0 2px #DFB88C, 0 4px 0 rgba(62,39,35,.22);
        display: flex; flex-direction: column; gap: 8px;
      }
      .sdv-yard-head {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
        background: #FFF9EE; border: 2px solid #5C4033; border-radius: 8px; padding: 5px 8px;
      }
      .sdv-grid-wrap { position: relative; }
      .sdv-grid-6 { display: grid; grid-template-columns: repeat(6, 1fr); gap: 5px; }
      .sdv-tile {
        aspect-ratio: 1/1; background: #96C98C; border: 1.5px solid #5E8C54; border-radius: 5px;
        position: relative; display: flex; align-items: center; justify-content: center;
        cursor: pointer; user-select: none;
      }
      .sdv-tile.tilled { background: #D9A979; border-color: #9C6B3B; }
      .sdv-tile.watered { background: #9B6A44; border-color: #5C3A21; }
      .sdv-tile.ready { box-shadow: inset 0 0 0 2px #FACC15; }
      .sdv-tag { position: absolute; bottom: 0; right: 2px; font-size: 8.5px; font-weight: 800; color: #FFF; text-shadow: 1px 1px 0 #3E2723; }

      /* 可移动 Q 版像素小人 */
      #sdv_char_sprite {
        position: absolute; z-index: 15; pointer-events: none;
        transform: translate(-50%, -72%);
        transition: left 0.24s linear, top 0.24s linear;
        filter: drop-shadow(0 2px 2px rgba(0,0,0,0.22));
      }
      #sdv_char_sprite.walking { animation: sdvHop 0.22s ease-in-out infinite; }
      .sdv-char-flip { transition: transform 0.12s ease; }

      .sdv-seed-bar { display: flex; gap: 6px; overflow-x: auto; padding: 6px 8px; scrollbar-width: none; }
      .sdv-seed-bar::-webkit-scrollbar { display: none; }
      .sdv-seed-slot {
        flex: none; min-width: 56px; background: #FFF9EE; border: 2px solid #C2A47E; border-radius: 8px;
        padding: 5px 6px; display: flex; flex-direction: column; align-items: center; gap: 2px; cursor: pointer;
      }
      .sdv-seed-slot.active { border-color: #E11D48; background: #FFF1F2; }

      .sdv-nav { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; flex: none; }
      .sdv-nav-btn {
        background: #F5E1B9; color: #5C4033; border: 2px solid #5C4033; border-radius: 9px;
        padding: 8px 0; font-size: 12px; font-weight: 800; text-align: center; cursor: pointer;
        box-shadow: 0 2px 0 #5C4033;
      }
      .sdv-nav-btn.active { background: #FFF9EE; color: #E11D48; transform: translateY(-1px); }

      .sdv-wd-lbl { font-size: 11.5px; font-weight: 800; color: #8D6E63; margin-bottom: 5px; }
      .sdv-wd-row { display: flex; flex-wrap: wrap; gap: 6px; }
      .sdv-wd-chip {
        background: #F5E1B9; color: #4A3320; border: 2px solid #C2A47E; border-radius: 8px;
        padding: 5px 10px; font-size: 11.5px; font-weight: 700; cursor: pointer;
        display: inline-flex; align-items: center; gap: 5px;
      }
      .sdv-wd-chip.active { background: #FFF1F2; border-color: #E11D48; color: #E11D48; }

      .sdv-fish-track { position: relative; width: 100%; height: 26px; background: #0284C7; border: 2px solid #5C4033; border-radius: 6px; margin: 12px 0; overflow: hidden; }
      .sdv-fish-zone { position: absolute; top: 0; bottom: 0; width: 24%; background: #84CC16; }
      .sdv-fish-cur { position: absolute; top: 0; bottom: 0; width: 8px; background: #FACC15; border: 1px solid #4A3320; }
    `;
    doc.head.appendChild(el);
  }

  function stopFishing() { fishActive = false; win.clearInterval(fishTimer); }

  function renderMain() {
    const main = doc.getElementById('sdv_main');
    if (!main) return;
    stopFishing();

    if (curTab === 'farm') {
      const isVisit = !!visitingFriend;
      const plots = isVisit ? (friendFarmData?.plots || []) : st.plots;

      main.innerHTML = `
        <div class="sdv-yard">
          <div class="sdv-yard-head">
            <div style="display:flex;align-items:center;gap:6px;min-width:0;">
              ${PX.house(26)}
              <div style="min-width:0;">
                <div style="font-size:12px;font-weight:800;color:#4A3320;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${isVisit ? `${visitingFriend.name} 的农场` : '我的农场 (6×6)'}</div>
                <div style="font-size:9.5px;color:#8D6E63;">${isVisit ? '点成熟作物偷菜 · 点干地帮浇水' : '点格子移动小人种地'}</div>
              </div>
            </div>
            <div style="display:flex;gap:4px;flex:none;">
              <button id="sdv_wardrobe_btn" class="sdv-btn">衣橱</button>
              ${isVisit
                ? `<button id="sdv_go_home" class="sdv-btn rose">回家</button>`
                : `<button id="sdv_w_all" class="sdv-btn blue">浇水</button><button id="sdv_h_all" class="sdv-btn green">收获</button>`
              }
            </div>
          </div>
          <div class="sdv-grid-wrap">
            <div id="sdv_grid" class="sdv-grid-6"></div>
            <div id="sdv_char_sprite" style="left:${(charPos.col + 0.5) * (100 / 6)}%;top:${(charPos.row + 0.5) * (100 / 6)}%;">
              <div class="sdv-char-flip" style="transform:${charPos.facingLeft ? 'scaleX(-1)' : 'scaleX(1)'};">${renderCharSVG(st.avatar, 42)}</div>
            </div>
          </div>
        </div>
        ${!isVisit ? `<div class="sdv-card sdv-seed-bar" id="sdv_seeds"></div>` : ''}
        ${!isVisit && st.logs.length ? `
          <div class="sdv-card" style="padding:8px 10px;">
            <div style="font-size:11px;font-weight:800;color:#8D6E63;margin-bottom:4px;">农场信箱动态</div>
            <div style="font-size:11px;color:#4A3320;line-height:1.5;">${st.logs.slice(0, 3).join('<br>')}</div>
          </div>
        ` : ''}
      `;

      main.querySelector('#sdv_wardrobe_btn').onclick = openWardrobe;
      if (isVisit) {
        main.querySelector('#sdv_go_home').onclick = leaveFriendFarm;
      } else {
        main.querySelector('#sdv_w_all').onclick = waterAllPlots;
        main.querySelector('#sdv_h_all').onclick = harvestAllPlots;
      }

      const grid = main.querySelector('#sdv_grid');
      if (isVisit && !friendFarmData) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#FFF9EE;font-size:12px;padding:30px 0;">正在拉取 ${visitingFriend.name} 的云端农田...（需对方先打开过一次新版星露谷）</div>`;
      } else {
        plots.forEach((p, idx) => {
          const cell = doc.createElement('div');
          let cls = 'sdv-tile';
          let inner = '';
          if (p.tilled) cls += ' tilled';
          if (p.watered) cls += ' watered';
          if (p.cropId) {
            const crop = CROPS.find(c => c.id === p.cropId) || CROPS[0];
            if (p.age >= crop.days) {
              cls += ' ready';
              inner = `${PX[crop.id](24)}<span class="sdv-tag">${isVisit ? '偷' : '熟'}</span>`;
            } else {
              inner = `${p.age === 0 ? PX.seed(18) : PX.sprout(20)}<span class="sdv-tag">${p.age}/${crop.days}</span>`;
            }
          }
          cell.className = cls;
          cell.innerHTML = inner;
          cell.onclick = () => moveCharAndAct(idx);
          grid.appendChild(cell);
        });
      }

      if (!isVisit) {
        const sBar = main.querySelector('#sdv_seeds');
        CROPS.forEach(c => {
          const sl = doc.createElement('div');
          sl.className = `sdv-seed-slot ${st.selectedSeed === c.id ? 'active' : ''}`;
          sl.innerHTML = `${PX[c.id](22)}<span style="font-size:10.5px;font-weight:800;color:#4A3320;">${c.name}</span><span style="font-size:9.5px;color:#8D6E63;">${c.cost}G/${c.days}天</span>`;
          sl.onclick = () => { st.selectedSeed = c.id; saveState(); renderMain(); };
          sBar.appendChild(sl);
        });
      }
      return;
    }

    if (curTab === 'visit') {
      syncFromIDB(() => {
        main.innerHTML = `
          <div class="sdv-card" style="padding:12px;display:flex;flex-direction:column;gap:9px;">
            <div style="font-size:13.5px;font-weight:800;color:#4A3320;">真实好友农场 · 串门偷菜</div>
            <div style="font-size:11px;color:#8D6E63;">去好友家可以偷走成熟作物，或者帮干涸的农田浇水赚取 +15G 奖励。</div>
            <div id="sdv_fr_list" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        `;
        const box = main.querySelector('#sdv_fr_list');
        if (!friendsCache.length) { box.innerHTML = '<div style="text-align:center;color:#8D6E63;font-size:12px;padding:24px 0;">还没有添加好友</div>'; return; }
        friendsCache.forEach(fr => {
          const row = doc.createElement('div');
          row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;background:#F5E1B9;border:2px solid #5C4033;border-radius:9px;padding:8px 10px;';
          row.innerHTML = `
            <div style="display:flex;align-items:center;gap:9px;min-width:0;">
              <div style="width:34px;height:34px;border-radius:50%;border:2px solid #5C4033;background:#FFF9EE;overflow:hidden;flex:none;display:flex;align-items:center;justify-content:center;font-weight:800;color:#5C4033;">${fr.avatar ? `<img src="${fr.avatar}" style="width:100%;height:100%;object-fit:cover;">` : (fr.name || '友').slice(0, 1)}</div>
              <span style="font-size:13px;font-weight:800;color:#4A3320;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${fr.name}</span>
            </div>
            <button class="sdv-btn green">去串门</button>
          `;
          row.querySelector('button').onclick = () => visitFriend(fr);
          box.appendChild(row);
        });
      });
      return;
    }

    if (curTab === 'barn') {
      main.innerHTML = `
        <div class="sdv-card" style="padding:12px;display:flex;flex-direction:column;gap:9px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <b style="color:#4A3320;font-size:13.5px;">牧场动物 (${st.animals.length}/6)</b>
            <div style="display:flex;gap:5px;">
              <button id="sdv_buy_ch" class="sdv-btn">+小鸡 120G</button>
              <button id="sdv_buy_cw" class="sdv-btn">+奶牛 260G</button>
            </div>
          </div>
          <div id="sdv_ani_list" style="display:flex;flex-direction:column;gap:7px;"></div>
        </div>
      `;
      main.querySelector('#sdv_buy_ch').onclick = () => {
        if (st.animals.length >= 6) return setTip('牧场满员了（最多 6 只）');
        if (st.gold < 120) return setTip('金币不足（需 120G）');
        st.gold -= 120;
        st.animals.push({ id: 'a_' + Date.now(), type: 'chicken', name: `小鸡#${st.animals.length + 1}`, hearts: 1, petted: false, product: false });
        saveState(); setTip('领养了新小鸡！'); renderAll();
      };
      main.querySelector('#sdv_buy_cw').onclick = () => {
        if (st.animals.length >= 6) return setTip('牧场满员了（最多 6 只）');
        if (st.gold < 260) return setTip('金币不足（需 260G）');
        st.gold -= 260;
        st.animals.push({ id: 'a_' + Date.now(), type: 'cow', name: `奶牛#${st.animals.length + 1}`, hearts: 1, petted: false, product: false });
        saveState(); setTip('领养了新奶牛！'); renderAll();
      };
      const box = main.querySelector('#sdv_ani_list');
      st.animals.forEach(a => {
        const row = doc.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;background:#F5E1B9;border:2px solid #5C4033;border-radius:9px;padding:8px 10px;';
        row.innerHTML = `
          <div style="display:flex;align-items:center;gap:9px;">
            ${a.type === 'chicken' ? PX.chicken(30) : PX.cow(30)}
            <div>
              <div style="font-size:13px;font-weight:800;color:#4A3320;">${a.name}</div>
              <div style="font-size:10.5px;color:#8D6E63;">好感 Lv.${a.hearts} · ${a.product ? '有产出可收' : '明天产出'}</div>
            </div>
          </div>
          <div style="display:flex;gap:5px;">
            <button class="sdv-btn sdv-pet">${a.petted ? '已摸' : '抚摸'}</button>
            ${a.product ? `<button class="sdv-btn green sdv-col">${a.type === 'chicken' ? '收蛋' : '挤奶'}</button>` : ''}
          </div>
        `;
        row.querySelector('.sdv-pet').onclick = () => {
          if (a.petted) return;
          a.petted = true; a.hearts = Math.min(10, a.hearts + 1);
          saveState(); setTip(`抚摸了 ${a.name}，好感度上升！`); renderAll();
        };
        const colBtn = row.querySelector('.sdv-col');
        if (colBtn) colBtn.onclick = () => {
          a.product = false;
          const isCh = a.type === 'chicken';
          const price = (isCh ? 55 : 135) + a.hearts * 10;
          addBagItem(isCh ? 'egg' : 'milk', isCh ? '土鸡蛋' : '鲜牛奶', price, isCh ? 'egg' : 'milk', 1);
          saveState(); setTip(`收集了 ${isCh ? '土鸡蛋' : '鲜牛奶'}，已放入仓库`); renderAll();
        };
        box.appendChild(row);
      });
      return;
    }

    if (curTab === 'fish') {
      main.innerHTML = `
        <div class="sdv-card" style="padding:16px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;margin:auto 0;">
          <div style="display:flex;align-items:center;gap:8px;">${PX.fish(28)}<b style="font-size:15px;color:#4A3320;">河畔钓鱼</b></div>
          <div style="font-size:11.5px;color:#8D6E63;">消耗 8 体力。黄色浮标进入绿色区域时点击「拉杆」！</div>
          <div class="sdv-fish-track">
            <div id="sdv_f_zone" class="sdv-fish-zone" style="left:38%;"></div>
            <div id="sdv_f_cur" class="sdv-fish-cur" style="left:0%;"></div>
          </div>
          <button id="sdv_fish_btn" class="sdv-btn blue" style="width:160px;padding:9px 0;font-size:13px;">抛竿钓鱼 (-8体力)</button>
        </div>
      `;
      const btn = main.querySelector('#sdv_fish_btn');
      const zone = main.querySelector('#sdv_f_zone');
      const cur = main.querySelector('#sdv_f_cur');
      btn.onclick = () => {
        if (!fishActive) {
          if (!costEnergy(8)) return;
          renderTopBar();
          fishActive = true; fishPos = 5; fishDir = 1;
          fishTarget = 18 + Math.floor(Math.random() * 56);
          zone.style.left = `${fishTarget}%`;
          btn.textContent = '立刻拉杆！'; btn.className = 'sdv-btn green';
          fishTimer = win.setInterval(() => {
            fishPos += fishDir * 4.2;
            if (fishPos >= 95) { fishPos = 95; fishDir = -1; }
            if (fishPos <= 0) { fishPos = 0; fishDir = 1; }
            cur.style.left = `${fishPos}%`;
          }, 30);
        } else {
          stopFishing();
          btn.textContent = '抛竿钓鱼 (-8体力)'; btn.className = 'sdv-btn blue';
          if (fishPos >= fishTarget - 3 && fishPos <= fishTarget + 25) {
            const r = Math.random();
            let acc = 0, caught = FISH_POOL[0];
            for (const f of FISH_POOL) { acc += f.rate; if (r <= acc) { caught = f; break; } }
            addBagItem(caught.id, caught.name, caught.sell, 'fish', 1);
            saveState(); setTip(`上钩啦！钓到【${caught.name}】(${caught.sell}G)`);
          } else { setTip('鱼跑掉了...再试一次'); }
          renderTopBar();
        }
      };
      return;
    }

    if (curTab === 'bag') {
      const entries = Object.entries(st.bag).filter(([, v]) => v && v.count > 0);
      let totalVal = 0; entries.forEach(([, v]) => { totalVal += v.count * v.sell; });
      main.innerHTML = `
        <div style="display:flex;gap:6px;">
          <button id="sdv_sub_box" class="sdv-btn ${bagSub === 'box' ? 'green' : ''}" style="flex:1;">出货箱 (${entries.length})</button>
          <button id="sdv_sub_shop" class="sdv-btn ${bagSub === 'shop' ? 'green' : ''}" style="flex:1;">杂货铺 & 换星星</button>
        </div>
        <div id="sdv_bag_body" class="sdv-card" style="padding:12px;display:flex;flex-direction:column;gap:8px;"></div>
      `;
      main.querySelector('#sdv_sub_box').onclick = () => { bagSub = 'box'; renderMain(); };
      main.querySelector('#sdv_sub_shop').onclick = () => { bagSub = 'shop'; renderMain(); };
      const body = main.querySelector('#sdv_bag_body');

      if (bagSub === 'box') {
        body.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;"><b style="color:#4A3320;font-size:13px;">仓库农产品</b><button id="sdv_sell_all" class="sdv-btn green">全部卖出 +${totalVal}G</button></div><div id="sdv_b_list" style="display:flex;flex-direction:column;gap:6px;"></div>`;
        body.querySelector('#sdv_sell_all').onclick = () => {
          if (!totalVal) return setTip('仓库空空的');
          st.gold += totalVal; st.bag = {}; saveState();
          setTip(`全部卖出，赚了 +${totalVal}G！`); renderAll();
        };
        const box = body.querySelector('#sdv_b_list');
        if (!entries.length) { box.innerHTML = '<div style="text-align:center;color:#8D6E63;font-size:12px;padding:22px 0;">暂无农产品，去种地、偷菜或钓鱼吧</div>'; return; }
        entries.forEach(([k, v]) => {
          const row = doc.createElement('div');
          row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;background:#F5E1B9;border:2px solid #5C4033;border-radius:8px;padding:7px 9px;';
          row.innerHTML = `<div style="display:flex;align-items:center;gap:8px;">${(PX[v.icon] || PX.parsnip)(22)}<b style="color:#4A3320;font-size:12.5px;">${v.name} × ${v.count}</b></div><button class="sdv-btn">卖 +${v.sell * v.count}G</button>`;
          row.querySelector('button').onclick = () => { st.gold += v.sell * v.count; delete st.bag[k]; saveState(); setTip(`卖出 ${v.name} +${v.sell * v.count}G`); renderAll(); };
          box.appendChild(row);
        });
      } else {
        body.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;background:#F5E1B9;border:2px solid #5C4033;border-radius:9px;padding:9px 10px;">
            <div style="display:flex;align-items:center;gap:8px;">${PX.star(22)}<div><div style="font-size:12.5px;font-weight:800;color:#4A3320;">兑换 5 颗星星 (换头像框通用)</div><div style="font-size:10.5px;color:#8D6E63;">与听歌星星小铺互通</div></div></div>
            <button id="sdv_buy_star" class="sdv-btn">200G</button>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;background:#F5E1B9;border:2px solid #5C4033;border-radius:9px;padding:9px 10px;">
            <div style="display:flex;align-items:center;gap:8px;">${PX.starfruit(22)}<div><div style="font-size:12.5px;font-weight:800;color:#4A3320;">体力果实 (+30 上限)</div><div style="font-size:10.5px;color:#8D6E63;">当前上限：${st.maxEnergy}</div></div></div>
            <button id="sdv_buy_en" class="sdv-btn">300G</button>
          </div>
        `;
        body.querySelector('#sdv_buy_star').onclick = () => {
          if (st.gold < 200) return setTip('金币不足（需 200G）');
          st.gold -= 200; addStars(5); saveState(); setTip('兑换成功！+5 星星已入账'); renderAll();
        };
        body.querySelector('#sdv_buy_en').onclick = () => {
          if (st.gold < 300) return setTip('金币不足（需 300G）');
          st.gold -= 300; st.maxEnergy += 30; st.energy = st.maxEnergy; saveState(); setTip(`最大体力提升至 ${st.maxEnergy}`); renderAll();
        };
      }
    }
  }

  function renderTopBar() {
    const root = doc.getElementById('sum_sdv_full');
    if (!root) return;
    root.querySelector('#sdv_day_txt').textContent = `${SEASONS[st.seasonIdx]}·第${st.day}天`;
    root.querySelector('#sdv_wea_ic').innerHTML = st.weather === 'rain' ? PX.rain(16) : PX.sun(16);
    root.querySelector('#sdv_gold_txt').textContent = `${st.gold}G`;
    root.querySelector('#sdv_star_txt').textContent = String(getStars());
    root.querySelector('#sdv_en_fill').style.width = `${Math.round((st.energy / st.maxEnergy) * 100)}%`;
    root.querySelector('#sdv_en_num').textContent = `体力 ${st.energy}`;
    root.querySelector('#sdv_tip_txt').textContent = tipText;
    root.querySelectorAll('.sdv-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.t === curTab));
  }

  function renderAll() { renderTopBar(); renderMain(); }

  function openStardewFull() {
    injectCSS();
    syncFromIDB(() => {
      publishMyFarm();
      doc.getElementById('sum_sdv_full')?.remove();
      const root = doc.createElement('div');
      root.id = 'sum_sdv_full';
      root.innerHTML = `
        <div class="sdv-card sdv-top">
          <button id="sdv_exit" class="sdv-btn">退出</button>
          <div class="sdv-stats">
            <span class="sdv-st-it"><span id="sdv_wea_ic"></span><span id="sdv_day_txt"></span></span>
            <span class="sdv-st-it">${PX.coin(14)}<span id="sdv_gold_txt"></span></span>
            <span class="sdv-st-it">${PX.star(14)}<span id="sdv_star_txt"></span></span>
          </div>
          <button id="sdv_sleep" class="sdv-btn green">睡觉</button>
        </div>

        <div class="sdv-card sdv-tip-bar">
          <div id="sdv_tip_txt" style="flex:1;min-width:0;font-size:11.5px;color:#4A3320;font-weight:700;line-height:1.35;"></div>
          <div class="sdv-en-box">
            <div id="sdv_en_num" style="font-size:9.5px;font-weight:800;color:#5C4033;text-align:right;margin-bottom:2px;"></div>
            <div class="sdv-en-track"><div id="sdv_en_fill" class="sdv-en-fill"></div></div>
          </div>
        </div>

        <div id="sdv_main" class="sdv-main"></div>

        <div class="sdv-nav">
          <div class="sdv-nav-btn active" data-t="farm">农田</div>
          <div class="sdv-nav-btn" data-t="visit">串门</div>
          <div class="sdv-nav-btn" data-t="barn">牧场</div>
          <div class="sdv-nav-btn" data-t="fish">钓鱼</div>
          <div class="sdv-nav-btn" data-t="bag">仓库</div>
        </div>
      `;
      doc.body.appendChild(root);

      root.querySelector('#sdv_exit').onclick = () => { stopFishing(); leaveFriendFarm(); root.remove(); };
      root.querySelector('#sdv_sleep').onclick = sleepNextDay;
      root.querySelectorAll('.sdv-nav-btn').forEach(b => {
        b.onclick = () => {
          if (b.dataset.t !== 'farm' && visitingFriend) leaveFriendFarm();
          curTab = b.dataset.t;
          renderAll();
        };
      });
      renderAll();
    });
  }

  win.setInterval(() => {
    const appGrid = doc.querySelector('.sfr-app-grid');
    if (appGrid && !doc.getElementById('sfr_open_app_farm')) {
      const item = doc.createElement('div');
      item.id = 'sfr_open_app_farm';
      item.className = 'sfr-app-item';
      item.innerHTML = `<div class="sfr-app-icon">${PX.appIcon(24)}</div><div class="sfr-app-lbl">星露谷</div>`;
      item.onclick = openStardewFull;
      appGrid.insertBefore(item, appGrid.firstChild);
    }
  }, 450);
})();
