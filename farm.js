
// ==========================================================================
// 【Sum工具箱独立模块：farm.js v1.0 · 极简纯白星露谷农场（零Emoji + 离线生长 + 星星互通）】
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_farm_v1) return;
  win.__st_sum_farm_v1 = true;

  const K_FARM = 'st_sum_farm_data_v1';
  const K_SHOP = 'st_sum_music_shop_v1';
  const lsGet = k => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;

  const CROPS = [
    { id: 'turnip', name: '白萝卜', cost: 10, sell: 25, sec: 30, star: 0, color: '#6B7280' },
    { id: 'berry', name: '草莓', cost: 25, sell: 65, sec: 60, star: 0, color: '#EF4444' },
    { id: 'sunflower', name: '向日葵', cost: 45, sell: 120, sec: 120, star: 1, color: '#F59E0B' },
    { id: 'stardrop', name: '星之果', cost: 100, sell: 260, sec: 240, star: 2, color: '#8B5CF6' }
  ];

  const SVG = {
    down: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    sprout: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`,
    coin: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v10"/><path d="M9.5 9.5h5"/></svg>`,
    star: `<svg width="13" height="13" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    drop: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
    basket: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10h14l-1.5 9h-11z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>`,
    plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`,
    // 作物阶段矢量图
    seed: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="14" r="1.5" fill="#9CA3AF"/><circle cx="15" cy="15" r="1.5" fill="#9CA3AF"/><circle cx="12" cy="11" r="1.5" fill="#9CA3AF"/></svg>`,
    growing: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20v-8"/><path d="M12 12c-3 0-5-2-5-5 3 0 5 2 5 5z"/><path d="M12 14c3 0 5-2 5-5-3 0-5 2-5 5z"/></svg>`,
    turnip: `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#374151" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c-4 0-6-3.5-6-7a6 6 0 0 1 12 0c0 3.5-2 7-6 7z" fill="#F3F4F6"/><path d="M12 8V4"/><path d="M12 8c-1.5-2-3.5-2-4.5-1"/><path d="M12 8c1.5-2 3.5-2 4.5-1"/></svg>`,
    berry: `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20c-3.5 0-6-4-6-8a6 6 0 0 1 12 0c0 4-2.5 8-6 8z" fill="#FEE2E2"/><path d="M12 6V3" stroke="#10B981"/><path d="M9 6c1 1 5 1 6 0" stroke="#10B981"/><circle cx="10" cy="12" r=".7" fill="#EF4444"/><circle cx="14" cy="12" r=".7" fill="#EF4444"/><circle cx="12" cy="15.5" r=".7" fill="#EF4444"/></svg>`,
    sunflower: `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4" fill="#FEF3C7"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>`,
    stardrop: `<svg width="30" height="30" viewBox="0 0 24 24" fill="#EDE9FE" stroke="#8B5CF6" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>`
  };

  const DEFAULT_FARM = {
    gold: 60,
    selectedCrop: 'turnip',
    helper: null, // { name, avatar }
    harvestCount: 0,
    plots: Array.from({ length: 9 }, () => ({ cropId: null, plantedAt: 0, readyAt: 0, watered: false }))
  };

  function loadFarm() {
    try {
      const d = JSON.parse(lsGet(K_FARM) || '{}');
      const res = Object.assign({}, DEFAULT_FARM, d);
      if (!Array.isArray(res.plots) || res.plots.length !== 9) res.plots = DEFAULT_FARM.plots.map(x => ({ ...x }));
      return res;
    } catch (e) { return JSON.parse(JSON.stringify(DEFAULT_FARM)); }
  }
  function saveFarm(d) { lsSet(K_FARM, JSON.stringify(d)); }

  function getStars() {
    try { return (JSON.parse(lsGet(K_SHOP) || '{}').stars) || 0; } catch (e) { return 0; }
  }
  function addStars(n) {
    if (!n) return;
    try {
      const s = Object.assign({ stars: 3, owned: ['none'], equipped: 'none', lastCheckin: '' }, JSON.parse(lsGet(K_SHOP) || '{}'));
      s.stars = (s.stars || 0) + n;
      lsSet(K_SHOP, JSON.stringify(s));
    } catch (e) {}
  }

  let farm = loadFarm();
  let helperMsg = '点击空地播种，成熟后点击收获';
  let friendsCache = [];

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

  function say(text) {
    helperMsg = text;
    const el = doc.getElementById('sfm_helper_msg');
    if (el) el.textContent = text;
  }

  function fmtLeft(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    if (s >= 60) return `${Math.floor(s / 60)}m${s % 60}s`;
    return `${s}s`;
  }

  function injectCSS() {
    if (doc.getElementById('sum_farm_v1_css')) return;
    const st = doc.createElement('style');
    st.id = 'sum_farm_v1_css';
    st.textContent = `
      #sum_farm_full {
        position: fixed; inset: 0; z-index: 999998; background: #F9FAFC;
        display: flex; flex-direction: column; justify-content: space-between;
        padding: calc(env(safe-area-inset-top, 0px) + 10px) 18px calc(env(safe-area-inset-bottom, 0px) + 16px);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
        box-sizing: border-box; overflow: hidden;
      }
      .sfm-top { display: flex; align-items: center; justify-content: space-between; flex: none; }
      .sfm-icon-btn { width: 36px; height: 36px; border-radius: 50%; border: none; background: transparent; color: #374151; display: flex; align-items: center; justify-content: center; cursor: pointer; }
      .sfm-pills { display: flex; align-items: center; gap: 7px; }
      .sfm-pill { display: inline-flex; align-items: center; gap: 5px; background: #FFFFFF; border: 1px solid #ECEEF2; border-radius: 99px; padding: 5px 11px; font-size: 12.5px; font-weight: 700; color: #1F2937; }

      .sfm-helper {
        display: flex; align-items: center; gap: 10px; background: #FFFFFF;
        border: 1px solid #ECEEF2; border-radius: 16px; padding: 9px 12px;
        margin-top: 8px; flex: none; cursor: pointer;
        box-shadow: 0 4px 14px rgba(17,24,39,.03);
      }
      .sfm-h-av {
        width: 36px; height: 36px; border-radius: 50%; background: #F3F4F6;
        overflow: hidden; flex: none; display: flex; align-items: center; justify-content: center;
        font-size: 13px; font-weight: 700; color: #6B7280;
      }
      .sfm-h-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .sfm-h-body { min-width: 0; flex: 1; }
      .sfm-h-name { font-size: 12px; font-weight: 700; color: #111827; }
      .sfm-h-msg { font-size: 11.5px; color: #6B7280; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      .sfm-grid-wrap { flex: 1; display: flex; align-items: center; justify-content: center; min-height: 0; padding: 10px 0; }
      .sfm-grid {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;
        width: 100%; max-width: 340px;
      }
      .sfm-plot {
        aspect-ratio: 1/1; border-radius: 18px; background: #FFFFFF;
        border: 1.5px solid #ECEEF2; position: relative;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px;
        cursor: pointer; transition: transform 0.14s ease, border-color 0.2s ease, background 0.2s ease;
        box-shadow: 0 4px 12px rgba(17,24,39,.03); overflow: hidden;
      }
      .sfm-plot:active { transform: scale(0.95); }
      .sfm-plot.watered { background: #F4F8FB; border-color: #DBEAFE; }
      .sfm-plot.ready { background: #FFFDF7; border-color: #FDE68A; box-shadow: 0 6px 18px rgba(245,158,11,.14); }
      .sfm-plot-lbl { font-size: 10.5px; color: #9CA3AF; font-weight: 500; }
      .sfm-plot.ready .sfm-plot-lbl { color: #D97706; font-weight: 700; }
      .sfm-w-badge { position: absolute; top: 7px; right: 7px; color: #3B82F6; opacity: .85; }
      .sfm-prog { position: absolute; bottom: 0; left: 0; right: 0; height: 3.5px; background: #F3F4F6; }
      .sfm-prog-fill { height: 100%; background: #10B981; transition: width 0.4s linear; }

      .sfm-bottom { flex: none; display: flex; flex-direction: column; gap: 10px; }
      .sfm-acts { display: flex; gap: 8px; }
      .sfm-act-btn {
        flex: 1; background: #FFFFFF; color: #1F2937; border: 1px solid #ECEEF2;
        border-radius: 12px; padding: 9px 0; font-size: 12.5px; font-weight: 600;
        display: flex; align-items: center; justify-content: center; gap: 5px; cursor: pointer;
      }
      .sfm-act-btn.dark { background: #18181B; color: #FFFFFF; border-color: #18181B; }
      .sfm-seeds { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; }
      .sfm-seed {
        background: #FFFFFF; border: 1.5px solid #ECEEF2; border-radius: 14px;
        padding: 8px 4px; display: flex; flex-direction: column; align-items: center; gap: 3px; cursor: pointer;
      }
      .sfm-seed.active { border-color: #18181B; background: #F9FAFC; }
      .sfm-seed-n { font-size: 11px; font-weight: 700; color: #111827; }
      .sfm-seed-p { font-size: 10px; color: #9CA3AF; }
      .sfm-sheet-ov { position: fixed; inset: 0; z-index: 999999; background: rgba(0,0,0,.35); display: flex; align-items: flex-end; justify-content: center; }
      .sfm-sheet { width: 100%; max-height: 75%; background: #FFF; border-radius: 22px 22px 0 0; padding: 16px 16px calc(20px + env(safe-area-inset-bottom,0px)); display: flex; flex-direction: column; gap: 10px; box-sizing: border-box; overflow-y: auto; }
    `;
    doc.head.appendChild(st);
  }

  function handlePlotClick(idx) {
    const p = farm.plots[idx];
    const now = Date.now();

    // 1. 空地 -> 播种
    if (!p.cropId) {
      const crop = CROPS.find(c => c.id === farm.selectedCrop) || CROPS[0];
      if (farm.gold < crop.cost) {
        say(`金币不够买${crop.name}种子（需要 ${crop.cost}G）`);
        return;
      }
      farm.gold -= crop.cost;
      p.cropId = crop.id;
      p.plantedAt = now;
      p.readyAt = now + crop.sec * 1000;
      p.watered = false;
      saveFarm(farm);
      say(`种下了${crop.name}，点一下可以浇水加速哦`);
      renderFarmUI();
      return;
    }

    // 2. 已成熟 -> 收获
    if (now >= p.readyAt) {
      const crop = CROPS.find(c => c.id === p.cropId) || CROPS[0];
      farm.gold += crop.sell;
      farm.harvestCount = (farm.harvestCount || 0) + 1;
      if (crop.star > 0) addStars(crop.star);
      p.cropId = null; p.plantedAt = 0; p.readyAt = 0; p.watered = false;
      saveFarm(farm);
      say(crop.star > 0 ? `收获了${crop.name}！+${crop.sell}G，额外掉落 +${crop.star} 星星` : `收获了${crop.name}！卖出了 +${crop.sell}G`);
      renderFarmUI();
      return;
    }

    // 3. 生长中 -> 浇水加速
    if (!p.watered) {
      const rem = p.readyAt - now;
      p.readyAt = now + Math.round(rem * 0.7);
      p.watered = true;
      saveFarm(farm);
      say('浇好水啦，生长速度加快了');
      renderFarmUI();
    } else {
      say(`正在努力长大中，还剩 ${fmtLeft(p.readyAt - now)}`);
    }
  }

  function waterAll() {
    const now = Date.now();
    let cnt = 0;
    farm.plots.forEach(p => {
      if (p.cropId && now < p.readyAt && !p.watered) {
        p.readyAt = now + Math.round((p.readyAt - now) * 0.7);
        p.watered = true;
        cnt++;
      }
    });
    if (cnt > 0) {
      saveFarm(farm);
      say(`已为 ${cnt} 块田浇水加速`);
      renderFarmUI();
    } else {
      say('目前没有需要浇水的作物');
    }
  }

  function harvestAll() {
    const now = Date.now();
    let totalG = 0, totalS = 0, cnt = 0;
    farm.plots.forEach(p => {
      if (p.cropId && now >= p.readyAt) {
        const crop = CROPS.find(c => c.id === p.cropId) || CROPS[0];
        totalG += crop.sell;
        totalS += crop.star;
        p.cropId = null; p.plantedAt = 0; p.readyAt = 0; p.watered = false;
        cnt++;
      }
    });
    if (cnt > 0) {
      farm.gold += totalG;
      farm.harvestCount = (farm.harvestCount || 0) + cnt;
      if (totalS > 0) addStars(totalS);
      saveFarm(farm);
      say(totalS > 0 ? `一键收获 ${cnt} 块田！+${totalG}G，+${totalS} 星星` : `一键收获 ${cnt} 块田！+${totalG}G`);
      renderFarmUI();
    } else {
      say('还没有成熟的作物可以收获');
    }
  }

  function openHelperPicker() {
    syncFriends(() => {
      doc.getElementById('sfm_picker_ov')?.remove();
      const ov = doc.createElement('div'); ov.id = 'sfm_picker_ov'; ov.className = 'sfm-sheet-ov';
      ov.innerHTML = `<div class="sfm-sheet"><div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:15px;font-weight:700;color:#111827;">选择农场陪伴助手</span><button id="sfm_pk_c" style="background:#F3F4F6;color:#4B5563;border:none;border-radius:99px;padding:5px 12px;font-size:12px;cursor:pointer;">关闭</button></div><div id="sfm_pk_list" style="display:flex;flex-direction:column;gap:8px;max-height:320px;overflow-y:auto;"></div></div>`;
      doc.body.appendChild(ov);
      ov.onclick = e => { if (e.target === ov) ov.remove(); };
      ov.querySelector('#sfm_pk_c').onclick = () => ov.remove();

      const box = ov.querySelector('#sfm_pk_list');
      const items = [];
      friendsCache.forEach(f => items.push({ name: f.name, avatar: f.avatar || '', tag: '好友' }));
      const ctx = getCtx();
      if (ctx && Array.isArray(ctx.characters)) {
        ctx.characters.slice(0, 30).forEach(ch => {
          if (ch && ch.name) items.push({ name: ch.name, avatar: ch.avatar ? `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}` : '', tag: 'Char' });
        });
      }
      if (!items.length) { box.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12px;padding:20px 0;">暂无可选角色或好友</div>'; return; }

      items.forEach(it => {
        const row = doc.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:#F7F8FA;border-radius:14px;cursor:pointer;';
        row.innerHTML = `<div style="display:flex;align-items:center;gap:10px;min-width:0;"><div class="sfm-h-av">${it.avatar ? `<img src="${it.avatar}">` : it.name.slice(0, 1)}</div><span style="font-size:13.5px;font-weight:600;color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${it.name}</span></div><span style="font-size:11px;color:#9CA3AF;background:#FFF;padding:3px 9px;border-radius:99px;border:1px solid #ECEEF2;">${it.tag}</span>`;
        row.onclick = () => {
          farm.helper = { name: it.name, avatar: it.avatar };
          saveFarm(farm);
          say(`今天天气不错，我来陪你一起打理农场吧`);
          ov.remove();
          renderFarmUI();
        };
        box.appendChild(row);
      });
    });
  }

  function renderFarmUI() {
    const root = doc.getElementById('sum_farm_full');
    if (!root) return;
    const now = Date.now();

    root.querySelector('#sfm_gold').textContent = `${farm.gold}G`;
    root.querySelector('#sfm_stars').textContent = String(getStars());

    const hAv = root.querySelector('#sfm_h_av');
    const hName = root.querySelector('#sfm_h_name');
    if (farm.helper) {
      hAv.innerHTML = farm.helper.avatar ? `<img src="${farm.helper.avatar}">` : farm.helper.name.slice(0, 1);
      hName.textContent = `${farm.helper.name} · 农场助手`;
    } else {
      hAv.innerHTML = SVG.plus;
      hName.textContent = '邀请好友或 Char 来陪你种地';
    }
    root.querySelector('#sfm_helper_msg').textContent = helperMsg;

    const grid = root.querySelector('#sfm_grid');
    grid.innerHTML = '';
    farm.plots.forEach((p, idx) => {
      const cell = doc.createElement('div');
      let cls = 'sfm-plot';
      let iconHTML = `<span style="color:#D1D5DB;">${SVG.plus}</span>`;
      let lbl = '空地';
      let progHTML = '';

      if (p.cropId) {
        const crop = CROPS.find(c => c.id === p.cropId) || CROPS[0];
        const total = Math.max(1000, p.readyAt - p.plantedAt);
        const passed = Math.max(0, now - p.plantedAt);
        const pct = Math.min(100, Math.round((passed / total) * 100));

        if (now >= p.readyAt) {
          cls += ' ready';
          iconHTML = SVG[crop.id] || SVG.turnip;
          lbl = `可收获 · ${crop.name}`;
        } else {
          if (p.watered) cls += ' watered';
          iconHTML = pct < 40 ? SVG.seed : SVG.growing;
          lbl = fmtLeft(p.readyAt - now);
          progHTML = `<div class="sfm-prog"><div class="sfm-prog-fill" style="width:${pct}%;"></div></div>`;
        }
      }

      cell.className = cls;
      cell.innerHTML = `${p.watered && now < p.readyAt ? `<span class="sfm-w-badge">${SVG.drop}</span>` : ''}${iconHTML}<span class="sfm-plot-lbl">${lbl}</span>${progHTML}`;
      cell.onclick = () => handlePlotClick(idx);
      grid.appendChild(cell);
    });

    root.querySelectorAll('.sfm-seed').forEach(el => {
      el.classList.toggle('active', el.dataset.id === farm.selectedCrop);
    });
  }

  let tickTimer = null;
  function openFarmFull() {
    injectCSS();
    doc.getElementById('sum_farm_full')?.remove();
    const root = doc.createElement('div');
    root.id = 'sum_farm_full';
    root.innerHTML = `
      <div class="sfm-top">
        <button id="sfm_close" class="sfm-icon-btn">${SVG.down}</button>
        <div class="sfm-pills">
          <span class="sfm-pill">${SVG.coin}<span id="sfm_gold">0G</span></span>
          <span class="sfm-pill">${SVG.star}<span id="sfm_stars">0</span></span>
        </div>
      </div>

      <div id="sfm_helper_bar" class="sfm-helper">
        <div id="sfm_h_av" class="sfm-h-av">${SVG.plus}</div>
        <div class="sfm-h-body">
          <div id="sfm_h_name" class="sfm-h-name">农场助手</div>
          <div id="sfm_helper_msg" class="sfm-h-msg">${helperMsg}</div>
        </div>
      </div>

      <div class="sfm-grid-wrap">
        <div id="sfm_grid" class="sfm-grid"></div>
      </div>

      <div class="sfm-bottom">
        <div class="sfm-acts">
          <button id="sfm_water_all" class="sfm-act-btn">${SVG.drop}<span>一键浇水</span></button>
          <button id="sfm_harv_all" class="sfm-act-btn dark">${SVG.basket}<span>一键收获</span></button>
        </div>
        <div class="sfm-seeds">
          ${CROPS.map(c => `
            <div class="sfm-seed ${farm.selectedCrop === c.id ? 'active' : ''}" data-id="${c.id}">
              <span class="sfm-seed-n">${c.name}</span>
              <span class="sfm-seed-p">${c.cost}G · ${c.sec}s</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    doc.body.appendChild(root);

    root.querySelector('#sfm_close').onclick = () => {
      win.clearInterval(tickTimer);
      root.remove();
    };
    root.querySelector('#sfm_helper_bar').onclick = openHelperPicker;
    root.querySelector('#sfm_water_all').onclick = waterAll;
    root.querySelector('#sfm_harv_all').onclick = harvestAll;
    root.querySelectorAll('.sfm-seed').forEach(el => {
      el.onclick = () => {
        farm.selectedCrop = el.dataset.id;
        saveFarm(farm);
        renderFarmUI();
      };
    });

    renderFarmUI();
    win.clearInterval(tickTimer);
    tickTimer = win.setInterval(() => {
      if (!doc.getElementById('sum_farm_full')) { win.clearInterval(tickTimer); return; }
      renderFarmUI();
    }, 1000);
  }

  // 自动挂载到主页「App」网格
  win.setInterval(() => {
    const appGrid = doc.querySelector('.sfr-app-grid');
    if (appGrid && !doc.getElementById('sfr_open_app_farm')) {
      const item = doc.createElement('div');
      item.id = 'sfr_open_app_farm';
      item.className = 'sfr-app-item';
      item.innerHTML = `<div class="sfr-app-icon">${SVG.sprout}</div><div class="sfr-app-lbl">星露谷农场</div>`;
      item.onclick = openFarmFull;
      appGrid.insertBefore(item, appGrid.firstChild);
    }
  }, 450);
})();
