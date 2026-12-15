
// ==========================================================================
// 【Sum工具箱独立模块：farm.js v2.0 · 正宗像素风星露谷（农田/牧场/钓鱼/商店/天气体力）】
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_stardew_v2) return;
  win.__st_sum_stardew_v2 = true;

  const K_SAVE = 'st_sum_stardew_v2_save';
  const K_SHOP = 'st_sum_music_shop_v1';
  const lsGet = k => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;

  // 16x16 纯像素矢量图标工厂（零 Emoji）
  const px = (rects, s = 26) =>
    `<svg width="${s}" height="${s}" viewBox="0 0 16 16" shape-rendering="crispEdges" style="display:block;flex:none;">${rects}</svg>`;

  const PX = {
    // 图标：防风草
    parsnip: (s = 28) => px(`<rect x="7" y="1" width="2" height="3" fill="#4CAF50"/><rect x="5" y="2" width="2" height="2" fill="#66BB6A"/><rect x="9" y="2" width="2" height="2" fill="#66BB6A"/><rect x="5" y="4" width="6" height="4" fill="#FFF3C4"/><rect x="6" y="8" width="4" height="3" fill="#FDE68A"/><rect x="7" y="11" width="2" height="3" fill="#F59E0B"/>`, s),
    // 草莓
    berry: (s = 28) => px(`<rect x="6" y="2" width="4" height="2" fill="#2E7D32"/><rect x="7" y="1" width="2" height="1" fill="#4CAF50"/><rect x="4" y="4" width="8" height="5" fill="#E53935"/><rect x="5" y="9" width="6" height="3" fill="#D32F2F"/><rect x="6" y="12" width="4" height="2" fill="#B71C1C"/><rect x="6" y="6" width="1" height="1" fill="#FFCDD2"/><rect x="9" y="6" width="1" height="1" fill="#FFCDD2"/><rect x="7" y="9" width="1" height="1" fill="#FFCDD2"/>`, s),
    // 甜瓜
    melon: (s = 28) => px(`<rect x="7" y="1" width="2" height="2" fill="#388E3C"/><rect x="4" y="3" width="8" height="10" fill="#F48FB1"/><rect x="3" y="5" width="10" height="6" fill="#F48FB1"/><rect x="5" y="5" width="2" height="2" fill="#FCE4EC"/><rect x="9" y="8" width="2" height="2" fill="#EC407A"/>`, s),
    // 南瓜
    pumpkin: (s = 28) => px(`<rect x="7" y="2" width="2" height="2" fill="#33691E"/><rect x="3" y="4" width="10" height="9" fill="#FB8C00"/><rect x="2" y="6" width="12" height="5" fill="#F57C00"/><rect x="6" y="4" width="1" height="9" fill="#E65100"/><rect x="9" y="4" width="1" height="9" fill="#E65100"/>`, s),
    // 杨桃（星之果）
    starfruit: (s = 28) => px(`<rect x="7" y="1" width="2" height="3" fill="#FDD835"/><rect x="2" y="5" width="12" height="3" fill="#FBC02D"/><rect x="4" y="8" width="8" height="3" fill="#F9A825"/><rect x="3" y="11" width="3" height="3" fill="#F57F17"/><rect x="10" y="11" width="3" height="3" fill="#F57F17"/><rect x="6" y="6" width="4" height="3" fill="#FFF9C4"/>`, s),
    // 上古水果
    ancient: (s = 28) => px(`<rect x="7" y="1" width="2" height="2" fill="#2E7D32"/><rect x="4" y="3" width="8" height="9" fill="#29B6F6"/><rect x="3" y="5" width="10" height="5" fill="#039BE5"/><rect x="5" y="5" width="2" height="2" fill="#B3E5FC"/><rect x="6" y="12" width="4" height="2" fill="#0277BD"/>`, s),
    // 种子 & 幼苗
    seed: (s = 24) => px(`<rect x="4" y="10" width="2" height="2" fill="#D7CCC8"/><rect x="9" y="11" width="2" height="2" fill="#BCAAA4"/><rect x="7" y="8" width="2" height="2" fill="#EFEBE9"/>`, s),
    sprout: (s = 26) => px(`<rect x="7" y="9" width="2" height="5" fill="#558B2F"/><rect x="4" y="7" width="3" height="2" fill="#7CB342"/><rect x="9" y="6" width="3" height="2" fill="#8BC34A"/>`, s),
    // 牧场动物 & 产物
    chicken: (s = 32) => px(`<rect x="6" y="2" width="2" height="2" fill="#E53935"/><rect x="5" y="4" width="6" height="4" fill="#FFFFFF"/><rect x="4" y="7" width="9" height="5" fill="#FFFFFF"/><rect x="3" y="8" width="2" height="2" fill="#F5F5F5"/><rect x="9" y="5" width="1" height="1" fill="#212121"/><rect x="11" y="6" width="2" height="1" fill="#FFB300"/><rect x="6" y="12" width="1" height="2" fill="#FB8C00"/><rect x="9" y="12" width="1" height="2" fill="#FB8C00"/>`, s),
    cow: (s = 32) => px(`<rect x="3" y="5" width="10" height="7" fill="#FFFFFF"/><rect x="2" y="6" width="3" height="4" fill="#FFCCBC"/><rect x="5" y="6" width="3" height="3" fill="#4E342E"/><rect x="9" y="8" width="3" height="3" fill="#4E342E"/><rect x="3" y="4" width="1" height="2" fill="#BCAAA4"/><rect x="5" y="4" width="1" height="2" fill="#BCAAA4"/><rect x="4" y="12" width="2" height="2" fill="#4E342E"/><rect x="10" y="12" width="2" height="2" fill="#4E342E"/>`, s),
    egg: (s = 22) => px(`<rect x="6" y="3" width="4" height="2" fill="#FFF8E1"/><rect x="5" y="5" width="6" height="6" fill="#FFF8E1"/><rect x="6" y="11" width="4" height="2" fill="#FFE0B2"/>`, s),
    milk: (s = 22) => px(`<rect x="6" y="2" width="4" height="2" fill="#90CAF9"/><rect x="5" y="4" width="6" height="9" fill="#FFFFFF"/><rect x="5" y="7" width="6" height="3" fill="#42A5F5"/>`, s),
    // 鱼
    fish: (s = 24) => px(`<rect x="2" y="6" width="2" height="4" fill="#0288D1"/><rect x="4" y="5" width="8" height="6" fill="#29B6F6"/><rect x="12" y="6" width="2" height="4" fill="#039BE5"/><rect x="10" y="7" width="1" height="1" fill="#111"/><rect x="6" y="6" width="2" height="2" fill="#B3E5FC"/>`, s),
    // 天气 & 图标
    sun: (s = 18) => px(`<rect x="5" y="5" width="6" height="6" fill="#FBC02D"/><rect x="7" y="1" width="2" height="2" fill="#FDD835"/><rect x="7" y="13" width="2" height="2" fill="#FDD835"/><rect x="1" y="7" width="2" height="2" fill="#FDD835"/><rect x="13" y="7" width="2" height="2" fill="#FDD835"/>`, s),
    rain: (s = 18) => px(`<rect x="4" y="3" width="8" height="4" fill="#90A4AE"/><rect x="3" y="5" width="10" height="3" fill="#78909C"/><rect x="5" y="10" width="1" height="3" fill="#29B6F6"/><rect x="8" y="11" width="1" height="3" fill="#29B6F6"/><rect x="11" y="10" width="1" height="3" fill="#29B6F6"/>`, s),
    coin: (s = 16) => px(`<rect x="4" y="2" width="8" height="12" fill="#FBC02D"/><rect x="2" y="4" width="12" height="8" fill="#FBC02D"/><rect x="5" y="4" width="6" height="8" fill="#FFF176"/><rect x="7" y="5" width="2" height="6" fill="#F57F17"/>`, s),
    star: (s = 16) => px(`<rect x="7" y="1" width="2" height="4" fill="#F59E0B"/><rect x="2" y="5" width="12" height="3" fill="#F59E0B"/><rect x="4" y="8" width="8" height="3" fill="#F59E0B"/><rect x="3" y="11" width="3" height="3" fill="#D97706"/><rect x="10" y="11" width="3" height="3" fill="#D97706"/>`, s),
    appIcon: (s = 22) => px(`<rect x="7" y="1" width="2" height="3" fill="#4CAF50"/><rect x="5" y="2" width="2" height="2" fill="#66BB6A"/><rect x="9" y="2" width="2" height="2" fill="#66BB6A"/><rect x="5" y="4" width="6" height="4" fill="#FFE082"/><rect x="6" y="8" width="4" height="3" fill="#FFCA28"/><rect x="7" y="11" width="2" height="3" fill="#FFA000"/>`, s)
  };

  const CROPS = [
    { id: 'parsnip', name: '防风草', cost: 20, sell: 45, days: 2 },
    { id: 'berry', name: '草莓', cost: 50, sell: 120, days: 3 },
    { id: 'melon', name: '甜瓜', cost: 80, sell: 210, days: 4 },
    { id: 'pumpkin', name: '南瓜', cost: 100, sell: 280, days: 4 },
    { id: 'starfruit', name: '杨桃', cost: 180, sell: 480, days: 5 },
    { id: 'ancient', name: '上古果', cost: 300, sell: 850, days: 6 }
  ];

  const FISH_POOL = [
    { id: 'carp', name: '鲤鱼', sell: 40, rate: 0.45 },
    { id: 'salmon', name: '鲑鱼', sell: 95, rate: 0.30 },
    { id: 'puffer', name: '河豚', sell: 180, rate: 0.18 },
    { id: 'legend', name: '传说之鱼', sell: 520, rate: 0.07 }
  ];

  const SEASONS = ['春', '夏', '秋', '冬'];

  const DEFAULT_SAVE = {
    day: 1,
    seasonIdx: 0,
    weather: 'sun', // 'sun' | 'rain'
    gold: 150,
    energy: 100,
    maxEnergy: 100,
    selectedSeed: 'parsnip',
    helper: null,
    // 16 块地：tilled(开垦), watered(浇水), cropId, stageDays
    plots: Array.from({ length: 16 }, () => ({ tilled: false, watered: false, cropId: null, age: 0 })),
    animals: [
      { id: 'a1', type: 'chicken', name: '小白鸡', hearts: 1, petted: false, product: false }
    ],
    bag: {} // { itemId: { name, count, sell, icon } }
  };

  function loadSave() {
    try {
      const d = JSON.parse(lsGet(K_SAVE) || '{}');
      const s = Object.assign({}, DEFAULT_SAVE, d);
      if (!Array.isArray(s.plots) || s.plots.length !== 16) s.plots = DEFAULT_SAVE.plots.map(x => ({ ...x }));
      if (!Array.isArray(s.animals)) s.animals = DEFAULT_SAVE.animals.map(x => ({ ...x }));
      if (!s.bag || typeof s.bag !== 'object') s.bag = {};
      return s;
    } catch (e) { return JSON.parse(JSON.stringify(DEFAULT_SAVE)); }
  }
  function saveState() { lsSet(K_SAVE, JSON.stringify(st)); }

  function getStars() { try { return (JSON.parse(lsGet(K_SHOP) || '{}').stars) || 0; } catch (e) { return 0; } }
  function addStars(n) {
    try {
      const s = Object.assign({ stars: 3, owned: ['none'], equipped: 'none', lastCheckin: '' }, JSON.parse(lsGet(K_SHOP) || '{}'));
      s.stars = (s.stars || 0) + n;
      lsSet(K_SHOP, JSON.stringify(s));
    } catch (e) {}
  }

  let st = loadSave();
  let curTab = 'farm'; // 'farm' | 'barn' | 'fish' | 'shop' | 'bag'
  let tipText = '点击草地开垦，再点播种与浇水，干完活点「睡觉」进入下一天！';
  let friendsCache = [];

  // 钓鱼小游戏状态
  let fishTimer = null, fishPos = 50, fishDir = 1, fishTarget = 50, fishActive = false;

  function syncFriends(cb) {
    if (!win.indexedDB) { cb && cb(); return; }
    try {
      const req = win.indexedDB.open('ST_Sum_Friends_DB_v1', 1);
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv')) { cb && cb(); return; }
        const g = db.transaction('kv', 'readonly').objectStore('kv').get('friends_full');
        g.onsuccess = () => { if (Array.isArray(g.result?.v)) friendsCache = g.result.v; cb && cb(); };
        g.onerror = () => cb && cb();
      };
      req.onerror = () => cb && cb();
    } catch (e) { cb && cb(); }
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
    if (st.energy < n) { setTip('体力耗尽了！点击右上角「睡觉」恢复体力并进入下一天'); return false; }
    st.energy -= n;
    return true;
  }

  // 睡觉过夜：生长 + 天气刷新 + 动物产出 + 恢复体力
  function sleepNextDay() {
    st.day += 1;
    if (st.day > 7) {
      st.day = 1;
      st.seasonIdx = (st.seasonIdx + 1) % 4;
    }
    st.energy = st.maxEnergy;
    st.weather = Math.random() < 0.28 ? 'rain' : 'sun';

    // 浇过水的作物成长 +1 天
    let grownCnt = 0;
    st.plots.forEach(p => {
      if (p.cropId && p.watered) {
        p.age += 1;
        grownCnt++;
      }
      // 下雨天自动全田浇水
      p.watered = (st.weather === 'rain' && p.tilled);
    });

    // 动物产出
    st.animals.forEach(a => {
      a.product = true;
      a.petted = false;
    });

    saveState();
    setTip(st.weather === 'rain'
      ? `第 ${st.day} 天醒来！今天下雨，农田已全部自动浇水，牧场也有新产出啦`
      : `第 ${st.day} 天晴空万里！${grownCnt} 块作物长大了，快去看看牧场和农田吧`);
    renderAll();
  }

  // 智能点击农田：开垦 -> 播种 -> 浇水 -> 收获
  function clickPlot(idx) {
    const p = st.plots[idx];
    if (!p.tilled) {
      if (!costEnergy(3)) return;
      p.tilled = true;
      if (st.weather === 'rain') p.watered = true;
      saveState();
      setTip('开垦了一块肥沃的土地，再点一下播种');
      renderAll();
      return;
    }

    if (!p.cropId) {
      const crop = CROPS.find(c => c.id === st.selectedSeed) || CROPS[0];
      if (st.gold < crop.cost) { setTip(`金币不足！买 ${crop.name} 种子需要 ${crop.cost}G`); return; }
      if (!costEnergy(2)) return;
      st.gold -= crop.cost;
      p.cropId = crop.id;
      p.age = 0;
      saveState();
      setTip(`种下了 ${crop.name}（需 ${crop.days} 天成熟），别忘了浇水！`);
      renderAll();
      return;
    }

    const crop = CROPS.find(c => c.id === p.cropId) || CROPS[0];
    if (p.age >= crop.days) {
      addBagItem(crop.id, crop.name, crop.sell, crop.id, 1);
      p.cropId = null; p.age = 0;
      saveState();
      setTip(`收获了 ${crop.name}！已放入背包，去「出货箱」可以卖出 ${crop.sell}G`);
      renderAll();
      return;
    }

    if (!p.watered) {
      if (!costEnergy(3)) return;
      p.watered = true;
      saveState();
      setTip(`给 ${crop.name} 浇了水，明天醒来就会长大！`);
      renderAll();
    } else {
      setTip(`${crop.name} 已经喝饱水啦（还需 ${crop.days - p.age} 天成熟）`);
    }
  }

  function waterAllPlots() {
    let cnt = 0;
    st.plots.forEach(p => { if (p.tilled && !p.watered) cnt++; });
    if (!cnt) { setTip('没有需要浇水的土地'); return; }
    const need = Math.min(cnt * 2, 18);
    if (!costEnergy(need)) return;
    st.plots.forEach(p => { if (p.tilled) p.watered = true; });
    saveState();
    setTip(`一键浇水完成（消耗 ${need} 体力）！`);
    renderAll();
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
    if (cnt > 0) {
      saveState();
      setTip(`一键收获了 ${cnt} 份作物，全部放进背包啦！`);
      renderAll();
    } else {
      setTip('目前还没有成熟的作物');
    }
  }

  function injectCSS() {
    if (doc.getElementById('sum_stardew_v2_css')) return;
    const stEl = doc.createElement('style');
    stEl.id = 'sum_stardew_v2_css';
    stEl.textContent = `
      #sum_sdv_full {
        position: fixed; inset: 0; z-index: 999998;
        background: #78B84E;
        background-image: radial-gradient(#6AA841 15%, transparent 16%), radial-gradient(#85C45B 15%, transparent 16%);
        background-size: 16px 16px; background-position: 0 0, 8px 8px;
        display: flex; flex-direction: column;
        padding: calc(env(safe-area-inset-top, 0px) + 8px) 12px calc(env(safe-area-inset-bottom, 0px) + 10px);
        font-family: "Courier New", Consolas, "PingFang SC", monospace;
        box-sizing: border-box; overflow: hidden; image-rendering: pixelated;
      }
      /* 像素羊皮纸木框 */
      .sdv-box {
        background: #F6D8A8;
        border: 3px solid #5C3A21;
        box-shadow: inset 0 0 0 2px #DFB072, 0 4px 0 rgba(45, 25, 10, 0.32);
        border-radius: 4px;
      }
      .sdv-btn {
        background: #F3C47C; color: #4A2A12; border: 2px solid #5C3A21;
        box-shadow: inset 0 -2px 0 #D49A50, inset 0 2px 0 #FCE4B8;
        padding: 6px 10px; font-size: 12px; font-weight: 800; cursor: pointer;
        border-radius: 2px; display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      }
      .sdv-btn:active { transform: translateY(1px); box-shadow: inset 0 2px 0 #D49A50; }
      .sdv-btn.green { background: #7CB342; color: #FFF; border-color: #33691E; box-shadow: inset 0 -2px 0 #558B2F; }
      .sdv-btn.blue { background: #42A5F5; color: #FFF; border-color: #1565C0; box-shadow: inset 0 -2px 0 #1E88E5; }

      .sdv-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 7px 10px; flex: none; }
      .sdv-stat-row { display: flex; align-items: center; gap: 10px; font-size: 12px; font-weight: 800; color: #4A2A12; }
      .sdv-stat-item { display: inline-flex; align-items: center; gap: 4px; }

      /* 体力条 + 村民对话条 */
      .sdv-sub-bar { display: flex; align-items: center; gap: 8px; margin-top: 8px; padding: 7px 10px; flex: none; }
      .sdv-av {
        width: 34px; height: 34px; border: 2px solid #5C3A21; background: #DFB072;
        overflow: hidden; flex: none; display: flex; align-items: center; justify-content: center;
        font-size: 13px; font-weight: 800; color: #4A2A12; cursor: pointer;
      }
      .sdv-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .sdv-en-wrap { width: 68px; flex: none; }
      .sdv-en-bar { height: 10px; background: #4A2A12; border: 2px solid #5C3A21; padding: 1px; }
      .sdv-en-fill { height: 100%; background: #8BC34A; transition: width 0.2s; }

      /* 主游戏区 */
      .sdv-main { flex: 1; min-height: 0; overflow-y: auto; margin: 8px 0; display: flex; flex-direction: column; }
      .sdv-farm-board {
        margin: auto; width: 100%; max-width: 340px;
        background: #9E6B3B; border: 4px solid #5C3A21; padding: 8px;
        box-shadow: inset 0 0 0 3px #C28A52, 0 5px 0 rgba(0,0,0,.22);
        display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; box-sizing: border-box;
      }
      .sdv-tile {
        aspect-ratio: 1/1; background: #8BC34A; border: 2px solid #558B2F;
        position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;
        cursor: pointer; user-select: none;
      }
      .sdv-tile.tilled { background: #C68B59; border-color: #8D5524; box-shadow: inset 0 2px 0 rgba(0,0,0,.12); }
      .sdv-tile.watered { background: #7B4B2A; border-color: #4A2A12; }
      .sdv-tile.ready { box-shadow: inset 0 0 0 2px #FDD835; }
      .sdv-tile-tag { position: absolute; bottom: 1px; right: 2px; font-size: 9px; font-weight: 800; color: #FFF; text-shadow: 1px 1px 0 #3E2723; }

      /* 种子快捷栏 */
      .sdv-seed-bar { display: flex; gap: 5px; overflow-x: auto; padding: 6px; margin-top: 8px; flex: none; }
      .sdv-seed-slot {
        flex: none; min-width: 58px; background: #FCE4B8; border: 2px solid #8D5524;
        padding: 4px 5px; display: flex; flex-direction: column; align-items: center; gap: 2px; cursor: pointer;
      }
      .sdv-seed-slot.active { background: #FFF8E1; border-color: #D84315; box-shadow: inset 0 0 0 2px #FF7043; }

      /* 底部像素导航栏 */
      .sdv-nav { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; flex: none; }
      .sdv-nav-btn {
        background: #DFB072; color: #4A2A12; border: 2px solid #5C3A21;
        padding: 8px 2px; font-size: 11.5px; font-weight: 800; text-align: center; cursor: pointer;
      }
      .sdv-nav-btn.active { background: #FFF3C4; color: #BF360C; transform: translateY(-2px); box-shadow: 0 2px 0 #5C3A21; }

      /* 钓鱼条 */
      .sdv-fish-track {
        position: relative; width: 100%; height: 28px; background: #1565C0;
        border: 3px solid #5C3A21; margin: 14px 0; overflow: hidden;
      }
      .sdv-fish-zone { position: absolute; top: 0; bottom: 0; width: 24%; background: #8BC34A; opacity: 0.9; }
      .sdv-fish-cur { position: absolute; top: 0; bottom: 0; width: 8px; background: #FDD835; border: 1px solid #3E2723; }
    `;
    doc.head.appendChild(stEl);
  }

  function openHelperPicker() {
    syncFriends(() => {
      doc.getElementById('sdv_pk_ov')?.remove();
      const ov = doc.createElement('div'); ov.id = 'sdv_pk_ov';
      ov.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:18px;';
      ov.innerHTML = `<div class="sdv-box" style="width:100%;max-width:340px;max-height:70%;display:flex;flex-direction:column;padding:12px;gap:8px;overflow:hidden;"><div style="display:flex;justify-content:space-between;align-items:center;"><b style="color:#4A2A12;font-size:14px;">邀请星露谷村民同伴</b><button id="sdv_pk_c" class="sdv-btn">关闭</button></div><div id="sdv_pk_list" style="overflow-y:auto;display:flex;flex-direction:column;gap:6px;"></div></div>`;
      doc.body.appendChild(ov);
      ov.onclick = e => { if (e.target === ov) ov.remove(); };
      ov.querySelector('#sdv_pk_c').onclick = () => ov.remove();
      const box = ov.querySelector('#sdv_pk_list');
      const items = [];
      friendsCache.forEach(f => items.push({ name: f.name, avatar: f.avatar || '', tag: '好友' }));
      const ctx = getCtx();
      if (ctx && Array.isArray(ctx.characters)) {
        ctx.characters.slice(0, 30).forEach(ch => {
          if (ch && ch.name) items.push({ name: ch.name, avatar: ch.avatar ? `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}` : '', tag: 'Char' });
        });
      }
      if (!items.length) { box.innerHTML = '<div style="text-align:center;color:#795548;font-size:12px;padding:18px 0;">暂无可选好友或角色</div>'; return; }
      items.forEach(it => {
        const r = doc.createElement('div');
        r.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:6px 8px;background:#FCE4B8;border:2px solid #8D5524;cursor:pointer;';
        r.innerHTML = `<div style="display:flex;align-items:center;gap:8px;"><div class="sdv-av">${it.avatar ? `<img src="${it.avatar}">` : it.name.slice(0, 1)}</div><b style="color:#4A2A12;font-size:12.5px;">${it.name}</b></div><span style="font-size:11px;color:#795548;">[${it.tag}]</span>`;
        r.onclick = () => {
          st.helper = { name: it.name, avatar: it.avatar };
          saveState();
          setTip(`${it.name} 来到了你的星露谷农场：「今天一起种地钓鱼吧！」`);
          ov.remove(); renderAll();
        };
        box.appendChild(r);
      });
    });
  }

  function stopFishing() {
    fishActive = false;
    win.clearInterval(fishTimer);
  }

  function renderMain() {
    const main = doc.getElementById('sdv_main');
    if (!main) return;
    stopFishing();

    if (curTab === 'farm') {
      main.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;padding:0 2px;">
          <button id="sdv_water_all" class="sdv-btn blue">一键浇水</button>
          <button id="sdv_harv_all" class="sdv-btn green">一键收获</button>
        </div>
        <div id="sdv_board" class="sdv-farm-board"></div>
        <div class="sdv-box sdv-seed-bar" id="sdv_seeds"></div>
      `;
      main.querySelector('#sdv_water_all').onclick = waterAllPlots;
      main.querySelector('#sdv_harv_all').onclick = harvestAllPlots;

      const board = main.querySelector('#sdv_board');
      st.plots.forEach((p, idx) => {
        const cell = doc.createElement('div');
        let cls = 'sdv-tile';
        let inner = '';
        if (p.tilled) cls += ' tilled';
        if (p.watered) cls += ' watered';
        if (p.cropId) {
          const crop = CROPS.find(c => c.id === p.cropId) || CROPS[0];
          if (p.age >= crop.days) {
            cls += ' ready';
            inner = `${PX[crop.id](30)}<span class="sdv-tile-tag">熟</span>`;
          } else {
            inner = `${p.age === 0 ? PX.seed(24) : PX.sprout(26)}<span class="sdv-tile-tag">${p.age}/${crop.days}</span>`;
          }
        }
        cell.className = cls;
        cell.innerHTML = inner;
        cell.onclick = () => clickPlot(idx);
        board.appendChild(cell);
      });

      const sBar = main.querySelector('#sdv_seeds');
      CROPS.forEach(c => {
        const sl = doc.createElement('div');
        sl.className = `sdv-seed-slot ${st.selectedSeed === c.id ? 'active' : ''}`;
        sl.innerHTML = `${PX[c.id](22)}<span style="font-size:10.5px;font-weight:800;color:#4A2A12;">${c.name}</span><span style="font-size:9.5px;color:#795548;">${c.cost}G/${c.days}天</span>`;
        sl.onclick = () => { st.selectedSeed = c.id; saveState(); renderMain(); };
        sBar.appendChild(sl);
      });
      return;
    }

    if (curTab === 'barn') {
      main.innerHTML = `
        <div class="sdv-box" style="padding:10px;display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <b style="color:#4A2A12;font-size:13.5px;">牧场动物 (${st.animals.length}/6)</b>
            <div style="display:flex;gap:6px;">
              <button id="sdv_buy_ch" class="sdv-btn">+买小鸡 120G</button>
              <button id="sdv_buy_cw" class="sdv-btn">+买奶牛 260G</button>
            </div>
          </div>
          <div id="sdv_ani_list" style="display:flex;flex-direction:column;gap:7px;"></div>
        </div>
      `;
      main.querySelector('#sdv_buy_ch').onclick = () => {
        if (st.animals.length >= 6) return setTip('牧场满员了（最多 6 只）');
        if (st.gold < 120) return setTip('金币不足，买小鸡需要 120G');
        st.gold -= 120;
        st.animals.push({ id: 'a_' + Date.now(), type: 'chicken', name: `小鸡#${st.animals.length + 1}`, hearts: 1, petted: false, product: false });
        saveState(); setTip('领养了一只像素小鸡！明天就会下蛋'); renderAll();
      };
      main.querySelector('#sdv_buy_cw').onclick = () => {
        if (st.animals.length >= 6) return setTip('牧场满员了（最多 6 只）');
        if (st.gold < 260) return setTip('金币不足，买奶牛需要 260G');
        st.gold -= 260;
        st.animals.push({ id: 'a_' + Date.now(), type: 'cow', name: `奶牛#${st.animals.length + 1}`, hearts: 1, petted: false, product: false });
        saveState(); setTip('领养了一头像素奶牛！明天可以挤牛奶'); renderAll();
      };

      const box = main.querySelector('#sdv_ani_list');
      st.animals.forEach(a => {
        const row = doc.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;background:#FCE4B8;border:2px solid #8D5524;padding:8px 10px;';
        row.innerHTML = `
          <div style="display:flex;align-items:center;gap:10px;">
            ${a.type === 'chicken' ? PX.chicken(32) : PX.cow(32)}
            <div>
              <div style="font-size:13px;font-weight:800;color:#4A2A12;">${a.name}</div>
              <div style="font-size:11px;color:#795548;">好感 Lv.${a.hearts} · ${a.product ? '有新产出可收集' : '明天产出'}</div>
            </div>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="sdv-btn sdv-pet">${a.petted ? '已抚摸' : '抚摸'}</button>
            ${a.product ? `<button class="sdv-btn green sdv-col">${a.type === 'chicken' ? '收蛋' : '挤奶'}</button>` : ''}
          </div>
        `;
        row.querySelector('.sdv-pet').onclick = () => {
          if (a.petted) return;
          a.petted = true; a.hearts = Math.min(10, a.hearts + 1);
          saveState(); setTip(`抚摸了 ${a.name}，它开心地蹭了蹭你！`); renderAll();
        };
        const colBtn = row.querySelector('.sdv-col');
        if (colBtn) colBtn.onclick = () => {
          a.product = false;
          const isCh = a.type === 'chicken';
          const price = (isCh ? 55 : 130) + a.hearts * 10;
          addBagItem(isCh ? 'egg' : 'milk', isCh ? '土鸡蛋' : '鲜牛奶', price, isCh ? 'egg' : 'milk', 1);
          saveState(); setTip(`收集了 ${isCh ? '土鸡蛋' : '鲜牛奶'}（可卖 ${price}G），已放入背包！`); renderAll();
        };
        box.appendChild(row);
      });
      return;
    }

    if (curTab === 'fish') {
      main.innerHTML = `
        <div class="sdv-box" style="padding:14px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;margin:auto 0;">
          <div style="display:flex;align-items:center;gap:8px;">${PX.fish(30)}<b style="font-size:15px;color:#4A2A12;">星露谷河畔钓鱼</b></div>
          <div style="font-size:11.5px;color:#795548;">每次抛竿消耗 8 体力。当黄色浮标滑进绿色区域时，立刻点击「拉杆」！</div>
          <div class="sdv-fish-track">
            <div id="sdv_f_zone" class="sdv-fish-zone" style="left:38%;"></div>
            <div id="sdv_f_cur" class="sdv-fish-cur" style="left:0%;"></div>
          </div>
          <button id="sdv_fish_btn" class="sdv-btn blue" style="width:160px;padding:10px 0;font-size:13.5px;">抛竿钓鱼 (-8体力)</button>
        </div>
      `;
      const btn = main.querySelector('#sdv_fish_btn');
      const zone = main.querySelector('#sdv_f_zone');
      const cur = main.querySelector('#sdv_f_cur');

      btn.onclick = () => {
        if (!fishActive) {
          if (!costEnergy(8)) return;
          renderTopBar();
          fishActive = true;
          fishPos = 5; fishDir = 1;
          fishTarget = 18 + Math.floor(Math.random() * 56);
          zone.style.left = `${fishTarget}%`;
          btn.textContent = '立刻拉杆！';
          btn.className = 'sdv-btn green';
          fishTimer = win.setInterval(() => {
            fishPos += fishDir * 4.2;
            if (fishPos >= 95) { fishPos = 95; fishDir = -1; }
            if (fishPos <= 0) { fishPos = 0; fishDir = 1; }
            cur.style.left = `${fishPos}%`;
          }, 30);
        } else {
          stopFishing();
          btn.textContent = '抛竿钓鱼 (-8体力)';
          btn.className = 'sdv-btn blue';
          if (fishPos >= fishTarget - 3 && fishPos <= fishTarget + 25) {
            const r = Math.random();
            let acc = 0, caught = FISH_POOL[0];
            for (const f of FISH_POOL) { acc += f.rate; if (r <= acc) { caught = f; break; } }
            addBagItem(caught.id, caught.name, caught.sell, 'fish', 1);
            saveState();
            setTip(`上钩啦！钓到一条【${caught.name}】（价值 ${caught.sell}G），已放入背包！`);
          } else {
            setTip('哎呀，鱼跑掉了...再试一次！');
          }
          renderTopBar();
        }
      };
      return;
    }

    if (curTab === 'bag') {
      const entries = Object.entries(st.bag).filter(([, v]) => v && v.count > 0);
      let totalVal = 0;
      entries.forEach(([, v]) => { totalVal += v.count * v.sell; });
      main.innerHTML = `
        <div class="sdv-box" style="padding:10px;display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <b style="color:#4A2A12;font-size:13.5px;">背包 & 出货箱</b>
            <button id="sdv_sell_all" class="sdv-btn green">全部卖出 (+${totalVal}G)</button>
          </div>
          <div id="sdv_bag_list" style="display:flex;flex-direction:column;gap:6px;"></div>
        </div>
      `;
      main.querySelector('#sdv_sell_all').onclick = () => {
        if (!totalVal) return setTip('背包里没有可卖出的农产品');
        st.gold += totalVal;
        st.bag = {};
        saveState();
        setTip(`出货箱结算成功！赚到了 +${totalVal}G`);
        renderAll();
      };
      const box = main.querySelector('#sdv_bag_list');
      if (!entries.length) { box.innerHTML = '<div style="text-align:center;color:#795548;font-size:12px;padding:24px 0;">背包空空如也，去种地、牧场或钓鱼吧</div>'; return; }
      entries.forEach(([k, v]) => {
        const row = doc.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;background:#FCE4B8;border:2px solid #8D5524;padding:7px 10px;';
        row.innerHTML = `<div style="display:flex;align-items:center;gap:8px;">${(PX[v.icon] || PX.parsnip)(24)}<b style="color:#4A2A12;font-size:12.5px;">${v.name} × ${v.count}</b></div><button class="sdv-btn">卖出 +${v.sell * v.count}G</button>`;
        row.querySelector('button').onclick = () => {
          st.gold += v.sell * v.count;
          delete st.bag[k];
          saveState();
          setTip(`卖出了 ${v.name}，获得 +${v.sell * v.count}G`);
          renderAll();
        };
        box.appendChild(row);
      });
      return;
    }

    if (curTab === 'shop') {
      main.innerHTML = `
        <div class="sdv-box" style="padding:10px;display:flex;flex-direction:column;gap:8px;">
          <b style="color:#4A2A12;font-size:13.5px;">皮埃尔杂货铺 & 星星兑换</b>
          <div style="display:flex;align-items:center;justify-content:space-between;background:#FCE4B8;border:2px solid #8D5524;padding:8px 10px;">
            <div style="display:flex;align-items:center;gap:8px;">${PX.star(24)}<div><div style="font-size:12.5px;font-weight:800;color:#4A2A12;">兑换 5 颗星星 (听歌头像框通用)</div><div style="font-size:10.5px;color:#795548;">可将农场金币换成星星</div></div></div>
            <button id="sdv_buy_star" class="sdv-btn">200G</button>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;background:#FCE4B8;border:2px solid #8D5524;padding:8px 10px;">
            <div style="display:flex;align-items:center;gap:8px;">${PX.starfruit(24)}<div><div style="font-size:12.5px;font-weight:800;color:#4A2A12;">体力上限果实 (+30 最大体力)</div><div style="font-size:10.5px;color:#795548;">当前上限：${st.maxEnergy}</div></div></div>
            <button id="sdv_buy_en" class="sdv-btn">300G</button>
          </div>
        </div>
      `;
      main.querySelector('#sdv_buy_star').onclick = () => {
        if (st.gold < 200) return setTip('金币不足，兑换 5 颗星星需要 200G');
        st.gold -= 200; addStars(5); saveState();
        setTip('兑换成功！+5 颗星星已存入听歌小铺'); renderAll();
      };
      main.querySelector('#sdv_buy_en').onclick = () => {
        if (st.gold < 300) return setTip('金币不足，需要 300G');
        st.gold -= 300; st.maxEnergy += 30; st.energy = st.maxEnergy; saveState();
        setTip(`吃下体力果实！最大体力提升至 ${st.maxEnergy}`); renderAll();
      };
    }
  }

  function renderTopBar() {
    const root = doc.getElementById('sum_sdv_full');
    if (!root) return;
    root.querySelector('#sdv_day_txt').textContent = `${SEASONS[st.seasonIdx]}季 第${st.day}天`;
    root.querySelector('#sdv_wea_ic').innerHTML = st.weather === 'rain' ? PX.rain(18) : PX.sun(18);
    root.querySelector('#sdv_gold_txt').textContent = `${st.gold}G`;
    root.querySelector('#sdv_star_txt').textContent = String(getStars());
    root.querySelector('#sdv_en_fill').style.width = `${Math.round((st.energy / st.maxEnergy) * 100)}%`;
    root.querySelector('#sdv_en_num').textContent = `体力 ${st.energy}/${st.maxEnergy}`;

    const av = root.querySelector('#sdv_h_av');
    if (st.helper) av.innerHTML = st.helper.avatar ? `<img src="${st.helper.avatar}">` : st.helper.name.slice(0, 1);
    else av.textContent = '+';
    root.querySelector('#sdv_tip_txt').textContent = tipText;

    root.querySelectorAll('.sdv-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.t === curTab));
  }

  function renderAll() { renderTopBar(); renderMain(); }

  function openStardewFull() {
    injectCSS();
    doc.getElementById('sum_sdv_full')?.remove();
    const root = doc.createElement('div');
    root.id = 'sum_sdv_full';
    root.innerHTML = `
      <div class="sdv-box sdv-top">
        <button id="sdv_exit" class="sdv-btn" style="padding:4px 9px;">退出</button>
        <div class="sdv-stat-row">
          <span class="sdv-stat-item"><span id="sdv_wea_ic"></span><span id="sdv_day_txt"></span></span>
          <span class="sdv-stat-item">${PX.coin(15)}<span id="sdv_gold_txt"></span></span>
          <span class="sdv-stat-item">${PX.star(15)}<span id="sdv_star_txt"></span></span>
        </div>
        <button id="sdv_sleep" class="sdv-btn green" style="padding:4px 9px;">睡觉</button>
      </div>

      <div class="sdv-box sdv-sub-bar">
        <div id="sdv_h_av" class="sdv-av" title="邀请村民">+</div>
        <div id="sdv_tip_txt" style="flex:1;min-width:0;font-size:11.5px;color:#4A2A12;line-height:1.35;font-weight:700;"></div>
        <div class="sdv-en-wrap">
          <div id="sdv_en_num" style="font-size:9.5px;font-weight:800;color:#4A2A12;text-align:right;margin-bottom:2px;"></div>
          <div class="sdv-en-bar"><div id="sdv_en_fill" class="sdv-en-fill"></div></div>
        </div>
      </div>

      <div id="sdv_main" class="sdv-main"></div>

      <div class="sdv-nav">
        <div class="sdv-nav-btn active" data-t="farm">农田</div>
        <div class="sdv-nav-btn" data-t="barn">牧场</div>
        <div class="sdv-nav-btn" data-t="fish">钓鱼</div>
        <div class="sdv-nav-btn" data-t="bag">出货箱</div>
        <div class="sdv-nav-btn" data-t="shop">杂货铺</div>
      </div>
    `;
    doc.body.appendChild(root);

    root.querySelector('#sdv_exit').onclick = () => { stopFishing(); root.remove(); };
    root.querySelector('#sdv_sleep').onclick = sleepNextDay;
    root.querySelector('#sdv_h_av').onclick = openHelperPicker;
    root.querySelectorAll('.sdv-nav-btn').forEach(b => {
      b.onclick = () => { curTab = b.dataset.t; renderAll(); };
    });
    renderAll();
  }

  // 自动挂载到主页「App」网格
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
