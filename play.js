// ==========================================================================
// 👥💬 【Sum工具箱独立模块：play.js v3.1（3列Char大图列表 + 房间号配对 + 5色主题 + 真实好友联机）】
// 📌 用法：直接覆盖仓库里的 play.js，提交后在酒馆更新扩展并刷新即可
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_friends_v31) return;
  win.__st_sum_friends_v31 = true;

  const K_MY_ID = 'st_sum_friend_myid_v1';
  const K_PROFILE = 'st_sum_friend_profile_v3';
  const K_FRIENDS = 'st_sum_friends_list_v1';
  const K_THEME = 'st_sum_fr_theme_v31';

  const toast = (msg, type = 'success') => {
    if (win.toastr && win.toastr[type]) win.toastr[type](msg, 'Sum好友联机');
    else win.alert(msg);
  };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;
  const lsGet = (k) => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };

  // ========== 1. 身份、主题与多语言配置 ==========
  let myId = lsGet(K_MY_ID);
  if (!myId) {
    myId = `sum-${Math.random().toString(36).slice(2, 8)}`;
    lsSet(K_MY_ID, myId);
  }

  let profile = {
    name: lsGet('st_sum_friend_myname_v1') || '宿命',
    bio: '只需一人。',
    avatar: '',
    banner: '',
    likes: 0
  };
  try { Object.assign(profile, JSON.parse(lsGet(K_PROFILE) || '{}')); } catch (e) {}

  let frTheme = { preset: 'snow', accent: '#18181B', lang: 'zh' };
  try { Object.assign(frTheme, JSON.parse(lsGet(K_THEME) || '{}')); } catch (e) {}

  const THEME_PRESETS = [
    { id: 'snow', bg: '#F4F5F7', card: '#FFFFFF', dot: '#E5E7EB', zh: '雪白', ja: 'スノーホワイト', en: 'Snow' },
    { id: 'oat', bg: '#F5F2EB', card: '#FCFBF8', dot: '#E5DEC9', zh: '燕麦', ja: 'オートミール', en: 'Oatmeal' },
    { id: 'silver', bg: '#ECEEF2', card: '#F8F9FB', dot: '#CBD5E1', zh: '冷银', ja: 'クールシルバー', en: 'Silver' },
    { id: 'pink', bg: '#F8F1F3', card: '#FFFBFD', dot: '#F0D9E0', zh: '雾粉', ja: 'ミスティピンク', en: 'Pink' },
    { id: 'sage', bg: '#EFF4F1', card: '#F9FCFA', dot: '#CFE0D5', zh: '鼠尾草', ja: 'セージグリーン', en: 'Sage' }
  ];

  const I18N = {
    zh: {
      tChars: '角色', tQuotes: '剧情墙', tRoom: '房间', tTheme: '主题',
      copyId: '复制好友码', editProf: '编辑资料', addFriend: '添加好友',
      friendsTitle: '好友 · FRIENDS', chatting: '在聊中',
      roomTitle: '在线配对房间', joinRoom: '进入房间', leaveRoom: '退出房间',
      customColor: '自定义主题与气泡色', reset: '重置', langTitle: '语言设置 · LANGUAGE'
    },
    ja: {
      tChars: 'いいね', tQuotes: 'プレイリスト', tRoom: 'ルーム', tTheme: 'テーマ',
      copyId: 'IDコピー', editProf: 'プロフィール編集', addFriend: '友達追加',
      friendsTitle: '好友 · FRIENDS', chatting: '再生中',
      roomTitle: 'オンラインペアリングルーム', joinRoom: 'ルームに入る', leaveRoom: '退室する',
      customColor: 'カスタムテーマ＆吹き出し色', reset: 'リセット', langTitle: '言語設定 · LANGUAGE'
    },
    en: {
      tChars: 'Chars', tQuotes: 'Quotes', tRoom: 'Room', tTheme: 'Theme',
      copyId: 'Copy ID', editProf: 'Edit Profile', addFriend: 'Add',
      friendsTitle: 'FRIENDS', chatting: 'Active',
      roomTitle: 'Online Pairing Room', joinRoom: 'Join Room', leaveRoom: 'Leave',
      customColor: 'Custom Theme & Bubble Color', reset: 'Reset', langTitle: 'LANGUAGE'
    }
  };
  const T = (key) => (I18N[frTheme.lang] || I18N.zh)[key] || key;

  let friends = [];
  try { friends = JSON.parse(lsGet(K_FRIENDS) || '[]'); } catch (e) { friends = []; }

  function saveProfile() { lsSet(K_PROFILE, JSON.stringify(profile)); lsSet('st_sum_friend_myname_v1', profile.name); }
  function saveTheme() { lsSet(K_THEME, JSON.stringify(frTheme)); applyFrThemeVars(); }
  function saveFriends() {
    lsSet(K_FRIENDS, JSON.stringify(friends.map(f => ({
      id: f.id, name: f.name, avatar: f.avatar || '', bio: f.bio || '', unread: f.unread || 0, msgs: (f.msgs || []).slice(-50)
    }))));
  }

  function compressImage(file, maxW, maxH, quality, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const cv = doc.createElement('canvas');
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        cv.width = Math.round(img.width * scale);
        cv.height = Math.round(img.height * scale);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  // ========== 2. PeerJS 真实联机 + 房间配对引擎 ==========
  let peer = null, roomHostPeer = null;
  let peerStatus = '连接中...';
  let isPeerOnline = false;
  let currentRoomCode = '';
  let roomStatusText = '未加入房间';
  const conns = new Map();
  const onlineMeta = new Map();

  let activeChatFriendId = null;
  let subTab = 'chars'; // chars | quotes | room | theme
  let showAddBox = false;
  let showEditBox = false;
  let latestWhisper = null;

  function getCurCharName() { const c = getCtx(); return (c && c.name2) ? c.name2 : '大厅空闲中'; }

  function loadPeerJS(cb) {
    if (win.Peer) return cb();
    if (doc.getElementById('st_sum_peerjs_cdn')) {
      const w = win.setInterval(() => { if (win.Peer) { win.clearInterval(w); cb(); } }, 300);
      return;
    }
    const sc = doc.createElement('script');
    sc.id = 'st_sum_peerjs_cdn';
    sc.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
    sc.onload = () => cb();
    sc.onerror = () => { peerStatus = '组件加载失败'; refreshFriendsUI(); };
    doc.head.appendChild(sc);
  }

  function sendHello(conn) {
    if (!conn || !conn.open) return;
    try { conn.send({ type: 'hello', name: profile.name, bio: profile.bio, avatar: profile.avatar || '', charName: getCurCharName() }); } catch (e) {}
  }

  function setupConn(conn) {
    if (!conn || !conn.peer) return;
    const fid = conn.peer;
    conn.on('open', () => {
      conns.set(fid, conn);
      onlineMeta.set(fid, { online: true, charName: '' });
      sendHello(conn);
      if (currentRoomCode) roomStatusText = `已连接房间【${currentRoomCode}】`;
      refreshFriendsUI();
    });
    conn.on('data', (data) => {
      if (!data || typeof data !== 'object') return;
      let fr = friends.find(x => x.id === fid);
      if (!fr) {
        fr = { id: fid, name: data.name || fid, avatar: data.avatar || '', bio: data.bio || '', unread: 0, msgs: [] };
        friends.unshift(fr);
      }
      if (data.type === 'hello') {
        if (data.name) fr.name = data.name;
        if (data.avatar !== undefined) fr.avatar = data.avatar;
        if (data.bio !== undefined) fr.bio = data.bio;
        onlineMeta.set(fid, { online: true, charName: data.charName || '' });
        saveFriends(); refreshFriendsUI(); return;
      }
      if (data.type === 'poke') { toast(`👉 ${data.name || fr.name} 戳了戳你！`, 'info'); return; }
      if (data.type === 'like') {
        profile.likes = (profile.likes || 0) + 1; saveProfile();
        toast(`♡ ${data.name || fr.name} 赞了你的主页！`, 'info'); refreshFriendsUI(); return;
      }
      if (data.type === 'chat' || data.type === 'quote') {
        const time = data.time || new Date().toTimeString().slice(0, 5);
        const msgObj = { from: 'them', type: data.type, text: data.text || '', charName: data.charName || '', time };
        if (!Array.isArray(fr.msgs)) fr.msgs = [];
        fr.msgs.push(msgObj);
        latestWhisper = { fid, name: fr.name, avatar: fr.avatar || '', text: data.type === 'quote' ? `[分享剧情] ${msgObj.text.slice(0, 22)}` : msgObj.text, time: '刚刚' };
        if (activeChatFriendId !== fid || !doc.getElementById('st_sum_modal')) {
          fr.unread = (fr.unread || 0) + 1;
          toast(`💬 ${fr.name}：${latestWhisper.text.slice(0, 26)}`, 'info');
        }
        saveFriends(); refreshFriendsUI();
      }
    });
    conn.on('close', () => { conns.delete(fid); onlineMeta.set(fid, { online: false, charName: '' }); refreshFriendsUI(); });
    conn.on('error', () => { conns.delete(fid); onlineMeta.set(fid, { online: false, charName: '' }); refreshFriendsUI(); });
  }

  function connectToFriend(fid) {
    if (!peer || !isPeerOnline || !fid || fid === myId) return;
    if (conns.has(fid) && conns.get(fid).open) return;
    try { setupConn(peer.connect(fid, { reliable: true })); } catch (e) {}
  }

  // 房间号配对逻辑：尝试当房主，如果房间已存在则直接连入房主
  function joinPairingRoom(code) {
    const clean = (code || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (!clean) return toast('请输入房间号（如 8866）', 'warning');
    leavePairingRoom(true);
    currentRoomCode = clean;
    const roomId = `sum-pair-room-${clean}`;
    roomStatusText = `正在连接房间【${clean}】...`;
    refreshFriendsUI();

    loadPeerJS(() => {
      try {
        const host = new win.Peer(roomId);
        roomHostPeer = host;
        host.on('open', () => {
          roomStatusText = `已创建房间【${clean}】，等待好友进入`;
          toast(`已创建房间 ${clean}，快让好友输房间号加入！`);
          refreshFriendsUI();
        });
        host.on('connection', (conn) => {
          setupConn(conn);
          roomStatusText = `房间【${clean}】已配对成功`;
          toast(`好友已进入房间【${clean}】！`);
          refreshFriendsUI();
        });
        host.on('error', (err) => {
          if (err && err.type === 'unavailable-id') {
            // 房间已存在，直接作为成员连入
            try { host.destroy(); } catch (e) {}
            roomHostPeer = null;
            if (peer && isPeerOnline) {
              const conn = peer.connect(roomId, { reliable: true });
              setupConn(conn);
              roomStatusText = `已加入房间【${clean}】`;
              toast(`已加入房间【${clean}】！`);
            } else {
              roomStatusText = '个人节点未连线，请稍后重试';
            }
            refreshFriendsUI();
          }
        });
      } catch (e) {
        roomStatusText = '进房失败';
        refreshFriendsUI();
      }
    });
  }

  function leavePairingRoom(silent = false) {
    if (roomHostPeer) { try { roomHostPeer.destroy(); } catch (e) {} roomHostPeer = null; }
    if (currentRoomCode) {
      const roomId = `sum-pair-room-${currentRoomCode}`;
      if (conns.has(roomId)) { try { conns.get(roomId).close(); } catch (e) {} conns.delete(roomId); }
    }
    currentRoomCode = '';
    roomStatusText = '未加入房间';
    if (!silent) { toast('已退出房间', 'info'); refreshFriendsUI(); }
  }

  function initPeer() {
    loadPeerJS(() => {
      try {
        peer = new win.Peer(myId);
        peer.on('open', () => {
          isPeerOnline = true;
          peerStatus = '在线共听中';
          friends.forEach(f => connectToFriend(f.id));
          refreshFriendsUI();
        });
        peer.on('connection', (conn) => setupConn(conn));
        peer.on('disconnected', () => {
          isPeerOnline = false; peerStatus = '离线'; refreshFriendsUI();
          win.setTimeout(() => { try { peer.reconnect(); } catch (e) {} }, 3000);
        });
        peer.on('error', (err) => {
          peerStatus = (err && err.type === 'unavailable-id') ? 'ID被占用' : '离线';
          refreshFriendsUI();
        });
      } catch (e) { peerStatus = '初始化失败'; }
    });
  }
  initPeer();

  win.setInterval(() => { if (isPeerOnline) conns.forEach(c => sendHello(c)); }, 15000);

  // ========== 3. 角色卡列表读取与切卡 ==========
  function getCharAvatarUrl(av) { return av ? `/thumbnail?type=avatar&file=${encodeURIComponent(av)}` : ''; }
  function getCharFallbackUrl(av) { return av ? `/characters/${encodeURIComponent(av)}` : ''; }
  function fmtHeartCount(words) {
    if (words >= 10000) return `${(words / 10000).toFixed(1)}w`;
    if (words >= 1000) return `${(words / 1000).toFixed(1)}k`;
    return String(words || 0);
  }
  async function switchChar(idx) {
    const c = getCtx(); if (!c) return;
    try {
      if (typeof c.selectCharacterById === 'function') {
        await c.selectCharacterById(String(idx));
        toast(`已切换角色：${c.characters[idx]?.name || ''}`);
        doc.getElementById('st_sum_overlay')?.remove();
        return;
      }
      const card = doc.querySelector(`.character_select[chid="${idx}"], .character_select[data-chid="${idx}"]`);
      if (card) { card.click(); doc.getElementById('st_sum_overlay')?.remove(); }
    } catch (e) { toast('切卡失败', 'error'); }
  }

  // ========== 4. 样式与主题变量 ==========
  function applyFrThemeVars() {
    const modal = doc.getElementById('st_sum_modal');
    if (!modal) return;
    const p = THEME_PRESETS.find(x => x.id === frTheme.preset) || THEME_PRESETS[0];
    modal.style.setProperty('--sfr-bg', p.bg);
    modal.style.setProperty('--sfr-card', p.card);
    modal.style.setProperty('--sfr-accent', frTheme.accent || '#18181B');
  }

  function ensureFrStyles() {
    if (doc.getElementById('st_sum_fr_style_v31')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_fr_style_v31';
    st.textContent = `
      .sfr-wrap{display:flex;flex-direction:column;gap:11px;padding-bottom:6px}
      .sfr-whisper{background:var(--sfr-card,#FFF);border:1px solid #ECEEF2;border-radius:16px;padding:9px 11px;display:flex;align-items:center;gap:9px;box-shadow:0 2px 8px rgba(17,24,39,.03)}
      .sfr-whisper-av{width:34px;height:34px;border-radius:50%;background:#F3F4F6;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:#4B5563;flex:none;overflow:hidden}
      .sfr-whisper-av img{width:100%;height:100%;object-fit:cover}
      .sfr-whisper-mid{min-width:0;flex:1}
      .sfr-whisper-top{display:flex;align-items:center;gap:6px;font-size:12px}
      .sfr-whisper-name{font-weight:600;color:#111827}
      .sfr-whisper-tag{font-size:10.5px;color:#9CA3AF}
      .sfr-whisper-txt{font-size:12px;color:#374151;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sfr-pill-btn{background:#F8F9FA;color:#111827;border:1px solid #E5E7EB;border-radius:99px;padding:5px 11px;font-size:11px;font-weight:500;cursor:pointer;white-space:nowrap}
      .sfr-pill-btn:active{background:#E5E7EB}

      .sfr-profile-card{background:var(--sfr-card,#FFF);border-radius:18px;padding:11px;box-shadow:0 1px 3px rgba(17,24,39,.03)}
      .sfr-banner{width:100%;height:96px;border-radius:14px;background:linear-gradient(135deg,#EAECEF 0%,#F7F8FA 50%,#E5E7EB 100%);position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;color:#D1D5DB;font-size:30px;font-weight:800;letter-spacing:4px}
      .sfr-banner img{width:100%;height:100%;object-fit:cover;display:block}
      .sfr-av-row{display:flex;align-items:flex-end;justify-content:space-between;margin-top:-26px;padding:0 5px;position:relative;z-index:2}
      .sfr-main-av{width:58px;height:58px;border-radius:50%;border:3px solid #FFF;background:#E5E7EB;box-shadow:0 4px 12px rgba(17,24,39,.1);overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:700;color:#4B5563;flex:none;cursor:pointer}
      .sfr-main-av img{width:100%;height:100%;object-fit:cover}
      .sfr-act-btns{display:flex;gap:6px;padding-bottom:2px}
      .sfr-info{padding:9px 5px 2px}
      .sfr-name{font-size:15.5px;font-weight:700;color:#111827}
      .sfr-handle{font-size:11.5px;color:#9CA3AF;margin-top:2px;cursor:pointer;display:inline-block}
      .sfr-bio{font-size:12px;color:#374151;margin-top:5px;line-height:1.45}
      .sfr-stats-line{display:flex;gap:14px;margin-top:8px;font-size:11.5px;color:#6B7280}
      .sfr-stats-line b{color:#111827;font-weight:700;margin-right:3px}

      .sfr-friends-sec{background:var(--sfr-card,#FFF);border-radius:16px;padding:11px;box-shadow:0 1px 2px rgba(17,24,39,.03)}
      .sfr-sec-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:9px}
      .sfr-sec-title{font-size:12px;font-weight:700;color:#111827}
      .sfr-online-pill{display:flex;align-items:center;gap:5px;font-size:11px;color:#4B5563}
      .sfr-dot{width:7px;height:7px;border-radius:50%;display:inline-block}
      .sfr-h-scroll{display:flex;gap:11px;overflow-x:auto;padding:2px 2px 3px;-webkit-overflow-scrolling:touch;scrollbar-width:none}
      .sfr-h-scroll::-webkit-scrollbar{display:none}
      .sfr-f-item{flex:none;width:52px;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}
      .sfr-f-ring{width:46px;height:46px;border-radius:50%;padding:2px;border:2px solid #E5E7EB;position:relative;display:flex;align-items:center;justify-content:center}
      .sfr-f-ring.online{border-color:#10B981}
      .sfr-f-av{width:100%;height:100%;border-radius:50%;background:#F3F4F6;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:600;color:#4B5563}
      .sfr-f-av img{width:100%;height:100%;object-fit:cover}
      .sfr-f-badge{position:absolute;right:-2px;bottom:-2px;width:15px;height:15px;border-radius:50%;background:var(--sfr-accent,#18181B);color:#FFF;font-size:8.5px;display:flex;align-items:center;justify-content:center;border:2px solid #FFF}
      .sfr-f-unread{position:absolute;right:-2px;top:-2px;min-width:15px;height:15px;padding:0 4px;border-radius:99px;background:#EF4444;color:#FFF;font-size:9px;font-weight:600;display:flex;align-items:center;justify-content:center;border:1.5px solid #FFF}
      .sfr-f-name{font-size:11px;color:#374151;width:100%;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sfr-add-circle{width:46px;height:46px;border-radius:50%;background:#F3F4F6;border:1px dashed #D1D5DB;display:flex;align-items:center;justify-content:center;font-size:19px;color:#6B7280}

      /* 4个主分栏导航 */
      .sfr-nav{display:flex;background:var(--sfr-card,#FFF);border-radius:14px;padding:5px 4px;border:1px solid #ECEEF2}
      .sfr-nav-item{flex:1;display:flex;align-items:center;justify-content:center;gap:4px;padding:6px 0;font-size:11.5px;color:#9CA3AF;cursor:pointer;position:relative;font-weight:500}
      .sfr-nav-item.active{color:#111827;font-weight:600}
      .sfr-nav-item.active::after{content:'';position:absolute;bottom:0;left:22%;right:22%;height:2px;background:var(--sfr-accent,#18181B);border-radius:2px}

      /* 3列竖版 Char 大图网格（1:1 还原图3） */
      .sfr-char-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
      .sfr-char-card{position:relative;aspect-ratio:3/4;border-radius:10px;overflow:hidden;background:#E5E7EB;cursor:pointer}
      .sfr-char-card img{width:100%;height:100%;object-fit:cover;display:block}
      .sfr-char-live{position:absolute;top:6px;left:6px;background:rgba(255,255,255,.92);color:#111827;font-size:9.5px;font-weight:600;padding:2px 6px;border-radius:6px;display:flex;align-items:center;gap:3px;box-shadow:0 2px 6px rgba(0,0,0,.1)}
      .sfr-char-grad{position:absolute;inset:auto 0 0 0;padding:20px 6px 6px;background:linear-gradient(to top,rgba(0,0,0,.72),transparent);color:#FFF}
      .sfr-char-name{font-size:11.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sfr-char-heart{font-size:10px;opacity:.9;margin-top:1px}

      /* 5色主题卡片（1:1 还原图1） */
      .sfr-swatch-row{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
      .sfr-swatch{background:#FFF;border:1.5px solid #ECEEF2;border-radius:12px;padding:9px 4px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer}
      .sfr-swatch.active{border-color:var(--sfr-accent,#18181B);background:#F9FAFB}
      .sfr-swatch-dot{width:22px;height:22px;border-radius:50%;border:1px solid rgba(0,0,0,.06)}
      .sfr-swatch-lbl{font-size:10px;color:#374151;text-align:center;line-height:1.2}
      .sfr-lang-row{display:flex;gap:6px}
      .sfr-lang-btn{flex:1;background:#FFF;border:1px solid #E5E7EB;border-radius:9px;padding:7px 0;font-size:11.5px;color:#374151;cursor:pointer;text-align:center;font-weight:500}
      .sfr-lang-btn.active{background:var(--sfr-accent,#18181B);color:#FFF;border-color:var(--sfr-accent,#18181B)}
    `;
    doc.head.appendChild(st);
  }

  function avHTML(av, name) { return av ? `<img src="${av}">` : `<span>${(name || '友').slice(0, 1)}</span>`; }

  // ========== 5. 渲染「好友」标签页 ==========
  function refreshFriendsUI() {
    ensureFrStyles();
    applyFrThemeVars();
    const pane = doc.querySelector('#st_sum_modal .sum-pane[data-pane="friends"]');
    if (!pane) return;

    // A. 私聊子界面
    if (activeChatFriendId) {
      const fr = friends.find(x => x.id === activeChatFriendId);
      if (!fr) { activeChatFriendId = null; refreshFriendsUI(); return; }
      const meta = onlineMeta.get(fr.id) || { online: false, charName: '' };
      fr.unread = 0; saveFriends();

      pane.innerHTML = `
        <div class="sum-card sum-col" style="padding:10px 12px;gap:8px;height:100%;">
          <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #F3F4F6;padding-bottom:8px;gap:6px;">
            <div style="display:flex;align-items:center;gap:7px;min-width:0;flex:1;">
              <button id="sum_fr_back" class="sum-btn sum-btn-soft sum-btn-sm">←</button>
              <div class="sfr-whisper-av" style="width:30px;height:30px;">${avHTML(fr.avatar, fr.name)}</div>
              <div style="min-width:0;">
                <div style="font-size:13px;font-weight:600;color:#111827;display:flex;align-items:center;gap:4px;">
                  <span class="sfr-dot" style="background:${meta.online ? '#10B981' : '#D1D5DB'};"></span>
                  <span id="sum_chat_fname" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
                </div>
                <div style="font-size:10px;color:#9CA3AF;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${meta.online ? (meta.charName ? `在聊：${meta.charName}` : '在线') : '离线'}</div>
              </div>
            </div>
            <div style="display:flex;gap:4px;flex:none;">
              <button id="sum_fr_like_btn" class="sum-btn sum-btn-soft sum-btn-sm">♡</button>
              <button id="sum_fr_poke_btn" class="sum-btn sum-btn-soft sum-btn-sm">戳</button>
              <button id="sum_fr_share_floor" class="sum-btn sum-btn-soft sum-btn-sm">分享楼</button>
              <button id="sum_fr_del_btn" class="sum-btn-link" style="color:#9CA3AF;padding:2px 4px;">✕</button>
            </div>
          </div>
          <div id="sum_fr_msg_box" style="flex:1;min-height:230px;max-height:330px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:4px 2px;"></div>
          <div class="sum-row" style="padding-top:6px;border-top:1px solid #F3F4F6;">
            <input id="sum_fr_chat_inp" class="sum-input" placeholder="${meta.online ? '发消息给好友...' : '好友当前离线...'}" style="flex:1;">
            <button id="sum_fr_chat_send" class="sum-btn sum-btn-sm" style="background:var(--sfr-accent,#18181B);">发送</button>
          </div>
        </div>
      `;
      pane.querySelector('#sum_chat_fname').textContent = fr.name;

      const msgBox = doc.getElementById('sum_fr_msg_box');
      if (!fr.msgs || !fr.msgs.length) {
        msgBox.innerHTML = '<div class="sum-muted" style="margin:auto;">暂无聊天记录，发条耳语打招呼吧</div>';
      } else {
        fr.msgs.forEach(m => {
          const wrap = doc.createElement('div');
          wrap.style.cssText = `display:flex;flex-direction:column;align-items:${m.from === 'me' ? 'flex-end' : 'flex-start'};`;
          const bubble = doc.createElement('div');
          const meBg = frTheme.accent || '#18181B';
          if (m.type === 'quote') {
            bubble.style.cssText = `max-width:86%;padding:8px 10px;border-radius:12px;font-size:11.5px;line-height:1.5;background:${m.from === 'me' ? meBg : '#F3F4F6'};color:${m.from === 'me' ? '#FFF' : '#111827'};border-left:3px solid ${m.from === 'me' ? '#9CA3AF' : meBg};white-space:pre-wrap;word-break:break-word;`;
            bubble.innerHTML = `<div style="font-size:10px;opacity:.7;margin-bottom:3px;">📖 剧情片段 · ${m.charName || '角色'}</div><div></div>`;
            bubble.querySelector('div:last-child').textContent = m.text;
          } else {
            bubble.style.cssText = `max-width:82%;padding:7px 11px;border-radius:13px;font-size:12.5px;line-height:1.45;background:${m.from === 'me' ? meBg : '#F3F4F6'};color:${m.from === 'me' ? '#FFF' : '#111827'};white-space:pre-wrap;word-break:break-word;`;
            bubble.textContent = m.text;
          }
          const tEl = doc.createElement('span');
          tEl.style.cssText = 'font-size:9.5px;color:#9CA3AF;margin-top:2px;';
          tEl.textContent = m.time || '';
          wrap.appendChild(bubble); wrap.appendChild(tEl); msgBox.appendChild(wrap);
        });
        msgBox.scrollTop = msgBox.scrollHeight;
      }

      doc.getElementById('sum_fr_back').onclick = () => { activeChatFriendId = null; refreshFriendsUI(); };
      doc.getElementById('sum_fr_like_btn').onclick = () => {
        const conn = conns.get(fr.id);
        if (!conn || !conn.open) { connectToFriend(fr.id); return toast('好友当前离线', 'warning'); }
        conn.send({ type: 'like', name: profile.name }); toast(`已赞了 ${fr.name} ♡`);
      };
      doc.getElementById('sum_fr_poke_btn').onclick = () => {
        const conn = conns.get(fr.id);
        if (!conn || !conn.open) { connectToFriend(fr.id); return toast('好友当前离线', 'warning'); }
        conn.send({ type: 'poke', name: profile.name }); toast(`已戳了戳 ${fr.name}`);
      };
      doc.getElementById('sum_fr_del_btn').onclick = () => {
        if (!win.confirm(`确定删除好友「${fr.name}」吗？`)) return;
        friends = friends.filter(x => x.id !== fr.id); saveFriends(); activeChatFriendId = null; refreshFriendsUI();
      };
      const doSend = (type = 'chat', customText = '', customChar = '') => {
        const inp = doc.getElementById('sum_fr_chat_inp');
        const txt = type === 'quote' ? customText : (inp?.value || '').trim();
        if (!txt) return;
        const conn = conns.get(fr.id);
        if (!conn || !conn.open) { connectToFriend(fr.id); return toast('好友当前离线', 'warning'); }
        const time = new Date().toTimeString().slice(0, 5);
        conn.send({ type, text: txt, charName: customChar, time, name: profile.name });
        if (!Array.isArray(fr.msgs)) fr.msgs = [];
        fr.msgs.push({ from: 'me', type, text: txt, charName: customChar, time });
        saveFriends(); if (inp && type === 'chat') inp.value = ''; refreshFriendsUI();
      };
      doc.getElementById('sum_fr_chat_send').onclick = () => doSend('chat');
      doc.getElementById('sum_fr_chat_inp').onkeydown = (e) => { if (e.key === 'Enter') doSend('chat'); };
      doc.getElementById('sum_fr_share_floor').onclick = () => {
        const c = getCtx(); if (!c?.chat?.length) return toast('当前无聊天记录', 'warning');
        const last = c.chat[c.chat.length - 1];
        const clean = (last.mes || '').replace(/<think>[\s\S]*?<\/think>|<details[\s\S]*?<\/details>|<[^>]+>/gi, '').trim().slice(0, 260);
        if (!clean) return toast('最新楼层为空', 'warning');
        doSend('quote', clean + (last.mes.length > 260 ? '...' : ''), last.name || c.name2 || '角色');
      };
      return;
    }

    // B. 日系主页主界面
    const c = getCtx();
    const allChars = (c && Array.isArray(c.characters)) ? c.characters : [];
    const allQuotes = [];
    friends.forEach(f => (f.msgs || []).forEach(m => { if (m.type === 'quote') allQuotes.push({ ...m, friendName: f.name }); }));

    const whisperHTML = latestWhisper ? `
      <div class="sfr-whisper">
        <div class="sfr-whisper-av">${avHTML(latestWhisper.avatar, latestWhisper.name)}</div>
        <div class="sfr-whisper-mid">
          <div class="sfr-whisper-top"><span class="sfr-whisper-name"></span><span class="sfr-whisper-tag">耳语消息 · ${latestWhisper.time}</span></div>
          <div class="sfr-whisper-txt"></div>
        </div>
        <button id="sfr_whisper_reply" class="sfr-pill-btn">回复</button>
      </div>
    ` : '';

    let subBodyHTML = '';
    if (subTab === 'chars') {
      subBodyHTML = `<div id="sfr_char_grid" class="sfr-char-grid"></div>`;
    } else if (subTab === 'quotes') {
      subBodyHTML = `
        <div class="sum-card sum-col">
          <div class="sfr-sec-top" style="margin-bottom:2px;"><span class="sfr-sec-title">${T('tQuotes')} (${allQuotes.length})</span></div>
          <div id="sfr_quotes_list" class="sum-col" style="max-height:240px;overflow-y:auto;"></div>
        </div>
      `;
    } else if (subTab === 'room') {
      subBodyHTML = `
        <div class="sum-card sum-col">
          <div class="sfr-sec-top" style="margin-bottom:2px;">
            <span class="sfr-sec-title">${T('roomTitle')}</span>
            <span class="sfr-online-pill"><span class="sfr-dot" style="background:${currentRoomCode ? '#10B981' : '#D1D5DB'};"></span>${currentRoomCode ? '房间在线' : '离线'}</span>
          </div>
          <div style="font-size:11.5px;color:#9CA3AF;">${roomStatusText}</div>
          <div class="sum-row">
            <input id="sfr_room_code_inp" class="sum-input" style="width:84px;flex:none;text-align:center;font-weight:600;" value="${currentRoomCode || '8866'}" placeholder="房间号">
            <button id="sfr_room_join_btn" class="sum-btn" style="flex:1;background:var(--sfr-accent,#18181B);">${T('joinRoom')}</button>
            <button id="sfr_room_leave_btn" class="sum-btn sum-btn-soft">${T('leaveRoom')}</button>
          </div>
        </div>
      `;
    } else if (subTab === 'theme') {
      subBodyHTML = `
        <div class="sum-col">
          <div class="sfr-swatch-row">
            ${THEME_PRESETS.map(p => `
              <div class="sfr-swatch ${frTheme.preset === p.id ? 'active' : ''}" data-preset="${p.id}">
                <div class="sfr-swatch-dot" style="background:${p.dot};"></div>
                <div class="sfr-swatch-lbl">${p[frTheme.lang] || p.zh}</div>
              </div>
            `).join('')}
          </div>
          <div class="sum-card sum-row" style="justify-content:space-between;">
            <div>
              <div style="font-size:12.5px;font-weight:600;color:#111827;">${T('customColor')}</div>
              <div style="font-size:10.5px;color:#9CA3AF;margin-top:2px;">点击右侧色块自由修改气泡主色</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <input id="sfr_color_picker" type="color" value="${frTheme.accent}" style="width:28px;height:28px;border:none;border-radius:8px;cursor:pointer;background:transparent;padding:0;">
              <button id="sfr_color_reset" class="sfr-pill-btn">${T('reset')}</button>
            </div>
          </div>
          <div class="sum-card sum-col">
            <div style="font-size:12px;font-weight:600;color:#111827;">🌐 ${T('langTitle')}</div>
            <div class="sfr-lang-row">
              <div class="sfr-lang-btn ${frTheme.lang === 'zh' ? 'active' : ''}" data-lang="zh">简体中文</div>
              <div class="sfr-lang-btn ${frTheme.lang === 'ja' ? 'active' : ''}" data-lang="ja">日本語</div>
              <div class="sfr-lang-btn ${frTheme.lang === 'en' ? 'active' : ''}" data-lang="en">English</div>
            </div>
          </div>
        </div>
      `;
    }

    pane.innerHTML = `
      <div class="sfr-wrap">
        ${whisperHTML}
        <div class="sfr-profile-card">
          <div class="sfr-banner">${profile.banner ? `<img src="${profile.banner}">` : '777'}</div>
          <div class="sfr-av-row">
            <div class="sfr-main-av" id="sfr_avatar_box">${avHTML(profile.avatar, profile.name)}</div>
            <div class="sfr-act-btns">
              <button id="sfr_copy_code_btn" class="sfr-pill-btn">${T('copyId')}</button>
              <button id="sfr_edit_toggle" class="sfr-pill-btn">${T('editProf')}</button>
            </div>
          </div>
          <div class="sfr-info">
            <div class="sfr-name" id="sfr_prof_name"></div>
            <div class="sfr-handle" id="sfr_prof_id">@${myId}</div>
            <div class="sfr-bio" id="sfr_prof_bio"></div>
            <div class="sfr-stats-line">
              <span><b>${friends.length}</b>好友</span>
              <span><b>${allChars.length}</b>角色</span>
              <span><b>${profile.likes || 0}</b>获赞</span>
            </div>
          </div>
          <div id="sfr_edit_panel" class="sum-col" style="display:${showEditBox ? 'flex' : 'none'};margin-top:9px;padding-top:9px;border-top:1px solid #F3F4F6;">
            <div class="sum-row">
              <input id="sfr_edit_name" class="sum-input" placeholder="昵称" value="${profile.name.replace(/"/g, '&quot;')}" style="flex:1;">
              <button id="sfr_up_av_btn" class="sum-btn sum-btn-soft sum-btn-sm">换头像</button>
              <button id="sfr_up_bg_btn" class="sum-btn sum-btn-soft sum-btn-sm">换封面</button>
            </div>
            <input id="sfr_edit_bio" class="sum-input" placeholder="签名..." value="${profile.bio.replace(/"/g, '&quot;')}">
            <button id="sfr_edit_save" class="sum-btn sum-btn-full" style="background:var(--sfr-accent,#18181B);">保存名片</button>
            <input id="sfr_file_av" type="file" accept="image/*" style="display:none;">
            <input id="sfr_file_bg" type="file" accept="image/*" style="display:none;">
          </div>
        </div>

        <div class="sfr-friends-sec">
          <div class="sfr-sec-top">
            <span class="sfr-sec-title">${T('friendsTitle')}</span>
            <span class="sfr-online-pill"><span class="sfr-dot" style="background:${isPeerOnline ? '#10B981' : '#9CA3AF'};"></span><span>${peerStatus}</span></span>
          </div>
          <div id="sfr_friends_row" class="sfr-h-scroll"></div>
          <div id="sfr_add_panel" class="sum-row" style="display:${showAddBox ? 'flex' : 'none'};margin-top:9px;padding-top:9px;border-top:1px solid #F3F4F6;">
            <input id="sfr_add_fid" class="sum-input" placeholder="好友码 (sum-xxx)" style="flex:1.2;">
            <input id="sfr_add_fname" class="sum-input" placeholder="备注名" style="flex:0.8;">
            <button id="sfr_add_confirm" class="sum-btn sum-btn-sm" style="background:var(--sfr-accent,#18181B);">添加</button>
          </div>
        </div>

        <div class="sfr-nav">
          <div class="sfr-nav-item ${subTab === 'chars' ? 'active' : ''}" data-st="chars">♡ ${T('tChars')}</div>
          <div class="sfr-nav-item ${subTab === 'quotes' ? 'active' : ''}" data-st="quotes">⊞ ${T('tQuotes')}</div>
          <div class="sfr-nav-item ${subTab === 'room' ? 'active' : ''}" data-st="room">◎ ${T('tRoom')}</div>
          <div class="sfr-nav-item ${subTab === 'theme' ? 'active' : ''}" data-st="theme">⚙ ${T('tTheme')}</div>
        </div>

        ${subBodyHTML}
      </div>
    `;

    // 绑定通用事件
    if (latestWhisper) {
      pane.querySelector('.sfr-whisper-name').textContent = latestWhisper.name;
      pane.querySelector('.sfr-whisper-txt').textContent = latestWhisper.text;
      doc.getElementById('sfr_whisper_reply').onclick = () => { activeChatFriendId = latestWhisper.fid; connectToFriend(latestWhisper.fid); refreshFriendsUI(); };
    }
    doc.getElementById('sfr_prof_name').textContent = profile.name;
    doc.getElementById('sfr_prof_bio').textContent = profile.bio || '';
    const copyId = () => { try { win.navigator.clipboard.writeText(myId); toast('已复制好友码：' + myId); } catch (e) { toast(myId, 'info'); } };
    doc.getElementById('sfr_copy_code_btn').onclick = copyId;
    doc.getElementById('sfr_prof_id').onclick = copyId;
    doc.getElementById('sfr_edit_toggle').onclick = () => { showEditBox = !showEditBox; refreshFriendsUI(); };
    doc.getElementById('sfr_avatar_box').onclick = () => { showEditBox = true; refreshFriendsUI(); win.setTimeout(() => doc.getElementById('sfr_file_av')?.click(), 50); };

    const fAv = doc.getElementById('sfr_file_av'), fBg = doc.getElementById('sfr_file_bg');
    doc.getElementById('sfr_up_av_btn').onclick = () => fAv.click();
    doc.getElementById('sfr_up_bg_btn').onclick = () => fBg.click();
    fAv.onchange = (e) => { const f = e.target.files?.[0]; if (f) compressImage(f, 128, 128, 0.8, (u) => { profile.avatar = u; saveProfile(); conns.forEach(cn => sendHello(cn)); refreshFriendsUI(); }); };
    fBg.onchange = (e) => { const f = e.target.files?.[0]; if (f) compressImage(f, 480, 220, 0.78, (u) => { profile.banner = u; saveProfile(); refreshFriendsUI(); }); };
    doc.getElementById('sfr_edit_save').onclick = () => {
      const n = (doc.getElementById('sfr_edit_name').value || '').trim();
      if (n) profile.name = n;
      profile.bio = (doc.getElementById('sfr_edit_bio').value || '').trim();
      saveProfile(); conns.forEach(cn => sendHello(cn)); showEditBox = false; toast('名片已保存'); refreshFriendsUI();
    };

    // 横向好友栏
    const fRow = doc.getElementById('sfr_friends_row');
    friends.forEach(f => {
      const meta = onlineMeta.get(f.id) || { online: false };
      const el = doc.createElement('div'); el.className = 'sfr-f-item';
      el.innerHTML = `<div class="sfr-f-ring ${meta.online ? 'online' : ''}"><div class="sfr-f-av">${avHTML(f.avatar, f.name)}</div><span class="sfr-f-badge">★</span>${f.unread > 0 ? `<span class="sfr-f-unread">${f.unread}</span>` : ''}</div><div class="sfr-f-name"></div>`;
      el.querySelector('.sfr-f-name').textContent = f.name;
      el.onclick = () => { connectToFriend(f.id); activeChatFriendId = f.id; refreshFriendsUI(); };
      fRow.appendChild(el);
    });
    const addEl = doc.createElement('div'); addEl.className = 'sfr-f-item';
    addEl.innerHTML = `<div class="sfr-add-circle">+</div><div class="sfr-f-name" style="color:#6B7280;">${T('addFriend')}</div>`;
    addEl.onclick = () => { showAddBox = !showAddBox; refreshFriendsUI(); };
    fRow.appendChild(addEl);
    doc.getElementById('sfr_add_confirm').onclick = () => {
      const fid = (doc.getElementById('sfr_add_fid').value || '').trim();
      const fname = (doc.getElementById('sfr_add_fname').value || '').trim() || fid;
      if (!fid || fid === myId) return toast('请输入有效好友码', 'warning');
      if (!friends.some(x => x.id === fid)) { friends.unshift({ id: fid, name: fname, avatar: '', bio: '', unread: 0, msgs: [] }); saveFriends(); }
      connectToFriend(fid); showAddBox = false; toast(`已添加：${fname}`); refreshFriendsUI();
    };

    // 4 分栏切换
    pane.querySelectorAll('.sfr-nav-item').forEach(it => { it.onclick = () => { subTab = it.dataset.st; refreshFriendsUI(); }; });

    // 分栏 1：3列竖版 Char 大图列表
    if (subTab === 'chars') {
      const grid = doc.getElementById('sfr_char_grid');
      if (!allChars.length) {
        grid.innerHTML = '<div class="sum-muted" style="grid-column:1/-1;">未检测到角色卡</div>';
      } else {
        let bondMap = {};
        try { bondMap = JSON.parse(lsGet('st_toolbox_bond_v1') || '{}'); } catch (e) {}
        allChars.slice(0, 60).forEach((ch, idx) => {
          if (!ch || !ch.name) return;
          const isCur = c && String(c.characterId) === String(idx);
          const b = bondMap[ch.avatar];
          const words = (b && b.words) ? b.words : (ch.chat_size ? Math.round(ch.chat_size / 3.2) : 0);
          const card = doc.createElement('div');
          card.className = 'sfr-char-card';
          card.innerHTML = `
            <img src="${getCharAvatarUrl(ch.avatar)}" onerror="this.src='${getCharFallbackUrl(ch.avatar)}'">
            ${isCur ? `<div class="sfr-char-live">ılı ${T('chatting')}</div>` : ''}
            <div class="sfr-char-grad">
              <div class="sfr-char-name"></div>
              <div class="sfr-char-heart">♡ ${fmtHeartCount(words)}</div>
            </div>
          `;
          card.querySelector('.sfr-char-name').textContent = ch.name;
          card.onclick = () => switchChar(idx);
          grid.appendChild(card);
        });
      }
    } else if (subTab === 'quotes') {
      const qList = doc.getElementById('sfr_quotes_list');
      if (!allQuotes.length) qList.innerHTML = '<div class="sum-muted">还没有分享过剧情片段</div>';
      else allQuotes.reverse().forEach(q => {
        const it = doc.createElement('div');
        it.style.cssText = 'background:#F8F9FA;border-radius:10px;padding:9px 11px;border-left:3px solid var(--sfr-accent,#18181B);font-size:12px;color:#374151;line-height:1.5;';
        it.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:10.5px;color:#9CA3AF;margin-bottom:4px;"><span>${q.from === 'me' ? '我' : q.friendName} · ${q.charName || '角色'}</span><span>${q.time || ''}</span></div><div style="white-space:pre-wrap;word-break:break-word;"></div>`;
        it.querySelector('div:last-child').textContent = q.text;
        qList.appendChild(it);
      });
    } else if (subTab === 'room') {
      doc.getElementById('sfr_room_join_btn').onclick = () => joinPairingRoom(doc.getElementById('sfr_room_code_inp').value);
      doc.getElementById('sfr_room_leave_btn').onclick = () => leavePairingRoom(false);
    } else if (subTab === 'theme') {
      pane.querySelectorAll('.sfr-swatch').forEach(sw => {
        sw.onclick = () => { frTheme.preset = sw.dataset.preset; saveTheme(); refreshFriendsUI(); };
      });
      doc.getElementById('sfr_color_picker').oninput = (e) => { frTheme.accent = e.target.value; saveTheme(); };
      doc.getElementById('sfr_color_reset').onclick = () => { frTheme.preset = 'snow'; frTheme.accent = '#18181B'; saveTheme(); refreshFriendsUI(); };
      pane.querySelectorAll('.sfr-lang-btn').forEach(lb => {
        lb.onclick = () => { frTheme.lang = lb.dataset.lang; saveTheme(); refreshFriendsUI(); };
      });
    }
  }

  // ========== 6. 挂载「好友」标签页到 Sum工具箱 ==========
  function injectFriendsTab(modal) {
    if (!modal || modal.dataset.sumFriendsInjected === '1') return;
    const seg = modal.querySelector('.sum-head .sum-seg');
    const body = Array.from(modal.children).find(el => el.classList.contains('sum-body'));
    if (!seg || !body) return;
    modal.dataset.sumFriendsInjected = '1';

    const tabBtn = doc.createElement('div');
    tabBtn.className = 'sum-tab';
    tabBtn.dataset.tab = 'friends';
    tabBtn.textContent = '好友';
    seg.appendChild(tabBtn);

    const pane = doc.createElement('div');
    pane.className = 'sum-pane';
    pane.dataset.pane = 'friends';
    body.appendChild(pane);

    tabBtn.onclick = () => {
      modal.querySelectorAll('.sum-tab').forEach(x => x.classList.toggle('active', x.dataset.tab === 'friends'));
      modal.querySelectorAll('.sum-pane').forEach(x => x.classList.toggle('active', x.dataset.pane === 'friends'));
      refreshFriendsUI();
    };
  }

  win.setInterval(() => {
    const modal = doc.getElementById('st_sum_modal');
    if (modal && modal.dataset.sumFriendsInjected !== '1') injectFriendsTab(modal);
  }, 300);
})();
