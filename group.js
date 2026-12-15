// Sum-Toolbox 独立模块：多人真实群聊 v1.2（高清发图 / URL表情包 / 群设置 / 群主与管理员 / 群昵称）
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_group_v12) return;
  win.__st_sum_group_v12 = true;

  const K_GROUPS = 'st_sum_groups_v1';
  const K_MY_ID = 'st_sum_friend_myid_v1';
  const K_PROFILE = 'st_sum_friend_profile_v3';
  const K_FRIENDS = 'st_sum_friends_list_v1';
  const K_STICKERS = 'st_sum_custom_stickers_v1';
  const FR_DB_NAME = 'ST_Sum_Friends_DB_v1';
  const FR_STORE = 'kv';

  const lsGet = (k) => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };
  const toast = (m, t = 'info') => (win.toastr && win.toastr[t]) ? win.toastr[t](m, 'Sum群聊') : win.alert(m);

  let myId = lsGet(K_MY_ID) || `sum-${Math.random().toString(36).slice(2, 8)}`;
  let groups = [];
  try { groups = JSON.parse(lsGet(K_GROUPS) || '[]'); } catch (e) { groups = []; }

  function saveGroups() {
    lsSet(K_GROUPS, JSON.stringify(groups.map(g => ({ ...g, msgs: (g.msgs || []).slice(-80) }))));
  }
  function loadStickers() {
    try { return JSON.parse(lsGet(K_STICKERS) || '[]'); } catch (e) { return []; }
  }
  function saveStickers(arr) { lsSet(K_STICKERS, JSON.stringify(arr)); }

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

  async function syncData() {
    myId = lsGet(K_MY_ID) || myId;
    try { Object.assign(myProf, JSON.parse(lsGet(K_PROFILE) || '{}')); } catch (e) {}
    const pFull = await loadIDB('profile_full', null);
    if (pFull) Object.assign(myProf, pFull);
    const fFull = await loadIDB('friends_full', null);
    if (Array.isArray(fFull)) realFriends = fFull;
    else { try { realFriends = JSON.parse(lsGet(K_FRIENDS) || '[]'); } catch (e) { realFriends = []; } }
  }
  syncData();

  function ensureGroupDefaults(grp) {
    if (!grp.members || typeof grp.members !== 'object') grp.members = {};
    if (!Array.isArray(grp.admins)) grp.admins = [];
    if (!Array.isArray(grp.msgs)) grp.msgs = [];
    if (!grp.ownerId) grp.ownerId = myId;
    grp.members[myId] = {
      id: myId,
      name: myProf.name || '我',
      nick: grp.myNick || '',
      avatar: myProf.avatar || ''
    };
    return grp;
  }

  function getRoleTag(grp, uid) {
    if (!uid) return '';
    if (grp.ownerId === uid) return '群主';
    if (Array.isArray(grp.admins) && grp.admins.includes(uid)) return '管理';
    return '';
  }

  // ========== 高清图片压缩（860px / 0.82，文字清晰可读） ==========
  function compressImgHD(file, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 860;
        const scale = Math.min(maxSide / img.width, maxSide / img.height, 1);
        const cv = doc.createElement('canvas');
        cv.width = Math.round(img.width * scale);
        cv.height = Math.round(img.height * scale);
        const ctx = cv.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function previewImage(src) {
    doc.getElementById('sum_img_preview_ov')?.remove();
    const ov = doc.createElement('div');
    ov.id = 'sum_img_preview_ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:9999999;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:12px;';
    ov.innerHTML = `<img src="${src}" style="max-width:96vw;max-height:90vh;border-radius:8px;object-fit:contain;">`;
    ov.onclick = () => ov.remove();
    doc.body.appendChild(ov);
  }

  // ========== PeerJS 群聊房间连接 + 成员/群主/管理员同步 ==========
  let activeGroupCode = null;
  let hostPeer = null, memberPeer = null, toHostConn = null;
  let hostConns = new Map();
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
    hostConns.clear(); toHostConn = null; onlineCount = 1;
  }

  function broadcastToMembers(payload, excludePeerId = null) {
    hostConns.forEach((c, pid) => {
      if (pid !== excludePeerId && c.open) { try { c.send(payload); } catch (e) {} }
    });
  }

  function buildSyncPacket(grp) {
    return {
      type: 'gsync',
      name: grp.name,
      ownerId: grp.ownerId,
      admins: grp.admins || [],
      members: grp.members || {},
      count: hostConns.size + 1
    };
  }

  function sendMyMetaUpdate(grp) {
    const pkt = {
      type: 'gmeta',
      member: { id: myId, name: myProf.name || '我', nick: grp.myNick || '', avatar: myProf.avatar || '' },
      name: grp.ownerId === myId ? grp.name : undefined,
      admins: grp.ownerId === myId ? grp.admins : undefined
    };
    if (hostPeer) {
      broadcastToMembers(buildSyncPacket(grp));
    } else if (toHostConn && toHostConn.open) {
      toHostConn.send(pkt);
    }
  }

  function connectGroupRoom(code) {
    disconnectRoom();
    const grp = groups.find(g => g.code === code);
    if (!grp) return;
    ensureGroupDefaults(grp);
    const roomId = `sum-grp-room-${code}`;

    loadPeerJS(() => {
      try {
        const hp = new win.Peer(roomId);
        hostPeer = hp;
        hp.on('open', () => { onlineCount = 1; updateGroupHeader(); });
        hp.on('connection', (conn) => {
          conn.on('open', () => {
            hostConns.set(conn.peer, conn);
            onlineCount = hostConns.size + 1;
            broadcastToMembers(buildSyncPacket(grp));
            updateGroupHeader();
          });
          conn.on('data', (data) => {
            if (!data) return;
            if (data.type === 'gmeta') {
              if (data.member && data.member.id) grp.members[data.member.id] = data.member;
              if (data.name && data.member?.id === grp.ownerId) grp.name = data.name;
              if (Array.isArray(data.admins) && data.member?.id === grp.ownerId) grp.admins = data.admins;
              saveGroups();
              broadcastToMembers(buildSyncPacket(grp));
              updateGroupHeader();
              return;
            }
            if (data.type === 'gmsg') {
              if (data.senderId) {
                grp.members[data.senderId] = {
                  id: data.senderId,
                  name: data.sender || '群友',
                  nick: data.senderNick || '',
                  avatar: data.avatar || ''
                };
              }
              receiveGroupMsg(code, data, false);
              broadcastToMembers(data, conn.peer);
            }
          });
          conn.on('close', () => {
            hostConns.delete(conn.peer);
            onlineCount = hostConns.size + 1;
            broadcastToMembers(buildSyncPacket(grp));
            updateGroupHeader();
          });
        });
        hp.on('error', (err) => {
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
    const grp = groups.find(g => g.code === code);
    if (!grp) return;
    const mp = new win.Peer();
    memberPeer = mp;
    mp.on('open', () => {
      const conn = mp.connect(roomId, { reliable: true });
      toHostConn = conn;
      conn.on('open', () => {
        sendMyMetaUpdate(grp);
        updateGroupHeader();
      });
      conn.on('data', (data) => {
        if (!data) return;
        if (data.type === 'gsync') {
          onlineCount = data.count || 1;
          if (data.name && !grp.customRemark) grp.name = data.name;
          if (data.ownerId) grp.ownerId = data.ownerId;
          if (Array.isArray(data.admins)) grp.admins = data.admins;
          if (data.members && typeof data.members === 'object') {
            grp.members = Object.assign({}, grp.members || {}, data.members);
          }
          saveGroups();
          updateGroupHeader();
          return;
        }
        if (data.type === 'gmsg') receiveGroupMsg(code, data, false);
      });
      conn.on('close', () => { toHostConn = null; updateGroupHeader(); });
    });
  }

  function receiveGroupMsg(code, data, isMe) {
    const grp = groups.find(g => g.code === code);
    if (!grp) return;
    if (!Array.isArray(grp.msgs)) grp.msgs = [];
    grp.msgs.push({
      fromMe: !!isMe,
      senderId: data.senderId || '',
      sender: data.senderNick || data.sender || '群友',
      avatar: data.avatar || '',
      text: data.text || '',
      time: data.time || new Date().toTimeString().slice(0, 5)
    });
    saveGroups();
    if (activeGroupCode === code) renderGroupMessages(grp);
  }

  function sendGroupText(code, text) {
    const grp = groups.find(g => g.code === code);
    if (!grp || !text.trim()) return;
    const displayName = grp.myNick || myProf.name || '我';
    const payload = {
      type: 'gmsg',
      senderId: myId,
      sender: myProf.name || '我',
      senderNick: displayName,
      avatar: myProf.avatar || '',
      text: text.trim(),
      time: new Date().toTimeString().slice(0, 5)
    };
    receiveGroupMsg(code, payload, true);
    if (hostPeer) broadcastToMembers(payload);
    else if (toHostConn && toHostConn.open) toHostConn.send(payload);
  }

  function sendInviteViaPrivateChat(friendName, grp) {
    const inviteCode = `[GRP_INVITE:${grp.name}|${grp.code}]`;
    const items = Array.from(doc.querySelectorAll('#sfr_friends_row .sfr-f-item'));
    const target = items.find(el => el.querySelector('.sfr-f-name')?.textContent.trim() === friendName);
    if (!target) return false;
    target.click();
    win.setTimeout(() => {
      doc.getElementById('sfr_fp_sendmsg')?.click();
      win.setTimeout(() => {
        const inp = doc.getElementById('sum_fr_chat_inp');
        const send = doc.getElementById('sum_fr_chat_send');
        if (inp && send) { inp.value = inviteCode; send.click(); }
      }, 70);
    }, 50);
    return true;
  }

  // ========== 样式 ==========
  function ensureCSS() {
    if (doc.getElementById('st_sum_group_css_v12')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_group_css_v12';
    st.textContent = `
      #sfr_group_page, #sfr_group_settings {
        position: absolute; inset: 0; z-index: 80; background: #F2F3F5;
        display: flex; flex-direction: column;
        padding-top: env(safe-area-inset-top, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
      }
      #sfr_group_settings { z-index: 90; }
      .sg-head {
        background: rgba(255,255,255,.95); padding: 11px 14px; border-bottom: 1px solid rgba(0,0,0,.06);
        display: flex; align-items: center; justify-content: space-between; gap: 8px; flex: none;
      }
      .sg-btn {
        background: #F3F4F6; color: #111827; border: none; border-radius: 99px;
        padding: 5px 12px; font-size: 11.5px; font-weight: 500; cursor: pointer; flex: none;
      }
      .sg-btn-dark { background: #18181B; color: #FFF; }
      .sg-body { flex: 1; overflow-y: auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 12px; -webkit-overflow-scrolling: touch; }
      .sg-foot-wrap {
        background: #FFF; border-top: 1px solid rgba(0,0,0,.06);
        padding: 8px 12px 10px; flex: none; display: flex; flex-direction: column; gap: 8px;
      }
      .sg-tools { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; }
      .sg-tools::-webkit-scrollbar { display: none; }
      .sg-tool-btn {
        background: #F4F5F7; color: #4B5563; border: none; border-radius: 8px;
        padding: 5px 10px; font-size: 11px; font-weight: 500; cursor: pointer; flex: none;
      }
      .sg-foot { display: flex; align-items: center; gap: 8px; }
      .sg-inp {
        flex: 1; background: #F2F3F5; border: none; border-radius: 20px;
        padding: 9px 14px; font-size: 13px; outline: none; color: #111827;
      }
      .sg-card {
        background: #FFF; border-radius: 14px; padding: 12px 14px;
        display: flex; align-items: center; justify-content: space-between;
        box-shadow: 0 1px 2px rgba(0,0,0,.03); cursor: pointer;
      }
      .sg-role-tag {
        font-size: 9.5px; padding: 1px 5px; border-radius: 4px; font-weight: 600; margin-right: 4px;
      }
      .sg-role-owner { background: #FEF3C7; color: #B45309; }
      .sg-role-admin { background: #E0F2FE; color: #0369A1; }
      .sg-set-card { background: #FFF; border-radius: 14px; overflow: hidden; }
      .sg-set-row {
        display: flex; align-items: center; justify-content: space-between;
        padding: 13px 14px; border-bottom: 1px solid #F3F4F6; cursor: pointer; font-size: 13.5px; color: #111827;
      }
      .sg-set-row:last-child { border-bottom: none; }
      .sg-set-val { font-size: 12.5px; color: #6B7280; max-width: 55%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .sg-mem-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px 6px; padding: 12px; }
      .sg-mem-item { display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; }
      .sg-sheet-ov {
        position: absolute; inset: 0; z-index: 95; background: rgba(0,0,0,.42);
        display: flex; align-items: flex-end; justify-content: center;
      }
      .sg-sheet {
        width: 100%; max-height: 72%; background: #FFF; border-radius: 20px 20px 0 0;
        padding: 16px 16px calc(18px + env(safe-area-inset-bottom, 0px));
        display: flex; flex-direction: column; gap: 12px;
      }
      .sg-pick-row {
        display: flex; align-items: center; justify-content: space-between;
        padding: 9px 12px; background: #F7F8FA; border-radius: 12px; cursor: pointer;
      }
      .sg-check {
        width: 20px; height: 20px; border-radius: 50%; border: 1.8px solid #D1D5DB;
        display: flex; align-items: center; justify-content: center; font-size: 11px; color: #FFF;
      }
      .sg-pick-row.picked .sg-check { background: #18181B; border-color: #18181B; }
    `;
    doc.head.appendChild(st);
  }

  function avHTML(av, name) {
    return av ? `<img src="${av}" style="width:100%;height:100%;object-fit:cover;display:block;">` : `<span>${(name || '友').slice(0, 1)}</span>`;
  }

  // ========== 勾选好友直接建群 ==========
  async function openCreateGroupSheet() {
    ensureCSS();
    await syncData();
    const modal = doc.getElementById('st_sum_modal');
    if (!modal) return;
    doc.getElementById('sg_create_sheet')?.remove();

    const selected = new Set();
    const ov = doc.createElement('div');
    ov.id = 'sg_create_sheet';
    ov.className = 'sg-sheet-ov';
    ov.innerHTML = `
      <div class="sg-sheet">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:15px;font-weight:700;color:#111827;">勾选好友直接拉群</span>
          <button id="sg_cs_close" class="sg-btn">取消</button>
        </div>
        <input id="sg_cs_name" class="sg-inp" style="flex:none;" placeholder="群名称（不填则自动按好友名生成）">
        <div id="sg_cs_list" style="overflow-y:auto;display:flex;flex-direction:column;gap:8px;max-height:240px;"></div>
        <button id="sg_cs_ok" class="sg-btn sg-btn-dark" style="padding:11px 0;font-size:13.5px;border-radius:12px;">确定拉群</button>
      </div>
    `;
    modal.appendChild(ov);
    ov.querySelector('#sg_cs_close').onclick = () => ov.remove();

    const listEl = ov.querySelector('#sg_cs_list');
    if (!realFriends.length) {
      listEl.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12px;padding:24px 0;">还没有好友，先去联系人添加好友吧</div>';
    } else {
      realFriends.forEach(f => {
        const row = doc.createElement('div');
        row.className = 'sg-pick-row';
        row.innerHTML = `
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:36px;height:36px;border-radius:50%;background:#E5E7EB;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;">${avHTML(f.avatar, f.name)}</div>
            <span style="font-size:13.5px;font-weight:600;color:#111827;">${f.name}</span>
          </div>
          <div class="sg-check">✓</div>
        `;
        row.onclick = () => {
          if (selected.has(f.name)) { selected.delete(f.name); row.classList.remove('picked'); }
          else { selected.add(f.name); row.classList.add('picked'); }
        };
        listEl.appendChild(row);
      });
    }

    ov.querySelector('#sg_cs_ok').onclick = () => {
      const names = Array.from(selected);
      if (!names.length) return toast('请至少勾选 1 位好友', 'warning');
      const customName = (ov.querySelector('#sg_cs_name').value || '').trim();
      const gName = customName || `${names.slice(0, 3).join('、')}的群聊`;
      const code = String(Math.floor(1000 + Math.random() * 9000));
      const grp = ensureGroupDefaults({ code, name: gName, ownerId: myId, admins: [], pendingInvites: names, msgs: [] });
      groups.unshift(grp);
      saveGroups();
      ov.remove();
      openGroupChat(code);
      toast(`已创建「${gName}」，你是群主`);
    };
  }

  // ========== 群列表页 ==========
  async function openGroupList() {
    ensureCSS();
    await syncData();
    const modal = doc.getElementById('st_sum_modal');
    if (!modal) return;
    doc.getElementById('sfr_group_page')?.remove();

    const page = doc.createElement('div');
    page.id = 'sfr_group_page';
    page.innerHTML = `
      <div class="sg-head">
        <button id="sg_list_back" class="sg-btn">‹ 返回</button>
        <span style="font-size:15px;font-weight:700;color:#111827;">群聊 (${groups.length})</span>
        <button id="sg_create_btn" class="sg-btn sg-btn-dark">+ 拉群</button>
      </div>
      <div class="sg-body" id="sg_list_body"></div>
    `;
    modal.appendChild(page);

    doc.getElementById('sg_list_back').onclick = () => { disconnectRoom(); activeGroupCode = null; page.remove(); };
    doc.getElementById('sg_create_btn').onclick = openCreateGroupSheet;

    const body = doc.getElementById('sg_list_body');
    if (!groups.length) {
      body.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12.5px;padding:40px 0;">还没有群聊，点右上角「+ 拉群」勾选好友即可创建</div>';
      return;
    }
    groups.forEach(g => {
      const last = g.msgs && g.msgs.length ? g.msgs[g.msgs.length - 1] : null;
      const preview = last ? (last.text.startsWith('[IMG:') ? `${last.sender}: [图片]` : `${last.sender}: ${last.text}`) : '点击进入群聊';
      const card = doc.createElement('div');
      card.className = 'sg-card';
      card.innerHTML = `
        <div style="min-width:0;flex:1;">
          <div style="font-size:14px;font-weight:600;color:#111827;">${g.name} <span style="font-size:11px;color:#9CA3AF;font-weight:400;">#${g.code}</span></div>
          <div style="font-size:12px;color:#6B7280;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${preview}</div>
        </div>
        <span style="color:#9CA3AF;font-size:16px;">›</span>
      `;
      card.onclick = () => openGroupChat(g.code);
      body.appendChild(card);
    });
  }

  // ========== 群聊设置页（成员 / 群主设管理 / 改群备注 / 改群昵称） ==========
  function openGroupSettings(grp) {
    ensureGroupDefaults(grp);
    const modal = doc.getElementById('st_sum_modal');
    if (!modal) return;
    doc.getElementById('sfr_group_settings')?.remove();

    const isOwner = grp.ownerId === myId;
    const memList = Object.values(grp.members || {});
    const page = doc.createElement('div');
    page.id = 'sfr_group_settings';
    page.innerHTML = `
      <div class="sg-head">
        <button id="sg_set_back" class="sg-btn">‹ 返回</button>
        <span style="font-size:15px;font-weight:700;color:#111827;">群聊设置 (${memList.length}人)</span>
        <span style="width:48px;"></span>
      </div>
      <div class="sg-body">
        <div class="sg-set-card">
          <div style="padding:11px 14px 2px;font-size:12px;color:#6B7280;display:flex;justify-content:space-between;">
            <span>群成员</span>
            <span>${isOwner ? '点击成员可设/撤管理员' : ''}</span>
          </div>
          <div class="sg-mem-grid" id="sg_set_mems"></div>
        </div>

        <div class="sg-set-card">
          <div class="sg-set-row" id="sg_set_gname">
            <span>群名称 / 群备注</span>
            <span class="sg-set-val">${grp.name} ›</span>
          </div>
          <div class="sg-set-row" id="sg_set_mynick">
            <span>我在本群的昵称</span>
            <span class="sg-set-val">${grp.myNick || myProf.name || '未设置'} ›</span>
          </div>
          <div class="sg-set-row" id="sg_set_copy">
            <span>复制入群邀请卡片</span>
            <span class="sg-set-val">#${grp.code} ›</span>
          </div>
        </div>

        <div class="sg-set-card">
          <div class="sg-set-row" id="sg_set_clear" style="color:#4B5563;"><span>清空本群聊天记录</span></div>
          <div class="sg-set-row" id="sg_set_leave" style="color:#DC2626;font-weight:600;"><span>删除并退出群聊</span></div>
        </div>
      </div>
    `;
    modal.appendChild(page);

    doc.getElementById('sg_set_back').onclick = () => page.remove();

    const memGrid = page.querySelector('#sg_set_mems');
    memList.forEach(m => {
      const role = getRoleTag(grp, m.id);
      const it = doc.createElement('div');
      it.className = 'sg-mem-item';
      it.innerHTML = `
        <div style="width:42px;height:42px;border-radius:50%;background:#E5E7EB;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:600;color:#4B5563;">${avHTML(m.avatar, m.nick || m.name)}</div>
        <div style="font-size:11px;color:#111827;max-width:56px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${m.nick || m.name}</div>
        ${role ? `<span class="sg-role-tag ${role === '群主' ? 'sg-role-owner' : 'sg-role-admin'}">${role}</span>` : ''}
      `;
      if (isOwner && m.id !== myId) {
        it.onclick = () => {
          const isAdm = grp.admins.includes(m.id);
          if (!win.confirm(isAdm ? `取消「${m.nick || m.name}」的管理员身份？` : `将「${m.nick || m.name}」设为群管理员？`)) return;
          if (isAdm) grp.admins = grp.admins.filter(x => x !== m.id);
          else grp.admins.push(m.id);
          saveGroups();
          sendMyMetaUpdate(grp);
          toast(isAdm ? '已取消管理员' : '已设为管理员');
          openGroupSettings(grp);
        };
      }
      memGrid.appendChild(it);
    });

    doc.getElementById('sg_set_gname').onclick = () => {
      const next = win.prompt('修改群名称 / 备注：', grp.name);
      if (next && next.trim()) {
        grp.name = next.trim();
        grp.customRemark = true;
        saveGroups();
        sendMyMetaUpdate(grp);
        updateGroupHeader();
        openGroupSettings(grp);
      }
    };
    doc.getElementById('sg_set_mynick').onclick = () => {
      const next = win.prompt('修改我在本群的昵称（留空则使用默认昵称）：', grp.myNick || '');
      if (next !== null) {
        grp.myNick = next.trim();
        ensureGroupDefaults(grp);
        saveGroups();
        sendMyMetaUpdate(grp);
        toast('本群昵称已更新');
        openGroupSettings(grp);
      }
    };
    doc.getElementById('sg_set_copy').onclick = () => {
      try { win.navigator.clipboard.writeText(`[GRP_INVITE:${grp.name}|${grp.code}]`); toast('已复制入群卡片代码'); } catch (e) {}
    };
    doc.getElementById('sg_set_clear').onclick = () => {
      if (!win.confirm('确定清空本群本地聊天记录吗？')) return;
      grp.msgs = []; saveGroups(); renderGroupMessages(grp); toast('已清空记录'); page.remove();
    };
    doc.getElementById('sg_set_leave').onclick = () => {
      if (!win.confirm(`确定退出并删除群聊「${grp.name}」吗？`)) return;
      groups = groups.filter(g => g.code !== grp.code);
      saveGroups(); disconnectRoom(); activeGroupCode = null;
      page.remove(); doc.getElementById('sfr_group_page')?.remove();
      toast('已退出群聊');
    };
  }

  // ========== 群聊对话页 ==========
  function updateGroupHeader() {
    const grp = groups.find(g => g.code === activeGroupCode);
    const title = doc.getElementById('sg_chat_title');
    if (title && grp) title.textContent = grp.name;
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
      box.innerHTML = '<div style="margin:auto;color:#9CA3AF;font-size:12px;">群聊已建好，支持发高清图片和 URL 表情包</div>';
      return;
    }
    grp.msgs.forEach(m => {
      const row = doc.createElement('div');
      row.style.cssText = `display:flex;align-items:flex-start;gap:8px;flex-direction:${m.fromMe ? 'row-reverse' : 'row'};`;
      const av = doc.createElement('div');
      av.style.cssText = 'width:34px;height:34px;border-radius:50%;background:#E5E7EB;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:#4B5563;flex:none;margin-top:2px;';
      av.innerHTML = avHTML(m.avatar, m.sender);

      const col = doc.createElement('div');
      col.style.cssText = `display:flex;flex-direction:column;align-items:${m.fromMe ? 'flex-end' : 'flex-start'};max-width:76%;`;
      const role = getRoleTag(grp, m.senderId);
      if (!m.fromMe || role) {
        const nm = doc.createElement('div');
        nm.style.cssText = 'font-size:10.5px;color:#6B7280;margin-bottom:3px;padding:0 3px;display:flex;align-items:center;';
        nm.innerHTML = `${role ? `<span class="sg-role-tag ${role === '群主' ? 'sg-role-owner' : 'sg-role-admin'}">${role}</span>` : ''}<span></span>`;
        nm.querySelector('span:last-child').textContent = m.sender;
        col.appendChild(nm);
      }

      const txt = (m.text || '').trim();
      const isDataImg = txt.startsWith('[IMG:data:image/') && txt.endsWith(']');
      const isUrlImg = (txt.startsWith('[IMG:http://') || txt.startsWith('[IMG:https://')) && txt.endsWith(']');
      const bbl = doc.createElement('div');
      if (isDataImg || isUrlImg) {
        const src = txt.slice(5, -1);
        bbl.style.cssText = 'padding:2px;background:transparent;';
        const img = doc.createElement('img');
        img.src = src;
        img.style.cssText = isUrlImg
          ? 'max-width:135px;max-height:135px;border-radius:10px;display:block;object-fit:contain;cursor:pointer;'
          : 'max-width:210px;max-height:260px;border-radius:12px;display:block;object-fit:cover;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.1);';
        img.onclick = () => previewImage(src);
        bbl.appendChild(img);
      } else {
        bbl.style.cssText = `padding:9px 13px;border-radius:${m.fromMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px'};font-size:13px;line-height:1.45;background:${m.fromMe ? '#18181B' : '#FFF'};color:${m.fromMe ? '#FFF' : '#111827'};box-shadow:0 1px 3px rgba(0,0,0,.05);white-space:pre-wrap;word-break:break-word;`;
        bbl.textContent = m.text;
      }
      const tm = doc.createElement('span');
      tm.style.cssText = 'font-size:9.5px;color:#9CA3AF;margin-top:3px;padding:0 3px;';
      tm.textContent = m.time || '';
      col.appendChild(bbl); col.appendChild(tm);
      row.appendChild(av); row.appendChild(col);
      box.appendChild(row);
    });
    box.scrollTop = box.scrollHeight;
  }

  function openGroupChat(code) {
    ensureCSS();
    const grp = groups.find(g => g.code === code);
    if (!grp) return;
    ensureGroupDefaults(grp);
    activeGroupCode = code;
    const modal = doc.getElementById('st_sum_modal');
    if (!modal) return;
    doc.getElementById('sfr_group_page')?.remove();

    const pendingBar = (grp.pendingInvites && grp.pendingInvites.length)
      ? `<div style="background:#FFFBEB;border-bottom:1px solid #FEF3C7;padding:8px 14px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px;color:#92400E;">
           <span>通知入群：</span>
           ${grp.pendingInvites.map(n => `<button class="sg-btn sg-btn-dark sg-send-inv" data-name="${n}" style="padding:3px 9px;font-size:11px;">发给 ${n}</button>`).join('')}
         </div>`
      : '';

    const page = doc.createElement('div');
    page.id = 'sfr_group_page';
    page.innerHTML = `
      <div class="sg-head">
        <button id="sg_chat_back" class="sg-btn">‹ 群聊</button>
        <div style="text-align:center;min-width:0;flex:1;">
          <div id="sg_chat_title" style="font-size:14.5px;font-weight:700;color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${grp.name}</div>
          <div id="sg_chat_sub" style="font-size:10px;color:#10B981;margin-top:2px;">连接中...</div>
        </div>
        <button id="sg_settings_btn" class="sg-btn" style="font-size:15px;padding:4px 11px;">⋯</button>
      </div>
      ${pendingBar}
      <div class="sg-body" id="sg_chat_body"></div>
      <div class="sg-foot-wrap">
        <div id="sg_emoji_panel" style="display:none;flex-direction:column;gap:8px;padding:9px;background:#F3F4F6;border-radius:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:11.5px;font-weight:600;color:#374151;">群聊表情包 (URL)</span>
            <button id="sg_st_add" class="sg-btn sg-btn-dark" style="padding:3px 9px;font-size:11px;">+ 添加URL</button>
          </div>
          <div id="sg_st_grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-height:145px;overflow-y:auto;"></div>
        </div>
        <div class="sg-tools">
          <button id="sg_btn_emoji" class="sg-tool-btn">表情</button>
          <button id="sg_btn_img" class="sg-tool-btn">高清图片</button>
          <input id="sg_file_img" type="file" accept="image/*" style="display:none;">
        </div>
        <div class="sg-foot">
          <input id="sg_chat_inp" class="sg-inp" placeholder="在群里说点什么...">
          <button id="sg_chat_send" class="sg-btn sg-btn-dark" style="padding:8px 16px;">发送</button>
        </div>
      </div>
    `;
    modal.appendChild(page);

    doc.getElementById('sg_chat_back').onclick = () => { disconnectRoom(); activeGroupCode = null; openGroupList(); };
    doc.getElementById('sg_settings_btn').onclick = () => openGroupSettings(grp);

    // 表情包面板逻辑
    const emPanel = doc.getElementById('sg_emoji_panel');
    const stGrid = doc.getElementById('sg_st_grid');
    function drawStickers() {
      const list = loadStickers();
      stGrid.innerHTML = '';
      if (!list.length) {
        stGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:#9CA3AF;font-size:11.5px;padding:14px 0;">暂无表情包，点右上角「+ 添加URL」</div>';
        return;
      }
      list.forEach(url => {
        const cell = doc.createElement('div');
        cell.style.cssText = 'aspect-ratio:1/1;background:#FFF;border-radius:10px;overflow:hidden;border:1px solid #E5E7EB;cursor:pointer;';
        cell.innerHTML = `<img src="${url}" style="width:100%;height:100%;object-fit:cover;display:block;">`;
        cell.onclick = () => { sendGroupText(code, `[IMG:${url}]`); emPanel.style.display = 'none'; };
        stGrid.appendChild(cell);
      });
    }
    doc.getElementById('sg_btn_emoji').onclick = () => {
      const open = emPanel.style.display === 'none';
      emPanel.style.display = open ? 'flex' : 'none';
      if (open) drawStickers();
    };
    doc.getElementById('sg_st_add').onclick = () => {
      const raw = win.prompt('粘贴表情包图片链接 (https://...)：');
      if (!raw) return;
      const urls = raw.split(/[\n,\s]+/).map(s => s.trim()).filter(u => /^https?:\/\//i.test(u));
      if (!urls.length) return toast('请输入有效图片链接', 'warning');
      saveStickers(Array.from(new Set([...urls, ...loadStickers()])));
      drawStickers();
    };

    // 相册高清发图
    const fileInp = doc.getElementById('sg_file_img');
    doc.getElementById('sg_btn_img').onclick = () => fileInp.click();
    fileInp.onchange = (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      compressImgHD(f, (dataUrl) => sendGroupText(code, `[IMG:${dataUrl}]`));
      fileInp.value = '';
    };

    page.querySelectorAll('.sg-send-inv').forEach(btn => {
      btn.onclick = () => {
        const nm = btn.dataset.name;
        grp.pendingInvites = (grp.pendingInvites || []).filter(x => x !== nm);
        saveGroups();
        page.remove(); disconnectRoom(); activeGroupCode = null;
        if (sendInviteViaPrivateChat(nm, grp)) toast(`已向 ${nm} 发送入群卡片`);
      };
    });

    const doSend = () => {
      const inp = doc.getElementById('sg_chat_inp');
      if (!inp || !inp.value.trim()) return;
      sendGroupText(code, inp.value);
      inp.value = ''; inp.focus();
    };
    doc.getElementById('sg_chat_send').onclick = doSend;
    doc.getElementById('sg_chat_inp').onkeydown = (e) => { if (e.key === 'Enter') doSend(); };

    renderGroupMessages(grp);
    connectGroupRoom(code);
  }

  // ========== 挂载消息页顶部入口 + 私聊入群卡片 ==========
  win.setInterval(() => {
    const toContacts = doc.getElementById('sfr_ov_to_contacts');
    if (toContacts && !doc.getElementById('sfr_ov_grp_wrap')) {
      const wrap = doc.createElement('div');
      wrap.id = 'sfr_ov_grp_wrap';
      wrap.style.cssText = 'display:flex;align-items:center;gap:6px;';
      const b1 = doc.createElement('button');
      b1.className = 'sfr-ov-btn';
      b1.textContent = '群聊';
      b1.onclick = openGroupList;
      const b2 = doc.createElement('button');
      b2.className = 'sfr-ov-btn';
      b2.style.cssText = 'background:#18181B;color:#FFF;';
      b2.textContent = '+ 拉群';
      b2.onclick = openCreateGroupSheet;
      wrap.appendChild(b1); wrap.appendChild(b2);
      toContacts.replaceWith(wrap);
    }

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
              groups.unshift(ensureGroupDefaults({ code: gCode, name: gName || `群聊 ${gCode}`, ownerId: '', admins: [], msgs: [] }));
              saveGroups();
            }
            openGroupChat(gCode);
          };
        }
      });
    }
  }, 350);
})();
