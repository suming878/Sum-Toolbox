// Sum-Toolbox 独立模块：多人真实群聊 + 勾选好友直接拉群 (group.js v1.1)
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_group_v11) return;
  win.__st_sum_group_v11 = true;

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

  async function syncData() {
    try { Object.assign(myProf, JSON.parse(lsGet(K_PROFILE) || '{}')); } catch (e) {}
    const pFull = await loadIDB('profile_full', null);
    if (pFull) Object.assign(myProf, pFull);
    const fFull = await loadIDB('friends_full', null);
    if (Array.isArray(fFull)) realFriends = fFull;
    else { try { realFriends = JSON.parse(lsGet(K_FRIENDS) || '[]'); } catch (e) { realFriends = []; } }
  }
  syncData();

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

  function connectGroupRoom(code) {
    disconnectRoom();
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
            broadcastToMembers({ type: 'count', count: onlineCount });
            updateGroupHeader();
          });
          conn.on('data', (data) => {
            if (!data || data.type !== 'gmsg') return;
            receiveGroupMsg(code, data, false);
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
      conn.on('open', updateGroupHeader);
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
      fromMe: !!isMe, sender: data.sender || '群友', avatar: data.avatar || '',
      text: data.text || '', time: data.time || new Date().toTimeString().slice(0, 5)
    });
    saveGroups();
    if (activeGroupCode === code) renderGroupMessages(grp);
  }

  function sendGroupText(code, text) {
    if (!text.trim()) return;
    const payload = {
      type: 'gmsg', sender: myProf.name || '我', avatar: myProf.avatar || '',
      text: text.trim(), time: new Date().toTimeString().slice(0, 5)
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

  function ensureCSS() {
    if (doc.getElementById('st_sum_group_css_v11')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_group_css_v11';
    st.textContent = `
      #sfr_group_page {
        position: absolute; inset: 0; z-index: 80; background: #F2F3F5;
        display: flex; flex-direction: column;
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
        padding: 5px 12px; font-size: 11.5px; font-weight: 500; cursor: pointer;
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
        box-shadow: 0 1px 2px rgba(0,0,0,.03); cursor: pointer;
      }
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

  // 一键勾选好友直接建群弹窗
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
      const grp = { code, name: gName, pendingInvites: names, msgs: [] };
      groups.unshift(grp);
      saveGroups();
      ov.remove();
      openGroupChat(code);
      toast(`已创建「${gName}」，点顶部按钮一键发给好友即可进群`);
    };
  }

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
      box.innerHTML = '<div style="margin:auto;color:#9CA3AF;font-size:12px;">群聊已建好，通知好友点卡片即可进群</div>';
      return;
    }
    grp.msgs.forEach(m => {
      const row = doc.createElement('div');
      row.style.cssText = `display:flex;align-items:flex-start;gap:8px;flex-direction:${m.fromMe ? 'row-reverse' : 'row'};`;
      const av = doc.createElement('div');
      av.style.cssText = 'width:34px;height:34px;border-radius:50%;background:#E5E7EB;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:#4B5563;flex:none;margin-top:2px;';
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
      bbl.style.cssText = `padding:9px 13px;border-radius:${m.fromMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px'};font-size:13px;line-height:1.45;background:${m.fromMe ? '#18181B' : '#FFF'};color:${m.fromMe ? '#FFF' : '#111827'};box-shadow:0 1px 3px rgba(0,0,0,.05);white-space:pre-wrap;word-break:break-word;`;
      bbl.textContent = m.text;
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
    activeGroupCode = code;
    const modal = doc.getElementById('st_sum_modal');
    if (!modal) return;
    doc.getElementById('sfr_group_page')?.remove();

    const pendingBar = (grp.pendingInvites && grp.pendingInvites.length)
      ? `<div id="sg_pending_bar" style="background:#FFFBEB;border-bottom:1px solid #FEF3C7;padding:8px 14px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px;color:#92400E;">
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
          <div style="font-size:14.5px;font-weight:700;color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${grp.name}</div>
          <div id="sg_chat_sub" style="font-size:10px;color:#10B981;margin-top:2px;">连接中...</div>
        </div>
        <button id="sg_copy_code" class="sg-btn">群号</button>
      </div>
      ${pendingBar}
      <div class="sg-body" id="sg_chat_body"></div>
      <div class="sg-foot">
        <input id="sg_chat_inp" class="sg-inp" placeholder="在群里说点什么...">
        <button id="sg_chat_send" class="sg-btn sg-btn-dark" style="padding:8px 16px;">发送</button>
      </div>
    `;
    modal.appendChild(page);

    doc.getElementById('sg_chat_back').onclick = () => { disconnectRoom(); activeGroupCode = null; openGroupList(); };
    doc.getElementById('sg_copy_code').onclick = () => {
      try { win.navigator.clipboard.writeText(`[GRP_INVITE:${grp.name}|${grp.code}]`); toast('已复制入群卡片代码'); } catch (e) {}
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

  // 修复消息页顶部按钮排版 + 渲染入群卡片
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
      wrap.appendChild(b1);
      wrap.appendChild(b2);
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
              groups.unshift({ code: gCode, name: gName || `群聊 ${gCode}`, msgs: [] });
              saveGroups();
            }
            openGroupChat(gCode);
          };
        }
      });
    }
  }, 350);
})();
