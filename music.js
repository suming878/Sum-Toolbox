// ==========================================================================
// 🎵 【Sum工具箱独立模块：music.js v2.0 一起听歌 · 纯白双人光晕 + 直接邀请好友】
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_music_v2) return;
  win.__st_sum_music_v2 = true;

  const K_MY_ID = 'st_sum_friend_myid_v1';
  const K_PLAYLIST = 'st_sum_music_playlist_v1';
  const K_STATS = 'st_sum_music_stats_v2';
  const TOPIC_PRE = 'st_sum_cloud_v6/music/';
  const INV_PRE = 'st_sum_cloud_v6/music_inv/';

  const lsGet = k => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };
  const myId = lsGet(K_MY_ID) || `sum-${Math.random().toString(36).slice(2, 6)}`;

  const loadList = () => { try { return JSON.parse(lsGet(K_PLAYLIST) || '[]'); } catch (e) { return []; } };
  const saveList = arr => lsSet(K_PLAYLIST, JSON.stringify(arr));
  const loadStats = () => { try { return JSON.parse(lsGet(K_STATS) || '{}'); } catch (e) { return {}; } };
  const saveStats = obj => lsSet(K_STATS, JSON.stringify(obj));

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
        const g1 = tx.get('profile_full');
        const g2 = tx.get('friends_full');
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

  const SVG = {
    down: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    dots: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/></svg>`,
    star: `<svg width="14" height="14" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    spark: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"/></svg>`,
    music: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    play: `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg>`,
    pause: `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1.2"/><rect x="14" y="4" width="4" height="16" rx="1.2"/></svg>`,
    prev: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg>`,
    next: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`,
    list: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
    plus: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`
  };

  let audio = doc.getElementById('st_sum_global_audio');
  if (!audio) {
    audio = doc.createElement('audio');
    audio.id = 'st_sum_global_audio';
    audio.crossOrigin = 'anonymous';
    audio.style.display = 'none';
    doc.body.appendChild(audio);
  }

  let client = null;
  let curRoom = '';
  let partner = null; // { id, name, avatar, joined }
  let curTrack = { title: '点击右下角添加歌曲', url: '' };
  let isRemote = false;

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
        clientId: `sum_mu2_${myId}_${Math.random().toString(16).slice(2, 6)}`,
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
          if (topic === `${INV_PRE}${myId}`) {
            showInvitePopup(d);
            return;
          }
          if (topic === `${TOPIC_PRE}${curRoom}`) {
            if (partner && d.from === partner.id) partner.joined = true;
            if (d.action === 'join') {
              if (partner) partner.joined = true;
              broadcastState('sync');
              updateUI();
              return;
            }
            applyRemoteState(d);
          }
        } catch (e) {}
      });
    });
  }
  initMQTT();

  function broadcastState(action = 'sync') {
    if (!client || !client.connected || !curRoom || isRemote) return;
    const payload = {
      from: myId, action,
      title: curTrack.title, url: curTrack.url,
      playing: !audio.paused, time: audio.currentTime || 0,
      ts: Date.now()
    };
    try { client.publish(`${TOPIC_PRE}${curRoom}`, JSON.stringify(payload), { qos: 0, retain: true }); } catch (e) {}
  }

  function applyRemoteState(d) {
    isRemote = true;
    try {
      if (d.url && d.url !== curTrack.url) {
        curTrack = { title: d.title || '好友分享的歌曲', url: d.url };
        audio.src = d.url;
      }
      if (typeof d.time === 'number' && Math.abs((audio.currentTime || 0) - d.time) > 1.8) {
        audio.currentTime = d.time;
      }
      if (d.playing && audio.paused && audio.src) audio.play().catch(() => {});
      else if (!d.playing && !audio.paused) audio.pause();
      updateUI();
    } finally {
      win.setTimeout(() => { isRemote = false; }, 350);
    }
  }

  function bindPartnerRoom(fr, sendInvite = false) {
    if (!fr || !fr.id) return;
    const nextRoom = [myId, fr.id].sort().join('_');
    if (curRoom && curRoom !== nextRoom && client && client.connected) {
      client.unsubscribe(`${TOPIC_PRE}${curRoom}`);
    }
    partner = { id: fr.id, name: fr.name || fr.id, avatar: fr.avatar || '', joined: !sendInvite };
    curRoom = nextRoom;
    if (client && client.connected) {
      client.subscribe(`${TOPIC_PRE}${curRoom}`);
      if (sendInvite) {
        client.publish(`${INV_PRE}${fr.id}`, JSON.stringify({
          from: myId, name: myProfile.name || '好友', room: curRoom, track: curTrack.title, ts: Date.now()
        }), { qos: 0 });
      } else {
        broadcastState('join');
      }
    }
    updateUI();
  }

  // 每秒累计一起听歌时长（播放时自动累计）
  win.setInterval(() => {
    if (!audio.paused && partner && partner.id) {
      const stats = loadStats();
      if (!stats[partner.id]) stats[partner.id] = { sec: 0, stars: 1 };
      stats[partner.id].sec += 1;
      stats[partner.id].stars = Math.max(1, Math.floor(stats[partner.id].sec / 600) + 1);
      saveStats(stats);
      updateUI();
    }
  }, 1000);

  function fmtDur(sec) {
    const h = Math.floor((sec || 0) / 3600);
    const m = Math.floor(((sec || 0) % 3600) / 60);
    return `一起听了 ${h} 小时 ${m} 分钟`;
  }
  function fmtTime(sec) {
    if (!sec || isNaN(sec)) return '00:00';
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  }

  function injectCSS() {
    if (doc.getElementById('sum_music_v2_css')) return;
    const st = doc.createElement('style');
    st.id = 'sum_music_v2_css';
    st.textContent = `
      @keyframes sumHalo { 0%,100%{box-shadow:0 0 0 6px rgba(24,24,27,.04),0 10px 28px rgba(17,24,39,.10)} 50%{box-shadow:0 0 0 14px rgba(24,24,27,.07),0 12px 34px rgba(17,24,39,.15)} }
      @keyframes sumTwinkle { 0%,100%{opacity:.25;transform:scale(.8)} 50%{opacity:.85;transform:scale(1.15)} }
      #sum_music_full {
        position: fixed; inset: 0; z-index: 999998; background: #FFFFFF;
        display: flex; flex-direction: column;
        padding: calc(env(safe-area-inset-top, 0px) + 12px) 20px calc(env(safe-area-inset-bottom, 0px) + 22px);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
        box-sizing: border-box;
      }
      .smu-top { display: flex; align-items: center; justify-content: space-between; flex: none; }
      .smu-icon-btn { width: 38px; height: 38px; border-radius: 50%; border: none; background: transparent; color: #111827; display: flex; align-items: center; justify-content: center; cursor: pointer; }
      .smu-star-pill { display: inline-flex; align-items: center; gap: 5px; background: #F7F8FA; border: 1px solid #ECEEF2; border-radius: 99px; padding: 5px 12px; font-size: 13px; font-weight: 700; color: #111827; }
      .smu-stage { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; gap: 20px; }
      .smu-avatars { display: flex; align-items: center; justify-content: center; gap: 28px; position: relative; padding: 20px 10px; }
      .smu-av-wrap { position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; }
      .smu-av {
        width: 88px; height: 88px; border-radius: 50%; background: #F4F5F7;
        border: 3px solid #FFFFFF; overflow: hidden;
        display: flex; align-items: center; justify-content: center;
        font-size: 26px; font-weight: 700; color: #6B7280;
        box-shadow: 0 8px 26px rgba(17, 24, 39, 0.10);
      }
      .smu-av.playing { animation: sumHalo 2.6s ease-in-out infinite; }
      .smu-av.dashed { border: 2px dashed #D1D5DB; background: #FAFAFB; color: #9CA3AF; cursor: pointer; box-shadow: none; }
      .smu-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .smu-av-name { font-size: 12.5px; font-weight: 600; color: #374151; max-width: 90px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .smu-spark { position: absolute; color: #D1D5DB; pointer-events: none; animation: sumTwinkle 2.8s ease-in-out infinite; }
      .smu-dur { font-size: 13px; color: #9CA3AF; letter-spacing: 0.4px; }
      .smu-invite-btn { background: #18181B; color: #FFFFFF; border: none; border-radius: 99px; padding: 8px 20px; font-size: 12.5px; font-weight: 600; cursor: pointer; }
      .smu-invite-btn.soft { background: #F4F5F7; color: #111827; }
      .smu-player { flex: none; display: flex; flex-direction: column; gap: 14px; padding-top: 10px; }
      .smu-song { text-align: center; font-size: 15px; font-weight: 700; color: #111827; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 0 12px; }
      .smu-seek-row { display: flex; align-items: center; gap: 10px; font-size: 10.5px; color: #9CA3AF; }
      .smu-seek-row input { flex: 1; accent-color: #18181B; }
      .smu-ctrls { display: flex; align-items: center; justify-content: space-between; padding: 4px 16px 0; }
      .smu-play-btn { width: 56px; height: 56px; border-radius: 50%; background: #18181B; color: #FFFFFF; border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 8px 20px rgba(24, 24, 27, 0.22); }
      .smu-sheet-ov { position: fixed; inset: 0; z-index: 999999; background: rgba(0,0,0,.35); display: flex; align-items: flex-end; justify-content: center; }
      .smu-sheet { width: 100%; max-height: 75%; background: #FFF; border-radius: 22px 22px 0 0; padding: 16px 16px calc(20px + env(safe-area-inset-bottom,0px)); display: flex; flex-direction: column; gap: 12px; box-sizing: border-box; overflow-y: auto; }
      #sum_mu_inv_banner {
        position: fixed; top: calc(env(safe-area-inset-top, 0px) + 10px); left: 50%; transform: translateX(-50%);
        width: calc(100% - 24px); max-width: 400px; z-index: 9999999;
        background: #FFFFFF; border: 1px solid #ECEEF2; border-radius: 16px; padding: 10px 12px;
        box-shadow: 0 10px 28px rgba(17,24,39,.12); display: flex; align-items: center; gap: 10px;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif; box-sizing: border-box;
      }
    `;
    doc.head.appendChild(st);
  }

  function showInvitePopup(d) {
    injectCSS();
    syncFromIDB(() => {
      doc.getElementById('sum_mu_inv_banner')?.remove();
      const fr = friendsCache.find(x => x.id === d.from) || { id: d.from, name: d.name || '好友', avatar: '' };
      const el = doc.createElement('div');
      el.id = 'sum_mu_inv_banner';
      el.innerHTML = `
        <div style="width:38px;height:38px;border-radius:50%;background:#F3F4F6;overflow:hidden;flex:none;display:flex;align-items:center;justify-content:center;font-weight:700;color:#4B5563;">${fr.avatar ? `<img src="${fr.avatar}" style="width:100%;height:100%;object-fit:cover;">` : fr.name.slice(0, 1)}</div>
        <div style="min-width:0;flex:1;">
          <div style="font-size:13px;font-weight:700;color:#111827;">${fr.name} <span style="font-size:11px;font-weight:400;color:#9CA3AF;">邀请一起听歌</span></div>
          <div style="font-size:12px;color:#4B5563;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${d.track || '快来和我一起听歌吧'}</div>
        </div>
        <button id="smu_inv_acc" style="background:#18181B;color:#FFF;border:none;border-radius:99px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;flex:none;">接受</button>
        <button id="smu_inv_ign" style="background:#F3F4F6;color:#6B7280;border:none;border-radius:99px;padding:6px 10px;font-size:12px;cursor:pointer;flex:none;">✕</button>
      `;
      doc.body.appendChild(el);
      el.querySelector('#smu_inv_ign').onclick = () => el.remove();
      el.querySelector('#smu_inv_acc').onclick = () => {
        el.remove();
        bindPartnerRoom(fr, false);
        openMusicFull();
      };
      win.setTimeout(() => el.remove(), 12000);
    });
  }

  function openFriendPicker() {
    syncFromIDB(() => {
      doc.getElementById('sum_mu_picker_ov')?.remove();
      const ov = doc.createElement('div');
      ov.id = 'sum_mu_picker_ov';
      ov.className = 'smu-sheet-ov';
      ov.innerHTML = `
        <div class="smu-sheet">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:15px;font-weight:700;color:#111827;">邀请好友一起听</span>
            <button id="smu_pk_close" style="background:#F3F4F6;color:#4B5563;border:none;border-radius:99px;padding:5px 12px;font-size:12px;cursor:pointer;">关闭</button>
          </div>
          <div id="smu_pk_list" style="display:flex;flex-direction:column;gap:8px;"></div>
        </div>
      `;
      doc.body.appendChild(ov);
      ov.onclick = e => { if (e.target === ov) ov.remove(); };
      ov.querySelector('#smu_pk_close').onclick = () => ov.remove();
      const box = ov.querySelector('#smu_pk_list');
      if (!friendsCache.length) {
        box.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12.5px;padding:20px 0;">还没有好友，先去好友页添加吧</div>';
        return;
      }
      friendsCache.forEach(fr => {
        const row = doc.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:#F7F8FA;border-radius:14px;';
        row.innerHTML = `
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            <div style="width:38px;height:38px;border-radius:50%;background:#E5E7EB;overflow:hidden;flex:none;display:flex;align-items:center;justify-content:center;font-weight:700;color:#4B5563;">${fr.avatar ? `<img src="${fr.avatar}" style="width:100%;height:100%;object-fit:cover;">` : (fr.name || '友').slice(0, 1)}</div>
            <span style="font-size:13.5px;font-weight:600;color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${fr.name}</span>
          </div>
          <button style="background:#18181B;color:#FFF;border:none;border-radius:99px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;">邀请</button>
        `;
        row.querySelector('button').onclick = () => {
          bindPartnerRoom(fr, true);
          ov.remove();
          if (win.toastr) win.toastr.info(`已向「${fr.name}」发送听歌邀请`, 'Sum好友联机');
        };
        box.appendChild(row);
      });
    });
  }

  function openPlaylistSheet() {
    doc.getElementById('sum_mu_pl_ov')?.remove();
    const ov = doc.createElement('div');
    ov.id = 'sum_mu_pl_ov';
    ov.className = 'smu-sheet-ov';
    ov.innerHTML = `
      <div class="smu-sheet">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:15px;font-weight:700;color:#111827;">一起听歌单</span>
          <div style="display:flex;gap:8px;">
            <button id="smu_add_t" style="background:#18181B;color:#FFF;border:none;border-radius:99px;padding:5px 12px;font-size:12px;font-weight:600;cursor:pointer;">+ 添加歌曲</button>
            <button id="smu_pl_c" style="background:#F3F4F6;color:#4B5563;border:none;border-radius:99px;padding:5px 12px;font-size:12px;cursor:pointer;">完成</button>
          </div>
        </div>
        <div id="smu_add_box" style="display:none;flex-direction:column;gap:7px;background:#F7F8FA;padding:10px;border-radius:14px;">
          <input id="smu_in_name" placeholder="歌名" style="background:#FFF;border:1px solid #E5E7EB;border-radius:10px;padding:8px 10px;font-size:12.5px;outline:none;">
          <input id="smu_in_url" placeholder="音频直链 (https://...mp3)" style="background:#FFF;border:1px solid #E5E7EB;border-radius:10px;padding:8px 10px;font-size:12.5px;outline:none;">
          <button id="smu_in_save" style="background:#18181B;color:#FFF;border:none;border-radius:10px;padding:8px 0;font-size:12.5px;font-weight:600;cursor:pointer;">保存并播放</button>
        </div>
        <div id="smu_pl_list" style="display:flex;flex-direction:column;gap:6px;"></div>
      </div>
    `;
    doc.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#smu_pl_c').onclick = () => ov.remove();
    const addBox = ov.querySelector('#smu_add_box');
    ov.querySelector('#smu_add_t').onclick = () => { addBox.style.display = addBox.style.display === 'none' ? 'flex' : 'none'; };

    const renderList = () => {
      const box = ov.querySelector('#smu_pl_list');
      const list = loadList();
      box.innerHTML = '';
      if (!list.length) {
        box.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12px;padding:20px 0;">暂无歌曲，点右上角「+ 添加歌曲」</div>';
        return;
      }
      list.forEach((it, idx) => {
        const active = curTrack.url === it.url;
        const row = doc.createElement('div');
        row.style.cssText = `display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:12px;background:${active ? '#18181B' : '#F7F8FA'};color:${active ? '#FFF' : '#111827'};cursor:pointer;`;
        row.innerHTML = `<span style="font-size:13px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">${it.title}</span><span class="mu-del" style="font-size:11px;opacity:.6;padding:2px 6px;">✕</span>`;
        row.onclick = e => {
          if (e.target.classList.contains('mu-del')) {
            const next = loadList(); next.splice(idx, 1); saveList(next); renderList(); return;
          }
          playTrack(it); renderList();
        };
        box.appendChild(row);
      });
    };
    renderList();

    ov.querySelector('#smu_in_save').onclick = () => {
      const title = (ov.querySelector('#smu_in_name').value || '').trim() || '未命名歌曲';
      const url = (ov.querySelector('#smu_in_url').value || '').trim();
      if (!/^https?:\/\//i.test(url)) return win.alert('请输入 http/https 音频直链');
      const list = loadList(); list.unshift({ title, url }); saveList(list);
      ov.querySelector('#smu_in_name').value = ''; ov.querySelector('#smu_in_url').value = '';
      addBox.style.display = 'none';
      playTrack({ title, url }); renderList();
    };
  }

  function playTrack(track) {
    if (!track || !track.url) return;
    curTrack = track;
    audio.src = track.url;
    audio.play().then(() => broadcastState('play')).catch(() => win.alert('无法播放该链接，请换一个可直接播放的音频直链'));
    updateUI();
  }

  function updateUI() {
    const root = doc.getElementById('sum_music_full');
    if (!root) return;
    const stats = loadStats();
    const st = (partner && stats[partner.id]) ? stats[partner.id] : { sec: 0, stars: 1 };

    const starEl = root.querySelector('#smu_star_cnt');
    const durEl = root.querySelector('#smu_dur_txt');
    const pAv = root.querySelector('#smu_p_av');
    const pName = root.querySelector('#smu_p_name');
    const myAv = root.querySelector('#smu_my_av');
    const invBtn = root.querySelector('#smu_inv_action');
    const songEl = root.querySelector('#smu_song_title');
    const playBtn = root.querySelector('#smu_play_btn');
    const seek = root.querySelector('#smu_seek');
    const curEl = root.querySelector('#smu_cur_t');
    const totEl = root.querySelector('#smu_tot_t');

    if (starEl) starEl.textContent = String(st.stars);
    if (durEl) durEl.textContent = fmtDur(st.sec);
    if (myAv) myAv.classList.toggle('playing', !audio.paused);

    if (partner) {
      pAv.className = `smu-av ${!audio.paused ? 'playing' : ''}`;
      pAv.innerHTML = partner.avatar ? `<img src="${partner.avatar}">` : `<span>${partner.name.slice(0, 1)}</span>`;
      pName.textContent = partner.name;
      invBtn.textContent = partner.joined ? '切换好友' : '再次发送邀请';
      invBtn.className = 'smu-invite-btn soft';
    } else {
      pAv.className = 'smu-av dashed';
      pAv.innerHTML = SVG.plus;
      pName.textContent = '邀请好友';
      invBtn.textContent = '邀请好友一起听';
      invBtn.className = 'smu-invite-btn';
    }

    if (songEl) songEl.textContent = curTrack.title;
    if (playBtn) playBtn.innerHTML = audio.paused ? SVG.play : SVG.pause;
    if (curEl) curEl.textContent = fmtTime(audio.currentTime);
    if (totEl) totEl.textContent = fmtTime(audio.duration);
    if (seek && audio.duration) seek.value = Math.round((audio.currentTime / audio.duration) * 100);
  }

  audio.addEventListener('timeupdate', updateUI);
  audio.addEventListener('play', updateUI);
  audio.addEventListener('pause', updateUI);

  function openMusicFull(targetFriend = null) {
    injectCSS();
    syncFromIDB(() => {
      if (targetFriend && (!partner || partner.id !== targetFriend.id)) {
        bindPartnerRoom(targetFriend, false);
      }
      doc.getElementById('sum_music_full')?.remove();
      const root = doc.createElement('div');
      root.id = 'sum_music_full';
      root.innerHTML = `
        <div class="smu-top">
          <button id="smu_close_btn" class="smu-icon-btn" title="收起后台播放">${SVG.down}</button>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="smu-star-pill">${SVG.star}<span id="smu_star_cnt">1</span></span>
            <button id="smu_more_btn" class="smu-icon-btn">${SVG.dots}</button>
          </div>
        </div>

        <div class="smu-stage">
          <div class="smu-avatars">
            <span class="smu-spark" style="top:4px;left:18px;">${SVG.spark}</span>
            <span class="smu-spark" style="bottom:32px;right:12px;animation-delay:1.1s;">${SVG.spark}</span>
            <div class="smu-av-wrap">
              <div id="smu_my_av" class="smu-av">${myProfile.avatar ? `<img src="${myProfile.avatar}">` : `<span>${(myProfile.name || '我').slice(0, 1)}</span>`}</div>
              <span class="smu-av-name">${myProfile.name || '我'}</span>
            </div>
            <div class="smu-av-wrap">
              <div id="smu_p_av" class="smu-av dashed">${SVG.plus}</div>
              <span id="smu_p_name" class="smu-av-name">邀请好友</span>
            </div>
          </div>
          <div id="smu_dur_txt" class="smu-dur">一起听了 0 小时 0 分钟</div>
          <button id="smu_inv_action" class="smu-invite-btn">邀请好友一起听</button>
        </div>

        <div class="smu-player">
          <div id="smu_song_title" class="smu-song">${curTrack.title}</div>
          <div class="smu-seek-row">
            <span id="smu_cur_t">00:00</span>
            <input id="smu_seek" type="range" min="0" max="100" value="0">
            <span id="smu_tot_t">00:00</span>
          </div>
          <div class="smu-ctrls">
            <button id="smu_inv_mini" class="smu-icon-btn" title="邀请好友">${SVG.music}</button>
            <button id="smu_prev_btn" class="smu-icon-btn">${SVG.prev}</button>
            <button id="smu_play_btn" class="smu-play-btn">${SVG.play}</button>
            <button id="smu_next_btn" class="smu-icon-btn">${SVG.next}</button>
            <button id="smu_list_btn" class="smu-icon-btn" title="歌单">${SVG.list}</button>
          </div>
        </div>
      `;
      doc.body.appendChild(root);

      root.querySelector('#smu_close_btn').onclick = () => root.remove();
      root.querySelector('#smu_more_btn').onclick = openPlaylistSheet;
      root.querySelector('#smu_list_btn').onclick = openPlaylistSheet;
      root.querySelector('#smu_p_av').onclick = openFriendPicker;
      root.querySelector('#smu_inv_mini').onclick = openFriendPicker;
      root.querySelector('#smu_inv_action').onclick = () => {
        if (partner && !partner.joined) {
          bindPartnerRoom(partner, true);
          if (win.toastr) win.toastr.info(`已再次向「${partner.name}」发送邀请`, 'Sum好友联机');
        } else {
          openFriendPicker();
        }
      };
      root.querySelector('#smu_play_btn').onclick = () => {
        if (!audio.src) { openPlaylistSheet(); return; }
        if (audio.paused) audio.play().then(() => broadcastState('play')).catch(() => {});
        else { audio.pause(); broadcastState('pause'); }
      };
      root.querySelector('#smu_seek').onchange = e => {
        if (!audio.duration) return;
        audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
        broadcastState('seek');
      };
      const step = d => {
        const list = loadList(); if (!list.length) return;
        const i = list.findIndex(x => x.url === curTrack.url);
        playTrack(list[(i + d + list.length) % list.length]);
      };
      root.querySelector('#smu_prev_btn').onclick = () => step(-1);
      root.querySelector('#smu_next_btn').onclick = () => step(1);
      updateUI();
    });
  }

  // 挂载到私聊「+」号抽屉 和 主页「App」网格
  win.setInterval(() => {
    const tools = doc.querySelector('.sfr-chat-tools');
    if (tools && !doc.getElementById('sum_fr_music_btn')) {
      const btn = doc.createElement('button');
      btn.id = 'sum_fr_music_btn';
      btn.className = 'sfr-mini-pill';
      btn.innerHTML = `${SVG.music}<span>一起听歌</span>`;
      btn.onclick = () => {
        const fid = doc.querySelector('.sfr-chat-shell')?.dataset.fid;
        const fr = friendsCache.find(x => x.id === fid) || (fid ? { id: fid, name: doc.getElementById('sum_chat_fname')?.textContent || '好友', avatar: '' } : null);
        openMusicFull(fr);
      };
      tools.appendChild(btn);
    }

    const appGrid = doc.querySelector('.sfr-app-grid');
    if (appGrid && !doc.getElementById('sfr_open_app_music')) {
      const item = doc.createElement('div');
      item.id = 'sfr_open_app_music';
      item.className = 'sfr-app-item';
      item.innerHTML = `<div class="sfr-app-icon">${SVG.music}</div><div class="sfr-app-lbl">一起听歌</div>`;
      item.onclick = () => openMusicFull();
      appGrid.insertBefore(item, appGrid.firstChild);
    }
  }, 400);
})();
