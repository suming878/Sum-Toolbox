// Sum-Toolbox 独立模块：多人真实群聊 + 拉好友进群 (group.js v1.0)
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_group_v1) return;
  win.__st_sum_group_v1 = true;

  const K_GROUPS = 'st_sum_groups_v1';
  const K_PROFILE = 'st_sum_friend_profile_v3';
  const K_FRIENDS = 'st_sum_friends_list_v1';
  const FR_DB_NAME = 'ST_Sum_Friends_DB_v1';
  const FR_STORE = 'kv';

  const lsGet = (k) => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };
  const toast = (m, t = 'info') => (win.toastr && win.toastr[t]) ? win.toastr[t](m, 'Sum群聊') : win.alert(m);

  let groups = [];
  try { groups = JSON.parse(lsGet(K_GROUPS) || '[]'); } catch (e) { groups = []; }
  function saveGroups() {
    lsSet(K_GROUPS, JSON.stringify(groups.map(g => ({ ...g, msgs: (g.msgs || []).slice(-80) }))));
  }

  let myProf = { name: '我', avatar: '' };
  let realFriends = [];

  function loadIDB(key, fallback) {
    return new Promise((res) => {
      if (!win.indexedDB) return res(fallback);
      try {
        const req = win.indexedDB.open(FR_DB_NAME, 1);
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(FR_STORE)) return res(fallback);
          const g = db.transaction(FR_STORE, 'readonly').objectStore(FR_STORE).get(key);
          g.onsuccess = () => res(g.result ? g.result.v : fallback);
          g.onerror = () => res(fallback);
        };
        req.onerror = () => res(fallback);
      } catch (e) { res(fallback); }
    });
  }

  async function syncProfileAndFriends() {
    try { Object.assign(myProf, JSON.parse(lsGet(K_PROFILE) || '{}')); } catch (e) {}
    const pFull = await loadIDB('profile_full', null);
    if (pFull) Object.assign(myProf, pFull);
    const fFull = await loadIDB('friends_full', null);
    if (Array.isArray(fFull)) realFriends = fFull;
    else { try { realFriends = JSON.parse(lsGet(K_FRIENDS) || '[]'); } catch (e) { realFriends = []; } }
  }
  syncProfileAndFriends();

  // ========== PeerJS 群聊房间连接（自动房主 / 成员切换） ==========
  let activeGroupCode = null;
  let hostPeer = null;
  let memberPeer = null;
  let hostConns = new Map(); // peerId -> conn (房主用)
  let toHostConn = null;     // conn (成员用)
  let onlineCount = 1;

  function loadPeerJS(cb) {
    if (win.Peer) return cb();
    const sc = doc.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
    sc.onload = cb;
    doc.head.appendChild(sc);
  }

  function disconnectRoom() {
    if (hostPeer) { try { hostPeer.destroy(); } catch (e) {} hostPeer = null; }
    if (memberPeer) { try { memberPeer.destroy(); } catch (e) {} memberPeer = null; }
    hostConns.clear();
    toHostConn = null;
    onlineCount = 1;
  }

  function connectGroupRoom(code) {
    disconnectRoom();
    const roomId = `sum-grp-room-${code}`;
    loadPeerJS(() => {
      try {
        const hp = new win.Peer(roomId);
        hostPeer = hp;
        hp.on('open', () => {
          onlineCount = 1;
          updateGroupHeader();
        });
        hp.on('connection', (conn) => {
          conn.on('open', () => {
            hostConns.set(conn.peer, conn);
            onlineCount = hostConns.size + 1;
            broadcastToMembers({ type: 'count', count: onlineCount });
            updateGroupHeader();
          });
          conn.on('data', (data) => {
            if (!data || data.type !== 'gmsg') return;
            receiveGroupMsg(code, data, false);
            // 房主转发给其他成员
            hostConns.forEach((c, pid) => {
              if (pid !== conn.peer && c.open) { try { c.send(data); } catch (e) {} }
            });
          });
          conn.on('close', () => {
            hostConns.delete(conn.peer);
            onlineCount = hostConns.size + 1;
            broadcastToMembers({ type: 'count', count: onlineCount });
            updateGroupHeader();
          });
        });
        hp.on('error', (err) => {
          // 房间已存在 -> 自动切换为成员模式加入
          if (err && err.type === 'unavailable-id') {
            try { hp.destroy(); } catch (e) {}
            hostPeer = null;
            joinAsMember(code, roomId);
          }
        });
      } catch (e) {}
    });
  }

  function joinAsMember(code, roomId) {
    const mp = new win.Peer();
    memberPeer = mp;
    mp.on('open', () => {
      const conn = mp.connect(roomId, { reliable: true });
      toHostConn = conn;
      conn.on('open', () => { updateGroupHeader(); });
      conn.on('data', (data) => {
        if (!data) return;
        if (data.type === 'count') { onlineCount = data.count || 1; updateGroupHeader(); return; }
        if (data.type === 'gmsg') receiveGroupMsg(code, data, false);
      });
      conn.on('close', () => { toHostConn = null; updateGroupHeader(); });
    });
  }

  function broadcastToMembers(payload) {
    hostConns.forEach(c => { if (c.open) { try { c.send(payload); } catch (e) {} } });
  }

  function receiveGroupMsg(code, data, isMe) {
    const grp = groups.find(g => g.code === code);
    if (!grp) return;
    if (!Array.isArray(grp.msgs)) grp.msgs = [];
    grp.msgs.push({
      fromMe: !!isMe,
      sender: data.sender || '群友',
      avatar: data.avatar || '',
      text: data.text || '',
      time: data.time || new Date().toTimeString().slice(0, 5)
    });
    saveGroups();
    if (activeGroupCode === code) renderGroupMessages(grp);
  }

  function sendGroupText(code, text) {
    if (!text.trim()) return;
    const payload = {
      type: 'gmsg',
      sender: myProf.name || '我',
      avatar: myProf.avatar || '',
      text: text.trim(),
      time: new Date().toTimeString().slice(0, 5)
    };
    receiveGroupMsg(code, payload, true);
    if (hostPeer) broadcastToMembers(payload);
    else if (toHostConn && toHostConn.open) toHostConn.send(payload);
  }

  // ========== 样式 ==========
  function ensureCSS() {
    if (doc.getElementById('st_sum_group_css')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_group_css';
    st.textContent = `
      #sfr_group_page {
        position: absolute; inset: 0; z-index: 80;
        background: #F4F5F7; display: flex; flex-direction: column;
        padding-top: env(safe-area-inset-top, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
      }
      .sg-head {
        background: #FFF; padding: 11px 14px; border-bottom: 1px solid #ECEEF2;
        display: flex; align-items: center; justify-content: space-between; gap: 8px; flex: none;
      }
      .sg-btn {
        background: #F3F4F6; color: #111827; border: none; border-radius: 99px;
        padding: 5px 11px; font-size: 11.5px; font-weight: 500; cursor: pointer;
      }
      .sg-btn-dark { background: #18181B; color: #FFF; }
      .sg-body { flex: 1; overflow-y: auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; }
      .sg-foot {
        background: #FFF; border-top: 1px solid #ECEEF2; padding: 9px 12px;
        display: flex; align-items: center; gap: 8px; flex: none;
      }
      .sg-inp {
        flex: 1; background: #F3F4F6; border: none; border-radius: 99px;
        padding: 9px 14px; font-size: 12.5px; outline: none; color: #111827;
      }
      .sg-card {
        background: #FFF; border-radius: 14px; padding: 12px 14px;
        display: flex; align-items: center; justify-content: space-between;
        box-shadow: 0 1px 2px rgba(0,0,0,.04); cursor: pointer;
      }
      .sg-invite-modal {
        position: absolute; inset: 0; z-index: 90; background: rgba(0,0,0,.4);
        display: flex; align-items: flex-end; justify-content: center;
      }
      .sg-invite-sheet {
        width: 100%; max-height: 65%; background: #FFF; border-radius: 18px 18px 0 0;
        padding: 14px 16px 20px; display: flex; flex-direction: column; gap: 10px;
      }
    `;
    doc.head.appendChild(st);
  }

  function avHTML(av, name) {
    return av ? `<img src="${av}" style="width:100%;height:100%;object-fit:cover;display:block;">` : `<span>${(name || '友').slice(0, 1)}</span>`;
  }

  // ========== 群列表页 ==========
  async function openGroupList() {
    ensureCSS();
    await syncProfileAndFriends();
    const modal = doc.getElementById('st_sum_modal');
    if (!modal) return;
    const old = doc.getElementById('sfr_group_page');
    if (old) old.remove();

    const page = doc.createElement('div');
    page.id = 'sfr_group_page';
    page.innerHTML = `
      <div class="sg-head">
        <button id="sg_list_back" class="sg-btn">‹ 返回</button>
        <span style="font-size:15px;font-weight:700;color:#111827;">我的群聊 (${groups.length})</span>
        <button id="sg_create_btn" class="sg-btn sg-btn-dark">+ 建群/进群</button>
      </div>
      <div class="sg-body" id="sg_list_body"></div>
    `;
    modal.appendChild(page);

    doc.getElementById('sg_list_back').onclick = () => { disconnectRoom(); activeGroupCode = null; page.remove(); };
    doc.getElementById('sg_create_btn').onclick = () => {
      const code = (win.prompt('输入群号（如 8866，相同群号会自动进同一个群）：', String(Math.floor(1000 + Math.random() * 9000))) || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
      if (!code) return;
      let grp = groups.find(g => g.code === code);
      if (!grp) {
        const name = (win.prompt('给群聊起个名字：', `群聊 ${code}`) || '').trim() || `群聊 ${code}`;
        grp = { code, name, msgs: [] };
        groups.unshift(grp);
        saveGroups();
      }
      openGroupChat(grp.code);
    };

    const body = doc.getElementById('sg_list_body');
    if (!groups.length) {
      body.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12.5px;padding:40px 0;">还没有群聊，点右上角「+ 建群/进群」创建一个吧</div>';
      return;
    }
    groups.forEach(g => {
      const last = g.msgs && g.msgs.length ? g.msgs[g.msgs.length - 1] : null;
      const card = doc.createElement('div');
      card.className = 'sg-card';
      card.innerHTML = `
        <div style="min-width:0;flex:1;">
          <div style="font-size:14px;font-weight:600;color:#111827;">${g.name} <span style="font-size:11px;color:#9CA3AF;font-weight:400;">#${g.code}</span></div>
          <div style="font-size:12px;color:#6B7280;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${last ? `${last.sender}: ${last.text}` : '点击进入群聊'}</div>
        </div>
        <span style="color:#9CA3AF;font-size:16px;">›</span>
      `;
      card.onclick = () => openGroupChat(g.code);
      body.appendChild(card);
    });
  }

  // ========== 群聊对话页 ==========
  function updateGroupHeader() {
    const sub = doc.getElementById('sg_chat_sub');
    if (!sub) return;
    const connected = !!(hostPeer || (toHostConn && toHostConn.open));
    sub.textContent = connected ? `● 在线 ${onlineCount} 人 · 群号 ${activeGroupCode}` : `○ 连接中... · 群号 ${activeGroupCode}`;
  }

  function renderGroupMessages(grp) {
    const box = doc.getElementById('sg_chat_body');
    if (!box) return;
    box.innerHTML = '';
    if (!grp.msgs || !grp.msgs.length) {
      box.innerHTML = '<div style="margin:auto;color:#9CA3AF;font-size:12px;">群聊已就绪，点右上角「+ 拉人」邀请好友进来吧</div>';
      return;
    }
    grp.msgs.forEach(m => {
      const row = doc.createElement('div');
      row.style.cssText = `display:flex;align-items:flex-start;gap:8px;flex-direction:${m.fromMe ? 'row-reverse' : 'row'};`;
      const av = doc.createElement('div');
      av.style.cssText = 'width:32px;height:32px;border-radius:50%;background:#E5E7EB;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:#4B5563;flex:none;margin-top:2px;';
      av.innerHTML = avHTML(m.avatar, m.sender);

      const col = doc.createElement('div');
      col.style.cssText = `display:flex;flex-direction:column;align-items:${m.fromMe ? 'flex-end' : 'flex-start'};max-width:75%;`;
      if (!m.fromMe) {
        const nm = doc.createElement('span');
        nm.style.cssText = 'font-size:10.5px;color:#6B7280;margin-bottom:2px;padding:0 3px;';
        nm.textContent = m.sender;
        col.appendChild(nm);
      }
      const bbl = doc.createElement('div');
      bbl.style.cssText = `padding:8px 13px;border-radius:16px;font-size:12.5px;line-height:1.45;background:${m.fromMe ? '#18181B' : '#FFF'};color:${m.fromMe ? '#FFF' : '#111827'};box-shadow:0 1px 2px rgba(0,0,0,.04);white-space:pre-wrap;word-break:break-word;`;
      bbl.textContent = m.text;
      const tm = doc.createElement('span');
      tm.style.cssText = 'font-size:9.5px;color:#9CA3AF;margin-top:2px;padding:0 3px;';
      tm.textContent = m.time || '';
      col.appendChild(bbl); col.appendChild(tm);
      row.appendChild(av); row.appendChild(col);
      box.appendChild(row);
    });
    box.scrollTop = box.scrollHeight;
  }

  function openInviteSheet(grp) {
    const page = doc.getElementById('sfr_group_page');
    if (!page) return;
    const ov = doc.createElement('div');
    ov.className = 'sg-invite-modal';
    ov.innerHTML = `
      <div class="sg-invite-sheet">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:14.5px;font-weight:700;color:#111827;">拉好友进「${grp.name}」</span>
          <button id="sg_inv_close" class="sg-btn">关闭</button>
        </div>
        <div id="sg_inv_list" style="overflow-y:auto;display:flex;flex-direction:column;gap:8px;max-height:260px;"></div>
      </div>
    `;
    page.appendChild(ov);
    ov.querySelector('#sg_inv_close').onclick = () => ov.remove();

    const listEl = ov.querySelector('#sg_inv_list');
    if (!realFriends.length) {
      listEl.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12px;padding:20px 0;">暂无好友，先去联系人里添加好友吧</div>';
      return;
    }
    realFriends.forEach(f => {
      const row = doc.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:#F9FAFB;border-radius:12px;';
      row.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:34px;height:34px;border-radius:50%;background:#E5E7EB;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;">${avHTML(f.avatar, f.name)}</div>
          <span style="font-size:13px;font-weight:600;color:#111827;">${f.name}</span>
        </div>
        <button class="sg-btn sg-btn-dark">发邀请</button>
      `;
      row.querySelector('button').onclick = () => {
        const inviteCode = `[GRP_INVITE:${grp.name}|${grp.code}]`;
        // 自动借用私聊发给该好友
        ov.remove();
        page.remove();
        disconnectRoom();
        activeGroupCode = null;
        const items = Array.from(doc.querySelectorAll('#sfr_friends_row .sfr-f-item'));
        const target = items.find(el => el.querySelector('.sfr-f-name')?.textContent.trim() === f.name);
        if (target) {
          target.click();
          win.setTimeout(() => {
            doc.getElementById('sfr_fp_sendmsg')?.click();
            win.setTimeout(() => {
              const inp = doc.getElementById('sum_fr_chat_inp');
              const send = doc.getElementById('sum_fr_chat_send');
              if (inp && send) { inp.value = inviteCode; send.click(); toast(`已向 ${f.name} 发送入群邀请`); }
            }, 80);
          }, 60);
        } else {
          try { win.navigator.clipboard.writeText(inviteCode); toast('已复制邀请码，请粘贴发给好友'); } catch (e) {}
        }
      };
      listEl.appendChild(row);
    });
  }

  function openGroupChat(code) {
    ensureCSS();
    const grp = groups.find(g => g.code === code);
    if (!grp) return;
    activeGroupCode = code;
    const modal = doc.getElementById('st_sum_modal');
    if (!modal) return;
    const old = doc.getElementById('sfr_group_page');
    if (old) old.remove();

    const page = doc.createElement('div');
    page.id = 'sfr_group_page';
    page.innerHTML = `
      <div class="sg-head">
        <button id="sg_chat_back" class="sg-btn">‹ 群列表</button>
        <div style="text-align:center;min-width:0;flex:1;">
          <div style="font-size:14px;font-weight:700;color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${grp.name}</div>
          <div id="sg_chat_sub" style="font-size:10px;color:#10B981;margin-top:2px;">连接中...</div>
        </div>
        <button id="sg_invite_btn" class="sg-btn sg-btn-dark">+ 拉人</button>
      </div>
      <div class="sg-body" id="sg_chat_body"></div>
      <div class="sg-foot">
        <input id="sg_chat_inp" class="sg-inp" placeholder="在群里说点什么...">
        <button id="sg_chat_send" class="sg-btn sg-btn-dark" style="padding:8px 16px;">发送</button>
      </div>
    `;
    modal.appendChild(page);

    doc.getElementById('sg_chat_back').onclick = () => { disconnectRoom(); activeGroupCode = null; openGroupList(); };
    doc.getElementById('sg_invite_btn').onclick = () => openInviteSheet(grp);

    const doSend = () => {
      const inp = doc.getElementById('sg_chat_inp');
      if (!inp || !inp.value.trim()) return;
      sendGroupText(code, inp.value);
      inp.value = '';
      inp.focus();
    };
    doc.getElementById('sg_chat_send').onclick = doSend;
    doc.getElementById('sg_chat_inp').onkeydown = (e) => { if (e.key === 'Enter') doSend(); };

    renderGroupMessages(grp);
    connectGroupRoom(code);
  }

  // ========== 自动挂载入口 + 渲染私聊里的「群聊邀请卡片」 ==========
  win.setInterval(() => {
    // 1. 在「消息」页右上角注入「群聊」按钮
    const toContacts = doc.getElementById('sfr_ov_to_contacts');
    if (toContacts && !doc.getElementById('sfr_ov_open_group')) {
      const btn = doc.createElement('button');
      btn.id = 'sfr_ov_open_group';
      btn.className = 'sfr-ov-btn';
      btn.style.marginRight = '6px';
      btn.textContent = '群聊';
      btn.onclick = openGroupList;
      toContacts.parentElement.insertBefore(btn, toContacts);
    }

    // 2. 把私聊里的 [GRP_INVITE:群名|群号] 渲染成一键进群卡片
    const msgBox = doc.getElementById('sum_fr_msg_box');
    if (msgBox) {
      msgBox.querySelectorAll('div').forEach(el => {
        if (el.dataset.sgInvParsed === '1' || el.children.length > 0) return;
        const t = (el.textContent || '').trim();
        if (t.startsWith('[GRP_INVITE:') && t.endsWith(']')) {
          const [gName, gCode] = t.slice(12, -1).split('|');
          if (!gCode) return;
          el.dataset.sgInvParsed = '1';
          el.innerHTML = `<div style="font-weight:600;margin-bottom:4px;">群聊邀请：${gName || gCode}</div><div style="font-size:11px;opacity:.8;margin-bottom:6px;">群号：${gCode}</div><button style="background:#10B981;color:#FFF;border:none;border-radius:8px;padding:5px 12px;font-size:11.5px;font-weight:600;cursor:pointer;">点击加入群聊</button>`;
          el.querySelector('button').onclick = () => {
            if (!groups.some(g => g.code === gCode)) {
              groups.unshift({ code: gCode, name: gName || `群聊 ${gCode}`, msgs: [] });
              saveGroups();
            }
            openGroupChat(gCode);
          };
        }
      });
    }
  }, 400);
})();
