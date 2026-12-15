// ==========================================================================
// 👥💬 【Sum工具箱独立模块：play.js v3.8（在线状态修复 / 离线自动重连补发 / 私聊头像 / 表情包与相册发图）】
// 📌 用法：直接覆盖仓库里的 play.js，提交后在酒馆更新扩展并刷新即可
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_friends_v38) return;
  win.__st_sum_friends_v38 = true;

  const K_MY_ID = 'st_sum_friend_myid_v1';
  const K_PROFILE = 'st_sum_friend_profile_v3';
  const K_FRIENDS = 'st_sum_friends_list_v1';
  const K_THEME = 'st_sum_fr_theme_v31';

  // ========== 0. 统一单色极细线框 SVG 图标库 ==========
  const svg = (path, size = 14, fill = 'none', sw = 1.75) =>
    `<svg class="sfr-svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;

  const ICONS = {
    heart: (s = 13) => svg('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>', s),
    grid: (s = 13) => svg('<rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/>', s),
    users: (s = 13) => svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', s),
    gear: (s = 13) => svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l-.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>', s),
    back: (s = 18) => svg('<path d="m15 18-6-6 6-6"/>', s, 'none', 1.9),
    more: (s = 17) => svg('<circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/><circle cx="5" cy="12" r="1.2" fill="currentColor"/>', s, 'none', 1.6),
    plus: (s = 18) => svg('<path d="M5 12h14"/><path d="M12 5v14"/>', s, 'none', 1.6),
    book: (s = 12) => svg('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>', s),
    bell: (s = 12) => svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>', s),
    globe: (s = 13) => svg('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>', s),
    star: (s = 12) => svg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', s),
    starSolid: (s = 8) => svg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', s, 'currentColor', 1.2),
    wave: (s = 10) => svg('<path d="M6 10v4"/><path d="M10 6v12"/><path d="M14 8v8"/><path d="M18 11v2"/>', s, 'none', 2.2),
    msgEmpty: (s = 22) => svg('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>', s, 'none', 1.4)
  };

  const toast = (msg, type = 'success') => {
    if (win.toastr && win.toastr[type]) win.toastr[type](msg, 'Sum好友联机');
    else win.alert(msg);
  };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;
  const lsGet = (k) => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); return true; } catch (e) { return false; } };

  // ========== 0.5 IndexedDB 持久化存储（彻底解决高清图刷新丢失） ==========
  const FR_DB_NAME = 'ST_Sum_Friends_DB_v1';
  const FR_STORE = 'kv';
  function openFrDB() {
    return new Promise((res, rej) => {
      if (!win.indexedDB) return rej(new Error('no idb'));
      const req = win.indexedDB.open(FR_DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(FR_STORE)) db.createObjectStore(FR_STORE, { keyPath: 'k' });
      };
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
  }
  async function idbGet(k) {
    try {
      const db = await openFrDB();
      return await new Promise((res) => {
        const req = db.transaction(FR_STORE, 'readonly').objectStore(FR_STORE).get(k);
        req.onsuccess = () => res(req.result ? req.result.v : null);
        req.onerror = () => res(null);
      });
    } catch (e) { return null; }
  }
  async function idbSet(k, v) {
    try {
      const db = await openFrDB();
      await new Promise((res, rej) => {
        const tx = db.transaction(FR_STORE, 'readwrite');
        tx.objectStore(FR_STORE).put({ k, v });
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
      });
    } catch (e) {}
  }

  // ========== 1. 身份、主题与多语言 ==========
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
    { id: 'snow', bg: '#FFFFFF', sub: '#F6F7F9', dot: '#E5E7EB', zh: '雪白', ja: 'スノーホワイト', en: 'Snow' },
    { id: 'oat', bg: '#FCFBF8', sub: '#F4F1EA', dot: '#E5DEC9', zh: '燕麦', ja: 'オートミール', en: 'Oatmeal' },
    { id: 'silver', bg: '#F8F9FB', sub: '#EEF0F4', dot: '#CBD5E1', zh: '冷银', ja: 'クールシルバー', en: 'Silver' },
    { id: 'pink', bg: '#FFFBFD', sub: '#F8EFF3', dot: '#F0D9E0', zh: '雾粉', ja: 'ミスティピンク', en: 'Pink' },
    { id: 'sage', bg: '#F9FCFA', sub: '#EDF3EF', dot: '#CFE0D5', zh: '鼠尾草', ja: 'セージグリーン', en: 'Sage' }
  ];

  const I18N = {
    zh: {
      tChars: '角色', tApps: 'App', tRoom: '房间', tTheme: '主题',
      copyId: '复制ID', editProf: '编辑资料', addFriend: '添加好友',
      friendsTitle: '好友 · FRIENDS', chatting: '在聊中',
      sFriends: '好友', sChars: '角色', sLikes: '获赞',
      online: '在线', offline: '离线', pending: '待送达',
      roomTitle: '在线配对房间', joinRoom: '进入房间', leaveRoom: '退室',
      customColor: '自定义气泡主色', reset: '重置', langTitle: '语言设置 · LANGUAGE',
      shareFloor: '分享最新楼', poke: '戳一戳', like: '点赞', send: '发送',
      emptyChat: '暂无消息，发条耳语吧（支持离线留言）',
      rename: '修改备注', clearChat: '清空聊天记录', delFriend: '删除好友',
      appQuotes: '剧情墙', appSlot: '待添加',
      specialCare: '特别关心', specialOn: '已特别关心', sendMsg: '发信息', back: '返回'
    },
    ja: {
      tChars: 'いいね', tApps: 'App', tRoom: 'ルーム', tTheme: 'テーマ',
      copyId: 'IDコピー', editProf: 'プロフィール編集', addFriend: '友達追加',
      friendsTitle: '好友 · FRIENDS', chatting: '再生中',
      sFriends: '友達', sChars: 'キャラ', sLikes: 'いいね',
      online: 'オンライン', offline: 'オフライン', pending: '送信待ち',
      roomTitle: 'オンラインペアリングルーム', joinRoom: 'ルームに入る', leaveRoom: '退室',
      customColor: 'カスタム吹き出し色', reset: 'リセット', langTitle: '言語設定 · LANGUAGE',
      shareFloor: '最新を共有', poke: 'つつく', like: 'いいね', send: '送信',
      emptyChat: 'メッセージはありません（オフライン送信可）',
      rename: '名前を変更', clearChat: '履歴を消去', delFriend: '友達を削除',
      appQuotes: 'ストーリー', appSlot: '拡張枠',
      specialCare: 'お気に入り', specialOn: 'お気に入り済', sendMsg: 'メッセージ', back: '戻る'
    },
    en: {
      tChars: 'Chars', tApps: 'Apps', tRoom: 'Room', tTheme: 'Theme',
      copyId: 'Copy ID', editProf: 'Edit Profile', addFriend: 'Add',
      friendsTitle: 'FRIENDS', chatting: 'Active',
      sFriends: 'Friends', sChars: 'Chars', sLikes: 'Likes',
      online: 'Online', offline: 'Offline', pending: 'Pending',
      roomTitle: 'Online Pairing Room', joinRoom: 'Join Room', leaveRoom: 'Leave',
      customColor: 'Custom Bubble Color', reset: 'Reset', langTitle: 'LANGUAGE',
      shareFloor: 'Share Floor', poke: 'Poke', like: 'Like', send: 'Send',
      emptyChat: 'No messages yet (offline queue supported)',
      rename: 'Rename', clearChat: 'Clear Chat', delFriend: 'Delete Friend',
      appQuotes: 'Quotes', appSlot: 'More',
      specialCare: 'Special', specialOn: 'Starred', sendMsg: 'Message', back: 'Back'
    }
  };
  const T = (key) => (I18N[frTheme.lang] || I18N.zh)[key] || key;

  let friends = [];
  try { friends = JSON.parse(lsGet(K_FRIENDS) || '[]'); } catch (e) { friends = []; }

  function saveProfile() {
    lsSet(K_PROFILE, JSON.stringify({ name: profile.name, bio: profile.bio, likes: profile.likes || 0 }));
    lsSet('st_sum_friend_myname_v1', profile.name);
    idbSet('profile_full', profile);
  }
  function saveTheme() { lsSet(K_THEME, JSON.stringify(frTheme)); applyFrThemeVars(); }
  function saveFriends() {
    const full = friends.map(f => ({
      id: f.id,
      name: f.name,
      avatar: f.avatar || '',
      banner: f.banner || '',
      bio: f.bio || '',
      likes: f.likes || 0,
      friendsCount: f.friendsCount || 0,
      charsCount: f.charsCount || 0,
      special: !!f.special,
      unread: f.unread || 0,
      msgs: (f.msgs || []).slice(-60)
    }));
    idbSet('friends_full', full);
    lsSet(K_FRIENDS, JSON.stringify(full.map(f => ({ ...f, avatar: '', banner: '' }))));
  }

  (async function hydrateFromIDB() {
    const savedProf = await idbGet('profile_full');
    if (savedProf && typeof savedProf === 'object') {
      profile = Object.assign(profile, savedProf);
    }
    const savedFriends = await idbGet('friends_full');
    if (Array.isArray(savedFriends) && savedFriends.length) {
      friends = savedFriends;
    }
    refreshFriendsUI();
    conns.forEach(c => sendHello(c));
  })();

  function processImage(file, maxW, maxH, quality, squareCrop, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const cv = doc.createElement('canvas');
        const ctx = cv.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        if (squareCrop) {
          const side = Math.min(img.width, img.height);
          const out = Math.min(maxW, side);
          cv.width = out; cv.height = out;
          ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, out, out);
        } else {
          const scale = Math.min(maxW / img.width, maxH / img.height, 1);
          cv.width = Math.round(img.width * scale);
          cv.height = Math.round(img.height * scale);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
        }
        cb(cv.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  // ========== 2. PeerJS 真实联机 + 全资料同步 + 离线补发 ==========
  let peer = null, roomHostPeer = null;
  let isPeerOnline = false;
  let currentRoomCode = '';
  let roomStatusText = '';
  const conns = new Map();
  const onlineMeta = new Map();

  let activeChatFriendId = null;
  let activeProfileFriendId = null;
  let showChatMenu = false;
  let subTab = 'chars';
  let activeAppId = null;
  let showAddBox = false;
  let showEditBox = false;
  let latestWhisper = null;

  function getCurCharName() { const c = getCtx(); return (c && c.name2) ? c.name2 : ''; }
  function getMyCharsCount() { const c = getCtx(); return (c && Array.isArray(c.characters)) ? c.characters.length : 0; }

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
    sc.onerror = () => { isPeerOnline = false; refreshFriendsUI(); };
    doc.head.appendChild(sc);
  }

  function sendHello(conn) {
    if (!conn || !conn.open) return;
    try {
      conn.send({
        type: 'hello',
        name: profile.name,
        bio: profile.bio,
        avatar: profile.avatar || '',
        banner: profile.banner || '',
        likes: profile.likes || 0,
        friendsCount: friends.length,
        charsCount: getMyCharsCount(),
        charName: getCurCharName()
      });
    } catch (e) {}
  }

  function sendStatusPing(conn) {
    if (!conn || !conn.open) return;
    try { conn.send({ type: 'status', charName: getCurCharName() }); } catch (e) {}
  }

  function flushPendingMsgs(fid, conn) {
    const fr = friends.find(x => x.id === fid);
    if (!fr || !Array.isArray(fr.msgs) || !conn || !conn.open) return;
    let sentCnt = 0;
    fr.msgs.forEach(m => {
      if (m.from === 'me' && m.pending) {
        try {
          conn.send({ type: m.type || 'chat', text: m.text, charName: m.charName || '', time: m.time, name: profile.name });
          m.pending = false;
          sentCnt++;
        } catch (e) {}
      }
    });
    if (sentCnt > 0) {
      saveFriends();
      toast(`已自动补发 ${sentCnt} 条离线消息给 ${fr.name}`, 'info');
      refreshFriendsUI();
    }
  }

  function setupConn(conn) {
    if (!conn || !conn.peer) return;
    const fid = conn.peer;
    conn.on('open', () => {
      const wasOnline = onlineMeta.get(fid)?.online;
      conns.set(fid, conn);
      onlineMeta.set(fid, { online: true, charName: '' });
      sendHello(conn);
      flushPendingMsgs(fid, conn);
      const fr = friends.find(x => x.id === fid);
      if (fr && fr.special && !wasOnline) toast(`★ 特别关心「${fr.name}」上线了`, 'info');
      if (currentRoomCode) roomStatusText = `已连接房间【${currentRoomCode}】`;
      refreshFriendsUI();
    });
    conn.on('data', (data) => {
      if (!data || typeof data !== 'object') return;
      let fr = friends.find(x => x.id === fid);
      if (!fr) {
        fr = {
          id: fid, name: data.name || fid, avatar: data.avatar || '', banner: data.banner || '',
          bio: data.bio || '', likes: data.likes || 0, friendsCount: data.friendsCount || 0,
          charsCount: data.charsCount || 0, special: false, unread: 0, msgs: []
        };
        friends.unshift(fr);
      }
      if (data.type === 'hello') {
        if (data.name && fr.name === fr.id) fr.name = data.name;
        if (typeof data.avatar === 'string' && data.avatar) {
          fr.avatar = data.avatar;
          if (latestWhisper && latestWhisper.fid === fid) latestWhisper.avatar = data.avatar;
        }
        if (typeof data.banner === 'string' && data.banner) fr.banner = data.banner;
        if (data.bio !== undefined) fr.bio = data.bio;
        if (typeof data.likes === 'number') fr.likes = data.likes;
        if (typeof data.friendsCount === 'number') fr.friendsCount = data.friendsCount;
        if (typeof data.charsCount === 'number') fr.charsCount = data.charsCount;
        onlineMeta.set(fid, { online: true, charName: data.charName || '' });
        saveFriends();
        refreshFriendsUI();
        return;
      }
      if (data.type === 'status') {
        onlineMeta.set(fid, { online: true, charName: data.charName || '' });
        refreshFriendsUI();
        return;
      }
      if (data.type === 'poke') { toast(`${fr.special ? '★ ' : ''}${data.name || fr.name} 戳了戳你`, 'info'); return; }
      if (data.type === 'like') {
        profile.likes = (profile.likes || 0) + 1; saveProfile();
        conns.forEach(cn => sendHello(cn));
        toast(`${data.name || fr.name} 赞了你的主页`, 'info'); refreshFriendsUI(); return;
      }
      if (data.type === 'chat' || data.type === 'quote') {
        const time = data.time || new Date().toTimeString().slice(0, 5);
        const msgObj = { from: 'them', type: data.type, text: data.text || '', charName: data.charName || '', time };
        if (!Array.isArray(fr.msgs)) fr.msgs = [];
        fr.msgs.push(msgObj);
        latestWhisper = { fid, name: fr.name, avatar: fr.avatar || '', text: data.type === 'quote' ? `[分享剧情] ${msgObj.text.slice(0, 22)}` : msgObj.text, time: '刚刚' };
        if (activeChatFriendId !== fid || !doc.getElementById('st_sum_modal')) {
          fr.unread = (fr.unread || 0) + 1;
          toast(`${fr.special ? '★ ' : ''}${fr.name}：${latestWhisper.text.slice(0, 26)}`, 'info');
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
          roomStatusText = `已创建房间【${clean}】，等待好友加入`;
          toast(`已创建房间 ${clean}`); refreshFriendsUI();
        });
        host.on('connection', (conn) => {
          setupConn(conn);
          roomStatusText = `房间【${clean}】配对成功`;
          toast(`好友已进入房间【${clean}】`); refreshFriendsUI();
        });
        host.on('error', (err) => {
          if (err && err.type === 'unavailable-id') {
            try { host.destroy(); } catch (e) {}
            roomHostPeer = null;
            if (peer && isPeerOnline) {
              setupConn(peer.connect(roomId, { reliable: true }));
              roomStatusText = `已加入房间【${clean}】`; toast(`已加入房间【${clean}】`);
            } else roomStatusText = '个人节点未连线，请稍后重试';
            refreshFriendsUI();
          }
        });
      } catch (e) { roomStatusText = '进房失败'; refreshFriendsUI(); }
    });
  }

  function leavePairingRoom(silent = false) {
    if (roomHostPeer) { try { roomHostPeer.destroy(); } catch (e) {} roomHostPeer = null; }
    if (currentRoomCode) {
      const roomId = `sum-pair-room-${currentRoomCode}`;
      if (conns.has(roomId)) { try { conns.get(roomId).close(); } catch (e) {} conns.delete(roomId); }
    }
    currentRoomCode = ''; roomStatusText = '';
    if (!silent) { toast('已退出房间', 'info'); refreshFriendsUI(); }
  }

  function initPeer() {
    loadPeerJS(() => {
      try {
        peer = new win.Peer(myId);
        peer.on('open', () => {
          isPeerOnline = true;
          friends.forEach(f => connectToFriend(f.id));
          refreshFriendsUI();
        });
        peer.on('connection', (conn) => setupConn(conn));
        peer.on('disconnected', () => {
          isPeerOnline = false; refreshFriendsUI();
          win.setTimeout(() => { try { peer.reconnect(); } catch (e) {} }, 3000);
        });
        peer.on('error', (err) => {
          // 关键修复：好友离线报 peer-unavailable 时，绝不能把自己设成离线
          if (err && err.type === 'peer-unavailable') return;
          isPeerOnline = false;
          refreshFriendsUI();
        });
      } catch (e) { isPeerOnline = false; }
    });
  }
  initPeer();

  // 每 15 秒发心跳 + 自动重连离线好友（触发离线历史消息补发）
  win.setInterval(() => {
    if (!peer) return;
    if (peer.disconnected) { try { peer.reconnect(); } catch (e) {} return; }
    if (!isPeerOnline) return;
    conns.forEach(c => sendStatusPing(c));
    friends.forEach(f => {
      const c = conns.get(f.id);
      if (!c || !c.open) connectToFriend(f.id);
    });
  }, 15000);

  // 苹果手机切回前台时立刻重连，防止后台断网丢消息
  doc.addEventListener('visibilitychange', () => {
    if (doc.visibilityState === 'visible' && peer) {
      if (peer.disconnected) { try { peer.reconnect(); } catch (e) {} }
      if (isPeerOnline) friends.forEach(f => connectToFriend(f.id));
    }
  });

  // ========== 3. 角色卡读取与切卡 ==========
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
        toast(`已切换：${c.characters[idx]?.name || ''}`);
        doc.getElementById('st_sum_overlay')?.remove(); return;
      }
      const card = doc.querySelector(`.character_select[chid="${idx}"], .character_select[data-chid="${idx}"]`);
      if (card) { card.click(); doc.getElementById('st_sum_overlay')?.remove(); }
    } catch (e) { toast('切卡失败', 'error'); }
  }

  // ========== 4. 高质感极简 CSS ==========
  function applyFrThemeVars() {
    const modal = doc.getElementById('st_sum_modal');
    if (!modal) return;
    const p = THEME_PRESETS.find(x => x.id === frTheme.preset) || THEME_PRESETS[0];
    modal.style.setProperty('--sfr-bg', p.bg);
    modal.style.setProperty('--sfr-sub', p.sub);
    modal.style.setProperty('--sfr-accent', frTheme.accent || '#18181B');
  }

  function ensureFrStyles() {
    if (doc.getElementById('st_sum_fr_style_v37')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_fr_style_v37';
    st.textContent = `
      .sfr-svg{display:inline-block;vertical-align:middle;flex:none}
      #st_sum_modal .sum-pane[data-pane="friends"].active{background:var(--sfr-bg,#FFF);margin:-13px;padding:14px 15px 16px;min-height:calc(100% + 26px);gap:0}
      #st_sum_modal .sum-pane[data-pane="friends"].in-chat{padding:0!important;height:calc(100% + 26px)}
      .sfr-wrap{display:flex;flex-direction:column;gap:0;flex:1}

      .sfr-whisper{background:var(--sfr-sub,#F6F7F9);border:1px solid #ECEEF2;border-radius:14px;padding:9px 11px;display:flex;align-items:center;gap:9px;margin-bottom:12px}
      .sfr-whisper-av{width:34px;height:34px;border-radius:50%;background:#E5E7EB;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:#4B5563;flex:none;overflow:hidden}
      .sfr-whisper-av img{width:100%;height:100%;object-fit:cover}
      .sfr-whisper-mid{min-width:0;flex:1}
      .sfr-whisper-top{display:flex;align-items:center;gap:6px;font-size:12px}
      .sfr-whisper-name{font-weight:600;color:#111827}
      .sfr-whisper-tag{font-size:10.5px;color:#9CA3AF}
      .sfr-whisper-txt{font-size:12px;color:#374151;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

      .sfr-pill-btn{background:#FFF;color:#111827;border:1px solid #E5E7EB;border-radius:99px;padding:5px 12px;font-size:11.5px;font-weight:500;cursor:pointer;white-space:nowrap;flex:none;display:inline-flex;align-items:center;gap:4px;transition:background .15s}
      .sfr-pill-btn:active{background:#F3F4F6}
      .sfr-pill-btn.active{background:var(--sfr-accent,#18181B);color:#FFF;border-color:var(--sfr-accent,#18181B)}

      .sfr-banner{width:100%;height:104px;border-radius:16px;background:linear-gradient(135deg,#ECEEF2 0%,#F7F8FA 52%,#E5E7EB 100%);position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;color:#D1D5DB;font-size:32px;font-weight:800;letter-spacing:5px}
      .sfr-banner img{width:100%;height:100%;object-fit:cover;display:block}
      .sfr-av-row{display:flex;align-items:flex-start;justify-content:space-between;padding:0 4px;position:relative;z-index:2}
      .sfr-main-av{width:64px;height:64px;margin-top:-32px;border-radius:50%;border:3.5px solid var(--sfr-bg,#FFF);background:#E5E7EB;box-shadow:none;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;color:#4B5563;flex:none;cursor:pointer}
      .sfr-main-av img{width:100%;height:100%;object-fit:cover}
      .sfr-act-btns{display:flex;gap:7px;margin-top:8px;flex-wrap:nowrap}

      .sfr-info{padding:8px 4px 14px}
      .sfr-name{font-size:16.5px;font-weight:700;color:#111827;letter-spacing:-.2px;display:flex;align-items:center;gap:6px}
      .sfr-handle{font-size:12px;color:#9CA3AF;margin-top:2px;cursor:pointer;display:inline-block}
      .sfr-bio{font-size:12.5px;color:#374151;margin-top:6px;line-height:1.5}
      .sfr-stats-line{display:flex;gap:16px;margin-top:10px;font-size:12px;color:#6B7280}
      .sfr-stats-line b{color:#111827;font-weight:700;margin-right:3px}

      .sfr-fp-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
      .sfr-fp-actions{margin-top:auto;padding-top:16px;display:flex;flex-direction:column;gap:9px}
      .sfr-fp-btn-main{width:100%;background:var(--sfr-accent,#18181B);color:#FFF;border:none;border-radius:12px;padding:11px 0;font-size:13px;font-weight:600;cursor:pointer}
      .sfr-fp-btn-main:active{opacity:.8}
      .sfr-fp-btn-del{width:100%;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:12px;padding:10px 0;font-size:12.5px;font-weight:600;cursor:pointer}
      .sfr-fp-btn-del:active{background:#FEE2E2}

      .sfr-friends-sec{padding:12px 2px 14px;border-top:1px solid #F1F2F4}
      .sfr-sec-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
      .sfr-sec-title{font-size:12px;font-weight:700;color:#111827;letter-spacing:.3px;display:inline-flex;align-items:center;gap:5px}
      .sfr-online-pill{display:flex;align-items:center;gap:5px;font-size:11px;color:#4B5563}
      .sfr-dot{width:6px;height:6px;border-radius:50%;display:inline-block}
      .sfr-h-scroll{display:flex;gap:13px;overflow-x:auto;padding:2px;-webkit-overflow-scrolling:touch;scrollbar-width:none}
      .sfr-h-scroll::-webkit-scrollbar{display:none}
      .sfr-f-item{flex:none;width:54px;display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer}
      .sfr-f-ring{width:48px;height:48px;border-radius:50%;padding:2px;border:1.8px solid #E5E7EB;position:relative;display:flex;align-items:center;justify-content:center}
      .sfr-f-ring.online{border-color:#10B981}
      .sfr-f-av{width:100%;height:100%;border-radius:50%;background:#F3F4F6;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:600;color:#4B5563}
      .sfr-f-av img{width:100%;height:100%;object-fit:cover}
      .sfr-f-badge{position:absolute;right:-2px;bottom:-2px;width:15px;height:15px;border-radius:50%;background:#D1D5DB;color:#FFF;display:flex;align-items:center;justify-content:center;border:2px solid var(--sfr-bg,#FFF)}
      .sfr-f-badge.special{background:var(--sfr-accent,#18181B)}
      .sfr-f-unread{position:absolute;right:-2px;top:-2px;min-width:15px;height:15px;padding:0 4px;border-radius:99px;background:#EF4444;color:#FFF;font-size:9px;font-weight:600;display:flex;align-items:center;justify-content:center;border:1.5px solid #FFF}
      .sfr-f-name{font-size:11px;color:#374151;width:100%;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sfr-add-circle{width:48px;height:48px;border-radius:50%;background:var(--sfr-sub,#F6F7F9);border:1px dashed #D1D5DB;display:flex;align-items:center;justify-content:center;color:#6B7280}

      .sfr-nav{display:flex;border-top:1px solid #F1F2F4;border-bottom:1px solid #F1F2F4;margin-bottom:12px}
      .sfr-nav-item{flex:1;display:flex;align-items:center;justify-content:center;gap:5px;padding:10px 0;font-size:12px;color:#9CA3AF;cursor:pointer;position:relative;font-weight:500}
      .sfr-nav-item.active{color:#111827;font-weight:600}
      .sfr-nav-item.active::after{content:'';position:absolute;bottom:0;left:22%;right:22%;height:2px;background:var(--sfr-accent,#18181B);border-radius:2px}

      .sfr-char-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
      .sfr-char-card{position:relative;aspect-ratio:3/4;border-radius:10px;overflow:hidden;background:#E5E7EB;cursor:pointer}
      .sfr-char-card img{width:100%;height:100%;object-fit:cover;display:block}
      .sfr-char-live{position:absolute;top:6px;left:6px;background:rgba(255,255,255,.94);color:#111827;font-size:9.5px;font-weight:600;padding:2px 6px;border-radius:6px;display:inline-flex;align-items:center;gap:3px}
      .sfr-char-grad{position:absolute;inset:auto 0 0 0;padding:22px 7px 6px;background:linear-gradient(to top,rgba(0,0,0,.72),transparent);color:#FFF}
      .sfr-char-name{font-size:11.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sfr-char-heart{font-size:10px;opacity:.92;margin-top:2px;display:inline-flex;align-items:center;gap:3px}

      .sfr-app-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 10px;padding:6px 2px}
      .sfr-app-item{display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer}
      .sfr-app-icon{width:52px;height:52px;border-radius:15px;background:var(--sfr-sub,#F6F7F9);border:1px solid #ECEEF2;color:#111827;display:flex;align-items:center;justify-content:center;transition:transform .12s,background .15s}
      .sfr-app-item:active .sfr-app-icon{transform:scale(.94);background:#E5E7EB}
      .sfr-app-icon.dashed{border:1px dashed #D1D5DB;color:#9CA3AF;background:transparent}
      .sfr-app-lbl{font-size:11px;color:#374151;font-weight:500;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sfr-app-head{display:flex;align-items:center;gap:8px;margin-bottom:10px}

      .sfr-sub-box{background:var(--sfr-sub,#F6F7F9);border-radius:14px;padding:12px}
      .sfr-swatch-row{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px}
      .sfr-swatch{background:#FFF;border:1.5px solid #ECEEF2;border-radius:12px;padding:9px 4px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer}
      .sfr-swatch.active{border-color:var(--sfr-accent,#18181B)}
      .sfr-swatch-dot{width:22px;height:22px;border-radius:50%;border:1px solid rgba(0,0,0,.06)}
      .sfr-swatch-lbl{font-size:10px;color:#374151;text-align:center;line-height:1.2}
      .sfr-lang-row{display:flex;gap:6px;margin-top:8px}
      .sfr-lang-btn{flex:1;background:#FFF;border:1px solid #E5E7EB;border-radius:9px;padding:7px 0;font-size:11.5px;color:#374151;cursor:pointer;text-align:center;font-weight:500}
      .sfr-lang-btn.active{background:var(--sfr-accent,#18181B);color:#FFF;border-color:var(--sfr-accent,#18181B)}

      .sfr-chat-shell{display:flex;flex-direction:column;height:100%;min-height:470px;flex:1;position:relative;background:#F7F8FA}
      .sfr-chat-bar{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;background:var(--sfr-bg,#FFF);padding:10px 8px;border-bottom:1px solid #ECEEF2;position:relative;z-index:5;flex:none}
      .sfr-bar-btn{background:transparent;border:none;color:#111827;height:32px;display:flex;align-items:center;justify-content:center;cursor:pointer;border-radius:8px}
      .sfr-bar-btn:active{background:#F3F4F6}
      .sfr-bar-center{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;cursor:pointer}
      .sfr-bar-name{font-size:14px;font-weight:600;color:#111827;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sfr-bar-status{font-size:10px;color:#9CA3AF;display:flex;align-items:center;gap:4px;margin-top:2px}

      .sfr-menu-pop{position:absolute;top:48px;right:12px;width:136px;background:#FFF;border:1px solid #E5E7EB;border-radius:12px;padding:5px;box-shadow:0 10px 28px rgba(17,24,39,.12);z-index:20;display:flex;flex-direction:column;gap:2px}
      .sfr-menu-item{background:transparent;border:none;text-align:left;padding:8px 10px;font-size:12px;color:#374151;border-radius:8px;cursor:pointer;font-weight:500}
      .sfr-menu-item:active{background:#F3F4F6}
      .sfr-menu-item.danger{color:#DC2626}

      .sfr-chat-body{flex:1;overflow-y:auto;padding:14px 14px 10px;display:flex;flex-direction:column;gap:11px}
      .sfr-chat-empty{margin:auto;text-align:center;color:#9CA3AF;font-size:11.5px;display:flex;flex-direction:column;align-items:center;gap:8px}
      .sfr-chat-foot{background:var(--sfr-bg,#FFF);border-top:1px solid #ECEEF2;padding:8px 12px 12px;flex:none}
      .sfr-chat-tools{display:flex;gap:6px;margin-bottom:8px}
      .sfr-mini-pill{background:var(--sfr-sub,#F6F7F9);color:#4B5563;border:none;border-radius:99px;padding:5px 11px;font-size:11px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;gap:4px}
      .sfr-mini-pill:active{background:#E5E7EB}
      .sfr-chat-input-bar{display:flex;align-items:center;gap:8px}
      .sfr-chat-inp{flex:1;background:var(--sfr-sub,#F6F7F9);border:1px solid transparent;border-radius:99px;padding:9px 14px;font-size:12.5px;color:#111827;outline:none}
      .sfr-chat-inp:focus{background:#FFF;border-color:#D1D5DB}
      .sfr-chat-send{background:var(--sfr-accent,#18181B);color:#FFF;border:none;border-radius:99px;padding:8px 16px;font-size:12px;font-weight:500;cursor:pointer;flex:none}
      .sfr-chat-send:active{opacity:.75}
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

    // A. 好友个人主页
    if (activeProfileFriendId) {
      const fr = friends.find(x => x.id === activeProfileFriendId);
      if (!fr) { activeProfileFriendId = null; refreshFriendsUI(); return; }
      const meta = onlineMeta.get(fr.id) || { online: false, charName: '' };
      pane.classList.remove('in-chat');

      pane.innerHTML = `
        <div class="sfr-wrap" style="min-height:460px;">
          <div class="sfr-fp-top">
            <button id="sfr_fp_back" class="sfr-pill-btn">${ICONS.back(14)}<span>${T('back')}</span></button>
            <span class="sfr-online-pill">
              <span class="sfr-dot" style="background:${meta.online ? '#10B981' : '#D1D5DB'};"></span>
              <span>${meta.online ? (meta.charName ? `在聊：${meta.charName}` : T('online')) : T('offline')}</span>
            </span>
          </div>

          <div class="sfr-banner">${fr.banner ? `<img src="${fr.banner}">` : '777'}</div>
          <div class="sfr-av-row">
            <div class="sfr-main-av" style="cursor:default;">${avHTML(fr.avatar, fr.name)}</div>
            <div class="sfr-act-btns">
              <button id="sfr_fp_special" class="sfr-pill-btn ${fr.special ? 'active' : ''}">
                ${fr.special ? ICONS.starSolid(11) : ICONS.star(12)}
                <span>${fr.special ? T('specialOn') : T('specialCare')}</span>
              </button>
              <button id="sfr_fp_like" class="sfr-pill-btn">${ICONS.heart(12)}<span>${T('like')}</span></button>
            </div>
          </div>

          <div class="sfr-info">
            <div class="sfr-name">
              <span id="sfr_fp_name"></span>
              <button id="sfr_fp_rename" class="sum-btn-link" style="font-size:11px;color:#9CA3AF;padding:0 4px;">改备注</button>
            </div>
            <div class="sfr-handle" id="sfr_fp_id">@${fr.id}</div>
            <div class="sfr-bio" id="sfr_fp_bio"></div>
            <div class="sfr-stats-line">
              <span><b>${fr.friendsCount || 0}</b>${T('sFriends')}</span>
              <span><b>${fr.charsCount || 0}</b>${T('sChars')}</span>
              <span><b>${fr.likes || 0}</b>${T('sLikes')}</span>
            </div>
          </div>

          <div class="sfr-fp-actions">
            <button id="sfr_fp_sendmsg" class="sfr-fp-btn-main">${T('sendMsg')}</button>
            <button id="sfr_fp_delete" class="sfr-fp-btn-del">${T('delFriend')}</button>
          </div>
        </div>
      `;

      pane.querySelector('#sfr_fp_name').textContent = fr.name;
      pane.querySelector('#sfr_fp_bio').textContent = fr.bio || '对方还没有填写签名';

      doc.getElementById('sfr_fp_back').onclick = () => { activeProfileFriendId = null; refreshFriendsUI(); };
      doc.getElementById('sfr_fp_id').onclick = () => {
        try { win.navigator.clipboard.writeText(fr.id); toast('已复制好友码：' + fr.id); } catch (e) {}
      };
      doc.getElementById('sfr_fp_rename').onclick = () => {
        const next = win.prompt('修改好友备注名：', fr.name);
        if (next && next.trim()) { fr.name = next.trim(); saveFriends(); toast('备注已修改'); refreshFriendsUI(); }
      };
      doc.getElementById('sfr_fp_special').onclick = () => {
        fr.special = !fr.special;
        saveFriends();
        toast(fr.special ? `已将「${fr.name}」设为特别关心（列表置顶）` : '已取消特别关心', 'info');
        refreshFriendsUI();
      };
      doc.getElementById('sfr_fp_like').onclick = () => {
        const conn = conns.get(fr.id);
        if (!conn || !conn.open) { connectToFriend(fr.id); return toast('好友当前离线', 'warning'); }
        conn.send({ type: 'like', name: profile.name });
        fr.likes = (fr.likes || 0) + 1; saveFriends();
        toast(`已赞了 ${fr.name}`); refreshFriendsUI();
      };
      doc.getElementById('sfr_fp_sendmsg').onclick = () => {
        connectToFriend(fr.id);
        activeProfileFriendId = null;
        activeChatFriendId = fr.id;
        showChatMenu = false;
        refreshFriendsUI();
      };
      doc.getElementById('sfr_fp_delete').onclick = () => {
        if (!win.confirm(`确定删除好友「${fr.name}」吗？`)) return;
        friends = friends.filter(x => x.id !== fr.id);
        saveFriends();
        activeProfileFriendId = null;
        toast('已删除好友', 'info');
        refreshFriendsUI();
      };
      return;
    }

    // B. 私聊页（局部更新不打断打字 + 双方头像）
    if (activeChatFriendId) {
      const fr = friends.find(x => x.id === activeChatFriendId);
      if (!fr) { activeChatFriendId = null; showChatMenu = false; refreshFriendsUI(); return; }
      const meta = onlineMeta.get(fr.id) || { online: false, charName: '' };
      fr.unread = 0; saveFriends();
      pane.classList.add('in-chat');

      const existingShell = pane.querySelector('.sfr-chat-shell');
      const isSameChat = existingShell && existingShell.dataset.fid === fr.id;

      if (!isSameChat) {
        pane.innerHTML = `
          <div class="sfr-chat-shell" data-fid="${fr.id}">
            <div class="sfr-chat-bar">
              <button id="sum_fr_back" class="sfr-bar-btn">${ICONS.back(19)}</button>
              <div id="sum_fr_bar_profile" class="sfr-bar-center" title="查看好友主页">
                <div id="sum_chat_fname" class="sfr-bar-name"></div>
                <div class="sfr-bar-status">
                  <span id="sum_chat_sdot" class="sfr-dot"></span>
                  <span id="sum_chat_stxt"></span>
                </div>
              </div>
              <button id="sum_fr_more_btn" class="sfr-bar-btn">${ICONS.more(18)}</button>
              <div class="sfr-menu-pop" id="sum_fr_menu_pop" style="display:none;">
                <button id="sum_fr_m_rename" class="sfr-menu-item">${T('rename')}</button>
                <button id="sum_fr_m_clear" class="sfr-menu-item">${T('clearChat')}</button>
                <button id="sum_fr_m_del" class="sfr-menu-item danger">${T('delFriend')}</button>
              </div>
            </div>
            <div id="sum_fr_msg_box" class="sfr-chat-body"></div>
            <div class="sfr-chat-foot">
              <div class="sfr-chat-tools">
                <button id="sum_fr_share_floor" class="sfr-mini-pill">${ICONS.book(12)}<span>${T('shareFloor')}</span></button>
                <button id="sum_fr_poke_btn" class="sfr-mini-pill">${ICONS.bell(12)}<span>${T('poke')}</span></button>
                <button id="sum_fr_like_btn" class="sfr-mini-pill">${ICONS.heart(12)}<span>${T('like')}</span></button>
              </div>
              <div class="sfr-chat-input-bar">
                <input id="sum_fr_chat_inp" class="sfr-chat-inp" placeholder="发条耳语...">
                <button id="sum_fr_chat_send" class="sfr-chat-send">${T('send')}</button>
              </div>
            </div>
          </div>
        `;

        doc.getElementById('sum_fr_back').onclick = () => { activeChatFriendId = null; showChatMenu = false; refreshFriendsUI(); };
        doc.getElementById('sum_fr_bar_profile').onclick = () => { activeChatFriendId = null; activeProfileFriendId = fr.id; showChatMenu = false; refreshFriendsUI(); };
        doc.getElementById('sum_fr_more_btn').onclick = (e) => {
          e.stopPropagation();
          showChatMenu = !showChatMenu;
          const pop = doc.getElementById('sum_fr_menu_pop');
          if (pop) pop.style.display = showChatMenu ? 'flex' : 'none';
        };
        doc.getElementById('sum_fr_msg_box').onclick = () => {
          if (showChatMenu) {
            showChatMenu = false;
            const pop = doc.getElementById('sum_fr_menu_pop');
            if (pop) pop.style.display = 'none';
          }
        };
        doc.getElementById('sum_fr_m_rename').onclick = () => {
          showChatMenu = false;
          const next = win.prompt('修改好友备注名：', fr.name);
          if (next && next.trim()) { fr.name = next.trim(); saveFriends(); toast('备注已修改'); }
          refreshFriendsUI();
        };
        doc.getElementById('sum_fr_m_clear').onclick = () => {
          showChatMenu = false;
          if (!win.confirm('确定清空与该好友的本地聊天记录吗？')) return;
          fr.msgs = []; saveFriends(); toast('已清空记录', 'info'); refreshFriendsUI();
        };
        doc.getElementById('sum_fr_m_del').onclick = () => {
          showChatMenu = false;
          if (!win.confirm(`确定删除好友「${fr.name}」吗？`)) return;
          friends = friends.filter(x => x.id !== fr.id); saveFriends();
          activeChatFriendId = null; toast('已删除好友', 'info'); refreshFriendsUI();
        };
        doc.getElementById('sum_fr_like_btn').onclick = () => {
          const conn = conns.get(fr.id);
          if (!conn || !conn.open) { connectToFriend(fr.id); return toast('好友当前离线', 'warning'); }
          conn.send({ type: 'like', name: profile.name });
          fr.likes = (fr.likes || 0) + 1; saveFriends(); toast(`已赞了 ${fr.name}`);
        };
        doc.getElementById('sum_fr_poke_btn').onclick = () => {
          const conn = conns.get(fr.id);
          if (!conn || !conn.open) { connectToFriend(fr.id); return toast('好友当前离线', 'warning'); }
          conn.send({ type: 'poke', name: profile.name }); toast(`已戳了戳 ${fr.name}`);
        };

        const doSend = (type = 'chat', customText = '', customChar = '') => {
          const inp = doc.getElementById('sum_fr_chat_inp');
          const txt = type === 'quote' ? customText : (inp?.value || '').trim();
          if (!txt) return;
          const time = new Date().toTimeString().slice(0, 5);
          const conn = conns.get(fr.id);
          const isOpen = !!(conn && conn.open);
          if (isOpen) conn.send({ type, text: txt, charName: customChar, time, name: profile.name });
          else connectToFriend(fr.id);
          if (!Array.isArray(fr.msgs)) fr.msgs = [];
          fr.msgs.push({ from: 'me', type, text: txt, charName: customChar, time, pending: !isOpen });
          saveFriends();
          if (inp && type === 'chat') { inp.value = ''; inp.focus(); }
          refreshFriendsUI();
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
      }

      const nameEl = doc.getElementById('sum_chat_fname');
      if (nameEl) nameEl.textContent = fr.name;
      const dotEl = doc.getElementById('sum_chat_sdot');
      if (dotEl) dotEl.style.background = meta.online ? '#10B981' : '#D1D5DB';
      const stxtEl = doc.getElementById('sum_chat_stxt');
      if (stxtEl) stxtEl.textContent = meta.online ? (meta.charName ? `在聊：${meta.charName}` : T('online')) : T('offline');
      const popEl = doc.getElementById('sum_fr_menu_pop');
      if (popEl) popEl.style.display = showChatMenu ? 'flex' : 'none';
      const inpEl = doc.getElementById('sum_fr_chat_inp');
      if (inpEl) inpEl.placeholder = meta.online ? '发条耳语...' : '离线留言（上线自动送达）...';

      const msgBox = doc.getElementById('sum_fr_msg_box');
      if (!msgBox) return;
      const wasAtBottom = (msgBox.scrollHeight - msgBox.scrollTop - msgBox.clientHeight) < 60;
      msgBox.innerHTML = '';

      if (!fr.msgs || !fr.msgs.length) {
        msgBox.innerHTML = `<div class="sfr-chat-empty"><span style="opacity:.35;">${ICONS.msgEmpty(24)}</span><span>${T('emptyChat')}</span></div>`;
      } else {
        const meBg = frTheme.accent || '#18181B';
        fr.msgs.forEach(m => {
          const isMe = m.from === 'me';
          const row = doc.createElement('div');
          row.style.cssText = `display:flex;align-items:flex-start;gap:8px;flex-direction:${isMe ? 'row-reverse' : 'row'};width:100%;`;

          const av = doc.createElement('div');
          av.style.cssText = 'width:32px;height:32px;border-radius:50%;background:#E5E7EB;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:#4B5563;flex:none;margin-top:2px;';
          av.innerHTML = isMe ? avHTML(profile.avatar, profile.name) : avHTML(fr.avatar, fr.name);
          const avImg = av.querySelector('img');
          if (avImg) avImg.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';

          const wrap = doc.createElement('div');
          wrap.style.cssText = `display:flex;flex-direction:column;align-items:${isMe ? 'flex-end' : 'flex-start'};max-width:76%;min-width:0;`;

          const bubble = doc.createElement('div');
          if (m.type === 'quote') {
            bubble.style.cssText = `padding:9px 12px;border-radius:14px;font-size:11.5px;line-height:1.5;background:${isMe ? meBg : '#FFFFFF'};color:${isMe ? '#FFF' : '#111827'};border-left:3px solid ${isMe ? 'rgba(255,255,255,.45)' : meBg};box-shadow:0 1px 2px rgba(17,24,39,.04);white-space:pre-wrap;word-break:break-word;`;
            bubble.innerHTML = `<div style="font-size:10px;opacity:.75;margin-bottom:4px;display:inline-flex;align-items:center;gap:4px;">${ICONS.book(11)}<span>${m.charName || '角色'}</span></div><div></div>`;
            bubble.querySelector('div:last-child').textContent = m.text;
          } else {
            bubble.style.cssText = `padding:8px 13px;border-radius:16px;font-size:12.5px;line-height:1.45;background:${isMe ? meBg : '#FFFFFF'};color:${isMe ? '#FFF' : '#111827'};box-shadow:0 1px 2px rgba(17,24,39,.04);white-space:pre-wrap;word-break:break-word;`;
            bubble.textContent = m.text;
          }
          const tEl = doc.createElement('span');
          tEl.style.cssText = 'font-size:9.5px;color:#9CA3AF;margin-top:3px;padding:0 3px;';
          tEl.textContent = m.pending ? `${m.time || ''} · ${T('pending')}` : (m.time || '');

          wrap.appendChild(bubble); wrap.appendChild(tEl);
          row.appendChild(av); row.appendChild(wrap);
          msgBox.appendChild(row);
        });
        if (!isSameChat || wasAtBottom) msgBox.scrollTop = msgBox.scrollHeight;
      }
      return;
    }

    // C. 我的通栏主页
    pane.classList.remove('in-chat');
    const c = getCtx();
    const allChars = (c && Array.isArray(c.characters)) ? c.characters : [];
    const allQuotes = [];
    friends.forEach(f => (f.msgs || []).forEach(m => { if (m.type === 'quote') allQuotes.push({ ...m, friendName: f.name }); }));

    const whisperHTML = latestWhisper ? `
      <div class="sfr-whisper">
        <div class="sfr-whisper-av">${avHTML(latestWhisper.avatar, latestWhisper.name)}</div>
        <div class="sfr-whisper-mid">
          <div class="sfr-whisper-top"><span class="sfr-whisper-name"></span><span class="sfr-whisper-tag">耳语 · ${latestWhisper.time}</span></div>
          <div class="sfr-whisper-txt"></div>
        </div>
        <button id="sfr_whisper_reply" class="sfr-pill-btn">回复</button>
      </div>
    ` : '';

    let subBodyHTML = '';
    if (subTab === 'chars') {
      subBodyHTML = `<div id="sfr_char_grid" class="sfr-char-grid"></div>`;
    } else if (subTab === 'apps') {
      subBodyHTML = activeAppId === 'quotes'
        ? `<div><div class="sfr-app-head"><button id="sfr_app_back" class="sfr-pill-btn" style="padding:4px 10px;">${ICONS.back(13)} ${T('back')}</button><span class="sfr-sec-title">${T('appQuotes')} (${allQuotes.length})</span></div><div id="sfr_quotes_list" class="sum-col"></div></div>`
        : `<div class="sfr-app-grid"><div class="sfr-app-item" id="sfr_open_app_quotes"><div class="sfr-app-icon">${ICONS.book(21)}</div><div class="sfr-app-lbl">${T('appQuotes')}</div></div><div class="sfr-app-item" id="sfr_app_slot_1"><div class="sfr-app-icon dashed">${ICONS.plus(18)}</div><div class="sfr-app-lbl" style="color:#9CA3AF;">${T('appSlot')}</div></div></div>`;
    } else if (subTab === 'room') {
      subBodyHTML = `<div class="sfr-sub-box sum-col"><div class="sfr-sec-top" style="margin-bottom:0;"><span class="sfr-sec-title">${T('roomTitle')}</span><span class="sfr-online-pill"><span class="sfr-dot" style="background:${currentRoomCode ? '#10B981' : '#D1D5DB'};"></span>${currentRoomCode ? T('online') : T('offline')}</span></div>${roomStatusText ? `<div style="font-size:11.5px;color:#6B7280;">${roomStatusText}</div>` : ''}<div class="sum-row"><input id="sfr_room_code_inp" class="sum-input" style="width:82px;flex:none;text-align:center;font-weight:600;background:#FFF;" value="${currentRoomCode || '8866'}" placeholder="房间号"><button id="sfr_room_join_btn" class="sum-btn" style="flex:1;background:var(--sfr-accent,#18181B);">${T('joinRoom')}</button><button id="sfr_room_leave_btn" class="sum-btn sum-btn-soft" style="background:#FFF;border:1px solid #E5E7EB;">${T('leaveRoom')}</button></div></div>`;
    } else if (subTab === 'theme') {
      subBodyHTML = `<div class="sum-col"><div class="sfr-swatch-row">${THEME_PRESETS.map(p => `<div class="sfr-swatch ${frTheme.preset === p.id ? 'active' : ''}" data-preset="${p.id}"><div class="sfr-swatch-dot" style="background:${p.dot};"></div><div class="sfr-swatch-lbl">${p[frTheme.lang] || p.zh}</div></div>`).join('')}</div><div class="sfr-sub-box sum-row" style="justify-content:space-between;"><div style="font-size:12px;font-weight:600;color:#111827;">${T('customColor')}</div><div style="display:flex;align-items:center;gap:6px;"><input id="sfr_color_picker" type="color" value="${frTheme.accent}" style="width:26px;height:26px;border:none;border-radius:8px;cursor:pointer;background:transparent;padding:0;"><button id="sfr_color_reset" class="sfr-pill-btn">${T('reset')}</button></div></div><div class="sfr-sub-box"><div class="sfr-sec-title" style="color:#111827;">${ICONS.globe(13)}<span>${T('langTitle')}</span></div><div class="sfr-lang-row"><div class="sfr-lang-btn ${frTheme.lang === 'zh' ? 'active' : ''}" data-lang="zh">简体中文</div><div class="sfr-lang-btn ${frTheme.lang === 'ja' ? 'active' : ''}" data-lang="ja">日本語</div><div class="sfr-lang-btn ${frTheme.lang === 'en' ? 'active' : ''}" data-lang="en">English</div></div></div></div>`;
    }

    pane.innerHTML = `
      <div class="sfr-wrap">
        ${whisperHTML}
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
            <span><b>${friends.length}</b>${T('sFriends')}</span>
            <span><b>${allChars.length}</b>${T('sChars')}</span>
            <span><b>${profile.likes || 0}</b>${T('sLikes')}</span>
          </div>
          <div id="sfr_edit_panel" class="sfr-sub-box sum-col" style="display:${showEditBox ? 'flex' : 'none'};margin-top:10px;">
            <div class="sum-row">
              <input id="sfr_edit_name" class="sum-input" style="background:#FFF;flex:1;" placeholder="昵称" value="${profile.name.replace(/"/g, '&quot;')}">
              <button id="sfr_up_av_btn" class="sfr-pill-btn">换头像</button>
              <button id="sfr_up_bg_btn" class="sfr-pill-btn">换封面</button>
            </div>
            <input id="sfr_edit_bio" class="sum-input" style="background:#FFF;" placeholder="签名..." value="${profile.bio.replace(/"/g, '&quot;')}">
            <button id="sfr_edit_save" class="sum-btn sum-btn-full" style="background:var(--sfr-accent,#18181B);">保存名片</button>
            <input id="sfr_file_av" type="file" accept="image/*" style="display:none;">
            <input id="sfr_file_bg" type="file" accept="image/*" style="display:none;">
          </div>
        </div>
        <div class="sfr-friends-sec">
          <div class="sfr-sec-top">
            <span class="sfr-sec-title">${T('friendsTitle')}</span>
            <span class="sfr-online-pill"><span class="sfr-dot" style="background:${isPeerOnline ? '#10B981' : '#D1D5DB'};"></span><span>${isPeerOnline ? T('online') : T('offline')}</span></span>
          </div>
          <div id="sfr_friends_row" class="sfr-h-scroll"></div>
          <div id="sfr_add_panel" class="sfr-sub-box sum-row" style="display:${showAddBox ? 'flex' : 'none'};margin-top:10px;">
            <input id="sfr_add_fid" class="sum-input" style="background:#FFF;flex:1.2;" placeholder="好友码 (sum-xxx)">
            <input id="sfr_add_fname" class="sum-input" style="background:#FFF;flex:0.8;" placeholder="备注名">
            <button id="sfr_add_confirm" class="sum-btn sum-btn-sm" style="background:var(--sfr-accent,#18181B);">添加</button>
          </div>
        </div>
        <div class="sfr-nav">
          <div class="sfr-nav-item ${subTab === 'chars' ? 'active' : ''}" data-st="chars">${ICONS.heart(13)}<span>${T('tChars')}</span></div>
          <div class="sfr-nav-item ${subTab === 'apps' ? 'active' : ''}" data-st="apps">${ICONS.grid(13)}<span>${T('tApps')}</span></div>
          <div class="sfr-nav-item ${subTab === 'room' ? 'active' : ''}" data-st="room">${ICONS.users(13)}<span>${T('tRoom')}</span></div>
          <div class="sfr-nav-item ${subTab === 'theme' ? 'active' : ''}" data-st="theme">${ICONS.gear(13)}<span>${T('tTheme')}</span></div>
        </div>
        ${subBodyHTML}
      </div>
    `;

    if (latestWhisper) {
      pane.querySelector('.sfr-whisper-name').textContent = latestWhisper.name;
      pane.querySelector('.sfr-whisper-txt').textContent = latestWhisper.text;
      doc.getElementById('sfr_whisper_reply').onclick = () => { activeChatFriendId = latestWhisper.fid; connectToFriend(latestWhisper.fid); refreshFriendsUI(); };
    }
    doc.getElementById('sfr_prof_name').textContent = profile.name;
    doc.getElementById('sfr_prof_bio').textContent = profile.bio || '';
    const copyId = () => { try { win.navigator.clipboard.writeText(myId); toast('已复制：' + myId); } catch (e) { toast(myId, 'info'); } };
    doc.getElementById('sfr_copy_code_btn').onclick = copyId;
    doc.getElementById('sfr_prof_id').onclick = copyId;
    doc.getElementById('sfr_edit_toggle').onclick = () => { showEditBox = !showEditBox; refreshFriendsUI(); };
    doc.getElementById('sfr_avatar_box').onclick = () => { showEditBox = true; refreshFriendsUI(); win.setTimeout(() => doc.getElementById('sfr_file_av')?.click(), 50); };

    const fAv = doc.getElementById('sfr_file_av'), fBg = doc.getElementById('sfr_file_bg');
    doc.getElementById('sfr_up_av_btn').onclick = () => fAv.click();
    doc.getElementById('sfr_up_bg_btn').onclick = () => fBg.click();
    fAv.onchange = (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      processImage(f, 320, 320, 0.92, true, (u) => { profile.avatar = u; saveProfile(); conns.forEach(cn => sendHello(cn)); toast('高清头像已保存并同步'); refreshFriendsUI(); });
    };
    fBg.onchange = (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      processImage(f, 1080, 450, 0.90, false, (u) => { profile.banner = u; saveProfile(); conns.forEach(cn => sendHello(cn)); toast('高清封面已保存并同步'); refreshFriendsUI(); });
    };
    doc.getElementById('sfr_edit_save').onclick = () => {
      const n = (doc.getElementById('sfr_edit_name').value || '').trim();
      if (n) profile.name = n;
      profile.bio = (doc.getElementById('sfr_edit_bio').value || '').trim();
      saveProfile(); conns.forEach(cn => sendHello(cn)); showEditBox = false; toast('名片已保存'); refreshFriendsUI();
    };

    const fRow = doc.getElementById('sfr_friends_row');
    const sortedFriends = [...friends].sort((a, b) => (b.special ? 1 : 0) - (a.special ? 1 : 0));
    sortedFriends.forEach(f => {
      const meta = onlineMeta.get(f.id) || { online: false };
      const el = doc.createElement('div'); el.className = 'sfr-f-item';
      el.innerHTML = `<div class="sfr-f-ring ${meta.online ? 'online' : ''}"><div class="sfr-f-av">${avHTML(f.avatar, f.name)}</div><span class="sfr-f-badge ${f.special ? 'special' : ''}">${ICONS.starSolid(8)}</span>${f.unread > 0 ? `<span class="sfr-f-unread">${f.unread}</span>` : ''}</div><div class="sfr-f-name"></div>`;
      el.querySelector('.sfr-f-name').textContent = f.name;
      el.onclick = () => { connectToFriend(f.id); activeProfileFriendId = f.id; activeChatFriendId = null; refreshFriendsUI(); };
      fRow.appendChild(el);
    });
    const addEl = doc.createElement('div'); addEl.className = 'sfr-f-item';
    addEl.innerHTML = `<div class="sfr-add-circle">${ICONS.plus(18)}</div><div class="sfr-f-name" style="color:#6B7280;">${T('addFriend')}</div>`;
    addEl.onclick = () => { showAddBox = !showAddBox; refreshFriendsUI(); };
    fRow.appendChild(addEl);
    doc.getElementById('sfr_add_confirm').onclick = () => {
      const fid = (doc.getElementById('sfr_add_fid').value || '').trim();
      const fname = (doc.getElementById('sfr_add_fname').value || '').trim() || fid;
      if (!fid || fid === myId) return toast('请输入有效好友码', 'warning');
      if (!friends.some(x => x.id === fid)) {
        friends.unshift({ id: fid, name: fname, avatar: '', banner: '', bio: '', likes: 0, friendsCount: 0, charsCount: 0, special: false, unread: 0, msgs: [] });
        saveFriends();
      }
      connectToFriend(fid); showAddBox = false; toast(`已添加：${fname}`); refreshFriendsUI();
    };

    pane.querySelectorAll('.sfr-nav-item').forEach(it => { it.onclick = () => { subTab = it.dataset.st; activeAppId = null; refreshFriendsUI(); }; });

    if (subTab === 'chars') {
      const grid = doc.getElementById('sfr_char_grid');
      if (!allChars.length) grid.innerHTML = '<div class="sum-muted" style="grid-column:1/-1;">未检测到角色卡</div>';
      else {
        let bondMap = {};
        try { bondMap = JSON.parse(lsGet('st_toolbox_bond_v1') || '{}'); } catch (e) {}
        allChars.slice(0, 60).forEach((ch, idx) => {
          if (!ch || !ch.name) return;
          const isCur = c && String(c.characterId) === String(idx);
          const b = bondMap[ch.avatar];
          const words = (b && b.words) ? b.words : (ch.chat_size ? Math.round(ch.chat_size / 3.2) : 0);
          const card = doc.createElement('div'); card.className = 'sfr-char-card';
          card.innerHTML = `<img src="${getCharAvatarUrl(ch.avatar)}" onerror="this.src='${getCharFallbackUrl(ch.avatar)}'">${isCur ? `<div class="sfr-char-live">${ICONS.wave(10)}<span>${T('chatting')}</span></div>` : ''}<div class="sfr-char-grad"><div class="sfr-char-name"></div><div class="sfr-char-heart">${ICONS.heart(10)}<span>${fmtHeartCount(words)}</span></div></div>`;
          card.querySelector('.sfr-char-name').textContent = ch.name;
          card.onclick = () => switchChar(idx);
          grid.appendChild(card);
        });
      }
    } else if (subTab === 'apps') {
      if (activeAppId === 'quotes') {
        doc.getElementById('sfr_app_back').onclick = () => { activeAppId = null; refreshFriendsUI(); };
        const qList = doc.getElementById('sfr_quotes_list');
        if (!allQuotes.length) qList.innerHTML = '<div class="sum-muted">还没有分享过剧情片段</div>';
        else allQuotes.reverse().forEach(q => {
          const it = doc.createElement('div');
          it.style.cssText = 'background:var(--sfr-sub,#F6F7F9);border-radius:12px;padding:10px 12px;border-left:3px solid var(--sfr-accent,#18181B);font-size:12px;color:#374151;line-height:1.5;';
          it.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:10.5px;color:#9CA3AF;margin-bottom:4px;"><span>${q.from === 'me' ? '我' : q.friendName} · ${q.charName || '角色'}</span><span>${q.time || ''}</span></div><div style="white-space:pre-wrap;word-break:break-word;"></div>`;
          it.querySelector('div:last-child').textContent = q.text;
          qList.appendChild(it);
        });
      } else {
        doc.getElementById('sfr_open_app_quotes').onclick = () => { activeAppId = 'quotes'; refreshFriendsUI(); };
        doc.getElementById('sfr_app_slot_1').onclick = () => toast('扩展槽已预留，随时可接入新软件', 'info');
      }
    } else if (subTab === 'room') {
      doc.getElementById('sfr_room_join_btn').onclick = () => joinPairingRoom(doc.getElementById('sfr_room_code_inp').value);
      doc.getElementById('sfr_room_leave_btn').onclick = () => leavePairingRoom(false);
    } else if (subTab === 'theme') {
      pane.querySelectorAll('.sfr-swatch').forEach(sw => { sw.onclick = () => { frTheme.preset = sw.dataset.preset; saveTheme(); refreshFriendsUI(); }; });
      doc.getElementById('sfr_color_picker').oninput = (e) => { frTheme.accent = e.target.value; saveTheme(); };
      doc.getElementById('sfr_color_reset').onclick = () => { frTheme.preset = 'snow'; frTheme.accent = '#18181B'; saveTheme(); refreshFriendsUI(); };
      pane.querySelectorAll('.sfr-lang-btn').forEach(lb => { lb.onclick = () => { frTheme.lang = lb.dataset.lang; saveTheme(); refreshFriendsUI(); }; });
    }
  }

  // ========== 6. 挂载「好友」标签页 ==========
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

// ========== Sum好友私聊扩展补丁：URL表情包 + 相册发图 (v1.1) ==========
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_chat_media_v11) return;
  win.__st_sum_chat_media_v11 = true;

  const K_STICKERS = 'st_sum_custom_stickers_v1';
  const lsGet = (k) => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };

  function loadStickers() {
    try { return JSON.parse(lsGet(K_STICKERS) || '[]'); } catch (e) { return []; }
  }
  function saveStickers(arr) {
    lsSet(K_STICKERS, JSON.stringify(arr));
  }

  function compressImg(file, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 380;
        const scale = Math.min(maxSide / img.width, maxSide / img.height, 1);
        const cv = doc.createElement('canvas');
        cv.width = Math.round(img.width * scale);
        cv.height = Math.round(img.height * scale);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/jpeg', 0.68));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function previewImage(src) {
    const old = doc.getElementById('sum_img_preview_ov');
    if (old) old.remove();
    const ov = doc.createElement('div');
    ov.id = 'sum_img_preview_ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:9999999;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;padding:16px;';
    ov.innerHTML = `<img src="${src}" style="max-width:95vw;max-height:88vh;border-radius:10px;object-fit:contain;">`;
    ov.onclick = () => ov.remove();
    doc.body.appendChild(ov);
  }

  function sendImgCode(src) {
    const inp = doc.getElementById('sum_fr_chat_inp');
    const sendBtn = doc.getElementById('sum_fr_chat_send');
    if (inp && sendBtn) {
      inp.value = `[IMG:${src}]`;
      sendBtn.click();
    }
  }

  function renderImagesInChat() {
    const box = doc.getElementById('sum_fr_msg_box');
    if (!box) return;
    box.querySelectorAll('div').forEach(el => {
      if (el.dataset.sumImgParsed === '1' || el.children.length > 0) return;
      const txt = (el.textContent || '').trim();
      const isDataImg = txt.startsWith('[IMG:data:image/') && txt.endsWith(']');
      const isUrlImg = (txt.startsWith('[IMG:http://') || txt.startsWith('[IMG:https://')) && txt.endsWith(']');
      if (!isDataImg && !isUrlImg) return;

      const src = txt.slice(5, -1);
      el.dataset.sumImgParsed = '1';
      el.style.padding = '3px';
      el.style.background = 'transparent';
      el.style.boxShadow = 'none';
      el.innerHTML = '';

      const img = doc.createElement('img');
      img.src = src;
      img.style.cssText = isUrlImg
        ? 'max-width:135px;max-height:135px;border-radius:10px;display:block;object-fit:contain;cursor:pointer;'
        : 'max-width:190px;max-height:220px;border-radius:12px;display:block;object-fit:cover;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.1);';
      img.onclick = () => previewImage(src);
      el.appendChild(img);
    });
  }

  let manageMode = false;

  function renderStickerGrid(grid) {
    const list = loadStickers();
    grid.innerHTML = '';
    if (!list.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:#9CA3AF;font-size:11.5px;padding:18px 0;">暂无表情包，点右上角「+ 添加URL」粘贴图片链接</div>';
      return;
    }
    list.forEach((url, idx) => {
      const cell = doc.createElement('div');
      cell.style.cssText = 'position:relative;aspect-ratio:1/1;background:#FFF;border-radius:10px;overflow:hidden;border:1px solid #E5E7EB;cursor:pointer;display:flex;align-items:center;justify-content:center;';
      cell.innerHTML = `<img src="${url}" style="width:100%;height:100%;object-fit:cover;display:block;">`;
      if (manageMode) {
        const del = doc.createElement('span');
        del.textContent = '✕';
        del.style.cssText = 'position:absolute;top:2px;right:2px;width:18px;height:18px;border-radius:50%;background:rgba(220,38,38,.9);color:#FFF;font-size:11px;display:flex;align-items:center;justify-content:center;';
        cell.appendChild(del);
        cell.onclick = () => {
          const next = loadStickers();
          next.splice(idx, 1);
          saveStickers(next);
          renderStickerGrid(grid);
        };
      } else {
        cell.onclick = () => {
          sendImgCode(url);
          const panel = doc.getElementById('sum_fr_emoji_panel');
          if (panel) panel.style.display = 'none';
        };
      }
      grid.appendChild(cell);
    });
  }

  function injectMediaTools() {
    const tools = doc.querySelector('.sfr-chat-tools');
    if (!tools || doc.getElementById('sum_fr_emoji_btn')) return;
    const foot = doc.querySelector('.sfr-chat-foot');
    if (!foot) return;

    const panel = doc.createElement('div');
    panel.id = 'sum_fr_emoji_panel';
    panel.style.cssText = 'display:none;flex-direction:column;gap:8px;padding:9px;margin-bottom:8px;background:#F3F4F6;border-radius:12px;';
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:11.5px;font-weight:600;color:#374151;">自定义表情包 (URL)</span>
        <div style="display:flex;gap:6px;">
          <button id="sum_st_add_btn" style="background:#18181B;color:#FFF;border:none;border-radius:7px;padding:3px 9px;font-size:11px;cursor:pointer;">+ 添加URL</button>
          <button id="sum_st_mgr_btn" style="background:#FFF;color:#4B5563;border:1px solid #D1D5DB;border-radius:7px;padding:3px 9px;font-size:11px;cursor:pointer;">管理</button>
        </div>
      </div>
      <div id="sum_st_add_box" style="display:none;flex-direction:column;gap:6px;">
        <textarea id="sum_st_url_inp" rows="2" placeholder="粘贴表情包图片链接 (https://...)，支持多条换行" style="width:100%;border:1px solid #D1D5DB;border-radius:8px;padding:6px 8px;font-size:11.5px;outline:none;background:#FFF;color:#111827;box-sizing:border-box;"></textarea>
        <button id="sum_st_save_btn" style="background:#18181B;color:#FFF;border:none;border-radius:8px;padding:6px 0;font-size:11.5px;font-weight:500;cursor:pointer;">保存到表情包</button>
      </div>
      <div id="sum_st_grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-height:155px;overflow-y:auto;"></div>
    `;
    foot.insertBefore(panel, tools);

    const grid = panel.querySelector('#sum_st_grid');
    const addBox = panel.querySelector('#sum_st_add_box');
    const urlInp = panel.querySelector('#sum_st_url_inp');
    const mgrBtn = panel.querySelector('#sum_st_mgr_btn');

    panel.querySelector('#sum_st_add_btn').onclick = () => {
      addBox.style.display = addBox.style.display === 'none' ? 'flex' : 'none';
      if (addBox.style.display === 'flex') urlInp.focus();
    };
    panel.querySelector('#sum_st_save_btn').onclick = () => {
      const raw = (urlInp.value || '').trim();
      if (!raw) return;
      const urls = raw.split(/[\n,\s]+/).map(s => s.trim()).filter(u => /^https?:\/\//i.test(u));
      if (!urls.length) return win.alert('请输入以 http:// 或 https:// 开头的图片链接');
      const cur = loadStickers();
      const merged = Array.from(new Set([...urls, ...cur]));
      saveStickers(merged);
      urlInp.value = '';
      addBox.style.display = 'none';
      manageMode = false;
      mgrBtn.textContent = '管理';
      renderStickerGrid(grid);
    };
    mgrBtn.onclick = () => {
      manageMode = !manageMode;
      mgrBtn.textContent = manageMode ? '完成' : '管理';
      renderStickerGrid(grid);
    };

    const emBtn = doc.createElement('button');
    emBtn.id = 'sum_fr_emoji_btn';
    emBtn.className = 'sfr-mini-pill';
    emBtn.textContent = '表情';
    emBtn.onclick = () => {
      const open = panel.style.display === 'none';
      panel.style.display = open ? 'flex' : 'none';
      if (open) renderStickerGrid(grid);
    };
    tools.appendChild(emBtn);

    const fileInp = doc.createElement('input');
    fileInp.type = 'file';
    fileInp.accept = 'image/*';
    fileInp.style.display = 'none';
    fileInp.onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      compressImg(f, (dataUrl) => sendImgCode(dataUrl));
      fileInp.value = '';
    };
    foot.appendChild(fileInp);

    const imgBtn = doc.createElement('button');
    imgBtn.id = 'sum_fr_img_btn';
    imgBtn.className = 'sfr-mini-pill';
    imgBtn.textContent = '图片';
    imgBtn.onclick = () => fileInp.click();
    tools.appendChild(imgBtn);
  }

  win.setInterval(() => {
    injectMediaTools();
    renderImagesInChat();
  }, 400);
})();
// ========== Sum好友私聊扩展补丁：Ins DM 合并气泡风 + 左对齐顶栏 + 高清发图 + URL表情包 (v2.2) ==========
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_chat_media_v22) return;
  win.__st_sum_chat_media_v22 = true;

  const K_STICKERS = 'st_sum_custom_stickers_v1';
  const lsGet = (k) => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };
  const loadStickers = () => { try { return JSON.parse(lsGet(K_STICKERS) || '[]'); } catch (e) { return []; } };
  const saveStickers = (arr) => lsSet(K_STICKERS, JSON.stringify(arr));

  // 全套 Ins 极简线框 SVG 图标
  const SVG = {
    cam: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
    img: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="m21 15-3.8-3.8a2 2 0 0 0-2.8 0L6 21"/></svg>`,
    sticker: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/><path d="M10 16s.8 1 2 1c1.3 0 2-1 2-1"/><path d="M8 13h0"/><path d="M16 13h0"/></svg>`,
    plus: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>`,
    send: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`
  };

  // 1. Ins DM 样式（左对齐顶栏 + 合并气泡 + 底部大药丸）
  function injectIgCSS() {
    if (doc.getElementById('sum_fr_ig_v22_css')) return;
    const st = doc.createElement('style');
    st.id = 'sum_fr_ig_v22_css';
    st.textContent = `
      .sfr-chat-shell { background: #FFFFFF !important; }

      /* Ins 左对齐顶栏 */
      .sfr-chat-bar {
        display: flex !important;
        align-items: center !important;
        gap: 6px !important;
        background: rgba(255, 255, 255, 0.96) !important;
        backdrop-filter: blur(14px) !important;
        -webkit-backdrop-filter: blur(14px) !important;
        border-bottom: 1px solid #F2F3F5 !important;
        padding: 8px 10px !important;
      }
      .sfr-bar-center {
        flex: 1 !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 10px !important;
        text-align: left !important;
      }
      #sum_ig_top_av {
        width: 34px; height: 34px; border-radius: 50%;
        background: #E5E7EB; overflow: hidden; flex: none;
        display: flex; align-items: center; justify-content: center;
        font-size: 13px; font-weight: 600; color: #4B5563;
      }
      #sum_ig_top_av img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .sfr-ig-top-meta { display: flex; flex-direction: column; min-width: 0; }
      .sfr-bar-name { font-size: 14.5px !important; font-weight: 700 !important; color: #111827 !important; line-height: 1.25; }
      .sfr-bar-status { font-size: 11px !important; color: #8E8E93 !important; margin-top: 1px !important; }

      /* 消息列表区：紧凑间距，靠组间距区分发言人 */
      #sum_fr_msg_box {
        background: #FFFFFF !important;
        padding: 14px 12px 18px !important;
        gap: 0 !important;
      }
      #sum_fr_msg_box > div.ig-row {
        align-items: flex-end !important;
        gap: 8px !important;
        margin-top: 3px !important;
      }
      #sum_fr_msg_box > div.ig-row.ig-new-group {
        margin-top: 14px !important;
      }
      #sum_fr_msg_box > div.ig-row:first-child {
        margin-top: 0 !important;
      }

      /* 自己这边完全隐藏头像；对方只在每组最后一条左下角显示 28px 小圆头像 */
      #sum_fr_msg_box > div.ig-me > div:first-child { display: none !important; }
      #sum_fr_msg_box > div.ig-them > div:first-child {
        width: 28px !important; height: 28px !important;
        border-radius: 50% !important; margin-top: 0 !important;
        box-shadow: none !important;
      }
      #sum_fr_msg_box > div.ig-them.ig-hide-av > div:first-child {
        visibility: hidden !important;
      }

      /* 气泡基础样式 */
      #sum_fr_msg_box > div.ig-row > div:last-child { max-width: 74% !important; }
      #sum_fr_msg_box > div.ig-row > div:last-child > div:first-child {
        padding: 9px 14px !important;
        font-size: 14px !important;
        line-height: 1.42 !important;
        box-shadow: none !important;
        border-radius: 20px !important;
      }
      #sum_fr_msg_box > div.ig-me > div:last-child > div:first-child {
        background: #262626 !important;
        color: #FFFFFF !important;
      }
      #sum_fr_msg_box > div.ig-them > div:last-child > div:first-child {
        background: #EFEFEF !important;
        color: #111827 !important;
      }

      /* Ins 合并气泡圆角逻辑 */
      #sum_fr_msg_box > div.ig-me.ig-first > div:last-child > div:first-child { border-radius: 20px 20px 5px 20px !important; }
      #sum_fr_msg_box > div.ig-me.ig-mid > div:last-child > div:first-child { border-radius: 20px 5px 5px 20px !important; }
      #sum_fr_msg_box > div.ig-me.ig-last > div:last-child > div:first-child { border-radius: 20px 5px 20px 20px !important; }

      #sum_fr_msg_box > div.ig-them.ig-first > div:last-child > div:first-child { border-radius: 20px 20px 20px 5px !important; }
      #sum_fr_msg_box > div.ig-them.ig-mid > div:last-child > div:first-child { border-radius: 5px 20px 20px 5px !important; }
      #sum_fr_msg_box > div.ig-them.ig-last > div:last-child > div:first-child { border-radius: 5px 20px 20px 20px !important; }

      /* 图片气泡无白边、无底色 */
      #sum_fr_msg_box > div.ig-row > div:last-child > div[data-sum-img-parsed="1"] {
        padding: 0 !important; background: transparent !important;
        border-radius: 14px !important; overflow: hidden !important;
      }

      /* 默认隐藏时间戳，仅保留「待送达」微弱提示 */
      #sum_fr_msg_box > div.ig-row > div:last-child > span {
        display: none !important;
      }
      #sum_fr_msg_box > div.ig-row > div:last-child > span.ig-show-time {
        display: block !important;
        font-size: 9.5px !important;
        color: #A1A1AA !important;
        margin-top: 3px !important;
      }

      /* 底部 Ins 大药丸输入栏 */
      .sfr-chat-foot {
        background: #FFFFFF !important;
        border-top: none !important;
        padding: 6px 12px calc(10px + env(safe-area-inset-bottom, 0px)) !important;
      }
      .sfr-chat-tools {
        display: none !important;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px !important;
        margin-bottom: 10px !important;
        padding: 10px;
        background: #F7F8FA;
        border-radius: 16px;
      }
      .sfr-chat-tools.open { display: grid !important; }
      .sfr-chat-tools .sfr-mini-pill {
        background: #FFFFFF !important; color: #262626 !important;
        border: 1px solid #EFEFEF !important; border-radius: 12px !important;
        padding: 9px 4px !important; font-size: 11.5px !important;
        justify-content: center;
      }
      .sfr-ig-pill {
        display: flex; align-items: center; gap: 6px;
        background: #F2F3F5; border-radius: 99px;
        padding: 4px 6px 4px 5px; width: 100%; box-sizing: border-box;
      }
      .sfr-ig-cam {
        width: 34px; height: 34px; border-radius: 50%;
        background: #262626; color: #FFFFFF; border: none;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; flex: none; padding: 0;
      }
      .sfr-ig-pill .sfr-chat-inp {
        flex: 1; background: transparent !important; border: none !important;
        padding: 7px 4px !important; font-size: 14px !important;
        color: #111827 !important; min-width: 0;
      }
      .sfr-ig-icon {
        width: 32px; height: 32px; border-radius: 50%;
        background: transparent; color: #262626; border: none;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; flex: none; padding: 0;
      }
      #sum_fr_chat_send {
        width: 32px !important; height: 32px !important;
        padding: 0 !important; border-radius: 50% !important;
        background: #262626 !important; color: #FFF !important;
        display: flex !important; align-items: center !important;
        justify-content: center !important; flex: none !important;
      }
    `;
    doc.head.appendChild(st);
  }

  // 2. 高清压缩发图 (1080px / 0.85)
  function compressImgHD(file, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1080;
        const scale = Math.min(maxSide / img.width, maxSide / img.height, 1);
        const cv = doc.createElement('canvas');
        cv.width = Math.round(img.width * scale);
        cv.height = Math.round(img.height * scale);
        const ctx = cv.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function previewImage(src) {
    doc.getElementById('sum_img_preview_ov')?.remove();
    const ov = doc.createElement('div');
    ov.id = 'sum_img_preview_ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:9999999;background:rgba(0,0,0,.9);display:flex;align-items:center;justify-content:center;padding:10px;';
    ov.innerHTML = `<img src="${src}" style="max-width:98vw;max-height:92vh;border-radius:8px;object-fit:contain;">`;
    ov.onclick = () => ov.remove();
    doc.body.appendChild(ov);
  }

  function sendImgCode(src) {
    const inp = doc.getElementById('sum_fr_chat_inp');
    const sendBtn = doc.getElementById('sum_fr_chat_send');
    if (inp && sendBtn) { inp.value = `[IMG:${src}]`; sendBtn.click(); }
  }

  // 3. 连续消息自动合并 + 顶栏头像同步 + 图片渲染
  function enhanceChatMessages() {
    const box = doc.getElementById('sum_fr_msg_box');
    if (!box) return;

    // 图片渲染
    box.querySelectorAll('div').forEach(el => {
      if (el.dataset.sumImgParsed === '1' || el.children.length > 0) return;
      const txt = (el.textContent || '').trim();
      const isDataImg = txt.startsWith('[IMG:data:image/') && txt.endsWith(']');
      const isUrlImg = (txt.startsWith('[IMG:http://') || txt.startsWith('[IMG:https://')) && txt.endsWith(']');
      if (!isDataImg && !isUrlImg) return;
      const src = txt.slice(5, -1);
      el.dataset.sumImgParsed = '1';
      el.innerHTML = '';
      const img = doc.createElement('img');
      img.src = src;
      img.style.cssText = isUrlImg
        ? 'max-width:130px;max-height:130px;border-radius:12px;display:block;object-fit:contain;cursor:pointer;'
        : 'max-width:205px;max-height:255px;border-radius:14px;display:block;object-fit:cover;cursor:pointer;';
      img.onclick = () => previewImage(src);
      el.appendChild(img);
    });

    // 连续消息合并分组
    const rows = Array.from(box.children).filter(el => !el.classList.contains('sfr-chat-empty'));
    let friendAvHTML = '';
    rows.forEach((row, i) => {
      const isMe = row.style.flexDirection === 'row-reverse';
      if (!isMe && !friendAvHTML && row.firstElementChild) {
        friendAvHTML = row.firstElementChild.innerHTML;
      }
      const prevMe = i > 0 ? rows[i - 1].style.flexDirection === 'row-reverse' : null;
      const nextMe = i < rows.length - 1 ? rows[i + 1].style.flexDirection === 'row-reverse' : null;
      const samePrev = prevMe === isMe;
      const sameNext = nextMe === isMe;

      row.classList.add('ig-row', isMe ? 'ig-me' : 'ig-them');
      row.classList.remove('ig-first', 'ig-mid', 'ig-last', 'ig-single', 'ig-hide-av', 'ig-new-group');

      if (!samePrev) row.classList.add('ig-new-group');
      if (!samePrev && !sameNext) row.classList.add('ig-single');
      else if (!samePrev && sameNext) { row.classList.add('ig-first', 'ig-hide-av'); }
      else if (samePrev && sameNext) { row.classList.add('ig-mid', 'ig-hide-av'); }
      else { row.classList.add('ig-last'); }

      // 仅在「待送达」时显示微弱时间提示，其余隐藏保持极简合并感
      const tEl = row.lastElementChild?.querySelector('span');
      if (tEl) {
        const isPending = (tEl.textContent || '').includes('待送达') || (tEl.textContent || '').includes('Pending');
        tEl.classList.toggle('ig-show-time', isPending && !sameNext);
      }
    });

    // 同步顶栏头像
    const topAv = doc.getElementById('sum_ig_top_av');
    if (topAv) {
      if (friendAvHTML) topAv.innerHTML = friendAvHTML;
      else if (!topAv.innerHTML) {
        const fn = doc.getElementById('sum_chat_fname')?.textContent || '友';
        topAv.innerHTML = `<span>${fn.slice(0, 1)}</span>`;
      }
    }
  }

  // 4. 改造顶栏和底栏（Ins 结构）
  let manageMode = false;
  function renderStickerGrid(grid) {
    const list = loadStickers();
    grid.innerHTML = '';
    if (!list.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:#8E8E93;font-size:11.5px;padding:18px 0;">暂无表情包，点右上角「+ 添加URL」</div>';
      return;
    }
    list.forEach((url, idx) => {
      const cell = doc.createElement('div');
      cell.style.cssText = 'position:relative;aspect-ratio:1/1;background:#FFF;border-radius:10px;overflow:hidden;border:1px solid #EFEFEF;cursor:pointer;';
      cell.innerHTML = `<img src="${url}" style="width:100%;height:100%;object-fit:cover;display:block;">`;
      if (manageMode) {
        const del = doc.createElement('span');
        del.textContent = '✕';
        del.style.cssText = 'position:absolute;top:2px;right:2px;width:18px;height:18px;border-radius:50%;background:rgba(0,0,0,.78);color:#FFF;font-size:10px;display:flex;align-items:center;justify-content:center;';
        cell.appendChild(del);
        cell.onclick = () => {
          const next = loadStickers(); next.splice(idx, 1); saveStickers(next); renderStickerGrid(grid);
        };
      } else {
        cell.onclick = () => {
          sendImgCode(url);
          const panel = doc.getElementById('sum_fr_emoji_panel');
          if (panel) panel.style.display = 'none';
        };
      }
      grid.appendChild(cell);
    });
  }

  function mountIgLayout() {
    injectIgCSS();

    // 顶栏改造：左对齐头像 + 名字/状态
    const barCenter = doc.getElementById('sum_fr_bar_profile');
    if (barCenter && !doc.getElementById('sum_ig_top_av')) {
      const av = doc.createElement('div');
      av.id = 'sum_ig_top_av';
      const metaWrap = doc.createElement('div');
      metaWrap.className = 'sfr-ig-top-meta';
      while (barCenter.firstChild) metaWrap.appendChild(barCenter.firstChild);
      barCenter.appendChild(av);
      barCenter.appendChild(metaWrap);
    }

    // 底栏改造：Ins 大药丸
    const tools = doc.querySelector('.sfr-chat-tools');
    const inputBar = doc.querySelector('.sfr-chat-input-bar');
    const foot = doc.querySelector('.sfr-chat-foot');
    const inp = doc.getElementById('sum_fr_chat_inp');
    const sendBtn = doc.getElementById('sum_fr_chat_send');
    if (!tools || !inputBar || !foot || !inp || !sendBtn || doc.getElementById('sum_ig_pill')) return;

    // 清理旧补丁残留的重复按钮
    tools.querySelectorAll('#sum_fr_emoji_btn, #sum_fr_img_btn').forEach(el => el.remove());

    inp.placeholder = 'Message...';
    sendBtn.innerHTML = SVG.send;

    // URL 表情包面板
    const panel = doc.createElement('div');
    panel.id = 'sum_fr_emoji_panel';
    panel.style.cssText = 'display:none;flex-direction:column;gap:8px;padding:10px;margin-bottom:8px;background:#F7F8FA;border-radius:16px;';
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:11.5px;font-weight:600;color:#262626;">表情包 (URL)</span>
        <div style="display:flex;gap:6px;">
          <button id="sum_st_add_btn" style="background:#262626;color:#FFF;border:none;border-radius:8px;padding:4px 9px;font-size:11px;cursor:pointer;">+ 添加URL</button>
          <button id="sum_st_mgr_btn" style="background:#FFF;color:#52525B;border:1px solid #E5E7EB;border-radius:8px;padding:4px 9px;font-size:11px;cursor:pointer;">管理</button>
        </div>
      </div>
      <div id="sum_st_add_box" style="display:none;flex-direction:column;gap:6px;">
        <textarea id="sum_st_url_inp" rows="2" placeholder="粘贴表情包图片链接 (https://...)，支持多条换行" style="width:100%;border:1px solid #E5E7EB;border-radius:10px;padding:7px 9px;font-size:11.5px;outline:none;background:#FFF;color:#111827;box-sizing:border-box;"></textarea>
        <button id="sum_st_save_btn" style="background:#262626;color:#FFF;border:none;border-radius:10px;padding:7px 0;font-size:11.5px;font-weight:500;cursor:pointer;">保存</button>
      </div>
      <div id="sum_st_grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-height:155px;overflow-y:auto;"></div>
    `;
    foot.insertBefore(panel, tools);

    const grid = panel.querySelector('#sum_st_grid');
    const addBox = panel.querySelector('#sum_st_add_box');
    const urlInp = panel.querySelector('#sum_st_url_inp');
    const mgrBtn = panel.querySelector('#sum_st_mgr_btn');
    panel.querySelector('#sum_st_add_btn').onclick = () => {
      addBox.style.display = addBox.style.display === 'none' ? 'flex' : 'none';
      if (addBox.style.display === 'flex') urlInp.focus();
    };
    panel.querySelector('#sum_st_save_btn').onclick = () => {
      const raw = (urlInp.value || '').trim(); if (!raw) return;
      const urls = raw.split(/[\n,\s]+/).map(s => s.trim()).filter(u => /^https?:\/\//i.test(u));
      if (!urls.length) return win.alert('请输入以 http:// 或 https:// 开头的图片链接');
      saveStickers(Array.from(new Set([...urls, ...loadStickers()])));
      urlInp.value = ''; addBox.style.display = 'none'; manageMode = false; mgrBtn.textContent = '管理';
      renderStickerGrid(grid);
    };
    mgrBtn.onclick = () => { manageMode = !manageMode; mgrBtn.textContent = manageMode ? '完成' : '管理'; renderStickerGrid(grid); };

    // 隐藏相册选图控件
    const fileInp = doc.createElement('input');
    fileInp.type = 'file'; fileInp.accept = 'image/*'; fileInp.style.display = 'none';
    fileInp.onchange = (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      compressImgHD(f, (dataUrl) => sendImgCode(dataUrl));
      fileInp.value = '';
    };
    foot.appendChild(fileInp);

    // 组装 Ins 大药丸
    const pill = doc.createElement('div');
    pill.id = 'sum_ig_pill';
    pill.className = 'sfr-ig-pill';

    const camBtn = doc.createElement('button');
    camBtn.className = 'sfr-ig-cam';
    camBtn.innerHTML = SVG.cam;
    camBtn.onclick = () => fileInp.click();

    const imgBtn = doc.createElement('button');
    imgBtn.className = 'sfr-ig-icon';
    imgBtn.innerHTML = SVG.img;
    imgBtn.onclick = () => fileInp.click();

    const stBtn = doc.createElement('button');
    stBtn.className = 'sfr-ig-icon';
    stBtn.innerHTML = SVG.sticker;
    stBtn.onclick = () => {
      tools.classList.remove('open');
      const open = panel.style.display === 'none';
      panel.style.display = open ? 'flex' : 'none';
      if (open) renderStickerGrid(grid);
    };

    const plusBtn = doc.createElement('button');
    plusBtn.className = 'sfr-ig-icon';
    plusBtn.innerHTML = SVG.plus;
    plusBtn.onclick = () => {
      panel.style.display = 'none';
      tools.classList.toggle('open');
    };

    inputBar.innerHTML = '';
    pill.appendChild(camBtn);
    pill.appendChild(inp);
    pill.appendChild(imgBtn);
    pill.appendChild(stBtn);
    pill.appendChild(plusBtn);
    pill.appendChild(sendBtn);
    inputBar.appendChild(pill);
  }

  win.setInterval(() => {
    mountIgLayout();
    enhanceChatMessages();
  }, 300);
})();
// ========== Ins 底栏动态切换补丁（没字隐发送键 + 打字隐图标 + 间距优化） ==========
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_ig_bar_fix_v1) return;
  win.__st_sum_ig_bar_fix_v1 = true;

  if (!doc.getElementById('sum_ig_bar_fix_css')) {
    const st = doc.createElement('style');
    st.id = 'sum_ig_bar_fix_css';
    st.textContent = `
      .sfr-chat-foot {
        padding: 8px 12px calc(14px + env(safe-area-inset-bottom, 0px)) !important;
      }
      #sum_ig_pill {
        min-height: 44px !important;
        padding: 4px 8px 4px 5px !important;
        gap: 4px !important;
        background: #F2F3F5 !important;
      }
      #sum_ig_pill #sum_fr_chat_inp {
        background: transparent !important;
        border: none !important;
        padding: 6px 6px !important;
        font-size: 14.5px !important;
        line-height: 1.3 !important;
      }
      #sum_ig_pill .sfr-ig-cam {
        width: 34px !important;
        height: 34px !important;
        margin-right: 2px !important;
      }
      #sum_ig_pill .sfr-ig-icon {
        width: 34px !important;
        height: 34px !important;
      }
      #sum_ig_pill.has-text .sfr-ig-icon {
        display: none !important;
      }
      #sum_ig_pill:not(.has-text) #sum_fr_chat_send {
        display: none !important;
      }
      #sum_ig_pill.has-text #sum_fr_chat_send {
        display: flex !important;
        width: 34px !important;
        height: 34px !important;
      }
    `;
    doc.head.appendChild(st);
  }

  function syncPillState() {
    const pill = doc.getElementById('sum_ig_pill');
    const inp = doc.getElementById('sum_fr_chat_inp');
    if (!pill || !inp) return;
    pill.classList.toggle('has-text', inp.value.trim().length > 0);
    if (inp.dataset.igSyncBound !== '1') {
      inp.dataset.igSyncBound = '1';
      inp.addEventListener('input', () => {
        pill.classList.toggle('has-text', inp.value.trim().length > 0);
      });
    }
  }

  win.setInterval(syncPillState, 200);
})();
// ========== Sum私聊全功能设置补丁 v2.0（修复气泡改色 / 聊天壁纸 / 圆角 / 开关 / 导出记录） ==========
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_chat_style_cfg_v2) return;
  win.__st_sum_chat_style_cfg_v2 = true;

  const K_CFG = 'st_sum_chat_style_cfg_v2';
  const K_BG_IMG = 'st_sum_chat_bg_img_v2';
  const DEFAULT_CFG = {
    fontSize: 13,
    radius: 20,
    meBg: '#262626',
    themBg: '#EFEFEF',
    chatBg: '#FFFFFF',
    showTime: false,
    showMyAv: false
  };

  function loadCfg() {
    try { return Object.assign({}, DEFAULT_CFG, JSON.parse(win.localStorage.getItem(K_CFG) || '{}')); }
    catch (e) { return { ...DEFAULT_CFG }; }
  }
  function saveCfg(c) {
    try { win.localStorage.setItem(K_CFG, JSON.stringify(c)); } catch (e) {}
  }
  function getBgImg() {
    try { return win.localStorage.getItem(K_BG_IMG) || ''; } catch (e) { return ''; }
  }
  function setBgImg(url) {
    try {
      if (url) win.localStorage.setItem(K_BG_IMG, url);
      else win.localStorage.removeItem(K_BG_IMG);
    } catch (e) { win.alert('图片太大无法保存，请换一张小一点的图'); }
  }

  function getContrastText(hex) {
    const c = (hex || '#262626').replace('#', '');
    if (c.length !== 6) return '#FFFFFF';
    const r = parseInt(c.slice(0, 2), 16), g = parseInt(c.slice(2, 4), 16), b = parseInt(c.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 165 ? '#111827' : '#FFFFFF';
  }

  let cfg = loadCfg();

  function applyCustomCSS() {
    let st = doc.getElementById('sum_chat_custom_style_v2');
    if (st) st.remove();
    st = doc.createElement('style');
    st.id = 'sum_chat_custom_style_v2';

    const fs = Number(cfg.fontSize) || 13;
    const rad = Number(cfg.radius) || 20;
    const padV = Math.max(6, Math.round(fs * 0.54));
    const padH = Math.max(10, Math.round(fs * 0.92));
    const meTxt = getContrastText(cfg.meBg);
    const themTxt = getContrastText(cfg.themBg);
    const bgImg = getBgImg();

    const bgRule = bgImg
      ? `background: url("${bgImg}") center/cover no-repeat !important;`
      : `background: ${cfg.chatBg || '#FFFFFF'} !important;`;

    st.textContent = `
      body #st_sum_modal #sum_fr_msg_box {
        ${bgRule}
      }
      body #st_sum_modal #sum_fr_msg_box > div.ig-row > div:last-child > div:first-child {
        font-size: ${fs}px !important;
        padding: ${padV}px ${padH}px !important;
        line-height: 1.42 !important;
        border-radius: ${rad}px !important;
      }
      /* 提高优先级彻底压过 Ins 默认色 */
      body #st_sum_modal #sum_fr_msg_box > div.ig-me > div:last-child > div:first-child {
        background: ${cfg.meBg} !important;
        color: ${meTxt} !important;
      }
      body #st_sum_modal #sum_fr_msg_box > div.ig-them > div:last-child > div:first-child {
        background: ${cfg.themBg} !important;
        color: ${themTxt} !important;
      }
      body #st_sum_modal #sum_fr_msg_box > div.ig-row > div:last-child > div[data-sum-img-parsed="1"] {
        padding: 0 !important;
        background: transparent !important;
        border-radius: 14px !important;
      }
      ${cfg.showTime ? `
        body #st_sum_modal #sum_fr_msg_box > div.ig-row > div:last-child > span {
          display: block !important;
          font-size: 9.5px !important;
          color: #9CA3AF !important;
          margin-top: 3px !important;
        }
      ` : ''}
      ${cfg.showMyAv ? `
        body #st_sum_modal #sum_fr_msg_box > div.ig-me > div:first-child {
          display: flex !important;
          width: 28px !important;
          height: 28px !important;
          border-radius: 50% !important;
          margin-top: 0 !important;
        }
        body #st_sum_modal #sum_fr_msg_box > div.ig-me.ig-hide-av > div:first-child {
          visibility: hidden !important;
        }
      ` : ''}
    `;
    doc.head.appendChild(st);
  }
  applyCustomCSS();

  function compressWallpaper(file, cb) {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 900;
        const sc = Math.min(maxSide / img.width, maxSide / img.height, 1);
        const cv = doc.createElement('canvas');
        cv.width = Math.round(img.width * sc);
        cv.height = Math.round(img.height * sc);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/jpeg', 0.72));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }

  const ME_PRESETS = ['#262626', '#3B82F6', '#EC4899', '#10B981', '#8B5CF6', '#D6CCC2'];
  const THEM_PRESETS = ['#EFEFEF', '#F5F3EF', '#EFF6FF', '#FDF2F8', '#ECFDF5', '#FFFFFF'];
  const BG_PRESETS = ['#FFFFFF', '#F4F5F7', '#FAF8F5', '#FFF7FA', '#F2F7F4'];

  function openStyleSheet() {
    const modal = doc.getElementById('st_sum_modal');
    if (!modal) return;
    doc.getElementById('sum_style_sheet_ov')?.remove();

    const hasBgImg = !!getBgImg();
    const ov = doc.createElement('div');
    ov.id = 'sum_style_sheet_ov';
    ov.style.cssText = 'position:absolute;inset:0;z-index:99;background:rgba(0,0,0,.4);display:flex;align-items:flex-end;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;';
    ov.innerHTML = `
      <div style="width:100%;max-height:80%;background:#FFF;border-radius:20px 20px 0 0;padding:16px 16px calc(20px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:14px;box-sizing:border-box;overflow-y:auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex:none;">
          <span style="font-size:15.5px;font-weight:700;color:#111827;">聊天外观与设置</span>
          <div style="display:flex;gap:8px;">
            <button id="sum_st_reset" style="background:#F3F4F6;color:#4B5563;border:none;border-radius:99px;padding:5px 11px;font-size:11.5px;cursor:pointer;">重置</button>
            <button id="sum_st_done" style="background:#18181B;color:#FFF;border:none;border-radius:99px;padding:5px 13px;font-size:11.5px;font-weight:600;cursor:pointer;">完成</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;font-size:12.5px;color:#374151;font-weight:600;">
            <span>字体与气泡大小</span><span id="sum_st_fs_val" style="color:#6B7280;">${cfg.fontSize}px</span>
          </div>
          <input id="sum_st_fs_range" type="range" min="11" max="16" step="0.5" value="${cfg.fontSize}" style="width:100%;accent-color:#18181B;">
        </div>

        <div style="display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;font-size:12.5px;color:#374151;font-weight:600;">
            <span>气泡圆角</span><span id="sum_st_rad_val" style="color:#6B7280;">${cfg.radius}px</span>
          </div>
          <input id="sum_st_rad_range" type="range" min="8" max="22" step="1" value="${cfg.radius}" style="width:100%;accent-color:#18181B;">
        </div>

        <div style="display:flex;flex-direction:column;gap:7px;">
          <span style="font-size:12.5px;color:#374151;font-weight:600;">我的气泡颜色</span>
          <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;">
            ${ME_PRESETS.map(c => `<div class="sum-c-dot" data-target="meBg" data-c="${c}" style="width:26px;height:26px;border-radius:50%;background:${c};border:2px solid ${cfg.meBg.toLowerCase() === c.toLowerCase() ? '#111827' : 'rgba(0,0,0,.08)'};cursor:pointer;box-sizing:border-box;"></div>`).join('')}
            <input id="sum_st_me_pick" type="color" value="${cfg.meBg}" style="width:28px;height:28px;border:none;background:transparent;padding:0;cursor:pointer;">
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:7px;">
          <span style="font-size:12.5px;color:#374151;font-weight:600;">对方气泡颜色</span>
          <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;">
            ${THEM_PRESETS.map(c => `<div class="sum-c-dot" data-target="themBg" data-c="${c}" style="width:26px;height:26px;border-radius:50%;background:${c};border:2px solid ${cfg.themBg.toLowerCase() === c.toLowerCase() ? '#111827' : 'rgba(0,0,0,.1)'};cursor:pointer;box-sizing:border-box;"></div>`).join('')}
            <input id="sum_st_them_pick" type="color" value="${cfg.themBg}" style="width:28px;height:28px;border:none;background:transparent;padding:0;cursor:pointer;">
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:7px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:12.5px;color:#374151;font-weight:600;">聊天背景 / 壁纸</span>
            <div style="display:flex;gap:6px;">
              <button id="sum_st_up_bg" style="background:#F3F4F6;color:#111827;border:none;border-radius:8px;padding:4px 9px;font-size:11px;cursor:pointer;">选相册壁纸</button>
              ${hasBgImg ? `<button id="sum_st_del_bg" style="background:#FEF2F2;color:#DC2626;border:none;border-radius:8px;padding:4px 9px;font-size:11px;cursor:pointer;">清除壁纸</button>` : ''}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;">
            ${BG_PRESETS.map(c => `<div class="sum-c-dot" data-target="chatBg" data-c="${c}" style="width:26px;height:26px;border-radius:50%;background:${c};border:2px solid ${!hasBgImg && cfg.chatBg.toLowerCase() === c.toLowerCase() ? '#111827' : 'rgba(0,0,0,.12)'};cursor:pointer;box-sizing:border-box;"></div>`).join('')}
          </div>
          <input id="sum_st_bg_file" type="file" accept="image/*" style="display:none;">
        </div>

        <div style="background:#F7F8FA;border-radius:14px;padding:4px 12px;display:flex;flex-direction:column;">
          <label style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #ECEEF2;font-size:13px;color:#111827;cursor:pointer;">
            <span>显示每条消息时间</span>
            <input id="sum_st_sw_time" type="checkbox" ${cfg.showTime ? 'checked' : ''} style="width:18px;height:18px;accent-color:#18181B;">
          </label>
          <label style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;font-size:13px;color:#111827;cursor:pointer;">
            <span>显示我方头像</span>
            <input id="sum_st_sw_av" type="checkbox" ${cfg.showMyAv ? 'checked' : ''} style="width:18px;height:18px;accent-color:#18181B;">
          </label>
        </div>

        <button id="sum_st_export" style="width:100%;background:#F3F4F6;color:#111827;border:none;border-radius:12px;padding:10px 0;font-size:12.5px;font-weight:600;cursor:pointer;">一键复制当前聊天记录</button>
      </div>
    `;
    modal.appendChild(ov);

    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#sum_st_done').onclick = () => ov.remove();
    ov.querySelector('#sum_st_reset').onclick = () => {
      cfg = { ...DEFAULT_CFG };
      setBgImg('');
      saveCfg(cfg); applyCustomCSS(); openStyleSheet();
    };

    ov.querySelector('#sum_st_fs_range').oninput = (e) => {
      cfg.fontSize = Number(e.target.value);
      ov.querySelector('#sum_st_fs_val').textContent = `${cfg.fontSize}px`;
      saveCfg(cfg); applyCustomCSS();
    };
    ov.querySelector('#sum_st_rad_range').oninput = (e) => {
      cfg.radius = Number(e.target.value);
      ov.querySelector('#sum_st_rad_val').textContent = `${cfg.radius}px`;
      saveCfg(cfg); applyCustomCSS();
    };

    ov.querySelectorAll('.sum-c-dot').forEach(dot => {
      dot.onclick = () => {
        const t = dot.dataset.target;
        if (t === 'chatBg') setBgImg('');
        cfg[t] = dot.dataset.c;
        saveCfg(cfg); applyCustomCSS(); openStyleSheet();
      };
    });
    ov.querySelector('#sum_st_me_pick').oninput = (e) => { cfg.meBg = e.target.value; saveCfg(cfg); applyCustomCSS(); };
    ov.querySelector('#sum_st_them_pick').oninput = (e) => { cfg.themBg = e.target.value; saveCfg(cfg); applyCustomCSS(); };

    const bgFile = ov.querySelector('#sum_st_bg_file');
    ov.querySelector('#sum_st_up_bg').onclick = () => bgFile.click();
    bgFile.onchange = (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      compressWallpaper(f, (u) => { setBgImg(u); applyCustomCSS(); openStyleSheet(); });
    };
    const delBg = ov.querySelector('#sum_st_del_bg');
    if (delBg) delBg.onclick = () => { setBgImg(''); applyCustomCSS(); openStyleSheet(); };

    ov.querySelector('#sum_st_sw_time').onchange = (e) => { cfg.showTime = e.target.checked; saveCfg(cfg); applyCustomCSS(); };
    ov.querySelector('#sum_st_sw_av').onchange = (e) => { cfg.showMyAv = e.target.checked; saveCfg(cfg); applyCustomCSS(); };

    ov.querySelector('#sum_st_export').onclick = () => {
      const box = doc.getElementById('sum_fr_msg_box');
      const fname = doc.getElementById('sum_chat_fname')?.textContent || '好友';
      if (!box) return;
      const lines = [];
      Array.from(box.children).forEach(r => {
        if (r.classList.contains('sfr-chat-empty')) return;
        const who = r.classList.contains('ig-me') ? '我' : fname;
        const bbl = r.lastElementChild?.firstElementChild;
        const txt = bbl?.dataset.sumImgParsed === '1' ? '[图片]' : (bbl?.textContent || '').trim();
        if (txt) lines.push(`${who}: ${txt}`);
      });
      const out = lines.join('\n') || '暂无聊天记录';
      try { win.navigator.clipboard.writeText(out); win.alert(`已复制 ${lines.length} 条聊天记录`); }
      catch (e) { win.prompt('请手动全选复制：', out); }
    };
  }

  // 在私聊右上角「⋯」菜单注入入口，并确保样式始终在最底端生效
  win.setInterval(() => {
    const pop = doc.getElementById('sum_fr_menu_pop');
    if (pop && !doc.getElementById('sum_fr_m_style_v2')) {
      doc.getElementById('sum_fr_m_style')?.remove();
      const btn = doc.createElement('button');
      btn.id = 'sum_fr_m_style_v2';
      btn.className = 'sfr-menu-item';
      btn.textContent = '聊天外观与设置';
      btn.onclick = () => { pop.style.display = 'none'; openStyleSheet(); };
      pop.insertBefore(btn, pop.firstChild);
    }
  }, 300);
})();
// 修复：恢复 Ins 连续消息合并圆角（不被外观设置覆盖）
(function () {
  const doc = (window.parent || window).document;
  if (doc.getElementById('sum_ig_merge_fix_v1')) return;
  const st = doc.createElement('style');
  st.id = 'sum_ig_merge_fix_v1';
  st.textContent = `
    body #st_sum_modal #sum_fr_msg_box > div.ig-me.ig-first > div:last-child > div:first-child { border-radius: 20px 20px 5px 20px !important; }
    body #st_sum_modal #sum_fr_msg_box > div.ig-me.ig-mid > div:last-child > div:first-child { border-radius: 20px 5px 5px 20px !important; }
    body #st_sum_modal #sum_fr_msg_box > div.ig-me.ig-last > div:last-child > div:first-child { border-radius: 20px 5px 20px 20px !important; }
    body #st_sum_modal #sum_fr_msg_box > div.ig-them.ig-first > div:last-child > div:first-child { border-radius: 20px 20px 20px 5px !important; }
    body #st_sum_modal #sum_fr_msg_box > div.ig-them.ig-mid > div:last-child > div:first-child { border-radius: 5px 20px 20px 5px !important; }
    body #st_sum_modal #sum_fr_msg_box > div.ig-them.ig-last > div:last-child > div:first-child { border-radius: 5px 20px 20px 20px !important; }
  `;
  doc.head.appendChild(st);
})();
// ========== Sum私聊增强补丁 v2.3：长图高清修复 + 引用 / 撤回 / 删除 ==========
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_msg_actions_v23) return;
  win.__st_sum_msg_actions_v23 = true;

  const K_DEL = 'st_sum_deleted_msgs_v1';
  let deletedSet = new Set();
  try { deletedSet = new Set(JSON.parse(win.localStorage.getItem(K_DEL) || '[]')); } catch (e) {}
  const saveDel = () => { try { win.localStorage.setItem(K_DEL, JSON.stringify(Array.from(deletedSet).slice(-300))); } catch (e) {} };

  let activeReply = null; // { who, text }

  if (!doc.getElementById('sum_msg_act_css_v23')) {
    const st = doc.createElement('style');
    st.id = 'sum_msg_act_css_v23';
    st.textContent = `
      .sum-reply-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        background: #F4F5F7; border-left: 3px solid #262626; border-radius: 8px;
        padding: 6px 10px; margin-bottom: 8px; font-size: 11.5px; color: #4B5563;
      }
      .sum-reply-quote {
        font-size: 11px; opacity: .78; padding: 4px 8px; margin-bottom: 5px;
        border-left: 2.5px solid currentColor; background: rgba(128,128,128,.12);
        border-radius: 6px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .sum-recalled-tip {
        width: 100%; text-align: center; font-size: 11px; color: #9CA3AF; padding: 4px 0;
      }
      #sum_msg_act_pop {
        position: fixed; inset: 0; z-index: 999999; background: rgba(0,0,0,.32);
        display: flex; align-items: flex-end; justify-content: center;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
      }
      .sum-act-sheet {
        width: 100%; background: #FFF; border-radius: 20px 20px 0 0;
        padding: 14px 16px calc(18px + env(safe-area-inset-bottom, 0px));
        display: flex; flex-direction: column; gap: 8px; box-sizing: border-box;
      }
      .sum-act-btn {
        width: 100%; background: #F4F5F7; color: #111827; border: none; border-radius: 12px;
        padding: 12px 0; font-size: 14px; font-weight: 600; cursor: pointer;
      }
      .sum-act-btn.danger { background: #FEF2F2; color: #DC2626; }
    `;
    doc.head.appendChild(st);
  }

  // 1. 竖屏长截图高清压缩（宽 1080 / 高 2400，文字清晰）
  function compressLongHD(file, cb) {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(1080 / img.width, 2400 / img.height, 1);
        const cv = doc.createElement('canvas');
        cv.width = Math.round(img.width * sc);
        cv.height = Math.round(img.height * sc);
        const ctx = cv.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/jpeg', 0.90));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }

  function sendRaw(text) {
    const inp = doc.getElementById('sum_fr_chat_inp');
    const btn = doc.getElementById('sum_fr_chat_send');
    if (inp && btn) { inp.value = text; btn.click(); }
  }

  function renderReplyBar() {
    const foot = doc.querySelector('.sfr-chat-foot');
    if (!foot) return;
    doc.getElementById('sum_reply_preview')?.remove();
    if (!activeReply) return;
    const bar = doc.createElement('div');
    bar.id = 'sum_reply_preview';
    bar.className = 'sum-reply-bar';
    bar.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">回复 ${activeReply.who}：${activeReply.text}</span><span id="sum_reply_cancel" style="cursor:pointer;padding:0 4px;font-weight:700;">✕</span>`;
    foot.insertBefore(bar, foot.firstChild);
    bar.querySelector('#sum_reply_cancel').onclick = () => { activeReply = null; renderReplyBar(); };
  }

  function openBubbleMenu(row, isMe, rawTxt, msgKey) {
    doc.getElementById('sum_msg_act_pop')?.remove();
    const fname = doc.getElementById('sum_chat_fname')?.textContent || '好友';
    const showTxt = rawTxt.startsWith('[IMG:') ? '[图片]' : rawTxt.replace(/^\[REPLY:[^\]]+\]\n?/, '').slice(0, 36);

    const ov = doc.createElement('div');
    ov.id = 'sum_msg_act_pop';
    ov.innerHTML = `
      <div class="sum-act-sheet">
        <div style="font-size:12px;color:#6B7280;text-align:center;padding:2px 8px 6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${showTxt}</div>
        <button class="sum-act-btn" id="sum_act_reply">引用回复</button>
        ${isMe ? `<button class="sum-act-btn" id="sum_act_recall">撤回消息</button>` : ''}
        <button class="sum-act-btn danger" id="sum_act_del">删除此条消息</button>
        <button class="sum-act-btn" id="sum_act_cancel" style="background:#FFF;color:#6B7280;">取消</button>
      </div>
    `;
    doc.body.appendChild(ov);
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#sum_act_cancel').onclick = () => ov.remove();

    ov.querySelector('#sum_act_reply').onclick = () => {
      activeReply = { who: isMe ? '我' : fname, text: showTxt };
      renderReplyBar();
      ov.remove();
      doc.getElementById('sum_fr_chat_inp')?.focus();
    };

    const recBtn = ov.querySelector('#sum_act_recall');
    if (recBtn) {
      recBtn.onclick = () => {
        ov.remove();
        sendRaw(`[RECALL:${msgKey}]`);
      };
    }

    ov.querySelector('#sum_act_del').onclick = () => {
      deletedSet.add(msgKey);
      saveDel();
      row.style.display = 'none';
      ov.remove();
    };
  }

  // 2. 拦截发送按钮（附带引用前缀）+ 替换高清相册选图
  function hookInputAndImages() {
    const sendBtn = doc.getElementById('sum_fr_chat_send');
    const inp = doc.getElementById('sum_fr_chat_inp');
    if (sendBtn && inp && sendBtn.dataset.replyHooked !== '1') {
      sendBtn.dataset.replyHooked = '1';
      const wrapReply = () => {
        if (activeReply && inp.value.trim() && !inp.value.startsWith('[RECALL:')) {
          const safeWho = activeReply.who.replace(/[|\]]/g, '');
          const safeTxt = activeReply.text.replace(/[|\]]/g, '');
          inp.value = `[REPLY:${safeWho}|${safeTxt}]\n${inp.value}`;
          activeReply = null;
          renderReplyBar();
        }
      };
      sendBtn.addEventListener('click', wrapReply, true);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') wrapReply(); }, true);
    }

    // 接管相册选图，强制走高清长图压缩
    const fileInp = doc.querySelector('.sfr-chat-foot input[type="file"]');
    if (fileInp && fileInp.dataset.hdFixed !== '1') {
      fileInp.dataset.hdFixed = '1';
      fileInp.onchange = (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        compressLongHD(f, (dataUrl) => sendRaw(`[IMG:${dataUrl}]`));
        fileInp.value = '';
      };
    }
  }

  // 3. 解析撤回指令、渲染引用块、绑定点击菜单
  function processBubbles() {
    const box = doc.getElementById('sum_fr_msg_box');
    if (!box) return;
    const rows = Array.from(box.children).filter(el => !el.classList.contains('sfr-chat-empty'));
    const recalledKeys = new Set();

    // 第一遍：收集所有 [RECALL:key] 指令并隐藏指令本身
    rows.forEach(row => {
      const bbl = row.lastElementChild?.firstElementChild;
      if (!bbl) return;
      const txt = (bbl.dataset.rawTxt || bbl.textContent || '').trim();
      if (txt.startsWith('[RECALL:') && txt.endsWith(']')) {
        recalledKeys.add(txt.slice(8, -1));
        row.style.display = 'none';
      }
    });

    // 第二遍：应用删除、撤回、引用渲染，并绑定点击事件
    rows.forEach((row, idx) => {
      const bbl = row.lastElementChild?.firstElementChild;
      if (!bbl || row.style.display === 'none') return;
      const isMe = row.style.flexDirection === 'row-reverse';
      const timeStr = (row.lastElementChild?.querySelector('span')?.textContent || '').slice(0, 5);
      if (!bbl.dataset.rawTxt) {
        bbl.dataset.rawTxt = bbl.dataset.sumImgParsed === '1' ? '[IMG:image]' : (bbl.textContent || '').trim();
      }
      const raw = bbl.dataset.rawTxt;
      const msgKey = `${isMe ? '1' : '0'}_${timeStr}_${raw.slice(0, 12)}`;

      if (deletedSet.has(msgKey)) {
        row.style.display = 'none';
        return;
      }
      if (recalledKeys.has(msgKey)) {
        if (row.dataset.recalledDone !== '1') {
          row.dataset.recalledDone = '1';
          row.innerHTML = `<div class="sum-recalled-tip">${isMe ? '你' : '对方'}撤回了一条消息</div>`;
        }
        return;
      }

      // 渲染引用格式 [REPLY:人|内容]\n正文
      if (raw.startsWith('[REPLY:') && bbl.dataset.replyRendered !== '1') {
        const endIdx = raw.indexOf(']');
        if (endIdx > 7) {
          const [qWho, qTxt] = raw.slice(7, endIdx).split('|');
          const bodyTxt = raw.slice(endIdx + 1).replace(/^\n/, '');
          bbl.dataset.replyRendered = '1';
          bbl.innerHTML = `<div class="sum-reply-quote"></div><div style="white-space:pre-wrap;word-break:break-word;"></div>`;
          bbl.querySelector('.sum-reply-quote').textContent = `${qWho || ''}：${qTxt || ''}`;
          bbl.querySelector('div:last-child').textContent = bodyTxt;
        }
      }

      // 点击气泡弹出操作菜单（图片点开是预览，长按或点气泡边缘可操作）
      if (bbl.dataset.actBound !== '1') {
        bbl.dataset.actBound = '1';
        bbl.addEventListener('click', (e) => {
          if (e.target.tagName === 'IMG' || e.target.tagName === 'BUTTON') return;
          openBubbleMenu(row, isMe, raw, msgKey);
        });
      }
    });
  }

  win.setInterval(() => {
    hookInputAndImages();
    processBubbles();
  }, 300);
})();
// ========== Sum私聊防闪烁补丁（微任务即时同步渲染，消除 0.3s 闪屏） ==========
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_anti_flicker_v1) return;
  win.__st_sum_anti_flicker_v1 = true;

  let patching = false;

  function instantFix(box) {
    if (!box || patching) return;
    patching = true;
    try {
      const rows = Array.from(box.children).filter(el => !el.classList.contains('sfr-chat-empty'));
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const isMe = row.style.flexDirection === 'row-reverse';
        const prevMe = i > 0 ? rows[i - 1].style.flexDirection === 'row-reverse' : null;
        const nextMe = i < rows.length - 1 ? rows[i + 1].style.flexDirection === 'row-reverse' : null;
        const samePrev = prevMe === isMe;
        const sameNext = nextMe === isMe;

        // 1. 瞬间补齐 Ins 合并气泡类名（不给浏览器画旧样式的机会）
        row.classList.add('ig-row', isMe ? 'ig-me' : 'ig-them');
        row.classList.remove('ig-first', 'ig-mid', 'ig-last', 'ig-single', 'ig-hide-av', 'ig-new-group');
        if (!samePrev) row.classList.add('ig-new-group');
        if (!samePrev && !sameNext) row.classList.add('ig-single');
        else if (!samePrev && sameNext) row.classList.add('ig-first', 'ig-hide-av');
        else if (samePrev && sameNext) row.classList.add('ig-mid', 'ig-hide-av');
        else row.classList.add('ig-last');

        // 2. 瞬间处理时间戳显示
        const tEl = row.lastElementChild?.querySelector('span');
        if (tEl) {
          const isPending = (tEl.textContent || '').includes('待送达') || (tEl.textContent || '').includes('Pending');
          tEl.classList.toggle('ig-show-time', isPending && !sameNext);
        }

        // 3. 瞬间隐藏撤回指令 & 把 [IMG:...] 转成图片，防止闪出代码文字
        const bbl = row.lastElementChild?.firstElementChild;
        if (bbl && bbl.dataset.sumImgParsed !== '1' && bbl.children.length === 0) {
          const txt = (bbl.textContent || '').trim();
          if (txt.startsWith('[RECALL:') && txt.endsWith(']')) {
            row.style.display = 'none';
          } else {
            const isDataImg = txt.startsWith('[IMG:data:image/') && txt.endsWith(']');
            const isUrlImg = (txt.startsWith('[IMG:http://') || txt.startsWith('[IMG:https://')) && txt.endsWith(']');
            if (isDataImg || isUrlImg) {
              const src = txt.slice(5, -1);
              bbl.dataset.sumImgParsed = '1';
              bbl.innerHTML = '';
              const img = doc.createElement('img');
              img.src = src;
              img.style.cssText = isUrlImg
                ? 'max-width:130px;max-height:130px;border-radius:12px;display:block;object-fit:contain;cursor:pointer;'
                : 'max-width:205px;max-height:255px;border-radius:14px;display:block;object-fit:cover;cursor:pointer;';
              img.onclick = () => {
                doc.getElementById('sum_img_preview_ov')?.remove();
                const ov = doc.createElement('div');
                ov.id = 'sum_img_preview_ov';
                ov.style.cssText = 'position:fixed;inset:0;z-index:9999999;background:rgba(0,0,0,.9);display:flex;align-items:center;justify-content:center;padding:10px;';
                ov.innerHTML = `<img src="${src}" style="max-width:98vw;max-height:92vh;border-radius:8px;object-fit:contain;">`;
                ov.onclick = () => ov.remove();
                doc.body.appendChild(ov);
              };
              bbl.appendChild(img);
            }
          }
        }
      }
    } finally {
      patching = false;
    }
  }

  // 监听消息容器，DOM 一变动立刻在绘制前拦截修好
  win.setInterval(() => {
    const box = doc.getElementById('sum_fr_msg_box');
    if (!box || box.dataset.antiFlickerBound === '1') return;
    box.dataset.antiFlickerBound = '1';
    instantFix(box);
    const mo = new MutationObserver(() => instantFix(box));
    mo.observe(box, { childList: true });
  }, 250);
})();
// ==========================================================================
// 👥💬 【Sum工具箱独立模块：play.js v4.2（内置TURN穿墙中继 / 修复刷新假死离线 / 秒连同步版）】
// 📌 把这段替换掉 play.js 最前面第一个模块（即 // ========== Sum好友私聊扩展补丁 之前的部分）
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_friends_v42) return;
  win.__st_sum_friends_v42 = true;

  const K_MY_ID = 'st_sum_friend_myid_v1';
  const K_PROFILE = 'st_sum_friend_profile_v3';
  const K_FRIENDS = 'st_sum_friends_list_v1';
  const K_THEME = 'st_sum_fr_theme_v31';

  // 穿墙配置：内置多个 STUN + 免费 TURN 中继节点，解决手机流量/不同WiFi无法连线问题
  const PEER_CONFIG = {
    debug: 1,
    pingInterval: 5000,
    config: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun.cloudflare.com:3478' },
        {
          urls: 'turn:openrelay.metered.ca:80',
          username: 'openrelayproject',
          credential: 'openrelayproject'
        },
        {
          urls: 'turn:openrelay.metered.ca:443',
          username: 'openrelayproject',
          credential: 'openrelayproject'
        },
        {
          urls: 'turn:openrelay.metered.ca:443?transport=tcp',
          username: 'openrelayproject',
          credential: 'openrelayproject'
        }
      ]
    }
  };

  const svg = (path, size = 14, fill = 'none', sw = 1.75) =>
    `<svg class="sfr-svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;

  const ICONS = {
    heart: (s = 13) => svg('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>', s),
    grid: (s = 13) => svg('<rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/>', s),
    users: (s = 13) => svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', s),
    gear: (s = 13) => svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l-.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>', s),
    back: (s = 18) => svg('<path d="m15 18-6-6 6-6"/>', s, 'none', 1.9),
    more: (s = 17) => svg('<circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/><circle cx="5" cy="12" r="1.2" fill="currentColor"/>', s, 'none', 1.6),
    plus: (s = 18) => svg('<path d="M5 12h14"/><path d="M12 5v14"/>', s, 'none', 1.6),
    book: (s = 12) => svg('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>', s),
    bell: (s = 12) => svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>', s),
    globe: (s = 13) => svg('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>', s),
    star: (s = 12) => svg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', s),
    starSolid: (s = 8) => svg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', s, 'currentColor', 1.2),
    wave: (s = 10) => svg('<path d="M6 10v4"/><path d="M10 6v12"/><path d="M14 8v8"/><path d="M18 11v2"/>', s, 'none', 2.2),
    msgEmpty: (s = 22) => svg('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>', s, 'none', 1.4)
  };

  const toast = (msg, type = 'success') => {
    if (win.toastr && win.toastr[type]) win.toastr[type](msg, 'Sum好友联机');
    else win.alert(msg);
  };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;
  const lsGet = (k) => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); return true; } catch (e) { return false; } };

  // IndexedDB 持久化
  const FR_DB_NAME = 'ST_Sum_Friends_DB_v1';
  const FR_STORE = 'kv';
  function openFrDB() {
    return new Promise((res, rej) => {
      if (!win.indexedDB) return rej(new Error('no idb'));
      const req = win.indexedDB.open(FR_DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(FR_STORE)) db.createObjectStore(FR_STORE, { keyPath: 'k' });
      };
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
  }
  async function idbGet(k) {
    try {
      const db = await openFrDB();
      return await new Promise((res) => {
        const req = db.transaction(FR_STORE, 'readonly').objectStore(FR_STORE).get(k);
        req.onsuccess = () => res(req.result ? req.result.v : null);
        req.onerror = () => res(null);
      });
    } catch (e) { return null; }
  }
  async function idbSet(k, v) {
    try {
      const db = await openFrDB();
      await new Promise((res, rej) => {
        const tx = db.transaction(FR_STORE, 'readwrite');
        tx.objectStore(FR_STORE).put({ k, v });
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
      });
    } catch (e) {}
  }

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
    { id: 'snow', bg: '#FFFFFF', sub: '#F6F7F9', dot: '#E5E7EB', zh: '雪白', ja: 'スノーホワイト', en: 'Snow' },
    { id: 'oat', bg: '#FCFBF8', sub: '#F4F1EA', dot: '#E5DEC9', zh: '燕麦', ja: 'オートミール', en: 'Oatmeal' },
    { id: 'silver', bg: '#F8F9FB', sub: '#EEF0F4', dot: '#CBD5E1', zh: '冷银', ja: 'クールシルバー', en: 'Silver' },
    { id: 'pink', bg: '#FFFBFD', sub: '#F8EFF3', dot: '#F0D9E0', zh: '雾粉', ja: 'ミスティピンク', en: 'Pink' },
    { id: 'sage', bg: '#F9FCFA', sub: '#EDF3EF', dot: '#CFE0D5', zh: '鼠尾草', ja: 'セージグリーン', en: 'Sage' }
  ];

  const I18N = {
    zh: {
      tChars: '角色', tApps: 'App', tRoom: '房间', tTheme: '主题',
      copyId: '复制ID', editProf: '编辑资料', addFriend: '添加好友',
      friendsTitle: '好友 · FRIENDS', chatting: '在聊中',
      sFriends: '好友', sChars: '角色', sLikes: '获赞',
      online: '在线', offline: '离线', pending: '待送达',
      roomTitle: '在线配对房间', joinRoom: '进入房间', leaveRoom: '退室',
      customColor: '自定义气泡主色', reset: '重置', langTitle: '语言设置 · LANGUAGE',
      shareFloor: '分享最新楼', poke: '戳一戳', like: '点赞', send: '发送',
      emptyChat: '暂无消息，发条耳语吧（支持离线留言）',
      rename: '修改备注', clearChat: '清空聊天记录', delFriend: '删除好友',
      appQuotes: '剧情墙', appSlot: '待添加',
      specialCare: '特别关心', specialOn: '已特别关心', sendMsg: '发信息', back: '返回'
    },
    ja: {
      tChars: 'いいね', tApps: 'App', tRoom: 'ルーム', tTheme: 'テーマ',
      copyId: 'IDコピー', editProf: 'プロフィール編集', addFriend: '友達追加',
      friendsTitle: '好友 · FRIENDS', chatting: '再生中',
      sFriends: '友達', sChars: 'キャラ', sLikes: 'いいね',
      online: 'オンライン', offline: 'オフライン', pending: '送信待ち',
      roomTitle: 'オンラインペアリングルーム', joinRoom: 'ルームに入る', leaveRoom: '退室',
      customColor: 'カスタム吹き出し色', reset: 'リセット', langTitle: '言語設定 · LANGUAGE',
      shareFloor: '最新を共有', poke: 'つつく', like: 'いいね', send: '送信',
      emptyChat: 'メッセージはありません（オフライン送信可）',
      rename: '名前を変更', clearChat: '履歴を消去', delFriend: '友達を削除',
      appQuotes: 'ストーリー', appSlot: '拡張枠',
      specialCare: 'お気に入り', specialOn: 'お気に入り済', sendMsg: 'メッセージ', back: '戻る'
    },
    en: {
      tChars: 'Chars', tApps: 'Apps', tRoom: 'Room', tTheme: 'Theme',
      copyId: 'Copy ID', editProf: 'Edit Profile', addFriend: 'Add',
      friendsTitle: 'FRIENDS', chatting: 'Active',
      sFriends: 'Friends', sChars: 'Chars', sLikes: 'Likes',
      online: 'Online', offline: 'Offline', pending: 'Pending',
      roomTitle: 'Online Pairing Room', joinRoom: 'Join Room', leaveRoom: 'Leave',
      customColor: 'Custom Bubble Color', reset: 'Reset', langTitle: 'LANGUAGE',
      shareFloor: 'Share Floor', poke: 'Poke', like: 'Like', send: 'Send',
      emptyChat: 'No messages yet (offline queue supported)',
      rename: 'Rename', clearChat: 'Clear Chat', delFriend: 'Delete Friend',
      appQuotes: 'Quotes', appSlot: 'More',
      specialCare: 'Special', specialOn: 'Starred', sendMsg: 'Message', back: 'Back'
    }
  };
  const T = (key) => (I18N[frTheme.lang] || I18N.zh)[key] || key;

  let friends = [];
  try { friends = JSON.parse(lsGet(K_FRIENDS) || '[]'); } catch (e) { friends = []; }

  function saveProfile() {
    lsSet(K_PROFILE, JSON.stringify({ name: profile.name, bio: profile.bio, likes: profile.likes || 0 }));
    lsSet('st_sum_friend_myname_v1', profile.name);
    idbSet('profile_full', profile);
  }
  function saveTheme() { lsSet(K_THEME, JSON.stringify(frTheme)); applyFrThemeVars(); }
  function saveFriends() {
    const full = friends.map(f => ({
      id: f.id, name: f.name, avatar: f.avatar || '', banner: f.banner || '',
      bio: f.bio || '', likes: f.likes || 0, friendsCount: f.friendsCount || 0,
      charsCount: f.charsCount || 0, special: !!f.special, unread: f.unread || 0,
      msgs: (f.msgs || []).slice(-60)
    }));
    idbSet('friends_full', full);
    lsSet(K_FRIENDS, JSON.stringify(full.map(f => ({ ...f, avatar: '', banner: '' }))));
  }

  (async function hydrateFromIDB() {
    const savedProf = await idbGet('profile_full');
    if (savedProf && typeof savedProf === 'object') profile = Object.assign(profile, savedProf);
    const savedFriends = await idbGet('friends_full');
    if (Array.isArray(savedFriends) && savedFriends.length) friends = savedFriends;
    refreshFriendsUI();
    conns.forEach(c => sendHello(c));
  })();

  function processImage(file, maxW, maxH, quality, squareCrop, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const cv = doc.createElement('canvas');
        const ctx = cv.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        if (squareCrop) {
          const side = Math.min(img.width, img.height);
          const out = Math.min(maxW, side);
          cv.width = out; cv.height = out;
          ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, out, out);
        } else {
          const scale = Math.min(maxW / img.width, maxH / img.height, 1);
          cv.width = Math.round(img.width * scale);
          cv.height = Math.round(img.height * scale);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
        }
        cb(cv.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  // 把大图压缩到 25KB 以内，防止撑爆 WebRTC 数据通道
  function shrinkForWire(dataUrl, maxW, maxH, q = 0.65) {
    return new Promise((resolve) => {
      if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return resolve('');
      if (dataUrl.length < 25000) return resolve(dataUrl);
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(maxW / img.width, maxH / img.height, 1);
        const cv = doc.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * sc));
        cv.height = Math.max(1, Math.round(img.height * sc));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        resolve(cv.toDataURL('image/jpeg', q));
      };
      img.onerror = () => resolve('');
      img.src = dataUrl;
    });
  }

  // ========== 2. PeerJS 穿墙联机核心 ==========
  let peer = null, roomHostPeer = null;
  let isPeerOnline = false;
  let currentRoomCode = '';
  let roomStatusText = '';
  const conns = new Map();
  const onlineMeta = new Map();

  let activeChatFriendId = null;
  let activeProfileFriendId = null;
  let showChatMenu = false;
  let subTab = 'chars';
  let activeAppId = null;
  let showAddBox = false;
  let showEditBox = false;
  let latestWhisper = null;

  function getCurCharName() { const c = getCtx(); return (c && c.name2) ? c.name2 : ''; }
  function getMyCharsCount() { const c = getCtx(); return (c && Array.isArray(c.characters)) ? c.characters.length : 0; }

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
    sc.onerror = () => { isPeerOnline = false; refreshFriendsUI(); };
    doc.head.appendChild(sc);
  }

  async function sendHello(conn) {
    if (!conn || !conn.open) return;
    const basePack = {
      type: 'hello',
      name: profile.name,
      bio: profile.bio,
      avatar: '',
      banner: '',
      likes: profile.likes || 0,
      friendsCount: friends.length,
      charsCount: getMyCharsCount(),
      charName: getCurCharName()
    };
    // 第一步：先秒发轻量文字握手包，确保对方 100% 瞬间亮起绿灯
    try { conn.send(basePack); } catch (e) {}
    // 第二步：异步把头像和封面压小后再同步过去，绝不阻塞或撑断通道
    if (profile.avatar || profile.banner) {
      const [safeAv, safeBg] = await Promise.all([
        shrinkForWire(profile.avatar, 140, 140, 0.7),
        shrinkForWire(profile.banner, 420, 180, 0.6)
      ]);
      if (conn.open && (safeAv || safeBg)) {
        try { conn.send({ ...basePack, avatar: safeAv, banner: safeBg }); } catch (e) {}
      }
    }
  }

  function sendStatusPing(conn) {
    if (!conn || !conn.open) return;
    try { conn.send({ type: 'status', charName: getCurCharName() }); } catch (e) {}
  }

  function flushPendingMsgs(fid, conn) {
    const fr = friends.find(x => x.id === fid);
    if (!fr || !Array.isArray(fr.msgs) || !conn || !conn.open) return;
    let sentCnt = 0;
    fr.msgs.forEach(m => {
      if (m.from === 'me' && m.pending) {
        try {
          conn.send({ type: m.type || 'chat', text: m.text, charName: m.charName || '', time: m.time, name: profile.name });
          m.pending = false;
          sentCnt++;
        } catch (e) {}
      }
    });
    if (sentCnt > 0) {
      saveFriends();
      toast(`已自动补发 ${sentCnt} 条离线消息给 ${fr.name}`, 'info');
      refreshFriendsUI();
    }
  }

  function setupConn(conn) {
    if (!conn || !conn.peer) return;
    const fid = conn.peer;
    conn.on('open', () => {
      const wasOnline = onlineMeta.get(fid)?.online;
      conns.set(fid, conn);
      onlineMeta.set(fid, { online: true, charName: onlineMeta.get(fid)?.charName || '' });
      sendHello(conn);
      flushPendingMsgs(fid, conn);
      const fr = friends.find(x => x.id === fid);
      if (fr && fr.special && !wasOnline) toast(`★ 特别关心「${fr.name}」上线了`, 'info');
      if (currentRoomCode) roomStatusText = `已连接房间【${currentRoomCode}】`;
      refreshFriendsUI();
    });
    conn.on('data', (data) => {
      if (!data || typeof data !== 'object') return;
      // 只要收到对方任何数据包，立刻确保连接登记为在线！
      conns.set(fid, conn);
      let fr = friends.find(x => x.id === fid);
      if (!fr) {
        fr = {
          id: fid, name: data.name || fid, avatar: data.avatar || '', banner: data.banner || '',
          bio: data.bio || '', likes: data.likes || 0, friendsCount: data.friendsCount || 0,
          charsCount: data.charsCount || 0, special: false, unread: 0, msgs: []
        };
        friends.unshift(fr);
      }
      if (data.type === 'hello') {
        if (data.name && fr.name === fr.id) fr.name = data.name;
        if (typeof data.avatar === 'string' && data.avatar) {
          fr.avatar = data.avatar;
          if (latestWhisper && latestWhisper.fid === fid) latestWhisper.avatar = data.avatar;
        }
        if (typeof data.banner === 'string' && data.banner) fr.banner = data.banner;
        if (data.bio !== undefined) fr.bio = data.bio;
        if (typeof data.likes === 'number') fr.likes = data.likes;
        if (typeof data.friendsCount === 'number') fr.friendsCount = data.friendsCount;
        if (typeof data.charsCount === 'number') fr.charsCount = data.charsCount;
        onlineMeta.set(fid, { online: true, charName: data.charName || '' });
        saveFriends();
        refreshFriendsUI();
        return;
      }
      if (data.type === 'status') {
        onlineMeta.set(fid, { online: true, charName: data.charName || '' });
        if (!data.reply) {
          try { conn.send({ type: 'status', charName: getCurCharName(), reply: true }); } catch (e) {}
        }
        refreshFriendsUI();
        return;
      }
      if (data.type === 'poke') {
        onlineMeta.set(fid, { online: true, charName: onlineMeta.get(fid)?.charName || '' });
        toast(`${fr.special ? '★ ' : ''}${data.name || fr.name} 戳了戳你`, 'info');
        refreshFriendsUI();
        return;
      }
      if (data.type === 'like') {
        onlineMeta.set(fid, { online: true, charName: onlineMeta.get(fid)?.charName || '' });
        profile.likes = (profile.likes || 0) + 1; saveProfile();
        conns.forEach(cn => sendHello(cn));
        toast(`${data.name || fr.name} 赞了你的主页`, 'info'); refreshFriendsUI(); return;
      }
      if (data.type === 'chat' || data.type === 'quote') {
        onlineMeta.set(fid, { online: true, charName: onlineMeta.get(fid)?.charName || '' });
        const time = data.time || new Date().toTimeString().slice(0, 5);
        const msgObj = { from: 'them', type: data.type, text: data.text || '', charName: data.charName || '', time };
        if (!Array.isArray(fr.msgs)) fr.msgs = [];
        fr.msgs.push(msgObj);
        latestWhisper = { fid, name: fr.name, avatar: fr.avatar || '', text: data.type === 'quote' ? `[分享剧情] ${msgObj.text.slice(0, 22)}` : msgObj.text, time: '刚刚' };
        if (activeChatFriendId !== fid || !doc.getElementById('st_sum_modal'))
