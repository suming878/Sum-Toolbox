// ==========================================================================
// 🎨✏️ 【Sum工具箱独立App：draw-guess.js v2.0（全屏联机你画我猜 / 自定义题目 / 房内实时聊天）】
// 📌 用法：直接覆盖你仓库里的 draw-guess.js，更新扩展并刷新即可
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_app_drawguess_v2) return;
  win.__st_sum_app_drawguess_v2 = true;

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

  let dgPeer = null, dgConn = null, dgRoom = '';
  let myRole = 'drawer'; // 'drawer' | 'guesser'
  let curWord = '';
  let myScore = 0, peerScore = 0;
  let brushCol = '#18181B', brushSize = 4;
  let chatLogs = [];

  const PALETTE_ICON = `<svg class="sfr-svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`;

  function ensureStyles() {
    if (doc.getElementById('st_sum_dg_css_v2')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_dg_css_v2';
    st.textContent = `
      #st_sum_dg_full{position:fixed;inset:0;z-index:100005;background:#F7F8FA;color:#111827;display:flex;flex-direction:column;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC",sans-serif;overscroll-behavior:none}
      #st_sum_dg_full *{box-sizing:border-box}
      .sdg-head{background:#FFF;border-bottom:1px solid #ECEEF2;padding:max(10px,env(safe-area-inset-top,10px)) 12px 10px;display:flex;flex-direction:column;gap:8px;flex:none}
      .sdg-row{display:flex;align-items:center;gap:7px;width:100%}
      .sdg-pill{background:#F3F4F6;color:#111827;border:none;border-radius:99px;padding:6px 12px;font-size:12px;font-weight:500;cursor:pointer;white-space:nowrap;flex:none}
      .sdg-pill.dark{background:#18181B;color:#FFF}
      .sdg-pill:active{opacity:.75}
      .sdg-inp{background:#F3F4F6;border:1px solid transparent;border-radius:10px;padding:7px 10px;font-size:12.5px;color:#111827;outline:none;min-width:0}
      .sdg-inp:focus{background:#FFF;border-color:#D1D5DB}
      .sdg-stage{flex:1;min-height:180px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;overflow:hidden}
      .sdg-cvs-wrap{flex:1;background:#FFF;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden;position:relative}
      .sdg-cvs{width:100%;height:100%;display:block;touch-action:none;cursor:crosshair}
      .sdg-tools{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#FFF;border:1px solid #ECEEF2;border-radius:14px;padding:7px 12px;flex:none}
      .sdg-dot{width:20px;height:20px;border-radius:50%;border:1.5px solid #E5E7EB;cursor:pointer;flex:none}
      .sdg-dot.active{border:2.5px solid #18181B;transform:scale(1.14)}
      .sdg-chat-area{height:165px;background:#FFF;border-top:1px solid #ECEEF2;padding:8px 12px max(10px,env(safe-area-inset-bottom,10px));display:flex;flex-direction:column;gap:7px;flex:none}
      .sdg-chat-list{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:5px;font-size:12px}
      .sdg-msg{line-height:1.45;word-break:break-word;color:#374151}
      .sdg-msg.sys{color:#9CA3AF;font-size:11px;text-align:center}
      .sdg-msg.bingo{color:#059669;font-weight:600;text-align:center;background:#ECFDF5;padding:4px 8px;border-radius:8px}
      .sdg-msg b{color:#111827;margin-right:4px}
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
      const d = doc.createElement('div');
      d.className = 'sdg-msg' + (m.role === 'sys' ? ' sys' : (m.role === 'bingo' ? ' bingo' : ''));
      if (m.role === 'sys' || m.role === 'bingo') d.textContent = m.text;
      else {
        const b = doc.createElement('b'); b.textContent = `${m.name}:`;
        d.appendChild(b); d.appendChild(doc.createTextNode(m.text));
      }
      box.appendChild(d);
    });
    box.scrollTop = box.scrollHeight;
  }

  // 使用 0~1 归一化坐标绘制，保证手机和电脑端画面比例完全一致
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
    const stEl = doc.getElementById('sdg_room_st');
    const scEl = doc.getElementById('sdg_score');
    const drawerBar = doc.getElementById('sdg_drawer_bar');
    const guesserBar = doc.getElementById('sdg_guesser_bar');
    const toolsBar = doc.getElementById('sdg_tools');
    const chatInp = doc.getElementById('sdg_chat_inp');
    const curWordEl = doc.getElementById('sdg_cur_word');
    const hintEl = doc.getElementById('sdg_guesser_hint');
    if (!stEl) return;

    stEl.textContent = (dgConn && dgConn.open) ? `已连线 · 房号 ${dgRoom}` : (dgRoom ? `等待好友进房 ${dgRoom}...` : '未进房（可单机涂鸦）');
    scEl.textContent = `我 ${myScore} : ${peerScore} 友`;

    if (myRole === 'drawer') {
      drawerBar.style.display = 'flex';
      guesserBar.style.display = 'none';
      toolsBar.style.display = 'flex';
      curWordEl.textContent = curWord || '未出题';
      if (chatInp) chatInp.placeholder = '和好友聊天或给点小提示...';
    } else {
      drawerBar.style.display = 'none';
      guesserBar.style.display = 'flex';
      toolsBar.style.display = 'none';
      hintEl.textContent = curWord ? `猜词中：共 ${curWord.length} 个字` : '等待画手出题中...';
      if (chatInp) chatInp.placeholder = '输入聊天内容，或直接发送你猜的词...';
    }
  }

  function bindConn(conn) {
    dgConn = conn;
    conn.on('open', () => {
      toast(`已连接房间 ${dgRoom}`);
      pushChat('sys', '', '—— 好友已进入房间，开始画画聊天吧 ——');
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
        pushChat('sys', '', `对方已出题（共 ${curWord.length} 个字），看画猜猜看！`);
        syncUI();
      } else if (d.type === 'chat') {
        pushChat('peer', d.name || '好友', d.text);
        if (myRole === 'drawer' && curWord && d.text.trim() === curWord) {
          peerScore++;
          sendDG({ type: 'bingo', word: curWord });
          pushChat('bingo', '', `🎉 好友猜中了答案【${curWord}】！`);
          toast(`好友猜中了「${curWord}」！`);
          syncUI();
        }
      } else if (d.type === 'bingo') {
        myScore++;
        pushChat('bingo', '', `🎉 恭喜你猜中啦！答案就是【${d.word}】+1分`);
        toast(`猜中了「${d.word}」！+1分`);
        syncUI();
      } else if (d.type === 'swap') {
        myRole = d.nextRole;
        curWord = '';
        clearCanvasLocal();
        pushChat('sys', '', myRole === 'drawer' ? '轮到你当画手啦！可以自定义题目或随机抽题' : '轮到对方当画手了，准备猜词');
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
    const roomId = `sum-dg2-room-${clean}`;
    syncUI();

    const host = new win.Peer(roomId);
    dgPeer = host;
    host.on('open', () => {
      myRole = 'drawer';
      pushChat('sys', '', `已创建房间【${clean}】，你是画手，等好友输入同房号进入`);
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
          pushChat('sys', '', `已加入房间【${clean}】，你是猜词方`);
          syncUI();
        });
      }
    });
  }

  function leaveRoom(silent = false) {
    if (dgConn) { try { dgConn.close(); } catch (e) {} dgConn = null; }
    if (dgPeer) { try { dgPeer.destroy(); } catch (e) {} dgPeer = null; }
    dgRoom = ''; curWord = ''; myRole = 'drawer';
    if (!silent) { toast('已退出房间', 'info'); syncUI(); }
  }

  function openFullscreenDG() {
    ensureStyles();
    const old = doc.getElementById('st_sum_dg_full');
    if (old) old.remove();

    const ov = doc.createElement('div');
    ov.id = 'st_sum_dg_full';
    ov.innerHTML = `
      <div class="sdg-head">
        <div class="sdg-row" style="justify-content:space-between;">
          <button id="sdg_exit" class="sdg-pill">← 退出</button>
          <span id="sdg_room_st" style="font-size:11.5px;color:#6B7280;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">未进房</span>
          <span id="sdg_score" style="font-size:12px;font-weight:700;color:#111827;flex:none;">我 0 : 0 友</span>
        </div>

        <div class="sdg-row">
          <input id="sdg_room_inp" class="sdg-inp" style="width:74px;flex:none;text-align:center;font-weight:600;" value="${dgRoom || '6688'}" placeholder="房号">
          <button id="sdg_join" class="sdg-pill dark" style="flex:1;">创建 / 加入房间</button>
          <button id="sdg_swap" class="sdg-pill">换人画</button>
        </div>

        <!-- 画手出题栏（支持自定义题目 + 随机抽题） -->
        <div id="sdg_drawer_bar" class="sdg-row">
          <span style="font-size:11.5px;color:#6B7280;flex:none;">当前:<b id="sdg_cur_word" style="color:#111827;margin-left:3px;">未出题</b></span>
          <input id="sdg_custom_word" class="sdg-inp" placeholder="输入自定义题目..." style="flex:1;">
          <button id="sdg_set_word" class="sdg-pill dark">出题</button>
          <button id="sdg_roll" class="sdg-pill">随机</button>
        </div>

        <!-- 猜词方提示栏 -->
        <div id="sdg_guesser_bar" class="sdg-row" style="display:none;justify-content:center;background:#F3F4F6;border-radius:10px;padding:7px;">
          <span id="sdg_guesser_hint" style="font-size:12.5px;font-weight:600;color:#111827;">等待画手出题中...</span>
        </div>
      </div>

      <div class="sdg-stage">
        <div class="sdg-cvs-wrap">
          <canvas id="sdg_canvas" class="sdg-cvs" width="800" height="600"></canvas>
        </div>
        <div id="sdg_tools" class="sdg-tools">
          <div style="display:flex;gap:6px;align-items:center;">
            ${['#18181B', '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#FFFFFF'].map((c, i) =>
              `<div class="sdg-dot ${i === 0 ? 'active' : ''}" data-c="${c}" style="background:${c};" title="${c === '#FFFFFF' ? '橡皮' : ''}"></div>`
            ).join('')}
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <input id="sdg_size" type="range" min="2" max="20" value="${brushSize}" style="width:68px;accent-color:#18181B;">
            <button id="sdg_clear" class="sdg-pill" style="padding:4px 10px;">清屏</button>
          </div>
        </div>
      </div>

      <!-- 房间内实时聊天与猜词区 -->
      <div class="sdg-chat-area">
        <div id="sdg_chat_list" class="sdg-chat-list"></div>
        <div class="sdg-row">
          <input id="sdg_chat_inp" class="sdg-inp" placeholder="输入聊天内容或猜词..." style="flex:1;border-radius:99px;padding:8px 14px;">
          <button id="sdg_chat_send" class="sdg-pill dark" style="padding:8px 16px;">发送</button>
        </div>
      </div>
    `;
    doc.body.appendChild(ov);
    clearCanvasLocal();
    if (!chatLogs.length) pushChat('sys', '', '双方输入相同房号进房，支持自定义题目与实时聊天');
    else renderChatList();
    syncUI();

    doc.getElementById('sdg_exit').onclick = () => ov.remove();
    doc.getElementById('sdg_join').onclick = () => joinRoom(doc.getElementById('sdg_room_inp').value);

    const applyWord = (w) => {
      const clean = (w || '').trim();
      if (!clean) return toast('请输入题目内容', 'warning');
      myRole = 'drawer';
      curWord = clean;
      clearCanvasLocal();
      sendDG({ type: 'word', word: curWord });
      pushChat('sys', '', `你出了新题目：【${curWord}】（仅自己可见）`);
      syncUI();
    };
    doc.getElementById('sdg_set_word').onclick = () => {
      const inp = doc.getElementById('sdg_custom_word');
      applyWord(inp.value);
      inp.value = '';
    };
    doc.getElementById('sdg_roll').onclick = () => {
      applyWord(WORDS[Math.floor(Math.random() * WORDS.length)]);
    };
    doc.getElementById('sdg_clear').onclick = () => {
      if (myRole !== 'drawer') return;
      clearCanvasLocal();
      sendDG({ type: 'clear' });
    };
    doc.getElementById('sdg_swap').onclick = () => {
      if (!dgConn || !dgConn.open) return toast('请先和好友联机进房', 'info');
      myRole = myRole === 'drawer' ? 'guesser' : 'drawer';
      curWord = '';
      clearCanvasLocal();
      sendDG({ type: 'swap', nextRole: myRole === 'drawer' ? 'guesser' : 'drawer' });
      pushChat('sys', '', myRole === 'drawer' ? '已切换：现在由你来画！' : '已切换：现在由对方来画');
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

    ov.querySelectorAll('.sdg-dot').forEach(dot => {
      dot.onclick = () => {
        brushCol = dot.dataset.c;
        ov.querySelectorAll('.sdg-dot').forEach(x => x.classList.toggle('active', x === dot));
      };
    });
    doc.getElementById('sdg_size').oninput = (e) => { brushSize = Number(e.target.value) || 4; };

    // 画布触控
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

  // 自动挂载到「好友 -> App抽屉」
  win.setInterval(() => {
    const grid = doc.querySelector('#st_sum_modal .sfr-app-grid');
    if (!grid || doc.getElementById('sfr_open_app_drawguess')) return;
    const item = doc.createElement('div');
    item.id = 'sfr_open_app_drawguess';
    item.className = 'sfr-app-item';
    item.innerHTML = `<div class="sfr-app-icon">${PALETTE_ICON}</div><div class="sfr-app-lbl">你画我猜</div>`;
    item.onclick = () => openFullscreenDG();
    const slot = doc.getElementById('sfr_app_slot_1');
    if (slot && slot.parentElement === grid) grid.insertBefore(item, slot);
    else grid.appendChild(item);
  }, 250);
})();
