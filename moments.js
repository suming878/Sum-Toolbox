// ==========================================================================
// 【Sum工具箱独立模块：moments.js v1.0 · Ins风双分区朋友圈（好友圈云端 / 角色圈纯本地私密）】
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_moments_v1) return;
  win.__st_sum_moments_v1 = true;

  const K_MY_ID = 'st_sum_friend_myid_v1';
  const K_FR_POSTS = 'st_sum_moments_friends_v1';
  const K_CH_POSTS = 'st_sum_moments_char_v1';
  const TOPIC_IN = 'st_sum_cloud_v6/moments_in/';

  const lsGet = k => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;
  const myId = lsGet(K_MY_ID) || `sum-${Math.random().toString(36).slice(2, 6)}`;

  const loadPosts = (k) => { try { return JSON.parse(lsGet(k) || '[]'); } catch (e) { return []; } };
  const savePosts = (k, arr) => {
    const trimmed = arr.slice(0, 40);
    if (!lsSet(k, JSON.stringify(trimmed))) {
      // 超出本地配额时自动清理最早的带图动态
      lsSet(k, JSON.stringify(trimmed.slice(0, 15)));
    }
  };

  let myProfile = { name: lsGet('st_sum_friend_myname_v1') || '我', avatar: '' };
  let friendsCache = [];
  let activeTab = 'friends'; // 'friends' | 'char'
  let frPosts = loadPosts(K_FR_POSTS);
  let chPosts = loadPosts(K_CH_POSTS);
  let client = null;

  const SVG = {
    down: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    plus: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`,
    cam: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="m21 15-3.8-3.8a2 2 0 0 0-2.8 0L6 21"/></svg>`,
    heart: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    heartFill: `<svg width="17" height="17" viewBox="0 0 24 24" fill="#EF4444" stroke="#EF4444" stroke-width="1.75"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    comment: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`,
    lock: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
    spark: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/></svg>`,
    aperture: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m14.31 8 5.74 9.94"/><path d="M9.69 8h11.48"/><path d="m7.38 12 5.74-9.94"/><path d="M9.69 16 3.95 6.06"/><path d="M14.31 16H2.83"/><path d="m16.62 12-5.74 9.94"/></svg>`
  };

  function syncFromIDB(cb) {
    if (!win.indexedDB) { cb && cb(); return; }
    try {
      const req = win.indexedDB.open('ST_Sum_Friends_DB_v1', 1);
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv')) { cb && cb(); return; }
        const tx = db.transaction('kv', 'readonly').objectStore('kv');
        const g1 = tx.get('profile_full'), g2 = tx.get('friends_full');
        let done = 0;
        const fin = () => { if (++done === 2 && cb) cb(); };
        g1.onsuccess = () => { if (g1.result?.v) myProfile = Object.assign(myProfile, g1.result.v); fin(); };
        g1.onerror = fin;
        g2.onsuccess = () => { if (Array.isArray(g2.result?.v)) friendsCache = g2.result.v; fin(); };
        g2.onerror = fin;
      };
      req.onerror = () => cb && cb();
    } catch (e) { cb && cb(); }
  }
  syncFromIDB();

  // ========== 仅「好友圈」走云端同步（角色圈绝不触碰网络） ==========
  function loadMQTT(cb) {
    if (win.mqtt) return cb();
    if (doc.getElementById('st_sum_mqtt_cdn')) {
      const w = win.setInterval(() => { if (win.mqtt) { win.clearInterval(w); cb(); } }, 250);
      return;
    }
    const sc = doc.createElement('script');
    sc.id = 'st_sum_mqtt_cdn';
    sc.src = 'https://cdn.jsdelivr.net/npm/mqtt@5.3.4/dist/mqtt.min.js';
    sc.onload = () => cb();
    doc.head.appendChild(sc);
  }

  function initCloud() {
    if (client) return;
    loadMQTT(() => {
      client = win.mqtt.connect('wss://broker.emqx.io:8084/mqtt', {
        clientId: `sum_mo_${myId}_${Math.random().toString(16).slice(2, 6)}`,
        clean: true, keepalive: 30, reconnectPeriod: 3500
      });
      client.on('connect', () => {
        client.subscribe(`${TOPIC_IN}${myId}`);
      });
      client.on('message', (topic, raw) => {
        try {
          const d = JSON.parse(raw.toString());
          if (!d || d.from === myId) return;
          handleCloudEvent(d);
        } catch (e) {}
      });
    });
  }
  initCloud();

  function broadcastToFriends(payload) {
    if (!client || !client.connected) return;
    const msg = JSON.stringify({ ...payload, from: myId, ts: Date.now() });
    friendsCache.forEach(f => {
      if (f && f.id && f.id !== myId) {
        try { client.publish(`${TOPIC_IN}${f.id}`, msg, { qos: 0 }); } catch (e) {}
      }
    });
  }

  function handleCloudEvent(d) {
    if (d.action === 'new_post' && d.post && d.post.id) {
      if (!frPosts.some(x => x.id === d.post.id)) {
        frPosts.unshift(d.post);
        savePosts(K_FR_POSTS, frPosts);
        renderFeed();
      }
    } else if (d.action === 'like' && d.postId) {
      const p = frPosts.find(x => x.id === d.postId);
      if (p) {
        if (!Array.isArray(p.likes)) p.likes = [];
        const has = p.likes.includes(d.name);
        if (d.liked && !has) p.likes.push(d.name);
        if (!d.liked && has) p.likes = p.likes.filter(n => n !== d.name);
        savePosts(K_FR_POSTS, frPosts);
        renderFeed();
      }
    } else if (d.action === 'comment' && d.postId && d.comment) {
      const p = frPosts.find(x => x.id === d.postId);
      if (p) {
        if (!Array.isArray(p.comments)) p.comments = [];
        p.comments.push(d.comment);
        savePosts(K_FR_POSTS, frPosts);
        renderFeed();
      }
    }
  }

  function compressImg(file, maxW, q, cb) {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(maxW / img.width, maxW / img.height, 1);
        const cv = doc.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * sc));
        cv.height = Math.max(1, Math.round(img.height * sc));
        const ctx = cv.getContext('2d');
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/jpeg', q));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }

  function fmtDate(ts) {
    const d = new Date(ts || Date.now());
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${mm}-${dd} ${hh}:${mi}`;
  }

  function injectCSS() {
    if (doc.getElementById('sum_moments_v1_css')) return;
    const st = doc.createElement('style');
    st.id = 'sum_moments_v1_css';
    st.textContent = `
      #sum_moments_full {
        position: fixed; inset: 0; z-index: 999998; background: #F9FAFC;
        display: flex; flex-direction: column;
        padding-top: env(safe-area-inset-top, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
        box-sizing: border-box;
      }
      .smo-top {
        display: flex; align-items: center; justify-content: space-between;
        padding: 10px 14px; background: #FFFFFF; border-bottom: 1px solid #F1F2F4; flex: none;
      }
      .smo-icon-btn {
        width: 34px; height: 34px; border-radius: 50%; border: none;
        background: transparent; color: #1F2937; display: flex; align-items: center; justify-content: center; cursor: pointer;
      }
      .smo-seg {
        display: inline-flex; background: #F3F4F6; border-radius: 99px; padding: 3px; gap: 2px;
      }
      .smo-seg-btn {
        border: none; background: transparent; color: #6B7280; font-size: 12.5px; font-weight: 600;
        padding: 5px 14px; border-radius: 99px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;
      }
      .smo-seg-btn.active { background: #FFFFFF; color: #111827; box-shadow: 0 1px 4px rgba(0,0,0,.06); }

      .smo-privacy-bar {
        padding: 7px 16px; font-size: 11px; color: #6B7280; background: #F4F5F7;
        display: flex; align-items: center; justify-content: center; gap: 5px; flex: none;
      }
      .smo-feed {
        flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch;
        padding: 12px 14px 28px; display: flex; flex-direction: column; gap: 12px;
      }
      .smo-card {
        background: #FFFFFF; border: 1px solid #ECEEF2; border-radius: 18px;
        padding: 13px 14px; display: flex; flex-direction: column; gap: 10px;
        box-shadow: 0 2px 10px rgba(17,24,39,.03);
      }
      .smo-c-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .smo-c-user { display: flex; align-items: center; gap: 9px; min-width: 0; }
      .smo-av {
        width: 36px; height: 36px; border-radius: 50%; background: #F3F4F6;
        overflow: hidden; flex: none; display: flex; align-items: center; justify-content: center;
        font-size: 13px; font-weight: 700; color: #4B5563;
      }
      .smo-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .smo-name { font-size: 13.5px; font-weight: 700; color: #111827; }
      .smo-time { font-size: 10.5px; color: #9CA3AF; margin-top: 1px; }
      .smo-txt { font-size: 13.5px; color: #1F2937; line-height: 1.55; white-space: pre-wrap; word-break: break-word; }
      .smo-img { width: 100%; max-height: 320px; border-radius: 12px; object-fit: cover; display: block; background: #F3F4F6; cursor: pointer; }
      .smo-acts { display: flex; align-items: center; justify-content: space-between; padding-top: 2px; }
      .smo-acts-l { display: flex; align-items: center; gap: 16px; }
      .smo-act-btn {
        background: transparent; border: none; color: #4B5563; font-size: 12px; font-weight: 500;
        display: inline-flex; align-items: center; gap: 5px; cursor: pointer; padding: 4px 0;
      }
      .smo-char-btn {
        background: #F4F5F7; color: #111827; border: none; border-radius: 99px;
        padding: 5px 11px; font-size: 11.5px; font-weight: 600; cursor: pointer;
        display: inline-flex; align-items: center; gap: 4px;
      }
      .smo-char-btn:active { background: #E5E7EB; }
      .smo-likes-line { font-size: 11.5px; color: #6B7280; background: #F9FAFC; padding: 6px 10px; border-radius: 10px; }
      .smo-cmts { display: flex; flex-direction: column; gap: 5px; background: #F9FAFC; padding: 8px 10px; border-radius: 11px; }
      .smo-cmt { font-size: 12px; color: #374151; line-height: 1.45; word-break: break-word; }
      .smo-cmt b { color: #111827; font-weight: 700; margin-right: 5px; }

      .smo-sheet-ov { position: fixed; inset: 0; z-index: 999999; background: rgba(0,0,0,.35); display: flex; align-items: flex-end; justify-content: center; }
      .smo-sheet {
        width: 100%; max-height: 82%; background: #FFF; border-radius: 22px 22px 0 0;
        padding: 16px 16px calc(20px + env(safe-area-inset-bottom,0px));
        display: flex; flex-direction: column; gap: 12px; box-sizing: border-box; overflow-y: auto;
      }
    `;
    doc.head.appendChild(st);
  }

  // 召唤酒馆 Char 给私密角色圈动态点赞+评论
  function openCharReactPicker(post) {
    const ctx = getCtx();
    const chars = (ctx && Array.isArray(ctx.characters)) ? ctx.characters : [];
    if (!chars.length) { win.alert('未检测到酒馆角色卡'); return; }

    doc.getElementById('smo_char_pk')?.remove();
    const ov = doc.createElement('div'); ov.id = 'smo_char_pk'; ov.className = 'smo-sheet-ov';
    ov.innerHTML = `
      <div class="smo-sheet">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:15px;font-weight:700;color:#111827;">邀请哪位角色刷到这条动态？</span>
          <button id="smo_cp_c" style="background:#F3F4F6;color:#4B5563;border:none;border-radius:99px;padding:5px 12px;font-size:12px;cursor:pointer;">取消</button>
        </div>
        <div id="smo_cp_list" style="display:flex;flex-direction:column;gap:8px;max-height:320px;overflow-y:auto;"></div>
      </div>
    `;
    doc.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#smo_cp_c').onclick = () => ov.remove();

    const box = ov.querySelector('#smo_cp_list');
    chars.slice(0, 40).forEach(ch => {
      if (!ch || !ch.name) return;
      const avUrl = ch.avatar ? `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}` : '';
      const row = doc.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:#F7F8FA;border-radius:14px;';
      row.innerHTML = `<div style="display:flex;align-items:center;gap:10px;min-width:0;"><div class="smo-av">${avUrl ? `<img src="${avUrl}">` : ch.name.slice(0, 1)}</div><span style="font-size:13.5px;font-weight:600;color:#111827;">${ch.name}</span></div><button style="background:#18181B;color:#FFF;border:none;border-radius:99px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;">邀请互动</button>`;
      row.querySelector('button').onclick = async () => {
        ov.remove();
        if (!Array.isArray(post.likes)) post.likes = [];
        if (!post.likes.includes(ch.name)) post.likes.push(ch.name);
        if (!Array.isArray(post.comments)) post.comments = [];
        const tempCmt = { name: ch.name, text: '正在输入评论...' };
        post.comments.push(tempCmt);
        savePosts(K_CH_POSTS, chPosts);
        renderFeed();

        try {
          if (typeof ctx.generateQuietPrompt === 'function') {
            const prompt = `你现在是${ch.name}。你在私密朋友圈刷到了${myProfile.name || '用户'}刚发的动态：「${post.text || '（分享了一张照片）'}」。请完全符合${ch.name}的性格与口吻，写一条简短的朋友圈评论（不超过35字，自然口语，不要加引号和动作描写）。`;
            const reply = await ctx.generateQuietPrompt({ quietPrompt: prompt });
            const clean = String(reply || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim().slice(0, 80);
            tempCmt.text = clean || '拍得挺好看的。';
          } else {
            tempCmt.text = '刚刷到，看起来心情不错。';
          }
        } catch (e) {
          tempCmt.text = '刚刷到你这条动态。';
        }
        savePosts(K_CH_POSTS, chPosts);
        renderFeed();
      };
      box.appendChild(row);
    });
  }

  function openComposeSheet() {
    doc.getElementById('smo_compose_ov')?.remove();
    let imgData = '';
    const isChar = activeTab === 'char';
    const ov = doc.createElement('div'); ov.id = 'smo_compose_ov'; ov.className = 'smo-sheet-ov';
    ov.innerHTML = `
      <div class="smo-sheet">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:15px;font-weight:700;color:#111827;">${isChar ? '发私密角色圈' : '发好友朋友圈'}</span>
          <div style="display:flex;gap:8px;">
            <button id="smo_cm_cancel" style="background:#F3F4F6;color:#4B5563;border:none;border-radius:99px;padding:6px 13px;font-size:12px;cursor:pointer;">取消</button>
            <button id="smo_cm_post" style="background:#18181B;color:#FFF;border:none;border-radius:99px;padding:6px 16px;font-size:12px;font-weight:600;cursor:pointer;">发布</button>
          </div>
        </div>
        <textarea id="smo_cm_txt" rows="4" placeholder="记录此刻的想法..." style="width:100%;border:1px solid #ECEEF2;border-radius:14px;padding:10px 12px;font-size:13.5px;color:#111827;outline:none;resize:none;box-sizing:border-box;background:#F9FAFC;"></textarea>
        <div id="smo_cm_prev_wrap" style="display:none;position:relative;width:96px;height:96px;border-radius:12px;overflow:hidden;border:1px solid #ECEEF2;">
          <img id="smo_cm_prev" style="width:100%;height:100%;object-fit:cover;display:block;">
          <button id="smo_cm_del_img" style="position:absolute;top:4px;right:4px;width:20px;height:20px;border-radius:50%;border:none;background:rgba(0,0,0,.65);color:#FFF;font-size:11px;cursor:pointer;">×</button>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <button id="smo_cm_pick_img" style="background:#F3F4F6;color:#1F2937;border:none;border-radius:99px;padding:7px 14px;font-size:12px;font-weight:600;display:inline-flex;align-items:center;gap:6px;cursor:pointer;">${SVG.cam}<span>添加照片</span></button>
          <span style="font-size:11px;color:#9CA3AF;">${isChar ? '仅本地保存 · 好友不可见' : '将同步给你的好友'}</span>
        </div>
        <input id="smo_cm_file" type="file" accept="image/*" style="display:none;">
      </div>
    `;
    doc.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#smo_cm_cancel').onclick = () => ov.remove();

    const fileInp = ov.querySelector('#smo_cm_file');
    const prevWrap = ov.querySelector('#smo_cm_prev_wrap');
    const prevImg = ov.querySelector('#smo_cm_prev');
    ov.querySelector('#smo_cm_pick_img').onclick = () => fileInp.click();
    ov.querySelector('#smo_cm_del_img').onclick = () => { imgData = ''; prevWrap.style.display = 'none'; fileInp.value = ''; };
    fileInp.onchange = e => {
      const f = e.target.files?.[0]; if (!f) return;
      compressImg(f, 560, 0.65, u => { imgData = u; prevImg.src = u; prevWrap.style.display = 'block'; });
    };

    ov.querySelector('#smo_cm_post').onclick = () => {
      const text = (ov.querySelector('#smo_cm_txt').value || '').trim();
      if (!text && !imgData) return;
      const post = {
        id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        authorId: myId,
        authorName: myProfile.name || '我',
        authorAv: myProfile.avatar || '',
        text,
        img: imgData,
        ts: Date.now(),
        likes: [],
        comments: []
      };
      if (isChar) {
        chPosts.unshift(post);
        savePosts(K_CH_POSTS, chPosts);
      } else {
        frPosts.unshift(post);
        savePosts(K_FR_POSTS, frPosts);
        // 云端发给好友时去掉超大头像，只传轻量化内容
        broadcastToFriends({ action: 'new_post', post: { ...post, authorAv: '' } });
      }
      ov.remove();
      renderFeed();
    };
  }

  function renderFeed() {
    const root = doc.getElementById('sum_moments_full');
    if (!root) return;
    const isChar = activeTab === 'char';
    root.querySelector('#smo_tb_fr').classList.toggle('active', !isChar);
    root.querySelector('#smo_tb_ch').classList.toggle('active', isChar);
    root.querySelector('#smo_priv_bar').innerHTML = isChar
      ? `${SVG.lock}<span>角色圈 · 仅存于本地，好友完全不可见</span>`
      : `<span>好友圈 · 仅与已添加的好友实时同步</span>`;

    const list = isChar ? chPosts : frPosts;
    const box = root.querySelector('#smo_feed');
    box.innerHTML = '';

    if (!list.length) {
      box.innerHTML = `<div style="margin:auto;text-align:center;color:#9CA3AF;font-size:12.5px;padding:60px 0;">${isChar ? '私密角色圈还是空的，点右上角 + 发一条让 Char 刷到吧' : '好友圈暂无动态，点右上角 + 发一条分享此刻'}</div>`;
      return;
    }

    list.forEach(p => {
      const card = doc.createElement('div');
      card.className = 'smo-card';
      const isMine = p.authorId === myId;
      let av = p.authorAv || '';
      if (!av) {
        if (isMine) av = myProfile.avatar || '';
        else {
          const fr = friendsCache.find(x => x.id === p.authorId);
          if (fr && fr.avatar) av = fr.avatar;
        }
      }
      const myName = myProfile.name || '我';
      const liked = Array.isArray(p.likes) && p.likes.includes(myName);

      card.innerHTML = `
        <div class="smo-c-head">
          <div class="smo-c-user">
            <div class="smo-av">${av ? `<img src="${av}">` : (p.authorName || '友').slice(0, 1)}</div>
            <div>
              <div class="smo-name">${p.authorName || '好友'}</div>
              <div class="smo-time">${fmtDate(p.ts)}</div>
            </div>
          </div>
          ${isMine ? `<button class="smo-icon-btn smo-del" style="color:#9CA3AF;">${SVG.trash}</button>` : ''}
        </div>
        ${p.text ? `<div class="smo-txt"></div>` : ''}
        ${p.img ? `<img class="smo-img" src="${p.img}">` : ''}
        <div class="smo-acts">
          <div class="smo-acts-l">
            <button class="smo-act-btn smo-like">${liked ? SVG.heartFill : SVG.heart}<span>${(p.likes || []).length || '赞'}</span></button>
            <button class="smo-act-btn smo-cmt-btn">${SVG.comment}<span>${(p.comments || []).length || '评论'}</span></button>
          </div>
          ${isChar ? `<button class="smo-char-btn">${SVG.spark}<span>邀 Char 互动</span></button>` : ''}
        </div>
        ${(p.likes && p.likes.length) ? `<div class="smo-likes-line">${p.likes.join('、')} 觉得很赞</div>` : ''}
        ${(p.comments && p.comments.length) ? `<div class="smo-cmts"></div>` : ''}
      `;

      if (p.text) card.querySelector('.smo-txt').textContent = p.text;
      if (p.comments && p.comments.length) {
        const cmtsBox = card.querySelector('.smo-cmts');
        p.comments.forEach(c => {
          const line = doc.createElement('div');
          line.className = 'smo-cmt';
          line.innerHTML = `<b></b><span></span>`;
          line.querySelector('b').textContent = `${c.name}：`;
          line.querySelector('span').textContent = c.text;
          cmtsBox.appendChild(line);
        });
      }

      const delBtn = card.querySelector('.smo-del');
      if (delBtn) delBtn.onclick = () => {
        if (!win.confirm('确定删除这条动态吗？')) return;
        if (isChar) { chPosts = chPosts.filter(x => x.id !== p.id); savePosts(K_CH_POSTS, chPosts); }
        else { frPosts = frPosts.filter(x => x.id !== p.id); savePosts(K_FR_POSTS, frPosts); }
        renderFeed();
      };

      card.querySelector('.smo-like').onclick = () => {
        if (!Array.isArray(p.likes)) p.likes = [];
        const nextLiked = !p.likes.includes(myName);
        if (nextLiked) p.likes.push(myName);
        else p.likes = p.likes.filter(n => n !== myName);
        savePosts(isChar ? K_CH_POSTS : K_FR_POSTS, list);
        if (!isChar) broadcastToFriends({ action: 'like', postId: p.id, name: myName, liked: nextLiked });
        renderFeed();
      };

      card.querySelector('.smo-cmt-btn').onclick = () => {
        const txt = win.prompt('写一条评论：');
        if (!txt || !txt.trim()) return;
        const cmt = { name: myName, text: txt.trim() };
        if (!Array.isArray(p.comments)) p.comments = [];
        p.comments.push(cmt);
        savePosts(isChar ? K_CH_POSTS : K_FR_POSTS, list);
        if (!isChar) broadcastToFriends({ action: 'comment', postId: p.id, comment: cmt });
        renderFeed();
      };

      const chBtn = card.querySelector('.smo-char-btn');
      if (chBtn) chBtn.onclick = () => openCharReactPicker(p);

      box.appendChild(card);
    });
  }

  function openMomentsFull() {
    injectCSS();
    syncFromIDB(() => {
      doc.getElementById('sum_moments_full')?.remove();
      const root = doc.createElement('div');
      root.id = 'sum_moments_full';
      root.innerHTML = `
        <div class="smo-top">
          <button id="smo_close" class="smo-icon-btn">${SVG.down}</button>
          <div class="smo-seg">
            <button id="smo_tb_fr" class="smo-seg-btn active">好友圈</button>
            <button id="smo_tb_ch" class="smo-seg-btn">${SVG.lock}<span>角色圈</span></button>
          </div>
          <button id="smo_add" class="smo-icon-btn">${SVG.plus}</button>
        </div>
        <div id="smo_priv_bar" class="smo-privacy-bar"></div>
        <div id="smo_feed" class="smo-feed"></div>
      `;
      doc.body.appendChild(root);

      root.querySelector('#smo_close').onclick = () => root.remove();
      root.querySelector('#smo_add').onclick = openComposeSheet;
      root.querySelector('#smo_tb_fr').onclick = () => { activeTab = 'friends'; renderFeed(); };
      root.querySelector('#smo_tb_ch').onclick = () => { activeTab = 'char'; renderFeed(); };
      renderFeed();
    });
  }

  // 自动挂载到主页「App」网格
  win.setInterval(() => {
    const appGrid = doc.querySelector('.sfr-app-grid');
    if (appGrid && !doc.getElementById('sfr_open_app_moments')) {
      const item = doc.createElement('div');
      item.id = 'sfr_open_app_moments';
      item.className = 'sfr-app-item';
      item.innerHTML = `<div class="sfr-app-icon">${SVG.aperture}</div><div class="sfr-app-lbl">朋友圈</div>`;
      item.onclick = openMomentsFull;
      appGrid.insertBefore(item, appGrid.firstChild);
    }
  }, 450);
})();
