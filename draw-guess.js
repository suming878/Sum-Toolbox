// ==========================================================================
// 🎨✏️ 【Sum工具箱独立App：apps/draw-guess.js v1.0（真实联机你画我猜）】
// 📌 自动挂载到「好友 -> App抽屉」中，支持双人实时同步画布、随机词库、猜词判分、互换画手
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_app_drawguess_v1) return;
  win.__st_sum_app_drawguess_v1 = true;

  const WORDS = [
    '猫咪', '苹果', '太阳', '眼镜', '蛋糕', '火箭', '雨伞', '幽灵', '吉他', '汉堡',
    '皇冠', '钻石', '仙人掌', '企鹅', '草莓', '咖啡', '耳机', '气球', '闪电', '鲸鱼',
    '蝴蝶', '蘑菇', '相机', '钥匙', '冰淇淋', '纸飞机', '机器人', '棒棒糖', '圣诞树', '月亮'
  ];

  const toast = (msg, type = 'success') => {
    if (win.toastr && win.toastr[type]) win.toastr[type](msg, '你画我猜');
    else win.alert(msg);
  };

  let dgPeer = null, dgConn = null, dgRoom = '';
  let myRole = 'drawer'; // 'drawer' | 'guesser'
  let curWord = '';
  let myScore = 0, peerScore = 0;
  let brushCol = '#18181B', brushSize = 4;
  let isOpen = false;

  const PALETTE_ICON = `<svg class="sfr-svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`;

  function ensureStyles() {
    if (doc.getElementById('st_sum_dg_css')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_dg_css';
    st.textContent = `
      .sdg-box{display:flex;flex-direction:column;gap:9px;padding-bottom:8px}
      .sdg-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .sdg-cvs{width:100%;height:210px;background:#FFF;border:1px solid #E5E7EB;border-radius:12px;touch-action:none;cursor:crosshair;display:block}
      .sdg-row{display:flex;align-items:center;gap:6px}
      .sdg-dot{width:19px;height:19px;border-radius:50%;border:1.5px solid #E5E7EB;cursor:pointer;flex:none}
      .sdg-dot.active{border:2.5px solid #18181B;transform:scale(1.12)}
      .sdg-word-bar{background:var(--sfr-sub,#F6F7F9);border-radius:10px;padding:7px 11px;display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#374151}
      .sdg-log{max-height:76px;overflow-y:auto;background:var(--sfr-sub,#F6F7F9);border-radius:10px;padding:7px 10px;font-size:11.5px;color:#4B5563;display:flex;flex-direction:column;gap:3px}
    `;
    doc.head.appendChild(st);
  }

  function appendLog(txt) {
    const box = doc.getElementById('sdg_log');
    if (!box) return;
    const d = doc.createElement('div');
    d.textContent = txt;
    box.appendChild(d);
    box.scrollTop = box.scrollHeight;
  }

  function drawLineOnCanvas(x1, y1, x2, y2, col, sz) {
    const cvs = doc.getElementById('sdg_canvas');
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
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

  function syncRoleUI() {
    const wEl = doc.getElementById('sdg_word_txt');
    const sEl = doc.getElementById('sdg_score');
    const stEl = doc.getElementById('sdg_room_st');
    const drawTools = doc.getElementById('sdg_draw_tools');
    const guessRow = doc.getElementById('sdg_guess_row');
    if (!wEl) return;

    if (sEl) sEl.textContent = `我 ${myScore} : ${peerScore} 友`;
    if (stEl) stEl.textContent = (dgConn && dgConn.open) ? `已连线 · 房间 ${dgRoom}` : (dgRoom ? `等待好友进房 ${dgRoom}...` : '单机涂鸦 / 未进房');
    if (myRole === 'drawer') {
      wEl.innerHTML = `题目：<b>${curWord || '点右侧抽题'}</b>`;
      if (drawTools) drawTools.style.display = 'flex';
      if (guessRow) guessRow.style.display = 'none';
    } else {
      wEl.innerHTML = `猜词中：<b>${curWord ? `${curWord.length} 个字` : '等待对方出题...'}</b>`;
      if (drawTools) drawTools.style.display = 'none';
      if (guessRow) guessRow.style.display = 'flex';
    }
  }

  function bindConn(conn) {
    dgConn = conn;
    conn.on('open', () => {
      toast(`已连接房间 ${dgRoom}！`);
      appendLog('系统：好友已进入房间，开始游戏吧');
      syncRoleUI();
    });
    conn.on('data', (d) => {
      if (!d || typeof d !== 'object') return;
      if (d.type === 'stroke') drawLineOnCanvas(d.x1, d.y1, d.x2, d.y2, d.col, d.sz);
      else if (d.type === 'clear') clearCanvasLocal();
      else if (d.type === 'word') {
        curWord = d.word;
        myRole = 'guesser';
        clearCanvasLocal();
        appendLog(`系统：对方已出题（${curWord.length}个字），请看画猜词！`);
        syncRoleUI();
      } else if (d.type === 'guess') {
        appendLog(`好友猜：${d.text}`);
        if (myRole === 'drawer' && curWord && d.text.trim() === curWord) {
          peerScore++;
          sendDG({ type: 'bingo', word: curWord });
          toast(`好友猜中了「${curWord}」！`);
          appendLog(`🎉 好友猜中了【${curWord}】！`);
          syncRoleUI();
        }
      } else if (d.type === 'bingo') {
        myScore++;
        toast(`恭喜猜中「${d.word}」！+1分`);
        appendLog(`🎉 猜中啦！答案就是【${d.word}】`);
        syncRoleUI();
      } else if (d.type === 'swap') {
        myRole = d.nextRole;
        curWord = '';
        clearCanvasLocal();
        appendLog(myRole === 'drawer' ? '系统：轮到你来画啦！点“抽题”开始' : '系统：轮到对方画了，请准备猜词');
        syncRoleUI();
      }
    });
    conn.on('close', () => { dgConn = null; appendLog('系统：对方已离开房间'); syncRoleUI(); });
  }

  function joinRoom(code) {
    const clean = (code || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (!clean) return toast('请输入房间号', 'warning');
    if (!win.Peer) return toast('联机组件未就绪，请稍后再试', 'warning');
    leaveRoom(true);
    dgRoom = clean;
    const roomId = `sum-dg-room-${clean}`;
    syncRoleUI();

    const host = new win.Peer(roomId);
    dgPeer = host;
    host.on('open', () => {
      myRole = 'drawer';
      appendLog(`系统：已创建房间【${clean}】，你是画手，等待好友加入`);
      syncRoleUI();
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
          appendLog(`系统：已加入房间【${clean}】，你是猜词方`);
          syncRoleUI();
        });
      }
    });
  }

  function leaveRoom(silent = false) {
    if (dgConn) { try { dgConn.close(); } catch (e) {} dgConn = null; }
    if (dgPeer) { try { dgPeer.destroy(); } catch (e) {} dgPeer = null; }
    dgRoom = ''; curWord = ''; myRole = 'drawer';
    if (!silent) { toast('已退出你画我猜房间', 'info'); syncRoleUI(); }
  }

  function openDrawGuessView(gridEl) {
    ensureStyles();
    isOpen = true;
    const parent = gridEl.parentElement;
    gridEl.style.display = 'none';

    let view = doc.getElementById('sfr_dg_view');
    if (view) view.remove();
    view = doc.createElement('div');
    view.id = 'sfr_dg_view';
    view.className = 'sdg-box';
    view.innerHTML = `
      <div class="sdg-top">
        <button id="sdg_back" class="sfr-pill-btn" style="padding:4px 10px;">← 返回</button>
        <span id="sdg_room_st" style="font-size:11px;color:#6B7280;">单机涂鸦 / 未进房</span>
        <span id="sdg_score" style="font-size:11.5px;font-weight:700;color:#111827;">我 0 : 0 友</span>
      </div>

      <div class="sdg-row">
        <input id="sdg_room_inp" class="sum-input" style="width:76px;flex:none;text-align:center;font-weight:600;" value="${dgRoom || '6688'}" placeholder="房号">
        <button id="sdg_join" class="sum-btn sum-btn-sm" style="flex:1;background:var(--sfr-accent,#18181B);">创建 / 加入房间</button>
        <button id="sdg_swap" class="sfr-pill-btn">换人画</button>
      </div>

      <div class="sdg-word-bar">
        <span id="sdg_word_txt">题目：<b>点右侧抽题</b></span>
        <div style="display:flex;gap:6px;">
          <button id="sdg_roll" class="sfr-pill-btn" style="padding:3px 9px;">抽题</button>
          <button id="sdg_clear" class="sfr-pill-btn" style="padding:3px 9px;">清屏</button>
        </div>
      </div>

      <canvas id="sdg_canvas" class="sdg-cvs" width="640" height="400"></canvas>

      <div id="sdg_draw_tools" class="sdg-row" style="justify-content:space-between;">
        <div style="display:flex;gap:6px;align-items:center;">
          ${['#18181B', '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#FFFFFF'].map((c, i) =>
            `<div class="sdg-dot ${i === 0 ? 'active' : ''}" data-c="${c}" style="background:${c};" title="${c === '#FFFFFF' ? '橡皮' : ''}"></div>`
          ).join('')}
        </div>
        <input id="sdg_size" type="range" min="2" max="18" value="${brushSize}" style="width:76px;accent-color:#18181B;">
      </div>

      <div id="sdg_guess_row" class="sdg-row" style="display:none;">
        <input id="sdg_guess_inp" class="sum-input" placeholder="输入你猜的词..." style="flex:1;">
        <button id="sdg_guess_btn" class="sum-btn sum-btn-sm" style="background:var(--sfr-accent,#18181B);">猜词</button>
      </div>

      <div id="sdg_log" class="sdg-log"><div>提示：双方输入相同房号即可联机画画猜词</div></div>
    `;
    parent.appendChild(view);
    clearCanvasLocal();
    syncRoleUI();

    doc.getElementById('sdg_back').onclick = () => {
      isOpen = false;
      view.remove();
      gridEl.style.display = 'grid';
    };
    doc.getElementById('sdg_join').onclick = () => joinRoom(doc.getElementById('sdg_room_inp').value);
    doc.getElementById('sdg_roll').onclick = () => {
      myRole = 'drawer';
      curWord = WORDS[Math.floor(Math.random() * WORDS.length)];
      clearCanvasLocal();
      sendDG({ type: 'word', word: curWord });
      appendLog(`你抽到了题目：【${curWord}】`);
      syncRoleUI();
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
      syncRoleUI();
    };

    const doGuess = () => {
      const inp = doc.getElementById('sdg_guess_inp');
      const txt = (inp?.value || '').trim();
      if (!txt) return;
      appendLog(`我猜：${txt}`);
      sendDG({ type: 'guess', text: txt });
      inp.value = '';
    };
    doc.getElementById('sdg_guess_btn').onclick = doGuess;
    doc.getElementById('sdg_guess_inp').onkeydown = (e) => { if (e.key === 'Enter') doGuess(); };

    view.querySelectorAll('.sdg-dot').forEach(dot => {
      dot.onclick = () => {
        brushCol = dot.dataset.c;
        view.querySelectorAll('.sdg-dot').forEach(x => x.classList.toggle('active', x === dot));
      };
    });
    doc.getElementById('sdg_size').oninput = (e) => { brushSize = Number(e.target.value) || 4; };

    // 画布触控与实时同步
    const cvs = doc.getElementById('sdg_canvas');
    let drawing = false, lastX = 0, lastY = 0;
    const getPt = (e) => {
      const r = cvs.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      return { x: (p.clientX - r.left) * (cvs.width / r.width), y: (p.clientY - r.top) * (cvs.height / r.height) };
    };
    const down = (e) => {
      if (myRole !== 'drawer') return;
      if (e.cancelable) e.preventDefault();
      drawing = true;
      const p = getPt(e); lastX = p.x; lastY = p.y;
      drawLineOnCanvas(lastX, lastY, p.x + 0.1, p.y + 0.1, brushCol, brushSize);
      sendDG({ type: 'stroke', x1: lastX, y1: lastY, x2: p.x + 0.1, y2: p.y + 0.1, col: brushCol, sz: brushSize });
    };
    const move = (e) => {
      if (!drawing || myRole !== 'drawer') return;
      if (e.cancelable) e.preventDefault();
      const p = getPt(e);
      drawLineOnCanvas(lastX, lastY, p.x, p.y, brushCol, brushSize);
      sendDG({ type: 'stroke', x1: lastX, y1: lastY, x2: p.x, y2: p.y, col: brushCol, sz: brushSize });
      lastX = p.x; lastY = p.y;
    };
    const up = () => { drawing = false; };
    cvs.addEventListener('mousedown', down); cvs.addEventListener('mousemove', move); win.addEventListener('mouseup', up);
    cvs.addEventListener('touchstart', down, { passive: false }); cvs.addEventListener('touchmove', move, { passive: false }); win.addEventListener('touchend', up);
  }

  // 自动监测 App 抽屉，无缝插入「你画我猜」图标
  win.setInterval(() => {
    const grid = doc.querySelector('#st_sum_modal .sfr-app-grid');
    if (!grid || doc.getElementById('sfr_open_app_drawguess')) return;
    if (isOpen && doc.getElementById('sfr_dg_view')) return;

    const item = doc.createElement('div');
    item.id = 'sfr_open_app_drawguess';
    item.className = 'sfr-app-item';
    item.innerHTML = `<div class="sfr-app-icon">${PALETTE_ICON}</div><div class="sfr-app-lbl">你画我猜</div>`;
    item.onclick = () => openDrawGuessView(grid);

    const slot = doc.getElementById('sfr_app_slot_1');
    if (slot && slot.parentElement === grid) grid.insertBefore(item, slot);
    else grid.appendChild(item);
  }, 250);
})();
