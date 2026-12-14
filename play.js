// ==========================================================================
// 🎧🎨 【Sum工具箱 v11.8 专属拓展模块：第 6 标签页「玩乐」（一起听 + 涂鸦画画）】
// 📌 用法：直接粘贴在 Sum工具箱 v11.8 代码的最末尾（最后一行 })(); 的下方）即可！
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_play_addon_v1) return;
  win.__st_sum_play_addon_v1 = true;

  const K_LIST = 'st_sum_music_list_v1';
  const toast = (msg, type = 'success') => {
    if (win.toastr && win.toastr[type]) win.toastr[type](msg, 'Sum工具箱');
    else win.alert(msg);
  };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;

  // ========== 1. 后台常驻音频引擎（关闭弹窗依然继续播放） ==========
  if (!win.__sumBgAudio) {
    win.__sumBgAudio = new win.Audio();
    win.__sumBgAudio.preload = 'metadata';
  }
  const audio = win.__sumBgAudio;
  let playlist = [];
  try { playlist = JSON.parse(win.localStorage.getItem(K_LIST) || '[]'); } catch (e) { playlist = []; }
  let curIdx = -1;

  function savePlaylist() {
    // 仅持久化网络 URL，本地 Blob 仅在本次会话有效
    const persist = playlist.filter(x => x && !x.isLocal);
    try { win.localStorage.setItem(K_LIST, JSON.stringify(persist)); } catch (e) {}
  }

  function playTrack(idx) {
    if (idx < 0 || idx >= playlist.length) return;
    curIdx = idx;
    const tr = playlist[idx];
    if (audio.src !== tr.url) audio.src = tr.url;
    audio.play().catch(() => toast('音频加载失败或需点击播放', 'warning'));
    syncPlayerUI();
  }

  audio.addEventListener('ended', () => {
    if (playlist.length > 0) playTrack((curIdx + 1) % playlist.length);
  });

  function fmtTime(sec) {
    if (!sec || isNaN(sec)) return '00:00';
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function syncPlayerUI() {
    const titleEl = doc.getElementById('sum_mu_title');
    const playBtn = doc.getElementById('sum_mu_play');
    const progEl = doc.getElementById('sum_mu_prog');
    const timeEl = doc.getElementById('sum_mu_time');
    const listEl = doc.getElementById('sum_mu_list');
    if (!titleEl) return;

    const cur = playlist[curIdx];
    titleEl.textContent = cur ? cur.name : '未播放音乐';
    if (playBtn) playBtn.textContent = audio.paused ? '▶ 播放' : '⏸ 暂停';
    if (progEl && audio.duration) progEl.value = String(Math.round((audio.currentTime / audio.duration) * 100));
    if (timeEl) timeEl.textContent = `${fmtTime(audio.currentTime)} / ${fmtTime(audio.duration)}`;

    if (listEl) {
      if (!playlist.length) {
        listEl.innerHTML = '<div class="sum-muted">歌单为空，可上传本地 MP3 或粘贴音频直链</div>';
      } else {
        listEl.innerHTML = '';
        playlist.forEach((tr, i) => {
          const row = doc.createElement('div');
          row.className = 'sum-snap-item';
          row.style.cursor = 'pointer';
          row.innerHTML = `
            <div style="min-width:0;flex:1;display:flex;align-items:center;gap:6px;">
              <span style="font-size:11px;color:${i === curIdx ? '#111827' : '#9CA3AF'};font-weight:${i === curIdx ? '700' : '400'};">${i === curIdx ? '♪' : (i + 1)}</span>
              <span style="font-size:12px;font-weight:${i === curIdx ? '600' : '400'};color:${i === curIdx ? '#111827' : '#374151'};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
            </div>
            <button class="sum-btn-link sum-mu-del" style="color:#9CA3AF;">✕</button>
          `;
          row.querySelector('span:last-child').textContent = tr.name;
          row.onclick = (e) => { if (!e.target.classList.contains('sum-mu-del')) playTrack(i); };
          row.querySelector('.sum-mu-del').onclick = (e) => {
            e.stopPropagation();
            if (tr.isLocal && tr.url.startsWith('blob:')) try { win.URL.revokeObjectURL(tr.url); } catch (err) {}
            playlist.splice(i, 1);
            if (curIdx === i) { audio.pause(); curIdx = -1; }
            else if (curIdx > i) curIdx--;
            savePlaylist(); syncPlayerUI();
          };
          listEl.appendChild(row);
        });
      }
    }
  }
  audio.addEventListener('timeupdate', () => {
    const progEl = doc.getElementById('sum_mu_prog');
    const timeEl = doc.getElementById('sum_mu_time');
    if (progEl && audio.duration) progEl.value = String(Math.round((audio.currentTime / audio.duration) * 100));
    if (timeEl) timeEl.textContent = `${fmtTime(audio.currentTime)} / ${fmtTime(audio.duration)}`;
  });
  audio.addEventListener('play', syncPlayerUI);
  audio.addEventListener('pause', syncPlayerUI);

  // ========== 2. 画板持久化状态（关闭弹窗不丢画作） ==========
  let savedCanvasDataUrl = '';

  // ========== 3. 自动挂载「玩乐」标签页到 Sum工具箱弹窗 ==========
  function injectPlayTab(modal) {
    if (!modal || modal.dataset.sumPlayInjected) return;
    const seg = modal.querySelector('.sum-head .sum-seg');
    const body = modal.querySelector('.sum-body');
    if (!seg || !body) return;
    modal.dataset.sumPlayInjected = '1';

    // 添加样式
    if (!doc.getElementById('st_sum_play_css')) {
      const st = doc.createElement('style');
      st.id = 'st_sum_play_css';
      st.textContent = `
        .sum-play-upload{position:relative;overflow:hidden;display:inline-flex;align-items:center;justify-content:center}
        .sum-play-upload input[type="file"]{position:absolute;inset:0;opacity:0;font-size:0;cursor:pointer}
        #sum_draw_canvas{width:100%;height:210px;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;touch-action:none;cursor:crosshair;display:block}
        .sum-color-dot{width:20px;height:20px;border-radius:50%;border:1.5px solid #E5E7EB;cursor:pointer;flex:none;transition:transform .15s}
        .sum-color-dot.active{border:2.5px solid #18181B;transform:scale(1.15)}
      `;
      doc.head.appendChild(st);
    }

    // 1. 插入第 6 个标签按钮「玩乐」
    const tabBtn = doc.createElement('div');
    tabBtn.className = 'sum-tab';
    tabBtn.dataset.tab = 'play';
    tabBtn.textContent = '玩乐';
    seg.appendChild(tabBtn);

    const c = getCtx();
    const charName = (c && c.name2) ? c.name2 : 'TA';

    // 2. 插入「玩乐」内容面板
    const pane = doc.createElement('div');
    pane.className = 'sum-pane';
    pane.dataset.pane = 'play';
    pane.innerHTML = `
      <!-- 一起听模块 -->
      <div>
        <div class="sum-sec-head">
          <span>🎧 和 ${charName} 一起听</span>
          <button id="sum_mu_share" class="sum-btn-link" style="color:#111827;">递耳机给TA ↗</button>
        </div>
        <div class="sum-card sum-col">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div id="sum_mu_title" style="font-size:13px;font-weight:600;color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">未播放音乐</div>
            <span id="sum_mu_time" style="font-size:10.5px;color:#9CA3AF;flex:none;">00:00 / 00:00</span>
          </div>
          <input id="sum_mu_prog" type="range" min="0" max="100" value="0" style="width:100%;accent-color:#18181B;margin:2px 0;">
          <div class="sum-row">
            <button id="sum_mu_prev" class="sum-btn sum-btn-soft sum-btn-sm">上一首</button>
            <button id="sum_mu_play" class="sum-btn sum-btn-sm" style="flex:1;">▶ 播放</button>
            <button id="sum_mu_next" class="sum-btn sum-btn-soft sum-btn-sm">下一首</button>
          </div>
          <div class="sum-row">
            <input id="sum_mu_url" class="sum-input" placeholder="粘贴 MP3 链接..." style="flex:1;">
            <button id="sum_mu_add_url" class="sum-btn sum-btn-soft sum-btn-sm">添加</button>
            <label class="sum-btn sum-btn-sm sum-play-upload">
              <span>本地传歌</span>
              <input id="sum_mu_file" type="file" accept="audio/*" multiple>
            </label>
          </div>
          <div id="sum_mu_list" style="max-height:110px;overflow-y:auto;"></div>
        </div>
      </div>

      <!-- 一起画画模块 -->
      <div>
        <div class="sum-sec-head">
          <span>🎨 涂鸦画板</span>
          <div style="display:flex;gap:6px;">
            <button id="sum_dr_undo" class="sum-btn-link">撤回</button>
            <button id="sum_dr_clear" class="sum-btn-link" style="color:#9CA3AF;">清空</button>
          </div>
        </div>
        <div class="sum-card sum-col">
          <canvas id="sum_draw_canvas" width="680" height="420"></canvas>
          <div class="sum-row" style="justify-content:space-between;">
            <div id="sum_dr_colors" style="display:flex;gap:6px;align-items:center;">
              ${['#18181B', '#6B7280', '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#FFFFFF'].map((col, idx) =>
                `<div class="sum-color-dot ${idx === 0 ? 'active' : ''}" data-col="${col}" style="background:${col};" title="${col === '#FFFFFF' ? '橡皮擦' : ''}"></div>`
              ).join('')}
            </div>
            <input id="sum_dr_size" type="range" min="2" max="24" value="5" style="width:74px;accent-color:#18181B;">
          </div>
          <div class="sum-row">
            <button id="sum_dr_send" class="sum-btn" style="flex:1;">作为图片发进酒馆</button>
            <button id="sum_dr_save" class="sum-btn sum-btn-soft">存 PNG</button>
          </div>
        </div>
      </div>
    `;
    body.appendChild(pane);

    // 绑定标签页切换
    tabBtn.onclick = () => {
      modal.querySelectorAll('.sum-tab').forEach(x => x.classList.toggle('active', x.dataset.tab === 'play'));
      modal.querySelectorAll('.sum-pane').forEach(x => x.classList.toggle('active', x.dataset.pane === 'play'));
      syncPlayerUI();
    };

    // === 绑定一起听事件 ===
    syncPlayerUI();
    doc.getElementById('sum_mu_play').onclick = () => {
      if (!playlist.length) return toast('请先上传本地歌曲或添加音频链接', 'info');
      if (curIdx === -1) return playTrack(0);
      if (audio.paused) audio.play().catch(() => {});
      else audio.pause();
    };
    doc.getElementById('sum_mu_prev').onclick = () => {
      if (playlist.length) playTrack((curIdx - 1 + playlist.length) % playlist.length);
    };
    doc.getElementById('sum_mu_next').onclick = () => {
      if (playlist.length) playTrack((curIdx + 1) % playlist.length);
    };
    doc.getElementById('sum_mu_prog').oninput = (e) => {
      if (audio.duration) audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
    };
    doc.getElementById('sum_mu_add_url').onclick = () => {
      const inp = doc.getElementById('sum_mu_url');
      const u = (inp.value || '').trim();
      if (!u) return toast('请先粘贴音频链接', 'warning');
      const name = decodeURIComponent(u.split('?')[0].split('/').pop() || '网络音频').replace(/\.\w+$/, '');
      playlist.push({ name, url: u, isLocal: false });
      inp.value = '';
      savePlaylist();
      if (curIdx === -1) playTrack(playlist.length - 1);
      else syncPlayerUI();
      toast(`已添加：${name}`);
    };
    doc.getElementById('sum_mu_file').onchange = (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      files.forEach(f => {
        playlist.push({ name: f.name.replace(/\.\w+$/, ''), url: win.URL.createObjectURL(f), isLocal: true });
      });
      if (curIdx === -1) playTrack(playlist.length - files.length);
      else syncPlayerUI();
      toast(`已导入 ${files.length} 首本地歌曲`);
    };
    doc.getElementById('sum_mu_share').onclick = () => {
      const cur = playlist[curIdx];
      const song = cur ? `《${cur.name}》` : '一首舒缓的歌';
      const ta = doc.getElementById('send_textarea');
      if (!ta) return toast('未找到酒馆输入框', 'warning');
      const text = `*我把另一只耳机轻轻递给${charName}，耳机里正放着${song}。*\n“一起听吧。”`;
      ta.value = (ta.value ? ta.value.trim() + '\n' : '') + text;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      doc.getElementById('st_sum_overlay')?.remove();
      ta.focus();
      toast('已将“一起听”互动填入输入框');
    };

    // === 绑定画板事件 ===
    const cvs = doc.getElementById('sum_draw_canvas');
    const ctx2d = cvs.getContext('2d');
    ctx2d.fillStyle = '#FFFFFF';
    ctx2d.fillRect(0, 0, cvs.width, cvs.height);
    if (savedCanvasDataUrl) {
      const im = new win.Image();
      im.onload = () => ctx2d.drawImage(im, 0, 0);
      im.src = savedCanvasDataUrl;
    }

    let drawing = false, brushColor = '#18181B', brushSize = 5;
    const history = [];
    const pushHistory = () => {
      history.push(ctx2d.getImageData(0, 0, cvs.width, cvs.height));
      if (history.length > 20) history.shift();
    };
    const getPos = (e) => {
      const rect = cvs.getBoundingClientRect();
      const pt = e.touches ? e.touches[0] : e;
      return {
        x: (pt.clientX - rect.left) * (cvs.width / rect.width),
        y: (pt.clientY - rect.top) * (cvs.height / rect.height)
      };
    };

    const startDraw = (e) => {
      if (e.cancelable) e.preventDefault();
      pushHistory();
      drawing = true;
      const p = getPos(e);
      ctx2d.beginPath();
      ctx2d.moveTo(p.x, p.y);
      ctx2d.lineCap = 'round';
      ctx2d.lineJoin = 'round';
      ctx2d.strokeStyle = brushColor;
      ctx2d.lineWidth = brushSize * 2;
      ctx2d.lineTo(p.x + 0.1, p.y + 0.1);
      ctx2d.stroke();
    };
    const moveDraw = (e) => {
      if (!drawing) return;
      if (e.cancelable) e.preventDefault();
      const p = getPos(e);
      ctx2d.lineTo(p.x, p.y);
      ctx2d.stroke();
    };
    const endDraw = () => {
      if (!drawing) return;
      drawing = false;
      savedCanvasDataUrl = cvs.toDataURL('image/png');
    };

    cvs.addEventListener('mousedown', startDraw);
    cvs.addEventListener('mousemove', moveDraw);
    win.addEventListener('mouseup', endDraw);
    cvs.addEventListener('touchstart', startDraw, { passive: false });
    cvs.addEventListener('touchmove', moveDraw, { passive: false });
    win.addEventListener('touchend', endDraw);

    pane.querySelectorAll('.sum-color-dot').forEach(dot => {
      dot.onclick = () => {
        brushColor = dot.dataset.col;
        pane.querySelectorAll('.sum-color-dot').forEach(d => d.classList.toggle('active', d === dot));
      };
    });
    doc.getElementById('sum_dr_size').oninput = (e) => { brushSize = Number(e.target.value) || 5; };
    doc.getElementById('sum_dr_undo').onclick = () => {
      if (!history.length) return;
      ctx2d.putImageData(history.pop(), 0, 0);
      savedCanvasDataUrl = cvs.toDataURL('image/png');
    };
    doc.getElementById('sum_dr_clear').onclick = () => {
      pushHistory();
      ctx2d.fillStyle = '#FFFFFF';
      ctx2d.fillRect(0, 0, cvs.width, cvs.height);
      savedCanvasDataUrl = '';
    };
    doc.getElementById('sum_dr_save').onclick = () => {
      const a = doc.createElement('a');
      a.href = cvs.toDataURL('image/png');
      a.download = `Sum画板_${Date.now().toString().slice(-5)}.png`;
      a.click();
      toast('已保存画作 PNG');
    };
    doc.getElementById('sum_dr_send').onclick = () => {
      cvs.toBlob((blob) => {
        if (!blob) return;
        const fileInput = doc.getElementById('file_form_input');
        if (fileInput && typeof win.DataTransfer !== 'undefined') {
          try {
            const file = new win.File([blob], `drawing_${Date.now()}.png`, { type: 'image/png' });
            const dt = new win.DataTransfer();
            dt.items.add(file);
            fileInput.files = dt.files;
            fileInput.dispatchEvent(new Event('change', { bubbles: true }));
            doc.getElementById('st_sum_overlay')?.remove();
            toast('画作已挂载到酒馆附件，点发送即可给TA看！');
            return;
          } catch (e) {}
        }
        toast('当前界面未找到附件框，已为您自动下载 PNG', 'info');
        doc.getElementById('sum_dr_save').click();
      }, 'image/png');
    };
  }

  // 监听 Sum工具箱弹窗打开，自动注入「玩乐」页
  new win.MutationObserver(() => {
    const modal = doc.getElementById('st_sum_modal');
    if (modal && !modal.dataset.sumPlayInjected) injectPlayTab(modal);
  }).observe(doc.body, { childList: true });
})();
