// ==========================================================================
// 👥💬 【Sum工具箱独立模块：play.js v3.0（日系主页UI + 真实好友联机 + 剧情墙 + 同步头像）】
// 📌 用法：直接覆盖你插件仓库里的 play.js，提交后在酒馆更新扩展并刷新即可
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_friends_v30) return;
  win.__st_sum_friends_v30 = true;

  const K_MY_ID = 'st_sum_friend_myid_v1';
  const K_PROFILE = 'st_sum_friend_profile_v3';
  const K_FRIENDS = 'st_sum_friends_list_v1';
  const K_LOGS = 'st_sum_friend_logs_v3';

  const toast = (msg, type = 'success') => {
    if (win.toastr && win.toastr[type]) win.toastr[type](msg, 'Sum好友联机');
    else win.alert(msg);
  };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;
  const lsGet = (k) => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };

  // ========== 1. 个人名片与好友数据 ==========
  let myId = lsGet(K_MY_ID);
  if (!myId) {
    myId = `sum-${Math.random().toString(36).slice(2, 8)}`;
    lsSet(K_MY_ID, myId);
  }

  let profile = {
    name: lsGet('st_sum_friend_myname_v1') || '酒馆旅人',
    bio: '只需一人。',
    avatar: '',
    banner: '',
    likes: 0
  };
  try {
    const sv = JSON.parse(lsGet(K_PROFILE) || 'null');
    if (sv && typeof sv === 'object') profile = Object.assign(profile, sv);
  } catch (e) {}

  let friends = [];
  try { friends = JSON.parse(lsGet(K_FRIENDS) || '[]'); } catch (e) { friends = []; }

  let interactLogs = [];
  try { interactLogs = JSON.parse(lsGet(K_LOGS) || '[]'); } catch (e) { interactLogs = []; }

  function saveProfile() {
    lsSet(K_PROFILE, JSON.stringify(profile));
    lsSet('st_sum_friend_myname_v1', profile.name);
  }
  function saveFriends() {
    const slim = friends.map(f => ({
      id: f.id,
      name: f.name,
      avatar: f.avatar || '',
      bio: f.bio || '',
      unread: f.unread || 0,
      msgs: (f.msgs || []).slice(-50)
    }));
    lsSet(K_FRIENDS, JSON.stringify(slim));
  }
  function addLog(text) {
    interactLogs.unshift({ text, time: new Date().toTimeString().slice(0, 5) });
    if (interactLogs.length > 30) interactLogs = interactLogs.slice(0, 30);
    lsSet(K_LOGS, JSON.stringify(interactLogs));
  }

  // 图片压缩工具（避免超出 localStorage 和 WebRTC 传输限制）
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

  // ========== 2. PeerJS 真实联机引擎 ==========
  let peer = null;
  let peerStatus = '连接节点中...';
  let isPeerOnline = false;
  const conns = new Map();
  const onlineMeta = new Map(); // fid -> { online, charName }

  let activeChatFriendId = null;
  let subTab = 'home'; // home | quotes | likes | theme
  let showAddBox = false;
  let showEditBox = false;
  let latestWhisper = null; // { fid, name, avatar, text, time }

  function getCurCharName() {
    const c = getCtx();
    return (c && c.name2) ? c.name2 : '大厅空闲中';
  }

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
    try {
      conn.send({
        type: 'hello',
        name: profile.name,
        bio: profile.bio,
        avatar: profile.avatar || '',
        charName: getCurCharName()
      });
    } catch (e) {}
  }

  function setupConn(conn) {
    if (!conn || !conn.peer) return;
    const fid = conn.peer;

    conn.on('open', () => {
      conns.set(fid, conn);
      onlineMeta.set(fid, { online: true, charName: '' });
      sendHello(conn);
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
        saveFriends();
        refreshFriendsUI();
        return;
      }

      if (data.type === 'poke') {
        const who = data.name || fr.name;
        addLog(`👉 ${who} 戳了戳你`);
        toast(`👉 ${who} 戳了戳你！`, 'info');
        refreshFriendsUI();
        return;
      }

      if (data.type === 'like') {
        const who = data.name || fr.name;
        profile.likes = (profile.likes || 0) + 1;
        saveProfile();
        addLog(`♡ ${who} 赞了你的主页`);
        toast(`♡ ${who} 赞了你的主页！`, 'info');
        refreshFriendsUI();
        return;
      }

      if (data.type === 'chat' || data.type === 'quote') {
        const time = data.time || new Date().toTimeString().slice(0, 5);
        const msgObj = { from: 'them', type: data.type, text: data.text || '', charName: data.charName || '', time };
        if (!Array.isArray(fr.msgs)) fr.msgs = [];
        fr.msgs.push(msgObj);
        latestWhisper = {
          fid,
          name: fr.name,
          avatar: fr.avatar || '',
          text: data.type === 'quote' ? `[分享剧情] ${msgObj.text.slice(0, 22)}` : msgObj.text,
          time: '刚刚'
        };
        if (activeChatFriendId !== fid || !doc.getElementById('st_sum_modal')) {
          fr.unread = (fr.unread || 0) + 1;
          toast(`💬 ${fr.name}：${latestWhisper.text.slice(0, 26)}`, 'info');
        }
        saveFriends();
        refreshFriendsUI();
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

  function initPeer() {
    loadPeerJS(() => {
      try {
        peer = new win.Peer(myId);
        peer.on('open', () => {
          isPeerOnline = true;
          peerStatus = '在线连线中';
          friends.forEach(f => connectToFriend(f.id));
          refreshFriendsUI();
        });
        peer.on('connection', (conn) => setupConn(conn));
        peer.on('disconnected', () => {
          isPeerOnline = false;
          peerStatus = '断开重连中...';
          refreshFriendsUI();
          win.setTimeout(() => { try { peer.reconnect(); } catch (e) {} }, 3000);
        });
        peer.on('error', (err) => {
          peerStatus = (err && err.type === 'unavailable-id') ? 'ID被其他页占用' : '节点波动';
          refreshFriendsUI();
        });
      } catch (e) { peerStatus = '初始化失败'; }
    });
  }
  initPeer();

  win.setInterval(() => {
    if (!isPeerOnline) return;
    conns.forEach(conn => sendHello(conn));
  }, 15000);

  // ========== 3. 专属日系主页 CSS ==========
  function ensureFrStyles() {
    if (doc.getElementById('st_sum_fr_style_v30')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_fr_style_v30';
    st.textContent = `
      .sfr-wrap{display:flex;flex-direction:column;gap:12px;padding-bottom:6px}
      /* 顶部耳语通知条 */
      .sfr-whisper{background:#FFF;border:1px solid #ECEEF2;border-radius:16px;padding:10px 12px;display:flex;align-items:center;gap:10px;box-shadow:0 2px 8px rgba(17,24,39,.03)}
      .sfr-whisper-av{width:36px;height:36px;border-radius:50%;object-fit:cover;background:#F3F4F6;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:#4B5563;flex:none;overflow:hidden}
      .sfr-whisper-av img{width:100%;height:100%;object-fit:cover}
      .sfr-whisper-mid{min-width:0;flex:1}
      .sfr-whisper-top{display:flex;align-items:center;gap:6px;font-size:12px}
      .sfr-whisper-name{font-weight:600;color:#111827}
      .sfr-whisper-tag{font-size:10.5px;color:#9CA3AF}
      .sfr-whisper-txt{font-size:12px;color:#374151;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sfr-pill-btn{background:#F8F9FA;color:#111827;border:1px solid #E5E7EB;border-radius:99px;padding:5px 12px;font-size:11.5px;font-weight:500;cursor:pointer;white-space:nowrap}
      .sfr-pill-btn:active{background:#E5E7EB}

      /* 主页卡片（横幅 + 重叠头像） */
      .sfr-profile-card{background:#FFF;border-radius:18px;padding:12px;box-shadow:0 1px 3px rgba(17,24,39,.03)}
      .sfr-banner{width:100%;height:104px;border-radius:14px;background:linear-gradient(135deg,#EAECEF 0%,#F7F8FA 50%,#E5E7EB 100%);position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;color:#D1D5DB;font-size:32px;font-weight:800;letter-spacing:4px}
      .sfr-banner img{width:100%;height:100%;object-fit:cover;display:block}
      .sfr-av-row{display:flex;align-items:flex-end;justify-content:space-between;margin-top:-28px;padding:0 6px;position:relative;z-index:2}
      .sfr-main-av{width:62px;height:62px;border-radius:50%;border:3px solid #FFF;background:#E5E7EB;box-shadow:0 4px 12px rgba(17,24,39,.1);overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;color:#4B5563;flex:none;cursor:pointer}
      .sfr-main-av img{width:100%;height:100%;object-fit:cover}
      .sfr-act-btns{display:flex;gap:6px;padding-bottom:2px}

      .sfr-info{padding:10px 6px 4px}
      .sfr-name{font-size:16px;font-weight:700;color:#111827}
      .sfr-handle{font-size:11.5px;color:#9CA3AF;margin-top:2px;cursor:pointer;display:inline-block}
      .sfr-bio{font-size:12.5px;color:#374151;margin-top:6px;line-height:1.45}
      .sfr-stats-line{display:flex;gap:14px;margin-top:10px;font-size:12px;color:#6B7280}
      .sfr-stats-line b{color:#111827;font-weight:700;margin-right:3px}

      /* 好友横向头像栏 */
      .sfr-friends-sec{background:#FFF;border-radius:16px;padding:12px;box-shadow:0 1px 2px rgba(17,24,39,.03)}
      .sfr-sec-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
      .sfr-sec-title{font-size:12px;font-weight:700;color:#111827;letter-spacing:.3px}
      .sfr-online-pill{display:flex;align-items:center;gap:5px;font-size:11px;color:#4B5563}
      .sfr-dot{width:7px;height:7px;border-radius:50%;display:inline-block}
      .sfr-h-scroll{display:flex;gap:12px;overflow-x:auto;padding:2px 2px 4px;-webkit-overflow-scrolling:touch;scrollbar-width:none}
      .sfr-h-scroll::-webkit-scrollbar{display:none}
      .sfr-f-item{flex:none;width:54px;display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer}
      .sfr-f-ring{width:48px;height:48px;border-radius:50%;padding:2px;border:2px solid #E5E7EB;position:relative;display:flex;align-items:center;justify-content:center}
      .sfr-f-ring.online{border-color:#10B981}
      .sfr-f-av{width:100%;height:100%;border-radius:50%;background:#F3F4F6;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:600;color:#4B5563}
      .sfr-f-av img{width:100%;height:100%;object-fit:cover}
      .sfr-f-badge{position:absolute;right:-2px;bottom:-2px;width:16px;height:16px;border-radius:50%;background:#18181B;color:#FFF;font-size:9px;display:flex;align-items:center;justify-content:center;border:2px solid #FFF}
      .sfr-f-unread{position:absolute;right:-2px;top:-2px;min-width:16px;height:16px;padding:0 4px;border-radius:99px;background:#EF4444;color:#FFF;font-size:9.5px;font-weight:600;display:flex;align-items:center;justify-content:center;border:1.5px solid #FFF}
      .sfr-f-name{font-size:11px;color:#374151;width:100%;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sfr-add-circle{width:48px;height:48px;border-radius:50%;background:#F3F4F6;border:1px dashed #D1D5DB;display:flex;align-items:center;justify-content:center;font-size:20px;color:#6B7280}

      /* 底部 4 图标导航栏 */
      .sfr-nav{display:flex;background:#FFF;border-radius:14px;padding:6px 4px;border:1px solid #ECEEF2;margin-top:2px}
      .sfr-nav-item{flex:1;display:flex;align-items:center;justify-content:center;gap:4px;padding:6px 0;font-size:11.5px;color:#9CA3AF;cursor:pointer;position:relative;font-weight:500}
      .sfr-nav-item.active{color:#111827;font-weight:600}
      .sfr-nav-item.active::after{content:'';position:absolute;bottom:0;left:24%;right:24%;height:2px;background:#111827;border-radius:2px}
    `;
    doc.head.appendChild(st);
  }

  function avHTML(av, name) {
    if (av) return `<img src="${av}">`;
    return `<span>${(name || '友').slice(0, 1)}</span>`;
  }

  // ========== 4. 渲染「好友」标签页 ==========
  function refreshFriendsUI() {
    ensureFrStyles();
    const pane = doc.querySelector('#st_sum_modal .sum-pane[data-pane="friends"]');
    if (!pane) return;

    // A. 私聊子界面
    if (activeChatFriendId) {
      const fr = friends.find(x => x.id === activeChatFriendId);
      if (!fr) { activeChatFriendId = null; refreshFriendsUI(); return; }
      const meta = onlineMeta.get(fr.id) || { online: false, charName: '' };
      fr.unread = 0;
      saveFriends();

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
              <button id="sum_fr_like_btn" class="sum-btn sum-btn-soft sum-btn-sm" title="赞TA">♡</button>
              <button id="sum_fr_poke_btn" class="sum-btn sum-btn-soft sum-btn-sm" title="戳一戳">戳</button>
              <button id="sum_fr_share_floor" class="sum-btn sum-btn-soft sum-btn-sm">分享楼</button>
              <button id="sum_fr_del_btn" class="sum-btn-link" style="color:#9CA3AF;padding:2px 4px;" title="删除好友">✕</button>
            </div>
          </div>

          <div id="sum_fr_msg_box" style="flex:1;min-height:230px;max-height:330px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:4px 2px;"></div>

          <div class="sum-row" style="padding-top:6px;border-top:1px solid #F3F4F6;">
            <input id="sum_fr_chat_inp" class="sum-input" placeholder="${meta.online ? '发消息给好友...' : '好友当前离线...'}" style="flex:1;">
            <button id="sum_fr_chat_send" class="sum-btn sum-btn-sm">发送</button>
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
          if (m.type === 'quote') {
            bubble.style.cssText = `max-width:86%;padding:8px 10px;border-radius:12px;font-size:11.5px;line-height:1.5;background:${m.from === 'me' ? '#18181B' : '#F3F4F6'};color:${m.from === 'me' ? '#FFF' : '#111827'};border-left:3px solid ${m.from === 'me' ? '#9CA3AF' : '#18181B'};white-space:pre-wrap;word-break:break-word;`;
            bubble.innerHTML = `<div style="font-size:10px;opacity:.7;margin-bottom:3px;">📖 剧情片段 · ${m.charName || '角色'}</div><div></div>`;
            bubble.querySelector('div:last-child').textContent = m.text;
          } else {
            bubble.style.cssText = `max-width:82%;padding:7px 11px;border-radius:13px;font-size:12.5px;line-height:1.45;background:${m.from === 'me' ? '#18181B' : '#F3F4F6'};color:${m.from === 'me' ? '#FFF' : '#111827'};white-space:pre-wrap;word-break:break-word;`;
            bubble.textContent = m.text;
          }
          const tEl = doc.createElement('span');
          tEl.style.cssText = 'font-size:9.5px;color:#9CA3AF;margin-top:2px;';
          tEl.textContent = m.time || '';
          wrap.appendChild(bubble); wrap.appendChild(tEl);
          msgBox.appendChild(wrap);
        });
        msgBox.scrollTop = msgBox.scrollHeight;
      }

      doc.getElementById('sum_fr_back').onclick = () => { activeChatFriendId = null; refreshFriendsUI(); };
      doc.getElementById('sum_fr_like_btn').onclick = () => {
        const conn = conns.get(fr.id);
        if (!conn || !conn.open) { connectToFriend(fr.id); return toast('好友当前离线', 'warning'); }
        conn.send({ type: 'like', name: profile.name });
        toast(`已赞了 ${fr.name} 的主页 ♡`);
      };
      doc.getElementById('sum_fr_poke_btn').onclick = () => {
        const conn = conns.get(fr.id);
        if (!conn || !conn.open) { connectToFriend(fr.id); return toast('好友当前离线', 'warning'); }
        conn.send({ type: 'poke', name: profile.name });
        toast(`已戳了戳 ${fr.name}`);
      };
      doc.getElementById('sum_fr_del_btn').onclick = () => {
        if (!win.confirm(`确定删除好友「${fr.name}」吗？`)) return;
        friends = friends.filter(x => x.id !== fr.id);
        saveFriends(); activeChatFriendId = null; refreshFriendsUI();
      };

      const doSend = (type = 'chat', customText = '', customChar = '') => {
        const inp = doc.getElementById('sum_fr_chat_inp');
        const txt = type === 'quote' ? customText : (inp?.value || '').trim();
        if (!txt) return;
        const conn = conns.get(fr.id);
        if (!conn || !conn.open) { connectToFriend(fr.id); return toast('好友当前不在线，无法送达', 'warning'); }
        const time = new Date().toTimeString().slice(0, 5);
        conn.send({ type, text: txt, charName: customChar, time, name: profile.name });
        if (!Array.isArray(fr.msgs)) fr.msgs = [];
        fr.msgs.push({ from: 'me', type, text: txt, charName: customChar, time });
        saveFriends();
        if (inp && type === 'chat') inp.value = '';
        refreshFriendsUI();
      };
      doc.getElementById('sum_fr_chat_send').onclick = () => doSend('chat');
      doc.getElementById('sum_fr_chat_inp').onkeydown = (e) => { if (e.key === 'Enter') doSend('chat'); };
      doc.getElementById('sum_fr_share_floor').onclick = () => {
        const c = getCtx();
        if (!c?.chat?.length) return toast('当前没有酒馆聊天记录', 'warning');
        const last = c.chat[c.chat.length - 1];
        const clean = (last.mes || '').replace(/<think>[\s\S]*?<\/think>|<details[\s\S]*?<\/details>|<[^>]+>/gi, '').trim().slice(0, 260);
        if (!clean) return toast('最新楼层内容为空', 'warning');
        doSend('quote', clean + (last.mes.length > 260 ? '...' : ''), last.name || c.name2 || '角色');
      };
      return;
    }

    // B. 日系主页主界面
    const onlineCnt = Array.from(onlineMeta.values()).filter(x => x.online).length;
    const allQuotes = [];
    friends.forEach(f => (f.msgs || []).forEach(m => {
      if (m.type === 'quote') allQuotes.push({ ...m, friendName: f.name, fid: f.id });
    }));

    const whisperHTML = latestWhisper ? `
      <div class="sfr-whisper">
        <div class="sfr-whisper-av">${avHTML(latestWhisper.avatar, latestWhisper.name)}</div>
        <div class="sfr-whisper-mid">
          <div class="sfr-whisper-top">
            <span class="sfr-whisper-name"></span>
            <span class="sfr-whisper-tag">耳语消息 · ${latestWhisper.time}</span>
          </div>
          <div class="sfr-whisper-txt"></div>
        </div>
        <button id="sfr_whisper_reply" class="sfr-pill-btn">回复</button>
      </div>
    ` : `
      <div class="sfr-whisper" style="padding:9px 12px;">
        <div class="sfr-whisper-av" style="width:30px;height:30px;font-size:12px;">✦</div>
        <div class="sfr-whisper-mid">
          <div class="sfr-whisper-top"><span class="sfr-whisper-name">耳语信箱</span><span class="sfr-whisper-tag">实时同步</span></div>
          <div class="sfr-whisper-txt" style="color:#9CA3AF;">${isPeerOnline ? `已连线 · 当前 ${onlineCnt} 位好友在线` : peerStatus}</div>
        </div>
        <button id="sfr_quick_refresh" class="sfr-pill-btn">刷新</button>
      </div>
    `;

    let bodySectionHTML = '';
    if (subTab === 'home') {
      bodySectionHTML = `
        <div class="sfr-profile-card">
          <div class="sfr-banner" id="sfr_banner_box">${profile.banner ? `<img src="${profile.banner}">` : '777'}</div>
          <div class="sfr-av-row">
            <div class="sfr-main-av" id="sfr_avatar_box" title="点击更换头像">${avHTML(profile.avatar, profile.name)}</div>
            <div class="sfr-act-btns">
              <button id="sfr_copy_code_btn" class="sfr-pill-btn">复制好友码</button>
              <button id="sfr_edit_toggle" class="sfr-pill-btn">编辑资料</button>
            </div>
          </div>
          <div class="sfr-info">
            <div class="sfr-name" id="sfr_prof_name"></div>
            <div class="sfr-handle" id="sfr_prof_id" title="点击复制">@${myId}</div>
            <div class="sfr-bio" id="sfr_prof_bio"></div>
            <div class="sfr-stats-line">
              <span><b>${friends.length}</b>好友</span>
              <span><b>${allQuotes.length}</b>剧情分享</span>
              <span><b>${profile.likes || 0}</b>获赞</span>
            </div>
          </div>

          <div id="sfr_edit_panel" class="sum-col" style="display:${showEditBox ? 'flex' : 'none'};margin-top:10px;padding-top:10px;border-top:1px solid #F3F4F6;">
            <div class="sum-row">
              <input id="sfr_edit_name" class="sum-input" placeholder="昵称" value="${profile.name.replace(/"/g, '&quot;')}" style="flex:1;">
              <button id="sfr_up_av_btn" class="sum-btn sum-btn-soft sum-btn-sm">换头像</button>
              <button id="sfr_up_bg_btn" class="sum-btn sum-btn-soft sum-btn-sm">换封面</button>
            </div>
            <input id="sfr_edit_bio" class="sum-input" placeholder="个性签名..." value="${profile.bio.replace(/"/g, '&quot;')}">
            <button id="sfr_edit_save" class="sum-btn sum-btn-full">保存名片</button>
            <input id="sfr_file_av" type="file" accept="image/*" style="display:none;">
            <input id="sfr_file_bg" type="file" accept="image/*" style="display:none;">
          </div>
        </div>

        <div class="sfr-friends-sec">
          <div class="sfr-sec-top">
            <span class="sfr-sec-title">好友 · FRIENDS</span>
            <span class="sfr-online-pill">
              <span class="sfr-dot" style="background:${isPeerOnline ? '#10B981' : '#9CA3AF'};"></span>
              <span>${peerStatus}</span>
            </span>
          </div>
          <div id="sfr_friends_row" class="sfr-h-scroll"></div>
          <div id="sfr_add_panel" class="sum-row" style="display:${showAddBox ? 'flex' : 'none'};margin-top:10px;padding-top:10px;border-top:1px solid #F3F4F6;">
            <input id="sfr_add_fid" class="sum-input" placeholder="好友码 (sum-xxx)" style="flex:1.2;">
            <input id="sfr_add_fname" class="sum-input" placeholder="备注名" style="flex:0.8;">
            <button id="sfr_add_confirm" class="sum-btn sum-btn-sm">添加</button>
          </div>
        </div>
      `;
    } else if (subTab === 'quotes') {
      bodySectionHTML = `
        <div class="sum-card sum-col">
          <div class="sfr-sec-top" style="margin-bottom:4px;">
            <span class="sfr-sec-title">剧情分享墙 (${allQuotes.length})</span>
            <span style="font-size:11px;color:#9CA3AF;">在好友私聊中点「分享楼」收录</span>
          </div>
          <div id="sfr_quotes_list" class="sum-col" style="max-height:290px;overflow-y:auto;"></div>
        </div>
      `;
    } else if (subTab === 'likes') {
      bodySectionHTML = `
        <div class="sum-card sum-col">
          <div class="sfr-sec-top" style="margin-bottom:4px;">
            <span class="sfr-sec-title">互动记录（获赞 ${profile.likes || 0}）</span>
          </div>
          <div id="sfr_logs_list" class="sum-col" style="max-height:290px;overflow-y:auto;"></div>
        </div>
      `;
    } else if (subTab === 'theme') {
      bodySectionHTML = `
        <div class="sum-card sum-col">
          <div class="sfr-sec-title" style="margin-bottom:2px;">联机节点与名片设置</div>
          <div class="sum-row" style="justify-content:space-between;background:#F8F9FA;padding:9px 11px;border-radius:10px;">
            <span style="font-size:12px;color:#374151;">我的好友码：<b>${myId}</b></span>
            <button id="sfr_th_copy" class="sum-btn sum-btn-sm">复制</button>
          </div>
          <div class="sum-row">
            <button id="sfr_th_reconn" class="sum-btn sum-btn-soft" style="flex:1;">重连联机节点</button>
            <button id="sfr_th_clear_img" class="sum-btn sum-btn-soft" style="flex:1;">恢复默认封面</button>
          </div>
        </div>
      `;
    }

    pane.innerHTML = `
      <div class="sfr-wrap">
        ${whisperHTML}
        ${bodySectionHTML}
        <div class="sfr-nav">
          <div class="sfr-nav-item ${subTab === 'likes' ? 'active' : ''}" data-st="likes">♡ 互动</div>
          <div class="sfr-nav-item ${subTab === 'quotes' ? 'active' : ''}" data-st="quotes">⊞ 剧情墙</div>
          <div class="sfr-nav-item ${subTab === 'home' ? 'active' : ''}" data-st="home">◎ 主页</div>
          <div class="sfr-nav-item ${subTab === 'theme' ? 'active' : ''}" data-st="theme">⚙ 设置</div>
        </div>
      </div>
    `;

    // 绑定顶部耳语
    if (latestWhisper) {
      pane.querySelector('.sfr-whisper-name').textContent = latestWhisper.name;
      pane.querySelector('.sfr-whisper-txt').textContent = latestWhisper.text;
      doc.getElementById('sfr_whisper_reply').onclick = () => {
        activeChatFriendId = latestWhisper.fid;
        connectToFriend(latestWhisper.fid);
        refreshFriendsUI();
      };
    } else {
      const rBtn = doc.getElementById('sfr_quick_refresh');
      if (rBtn) rBtn.onclick = () => { friends.forEach(f => connectToFriend(f.id)); toast('正在呼叫在线好友...', 'info'); refreshFriendsUI(); };
    }

    // 底部 4 分栏切换
    pane.querySelectorAll('.sfr-nav-item').forEach(item => {
      item.onclick = () => { subTab = item.dataset.st; refreshFriendsUI(); };
    });

    // 各分栏事件绑定
    if (subTab === 'home') {
      doc.getElementById('sfr_prof_name').textContent = profile.name;
      doc.getElementById('sfr_prof_bio').textContent = profile.bio || '这个人很懒，什么都没写。';

      const copyId = () => {
        try { win.navigator.clipboard.writeText(myId); toast('已复制好友码：' + myId); }
        catch (e) { toast('你的好友码：' + myId, 'info'); }
      };
      doc.getElementById('sfr_copy_code_btn').onclick = copyId;
      doc.getElementById('sfr_prof_id').onclick = copyId;

      doc.getElementById('sfr_edit_toggle').onclick = () => { showEditBox = !showEditBox; refreshFriendsUI(); };
      doc.getElementById('sfr_avatar_box').onclick = () => { showEditBox = true; refreshFriendsUI(); win.setTimeout(() => doc.getElementById('sfr_file_av')?.click(), 50); };

      const fAv = doc.getElementById('sfr_file_av'), fBg = doc.getElementById('sfr_file_bg');
      doc.getElementById('sfr_up_av_btn').onclick = () => fAv.click();
      doc.getElementById('sfr_up_bg_btn').onclick = () => fBg.click();
      fAv.onchange = (e) => {
        const f = e.target.files?.[0]; if (!f) return;
        compressImage(f, 128, 128, 0.8, (url) => {
          profile.avatar = url; saveProfile();
          conns.forEach(c => sendHello(c));
          toast('头像已更新并同步'); refreshFriendsUI();
        });
      };
      fBg.onchange = (e) => {
        const f = e.target.files?.[0]; if (!f) return;
        compressImage(f, 480, 220, 0.78, (url) => {
          profile.banner = url; saveProfile();
          toast('封面已更新'); refreshFriendsUI();
        });
      };
      doc.getElementById('sfr_edit_save').onclick = () => {
        const n = (doc.getElementById('sfr_edit_name').value || '').trim();
        const b = (doc.getElementById('sfr_edit_bio').value || '').trim();
        if (n) profile.name = n;
        profile.bio = b;
        saveProfile();
        conns.forEach(c => sendHello(c));
        showEditBox = false;
        toast('名片已保存'); refreshFriendsUI();
      };

      // 渲染横向好友头像列表
      const fRow = doc.getElementById('sfr_friends_row');
      friends.forEach(f => {
        const meta = onlineMeta.get(f.id) || { online: false, charName: '' };
        const el = doc.createElement('div');
        el.className = 'sfr-f-item';
        el.innerHTML = `
          <div class="sfr-f-ring ${meta.online ? 'online' : ''}">
            <div class="sfr-f-av">${avHTML(f.avatar, f.name)}</div>
            <span class="sfr-f-badge">★</span>
            ${f.unread > 0 ? `<span class="sfr-f-unread">${f.unread}</span>` : ''}
          </div>
          <div class="sfr-f-name"></div>
        `;
        el.querySelector('.sfr-f-name').textContent = f.name;
        el.onclick = () => { connectToFriend(f.id); activeChatFriendId = f.id; refreshFriendsUI(); };
        fRow.appendChild(el);
      });

      const addEl = doc.createElement('div');
      addEl.className = 'sfr-f-item';
      addEl.innerHTML = `<div class="sfr-add-circle">+</div><div class="sfr-f-name" style="color:#6B7280;">添加好友</div>`;
      addEl.onclick = () => { showAddBox = !showAddBox; refreshFriendsUI(); };
      fRow.appendChild(addEl);

      doc.getElementById('sfr_add_confirm').onclick = () => {
        const fid = (doc.getElementById('sfr_add_fid').value || '').trim();
        const fname = (doc.getElementById('sfr_add_fname').value || '').trim() || fid;
        if (!fid) return toast('请输入好友码', 'warning');
        if (fid === myId) return toast('不能加自己哦', 'warning');
        if (friends.some(x => x.id === fid)) return toast('已在好友列表中', 'info');
        friends.unshift({ id: fid, name: fname, avatar: '', bio: '', unread: 0, msgs: [] });
        saveFriends(); connectToFriend(fid); showAddBox = false;
        toast(`已添加好友：${fname}`); refreshFriendsUI();
      };
    } else if (subTab === 'quotes') {
      const qList = doc.getElementById('sfr_quotes_list');
      if (!allQuotes.length) {
        qList.innerHTML = '<div class="sum-muted">还没有分享过剧情片段</div>';
      } else {
        allQuotes.reverse().forEach(q => {
          const it = doc.createElement('div');
          it.style.cssText = 'background:#F8F9FA;border-radius:10px;padding:9px 11px;border-left:3px solid #18181B;font-size:12px;color:#374151;line-height:1.5;';
          it.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:10.5px;color:#9CA3AF;margin-bottom:4px;"><span>${q.from === 'me' ? '我分享的' : q.friendName + ' 分享'} · ${q.charName || '角色'}</span><span>${q.time || ''}</span></div><div style="white-space:pre-wrap;word-break:break-word;"></div>`;
          it.querySelector('div:last-child').textContent = q.text;
          qList.appendChild(it);
        });
      }
    } else if (subTab === 'likes') {
      const lList = doc.getElementById('sfr_logs_list');
      if (!interactLogs.length) {
        lList.innerHTML = '<div class="sum-muted">暂无互动记录，去好友聊天里戳一戳或点赞吧</div>';
      } else {
        interactLogs.forEach(lg => {
          const row = doc.createElement('div');
          row.className = 'sum-list-row';
          row.innerHTML = `<span style="font-size:12.5px;color:#374151;"></span><span style="font-size:11px;color:#9CA3AF;">${lg.time}</span>`;
          row.querySelector('span:first-child').textContent = lg.text;
          lList.appendChild(row);
        });
      }
    } else if (subTab === 'theme') {
      doc.getElementById('sfr_th_copy').onclick = () => {
        try { win.navigator.clipboard.writeText(myId); toast('已复制好友码'); } catch (e) { toast(myId, 'info'); }
      };
      doc.getElementById('sfr_th_reconn').onclick = () => {
        try { if (peer) peer.reconnect(); else initPeer(); } catch (e) {}
        friends.forEach(f => connectToFriend(f.id));
        toast('正在重连联机节点...', 'info');
      };
      doc.getElementById('sfr_th_clear_img').onclick = () => {
        profile.banner = ''; saveProfile(); toast('已恢复默认封面', 'info'); subTab = 'home'; refreshFriendsUI();
      };
    }
  }

  // ========== 5. 挂载「好友」标签页到 Sum工具箱 ==========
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
    if (modal && modal.dataset.sumFriendsInjected !== '1') {
      injectFriendsTab(modal);
    }
  }, 300);
})();
