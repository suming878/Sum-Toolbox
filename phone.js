// ==========================================================================
// 【Sum工具箱独立模块：phone.js v3.3 · 纯白极简小手机（同款好友聊天UI + 自定义API + 感知 + 世界书）】
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_phone_v33) return;
  win.__st_sum_phone_v33 = true;

  const K_CHARS = 'st_sum_phone_chars_v1';
  const K_MSGS = 'st_sum_phone_msgs_v1';
  const K_WB = 'st_sum_phone_wb_v1';
  const K_CFG = 'st_sum_phone_cfg_v2';

  const lsGet = k => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;

  const loadJSON = (k, def) => { try { const v = JSON.parse(lsGet(k) || 'null'); return v ?? def; } catch (e) { return def; } };
  const saveJSON = (k, v) => lsSet(k, JSON.stringify(v));

  let chars = loadJSON(K_CHARS, []);
  let msgsMap = loadJSON(K_MSGS, {});
  let worldbooks = loadJSON(K_WB, []);
  let cfg = Object.assign({
    myName: lsGet('st_sum_friend_myname_v1') || '我',
    myAvatar: '',
    myAvatarDesc: '',
    avatarChangedAt: 0,
    avatarNotifiedMap: {},
    myPersona: '',
    ctxLimit: 22,
    apiUrl: '',
    apiKey: '',
    apiModel: '',
    apiModels: [],
    temp: 0.85,
    timeAware: true,
    avatarAware: true,
    multiBubble: true
  }, loadJSON(K_CFG, {}));

  let activeTab = 'msg';
  let activeChatId = null;
  let searchKw = '';
  let isGenerating = false;
  let replyQuote = null;

  const SVG = {
    app: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><line x1="10" y1="18" x2="14" y2="18"/></svg>`,
    back: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    down: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    plus: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`,
    search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
    msg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`,
    user: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.6-3.6 4.8-5 8-5s6.4 1.4 8 5"/></svg>`,
    book: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    set: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    send: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`,
    checks: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/></svg>`,
    imp: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    refresh: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
    dots: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>`
  };

  function fmtTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function getRealTimeContext(lastTs) {
    const now = new Date();
    const h = now.getHours();
    const days = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const period = h < 5 ? '凌晨深夜' : h < 8 ? '清晨' : h < 11 ? '上午' : h < 14 ? '中午' : h < 18 ? '下午' : h < 22 ? '晚上' : '深夜';
    let gapTxt = '';
    if (lastTs) {
      const diffMin = Math.floor((Date.now() - lastTs) / 60000);
      if (diffMin >= 1440) gapTxt = `，距离上次聊天已经过去了 ${Math.floor(diffMin / 1440)} 天`;
      else if (diffMin >= 60) gapTxt = `，距离上次聊天隔了 ${Math.floor(diffMin / 60)} 小时`;
      else if (diffMin >= 15) gapTxt = `，距离上次发消息隔了 ${diffMin} 分钟`;
    }
    return `当前真实时间：${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${days[now.getDay()]} ${String(h).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}（${period}${gapTxt}）。请自然结合当前时间段来聊天，不要刻意报时。`;
  }

  function compressImg(file, maxW, cb) {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(maxW / img.width, maxW / img.height, 1);
        const cv = doc.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * sc));
        cv.height = Math.max(1, Math.round(img.height * sc));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/jpeg', 0.78));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }

  function getMatchedWorldbookText(recentText) {
    const active = worldbooks.filter(w => w && w.enabled);
    if (!active.length) return '';
    const lower = String(recentText || '').toLowerCase();
    const matched = [];
    active.forEach(w => {
      if (w.always) { matched.push(`【${w.title}】${w.content}`); return; }
      const ks = String(w.keys || '').split(/[,，、\s]+/).map(x => x.trim().toLowerCase()).filter(Boolean);
      if (ks.some(k => lower.includes(k))) matched.push(`【${w.title}】${w.content}`);
    });
    return matched.length ? matched.join('\n') : '';
  }

  function normalizeBaseUrl(u) {
    return String(u || '').trim().replace(/\/+$/, '').replace(/\/chat\/completions$/i, '').replace(/\/models$/i, '');
  }

  async function generateAIReply(charObj) {
    const fullList = msgsMap[charObj.id] || [];
    const prevMsg = fullList.length >= 2 ? fullList[fullList.length - 2] : null;
    const history = fullList.slice(-(cfg.ctxLimit || 22));
    const wbText = getMatchedWorldbookText(history.map(m => m.text).join('\n'));

    let avatarNote = '';
    const notifiedAt = (cfg.avatarNotifiedMap && cfg.avatarNotifiedMap[charObj.id]) || 0;
    if (cfg.avatarAware && cfg.avatarChangedAt && cfg.avatarChangedAt > notifiedAt) {
      const desc = (cfg.myAvatarDesc || '').trim();
      avatarNote = desc
        ? `[系统感知] 对方刚刚更换了新的聊天头像（新头像画面：${desc}）。如果气氛合适，可以在回复中自然地提起。`
        : `[系统感知] 对方刚刚更换了新的聊天头像。如果气氛合适，可以自然地随口提一句。`;
      if (!cfg.avatarNotifiedMap) cfg.avatarNotifiedMap = {};
      cfg.avatarNotifiedMap[charObj.id] = cfg.avatarChangedAt;
      saveJSON(K_CFG, cfg);
    }

    const sysPrompt = [
      `你正在手机聊天软件上和「${cfg.myName || '我'}」私聊。`,
      `你的名字：${charObj.name}`,
      charObj.persona ? `你的人设与性格：\n${charObj.persona}` : '',
      cfg.myPersona ? `对方（${cfg.myName || '我'}）的设定：\n${cfg.myPersona}` : '',
      cfg.timeAware ? getRealTimeContext(prevMsg?.ts) : '',
      avatarNote,
      wbText ? `相关世界观与设定（世界书）：\n${wbText}` : '',
      cfg.multiBubble
        ? `请完全代入人设，用真实、自然的手机聊天口吻回复（不要加引号、不要写第三人称旁白）。像真人一样连续发 2~3 条短消息时，用 ||| 分隔每一条。`
        : `请完全代入人设，用真实、自然的手机聊天口吻简短回复（不要加引号、不要写旁白动作描写）。`
    ].filter(Boolean).join('\n\n');

    const base = normalizeBaseUrl(cfg.apiUrl);
    if (base && cfg.apiKey && cfg.apiModel) {
      const apiMsgs = [{ role: 'system', content: sysPrompt }];
      history.forEach(m => apiMsgs.push({ role: m.role === 'user' ? 'user' : 'assistant', content: m.raw || m.text }));
      try {
        const res = await win.fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${cfg.apiKey.trim()}` },
          body: JSON.stringify({
            model: cfg.apiModel,
            messages: apiMsgs,
            temperature: Number(cfg.temp ?? 0.85)
          })
        });
        if (!res.ok) {
          const errTxt = await res.text().catch(() => '');
          return [`[API报错 ${res.status}] ${errTxt.slice(0, 80) || '请检查地址、Key或模型名'}`];
        }
        const data = await res.json();
        const raw = String(data?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        if (raw) return splitReplies(raw);
      } catch (e) {
        return ['[网络错误] 无法连接自定义 API，请点右上角设置检查地址'];
      }
    }

    const ctx = getCtx();
    try {
      if (ctx && typeof ctx.generateQuietPrompt === 'function') {
        const histLines = history.map(m => `${m.role === 'user' ? (cfg.myName || '我') : charObj.name}：${m.text}`).join('\n');
        const raw = await ctx.generateQuietPrompt({ quietPrompt: `${sysPrompt}\n\n聊天记录：\n${histLines}` });
        const clean = String(raw || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        if (clean) return splitReplies(clean);
      }
    } catch (e) {}

    return ['还没配置 API 哦，请点消息页右上角齿轮图标填入 API 并拉取模型'];
  }

  function splitReplies(text) {
    if (!cfg.multiBubble) return [text];
    const parts = text.split(/\s*\|\|\|\s*/).map(s => s.trim()).filter(Boolean);
    return parts.length ? parts.slice(0, 4) : [text];
  }

  // ========== 独立全屏设置页 ==========
  function openSettingsPage() {
    doc.getElementById('sum_phone_setpage')?.remove();
    const page = doc.createElement('div');
    page.id = 'sum_phone_setpage';
    page.innerHTML = `
      <div class="sph-top">
        <button id="sp_back" class="sph-icon-btn dark">${SVG.back}</button>
        <span class="sph-title">设置</span>
        <button id="sp_save_top" class="sph-pill-btn dark">保存</button>
      </div>
      <div class="sp-scroll">
        <div class="sp-sec-title">我的资料 · 换头像感知</div>
        <div class="sp-card">
          <div style="display:flex;align-items:center;gap:12px;">
            <div id="sp_my_av" class="sph-av" style="width:52px;height:52px;cursor:pointer;flex:none;">${cfg.myAvatar ? `<img src="${cfg.myAvatar}">` : (cfg.myName || '我').slice(0, 1)}</div>
            <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:5px;">
              <input id="sp_my_name" class="sph-inp" placeholder="我的昵称" value="${cfg.myName || ''}">
              <span style="font-size:11px;color:#8E8E93;">点头像更换照片，AI 会感知到你换了新头像</span>
            </div>
            <input id="sp_av_file" type="file" accept="image/*" style="display:none;">
          </div>
          <input id="sp_av_desc" class="sph-inp" placeholder="可选：新头像画面描述（如：一只抱着草莓的猫）" value="${cfg.myAvatarDesc || ''}">
          <textarea id="sp_my_per" class="sph-inp" rows="2" placeholder="我的人设（性格、称呼、关系...）" style="resize:none;">${cfg.myPersona || ''}</textarea>
        </div>

        <div class="sp-sec-title">AI 真实感知与聊天习惯</div>
        <div class="sp-card">
          <div class="sp-row">
            <div><div class="sp-row-t">真实时间感知</div><div class="sp-row-s">AI 会知道当前几点、星期几及隔了多久没聊</div></div>
            <label class="sp-switch"><input id="sp_sw_time" type="checkbox" ${cfg.timeAware ? 'checked' : ''}><span></span></label>
          </div>
          <div class="sp-div"></div>
          <div class="sp-row">
            <div><div class="sp-row-t">换头像感知</div><div class="sp-row-s">更换头像后，AI 下次聊天会自然提起</div></div>
            <label class="sp-switch"><input id="sp_sw_av" type="checkbox" ${cfg.avatarAware ? 'checked' : ''}><span></span></label>
          </div>
          <div class="sp-div"></div>
          <div class="sp-row">
            <div><div class="sp-row-t">多条连发模式</div><div class="sp-row-s">像真人一样一次连发 2~3 条短气泡</div></div>
            <label class="sp-switch"><input id="sp_sw_multi" type="checkbox" ${cfg.multiBubble ? 'checked' : ''}><span></span></label>
          </div>
        </div>

        <div class="sp-sec-title">自定义 API · 模型与温度</div>
        <div class="sp-card">
          <div class="sph-field">
            <label>API 地址 (Base URL)</label>
            <input id="sp_api_url" class="sph-inp" placeholder="https://api.openai.com/v1" value="${cfg.apiUrl || ''}">
          </div>
          <div class="sph-field">
            <label>API Key</label>
            <input id="sp_api_key" type="password" class="sph-inp" placeholder="sk-..." value="${cfg.apiKey || ''}">
          </div>
          <div class="sph-field">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <label style="margin:0;">选择模型</label>
              <button id="sp_api_fetch" class="sph-pill-btn dark" type="button">${SVG.refresh}<span>拉取模型</span></button>
            </div>
            <select id="sp_api_sel" class="sph-inp" style="margin-top:6px;"></select>
            <input id="sp_api_man" class="sph-inp" style="margin-top:6px;" placeholder="或手动输入模型 ID" value="${cfg.apiModel || ''}">
            <div id="sp_api_st" style="font-size:11px;color:#8E8E93;margin-top:3px;">支持所有 OpenAI 兼容接口</div>
          </div>
          <div class="sph-field">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <label style="margin:0;">温度 (Temperature)</label>
              <span id="sp_temp_v" style="font-size:12.5px;font-weight:700;color:#18181B;">${Number(cfg.temp ?? 0.85).toFixed(2)}</span>
            </div>
            <input id="sp_temp" type="range" min="0" max="2" step="0.05" value="${cfg.temp ?? 0.85}" style="width:100%;accent-color:#18181B;margin-top:6px;">
          </div>
          <div class="sp-row">
            <div class="sp-row-t">上下文记忆条数</div>
            <input id="sp_ctx" type="number" min="4" max="50" value="${cfg.ctxLimit || 22}" style="width:64px;text-align:center;background:#F2F3F5;border:none;border-radius:8px;padding:6px;font-size:13px;font-weight:600;">
          </div>
        </div>
      </div>
    `;
    doc.body.appendChild(page);

    let newAv = cfg.myAvatar || '', avChanged = false;
    const avEl = page.querySelector('#sp_my_av');
    const avFile = page.querySelector('#sp_av_file');
    avEl.onclick = () => avFile.click();
    avFile.onchange = e => {
      const f = e.target.files?.[0]; if (!f) return;
      compressImg(f, 240, url => { newAv = url; avChanged = true; avEl.innerHTML = `<img src="${url}">`; });
    };

    const sel = page.querySelector('#sp_api_sel');
    const man = page.querySelector('#sp_api_man');
    const stEl = page.querySelector('#sp_api_st');
    const tempInp = page.querySelector('#sp_temp');
    const tempV = page.querySelector('#sp_temp_v');
    tempInp.oninput = () => { tempV.textContent = Number(tempInp.value).toFixed(2); };

    const fillModels = list => {
      sel.innerHTML = '';
      if (!list || !list.length) { sel.innerHTML = '<option value="">-- 点右侧拉取模型 --</option>'; return; }
      list.forEach(m => {
        const opt = doc.createElement('option');
        opt.value = m; opt.textContent = m;
        if (m === man.value) opt.selected = true;
        sel.appendChild(opt);
      });
    };
    fillModels(cfg.apiModels || []);
    sel.onchange = () => { if (sel.value) man.value = sel.value; };

    page.querySelector('#sp_api_fetch').onclick = async () => {
      const base = normalizeBaseUrl(page.querySelector('#sp_api_url').value);
      const key = (page.querySelector('#sp_api_key').value || '').trim();
      if (!base || !key) { stEl.textContent = '请先填写 API 地址和 Key'; stEl.style.color = '#EF4444'; return; }
      stEl.textContent = '正在拉取模型...'; stEl.style.color = '#18181B';
      try {
        const r = await win.fetch(`${base}/models`, { headers: { 'Authorization': `Bearer ${key}` } });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = await r.json();
        const ids = (Array.isArray(j?.data) ? j.data : (Array.isArray(j) ? j : []))
          .map(x => x.id || x.name || (typeof x === 'string' ? x : '')).filter(Boolean).sort();
        if (!ids.length) throw new Error('模型列表为空');
        cfg.apiModels = ids;
        fillModels(ids);
        if (!man.value) { man.value = ids[0]; sel.value = ids[0]; }
        stEl.textContent = `拉取成功，共 ${ids.length} 个模型`; stEl.style.color = '#10B981';
      } catch (e) {
        stEl.textContent = `拉取失败 (${e.message})，可手动输入模型 ID`; stEl.style.color = '#EF4444';
      }
    };

    page.querySelector('#sp_back').onclick = () => page.remove();
    page.querySelector('#sp_save_top').onclick = () => {
      const newDesc = (page.querySelector('#sp_av_desc').value || '').trim();
      if (avChanged || (newDesc && newDesc !== cfg.myAvatarDesc)) cfg.avatarChangedAt = Date.now();
      cfg.myAvatar = newAv;
      cfg.myAvatarDesc = newDesc;
      cfg.myName = (page.querySelector('#sp_my_name').value || '').trim() || '我';
      cfg.myPersona = (page.querySelector('#sp_my_per').value || '').trim();
      cfg.timeAware = page.querySelector('#sp_sw_time').checked;
      cfg.avatarAware = page.querySelector('#sp_sw_av').checked;
      cfg.multiBubble = page.querySelector('#sp_sw_multi').checked;
      cfg.apiUrl = (page.querySelector('#sp_api_url').value || '').trim();
      cfg.apiKey = (page.querySelector('#sp_api_key').value || '').trim();
      cfg.apiModel = (man.value || sel.value || '').trim();
      cfg.temp = Number(tempInp.value) || 0.85;
      cfg.ctxLimit = Math.max(4, Math.min(50, Number(page.querySelector('#sp_ctx').value) || 22));
      saveJSON(K_CFG, cfg);
      if (win.toastr) win.toastr.success('设置已保存', '小手机');
      page.remove();
      renderMain();
    };
  }

  function injectCSS() {
    if (doc.getElementById('sum_phone_v33_css')) return;
    const st = doc.createElement('style');
    st.id = 'sum_phone_v33_css';
    st.textContent = `
      #sum_phone_full {
        position: fixed; inset: 0; z-index: 999998; background: #FFFFFF;
        display: flex; flex-direction: column; padding-top: env(safe-area-inset-top, 0px);
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
        box-sizing: border-box; color: #111827;
      }
      .sph-top { height: 50px; padding: 0 12px; display: flex; align-items: center; justify-content: space-between; background: #FFFFFF; border-bottom: 1px solid #F2F4F6; flex: none; }
      .sph-title { font-size: 16.5px; font-weight: 700; color: #111827; }
      .sph-icon-btn { width: 34px; height: 34px; border-radius: 50%; border: none; background: transparent; color: #18181B; display: flex; align-items: center; justify-content: center; cursor: pointer; }
      .sph-icon-btn:active { background: #F3F4F6; }
      .sph-pill-btn { background: #F3F4F6; color: #374151; border: none; border-radius: 99px; padding: 6px 13px; font-size: 12px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; }
      .sph-pill-btn.dark { background: #18181B; color: #FFFFFF; }

      .sph-body { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; background: #FFFFFF; }
      .sph-search-wrap { padding: 10px 14px 6px; }
      .sph-search-box { display: flex; align-items: center; gap: 7px; background: #F4F5F7; border-radius: 12px; padding: 8px 12px; color: #9CA3AF; }
      .sph-search-box input { flex: 1; border: none; background: transparent; font-size: 13.5px; color: #111827; outline: none; min-width: 0; }
      .sph-quick-row { display: flex; gap: 8px; padding: 6px 14px 10px; }
      .sph-quick-btn { flex: 1; background: #F9FAFB; border: 1px solid #ECEEF2; border-radius: 12px; padding: 8px 10px; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 12.5px; font-weight: 600; color: #1F2937; cursor: pointer; }
      .sph-list { display: flex; flex-direction: column; padding-bottom: 20px; }
      .sph-row { display: flex; align-items: center; gap: 12px; padding: 11px 14px; cursor: pointer; position: relative; }
      .sph-row:active { background: #F9FAFB; }
      .sph-row::after { content: ''; position: absolute; left: 76px; right: 14px; bottom: 0; height: 1px; background: #F3F4F6; }
      .sph-av-wrap { position: relative; flex: none; }
      .sph-av { width: 48px; height: 48px; border-radius: 50%; background: #F3F4F6; overflow: hidden; display: flex; align-items: center; justify-content: center; font-size: 16px; font-weight: 700; color: #4B5563; }
      .sph-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .sph-dot { position: absolute; right: 1px; bottom: 1px; width: 11px; height: 11px; border-radius: 50%; background: #22C55E; border: 2px solid #FFFFFF; box-sizing: border-box; }
      .sph-row-mid { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
      .sph-row-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .sph-name { font-size: 14.5px; font-weight: 700; color: #111827; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .sph-time-box { display: inline-flex; align-items: center; gap: 3px; font-size: 11px; color: #9CA3AF; flex: none; }
      .sph-sub { font-size: 12.5px; color: #9CA3AF; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      .sph-nav { height: calc(54px + env(safe-area-inset-bottom, 0px)); padding-bottom: env(safe-area-inset-bottom, 0px); background: #FFFFFF; border-top: 1px solid #F2F4F6; display: grid; grid-template-columns: repeat(4, 1fr); flex: none; box-sizing: border-box; }
      .sph-nav-item { border: none; background: transparent; color: #9CA3AF; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-size: 10.5px; font-weight: 600; cursor: pointer; }
      .sph-nav-item.active { color: #18181B; }

      /* 独立设置页 */
      #sum_phone_setpage { position: fixed; inset: 0; z-index: 1000001; background: #F7F8FA; display: flex; flex-direction: column; padding-top: env(safe-area-inset-top, 0px); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif; box-sizing: border-box; }
      .sp-scroll { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 12px 14px calc(28px + env(safe-area-inset-bottom, 0px)); display: flex; flex-direction: column; gap: 10px; }
      .sp-sec-title { font-size: 12px; font-weight: 700; color: #6B7280; padding: 4px 4px 0; }
      .sp-card { background: #FFFFFF; border: 1px solid #ECEEF2; border-radius: 16px; padding: 13px 14px; display: flex; flex-direction: column; gap: 10px; }
      .sp-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .sp-row-t { font-size: 13.5px; font-weight: 600; color: #111827; }
      .sp-row-s { font-size: 11px; color: #9CA3AF; margin-top: 2px; }
      .sp-div { height: 1px; background: #F3F4F6; }
      .sp-switch { position: relative; display: inline-block; width: 42px; height: 24px; flex: none; }
      .sp-switch input { opacity: 0; width: 0; height: 0; }
      .sp-switch span { position: absolute; inset: 0; background: #E5E7EB; border-radius: 99px; transition: .2s; cursor: pointer; }
      .sp-switch span::before { content: ''; position: absolute; left: 2px; top: 2px; width: 20px; height: 20px; background: #FFF; border-radius: 50%; transition: .2s; box-shadow: 0 1px 3px rgba(0,0,0,.18); }
      .sp-switch input:checked + span { background: #18181B; }
      .sp-switch input:checked + span::before { transform: translateX(18px); }

      /* ========== 纯白极简聊天页（与真实好友聊天页同款清爽风） ========== */
      #sum_phone_chat {
        position: fixed; inset: 0; z-index: 999999; background: #F7F8FA;
        display: flex; flex-direction: column; padding-top: env(safe-area-inset-top, 0px);
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
        box-sizing: border-box; color: #111827;
      }
      .pch-top {
        height: 52px; padding: 0 12px; display: flex; align-items: center; justify-content: space-between;
        background: #FFFFFF; border-bottom: 1px solid #ECEEF2; flex: none;
      }
      .pch-msgs {
        flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch;
        padding: 14px 14px 18px; display: flex; flex-direction: column; gap: 6px;
      }
      .pch-date {
        align-self: center; font-size: 11px; color: #9CA3AF; background: #ECEEF2;
        padding: 3px 10px; border-radius: 99px; margin: 2px 0 8px;
      }
      .pch-row { display: flex; align-items: flex-end; gap: 8px; width: 100%; }
      .pch-row.me { justify-content: flex-end; }
      .pch-row.ai { justify-content: flex-start; }
      .pch-row.gap-top { margin-top: 6px; }

      .pch-av-slot { width: 34px; flex: none; }
      .pch-av {
        width: 34px; height: 34px; border-radius: 50%; background: #E5E7EB;
        overflow: hidden; display: flex; align-items: center; justify-content: center;
        font-size: 12px; font-weight: 700; color: #4B5563;
      }
      .pch-av img { width: 100%; height: 100%; object-fit: cover; display: block; }

      .pch-bbl {
        max-width: 75%; padding: 9px 13px 8px; border-radius: 18px;
        font-size: 14px; line-height: 1.48; word-break: break-word; white-space: pre-wrap; cursor: pointer;
      }
      .pch-row.ai .pch-bbl {
        background: #FFFFFF; color: #111827; border: 1px solid #ECEEF2;
        box-shadow: 0 2px 6px rgba(17, 24, 39, 0.03);
      }
      .pch-row.ai.last .pch-bbl { border-bottom-left-radius: 4px; }
      .pch-row.me .pch-bbl {
        background: #18181B; color: #FFFFFF;
      }
      .pch-row.me.last .pch-bbl { border-bottom-right-radius: 4px; }

      .pch-quote {
        font-size: 11.5px; padding: 4px 8px; margin-bottom: 5px; border-radius: 6px;
        border-left: 2.5px solid currentColor; opacity: 0.78;
        background: rgba(128, 128, 128, 0.12); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .pch-meta {
        float: right; margin: 6px 0 -2px 8px;
        display: inline-flex; align-items: center; gap: 2px;
        font-size: 10px; line-height: 1; user-select: none;
      }
      .pch-row.ai .pch-meta { color: #9CA3AF; }
      .pch-row.me .pch-meta { color: rgba(255, 255, 255, 0.6); }

      .pch-foot {
        background: #FFFFFF; border-top: 1px solid #ECEEF2;
        padding: 8px 12px calc(8px + env(safe-area-inset-bottom, 0px));
        display: flex; flex-direction: column; gap: 6px; flex: none;
      }
      .pch-q-bar {
        display: none; align-items: center; justify-content: space-between; gap: 8px;
        padding: 5px 10px; background: #F7F8FA; border-left: 2.5px solid #18181B; border-radius: 6px;
        font-size: 12px; color: #4B5563;
      }
      .pch-q-bar.show { display: flex; }
      .pch-bar-row { display: flex; align-items: center; gap: 8px; }
      .pch-inp {
        flex: 1; background: #F4F5F7; border: 1px solid #ECEEF2; border-radius: 20px;
        padding: 8px 14px; font-size: 14px; color: #111827; outline: none; min-width: 0;
      }
      .pch-send {
        width: 34px; height: 34px; border-radius: 50%; border: none;
        background: #18181B; color: #FFFFFF; display: flex; align-items: center; justify-content: center;
        cursor: pointer; flex: none;
      }
      .pch-send:active { transform: scale(0.92); }

      .sph-sheet-ov { position: fixed; inset: 0; z-index: 1000002; background: rgba(0,0,0,.35); display: flex; align-items: flex-end; justify-content: center; }
      .sph-sheet { width: 100%; max-height: 84%; background: #FFFFFF; border-radius: 22px 22px 0 0; padding: 16px 16px calc(20px + env(safe-area-inset-bottom,0px)); display: flex; flex-direction: column; gap: 11px; box-sizing: border-box; overflow-y: auto; color: #111827; }
      .sph-field label { display: block; font-size: 12px; font-weight: 700; color: #4B5563; margin-bottom: 5px; }
      .sph-inp { width: 100%; box-sizing: border-box; background: #F7F8FA; border: 1px solid #E5E7EB; border-radius: 12px; padding: 9px 12px; font-size: 13px; color: #111827; outline: none; }
      .sph-wb-card { background: #F9FAFB; border: 1px solid #ECEEF2; border-radius: 14px; padding: 12px 13px; display: flex; flex-direction: column; gap: 7px; }
    `;
    doc.head.appendChild(st);
  }

  function openImportCharSheet() {
    const ctx = getCtx();
    const stChars = (ctx && Array.isArray(ctx.characters)) ? ctx.characters : [];
    doc.getElementById('sph_imp_ov')?.remove();
    const ov = doc.createElement('div'); ov.id = 'sph_imp_ov'; ov.className = 'sph-sheet-ov';
    ov.innerHTML = `<div class="sph-sheet"><div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:15.5px;font-weight:800;">导入酒馆角色卡</span><button id="sph_imp_c" class="sph-pill-btn">关闭</button></div><div id="sph_imp_list" style="display:flex;flex-direction:column;gap:8px;max-height:360px;overflow-y:auto;"></div></div>`;
    doc.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#sph_imp_c').onclick = () => ov.remove();

    const box = ov.querySelector('#sph_imp_list');
    if (!stChars.length) { box.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12.5px;padding:28px 0;">未检测到酒馆角色卡</div>'; return; }
    stChars.slice(0, 60).forEach(ch => {
      if (!ch || !ch.name) return;
      const avUrl = ch.avatar ? `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}` : '';
      const row = doc.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:#F7F8FA;border-radius:14px;gap:10px;';
      row.innerHTML = `<div style="display:flex;align-items:center;gap:10px;min-width:0;"><div class="sph-av" style="width:40px;height:40px;">${avUrl ? `<img src="${avUrl}">` : ch.name.slice(0, 1)}</div><div style="min-width:0;"><div style="font-size:13.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ch.name}</div><div style="font-size:11px;color:#9CA3AF;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(ch.description || ch.personality || '酒馆角色卡').slice(0, 26)}</div></div></div><button class="sph-pill-btn dark" style="flex:none;">导入</button>`;
      row.querySelector('button').onclick = () => {
        const id = `st_${ch.avatar || ch.name}_${Date.now()}`;
        const persona = [ch.description, ch.personality, ch.scenario].filter(Boolean).join('\n').slice(0, 1400);
        const greeting = String(ch.first_mes || '').replace(/\{\{user\}\}/gi, cfg.myName || '我').replace(/\{\{char\}\}/gi, ch.name).trim();
        chars.unshift({ id, name: ch.name, avatar: avUrl, persona, greeting, lastMsg: greeting || '已添加联系人', lastTs: Date.now() });
        if (greeting) msgsMap[id] = [{ role: 'ai', text: greeting, ts: Date.now() }];
        saveJSON(K_CHARS, chars); saveJSON(K_MSGS, msgsMap);
        ov.remove(); renderMain();
      };
      box.appendChild(row);
    });
  }

  function openCustomCharSheet(editChar = null) {
    doc.getElementById('sph_ed_ov')?.remove();
    let imgData = editChar?.avatar || '';
    const ov = doc.createElement('div'); ov.id = 'sph_ed_ov'; ov.className = 'sph-sheet-ov';
    ov.innerHTML = `
      <div class="sph-sheet">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:15.5px;font-weight:800;">${editChar ? '编辑 AI 人设' : '自定义 AI 角色'}</span>
          <button id="sph_ed_c" class="sph-pill-btn">取消</button>
        </div>
        <div style="display:flex;align-items:center;gap:12px;">
          <div id="sph_ed_av" class="sph-av" style="width:54px;height:54px;cursor:pointer;">${imgData ? `<img src="${imgData}">` : '+'}</div>
          <div style="flex:1;"><input id="sph_ed_name" class="sph-inp" placeholder="角色昵称" value="${editChar ? editChar.name : ''}"></div>
          <input id="sph_ed_file" type="file" accept="image/*" style="display:none;">
        </div>
        <textarea id="sph_ed_per" class="sph-inp" rows="4" placeholder="输入 AI 人设、性格、说话风格、与你的关系..." style="resize:none;">${editChar ? (editChar.persona || '') : ''}</textarea>
        <input id="sph_ed_greet" class="sph-inp" placeholder="可选：开场白" value="${editChar ? (editChar.greeting || '') : ''}">
        <div style="display:flex;gap:8px;">
          ${editChar ? `<button id="sph_ed_del" class="sph-pill-btn" style="color:#EF4444;background:#FEF2F2;">删除角色</button>` : ''}
          <button id="sph_ed_save" class="sph-pill-btn dark" style="flex:1;justify-content:center;padding:10px 0;">保存</button>
        </div>
      </div>
    `;
    doc.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#sph_ed_c').onclick = () => ov.remove();

    const fileInp = ov.querySelector('#sph_ed_file');
    const avEl = ov.querySelector('#sph_ed_av');
    avEl.onclick = () => fileInp.click();
    fileInp.onchange = e => {
      const f = e.target.files?.[0]; if (!f) return;
      compressImg(f, 240, u => { imgData = u; avEl.innerHTML = `<img src="${u}">`; });
    };

    const delBtn = ov.querySelector('#sph_ed_del');
    if (delBtn && editChar) {
      delBtn.onclick = () => {
        if (!win.confirm(`确定删除「${editChar.name}」及聊天记录吗？`)) return;
        chars = chars.filter(x => x.id !== editChar.id);
        delete msgsMap[editChar.id];
        saveJSON(K_CHARS, chars); saveJSON(K_MSGS, msgsMap);
        ov.remove(); doc.getElementById('sum_phone_chat')?.remove(); renderMain();
      };
    }

    ov.querySelector('#sph_ed_save').onclick = () => {
      const name = (ov.querySelector('#sph_ed_name').value || '').trim();
      if (!name) return win.alert('请填写角色昵称');
      const persona = (ov.querySelector('#sph_ed_per').value || '').trim();
      const greeting = (ov.querySelector('#sph_ed_greet').value || '').trim();
      if (editChar) { editChar.name = name; editChar.avatar = imgData; editChar.persona = persona; editChar.greeting = greeting; }
      else {
        const id = `cus_${Date.now()}`;
        chars.unshift({ id, name, avatar: imgData, persona, greeting, lastMsg: greeting || '已创建自定义 AI', lastTs: Date.now() });
        if (greeting) msgsMap[id] = [{ role: 'ai', text: greeting, ts: Date.now() }];
      }
      saveJSON(K_CHARS, chars); saveJSON(K_MSGS, msgsMap);
      ov.remove(); renderMain();
    };
  }

  function openWbSheet(editWb = null) {
    doc.getElementById('sph_wb_ov')?.remove();
    const ov = doc.createElement('div'); ov.id = 'sph_wb_ov'; ov.className = 'sph-sheet-ov';
    ov.innerHTML = `
      <div class="sph-sheet">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:15.5px;font-weight:800;">${editWb ? '编辑世界书词条' : '新建世界书词条'}</span>
          <button id="sph_wb_c" class="sph-pill-btn">取消</button>
        </div>
        <input id="sph_wb_t" class="sph-inp" placeholder="词条标题" value="${editWb ? editWb.title : ''}">
        <input id="sph_wb_k" class="sph-inp" placeholder="触发关键词（多个用逗号隔开，常驻可留空）" value="${editWb ? (editWb.keys || '') : ''}">
        <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:#374151;padding:2px;">
          <input id="sph_wb_al" type="checkbox" ${editWb?.always ? 'checked' : ''}>
          <span>设为全局常驻（每次聊天自动读取）</span>
        </label>
        <textarea id="sph_wb_cnt" class="sph-inp" rows="4" placeholder="输入世界书设定内容..." style="resize:none;">${editWb ? editWb.content : ''}</textarea>
        <div style="display:flex;gap:8px;">
          ${editWb ? `<button id="sph_wb_del" class="sph-pill-btn" style="color:#EF4444;background:#FEF2F2;">删除</button>` : ''}
          <button id="sph_wb_save" class="sph-pill-btn dark" style="flex:1;justify-content:center;padding:10px 0;">保存词条</button>
        </div>
      </div>
    `;
    doc.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#sph_wb_c').onclick = () => ov.remove();
    const delBtn = ov.querySelector('#sph_wb_del');
    if (delBtn && editWb) delBtn.onclick = () => { worldbooks = worldbooks.filter(x => x.id !== editWb.id); saveJSON(K_WB, worldbooks); ov.remove(); renderMain(); };
    ov.querySelector('#sph_wb_save').onclick = () => {
      const title = (ov.querySelector('#sph_wb_t').value || '').trim() || '未命名设定';
      const keys = (ov.querySelector('#sph_wb_k').value || '').trim();
      const always = ov.querySelector('#sph_wb_al').checked;
      const content = (ov.querySelector('#sph_wb_cnt').value || '').trim();
      if (!content) return win.alert('请填写设定内容');
      if (editWb) { editWb.title = title; editWb.keys = keys; editWb.always = always; editWb.content = content; }
      else { worldbooks.unshift({ id: `wb_${Date.now()}`, title, keys, always, content, enabled: true }); }
      saveJSON(K_WB, worldbooks); ov.remove(); renderMain();
    };
  }

  // ========== 纯白极简聊天窗口（与真实好友聊天页同款） ==========
  function openChatRoom(charId) {
    const charObj = chars.find(x => x.id === charId);
    if (!charObj) return;
    activeChatId = charId;
    replyQuote = null;
    doc.getElementById('sum_phone_chat')?.remove();

    const room = doc.createElement('div');
    room.id = 'sum_phone_chat';
    room.innerHTML = `
      <div class="pch-top">
        <button id="pch_back" class="sph-icon-btn">${SVG.back}</button>
        <div style="text-align:center;min-width:0;flex:1;padding:0 10px;">
          <div style="font-size:15.5px;font-weight:700;color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${charObj.name}</div>
          <div id="pch_st" style="font-size:11px;color:#9CA3AF;">在线</div>
        </div>
        <button id="pch_more" class="sph-icon-btn" title="更多">${SVG.dots}</button>
      </div>

      <div id="pch_msgs" class="pch-msgs"></div>

      <div class="pch-foot">
        <div id="pch_q_bar" class="pch-q-bar">
          <span id="pch_q_txt" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
          <span id="pch_q_x" style="cursor:pointer;padding:0 4px;font-weight:700;">×</span>
        </div>
        <div class="pch-bar-row">
          <input id="pch_inp" class="pch-inp" placeholder="发消息..." autocomplete="off">
          <button id="pch_send" class="pch-send" type="button">${SVG.send}</button>
        </div>
      </div>
    `;
    doc.body.appendChild(room);

    const msgsEl = room.querySelector('#pch_msgs');
    const stEl = room.querySelector('#pch_st');
    const inpEl = room.querySelector('#pch_inp');
    const qBar = room.querySelector('#pch_q_bar');
    const qTxt = room.querySelector('#pch_q_txt');

    const updateQuoteBar = () => {
      if (replyQuote) { qTxt.textContent = `回复 ${replyQuote.name}：${replyQuote.text}`; qBar.classList.add('show'); }
      else { qBar.classList.remove('show'); }
    };
    room.querySelector('#pch_q_x').onclick = () => { replyQuote = null; updateQuoteBar(); };

    const renderMsgs = () => {
      const list = msgsMap[charObj.id] || [];
      msgsEl.innerHTML = '';
      if (list.length) {
        const dt = doc.createElement('div');
        dt.className = 'pch-date';
        dt.textContent = '今天';
        msgsEl.appendChild(dt);
      }
      list.forEach((m, idx) => {
        const isMe = m.role === 'user';
        const prev = list[idx - 1];
        const next = list[idx + 1];
        const isFirst = !prev || prev.role !== m.role;
        const isLast = !next || next.role !== m.role;

        const row = doc.createElement('div');
        row.className = `pch-row ${isMe ? 'me' : 'ai'} ${isLast ? 'last' : ''} ${isFirst && idx > 0 ? 'gap-top' : ''}`;

        if (!isMe) {
          const avSlot = doc.createElement('div');
          avSlot.className = 'pch-av-slot';
          if (isLast) {
            avSlot.innerHTML = `<div class="pch-av">${charObj.avatar ? `<img src="${charObj.avatar}">` : charObj.name.slice(0, 1)}</div>`;
          }
          row.appendChild(avSlot);
        }

        const bbl = doc.createElement('div');
        bbl.className = 'pch-bbl';
        bbl.onclick = () => {
          replyQuote = { name: isMe ? (cfg.myName || '我') : charObj.name, text: m.text.slice(0, 40) };
          updateQuoteBar();
          inpEl.focus();
        };

        if (m.quoteText) {
          const qDiv = doc.createElement('div');
          qDiv.className = 'pch-quote';
          qDiv.textContent = `${m.quoteName || ''}: ${m.quoteText}`;
          bbl.appendChild(qDiv);
        }

        const txtSpan = doc.createElement('span');
        txtSpan.textContent = m.text;
        bbl.appendChild(txtSpan);

        const meta = doc.createElement('span');
        meta.className = 'pch-meta';
        meta.innerHTML = `<span>${fmtTime(m.ts)}</span>${isMe ? SVG.checks : ''}`;
        bbl.appendChild(meta);

        row.appendChild(bbl);
        msgsEl.appendChild(row);
      });
      msgsEl.scrollTop = msgsEl.scrollHeight;
    };
    renderMsgs();

    const triggerAI = async () => {
      if (isGenerating) return;
      isGenerating = true;
      stEl.textContent = '对方正在输入...';
      const replies = await generateAIReply(charObj);

      if (!Array.isArray(msgsMap[charObj.id])) msgsMap[charObj.id] = [];
      for (let i = 0; i < replies.length; i++) {
        if (i > 0) await new Promise(r => win.setTimeout(r, 450));
        msgsMap[charObj.id].push({ role: 'ai', text: replies[i], ts: Date.now() });
        charObj.lastMsg = replies[i];
        charObj.lastTs = Date.now();
        saveJSON(K_MSGS, msgsMap);
        saveJSON(K_CHARS, chars);
        renderMsgs();
      }
      isGenerating = false;
      stEl.textContent = '在线';
    };

    const doSend = async () => {
      const txt = (inpEl.value || '').trim();
      if (!txt || isGenerating) return;
      inpEl.value = '';
      if (!Array.isArray(msgsMap[charObj.id])) msgsMap[charObj.id] = [];
      const rawTxt = replyQuote ? `[回复「${replyQuote.text}」] ${txt}` : txt;
      msgsMap[charObj.id].push({
        role: 'user', text: txt, raw: rawTxt,
        quoteName: replyQuote ? replyQuote.name : '',
        quoteText: replyQuote ? replyQuote.text : '',
        ts: Date.now()
      });
      replyQuote = null;
      updateQuoteBar();
      charObj.lastMsg = txt; charObj.lastTs = Date.now();
      saveJSON(K_MSGS, msgsMap); saveJSON(K_CHARS, chars);
      renderMsgs();
      await triggerAI();
    };

    room.querySelector('#pch_more').onclick = () => {
      doc.getElementById('sph_ch_act_ov')?.remove();
      const ov = doc.createElement('div'); ov.id = 'sph_ch_act_ov'; ov.className = 'sph-sheet-ov';
      ov.innerHTML = `
        <div class="sph-sheet" style="gap:8px;">
          <button id="pch_act_regen" class="sph-pill-btn dark" style="width:100%;justify-content:center;padding:11px 0;">重新生成上一条 AI 回复</button>
          <button id="pch_act_edit" class="sph-pill-btn" style="width:100%;justify-content:center;padding:11px 0;">编辑角色人设与头像</button>
          <button id="pch_act_set" class="sph-pill-btn" style="width:100%;justify-content:center;padding:11px 0;">打开设置（API / 感知 / 资料）</button>
          <button id="pch_act_clr" class="sph-pill-btn" style="width:100%;justify-content:center;padding:11px 0;color:#EF4444;background:#FEF2F2;">清空当前聊天记录</button>
        </div>
      `;
      doc.body.appendChild(ov);
      ov.onclick = e => { if (e.target === ov) ov.remove(); };
      ov.querySelector('#pch_act_regen').onclick = () => {
        ov.remove();
        const arr = msgsMap[charObj.id] || [];
        while (arr.length && arr[arr.length - 1].role === 'ai') arr.pop();
        saveJSON(K_MSGS, msgsMap); renderMsgs(); triggerAI();
      };
      ov.querySelector('#pch_act_edit').onclick = () => { ov.remove(); openCustomCharSheet(charObj); };
      ov.querySelector('#pch_act_set').onclick = () => { ov.remove(); openSettingsPage(); };
      ov.querySelector('#pch_act_clr').onclick = () => {
        if (!win.confirm('确定清空当前聊天记录吗？')) return;
        msgsMap[charObj.id] = charObj.greeting ? [{ role: 'ai', text: charObj.greeting, ts: Date.now() }] : [];
        charObj.lastMsg = charObj.greeting || '';
        saveJSON(K_MSGS, msgsMap); saveJSON(K_CHARS, chars);
        ov.remove(); renderMsgs();
      };
    };

    room.querySelector('#pch_back').onclick = () => { activeChatId = null; room.remove(); renderMain(); };
    room.querySelector('#pch_send').onclick = doSend;
    inpEl.onkeydown = e => { if (e.key === 'Enter') doSend(); };
  }

  function renderMain() {
    const root = doc.getElementById('sum_phone_full');
    if (!root) return;

    const titles = { msg: '消息', contact: '联系人', wb: '世界书', set: '设置' };
    root.querySelector('#sph_top_title').textContent = titles[activeTab] || '小手机';
    root.querySelectorAll('.sph-nav-item').forEach(b => b.classList.toggle('active', b.dataset.t === activeTab));

    const rightBtn = root.querySelector('#sph_top_right');
    if (activeTab === 'msg') {
      rightBtn.style.visibility = 'visible'; rightBtn.innerHTML = SVG.set; rightBtn.onclick = openSettingsPage;
    } else if (activeTab === 'wb') {
      rightBtn.style.visibility = 'visible'; rightBtn.innerHTML = SVG.plus; rightBtn.onclick = () => openWbSheet();
    } else if (activeTab === 'contact') {
      rightBtn.style.visibility = 'visible'; rightBtn.innerHTML = SVG.plus; rightBtn.onclick = () => openCustomCharSheet();
    } else {
      rightBtn.style.visibility = 'hidden';
    }

    const body = root.querySelector('#sph_body');
    body.innerHTML = '';

    if (activeTab === 'msg') {
      body.innerHTML = `
        <div class="sph-search-wrap"><div class="sph-search-box">${SVG.search}<input id="sph_s_inp" placeholder="搜索聊天或角色" value="${searchKw}"></div></div>
        <div class="sph-quick-row">
          <div id="sph_act_imp" class="sph-quick-btn">${SVG.imp}<span>导入角色卡</span></div>
          <div id="sph_act_new" class="sph-quick-btn">${SVG.plus}<span>自定义 AI</span></div>
        </div>
        <div id="sph_msg_list" class="sph-list"></div>
      `;
      body.querySelector('#sph_act_imp').onclick = openImportCharSheet;
      body.querySelector('#sph_act_new').onclick = () => openCustomCharSheet();
      const sInp = body.querySelector('#sph_s_inp');
      sInp.oninput = () => { searchKw = sInp.value.trim().toLowerCase(); renderMsgRows(); };

      const box = body.querySelector('#sph_msg_list');
      const renderMsgRows = () => {
        box.innerHTML = '';
        const sorted = [...chars]
          .filter(c => !searchKw || c.name.toLowerCase().includes(searchKw) || (c.lastMsg || '').toLowerCase().includes(searchKw))
          .sort((a, b) => (b.lastTs || 0) - (a.lastTs || 0));
        if (!sorted.length) { box.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12.5px;padding:64px 20px;">暂无会话，点上方导入角色卡或自定义 AI</div>'; return; }
        sorted.forEach(c => {
          const row = doc.createElement('div');
          row.className = 'sph-row';
          row.innerHTML = `
            <div class="sph-av-wrap"><div class="sph-av">${c.avatar ? `<img src="${c.avatar}">` : c.name.slice(0, 1)}</div><span class="sph-dot"></span></div>
            <div class="sph-row-mid">
              <div class="sph-row-top"><span class="sph-name"></span><span class="sph-time-box"><span>${fmtTime(c.lastTs)}</span></span></div>
              <div class="sph-sub"></div>
            </div>
          `;
          row.querySelector('.sph-name').textContent = c.name;
          row.querySelector('.sph-sub').textContent = c.lastMsg || '点击开始聊天';
          row.onclick = () => openChatRoom(c.id);
          box.appendChild(row);
        });
      };
      renderMsgRows();
      return;
    }

    if (activeTab === 'contact') {
      body.innerHTML = `<div style="padding:12px 16px 4px;font-size:12px;font-weight:700;color:#9CA3AF;">全部联系人 (${chars.length})</div><div id="sph_ct_list" class="sph-list"></div>`;
      const box = body.querySelector('#sph_ct_list');
      if (!chars.length) { box.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12.5px;padding:64px 20px;">暂无联系人，点右上角 + 新建</div>'; return; }
      chars.forEach(c => {
        const row = doc.createElement('div');
        row.className = 'sph-row';
        row.innerHTML = `<div class="sph-av" style="width:44px;height:44px;">${c.avatar ? `<img src="${c.avatar}">` : c.name.slice(0, 1)}</div><div class="sph-row-mid"><div class="sph-name"></div><div class="sph-sub"></div></div><button class="sph-pill-btn sph-ct-ed" style="flex:none;">人设</button>`;
        row.querySelector('.sph-name').textContent = c.name;
        row.querySelector('.sph-sub').textContent = (c.persona || '暂无设定').slice(0, 28);
        row.querySelector('.sph-ct-ed').onclick = e => { e.stopPropagation(); openCustomCharSheet(c); };
        row.onclick = () => openChatRoom(c.id);
        box.appendChild(row);
      });
      return;
    }

    if (activeTab === 'wb') {
      body.innerHTML = `
        <div class="sph-quick-row" style="padding-top:12px;">
          <div id="sph_wb_add" class="sph-quick-btn">${SVG.plus}<span>新建词条</span></div>
          <div id="sph_wb_imp" class="sph-quick-btn">${SVG.imp}<span>导入 JSON 世界书</span></div>
          <input id="sph_wb_file" type="file" accept=".json,application/json" style="display:none;">
        </div>
        <div id="sph_wb_list" style="padding:4px 14px 24px;display:flex;flex-direction:column;gap:10px;"></div>
      `;
      body.querySelector('#sph_wb_add').onclick = () => openWbSheet();
      const fInp = body.querySelector('#sph_wb_file');
      body.querySelector('#sph_wb_imp').onclick = () => fInp.click();
      fInp.onchange = e => {
        const f = e.target.files?.[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          try {
            const j = JSON.parse(r.result);
            const entries = j?.entries ? Object.values(j.entries) : (Array.isArray(j) ? j : []);
            let cnt = 0;
            entries.forEach(en => {
              const content = (en.content || '').trim();
              if (!content) return;
              worldbooks.unshift({
                id: `wb_${Date.now()}_${cnt}`,
                title: en.comment || (Array.isArray(en.key) ? en.key[0] : '') || '导入词条',
                keys: Array.isArray(en.key) ? en.key.join(', ') : String(en.key || ''),
                always: !!en.constant, content, enabled: !en.disable
              });
              cnt++;
            });
            saveJSON(K_WB, worldbooks);
            if (win.toastr) win.toastr.success(`成功导入 ${cnt} 条世界书`, '小手机');
            renderMain();
          } catch (err) { win.alert('JSON 格式解析失败'); }
        };
        r.readAsText(f);
      };

      const box = body.querySelector('#sph_wb_list');
      if (!worldbooks.length) { box.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12.5px;padding:56px 20px;">暂无世界书词条</div>'; return; }
      worldbooks.forEach(w => {
        const card = doc.createElement('div');
        card.className = 'sph-wb-card';
        card.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="display:flex;align-items:center;gap:6px;min-width:0;">
              <span style="font-size:13.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
              <span style="font-size:10px;padding:2px 6px;border-radius:6px;background:${w.always ? '#18181B' : '#E5E7EB'};color:${w.always ? '#FFF' : '#4B5563'};flex:none;">${w.always ? '常驻' : '关键词'}</span>
            </div>
            <label style="font-size:11.5px;color:#4B5563;display:flex;align-items:center;gap:4px;flex:none;">
              <input type="checkbox" class="sph-wb-tog" ${w.enabled ? 'checked' : ''}><span>启用</span>
            </label>
          </div>
          ${!w.always && w.keys ? `<div style="font-size:11px;color:#9CA3AF;">触发词：${w.keys}</div>` : ''}
          <div style="font-size:12px;color:#4B5563;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;"></div>
        `;
        card.children[0].children[0].children[0].textContent = w.title;
        card.lastElementChild.textContent = w.content;
        card.querySelector('.sph-wb-tog').onclick = e => { e.stopPropagation(); w.enabled = e.target.checked; saveJSON(K_WB, worldbooks); };
        card.onclick = () => openWbSheet(w);
        box.appendChild(card);
      });
      return;
    }

    if (activeTab === 'set') {
      body.innerHTML = `
        <div style="padding:14px;display:flex;flex-direction:column;gap:12px;">
          <div class="sph-wb-card" style="flex-direction:row;align-items:center;gap:12px;">
            <div class="sph-av" style="width:52px;height:52px;flex:none;">${cfg.myAvatar ? `<img src="${cfg.myAvatar}">` : (cfg.myName || '我').slice(0, 1)}</div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:15px;font-weight:700;">${cfg.myName || '我'}</div>
              <div style="font-size:12px;color:#9CA3AF;margin-top:2px;">模型：${cfg.apiModel || '未配置'} · 时间感知${cfg.timeAware ? '开' : '关'} · 头像感知${cfg.avatarAware ? '开' : '关'}</div>
            </div>
          </div>
          <button id="sph_go_full_set" class="sph-pill-btn dark" style="width:100%;justify-content:center;padding:12px 0;font-size:13.5px;">进入完整设置（API / 感知 / 资料）</button>
        </div>
      `;
      body.querySelector('#sph_go_full_set').onclick = openSettingsPage;
    }
  }

  function openPhoneFull() {
    injectCSS();
    doc.getElementById('sum_phone_full')?.remove();
    const root = doc.createElement('div');
    root.id = 'sum_phone_full';
    root.innerHTML = `
      <div class="sph-top">
        <button id="sph_exit" class="sph-icon-btn">${SVG.down}</button>
        <span id="sph_top_title" class="sph-title">消息</span>
        <button id="sph_top_right" class="sph-icon-btn">${SVG.set}</button>
      </div>
      <div id="sph_body" class="sph-body"></div>
      <div class="sph-nav">
        <button class="sph-nav-item active" data-t="msg">${SVG.msg}<span>消息</span></button>
        <button class="sph-nav-item" data-t="contact">${SVG.user}<span>联系人</span></button>
        <button class="sph-nav-item" data-t="wb">${SVG.book}<span>世界书</span></button>
        <button class="sph-nav-item" data-t="set">${SVG.set}<span>设置</span></button>
      </div>
    `;
    doc.body.appendChild(root);

    root.querySelector('#sph_exit').onclick = () => {
      doc.getElementById('sum_phone_chat')?.remove();
      doc.getElementById('sum_phone_setpage')?.remove();
      root.remove();
    };
    root.querySelectorAll('.sph-nav-item').forEach(b => {
      b.onclick = () => { activeTab = b.dataset.t; renderMain(); };
    });
    renderMain();
  }

  win.setInterval(() => {
    const appGrid = doc.querySelector('.sfr-app-grid');
    if (appGrid && !doc.getElementById('sfr_open_app_phone')) {
      const item = doc.createElement('div');
      item.id = 'sfr_open_app_phone';
      item.className = 'sfr-app-item';
      item.innerHTML = `<div class="sfr-app-icon">${SVG.app}</div><div class="sfr-app-lbl">小手机</div>`;
      item.onclick = openPhoneFull;
      appGrid.insertBefore(item, appGrid.firstChild);
    }
  }, 450);
})();
