// ==========================================================================
// 【Sum工具箱独立模块：phone.js v3.0 · 液态玻璃TG风小手机（时间感知 + 换头像感知 + 多条连发 + 自定义API）】
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_phone_v3) return;
  win.__st_sum_phone_v3 = true;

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
    multiBubble: true,
    wallpaperPreset: 'starry', // 'starry' | 'aurora' | 'dusk' | 'snow' | 'custom'
    customWallpaper: ''
  }, loadJSON(K_CFG, {}));

  const WALLPAPERS = {
    starry: {
      name: '星夜雾蓝',
      css: 'radial-gradient(circle at 22% 24%, rgba(186,214,255,0.42) 0%, transparent 40%), radial-gradient(circle at 78% 18%, rgba(148,187,233,0.35) 0%, transparent 42%), radial-gradient(circle at 52% 68%, rgba(130,158,210,0.34) 0%, transparent 48%), radial-gradient(circle at 18% 82%, rgba(203,213,225,0.28) 0%, transparent 38%), linear-gradient(155deg, #2B354B 0%, #3E4C6B 48%, #252E42 100%)'
    },
    aurora: {
      name: '极光深海',
      css: 'radial-gradient(circle at 25% 20%, rgba(94,234,212,0.26) 0%, transparent 44%), radial-gradient(circle at 80% 72%, rgba(96,165,250,0.32) 0%, transparent 46%), linear-gradient(160deg, #172536 0%, #243B55 50%, #141E30 100%)'
    },
    dusk: {
      name: '暮色微紫',
      css: 'radial-gradient(circle at 30% 25%, rgba(216,180,254,0.32) 0%, transparent 45%), radial-gradient(circle at 75% 75%, rgba(244,114,182,0.22) 0%, transparent 45%), linear-gradient(160deg, #2A2438 0%, #3F3556 52%, #231E30 100%)'
    },
    snow: {
      name: '柔光银白',
      css: 'radial-gradient(circle at 20% 25%, rgba(255,255,255,0.9) 0%, transparent 45%), radial-gradient(circle at 80% 70%, rgba(191,219,254,0.6) 0%, transparent 50%), linear-gradient(160deg, #CBD5E1 0%, #94A3B8 100%)'
    }
  };

  let activeTab = 'msg';
  let activeChatId = null;
  let searchKw = '';
  let isGenerating = false;
  let replyQuote = null; // { name, text }

  const SVG = {
    app: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><line x1="10" y1="18" x2="14" y2="18"/></svg>`,
    back: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    down: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    plus: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`,
    search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
    msg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`,
    user: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.6-3.6 4.8-5 8-5s6.4 1.4 8 5"/></svg>`,
    book: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    set: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    plane: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`,
    checks: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/></svg>`,
    replyArrow: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>`,
    imp: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    refresh: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`
  };

  function fmtTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function fmtTgTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const now = new Date();
    const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    if (d.toDateString() === now.toDateString()) return `今天 ${hm}`;
    return `${d.getMonth() + 1}/${d.getDate()} ${hm}`;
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
    return `当前真实时间：${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${days[now.getDay()]} ${String(h).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}（${period}${gapTxt}）。请自然结合当前时间段来聊天（比如深夜可以关心对方怎么还没睡，但不要刻意报时）。`;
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

  // ========== AI 对话引擎（含真实时间感知 + 换头像感知 + 多条连发） ==========
  async function generateAIReply(charObj) {
    const fullList = msgsMap[charObj.id] || [];
    const prevMsg = fullList.length >= 2 ? fullList[fullList.length - 2] : null;
    const history = fullList.slice(-(cfg.ctxLimit || 22));
    const wbText = getMatchedWorldbookText(history.map(m => m.text).join('\n'));

    // 检测换头像感知
    let avatarNote = '';
    const notifiedAt = (cfg.avatarNotifiedMap && cfg.avatarNotifiedMap[charObj.id]) || 0;
    if (cfg.avatarAware && cfg.avatarChangedAt && cfg.avatarChangedAt > notifiedAt) {
      const desc = (cfg.myAvatarDesc || '').trim();
      avatarNote = desc
        ? `[系统感知] 对方刚刚更换了新的聊天头像（新头像画面：${desc}）。如果气氛合适，你可以在回复中自然地注意到并提起对方换了新头像。`
        : `[系统感知] 对方刚刚更换了新的聊天头像。如果气氛合适，你可以自然地随口提一句注意到对方换头像了。`;
      if (!cfg.avatarNotifiedMap) cfg.avatarNotifiedMap = {};
      cfg.avatarNotifiedMap[charObj.id] = cfg.avatarChangedAt;
      saveJSON(K_CFG, cfg);
    }

    const sysPrompt = [
      `你正在 Telegram 手机聊天软件上和「${cfg.myName || '我'}」私聊。`,
      `你的名字：${charObj.name}`,
      charObj.persona ? `你的人设与性格：\n${charObj.persona}` : '',
      cfg.myPersona ? `对方（${cfg.myName || '我'}）的设定：\n${cfg.myPersona}` : '',
      cfg.timeAware ? getRealTimeContext(prevMsg?.ts) : '',
      avatarNote,
      wbText ? `相关世界观与设定（世界书）：\n${wbText}` : '',
      cfg.multiBubble
        ? `请完全代入人设，用真实、自然的手机聊天口吻回复（不要加引号、不要写第三人称旁白）。如果需要像真人一样连续发 2~3 条短消息，请用 ||| 分隔每一条消息（单条回复则不需要 |||）。`
        : `请完全代入人设，用真实、自然的手机聊天口吻简短回复（不要加引号、不要写旁白动作描写）。`
    ].filter(Boolean).join('\n\n');

    const base = normalizeBaseUrl(cfg.apiUrl);
    if (base && cfg.apiKey && cfg.apiModel) {
      const apiMsgs = [{ role: 'system', content: sysPrompt }];
      history.forEach(m => apiMsgs.push({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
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
        return ['[网络错误] 无法连接自定义 API，请点消息页右上角设置检查地址'];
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

    return ['还没配置 API 哦，请点消息页右上角齿轮图标填入 API 并拉取模型~'];
  }

  function splitReplies(text) {
    if (!cfg.multiBubble) return [text];
    const parts = text.split(/\s*\|\|\|\s*/).map(s => s.trim()).filter(Boolean);
    return parts.length ? parts.slice(0, 4) : [text];
  }

  // ========== 独立全屏设置页（消息右上角设置点开进入） ==========
  function openSettingsPage() {
    doc.getElementById('sum_phone_setpage')?.remove();
    const page = doc.createElement('div');
    page.id = 'sum_phone_setpage';
    page.innerHTML = `
      <div class="sph-top">
        <button id="sp_back" class="tg-back-btn">${SVG.back}<span>返回</span></button>
        <span class="sph-title">设置</span>
        <button id="sp_save_top" class="sph-pill-btn blue">保存</button>
      </div>
      <div class="sp-scroll">
        <!-- 1. 我的资料与头像（联动换头像感知） -->
        <div class="sp-sec-title">我的资料 · 换头像感知</div>
        <div class="sp-card">
          <div style="display:flex;align-items:center;gap:12px;">
            <div id="sp_my_av" class="sph-av" style="width:56px;height:56px;cursor:pointer;flex:none;">${cfg.myAvatar ? `<img src="${cfg.myAvatar}">` : (cfg.myName || '我').slice(0, 1)}</div>
            <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;">
              <input id="sp_my_name" class="sph-inp" placeholder="我的昵称" value="${cfg.myName || ''}">
              <span style="font-size:11px;color:#8E8E93;">点左侧头像更换照片，AI 会感知到你换了新头像</span>
            </div>
            <input id="sp_av_file" type="file" accept="image/*" style="display:none;">
          </div>
          <input id="sp_av_desc" class="sph-inp" placeholder="可选：新头像画面描述（如：一只抱着草莓的猫），AI 会夸得更准" value="${cfg.myAvatarDesc || ''}">
          <textarea id="sp_my_per" class="sph-inp" rows="2" placeholder="我的人设（性格、称呼、关系...）" style="resize:none;">${cfg.myPersona || ''}</textarea>
        </div>

        <!-- 2. 智能感知开关 -->
        <div class="sp-sec-title">AI 真实感知与聊天习惯</div>
        <div class="sp-card">
          <div class="sp-row">
            <div>
              <div class="sp-row-t">真实时间感知</div>
              <div class="sp-row-s">AI 会知道当前几点、星期几及隔了多久没聊</div>
            </div>
            <label class="sp-switch"><input id="sp_sw_time" type="checkbox" ${cfg.timeAware ? 'checked' : ''}><span></span></label>
          </div>
          <div class="sp-div"></div>
          <div class="sp-row">
            <div>
              <div class="sp-row-t">换头像感知</div>
              <div class="sp-row-s">更换头像后，AI 下次聊天会自然提起</div>
            </div>
            <label class="sp-switch"><input id="sp_sw_av" type="checkbox" ${cfg.avatarAware ? 'checked' : ''}><span></span></label>
          </div>
          <div class="sp-div"></div>
          <div class="sp-row">
            <div>
              <div class="sp-row-t">TG 多条连发模式</div>
              <div class="sp-row-s">像真人一样一次连发 2~3 条短气泡</div>
            </div>
            <label class="sp-switch"><input id="sp_sw_multi" type="checkbox" ${cfg.multiBubble ? 'checked' : ''}><span></span></label>
          </div>
        </div>

        <!-- 3. 液态玻璃壁纸 -->
        <div class="sp-sec-title">液态玻璃聊天壁纸</div>
        <div class="sp-card">
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;" id="sp_wp_grid"></div>
          <div style="display:flex;gap:8px;margin-top:4px;">
            <button id="sp_wp_up" class="sph-pill-btn" style="flex:1;justify-content:center;">上传相册壁纸</button>
            <input id="sp_wp_file" type="file" accept="image/*" style="display:none;">
          </div>
        </div>

        <!-- 4. 自定义 API 与模型 -->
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
              <button id="sp_api_fetch" class="sph-pill-btn blue" type="button">${SVG.refresh}<span>拉取模型</span></button>
            </div>
            <select id="sp_api_sel" class="sph-inp" style="margin-top:6px;"></select>
            <input id="sp_api_man" class="sph-inp" style="margin-top:6px;" placeholder="或手动输入模型 ID" value="${cfg.apiModel || ''}">
            <div id="sp_api_st" style="font-size:11px;color:#8E8E93;margin-top:3px;">支持所有 OpenAI 兼容接口</div>
          </div>
          <div class="sph-field">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <label style="margin:0;">温度 (Temperature)</label>
              <span id="sp_temp_v" style="font-size:12.5px;font-weight:700;color:#3390EC;">${Number(cfg.temp ?? 0.85).toFixed(2)}</span>
            </div>
            <input id="sp_temp" type="range" min="0" max="2" step="0.05" value="${cfg.temp ?? 0.85}" style="width:100%;accent-color:#3390EC;margin-top:6px;">
          </div>
          <div class="sp-row">
            <div class="sp-row-t">上下文记忆条数</div>
            <input id="sp_ctx" type="number" min="4" max="50" value="${cfg.ctxLimit || 22}" style="width:64px;text-align:center;background:#F2F3F5;border:none;border-radius:8px;padding:6px;font-size:13px;font-weight:600;">
          </div>
        </div>
      </div>
    `;
    doc.body.appendChild(page);

    // 壁纸预设渲染
    const wpGrid = page.querySelector('#sp_wp_grid');
    let chosenWp = cfg.wallpaperPreset || 'starry';
    let chosenCustomWp = cfg.customWallpaper || '';
    const renderWp = () => {
      wpGrid.innerHTML = '';
      Object.entries(WALLPAPERS).forEach(([k, w]) => {
        const active = chosenWp === k;
        const it = doc.createElement('div');
        it.style.cssText = `height:56px;border-radius:12px;background:${w.css};position:relative;cursor:pointer;border:2px solid ${active ? '#3390EC' : 'transparent'};overflow:hidden;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px;box-sizing:border-box;`;
        it.innerHTML = `<span style="font-size:10px;font-weight:700;color:#FFF;text-shadow:0 1px 3px rgba(0,0,0,.6);">${w.name}</span>`;
        it.onclick = () => { chosenWp = k; renderWp(); };
        wpGrid.appendChild(it);
      });
    };
    renderWp();

    const wpFile = page.querySelector('#sp_wp_file');
    page.querySelector('#sp_wp_up').onclick = () => wpFile.click();
    wpFile.onchange = e => {
      const f = e.target.files?.[0]; if (!f) return;
      compressImg(f, 720, url => {
        chosenCustomWp = url; chosenWp = 'custom'; renderWp();
        if (win.toastr) win.toastr.success('已选择自定义壁纸，点右上角保存生效', '小手机');
      });
    };

    // 换头像（记录时间触发换头像感知）
    let newAv = cfg.myAvatar || '';
    let avChanged = false;
    const avEl = page.querySelector('#sp_my_av');
    const avFile = page.querySelector('#sp_av_file');
    avEl.onclick = () => avFile.click();
    avFile.onchange = e => {
      const f = e.target.files?.[0]; if (!f) return;
      compressImg(f, 240, url => {
        newAv = url; avChanged = true;
        avEl.innerHTML = `<img src="${url}">`;
      });
    };

    // 模型拉取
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
      stEl.textContent = '正在拉取模型...'; stEl.style.color = '#3390EC';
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

    const doSave = () => {
      const newDesc = (page.querySelector('#sp_av_desc').value || '').trim();
      if (avChanged || (newDesc && newDesc !== cfg.myAvatarDesc)) {
        cfg.avatarChangedAt = Date.now();
      }
      cfg.myAvatar = newAv;
      cfg.myAvatarDesc = newDesc;
      cfg.myName = (page.querySelector('#sp_my_name').value || '').trim() || '我';
      cfg.myPersona = (page.querySelector('#sp_my_per').value || '').trim();
      cfg.timeAware = page.querySelector('#sp_sw_time').checked;
      cfg.avatarAware = page.querySelector('#sp_sw_av').checked;
      cfg.multiBubble = page.querySelector('#sp_sw_multi').checked;
      cfg.wallpaperPreset = chosenWp;
      cfg.customWallpaper = chosenCustomWp;
      cfg.apiUrl = (page.querySelector('#sp_api_url').value || '').trim();
      cfg.apiKey = (page.querySelector('#sp_api_key').value || '').trim();
      cfg.apiModel = (man.value || sel.value || '').trim();
      cfg.temp = Number(tempInp.value) || 0.85;
      cfg.ctxLimit = Math.max(4, Math.min(50, Number(page.querySelector('#sp_ctx').value) || 22));
      saveJSON(K_CFG, cfg);
      if (win.toastr) win.toastr.success('设置已保存', '小手机');
      page.remove();
      if (activeChatId) openChatRoom(activeChatId);
      else renderMain();
    };

    page.querySelector('#sp_back').onclick = () => page.remove();
    page.querySelector('#sp_save_top').onclick = doSave;
  }

  function injectCSS() {
    if (doc.getElementById('sum_phone_v3_css')) return;
    const st = doc.createElement('style');
    st.id = 'sum_phone_v3_css';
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
        background: rgba(255,255,255,0.92); backdrop-filter: blur(14px);
        border-bottom: 0.5px solid #E5E7EB; flex: none;
      }
      .sph-title { font-size: 17px; font-weight: 700; color: #111827; }
      .sph-icon-btn {
        width: 34px; height: 34px; border-radius: 50%; border: none; background: transparent;
        color: #3390EC; display: flex; align-items: center; justify-content: center; cursor: pointer;
      }
      .sph-icon-btn.dark { color: #374151; }
      .sph-pill-btn {
        background: #F2F3F5; color: #374151; border: none; border-radius: 99px;
        padding: 6px 13px; font-size: 12px; font-weight: 600; cursor: pointer;
        display: inline-flex; align-items: center; gap: 4px;
      }
      .sph-pill-btn.blue { background: #3390EC; color: #FFFFFF; }

      .sph-body { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; background: #FFFFFF; }
      .sph-search-wrap { padding: 10px 14px 6px; }
      .sph-search-box { display: flex; align-items: center; gap: 7px; background: #F2F3F5; border-radius: 12px; padding: 8px 12px; color: #8E8E93; }
      .sph-search-box input { flex: 1; border: none; background: transparent; font-size: 13.5px; color: #111827; outline: none; min-width: 0; }
      .sph-quick-row { display: flex; gap: 8px; padding: 6px 14px 10px; }
      .sph-quick-btn {
        flex: 1; background: #F7F8FA; border: 1px solid #ECEEF2; border-radius: 12px;
        padding: 8px 10px; display: flex; align-items: center; justify-content: center; gap: 6px;
        font-size: 12.5px; font-weight: 600; color: #1F2937; cursor: pointer;
      }
      .sph-list { display: flex; flex-direction: column; padding-bottom: 20px; }
      .sph-row { display: flex; align-items: center; gap: 12px; padding: 10px 14px; cursor: pointer; position: relative; }
      .sph-row:active { background: #F4F5F7; }
      .sph-row::after { content: ''; position: absolute; left: 76px; right: 0; bottom: 0; height: 0.5px; background: #EFEFEF; }
      .sph-av-wrap { position: relative; flex: none; }
      .sph-av {
        width: 50px; height: 50px; border-radius: 50%; background: #EBF3FE;
        overflow: hidden; display: flex; align-items: center; justify-content: center;
        font-size: 17px; font-weight: 700; color: #3390EC;
      }
      .sph-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .sph-dot { position: absolute; right: 1px; bottom: 1px; width: 12px; height: 12px; border-radius: 50%; background: #34C759; border: 2px solid #FFFFFF; box-sizing: border-box; }
      .sph-row-mid { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
      .sph-row-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .sph-name { font-size: 15px; font-weight: 600; color: #111827; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .sph-time-box { display: inline-flex; align-items: center; gap: 3px; font-size: 11.5px; color: #8E8E93; flex: none; }
      .sph-sub { font-size: 13px; color: #8E8E93; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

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

      /* ========== 独立设置页 ========== */
      #sum_phone_setpage {
        position: fixed; inset: 0; z-index: 1000001; background: #F2F2F7;
        display: flex; flex-direction: column;
        padding-top: env(safe-area-inset-top, 0px);
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
        box-sizing: border-box;
      }
      .sp-scroll { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 12px 14px calc(28px + env(safe-area-inset-bottom, 0px)); display: flex; flex-direction: column; gap: 10px; }
      .sp-sec-title { font-size: 12px; font-weight: 700; color: #6B7280; padding: 4px 4px 0; }
      .sp-card { background: #FFFFFF; border-radius: 16px; padding: 13px 14px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 1px 4px rgba(0,0,0,0.03); }
      .sp-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .sp-row-t { font-size: 13.5px; font-weight: 600; color: #111827; }
      .sp-row-s { font-size: 11px; color: #8E8E93; margin-top: 2px; }
      .sp-div { height: 0.5px; background: #EFEFEF; }
      .sp-switch { position: relative; display: inline-block; width: 44px; height: 26px; flex: none; }
      .sp-switch input { opacity: 0; width: 0; height: 0; }
      .sp-switch span { position: absolute; inset: 0; background: #E5E7EB; border-radius: 99px; transition: .2s; cursor: pointer; }
      .sp-switch span::before { content: ''; position: absolute; left: 2px; top: 2px; width: 22px; height: 22px; background: #FFF; border-radius: 50%; transition: .2s; box-shadow: 0 1px 3px rgba(0,0,0,.2); }
      .sp-switch input:checked + span { background: #34C759; }
      .sp-switch input:checked + span::before { transform: translateX(18px); }

      /* ========== 液态玻璃 (Liquid Glass) Telegram 聊天室 ========== */
      #sum_phone_chat {
        position: fixed; inset: 0; z-index: 999999;
        display: flex; flex-direction: column;
        padding-top: env(safe-area-inset-top, 0px);
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
        box-sizing: border-box; background-size: cover; background-position: center;
      }
      .lg-top {
        height: 54px; padding: 0 12px; display: flex; align-items: center; justify-content: space-between;
        background: rgba(25, 32, 48, 0.34);
        backdrop-filter: blur(22px) saturate(160%); -webkit-backdrop-filter: blur(22px) saturate(160%);
        border-bottom: 0.5px solid rgba(255, 255, 255, 0.16); flex: none;
      }
      .lg-top-btn {
        width: 34px; height: 34px; border-radius: 50%; border: 0.5px solid rgba(255,255,255,0.22);
        background: rgba(255,255,255,0.14); color: #FFFFFF;
        display: flex; align-items: center; justify-content: center; cursor: pointer;
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      }
      .lg-top-av {
        width: 34px; height: 34px; border-radius: 50%; overflow: hidden; cursor: pointer;
        border: 1px solid rgba(255,255,255,0.45); background: rgba(255,255,255,0.2);
        display: flex; align-items: center; justify-content: center; color: #FFF; font-weight: 700; font-size: 13px; flex: none;
      }
      .lg-top-av img { width: 100%; height: 100%; object-fit: cover; display: block; }

      .lg-msgs {
        flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch;
        padding: 12px 10px 16px; display: flex; flex-direction: column; gap: 6px;
      }
      .lg-row { display: flex; align-items: flex-end; gap: 7px; width: 100%; }
      .lg-row.me { justify-content: flex-end; }
      .lg-row.ai { justify-content: flex-start; }

      .lg-av-slot { width: 34px; flex: none; display: flex; align-items: flex-end; }
      .lg-av {
        width: 34px; height: 34px; border-radius: 50%; overflow: hidden;
        border: 1px solid rgba(255,255,255,0.4); box-shadow: 0 3px 10px rgba(0,0,0,0.2);
        background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center;
        color: #FFF; font-size: 12px; font-weight: 700;
      }
      .lg-av img { width: 100%; height: 100%; object-fit: cover; display: block; }

      .lg-bbl {
        max-width: 72%; padding: 8px 12px 7px; border-radius: 19px;
        font-size: 14px; line-height: 1.46; word-break: break-word; white-space: pre-wrap;
        backdrop-filter: blur(22px) saturate(165%); -webkit-backdrop-filter: blur(22px) saturate(165%);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.38);
      }
      .lg-row.ai .lg-bbl {
        background: rgba(226, 232, 242, 0.56);
        border: 0.8px solid rgba(255, 255, 255, 0.42);
        color: #141821; border-bottom-left-radius: 6px;
      }
      .lg-row.me .lg-bbl {
        background: rgba(124, 150, 198, 0.56);
        border: 0.8px solid rgba(255, 255, 255, 0.34);
        color: #FFFFFF; border-bottom-right-radius: 6px;
      }
      .lg-sender { font-size: 12px; font-weight: 700; color: #FFFFFF; margin-bottom: 2px; text-shadow: 0 1px 3px rgba(0,0,0,0.22); }
      .lg-quote-in {
        font-size: 11.5px; padding: 3px 7px; margin-bottom: 4px; border-radius: 6px;
        background: rgba(0, 0, 0, 0.12); border-left: 2.5px solid rgba(255, 255, 255, 0.75);
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .lg-meta {
        float: right; margin: 5px 0 -2px 9px;
        display: inline-flex; align-items: center; gap: 2px;
        font-size: 10.5px; line-height: 1; user-select: none;
      }
      .lg-row.ai .lg-meta { color: rgba(255, 255, 255, 0.88); text-shadow: 0 1px 2px rgba(0,0,0,0.2); }
      .lg-row.me .lg-meta { color: rgba(255, 255, 255, 0.88); }
      .lg-chk { color: #7DD3FC; display: inline-flex; }

      /* 图2 同款：气泡旁的半透明圆形引用/转发小箭头 */
      .lg-mini-act {
        width: 26px; height: 26px; border-radius: 50%; flex: none; margin-bottom: 4px;
        border: 0.5px solid rgba(255,255,255,0.32);
        background: rgba(255, 255, 255, 0.22); color: #FFFFFF;
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        display: flex; align-items: center; justify-content: center; cursor: pointer;
      }
      .lg-mini-act:active { transform: scale(0.9); background: rgba(255,255,255,0.38); }

      /* 液态玻璃底部悬浮输入栏 */
      .lg-foot {
        padding: 6px 10px calc(8px + env(safe-area-inset-bottom, 0px));
        display: flex; flex-direction: column; gap: 6px; flex: none;
      }
      .lg-quote-bar {
        display: none; align-items: center; justify-content: space-between; gap: 8px;
        padding: 6px 12px; border-radius: 14px;
        background: rgba(25, 32, 48, 0.45); border: 0.5px solid rgba(255,255,255,0.24);
        backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
        color: #FFFFFF; font-size: 12px;
      }
      .lg-quote-bar.show { display: flex; }
      .lg-inp-row { display: flex; align-items: center; gap: 8px; }
      .lg-glass-pill {
        flex: 1; display: flex; align-items: center; gap: 6px;
        background: rgba(255, 255, 255, 0.24);
        border: 0.8px solid rgba(255, 255, 255, 0.38);
        backdrop-filter: blur(22px) saturate(160%); -webkit-backdrop-filter: blur(22px) saturate(160%);
        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.4);
        border-radius: 22px; padding: 7px 14px; min-width: 0;
      }
      .lg-glass-pill input {
        flex: 1; border: none; background: transparent; font-size: 14px; color: #FFFFFF; outline: none; min-width: 0;
      }
      .lg-glass-pill input::placeholder { color: rgba(255, 255, 255, 0.72); }
      .lg-send-btn {
        width: 38px; height: 38px; border-radius: 50%; flex: none;
        border: 0.8px solid rgba(255,255,255,0.4);
        background: rgba(51, 144, 236, 0.82); color: #FFFFFF;
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
        display: flex; align-items: center; justify-content: center; cursor: pointer;
        box-shadow: 0 4px 14px rgba(51, 144, 236, 0.35);
      }
      .lg-send-btn:active { transform: scale(0.92); }

      .tg-back-btn { border: none; background: transparent; color: #3390EC; font-size: 14.5px; font-weight: 500; display: inline-flex; align-items: center; gap: 1px; cursor: pointer; padding: 4px; }
      .sph-sheet-ov { position: fixed; inset: 0; z-index: 1000002; background: rgba(0,0,0,.35); display: flex; align-items: flex-end; justify-content: center; }
      .sph-sheet {
        width: 100%; max-height: 84%; background: #FFFFFF; border-radius: 22px 22px 0 0;
        padding: 16px 16px calc(20px + env(safe-area-inset-bottom,0px));
        display: flex; flex-direction: column; gap: 11px; box-sizing: border-box; overflow-y: auto;
      }
      .sph-field label { display: block; font-size: 12px; font-weight: 700; color: #4B5563; margin-bottom: 5px; }
      .sph-inp { width: 100%; box-sizing: border-box; background: #F7F8FA; border: 1px solid #E5E7EB; border-radius: 12px; padding: 9px 12px; font-size: 13px; color: #111827; outline: none; }
      .sph-wb-card { background: #F7F8FA; border: 1px solid #ECEEF2; border-radius: 14px; padding: 12px 13px; display: flex; flex-direction: column; gap: 7px; }
    `;
    doc.head.appendChild(st);
  }

  // ========== 弹窗：导入酒馆角色卡 ==========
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
    if (!stChars.length) { box.innerHTML = '<div style="text-align:center;color:#8E8E93;font-size:12.5px;padding:28px 0;">未检测到酒馆角色卡</div>'; return; }
    stChars.slice(0, 60).forEach(ch => {
      if (!ch || !ch.name) return;
      const avUrl = ch.avatar ? `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}` : '';
      const row = doc.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:#F7F8FA;border-radius:14px;gap:10px;';
      row.innerHTML = `<div style="display:flex;align-items:center;gap:10px;min-width:0;"><div class="sph-av" style="width:40px;height:40px;">${avUrl ? `<img src="${avUrl}">` : ch.name.slice(0, 1)}</div><div style="min-width:0;"><div style="font-size:13.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ch.name}</div><div style="font-size:11px;color:#8E8E93;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(ch.description || ch.personality || '酒馆角色卡').slice(0, 26)}</div></div></div><button class="sph-pill-btn blue" style="flex:none;">导入</button>`;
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

  // ========== 液态玻璃 (Liquid Glass) Telegram 聊天窗口 ==========
  function openChatRoom(charId) {
    const charObj = chars.find(x => x.id === charId);
    if (!charObj) return;
    activeChatId = charId;
    replyQuote = null;
    doc.getElementById('sum_phone_chat')?.remove();

    const room = doc.createElement('div');
    room.id = 'sum_phone_chat';
    if (cfg.wallpaperPreset === 'custom' && cfg.customWallpaper) {
      room.style.backgroundImage = `linear-gradient(rgba(15,23,42,0.22), rgba(15,23,42,0.28)), url("${cfg.customWallpaper}")`;
    } else {
      room.style.background = (WALLPAPERS[cfg.wallpaperPreset] || WALLPAPERS.starry).css;
    }

    room.innerHTML = `
      <div class="lg-top">
        <button id="lg_back" class="lg-top-btn">${SVG.back}</button>
        <div style="text-align:center;min-width:0;flex:1;padding:0 10px;">
          <div style="font-size:15.5px;font-weight:700;color:#FFFFFF;text-shadow:0 1px 4px rgba(0,0,0,0.25);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${charObj.name}</div>
          <div id="lg_st" style="font-size:11px;color:rgba(255,255,255,0.78);">在线</div>
        </div>
        <div style="display:flex;align-items:center;gap:7px;">
          <button id="lg_set_btn" class="lg-top-btn" title="设置">${SVG.set}</button>
          <div id="lg_av_btn" class="lg-top-av" title="编辑人设">${charObj.avatar ? `<img src="${charObj.avatar}">` : charObj.name.slice(0, 1)}</div>
        </div>
      </div>

      <div id="lg_msgs" class="lg-msgs"></div>

      <div class="lg-foot">
        <div id="lg_q_bar" class="lg-quote-bar">
          <span id="lg_q_txt" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
          <span id="lg_q_x" style="cursor:pointer;padding:0 4px;font-weight:700;">×</span>
        </div>
        <div class="lg-inp-row">
          <button id="lg_more_btn" class="lg-top-btn" style="width:38px;height:38px;" title="更多操作">${SVG.plus}</button>
          <div class="lg-glass-pill">
            <input id="lg_inp" placeholder="消息" autocomplete="off">
          </div>
          <button id="lg_send" class="lg-send-btn" type="button">${SVG.plane}</button>
        </div>
      </div>
    `;
    doc.body.appendChild(room);

    const msgsEl = room.querySelector('#lg_msgs');
    const stEl = room.querySelector('#lg_st');
    const inpEl = room.querySelector('#lg_inp');
    const qBar = room.querySelector('#lg_q_bar');
    const qTxt = room.querySelector('#lg_q_txt');

    const updateQuoteBar = () => {
      if (replyQuote) {
        qTxt.textContent = `回复 ${replyQuote.name}：${replyQuote.text}`;
        qBar.classList.add('show');
      } else {
        qBar.classList.remove('show');
      }
    };
    room.querySelector('#lg_q_x').onclick = () => { replyQuote = null; updateQuoteBar(); };

    const renderMsgs = () => {
      const list = msgsMap[charObj.id] || [];
      msgsEl.innerHTML = '';
      list.forEach((m, idx) => {
        const isMe = m.role === 'user';
        const prev = list[idx - 1];
        const next = list[idx + 1];
        const isFirstInGroup = !prev || prev.role !== m.role;
        const isLastInGroup = !next || next.role !== m.role;

        const row = doc.createElement('div');
        row.className = `lg-row ${isMe ? 'me' : 'ai'}`;

        // 左侧头像占位（AI 连发时头像显示在最后一条，与图2一致）
        if (!isMe) {
          const avSlot = doc.createElement('div');
          avSlot.className = 'lg-av-slot';
          if (isLastInGroup) {
            avSlot.innerHTML = `<div class="lg-av">${charObj.avatar ? `<img src="${charObj.avatar}">` : charObj.name.slice(0, 1)}</div>`;
          }
          row.appendChild(avSlot);
        }

        // 右侧气泡左侧放圆形小箭头（图2同款）
        const miniBtn = doc.createElement('button');
        miniBtn.className = 'lg-mini-act';
        miniBtn.title = '引用回复';
        miniBtn.innerHTML = SVG.replyArrow;
        miniBtn.onclick = () => {
          replyQuote = { name: isMe ? (cfg.myName || '我') : charObj.name, text: m.text.slice(0, 40) };
          updateQuoteBar();
          inpEl.focus();
        };

        const bbl = doc.createElement('div');
        bbl.className = 'lg-bbl';

        if (!isMe && isFirstInGroup) {
          const sName = doc.createElement('div');
          sName.className = 'lg-sender';
          sName.textContent = charObj.name;
          bbl.appendChild(sName);
        }

        if (m.quote) {
          const qDiv = doc.createElement('div');
          qDiv.className = 'lg-quote-in';
          qDiv.textContent = m.quote;
          bbl.appendChild(qDiv);
        }

        const txtSpan = doc.createElement('span');
        txtSpan.textContent = m.text;
        bbl.appendChild(txtSpan);

        const meta = doc.createElement('span');
        meta.className = 'lg-meta';
        meta.innerHTML = `<span>${fmtTgTime(m.ts)}</span>${isMe ? `<span class="lg-chk">${SVG.checks}</span>` : ''}`;
        bbl.appendChild(meta);

        if (isMe) {
          row.appendChild(miniBtn);
          row.appendChild(bbl);
        } else {
          row.appendChild(bbl);
          row.appendChild(miniBtn);
        }

        msgsEl.appendChild(row);
      });
      msgsEl.scrollTop = msgsEl.scrollHeight;
    };
    renderMsgs();

    const triggerAI = async () => {
      if (isGenerating) return;
      isGenerating = true;
      stEl.textContent = '正在输入...';
      const replies = await generateAIReply(charObj);

      if (!Array.isArray(msgsMap[charObj.id])) msgsMap[charObj.id] = [];
      for (let i = 0; i < replies.length; i++) {
        if (i > 0) await new Promise(r => win.setTimeout(r, 480));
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
      const qStr = replyQuote ? `${replyQuote.name}: ${replyQuote.text}` : '';
      const sendText = replyQuote ? `[回复「${replyQuote.text}」] ${txt}` : txt;
      msgsMap[charObj.id].push({ role: 'user', text: txt, raw: sendText, quote: qStr, ts: Date.now() });
      replyQuote = null;
      updateQuoteBar();
      charObj.lastMsg = txt; charObj.lastTs = Date.now();
      saveJSON(K_MSGS, msgsMap); saveJSON(K_CHARS, chars);
      renderMsgs();
      await triggerAI();
    };

    room.querySelector('#lg_more_btn').onclick = () => {
      doc.getElementById('sph_ch_act_ov')?.remove();
      const ov = doc.createElement('div'); ov.id = 'sph_ch_act_ov'; ov.className = 'sph-sheet-ov';
      ov.innerHTML = `
        <div class="sph-sheet" style="gap:8px;">
          <button id="tg_act_regen" class="sph-pill-btn blue" style="width:100%;justify-content:center;padding:11px 0;">重新生成上一条 AI 回复</button>
          <button id="tg_act_set" class="sph-pill-btn" style="width:100%;justify-content:center;padding:11px 0;">液态玻璃壁纸 · 感知与 API 设置</button>
          <button id="tg_act_edit" class="sph-pill-btn" style="width:100%;justify-content:center;padding:11px 0;">编辑角色人设与头像</button>
          <button id="tg_act_clr" class="sph-pill-btn" style="width:100%;justify-content:center;padding:11px 0;color:#EF4444;background:#FEF2F2;">清空当前聊天记录</button>
        </div>
      `;
      doc.body.appendChild(ov);
      ov.onclick = e => { if (e.target === ov) ov.remove(); };
      ov.querySelector('#tg_act_regen').onclick = () => {
        ov.remove();
        const arr = msgsMap[charObj.id] || [];
        while (arr.length && arr[arr.length - 1].role === 'ai') arr.pop();
        saveJSON(K_MSGS, msgsMap); renderMsgs(); triggerAI();
      };
      ov.querySelector('#tg_act_set').onclick = () => { ov.remove(); openSettingsPage(); };
      ov.querySelector('#tg_act_edit').onclick = () => { ov.remove(); openCustomCharSheet(charObj); };
      ov.querySelector('#tg_act_clr').onclick = () => {
        if (!win.confirm('确定清空当前聊天记录吗？')) return;
        msgsMap[charObj.id] = charObj.greeting ? [{ role: 'ai', text: charObj.greeting, ts: Date.now() }] : [];
        charObj.lastMsg = charObj.greeting || '';
        saveJSON(K_MSGS, msgsMap); saveJSON(K_CHARS, chars);
        ov.remove(); renderMsgs();
      };
    };

    room.querySelector('#lg_back').onclick = () => { activeChatId = null; room.remove(); renderMain(); };
    room.querySelector('#lg_set_btn').onclick = openSettingsPage;
    room.querySelector('#lg_av_btn').onclick = () => openCustomCharSheet(charObj);
    room.querySelector('#lg_send').onclick = doSend;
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
      rightBtn.title = '打开设置';
      rightBtn.onclick = openSettingsPage;
    } else if (activeTab === 'wb') {
      rightBtn.style.visibility = 'visible';
      rightBtn.innerHTML = SVG.plus;
      rightBtn.onclick = () => openWbSheet();
    } else if (activeTab === 'contact') {
      rightBtn.style.visibility = 'visible';
      rightBtn.innerHTML = SVG.plus;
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
          box.innerHTML = '<div style="text-align:center;color:#8E8E93;font-size:12.5px;padding:64px 20px;">暂无会话，点上方导入角色卡或自定义 AI，点右上角设置配置 API 与感知</div>';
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

    // 4. 底部设置 Tab 直接展示快捷卡片 + 打开完整设置页
    if (activeTab === 'set') {
      body.innerHTML = `
        <div style="padding:14px;display:flex;flex-direction:column;gap:12px;">
          <div class="sph-wb-card" style="flex-direction:row;align-items:center;gap:12px;">
            <div class="sph-av" style="width:52px;height:52px;flex:none;">${cfg.myAvatar ? `<img src="${cfg.myAvatar}">` : (cfg.myName || '我').slice(0, 1)}</div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:15px;font-weight:700;">${cfg.myName || '我'}</div>
              <div style="font-size:12px;color:#8E8E93;margin-top:2px;">模型：${cfg.apiModel || '未配置'} · 时间感知${cfg.timeAware ? '开' : '关'} · 头像感知${cfg.avatarAware ? '开' : '关'}</div>
            </div>
          </div>
          <button id="sph_go_full_set" class="sph-pill-btn blue" style="width:100%;justify-content:center;padding:12px 0;font-size:13.5px;">进入完整设置（API / 感知 / 壁纸 / 头像）</button>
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
