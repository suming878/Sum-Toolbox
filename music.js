// ==========================================================================
// 🎵 【Sum工具箱独立模块：music.js v1.0 一起听歌（云端同步 + 歌单管理）】
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_music_v1) return;
  win.__st_sum_music_v1 = true;

  const K_MY_ID = 'st_sum_friend_myid_v1';
  const K_PLAYLIST = 'st_sum_music_playlist_v1';
  const TOPIC_PRE = 'st_sum_cloud_v6/music/';
  const myId = (() => { try { return win.localStorage.getItem(K_MY_ID) || `sum-${Math.random().toString(36).slice(2, 6)}`; } catch (e) { return 'sum-guest'; } })();

  const lsGet = k => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };
  const loadList = () => { try { return JSON.parse(lsGet(K_PLAYLIST) || '[]'); } catch (e) { return []; } };
  const saveList = arr => lsSet(K_PLAYLIST, JSON.stringify(arr));

  const SVG = {
    music: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    play: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    pause: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
    prev: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg>`,
    next: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`,
    close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`
  };

  // 全局隐藏 Audio，保证切回聊天时继续播放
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
  let curTrack = { title: '暂未播放歌曲', url: '' };
  let isRemote = false;

  function loadMQTT(cb) {
    if (win.mqtt) return cb();
    const sc = doc.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/mqtt@5.3.4/dist/mqtt.min.js';
    sc.onload = () => cb();
    doc.head.appendChild(sc);
  }

  function ensureClient(cb) {
    if (client && client.connected) return cb();
    loadMQTT(() => {
      if (!client) {
        client = win.mqtt.connect('wss://broker.emqx.io:8084/mqtt', {
          clientId: `sum_mu_${myId}_${Math.random().toString(16).slice(2, 6)}`,
          clean: true, keepalive: 30, reconnectPeriod: 3000
        });
        client.on('connect', () => {
          if (curRoom) client.subscribe(`${TOPIC_PRE}${curRoom}`);
          cb && cb();
        });
        client.on('message', (topic, raw) => {
          try {
            const d = JSON.parse(raw.toString());
            if (!d || d.from === myId) return;
            applyRemoteState(d);
          } catch (e) {}
        });
      }
    });
  }

  function broadcastState(action = 'sync') {
    if (!client || !client.connected || !curRoom || isRemote) return;
    const payload = {
      from: myId,
      action,
      title: curTrack.title,
      url: curTrack.url,
      playing: !audio.paused,
      time: audio.currentTime || 0,
      ts: Date.now()
    };
    try { client.publish(`${TOPIC_PRE}${curRoom}`, JSON.stringify(payload), { qos: 0, retain: true }); } catch (e) {}
  }

  function applyRemoteState(d) {
    isRemote = true;
    try {
      if (d.url && d.url !== curTrack.url) {
        curTrack = { title: d.title || '好友分享的音乐', url: d.url };
        audio.src = d.url;
      }
      if (typeof d.time === 'number' && Math.abs((audio.currentTime || 0) - d.time) > 1.8) {
        audio.currentTime = d.time;
      }
      if (d.playing && audio.paused && audio.src) {
        audio.play().catch(() => {});
      } else if (!d.playing && !audio.paused) {
        audio.pause();
      }
      updatePlayerUI();
    } finally {
      win.setTimeout(() => { isRemote = false; }, 350);
    }
  }

  function joinRoom(roomCode) {
    const clean = String(roomCode || '').trim();
    if (!clean) return;
    if (curRoom && client && client.connected) client.unsubscribe(`${TOPIC_PRE}${curRoom}`);
    curRoom = clean;
    ensureClient(() => {
      if (client && client.connected) client.subscribe(`${TOPIC_PRE}${curRoom}`);
      updatePlayerUI();
    });
  }

  function fmtTime(sec) {
    if (!sec || isNaN(sec)) return '00:00';
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function playTrack(track) {
    if (!track || !track.url) return;
    curTrack = track;
    audio.src = track.url;
    audio.play().then(() => broadcastState('play')).catch(() => {
      win.alert('播放失败：请确认链接是可直接播放的音频直链（.mp3 / .m4a 等）');
    });
    updatePlayerUI();
  }

  function updatePlayerUI() {
    const ov = doc.getElementById('sum_music_sheet_ov');
    if (!ov) return;
    const titleEl = ov.querySelector('#sum_mu_title');
    const roomEl = ov.querySelector('#sum_mu_room_lbl');
    const playBtn = ov.querySelector('#sum_mu_play');
    const bar = ov.querySelector('#sum_mu_seek');
    const curEl = ov.querySelector('#sum_mu_cur');
    const durEl = ov.querySelector('#sum_mu_dur');
    const disc = ov.querySelector('#sum_mu_disc');

    if (titleEl) titleEl.textContent = curTrack.title || '暂未播放歌曲';
    if (roomEl) roomEl.textContent = curRoom ? `已连接房间：${curRoom}` : '未连接同步房间';
    if (playBtn) playBtn.innerHTML = audio.paused ? SVG.play : SVG.pause;
    if (disc) disc.style.animationPlayState = audio.paused ? 'paused' : 'running';
    if (curEl) curEl.textContent = fmtTime(audio.currentTime);
    if (durEl) durEl.textContent = fmtTime(audio.duration);
    if (bar && audio.duration) bar.value = Math.round((audio.currentTime / audio.duration) * 100);
  }

  audio.addEventListener('timeupdate', updatePlayerUI);
  audio.addEventListener('play', updatePlayerUI);
  audio.addEventListener('pause', updatePlayerUI);

  function injectCSS() {
    if (doc.getElementById('sum_music_css_v1')) return;
    const st = doc.createElement('style');
    st.id = 'sum_music_css_v1';
    st.textContent = `
      @keyframes sumSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      #sum_mu_disc { animation: sumSpin 9s linear infinite; animation-play-state: paused; }
    `;
    doc.head.appendChild(st);
  }

  function openMusicSheet(defaultRoom = '', roomTitle = '') {
    injectCSS();
    const modal = doc.getElementById('st_sum_modal') || doc.body;
    doc.getElementById('sum_music_sheet_ov')?.remove();
    if (defaultRoom) joinRoom(defaultRoom);

    const ov = doc.createElement('div');
    ov.id = 'sum_music_sheet_ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,.38);display:flex;align-items:flex-end;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;';
    ov.innerHTML = `
      <div style="width:100%;max-height:84%;background:#FFF;border-radius:22px 22px 0 0;padding:16px 16px calc(20px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:14px;box-sizing:border-box;overflow-y:auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:15.5px;font-weight:700;color:#111827;">${roomTitle || '一起听歌'}</div>
            <div id="sum_mu_room_lbl" style="font-size:11px;color:#10B981;margin-top:2px;">连接中...</div>
          </div>
          <button id="sum_mu_close" style="width:30px;height:30px;border-radius:50%;background:#F3F4F6;color:#374151;border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;">${SVG.close}</button>
        </div>

        <div style="background:#F7F8FA;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div id="sum_mu_disc" style="width:46px;height:46px;border-radius:50%;background:#18181B;color:#FFF;display:flex;align-items:center;justify-content:center;flex:none;">${SVG.music}</div>
            <div style="min-width:0;flex:1;">
              <div id="sum_mu_title" style="font-size:14px;font-weight:700;color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${curTrack.title}</div>
              <div style="display:flex;justify-content:space-between;font-size:10.5px;color:#9CA3AF;margin-top:4px;"><span id="sum_mu_cur">00:00</span><span id="sum_mu_dur">00:00</span></div>
            </div>
          </div>
          <input id="sum_mu_seek" type="range" min="0" max="100" value="0" style="width:100%;accent-color:#18181B;">
          <div style="display:flex;align-items:center;justify-content:center;gap:22px;">
            <button id="sum_mu_prev" style="background:transparent;border:none;color:#374151;cursor:pointer;">${SVG.prev}</button>
            <button id="sum_mu_play" style="width:42px;height:42px;border-radius:50%;background:#18181B;color:#FFF;border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;">${SVG.play}</button>
            <button id="sum_mu_next" style="background:transparent;border:none;color:#374151;cursor:pointer;">${SVG.next}</button>
          </div>
        </div>

        <div style="display:flex;gap:6px;">
          <input id="sum_mu_room_inp" value="${curRoom}" placeholder="房间号 (双方填一样即可同步)" style="flex:1;background:#F4F5F7;border:none;border-radius:10px;padding:8px 11px;font-size:12px;color:#111827;outline:none;">
          <button id="sum_mu_join_btn" style="background:#18181B;color:#FFF;border:none;border-radius:10px;padding:0 14px;font-size:12px;font-weight:600;cursor:pointer;">切换房间</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:12.5px;font-weight:700;color:#111827;">歌单 (支持 MP3 / 音频直链)</span>
            <button id="sum_mu_add_toggle" style="background:#F3F4F6;color:#111827;border:none;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:600;cursor:pointer;">+ 添加歌曲</button>
          </div>
          <div id="sum_mu_add_box" style="display:none;flex-direction:column;gap:6px;background:#F7F8FA;padding:10px;border-radius:12px;">
            <input id="sum_mu_inp_name" placeholder="歌名" style="background:#FFF;border:1px solid #E5E7EB;border-radius:8px;padding:7px 10px;font-size:12px;outline:none;">
            <input id="sum_mu_inp_url" placeholder="音频直链 (https://...mp3)" style="background:#FFF;border:1px solid #E5E7EB;border-radius:8px;padding:7px 10px;font-size:12px;outline:none;">
            <button id="sum_mu_save_btn" style="background:#18181B;color:#FFF;border:none;border-radius:8px;padding:7px 0;font-size:12px;font-weight:600;cursor:pointer;">添加到歌单并播放</button>
          </div>
          <div id="sum_mu_list" style="display:flex;flex-direction:column;gap:6px;max-height:170px;overflow-y:auto;"></div>
        </div>
      </div>
    `;
    modal.appendChild(ov);

    const renderList = () => {
      const box = ov.querySelector('#sum_mu_list');
      const list = loadList();
      box.innerHTML = '';
      if (!list.length) {
        box.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12px;padding:16px 0;">暂无歌曲，点右上角「+ 添加歌曲」粘贴音频链接</div>';
        return;
      }
      list.forEach((it, idx) => {
        const row = doc.createElement('div');
        const active = curTrack.url === it.url;
        row.style.cssText = `display:flex;align-items:center;justify-content:space-between;padding:9px 11px;border-radius:10px;background:${active ? '#18181B' : '#F7F8FA'};color:${active ? '#FFF' : '#111827'};cursor:pointer;`;
        row.innerHTML = `<span style="font-size:12.5px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">${it.title}</span><span class="mu-del" style="font-size:11px;opacity:.6;padding:2px 6px;">✕</span>`;
        row.onclick = (e) => {
          if (e.target.classList.contains('mu-del')) {
            const next = loadList(); next.splice(idx, 1); saveList(next); renderList(); return;
          }
          playTrack(it); renderList();
        };
        box.appendChild(row);
      });
    };
    renderList();
    updatePlayerUI();

    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#sum_mu_close').onclick = () => ov.remove();
    ov.querySelector('#sum_mu_join_btn').onclick = () => joinRoom(ov.querySelector('#sum_mu_room_inp').value);
    ov.querySelector('#sum_mu_play').onclick = () => {
      if (!audio.src) return win.alert('请先选择或添加一首歌曲');
      if (audio.paused) audio.play().then(() => broadcastState('play')).catch(() => {});
      else { audio.pause(); broadcastState('pause'); }
    };
    ov.querySelector('#sum_mu_seek').onchange = e => {
      if (!audio.duration) return;
      audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
      broadcastState('seek');
    };
    const stepTrack = (delta) => {
      const list = loadList(); if (!list.length) return;
      const curIdx = list.findIndex(x => x.url === curTrack.url);
      const nextIdx = (curIdx + delta + list.length) % list.length;
      playTrack(list[nextIdx]); renderList();
    };
    ov.querySelector('#sum_mu_prev').onclick = () => stepTrack(-1);
    ov.querySelector('#sum_mu_next').onclick = () => stepTrack(1);

    const addBox = ov.querySelector('#sum_mu_add_box');
    ov.querySelector('#sum_mu_add_toggle').onclick = () => { addBox.style.display = addBox.style.display === 'none' ? 'flex' : 'none'; };
    ov.querySelector('#sum_mu_save_btn').onclick = () => {
      const title = (ov.querySelector('#sum_mu_inp_name').value || '').trim() || '未命名歌曲';
      const url = (ov.querySelector('#sum_mu_inp_url').value || '').trim();
      if (!/^https?:\/\//i.test(url)) return win.alert('请输入 http:// 或 https:// 开头的音频链接');
      const list = loadList();
      list.unshift({ title, url });
      saveList(list);
      ov.querySelector('#sum_mu_inp_name').value = '';
      ov.querySelector('#sum_mu_inp_url').value = '';
      addBox.style.display = 'none';
      playTrack({ title, url });
      renderList();
    };
  }

  // 自动挂载到：① 私聊「+」号抽屉；② 主页「App」网格
  win.setInterval(() => {
    const tools = doc.querySelector('.sfr-chat-tools');
    if (tools && !doc.getElementById('sum_fr_music_btn')) {
      const btn = doc.createElement('button');
      btn.id = 'sum_fr_music_btn';
      btn.className = 'sfr-mini-pill';
      btn.innerHTML = `${SVG.music}<span>一起听歌</span>`;
      btn.onclick = () => {
        const fid = doc.querySelector('.sfr-chat-shell')?.dataset.fid || 'public';
        const fname = doc.getElementById('sum_chat_fname')?.textContent || '好友';
        const pairRoom = [myId, fid].sort().join('_');
        openMusicSheet(pairRoom, `和 ${fname} 一起听歌`);
      };
      tools.appendChild(btn);
    }

    const appGrid = doc.querySelector('.sfr-app-grid');
    if (appGrid && !doc.getElementById('sfr_open_app_music')) {
      const item = doc.createElement('div');
      item.id = 'sfr_open_app_music';
      item.className = 'sfr-app-item';
      item.innerHTML = `<div class="sfr-app-icon">${SVG.music}</div><div class="sfr-app-lbl">一起听歌</div>`;
      item.onclick = () => openMusicSheet(curRoom || '8866', '一起听歌房间');
      appGrid.insertBefore(item, appGrid.firstChild);
    }
  }, 400);
})();
