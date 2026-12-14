// ==========================================================================
// 🎨✏️ 【Sum工具箱独立App：draw-guess.js v3.5（毛玻璃背景 + 主页同款28px大圆角卡片）】
// 📌 用法：直接覆盖你仓库里的 draw-guess.js，更新扩展并刷新即可
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_app_drawguess_v35) return;
  win.__st_sum_app_drawguess_v35 = true;

  const WORDS = [
    '猫咪', '苹果', '太阳', '眼镜', '蛋糕', '火箭', '雨伞', '幽灵', '吉他', '汉堡',
    '皇冠', '钻石', '仙人掌', '企鹅', '草莓', '咖啡', '耳机', '气球', '闪电', '鲸鱼',
    '蝴蝶', '蘑菇', '相机', '钥匙', '冰淇淋', '纸飞机', '机器人', '棒棒糖', '圣诞树', '月亮'
  ];

  const toast = (msg, type = 'success') => {
    if (win.toastr && win.toastr[type]) win.toastr[type](msg, '你画我猜');
    else win.alert(msg);
  };
  const getMyName = () => {
    try { return JSON.parse(win.localStorage.getItem('st_sum_friend_profile_v3') || '{}').name || '我'; }
    catch (e) { return '我'; }
  };

  const svg = (p, s = 15) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display:block;flex:none;">${p}</svg>`;
  const ICO = {
    back: svg('<path d="m15 18-6-6 6-6"/>', 18),
    dice: svg('<rect width="16" height="16" x="4" y="4" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/>', 14),
    trash: svg('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>', 13),
    swap: svg('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>', 13),
    send: svg('<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>', 14),
    palette: `<svg class="sfr-svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`
  };

  let dgPeer = null, dgConn = null, dgRoom = '';
  let myRole = 'drawer';
  let curWord = '';
  let myScore = 0, peerScore = 0;
  let brushCol = '#18181B', brushSize = 4;
  let showRoomPanel = true;
  let chatLogs = [];

  function ensureStyles() {
    if (doc.getElementById('st_sum_dg_css_v35')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_dg_css_v35';
    st.textContent = `
      /* 底层毛玻璃模糊遮罩 */
      #st_sum_dg_overlay{
        position:fixed;inset:0;z-index:100005;
        background:rgba(17,24,39,.26);
        backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
        display:flex;align-items:center;justify-content:center;padding:14px;
        font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC",sans-serif;
      }
      #st_sum_dg_overlay *{box-sizing:border-box}

      /* 与 Sum工具箱主页同尺寸 + 28px 大圆角卡片 */
      #st_sum_dg_card{
        width:100%;max-width:394px;height:78vh;max-height:665px;
        background:#F4F5F7;color:#111827;border-radius:28px;
        border:1px solid rgba(255,255,255,.85);
        box-shadow:0 24px 60px rgba(17,24,39,.18);
        padding:13px;display:flex;flex-direction:column;gap:9px;
        overflow:hidden;overscroll-behavior:none;
      }

      .sdg-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;flex:none}
      .sdg-icon-btn{
        width:34px;height:34px;border-radius:50%;background:#FFF;color:#111827;
        border:1px solid #ECEEF2;display:flex;align-items:center;justify-content:center;
        cursor:pointer;flex:none;transition:transform .12s;
      }
      .sdg-icon-btn:active{transform:scale(.92)}
      .sdg-room-pill{
        flex:1;height:34px;border-radius:999px;background:#FFF;
        border:1px solid #ECEEF2;padding:0 12px;display:flex;align-items:center;justify-content:center;gap:6px;
        font-size:11.5px;font-weight:600;color:#111827;cursor:pointer;overflow:hidden;
      }
      .sdg-dot-live{width:7px;height:7px;border-radius:50%;flex:none}
      .sdg-score-pill{
        height:34px;border-radius:999px;background:#FFF;border:1px solid #ECEEF2;
        padding:0 11px;display:flex;align-items:center;font-size:11.5px;font-weight:700;color:#111827;flex:none;
      }

      .sdg-drawer-card{
        background:#FFF;border:1px solid #ECEEF2;border-radius:20px;padding:10px 11px;
        display:flex;flex-direction:column;gap:7px;flex:none;
      }
      .sdg-row{display:flex;align-items:center;gap:6px;width:100%}
      .sdg-inp{
        background:#F4F5F7;border:1px solid transparent;border-radius:999px;
        padding:7px 12px;font-size:12px;color:#111827;outline:none;min-width:0;
      }
      .sdg-inp:focus{background:#FFF;border-color:#D1D5DB}
      .sdg-btn{
        height:31px;border-radius:999px;background:#F4F5F7;color:#111827;border:none;
        padding:0 11px;font-size:11.5px;font-weight:600;cursor:pointer;
        display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;flex:none;
      }
      .sdg-btn.dark{background:#18181B;color:#FFF}
      .sdg-btn:active{opacity:.75}

      .sdg-board-wrap{
        flex:1;min-height:150px;background:#FFF;border:1px solid #E8EBF0;border-radius:22px;
        overflow:hidden;position:relative;display:flex;flex-direction:column;
      }
      .sdg-word-float{
        position:absolute;top:9px;left:10px;z-index:5;
        background:rgba(244,245,247,.92);backdrop-filter:blur(8px);
        border:1px solid #ECEEF2;border-radius:999px;padding:3px 11px;
        font-size:11px;font-weight:600;color:#111827;pointer-events:none;
      }
      .sdg-cvs{width:100%;height:100%;display:block;touch-action:none;cursor:crosshair}

      .sdg-palette-bar{
        background:#FFF;border:1px solid #ECEEF2;border-radius:999px;
        padding:6px 10px;display:flex;align-items:center;justify-content:space-between;gap:6px;flex:none;
      }
      .sdg-colors{display:flex;align-items:center;gap:5px;overflow-x:auto;scrollbar-width:none}
      .sdg-colors::-webkit-scrollbar{display:none}
      .sdg-c-dot{
        width:20px;height:20px;border-radius:50%;border:1.5px solid #E5E7EB;
        cursor:pointer;flex:none;transition:transform .14s;
      }
      .sdg-c-dot.active{border:2.5px solid #18181B;transform:scale(1.14)}

      .sdg-chat-card{
        height:146px;background:#FFF;border:1px solid #ECEEF2;border-radius:22px;
        padding:9px 11px;display:flex;flex-direction:column;gap:7px;flex:none;
      }
      .sdg-chat-list{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:5px;padding-right:2px}
      .sdg-chat-list::-webkit-scrollbar{display:none}
      .sdg-bub-row{display:flex;flex-direction:column;align-items:flex-start}
      .sdg-bub-row.me{align-items:flex-end}
      .sdg-bub{
        max-width:84%;padding:5px 11px;border-radius:15px;font-size:11.5px;line-height:1.4;
        background:#F4F5F7;color:#111827;word-break:break-word;
      }
      .sdg-bub-row.me .sdg-bub{background:#18181B;color:#FFF}
      .sdg-sys{text-align:center;font-size:10px;color:#9CA3AF;padding:1px 0}
      .sdg-bingo{
        text-align:center;font-size:11px;font-weight:600;color:#059669;
        background:#ECFDF5;border-radius:999px;padding:3px 11px;margin:2px auto;
      }
      .sdg-send-circle{
        width:32px;height:32px;border-radius:50%;background:#18181B;color:#FFF;border:none;
        display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none;
      }
      .sdg-send-circle:active{opacity:.75}
    `;
    doc.head.appendChild(st);
  }

  function pushChat(role, name, text) {
    chatLogs.push({ role, name, text });
    if (chatLogs.length > 80) chatLogs.shift();
    renderChatList();
  }

  function renderChatList() {
    const box = doc.getElementById('sdg_chat_list');
    if (!box) return;
    box.innerHTML = '';
    chatLogs.forEach(m => {
      if (m.role === 'sys' || m.role === 'bingo') {
        const d = doc.createElement('div');
        d.className = m.role === 'bingo' ? 'sdg-bingo' : 'sdg-sys';
        d.textContent = m.text;
        box.appendChild(d);
      } else {
        const row = doc.createElement('div');
        row.className = 'sdg-bub-row' + (m.role === 'me' ? ' me' : '');
        const bub = doc.createElement('div');
        bub.className = 'sdg-bub';
        bub.textContent = m.role === 'me' ? m.text : `${m.name}: ${m.text}`;
        row.appendChild(bub);
        box.appendChild(row);
      }
    });
    box.scrollTop = box.scrollHeight;
  }

  function drawNormLine(nx1, ny1, nx2, ny2, col, sz) {
    const cvs = doc.getElementById('sdg_canvas');
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(nx1 * cvs.width, ny1 * cvs.height);
    ctx.lineTo(nx2 * cvs.width, ny2 * cvs.height);
    ctx.strokeStyle = col;
    ctx.lineWidth = sz * 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  function clearCanvasLocal() {
    const cvs = doc.getElementById('sdg_canvas');
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, cvs.width, cvs.height);
  }

  function sendDG(payload) {
    if (dgConn && dgConn.open) {
      try { dgConn.send(payload); } catch (e) {}
    }
  }

  function syncUI() {
    const stDot = doc.getElementById('sdg_st_dot');
    const stTxt = doc.getElementById('sdg_room_st');
    const scEl = doc.getElementById('sdg_score');
    const wordFloat = doc.getElementById('sdg_word_float');
    const wordRow = doc.getElementById('sdg_word_row');
    const paletteBar = doc.getElementById('sdg_palette_bar');
    const chatInp = doc.getElementById('sdg_chat_inp');
    const panel = doc.getElementById('sdg_setup_card');
    if (!stTxt) return;

    const online = !!(dgConn && dgConn.open);
    stDot.style.background = online ? '#10B981' : (dgRoom ? '#F59E0B' : '#D1D5DB');
    stTxt.textContent = online ? `房号 ${dgRoom} · 已连线` : (dgRoom ? `房号 ${dgRoom} · 等待中` : '设置房间 ▾');
    scEl.textContent = `${myScore} : ${peerScore}`;
    if (panel) panel.style.display = showRoomPanel ? 'flex' : 'none';

    if (myRole === 'drawer') {
      wordFloat.textContent = curWord ? `题目：${curWord}` : '画手 · 请出题';
      if (wordRow) wordRow.style.display = 'flex';
      if (paletteBar) paletteBar.style.display = 'flex';
      if (chatInp) chatInp.placeholder = '和好友聊天或给点提示...';
    } else {
      wordFloat.textContent = curWord ? `猜词中 · ${curWord.length} 个字` : '猜词方 · 等对方出题';
      if (wordRow) wordRow.style.display = 'none';
      if (paletteBar) paletteBar.style.display = 'none';
      if (chatInp) chatInp.placeholder = '聊天或直接发送猜的答案...';
    }
  }

  function bindConn(conn) {
    dgConn = conn;
    conn.on('open', () => {
      showRoomPanel = false;
      toast(`已连接房间 ${dgRoom}`);
      pushChat('sys', '', '好友已进入房间，开始画画吧');
      syncUI();
    });
    conn.on('data', (d) => {
      if (!d || typeof d !== 'object') return;
      if (d.type === 'stroke') drawNormLine(d.x1, d.y1, d.x2, d.y2, d.col, d.sz);
      else if (d.type === 'clear') clearCanvasLocal();
      else if (d.type === 'word') {
        curWord = d.word;
        myRole = 'guesser';
        clearCanvasLocal();
        pushChat('sys', '', `对方已出题（${curWord.length}个字），请猜词`);
        syncUI();
      } else if (d.type === 'chat') {
        pushChat('peer', d.name || '好友', d.text);
        if (myRole === 'drawer' && curWord && d.text.trim() === curWord) {
          peerScore++;
          sendDG({ type: 'bingo', word: curWord });
          pushChat('bingo', '', `🎉 好友猜中了【${curWord}】`);
          toast(`好友猜中了「${curWord}」！`);
          syncUI();
        }
      } else if (d.type === 'bingo') {
        myScore++;
        pushChat('bingo', '', `🎉 猜中啦！答案是【${d.word}】+1分`);
        toast(`猜中了「${d.word}」！+1分`);
        syncUI();
      } else if (d.type === 'swap') {
        myRole = d.nextRole;
        curWord = '';
        clearCanvasLocal();
        pushChat('sys', '', myRole === 'drawer' ? '轮到你当画手啦' : '轮到对方当画手了');
        syncUI();
      }
    });
    conn.on('close', () => { dgConn = null; pushChat('sys', '', '对方已离开房间'); syncUI(); });
  }

  function joinRoom(code) {
    const clean = (code || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (!clean) return toast('请输入房间号', 'warning');
    if (!win.Peer) return toast('联机组件未就绪，请稍后再试', 'warning');
    leaveRoom(true);
    dgRoom = clean;
    const roomId = `sum-dg35-room-${clean}`;
    syncUI();

    const host = new win.Peer(roomId);
    dgPeer = host;
    host.on('open', () => {
      myRole = 'drawer';
      pushChat('sys', '', `已创建房间 ${clean}，等待好友加入`);
      syncUI();
    });
    host.on('connection', (conn) => bindConn(conn));
    host.on('error', (err) => {
      if (err && err.type === 'unavailable-id') {
        try { host.destroy(); } catch (e) {}
        const guest = new win.Peer();
        dgPeer = guest;
        guest.on('open', () => {
          myRole = 'guesser';
          bindConn(guest.connect(roomId, { reliable: true }));
          pushChat('sys', '', `已加入房间 ${clean}`);
          syncUI();
        });
      }
    });
  }

  function leaveRoom(silent = false) {
    if (dgConn) { try { dgConn.close(); } catch (e) {} dgConn = null; }
    if (dgPeer) { try { dgPeer.destroy(); } catch (e) {} dgPeer = null; }
    dgRoom = ''; curWord = ''; myRole = 'drawer';
    if (!silent) syncUI();
  }

  function openDGModal() {
    ensureStyles();
    doc.getElementById('st_sum_dg_overlay')?.remove();

    const ov = doc.createElement('div');
    ov.id = 'st_sum_dg_overlay';
    ov.innerHTML = `
      <div id="st_sum_dg_card">
        <div class="sdg-nav">
          <button id="sdg_exit" class="sdg-icon-btn" title="返回">${ICO.back}</button>
          <div id="sdg_toggle_panel" class="sdg-room-pill">
            <span id="sdg_st_dot" class="sdg-dot-live" style="background:#D1D5DB;"></span>
            <span id="sdg_room_st" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">设置房间 ▾</span>
          </div>
          <div id="sdg_score" class="sdg-score-pill">0 : 0</div>
        </div>

        <div id="sdg_setup_card" class="sdg-drawer-card">
          <div class="sdg-row">
            <input id="sdg_room_inp" class="sdg-inp" style="width:68px;flex:none;text-align:center;font-weight:600;" value="${dgRoom || '6688'}" placeholder="房号">
            <button id="sdg_join" class="sdg-btn dark" style="flex:1;">创建 / 加入</button>
            <button id="sdg_swap" class="sdg-btn">${ICO.swap}<span>换人</span></button>
          </div>
          <div id="sdg_word_row" class="sdg-row">
            <input id="sdg_custom_word" class="sdg-inp" placeholder="输入自定义题目..." style="flex:1;">
            <button id="sdg_set_word" class="sdg-btn dark">出题</button>
            <button id="sdg_roll" class="sdg-btn" title="随机抽题">${ICO.dice}</button>
          </div>
        </div>

        <div class="sdg-board-wrap">
          <div id="sdg_word_float" class="sdg-word-float">画手 · 请出题</div>
          <canvas id="sdg_canvas" class="sdg-cvs" width="720" height="540"></canvas>
        </div>

        <div id="sdg_palette_bar" class="sdg-palette-bar">
          <div class="sdg-colors">
            ${['#18181B', '#6B7280', '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#FFFFFF'].map((c, i) =>
              `<div class="sdg-c-dot ${i === 0 ? 'active' : ''}" data-c="${c}" style="background:${c};" title="${c === '#FFFFFF' ? '橡皮' : ''}"></div>`
            ).join('')}
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex:none;">
            <input id="sdg_size" type="range" min="2" max="18" value="${brushSize}" style="width:52px;accent-color:#18181B;">
            <button id="sdg_clear" class="sdg-btn" style="height:26px;padding:0 9px;" title="清屏">${ICO.trash}</button>
          </div>
        </div>

        <div class="sdg-chat-card">
          <div id="sdg_chat_list" class="sdg-chat-list"></div>
          <div class="sdg-row">
            <input id="sdg_chat_inp" class="sdg-inp" placeholder="聊天或直接发送猜的答案..." style="flex:1;">
            <button id="sdg_chat_send" class="sdg-send-circle">${ICO.send}</button>
          </div>
        </div>
      </div>
    `;
    doc.body.appendChild(ov);
    clearCanvasLocal();
    if (!chatLogs.length) pushChat('sys', '', '点顶部胶囊可随时展开/收起房间与出题栏');
    else renderChatList();
    syncUI();

    doc.getElementById('sdg_exit').onclick = () => ov.remove();
    doc.getElementById('sdg_toggle_panel').onclick = () => { showRoomPanel = !showRoomPanel; syncUI(); };
    doc.getElementById('sdg_join').onclick = () => joinRoom(doc.getElementById('sdg_room_inp').value);

    const applyWord = (w) => {
      const clean = (w || '').trim();
      if (!clean) return toast('请输入题目内容', 'warning');
      myRole = 'drawer';
      curWord = clean;
      clearCanvasLocal();
      sendDG({ type: 'word', word: curWord });
      pushChat('sys', '', `已出题：【${curWord}】`);
      showRoomPanel = false;
      syncUI();
    };
    doc.getElementById('sdg_set_word').onclick = () => { const i = doc.getElementById('sdg_custom_word'); applyWord(i.value); i.value = ''; };
    doc.getElementById('sdg_roll').onclick = () => applyWord(WORDS[Math.floor(Math.random() * WORDS.length)]);
    doc.getElementById('sdg_clear').onclick = () => { if (myRole === 'drawer') { clearCanvasLocal(); sendDG({ type: 'clear' }); } };
    doc.getElementById('sdg_swap').onclick = () => {
      if (!dgConn || !dgConn.open) return toast('请先和好友联机进房', 'info');
      myRole = myRole === 'drawer' ? 'guesser' : 'drawer';
      curWord = '';
      clearCanvasLocal();
      sendDG({ type: 'swap', nextRole: myRole === 'drawer' ? 'guesser' : 'drawer' });
      pushChat('sys', '', myRole === 'drawer' ? '现在由你来画' : '现在由对方来画');
      syncUI();
    };

    const sendChat = () => {
      const inp = doc.getElementById('sdg_chat_inp');
      const txt = (inp?.value || '').trim();
      if (!txt) return;
      const myN = getMyName();
      pushChat('me', myN, txt);
      sendDG({ type: 'chat', name: myN, text: txt });
      inp.value = '';
    };
    doc.getElementById('sdg_chat_send').onclick = sendChat;
    doc.getElementById('sdg_chat_inp').onkeydown = (e) => { if (e.key === 'Enter') sendChat(); };

    ov.querySelectorAll('.sdg-c-dot').forEach(dot => {
      dot.onclick = () => {
        brushCol = dot.dataset.c;
        ov.querySelectorAll('.sdg-c-dot').forEach(x => x.classList.toggle('active', x === dot));
      };
    });
    doc.getElementById('sdg_size').oninput = (e) => { brushSize = Number(e.target.value) || 4; };

    const cvs = doc.getElementById('sdg_canvas');
    let drawing = false, lx = 0, ly = 0;
    const getNorm = (e) => {
      const r = cvs.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      return { x: (p.clientX - r.left) / r.width, y: (p.clientY - r.top) / r.height };
    };
    const down = (e) => {
      if (myRole !== 'drawer') return;
      if (e.cancelable) e.preventDefault();
      drawing = true;
      const p = getNorm(e); lx = p.x; ly = p.y;
      drawNormLine(lx, ly, p.x + 0.001, p.y + 0.001, brushCol, brushSize);
      sendDG({ type: 'stroke', x1: lx, y1: ly, x2: p.x + 0.001, y2: p.y + 0.001, col: brushCol, sz: brushSize });
    };
    const move = (e) => {
      if (!drawing || myRole !== 'drawer') return;
      if (e.cancelable) e.preventDefault();
      const p = getNorm(e);
      drawNormLine(lx, ly, p.x, p.y, brushCol, brushSize);
      sendDG({ type: 'stroke', x1: lx, y1: ly, x2: p.x, y2: p.y, col: brushCol, sz: brushSize });
      lx = p.x; ly = p.y;
    };
    const up = () => { drawing = false; };
    cvs.addEventListener('mousedown', down); cvs.addEventListener('mousemove', move); win.addEventListener('mouseup', up);
    cvs.addEventListener('touchstart', down, { passive: false }); cvs.addEventListener('touchmove', move, { passive: false }); win.addEventListener('touchend', up);
  }

  win.setInterval(() => {
    const grid = doc.querySelector('#st_sum_modal .sfr-app-grid');
    if (!grid || doc.getElementById('sfr_open_app_drawguess')) return;
    const item = doc.createElement('div');
    item.id = 'sfr_open_app_drawguess';
    item.className = 'sfr-app-item';
    item.innerHTML = `<div class="sfr-app-icon">${ICO.palette}</div><div class="sfr-app-lbl">你画我猜</div>`;
    item.onclick = () => openDGModal();
    const slot = doc.getElementById('sfr_app_slot_1');
    if (slot && slot.parentElement === grid) grid.insertBefore(item, slot);
    else grid.appendChild(item);
  }, 250);
})();
