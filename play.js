// ==========================================================================
// 👥💬 【Sum工具箱独立模块：play.js v2.1（修复好友页空白 / 真实好友联机 + 实时私聊 + 分享楼层）】
// 📌 用法：直接覆盖你插件仓库里的 play.js 即可（无需修改 index.js）！
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_friends_v21) return;
  win.__st_sum_friends_v21 = true;

  const K_MY_ID = 'st_sum_friend_myid_v1';
  const K_MY_NAME = 'st_sum_friend_myname_v1';
  const K_FRIENDS = 'st_sum_friends_list_v1';

  const toast = (msg, type = 'success') => {
    if (win.toastr && win.toastr[type]) win.toastr[type](msg, 'Sum好友联机');
    else win.alert(msg);
  };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;
  const lsGet = (k) => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };

  // ========== 1. 个人身份与好友数据 ==========
  let myId = lsGet(K_MY_ID);
  if (!myId) {
    const rand = Math.random().toString(36).slice(2, 8);
    myId = `sum-${rand}`;
    lsSet(K_MY_ID, myId);
  }
  let myName = lsGet(K_MY_NAME) || '酒馆旅人';
  let friends = [];
  try { friends = JSON.parse(lsGet(K_FRIENDS) || '[]'); } catch (e) { friends = []; }

  function saveFriends() {
    const slim = friends.map(f => ({
      id: f.id,
      name: f.name,
      unread: f.unread || 0,
      msgs: (f.msgs || []).slice(-40)
    }));
    lsSet(K_FRIENDS, JSON.stringify(slim));
  }

  // ========== 2. WebRTC (PeerJS) 真实联机引擎 ==========
  let peer = null;
  let peerStatus = '连接联机节点中...';
  let isPeerOnline = false;
  const conns = new Map();       // friendId -> DataConnection
  const onlineMeta = new Map();  // friendId -> { online: true, charName: '' }
  let activeChatFriendId = null; // 当前正在聊天的好友 ID

  function getCurCharName() {
    const c = getCtx();
    return (c && c.name2) ? c.name2 : '大厅空闲中';
  }

  function loadPeerJS(cb) {
    if (win.Peer) return cb();
    if (doc.getElementById('st_sum_peerjs_cdn')) {
      const wait = win.setInterval(() => { if (win.Peer) { win.clearInterval(wait); cb(); } }, 300);
      return;
    }
    const sc = doc.createElement('script');
    sc.id = 'st_sum_peerjs_cdn';
    sc.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
    sc.onload = () => cb();
    sc.onerror = () => {
      peerStatus = '联机组件加载失败，请检查网络';
      refreshFriendsUI();
    };
    doc.head.appendChild(sc);
  }

  function setupConn(conn) {
    if (!conn || !conn.peer) return;
    const fid = conn.peer;

    conn.on('open', () => {
      conns.set(fid, conn);
      onlineMeta.set(fid, { online: true, charName: '' });
      conn.send({ type: 'hello', name: myName, charName: getCurCharName() });
      refreshFriendsUI();
    });

    conn.on('data', (data) => {
      if (!data || typeof data !== 'object') return;
      let fr = friends.find(x => x.id === fid);
      if (!fr) {
        fr = { id: fid, name: data.name || fid, unread: 0, msgs: [] };
        friends.unshift(fr);
      }

      if (data.type === 'hello') {
        if (data.name) fr.name = data.name;
        onlineMeta.set(fid, { online: true, charName: data.charName || '' });
        saveFriends();
        refreshFriendsUI();
        return;
      }

      if (data.type === 'poke') {
        toast(`👉 ${data.name || fr.name} 戳了戳你！`, 'info');
        return;
      }

      if (data.type === 'chat' || data.type === 'quote') {
        const msgObj = {
          from: 'them',
          type: data.type,
          text: data.text || '',
          charName: data.charName || '',
          time: data.time || new Date().toTimeString().slice(0, 5)
        };
        if (!Array.isArray(fr.msgs)) fr.msgs = [];
        fr.msgs.push(msgObj);
        if (activeChatFriendId !== fid || !doc.getElementById('st_sum_modal')) {
          fr.unread = (fr.unread || 0) + 1;
          toast(`💬 ${fr.name}：${data.type === 'quote' ? '[分享了一段酒馆剧情]' : msgObj.text.slice(0, 24)}`, 'info');
        }
        saveFriends();
        refreshFriendsUI();
      }
    });

    conn.on('close', () => {
      conns.delete(fid);
      onlineMeta.set(fid, { online: false, charName: '' });
      refreshFriendsUI();
    });

    conn.on('error', () => {
      conns.delete(fid);
      onlineMeta.set(fid, { online: false, charName: '' });
      refreshFriendsUI();
    });
  }

  function connectToFriend(fid) {
    if (!peer || !isPeerOnline || !fid || fid === myId) return;
    if (conns.has(fid) && conns.get(fid).open) return;
    try {
      const conn = peer.connect(fid, { reliable: true });
      setupConn(conn);
    } catch (e) {}
  }

  function initPeer() {
    loadPeerJS(() => {
      try {
        peer = new win.Peer(myId);
        peer.on('open', () => {
          isPeerOnline = true;
          peerStatus = '已连线';
          friends.forEach(f => connectToFriend(f.id));
          refreshFriendsUI();
        });
        peer.on('connection', (conn) => setupConn(conn));
        peer.on('disconnected', () => {
          isPeerOnline = false;
          peerStatus = '已断开，尝试重连...';
          refreshFriendsUI();
          win.setTimeout(() => { try { peer.reconnect(); } catch (e) {} }, 3000);
        });
        peer.on('error', (err) => {
          if (err && err.type === 'unavailable-id') {
            peerStatus = 'ID已被另一标签页占用';
          } else {
            peerStatus = '联机节点波动';
          }
          refreshFriendsUI();
        });
      } catch (e) {
        peerStatus = '初始化失败';
      }
    });
  }
  initPeer();

  // 每 15 秒向在线好友同步一次自己当前在聊的角色
  win.setInterval(() => {
    if (!isPeerOnline) return;
    const chName = getCurCharName();
    conns.forEach(conn => {
      if (conn && conn.open) {
        try { conn.send({ type: 'hello', name: myName, charName: chName }); } catch (e) {}
      }
    });
  }, 15000);

  // ========== 3. 渲染「好友」标签页 UI ==========
  function refreshFriendsUI() {
    const pane = doc.querySelector('#st_sum_modal .sum-pane[data-pane="friends"]');
    if (!pane) return;

    // 1. 聊天子界面
    if (activeChatFriendId) {
      const fr = friends.find(x => x.id === activeChatFriendId);
      if (!fr) { activeChatFriendId = null; refreshFriendsUI(); return; }
      const meta = onlineMeta.get(fr.id) || { online: false, charName: '' };
      fr.unread = 0;
      saveFriends();

      pane.innerHTML = `
        <div class="sum-card sum-col" style="padding:10px 12px;gap:8px;height:100%;">
          <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #F3F4F6;padding-bottom:8px;">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;">
              <button id="sum_fr_back" class="sum-btn sum-btn-soft sum-btn-sm">← 返回</button>
              <div style="min-width:0;">
                <div style="font-size:13px;font-weight:600;color:#111827;display:flex;align-items:center;gap:5px;">
                  <span style="width:7px;height:7px;border-radius:50%;background:${meta.online ? '#10B981' : '#D1D5DB'};display:inline-block;"></span>
                  <span id="sum_chat_fname" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
                </div>
                <div style="font-size:10.5px;color:#9CA3AF;">${meta.online ? (meta.charName ? `正在聊：${meta.charName}` : '在线') : '离线（上线后可收发）'}</div>
              </div>
            </div>
            <button id="sum_fr_share_floor" class="sum-btn sum-btn-soft sum-btn-sm">分享最新楼</button>
          </div>

          <div id="sum_fr_msg_box" style="flex:1;min-height:220px;max-height:320px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:4px 2px;"></div>

          <div class="sum-row" style="padding-top:6px;border-top:1px solid #F3F4F6;">
            <input id="sum_fr_chat_inp" class="sum-input" placeholder="${meta.online ? '发消息给好友...' : '好友当前离线...'}" style="flex:1;">
            <button id="sum_fr_chat_send" class="sum-btn sum-btn-sm">发送</button>
          </div>
        </div>
      `;
      pane.querySelector('#sum_chat_fname').textContent = fr.name;

      const msgBox = doc.getElementById('sum_fr_msg_box');
      if (!fr.msgs || !fr.msgs.length) {
        msgBox.innerHTML = '<div class="sum-muted" style="margin:auto;">暂无聊天记录，打个招呼吧</div>';
      } else {
        fr.msgs.forEach(m => {
          const wrap = doc.createElement('div');
          wrap.style.cssText = `display:flex;flex-direction:column;align-items:${m.from === 'me' ? 'flex-end' : 'flex-start'};`;
          const bubble = doc.createElement('div');
          if (m.type === 'quote') {
            bubble.style.cssText = `max-width:86%;padding:8px 10px;border-radius:12px;font-size:11.5px;line-height:1.5;background:${m.from === 'me' ? '#18181B' : '#F3F4F6'};color:${m.from === 'me' ? '#FFF' : '#111827'};border-left:3px solid ${m.from === 'me' ? '#9CA3AF' : '#18181B'};white-space:pre-wrap;word-break:break-word;`;
            bubble.innerHTML = `<div style="font-size:10px;opacity:.7;margin-bottom:3px;">📖 酒馆剧情片段 · ${m.charName || '角色'}</div><div></div>`;
            bubble.querySelector('div:last-child').textContent = m.text;
          } else {
            bubble.style.cssText = `max-width:82%;padding:7px 11px;border-radius:13px;font-size:12.5px;line-height:1.45;background:${m.from === 'me' ? '#18181B' : '#F3F4F6'};color:${m.from === 'me' ? '#FFF' : '#111827'};white-space:pre-wrap;word-break:break-word;`;
            bubble.textContent = m.text;
          }
          const tEl = doc.createElement('span');
          tEl.style.cssText = 'font-size:9.5px;color:#9CA3AF;margin-top:2px;';
          tEl.textContent = m.time || '';
          wrap.appendChild(bubble);
          wrap.appendChild(tEl);
          msgBox.appendChild(wrap);
        });
        msgBox.scrollTop = msgBox.scrollHeight;
      }

      doc.getElementById('sum_fr_back').onclick = () => { activeChatFriendId = null; refreshFriendsUI(); };

      const doSend = (type = 'chat', customText = '', customChar = '') => {
        const inp = doc.getElementById('sum_fr_chat_inp');
        const txt = type === 'quote' ? customText : (inp?.value || '').trim();
        if (!txt) return;
        const conn = conns.get(fr.id);
        if (!conn || !conn.open) {
          connectToFriend(fr.id);
          return toast('好友当前不在线，无法送达', 'warning');
        }
        const time = new Date().toTimeString().slice(0, 5);
        conn.send({ type, text: txt, charName: customChar, time, name: myName });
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
        if (!c || !Array.isArray(c.chat) || !c.chat.length) return toast('当前没有酒馆聊天记录', 'warning');
        const last = c.chat[c.chat.length - 1];
        const clean = (last.mes || '').replace(/<think>[\s\S]*?<\/think>|<details[\s\S]*?<\/details>|<[^>]+>/gi, '').trim().slice(0, 260);
        if (!clean) return toast('最新楼层内容为空', 'warning');
        doSend('quote', clean + (last.mes.length > 260 ? '...' : ''), last.name || c.name2 || '角色');
      };
      return;
    }

    // 2. 好友列表主界面
    pane.innerHTML = `
      <div>
        <div class="sum-sec-head">
          <span>我的联机名片</span>
          <span style="color:${isPeerOnline ? '#059669' : '#9CA3AF'};font-weight:600;">● ${peerStatus}</span>
        </div>
        <div class="sum-card sum-col">
          <div class="sum-row">
            <span class="sum-lbl" style="width:42px;">昵称</span>
            <input id="sum_my_name_inp" class="sum-input" value="${myName.replace(/"/g, '&quot;')}" style="flex:1;">
            <button id="sum_my_name_save" class="sum-btn sum-btn-soft sum-btn-sm">保存</button>
          </div>
          <div class="sum-row" style="justify-content:space-between;background:#F8F9FA;padding:7px 10px;border-radius:9px;">
            <span style="font-size:12px;color:#374151;">我的好友码：<b style="color:#111827;user-select:text;">${myId}</b></span>
            <button id="sum_copy_myid" class="sum-btn sum-btn-sm">复制</button>
          </div>
        </div>
      </div>

      <div>
        <div class="sum-sec-head"><span>添加真实好友</span></div>
        <div class="sum-card sum-col">
          <div class="sum-row">
            <input id="sum_add_fid" class="sum-input" placeholder="输入好友码 (如 sum-xxxxxx)" style="flex:1.2;">
            <input id="sum_add_fname" class="sum-input" placeholder="备注名" style="flex:0.8;">
            <button id="sum_add_fbtn" class="sum-btn sum-btn-sm">添加</button>
          </div>
        </div>
      </div>

      <div>
        <div class="sum-sec-head">
          <span>好友列表 (${friends.length})</span>
          <button id="sum_fr_refresh" class="sum-btn-link" style="color:#111827;">刷新在线 ↻</button>
        </div>
        <div class="sum-card sum-col">
          <div id="sum_friends_list_wrap" class="sum-av-list" style="max-height:220px;"></div>
        </div>
      </div>
    `;

    doc.getElementById('sum_my_name_save').onclick = () => {
      const v = (doc.getElementById('sum_my_name_inp').value || '').trim();
      if (!v) return;
      myName = v; lsSet(K_MY_NAME, myName);
      toast(`联机昵称已改为：${myName}`);
    };
    doc.getElementById('sum_copy_myid').onclick = () => {
      try { win.navigator.clipboard.writeText(myId); toast('已复制好友码，快发给好友吧！'); }
      catch (e) { toast(`你的好友码是：${myId}`, 'info'); }
    };
    doc.getElementById('sum_add_fbtn').onclick = () => {
      const fid = (doc.getElementById('sum_add_fid').value || '').trim();
      const fname = (doc.getElementById('sum_add_fname').value || '').trim() || fid;
      if (!fid) return toast('请输入好友码', 'warning');
      if (fid === myId) return toast('不能加自己为好友哦', 'warning');
      if (friends.some(x => x.id === fid)) return toast('已经在好友列表里啦', 'info');
      friends.unshift({ id: fid, name: fname, unread: 0, msgs: [] });
      saveFriends();
      connectToFriend(fid);
      refreshFriendsUI();
      toast(`已添加好友：${fname}`);
    };
    doc.getElementById('sum_fr_refresh').onclick = () => {
      friends.forEach(f => connectToFriend(f.id));
      toast('正在呼叫在线好友...', 'info');
      refreshFriendsUI();
    };

    const listWrap = doc.getElementById('sum_friends_list_wrap');
    if (!friends.length) {
      listWrap.innerHTML = '<div class="sum-muted">还没有好友，把你的好友码发给朋友互相添加吧</div>';
    } else {
      friends.forEach((f, idx) => {
        const meta = onlineMeta.get(f.id) || { online: false, charName: '' };
        const row = doc.createElement('div');
        row.className = 'sum-av-card';
        row.style.justifyContent = 'space-between';
        row.innerHTML = `
          <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
            <div style="width:32px;height:32px;border-radius:50%;background:${meta.online ? '#18181B' : '#E5E7EB'};color:${meta.online ? '#FFF' : '#6B7280'};display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:none;position:relative;">
              ${(f.name || '友').slice(0, 1)}
              <span style="position:absolute;right:0;bottom:0;width:9px;height:9px;border-radius:50%;background:${meta.online ? '#10B981' : '#9CA3AF'};border:2px solid #FFF;"></span>
            </div>
            <div style="min-width:0;flex:1;">
              <div class="sum-av-name" style="display:flex;align-items:center;gap:6px;">
                <span></span>
                ${f.unread > 0 ? `<span style="background:#EF4444;color:#FFF;font-size:10px;padding:0 5px;border-radius:99px;">${f.unread}</span>` : ''}
              </div>
              <div class="sum-av-sub">${meta.online ? (meta.charName ? `在聊：${meta.charName}` : '在线') : '离线'} · ${f.id}</div>
            </div>
          </div>
          <div style="display:flex;gap:4px;flex:none;">
            <button class="sum-btn sum-btn-soft sum-btn-sm fr-poke" title="戳一下">戳</button>
            <button class="sum-btn sum-btn-sm fr-chat">聊</button>
            <button class="sum-btn-link fr-del" style="color:#9CA3AF;">✕</button>
          </div>
        `;
        row.querySelector('.sum-av-name span:first-child').textContent = f.name;
        row.querySelector('.fr-chat').onclick = (e) => {
          e.stopPropagation();
          connectToFriend(f.id);
          activeChatFriendId = f.id;
          refreshFriendsUI();
        };
        row.querySelector('.fr-poke').onclick = (e) => {
          e.stopPropagation();
          const conn = conns.get(f.id);
          if (!conn || !conn.open) { connectToFriend(f.id); return toast('好友当前离线', 'warning'); }
          conn.send({ type: 'poke', name: myName });
          toast(`已戳了戳 ${f.name}`);
        };
        row.querySelector('.fr-del').onclick = (e) => {
          e.stopPropagation();
          if (!win.confirm(`确定删除好友「${f.name}」吗？`)) return;
          friends.splice(idx, 1);
          saveFriends();
          refreshFriendsUI();
        };
        listWrap.appendChild(row);
      });
    }
  }

  // ========== 4. 双保险挂载「好友」标签页到 Sum工具箱 ==========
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
