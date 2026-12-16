// ==========================================================================
// 【Sum工具箱独立模块：phone.js v2.0 · TG风小手机（自定义API拉取模型 + 温度 + 角色卡 + 世界书）】
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_phone_v2) return;
  win.__st_sum_phone_v2 = true;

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
    myPersona: '',
    ctxLimit: 20,
    tgTheme: 'green', // 'green' (经典TG绿) | 'blue' (TG蔚蓝)
    apiUrl: '',
    apiKey: '',
    apiModel: '',
    apiModels: [],
    temp: 0.85
  }, loadJSON(K_CFG, {}));

  let activeTab = 'msg'; // 'msg' | 'contact' | 'wb' | 'set'
  let activeChatId = null;
  let searchKw = '';
  let isGenerating = false;

  const SVG = {
    app: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><line x1="10" y1="18" x2="14" y2="18"/></svg>`,
    back: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    down: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    plus: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`,
    search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
    msg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`,
    user: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.6-3.6 4.8-5 8-5s6.4 1.4 8 5"/></svg>`,
    book: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    set: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    plane: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`,
    checks: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/></svg>`,
    imp: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    refresh: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`
  };

  function fmtTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function compressImg(file, cb) {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(240 / img.width, 240 / img.height, 1);
        const cv = doc.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * sc));
        cv.height = Math.max(1, Math.round(img.height * sc));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/jpeg', 0.72));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }

  // ========== 世界书匹配 ==========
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

  // ========== AI 对话引擎（优先直连自定义 OpenAI 兼容 API，未填时回退酒馆） ==========
  function normalizeBaseUrl(u) {
    return String(u || '').trim().replace(/\/+$/, '').replace(/\/chat\/completions$/i, '').replace(/\/models$/i, '');
  }

  async function generateAIReply(charObj) {
    const history = (msgsMap[charObj.id] || []).slice(-(cfg.ctxLimit || 20));
    const recentStr = history.map(m => m.text).join('\n');
    const wbText = getMatchedWorldbookText(recentStr);

    const sysPrompt = [
      `你正在手机聊天软件（Telegram）上和「${cfg.myName || '我'}」私聊。`,
      `你的名字：${charObj.name}`,
      charObj.persona ? `你的人设与性格：\n${charObj.persona}` : '',
      cfg.myPersona ? `对方（${cfg.myName || '我'}）的设定：\n${cfg.myPersona}` : '',
      wbText ? `相关世界观与设定（世界书）：\n${wbText}` : '',
      `请完全代入你的人设，用真实、自然的手机打字口吻回复对方（不要加引号、不要写第三人称旁白动作描写）。`
    ].filter(Boolean).join('\n\n');

    // 1. 优先走自定义 API
    const base = normalizeBaseUrl(cfg.apiUrl);
    if (base && cfg.apiKey && cfg.apiModel) {
      const apiMsgs = [{ role: 'system', content: sysPrompt }];
      history.forEach(m => apiMsgs.push({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
      try {
        const res = await win.fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${cfg.apiKey.trim()}`
          },
          body: JSON.stringify({
            model: cfg.apiModel,
            messages: apiMsgs,
            temperature: Number(cfg.temp ?? 0.85)
          })
        });
        if (!res.ok) {
          const errTxt = await res.text().catch(() => '');
          return `[API报错 ${res.status}] ${errTxt.slice(0, 80) || '请检查地址、Key或模型名'}`;
        }
        const data = await res.json();
        const content = data?.choices?.[0]?.message?.content || '';
        const clean = String(content).replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        if (clean) return clean;
      } catch (e) {
        return `[网络错误] 无法连接自定义 API，请点消息页右上角设置检查地址`;
      }
    }

    // 2. 未配自定义 API 时回退酒馆内置生成
    const ctx = getCtx();
    try {
      if (ctx && typeof ctx.generateQuietPrompt === 'function') {
        const histLines = history.map(m => `${m.role === 'user' ? (cfg.myName || '我') : charObj.name}：${m.text}`).join('\n');
        const raw = await ctx.generateQuietPrompt({ quietPrompt: `${sysPrompt}\n\n聊天记录：\n${histLines}` });
        const clean = String(raw || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        if (clean) return clean;
      }
    } catch (e) {}

    return '还没配置 API 哦，请点消息页右上角齿轮图标填入 API 并拉取模型~';
  }

  // ========== 弹出：自定义 API 设置（拉取模型 + 选择模型 + 温度） ==========
  function openApiModal() {
    doc.getElementById('sph_api_ov')?.remove();
    const ov = doc.createElement('div'); ov.id = 'sph_api_ov'; ov.className = 'sph-sheet-ov';
    ov.innerHTML = `
      <div class="sph-sheet">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:15.5px;font-weight:800;color:#111827;">自定义 API 设置</span>
          <button id="sph_api_c" class="sph-pill-btn">关闭</button>
        </div>

        <div class="sph-field">
          <label>API 地址 (Base URL，通常以 /v1 结尾)</label>
          <input id="sph_api_url" class="sph-inp" placeholder="https://api.openai.com/v1" value="${cfg.apiUrl || ''}">
        </div>

        <div class="sph-field">
          <label>API Key</label>
          <input id="sph_api_key" type="password" class="sph-inp" placeholder="sk-..." value="${cfg.apiKey || ''}">
        </div>

        <div class="sph-field">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <label style="margin:0;">选择模型</label>
            <button id="sph_api_fetch" class="sph-pill-btn blue" type="button">${SVG.refresh}<span>拉取模型</span></button>
          </div>
          <select id="sph_api_sel" class="sph-inp" style="margin-top:6px;"></select>
          <input id="sph_api_manual" class="sph-inp" style="margin-top:6px;" placeholder="或直接手动输入模型 ID" value="${cfg.apiModel || ''}">
          <div id="sph_api_st" style="font-size:11px;color:#8B95A1;margin-top:3px;">支持所有 OpenAI 兼容中转站 / 反代接口</div>
        </div>

        <div class="sph-field">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <label style="margin:0;">温度 (Temperature)</label>
            <span id="sph_temp_val" style="font-size:12.5px;font-weight:700;color:#3390EC;">${Number(cfg.temp ?? 0.85).toFixed(2)}</span>
          </div>
          <input id="sph_api_temp" type="range" min="0" max="2" step="0.05" value="${cfg.temp ?? 0.85}" style="width:100%;accent-color:#3390EC;margin-top:6px;">
        </div>

        <button id="sph_api_save" class="sph-pill-btn blue" style="width:100%;justify-content:center;padding:11px 0;font-size:13.5px;">保存 API 配置</button>
      </div>
    `;
    doc.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#sph_api_c').onclick = () => ov.remove();

    const sel = ov.querySelector('#sph_api_sel');
    const man = ov.querySelector('#sph_api_manual');
    const stEl = ov.querySelector('#sph_api_st');
    const tempInp = ov.querySelector('#sph_api_temp');
    const tempVal = ov.querySelector('#sph_temp_val');

    const fillModels = (list) => {
      sel.innerHTML = '';
      if (!list || !list.length) {
        sel.innerHTML = '<option value="">-- 请先点右上角拉取模型 --</option>';
        return;
      }
      list.forEach(m => {
        const opt = doc.createElement('option');
        opt.value = m; opt.textContent = m;
        if (m === man.value) opt.selected = true;
        sel.appendChild(opt);
      });
    };
    fillModels(cfg.apiModels || []);

    sel.onchange = () => { if (sel.value) man.value = sel.value; };
    tempInp.oninput = () => { tempVal.textContent = Number(tempInp.value).toFixed(2); };

    ov.querySelector('#sph_api_fetch').onclick = async () => {
      const base = normalizeBaseUrl(ov.querySelector('#sph_api_url').value);
      const key = (ov.querySelector('#sph_api_key').value || '').trim();
      if (!base || !key) { stEl.textContent = '请先填写 API 地址和 API Key'; stEl.style.color = '#EF4444'; return; }
      stEl.textContent = '正在拉取模型列表...'; stEl.style.color = '#3390EC';
      try {
        const r = await win.fetch(`${base}/models`, {
          headers: { 'Authorization': `Bearer ${key}` }
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = await r.json();
        const ids = (Array.isArray(j?.data) ? j.data : (Array.isArray(j) ? j : []))
          .map(x => x.id || x.name || (typeof x === 'string' ? x : ''))
          .filter(Boolean).sort();
        if (!ids.length) throw new Error('返回列表为空');
        cfg.apiModels = ids;
        fillModels(ids);
        if (!man.value) { man.value = ids[0]; sel.value = ids[0]; }
        stEl.textContent = `拉取成功！共获取到 ${ids.length} 个模型`; stEl.style.color = '#10B981';
      } catch (e) {
        stEl.textContent = `拉取失败 (${e.message})，可直接手动输入模型名`; stEl.style.color = '#EF4444';
      }
    };

    ov.querySelector('#sph_api_save').onclick = () => {
      cfg.apiUrl = (ov.querySelector('#sph_api_url').value || '').trim();
      cfg.apiKey = (ov.querySelector('#sph_api_key').value || '').trim();
      cfg.apiModel = (man.value || sel.value || '').trim();
      cfg.temp = Number(tempInp.value) || 0.85;
      saveJSON(K_CFG, cfg);
      if (win.toastr) win.toastr.success(`API 已保存 (${cfg.apiModel || '默认'})`, '小手机');
      ov.remove();
    };
  }

  function injectCSS() {
    if (doc.getElementById('sum_phone_v2_css')) return;
    const st = doc.createElement('style');
    st.id = 'sum_phone_v2_css';
    st.textContent = `
      #sum_phone_full {
        position: fixed; inset: 0; z-index: 999998; background: #FFFFFF;
        display: flex; flex-direction: column;
        padding-top: env(safe-area-inset-top, 0px);
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
        box-sizing: border-box; color: #111827;
      }
      .sph-top {
        height: 50px; padding: 0 12px; display: flex; align-items: center; justify-content: space-between;
        background: rgba(255,255,255,0.92); backdrop-filter: blur(12px);
        border-bottom: 0.5px solid #E5E7EB; flex: none;
      }
      .sph-title { font-size: 17px; font-weight: 700; letter-spacing: -0.2px; color: #111827; }
      .sph-icon-btn {
        width: 34px; height: 34px; border-radius: 50%; border: none; background: transparent;
        color: #3390EC; display: flex; align-items: center; justify-content: center; cursor: pointer;
      }
      .sph-icon-btn.dark { color: #374151; }
      .sph-icon-btn:active { background: #F3F4F6; }
      .sph-pill-btn {
        background: #F3F4F6; color: #374151; border: none; border-radius: 99px;
        padding: 6px 12px; font-size: 12px; font-weight: 600; cursor: pointer;
        display: inline-flex; align-items: center; gap: 4px;
      }
      .sph-pill-btn.blue { background: #3390EC; color: #FFFFFF; }
      .sph-pill-btn.dark { background: #18181B; color: #FFFFFF; }

      .sph-body { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; background: #FFFFFF; }

      /* TG / 韩系清爽搜索栏与快捷操作 */
      .sph-search-wrap { padding: 10px 14px 6px; }
      .sph-search-box {
        display: flex; align-items: center; gap: 7px; background: #F2F3F5;
        border-radius: 12px; padding: 8px 12px; color: #8E8E93;
      }
      .sph-search-box input {
        flex: 1; border: none; background: transparent; font-size: 13.5px; color: #111827; outline: none; min-width: 0;
      }
      .sph-quick-row { display: flex; gap: 8px; padding: 6px 14px 10px; }
      .sph-quick-btn {
        flex: 1; background: #F7F8FA; border: 1px solid #ECEEF2; border-radius: 12px;
        padding: 8px 10px; display: flex; align-items: center; justify-content: center; gap: 6px;
        font-size: 12.5px; font-weight: 600; color: #1F2937; cursor: pointer;
      }
      .sph-quick-btn:active { background: #EEF0F4; }

      /* 消息列表行（TG 风格：圆形头像 + 在线绿点 + 内缩细分割线） */
      .sph-list { display: flex; flex-direction: column; padding-bottom: 20px; }
      .sph-row {
        display: flex; align-items: center; gap: 12px; padding: 10px 14px;
        cursor: pointer; position: relative;
      }
      .sph-row:active { background: #F4F5F7; }
      .sph-row::after {
        content: ''; position: absolute; left: 76px; right: 0; bottom: 0;
        height: 0.5px; background: #EFEFEF;
      }
      .sph-av-wrap { position: relative; flex: none; }
      .sph-av {
        width: 50px; height: 50px; border-radius: 50%; background: #EBF3FE;
        overflow: hidden; display: flex; align-items: center; justify-content: center;
        font-size: 17px; font-weight: 700; color: #3390EC;
      }
      .sph-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .sph-dot {
        position: absolute; right: 1px; bottom: 1px; width: 12px; height: 12px;
        border-radius: 50%; background: #34C759; border: 2px solid #FFFFFF; box-sizing: border-box;
      }
      .sph-row-mid { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
      .sph-row-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .sph-name { font-size: 15px; font-weight: 600; color: #111827; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .sph-time-box { display: inline-flex; align-items: center; gap: 3px; font-size: 11.5px; color: #8E8E93; flex: none; }
      .sph-sub { font-size: 13px; color: #8E8E93; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      /* 底部 4 个导航栏 */
      .sph-nav {
        height: calc(54px + env(safe-area-inset-bottom, 0px));
        padding-bottom: env(safe-area-inset-bottom, 0px);
        background: rgba(255,255,255,0.95); backdrop-filter: blur(12px);
        border-top: 0.5px solid #E5E7EB;
        display: grid; grid-template-columns: repeat(4, 1fr); flex: none; box-sizing: border-box;
      }
      .sph-nav-item {
        border: none; background: transparent; color: #8E8E93;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
        font-size: 10.5px; font-weight: 600; cursor: pointer;
      }
      .sph-nav-item.active { color: #3390EC; }

      /* ========== Telegram (TG) 风格聊天室 ========== */
      #sum_phone_chat {
        position: fixed; inset: 0; z-index: 999999;
        background-color: #E7EBF0;
        background-image:
          radial-gradient(rgba(51, 144, 236, 0.07) 1.5px, transparent 1.5px),
          linear-gradient(160deg, #EBF2F7 0%, #E3ECE8 52%, #EDF1F7 100%);
        background-size: 22px 22px, 100% 100%;
        display: flex; flex-direction: column;
        padding-top: env(safe-area-inset-top, 0px);
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
        box-sizing: border-box;
      }
      .tg-header {
        height: 52px; padding: 0 10px; display: flex; align-items: center; justify-content: space-between;
        background: rgba(255, 255, 255, 0.88); backdrop-filter: blur(14px);
        border-bottom: 0.5px solid rgba(0, 0, 0, 0.08); flex: none;
      }
      .tg-back-btn {
        border: none; background: transparent; color: #3390EC; font-size: 14.5px; font-weight: 500;
        display: inline-flex; align-items: center; gap: 1px; cursor: pointer; padding: 4px;
      }
      .tg-head-av {
        width: 36px; height: 36px; border-radius: 50%; background: #EBF3FE;
        overflow: hidden; cursor: pointer; display: flex; align-items: center; justify-content: center;
        font-size: 14px; font-weight: 700; color: #3390EC; flex: none;
      }
      .tg-head-av img { width: 100%; height: 100%; object-fit: cover; display: block; }

      .tg-msgs {
        flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch;
        padding: 12px 12px 16px; display: flex; flex-direction: column; gap: 8px;
      }
      .tg-date-pill {
        align-self: center; background: rgba(17, 24, 39, 0.22); color: #FFFFFF;
        font-size: 11px; font-weight: 600; padding: 3px 11px; border-radius: 99px;
        margin: 4px 0 8px; backdrop-filter: blur(4px);
      }
      .tg-line { display: flex; max-width: 82%; }
      .tg-line.me { align-self: flex-end; }
      .tg-line.ai { align-self: flex-start; }

      .tg-bbl {
        position: relative; padding: 8px 11px 7px; border-radius: 17px;
        font-size: 14px; line-height: 1.46; word-break: break-word; white-space: pre-wrap;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
      }
      .tg-line.ai .tg-bbl {
        background: #FFFFFF; color: #111827; border-bottom-left-radius: 5px;
      }
      .tg-line.me .tg-bbl.tg-green {
        background: #EEFFDE; color: #111827; border-bottom-right-radius: 5px;
      }
      .tg-line.me .tg-bbl.tg-blue {
        background: #3390EC; color: #FFFFFF; border-bottom-right-radius: 5px;
      }
      .tg-meta {
        float: right; margin: 5px 0 -2px 9px;
        display: inline-flex; align-items: center; gap: 2px;
        font-size: 10px; line-height: 1; user-select: none;
      }
      .tg-line.ai .tg-meta { color: #9CA3AF; }
      .tg-line.me .tg-bbl.tg-green .tg-meta { color: #54A952; }
      .tg-line.me .tg-bbl.tg-blue .tg-meta { color: rgba(255, 255, 255, 0.78); }

      .tg-input-bar {
        background: rgba(255, 255, 255, 0.94); backdrop-filter: blur(12px);
        border-top: 0.5px solid rgba(0, 0, 0, 0.08);
        padding: 7px 10px calc(7px + env(safe-area-inset-bottom, 0px));
        display: flex; align-items: center; gap: 8px; flex: none;
      }
      .tg-inp {
        flex: 1; background: #F2F3F5; border: 1px solid #E5E7EB; border-radius: 20px;
        padding: 8px 14px; font-size: 14px; color: #111827; outline: none; min-width: 0;
      }
      .tg-send-btn {
        width: 34px; height: 34px; border-radius: 50%; border: none;
        background: #3390EC; color: #FFFFFF; display: flex; align-items: center; justify-content: center;
        cursor: pointer; flex: none;
      }
      .tg-send-btn:active { transform: scale(0.93); }

      /* 通用底部弹窗 */
      .sph-sheet-ov { position: fixed; inset: 0; z-index: 1000000; background: rgba(0,0,0,.35); display: flex; align-items: flex-end; justify-content: center; }
      .sph-sheet {
        width: 100%; max-height: 84%; background: #FFFFFF; border-radius: 22px 22px 0 0;
        padding: 16px 16px calc(20px + env(safe-area-inset-bottom,0px));
        display: flex; flex-direction: column; gap: 11px; box-sizing: border-box; overflow-y: auto;
      }
      .sph-field label { display: block; font-size: 12px; font-weight: 700; color: #4B5563; margin-bottom: 5px; }
      .sph-inp {
        width: 100%; box-sizing: border-box; background: #F7F8FA; border: 1px solid #E5E7EB;
        border-radius: 12px; padding: 9px 12px; font-size: 13px; color: #111827; outline: none;
      }
      .sph-wb-card, .sph-set-card {
        background: #F7F8FA; border: 1px solid #ECEEF2; border-radius: 14px;
        padding: 12px 13px; display: flex; flex-direction: column; gap: 7px;
      }
    `;
    doc.head.appendChild(st);
  }

  // ========== 弹窗：导入酒馆角色卡 ==========
  function openImportCharSheet() {
    const ctx = getCtx();
    const stChars = (ctx && Array.isArray(ctx.characters)) ? ctx.characters : [];
    doc.getElementById('sph_imp_ov')?.remove();
    const ov = doc.createElement('div'); ov.id = 'sph_imp_ov'; ov.className = 'sph-sheet-ov';
    ov.innerHTML = `
      <div class="sph-sheet">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:15.5px;font-weight:800;">导入酒馆角色卡</span>
          <button id="sph_imp_c" class="sph-pill-btn">关闭</button>
        </div>
        <div id="sph_imp_list" style="display:flex;flex-direction:column;gap:8px;max-height:360px;overflow-y:auto;"></div>
      </div>
    `;
    doc.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#sph_imp_c').onclick = () => ov.remove();

    const box = ov.querySelector('#sph_imp_list');
    if (!stChars.length) {
      box.innerHTML = '<div style="text-align:center;color:#8E8E93;font-size:12.5px;padding:28px 0;">未检测到酒馆角色卡</div>';
      return;
    }

    stChars.slice(0, 60).forEach(ch => {
      if (!ch || !ch.name) return;
      const avUrl = ch.avatar ? `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}` : '';
      const row = doc.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:#F7F8FA;border-radius:14px;gap:10px;';
      row.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <div class="sph-av" style="width:40px;height:40px;">${avUrl ? `<img src="${avUrl}">` : ch.name.slice(0, 1)}</div>
          <div style="min-width:0;">
            <div style="font-size:13.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ch.name}</div>
            <div style="font-size:11px;color:#8E8E93;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(ch.description || ch.personality || '酒馆角色卡').slice(0, 26)}</div>
          </div>
        </div>
        <button class="sph-pill-btn blue" style="flex:none;">导入</button>
      `;
      row.querySelector('button').onclick = () => {
        const id = `st_${ch.avatar || ch.name}_${Date.now()}`;
        const persona = [ch.description, ch.personality, ch.scenario].filter(Boolean).join('\n').slice(0, 1400);
        const greeting = String(ch.first_mes || '').replace(/\{\{user\}\}/gi, cfg.myName || '我').replace(/\{\{char\}\}/gi, ch.name).trim();
        chars.unshift({
          id, name: ch.name, avatar: avUrl, persona, greeting,
          lastMsg: greeting || '已添加联系人', lastTs: Date.now()
        });
        if (greeting) msgsMap[id] = [{ role: 'ai', text: greeting, ts: Date.now() }];
        saveJSON(K_CHARS, chars); saveJSON(K_MSGS, msgsMap);
        ov.remove(); renderMain();
      };
      box.appendChild(row);
    });
  }

  // ========== 弹窗：新建 / 编辑自定义 AI 人设 ==========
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
          <button id="sph_ed_save" class="sph-pill-btn blue" style="flex:1;justify-content:center;padding:10px 0;">保存</button>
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
      compressImg(f, u => { imgData = u; avEl.innerHTML = `<img src="${u}">`; });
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
      if (editChar) {
        editChar.name = name; editChar.avatar = imgData; editChar.persona = persona; editChar.greeting = greeting;
      } else {
        const id = `cus_${Date.now()}`;
        chars.unshift({ id, name, avatar: imgData, persona, greeting, lastMsg: greeting || '已创建自定义 AI', lastTs: Date.now() });
        if (greeting) msgsMap[id] = [{ role: 'ai', text: greeting, ts: Date.now() }];
      }
      saveJSON(K_CHARS, chars); saveJSON(K_MSGS, msgsMap);
      ov.remove(); renderMain();
    };
  }

  // ========== 弹窗：新建 / 编辑世界书词条 ==========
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
          <button id="sph_wb_save" class="sph-pill-btn blue" style="flex:1;justify-content:center;padding:10px 0;">保存词条</button>
        </div>
      </div>
    `;
    doc.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#sph_wb_c').onclick = () => ov.remove();

    const delBtn = ov.querySelector('#sph_wb_del');
    if (delBtn && editWb) {
      delBtn.onclick = () => { worldbooks = worldbooks.filter(x => x.id !== editWb.id); saveJSON(K_WB, worldbooks); ov.remove(); renderMain(); };
    }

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

  // ========== Telegram (TG) 风格 1 对 1 聊天窗口 ==========
  function openChatRoom(charId) {
    const charObj = chars.find(x => x.id === charId);
    if (!charObj) return;
    activeChatId = charId;
    doc.getElementById('sum_phone_chat')?.remove();

    const room = doc.createElement('div');
    room.id = 'sum_phone_chat';
    room.innerHTML = `
      <div class="tg-header">
        <button id="tg_back" class="tg-back-btn">${SVG.back}<span>返回</span></button>
        <div style="text-align:center;min-width:0;flex:1;padding:0 8px;">
          <div style="font-size:15.5px;font-weight:700;color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${charObj.name}</div>
          <div id="tg_st" style="font-size:11px;color:#3390EC;">在线</div>
        </div>
        <div id="tg_av_btn" class="tg-head-av" title="编辑人设">${charObj.avatar ? `<img src="${charObj.avatar}">` : charObj.name.slice(0, 1)}</div>
      </div>

      <div id="tg_msgs" class="tg-msgs"></div>

      <div class="tg-input-bar">
        <button id="tg_more_btn" class="sph-icon-btn dark" title="重生成 / 清空">${SVG.plus}</button>
        <input id="tg_inp" class="tg-inp" placeholder="消息" autocomplete="off">
        <button id="tg_send" class="tg-send-btn" type="button">${SVG.plane}</button>
      </div>
    `;
    doc.body.appendChild(room);

    const msgsEl = room.querySelector('#tg_msgs');
    const stEl = room.querySelector('#tg_st');
    const inpEl = room.querySelector('#tg_inp');

    const renderMsgs = () => {
      const list = msgsMap[charObj.id] || [];
      msgsEl.innerHTML = '<div class="tg-date-pill">今天</div>';
      list.forEach(m => {
        const line = doc.createElement('div');
        line.className = `tg-line ${m.role === 'user' ? 'me' : 'ai'}`;

        const bbl = doc.createElement('div');
        bbl.className = `tg-bbl ${m.role === 'user' ? (cfg.tgTheme === 'blue' ? 'tg-blue' : 'tg-green') : ''}`;

        const txtSpan = doc.createElement('span');
        txtSpan.textContent = m.text;
        bbl.appendChild(txtSpan);

        const meta = doc.createElement('span');
        meta.className = 'tg-meta';
        meta.innerHTML = `<span>${fmtTime(m.ts)}</span>${m.role === 'user' ? SVG.checks : ''}`;
        bbl.appendChild(meta);

        line.appendChild(bbl);
        msgsEl.appendChild(line);
      });
      msgsEl.scrollTop = msgsEl.scrollHeight;
    };
    renderMsgs();

    const triggerAI = async () => {
      if (isGenerating) return;
      isGenerating = true;
      stEl.textContent = '正在输入...';
      const reply = await generateAIReply(charObj);
      isGenerating = false;
      stEl.textContent = '在线';
      if (!Array.isArray(msgsMap[charObj.id])) msgsMap[charObj.id] = [];
      msgsMap[charObj.id].push({ role: 'ai', text: reply, ts: Date.now() });
      charObj.lastMsg = reply; charObj.lastTs = Date.now();
      saveJSON(K_MSGS, msgsMap); saveJSON(K_CHARS, chars);
      renderMsgs();
    };

    const doSend = async () => {
      const txt = (inpEl.value || '').trim();
      if (!txt || isGenerating) return;
      inpEl.value = '';
      if (!Array.isArray(msgsMap[charObj.id])) msgsMap[charObj.id] = [];
      msgsMap[charObj.id].push({ role: 'user', text: txt, ts: Date.now() });
      charObj.lastMsg = txt; charObj.lastTs = Date.now();
      saveJSON(K_MSGS, msgsMap); saveJSON(K_CHARS, chars);
      renderMsgs();
      await triggerAI();
    };

    room.querySelector('#tg_more_btn').onclick = () => {
      doc.getElementById('sph_ch_act_ov')?.remove();
      const ov = doc.createElement('div'); ov.id = 'sph_ch_act_ov'; ov.className = 'sph-sheet-ov';
      ov.innerHTML = `
        <div class="sph-sheet" style="gap:8px;">
          <button id="tg_act_regen" class="sph-pill-btn blue" style="width:100%;justify-content:center;padding:11px 0;">重新生成上一条 AI 回复</button>
          <button id="tg_act_edit" class="sph-pill-btn" style="width:100%;justify-content:center;padding:11px 0;">编辑角色人设与头像</button>
          <button id="tg_act_api" class="sph-pill-btn" style="width:100%;justify-content:center;padding:11px 0;">API 与模型设置</button>
          <button id="tg_act_clr" class="sph-pill-btn" style="width:100%;justify-content:center;padding:11px 0;color:#EF4444;background:#FEF2F2;">清空当前聊天记录</button>
        </div>
      `;
      doc.body.appendChild(ov);
      ov.onclick = e => { if (e.target === ov) ov.remove(); };
      ov.querySelector('#tg_act_regen').onclick = () => {
        ov.remove();
        const arr = msgsMap[charObj.id] || [];
        if (arr.length && arr[arr.length - 1].role === 'ai') arr.pop();
        saveJSON(K_MSGS, msgsMap); renderMsgs(); triggerAI();
      };
      ov.querySelector('#tg_act_edit').onclick = () => { ov.remove(); openCustomCharSheet(charObj); };
      ov.querySelector('#tg_act_api').onclick = () => { ov.remove(); openApiModal(); };
      ov.querySelector('#tg_act_clr').onclick = () => {
        if (!win.confirm('确定清空当前聊天记录吗？')) return;
        msgsMap[charObj.id] = charObj.greeting ? [{ role: 'ai', text: charObj.greeting, ts: Date.now() }] : [];
        charObj.lastMsg = charObj.greeting || '';
        saveJSON(K_MSGS, msgsMap); saveJSON(K_CHARS, chars);
        ov.remove(); renderMsgs();
      };
    };

    room.querySelector('#tg_back').onclick = () => { activeChatId = null; room.remove(); renderMain(); };
    room.querySelector('#tg_av_btn').onclick = () => openCustomCharSheet(charObj);
    room.querySelector('#tg_send').onclick = doSend;
    inpEl.onkeydown = e => { if (e.key === 'Enter') doSend(); };
  }

  // ========== 渲染 4 个主标签页 ==========
  function renderMain() {
    const root = doc.getElementById('sum_phone_full');
    if (!root) return;

    const titles = { msg: '消息', contact: '联系人', wb: '世界书', set: '设置' };
    root.querySelector('#sph_top_title').textContent = titles[activeTab] || '小手机';
    root.querySelectorAll('.sph-nav-item').forEach(b => b.classList.toggle('active', b.dataset.t === activeTab));

    const rightBtn = root.querySelector('#sph_top_right');
    if (activeTab === 'msg') {
      rightBtn.style.visibility = 'visible';
      rightBtn.innerHTML = SVG.set;
      rightBtn.title = '自定义 API 设置';
      rightBtn.onclick = openApiModal;
    } else if (activeTab === 'wb') {
      rightBtn.style.visibility = 'visible';
      rightBtn.innerHTML = SVG.plus;
      rightBtn.title = '新建词条';
      rightBtn.onclick = () => openWbSheet();
    } else if (activeTab === 'contact') {
      rightBtn.style.visibility = 'visible';
      rightBtn.innerHTML = SVG.plus;
      rightBtn.title = '新建角色';
      rightBtn.onclick = () => openCustomCharSheet();
    } else {
      rightBtn.style.visibility = 'hidden';
    }

    const body = root.querySelector('#sph_body');
    body.innerHTML = '';

    // 1. 消息页
    if (activeTab === 'msg') {
      body.innerHTML = `
        <div class="sph-search-wrap">
          <div class="sph-search-box">${SVG.search}<input id="sph_s_inp" placeholder="搜索聊天或角色" value="${searchKw}"></div>
        </div>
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
        if (!sorted.length) {
          box.innerHTML = '<div style="text-align:center;color:#8E8E93;font-size:12.5px;padding:64px 20px;">暂无会话，点上方导入角色卡或自定义 AI，点右上角齿轮可配置 API</div>';
          return;
        }
        sorted.forEach(c => {
          const row = doc.createElement('div');
          row.className = 'sph-row';
          row.innerHTML = `
            <div class="sph-av-wrap">
              <div class="sph-av">${c.avatar ? `<img src="${c.avatar}">` : c.name.slice(0, 1)}</div>
              <span class="sph-dot"></span>
            </div>
            <div class="sph-row-mid">
              <div class="sph-row-top">
                <span class="sph-name"></span>
                <span class="sph-time-box"><span style="color:#34C759;display:inline-flex;">${SVG.checks}</span><span>${fmtTime(c.lastTs)}</span></span>
              </div>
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

    // 2. 联系人页
    if (activeTab === 'contact') {
      body.innerHTML = `<div style="padding:12px 16px 4px;font-size:12px;font-weight:700;color:#8E8E93;">全部联系人 (${chars.length})</div><div id="sph_ct_list" class="sph-list"></div>`;
      const box = body.querySelector('#sph_ct_list');
      if (!chars.length) { box.innerHTML = '<div style="text-align:center;color:#8E8E93;font-size:12.5px;padding:64px 20px;">暂无联系人，点右上角 + 新建</div>'; return; }
      chars.forEach(c => {
        const row = doc.createElement('div');
        row.className = 'sph-row';
        row.innerHTML = `
          <div class="sph-av" style="width:44px;height:44px;">${c.avatar ? `<img src="${c.avatar}">` : c.name.slice(0, 1)}</div>
          <div class="sph-row-mid"><div class="sph-name"></div><div class="sph-sub"></div></div>
          <button class="sph-pill-btn sph-ct-ed" style="flex:none;">人设</button>
        `;
        row.querySelector('.sph-name').textContent = c.name;
        row.querySelector('.sph-sub').textContent = (c.persona || '暂无设定').slice(0, 28);
        row.querySelector('.sph-ct-ed').onclick = e => { e.stopPropagation(); openCustomCharSheet(c); };
        row.onclick = () => openChatRoom(c.id);
        box.appendChild(row);
      });
      return;
    }

    // 3. 世界书页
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
      if (!worldbooks.length) { box.innerHTML = '<div style="text-align:center;color:#8E8E93;font-size:12.5px;padding:56px 20px;">暂无世界书词条，可手动新建或导入 .json 世界书</div>'; return; }
      worldbooks.forEach(w => {
        const card = doc.createElement('div');
        card.className = 'sph-wb-card';
        card.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="display:flex;align-items:center;gap:6px;min-width:0;">
              <span style="font-size:13.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
              <span style="font-size:10px;padding:2px 6px;border-radius:6px;background:${w.always ? '#3390EC' : '#E5E7EB'};color:${w.always ? '#FFF' : '#4B5563'};flex:none;">${w.always ? '常驻' : '关键词'}</span>
            </div>
            <label style="font-size:11.5px;color:#4B5563;display:flex;align-items:center;gap:4px;flex:none;">
              <input type="checkbox" class="sph-wb-tog" ${w.enabled ? 'checked' : ''}><span>启用</span>
            </label>
          </div>
          ${!w.always && w.keys ? `<div style="font-size:11px;color:#8E8E93;">触发词：${w.keys}</div>` : ''}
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

    // 4. 设置页
    if (activeTab === 'set') {
      body.innerHTML = `
        <div style="padding:14px;display:flex;flex-direction:column;gap:12px;">
          <div class="sph-set-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:13.5px;font-weight:700;">自定义 API 与模型</span>
              <button id="sph_open_api" class="sph-pill-btn blue">配置 API</button>
            </div>
            <div style="font-size:11.5px;color:#6B7280;">当前模型：${cfg.apiModel || '未配置（回退酒馆）'} · 温度：${Number(cfg.temp ?? 0.85).toFixed(2)}</div>
          </div>

          <div class="sph-set-card">
            <div style="font-size:13.5px;font-weight:700;">我的资料（AI 会读取）</div>
            <input id="sph_set_name" class="sph-inp" placeholder="我的昵称" value="${cfg.myName || ''}">
            <textarea id="sph_set_per" class="sph-inp" rows="3" placeholder="我的人设（性格、称呼、背景...）" style="resize:none;">${cfg.myPersona || ''}</textarea>
          </div>

          <div class="sph-set-card">
            <div style="font-size:13.5px;font-weight:700;">TG 聊天外观与记忆</div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:12.5px;color:#4B5563;">我的消息气泡</span>
              <div style="display:flex;gap:6px;">
                <button id="sph_th_g" class="sph-pill-btn ${cfg.tgTheme !== 'blue' ? 'blue' : ''}">TG 浅绿</button>
                <button id="sph_th_b" class="sph-pill-btn ${cfg.tgTheme === 'blue' ? 'blue' : ''}">TG 蔚蓝</button>
              </div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:12.5px;color:#4B5563;">上下文记忆条数</span>
              <input id="sph_set_ctx" type="number" min="4" max="50" value="${cfg.ctxLimit || 20}" style="width:64px;text-align:center;background:#FFF;border:1px solid #E5E7EB;border-radius:8px;padding:5px;font-size:12.5px;">
            </div>
          </div>

          <button id="sph_set_save" class="sph-pill-btn blue" style="width:100%;justify-content:center;padding:11px 0;font-size:13.5px;">保存设置</button>
        </div>
      `;
      body.querySelector('#sph_open_api').onclick = openApiModal;
      body.querySelector('#sph_th_g').onclick = () => { cfg.tgTheme = 'green'; saveJSON(K_CFG, cfg); renderMain(); };
      body.querySelector('#sph_th_b').onclick = () => { cfg.tgTheme = 'blue'; saveJSON(K_CFG, cfg); renderMain(); };
      body.querySelector('#sph_set_save').onclick = () => {
        cfg.myName = (body.querySelector('#sph_set_name').value || '').trim() || '我';
        cfg.myPersona = (body.querySelector('#sph_set_per').value || '').trim();
        cfg.ctxLimit = Math.max(4, Math.min(50, Number(body.querySelector('#sph_set_ctx').value) || 20));
        saveJSON(K_CFG, cfg);
        if (win.toastr) win.toastr.success('设置已保存', '小手机');
      };
    }
  }

  function openPhoneFull() {
    injectCSS();
    doc.getElementById('sum_phone_full')?.remove();
    const root = doc.createElement('div');
    root.id = 'sum_phone_full';
    root.innerHTML = `
      <div class="sph-top">
        <button id="sph_exit" class="sph-icon-btn dark">${SVG.down}</button>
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

    root.querySelector('#sph_exit').onclick = () => { doc.getElementById('sum_phone_chat')?.remove(); root.remove(); };
    root.querySelectorAll('.sph-nav-item').forEach(b => {
      b.onclick = () => { activeTab = b.dataset.t; renderMain(); };
    });
    renderMain();
  }

  // 自动挂载到主页「App」网格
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
