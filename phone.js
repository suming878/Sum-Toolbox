// ==========================================================================
// 【Sum工具箱独立模块：phone.js v1.0 · 韩系极简小手机（角色卡导入 + 自定义人设 + 世界书读取）】
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_phone_v1) return;
  win.__st_sum_phone_v1 = true;

  const K_CHARS = 'st_sum_phone_chars_v1';
  const K_MSGS = 'st_sum_phone_msgs_v1';
  const K_WB = 'st_sum_phone_wb_v1';
  const K_CFG = 'st_sum_phone_cfg_v1';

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
    ctxLimit: 16,
    theme: 'dark' // 'dark' | 'kakao'
  }, loadJSON(K_CFG, {}));

  let activeTab = 'msg'; // 'msg' | 'contact' | 'wb' | 'set'
  let activeChatId = null;
  let isGenerating = false;

  const SVG = {
    app: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><line x1="10" y1="18" x2="14" y2="18"/></svg>`,
    back: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    down: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    plus: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`,
    msg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`,
    user: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.6-3.6 4.8-5 8-5s6.4 1.4 8 5"/></svg>`,
    book: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    set: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    send: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`,
    imp: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    edit: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`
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

  // ========== 世界书匹配引擎（全局常驻 + 关键词触发） ==========
  function getMatchedWorldbookText(recentText) {
    const active = worldbooks.filter(w => w && w.enabled);
    if (!active.length) return '';
    const lower = String(recentText || '').toLowerCase();
    const matched = [];
    active.forEach(w => {
      if (w.always) {
        matched.push(`【${w.title}】${w.content}`);
        return;
      }
      const ks = String(w.keys || '').split(/[,，、\s]+/).map(x => x.trim().toLowerCase()).filter(Boolean);
      if (ks.some(k => lower.includes(k))) {
        matched.push(`【${w.title}】${w.content}`);
      }
    });
    return matched.length ? matched.join('\n') : '';
  }

  // ========== AI 对话生成（调用酒馆当前模型） ==========
  async function generateAIReply(charObj, userText) {
    const ctx = getCtx();
    const history = (msgsMap[charObj.id] || []).slice(-(cfg.ctxLimit || 16));
    const recentStr = history.map(m => m.text).join('\n') + '\n' + userText;
    const wbText = getMatchedWorldbookText(recentStr);

    const histLines = history.map(m => `${m.role === 'user' ? (cfg.myName || '我') : charObj.name}：${m.text}`).join('\n');

    const prompt = [
      `你现在正在手机聊天软件上与「${cfg.myName || '我'}」发消息。`,
      `你的名字：${charObj.name}`,
      charObj.persona ? `你的人设与背景：\n${charObj.persona}` : '',
      cfg.myPersona ? `对方（${cfg.myName || '我'}）的设定：\n${cfg.myPersona}` : '',
      wbText ? `参考世界观与设定（世界书）：\n${wbText}` : '',
      histLines ? `最近的聊天记录：\n${histLines}` : '',
      `请完全符合你的性格，用自然真实的手机聊天口吻回复对方最后一句消息（不要加引号、不要写旁白动作描写，像发微信/KakaoTalk一样自然简短）。`
    ].filter(Boolean).join('\n\n');

    try {
      if (ctx && typeof ctx.generateQuietPrompt === 'function') {
        const raw = await ctx.generateQuietPrompt({ quietPrompt: prompt });
        const clean = String(raw || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        if (clean) return clean;
      }
    } catch (e) {}
    return '刚刚信号有点卡，你再说一遍？';
  }

  function injectCSS() {
    if (doc.getElementById('sum_phone_v1_css')) return;
    const st = doc.createElement('style');
    st.id = 'sum_phone_v1_css';
    st.textContent = `
      #sum_phone_full {
        position: fixed; inset: 0; z-index: 999998; background: #FFFFFF;
        display: flex; flex-direction: column;
        padding-top: env(safe-area-inset-top, 0px);
        font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "PingFang SC", sans-serif;
        box-sizing: border-box; color: #191F28;
      }
      .sph-top {
        height: 52px; padding: 0 14px; display: flex; align-items: center; justify-content: space-between;
        background: #FFFFFF; border-bottom: 1px solid #F2F4F6; flex: none;
      }
      .sph-title { font-size: 18px; font-weight: 800; letter-spacing: -0.3px; color: #191F28; }
      .sph-icon-btn {
        width: 34px; height: 34px; border-radius: 50%; border: none; background: transparent;
        color: #333D4B; display: flex; align-items: center; justify-content: center; cursor: pointer;
      }
      .sph-icon-btn:active { background: #F2F4F6; }
      .sph-pill-btn {
        background: #F2F4F6; color: #333D4B; border: none; border-radius: 99px;
        padding: 6px 12px; font-size: 12px; font-weight: 600; cursor: pointer;
        display: inline-flex; align-items: center; gap: 4px;
      }
      .sph-pill-btn.dark { background: #191F28; color: #FFFFFF; }

      .sph-body { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; background: #FFFFFF; }
      .sph-action-strip {
        display: flex; gap: 8px; padding: 12px 16px 6px; background: #FFFFFF;
      }
      .sph-strip-card {
        flex: 1; background: #F9FAFB; border: 1px solid #F2F4F6; border-radius: 14px;
        padding: 10px 12px; display: flex; align-items: center; justify-content: center; gap: 6px;
        font-size: 12.5px; font-weight: 700; color: #333D4B; cursor: pointer;
      }
      .sph-strip-card:active { background: #F2F4F6; }

      .sph-list { display: flex; flex-direction: column; padding: 6px 8px 20px; }
      .sph-row {
        display: flex; align-items: center; gap: 12px; padding: 11px 10px;
        border-radius: 16px; cursor: pointer; transition: background 0.15s;
      }
      .sph-row:active { background: #F9FAFB; }
      .sph-av {
        width: 48px; height: 48px; border-radius: 18px; background: #F2F4F6;
        overflow: hidden; flex: none; display: flex; align-items: center; justify-content: center;
        font-size: 16px; font-weight: 700; color: #6B7684;
      }
      .sph-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .sph-row-mid { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
      .sph-row-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .sph-name { font-size: 14.5px; font-weight: 700; color: #191F28; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .sph-time { font-size: 11px; color: #B0B8C1; flex: none; }
      .sph-sub { font-size: 12.5px; color: #8B95A1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      /* 底部 4 个韩系极简导航栏 */
      .sph-nav {
        height: calc(56px + env(safe-area-inset-bottom, 0px));
        padding-bottom: env(safe-area-inset-bottom, 0px);
        background: #FFFFFF; border-top: 1px solid #F2F4F6;
        display: grid; grid-template-columns: repeat(4, 1fr); flex: none; box-sizing: border-box;
      }
      .sph-nav-item {
        border: none; background: transparent; color: #B0B8C1;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
        font-size: 10.5px; font-weight: 600; cursor: pointer;
      }
      .sph-nav-item.active { color: #191F28; }

      /* 聊天室页面（韩系清爽灰蓝底） */
      #sum_phone_chat {
        position: fixed; inset: 0; z-index: 999999; background: #F2F4F8;
        display: flex; flex-direction: column;
        padding-top: env(safe-area-inset-top, 0px);
        font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "PingFang SC", sans-serif;
        box-sizing: border-box;
      }
      .sph-chat-msgs {
        flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch;
        padding: 14px 14px 18px; display: flex; flex-direction: column; gap: 12px;
      }
      .sph-msg-line { display: flex; align-items: flex-end; gap: 8px; max-width: 84%; }
      .sph-msg-line.me { align-self: flex-end; flex-direction: row-reverse; }
      .sph-msg-line.ai { align-self: flex-start; }
      .sph-msg-av {
        width: 34px; height: 34px; border-radius: 13px; background: #E5E8EB;
        overflow: hidden; flex: none; align-self: flex-start;
        display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: #6B7684;
      }
      .sph-msg-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .sph-bbl {
        padding: 9px 13px; border-radius: 16px; font-size: 13.5px; line-height: 1.5;
        word-break: break-word; white-space: pre-wrap;
      }
      .sph-msg-line.ai .sph-bbl {
        background: #FFFFFF; color: #191F28; border-top-left-radius: 4px;
        box-shadow: 0 2px 8px rgba(25, 31, 40, 0.04);
      }
      .sph-msg-line.me .sph-bbl.theme-dark {
        background: #191F28; color: #FFFFFF; border-top-right-radius: 4px;
      }
      .sph-msg-line.me .sph-bbl.theme-kakao {
        background: #FEE500; color: #191F28; border-top-right-radius: 4px;
      }
      .sph-msg-t { font-size: 10px; color: #8B95A1; flex: none; margin-bottom: 2px; }

      .sph-chat-bar {
        background: #FFFFFF; border-top: 1px solid #ECEEF2;
        padding: 8px 12px calc(8px + env(safe-area-inset-bottom, 0px));
        display: flex; align-items: center; gap: 8px; flex: none;
      }
      .sph-chat-inp {
        flex: 1; background: #F2F4F6; border: none; border-radius: 20px;
        padding: 9px 14px; font-size: 13.5px; color: #191F28; outline: none; min-width: 0;
      }
      .sph-send-btn {
        width: 34px; height: 34px; border-radius: 50%; border: none;
        background: #191F28; color: #FFFFFF; display: flex; align-items: center; justify-content: center; cursor: pointer; flex: none;
      }

      /* 底部弹窗 */
      .sph-sheet-ov { position: fixed; inset: 0; z-index: 1000000; background: rgba(0,0,0,.35); display: flex; align-items: flex-end; justify-content: center; }
      .sph-sheet {
        width: 100%; max-height: 84%; background: #FFFFFF; border-radius: 22px 22px 0 0;
        padding: 16px 16px calc(20px + env(safe-area-inset-bottom,0px));
        display: flex; flex-direction: column; gap: 11px; box-sizing: border-box; overflow-y: auto;
      }
      .sph-inp {
        width: 100%; box-sizing: border-box; background: #F9FAFB; border: 1px solid #E5E8EB;
        border-radius: 12px; padding: 9px 12px; font-size: 13px; color: #191F28; outline: none;
      }
      .sph-wb-card {
        background: #F9FAFB; border: 1px solid #F2F4F6; border-radius: 16px;
        padding: 12px 13px; display: flex; flex-direction: column; gap: 6px;
      }
      .sph-set-card {
        background: #F9FAFB; border: 1px solid #F2F4F6; border-radius: 16px;
        padding: 13px 14px; display: flex; flex-direction: column; gap: 9px;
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
      box.innerHTML = '<div style="text-align:center;color:#8B95A1;font-size:12.5px;padding:28px 0;">未检测到酒馆角色卡</div>';
      return;
    }

    stChars.slice(0, 60).forEach(ch => {
      if (!ch || !ch.name) return;
      const avUrl = ch.avatar ? `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}` : '';
      const row = doc.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:#F9FAFB;border-radius:14px;gap:10px;';
      row.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <div class="sph-av" style="width:40px;height:40px;border-radius:14px;">${avUrl ? `<img src="${avUrl}">` : ch.name.slice(0, 1)}</div>
          <div style="min-width:0;">
            <div style="font-size:13.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ch.name}</div>
            <div style="font-size:11px;color:#8B95A1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(ch.description || ch.personality || '酒馆角色卡').slice(0, 26)}</div>
          </div>
        </div>
        <button class="sph-pill-btn dark" style="flex:none;">导入</button>
      `;
      row.querySelector('button').onclick = () => {
        const id = `st_${ch.avatar || ch.name}_${Date.now()}`;
        const persona = [ch.description, ch.personality, ch.scenario].filter(Boolean).join('\n').slice(0, 1200);
        const greeting = String(ch.first_mes || '').replace(/\{\{user\}\}/gi, cfg.myName || '我').replace(/\{\{char\}\}/gi, ch.name).trim();
        const newChar = {
          id, name: ch.name, avatar: avUrl, persona, greeting,
          lastMsg: greeting || '已添加联系人，发条消息聊聊吧', lastTs: Date.now()
        };
        chars.unshift(newChar);
        if (greeting) msgsMap[id] = [{ role: 'ai', text: greeting, ts: Date.now() }];
        saveJSON(K_CHARS, chars);
        saveJSON(K_MSGS, msgsMap);
        ov.remove();
        renderMain();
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
          <div id="sph_ed_av" class="sph-av" style="width:54px;height:54px;border-radius:20px;cursor:pointer;">${imgData ? `<img src="${imgData}">` : '+'}</div>
          <div style="flex:1;">
            <input id="sph_ed_name" class="sph-inp" placeholder="角色昵称" value="${editChar ? editChar.name : ''}">
          </div>
          <input id="sph_ed_file" type="file" accept="image/*" style="display:none;">
        </div>
        <textarea id="sph_ed_per" class="sph-inp" rows="4" placeholder="输入 AI 人设、性格、说话风格、与你的关系..." style="resize:none;">${editChar ? (editChar.persona || '') : ''}</textarea>
        <input id="sph_ed_greet" class="sph-inp" placeholder="可选：TA 给你发的第一句开场白" value="${editChar ? (editChar.greeting || '') : ''}">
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
      compressImg(f, u => { imgData = u; avEl.innerHTML = `<img src="${u}">`; });
    };

    const delBtn = ov.querySelector('#sph_ed_del');
    if (delBtn && editChar) {
      delBtn.onclick = () => {
        if (!win.confirm(`确定删除「${editChar.name}」及聊天记录吗？`)) return;
        chars = chars.filter(x => x.id !== editChar.id);
        delete msgsMap[editChar.id];
        saveJSON(K_CHARS, chars); saveJSON(K_MSGS, msgsMap);
        ov.remove(); renderMain();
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
        <input id="sph_wb_t" class="sph-inp" placeholder="词条标题（如：首尔咖啡馆 / 角色秘密）" value="${editWb ? editWb.title : ''}">
        <input id="sph_wb_k" class="sph-inp" placeholder="触发关键词（多个用逗号隔开，常驻词条可留空）" value="${editWb ? (editWb.keys || '') : ''}">
        <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:#333D4B;padding:2px 2px;">
          <input id="sph_wb_al" type="checkbox" ${editWb?.always ? 'checked' : ''}>
          <span>设为全局常驻（每次聊天都会自动读取，无需关键词）</span>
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
    if (delBtn && editWb) {
      delBtn.onclick = () => {
        worldbooks = worldbooks.filter(x => x.id !== editWb.id);
        saveJSON(K_WB, worldbooks); ov.remove(); renderMain();
      };
    }

    ov.querySelector('#sph_wb_save').onclick = () => {
      const title = (ov.querySelector('#sph_wb_t').value || '').trim() || '未命名设定';
      const keys = (ov.querySelector('#sph_wb_k').value || '').trim();
      const always = ov.querySelector('#sph_wb_al').checked;
      const content = (ov.querySelector('#sph_wb_cnt').value || '').trim();
      if (!content) return win.alert('请填写设定内容');
      if (editWb) {
        editWb.title = title; editWb.keys = keys; editWb.always = always; editWb.content = content;
      } else {
        worldbooks.unshift({ id: `wb_${Date.now()}`, title, keys, always, content, enabled: true });
      }
      saveJSON(K_WB, worldbooks); ov.remove(); renderMain();
    };
  }

  // ========== 1 对 1 聊天窗口 ==========
  function openChatRoom(charId) {
    const charObj = chars.find(x => x.id === charId);
    if (!charObj) return;
    activeChatId = charId;
    doc.getElementById('sum_phone_chat')?.remove();

    const room = doc.createElement('div');
    room.id = 'sum_phone_chat';
    room.innerHTML = `
      <div class="sph-top">
        <button id="sph_ch_back" class="sph-icon-btn">${SVG.back}</button>
        <div style="text-align:center;min-width:0;flex:1;">
          <div style="font-size:15px;font-weight:800;color:#191F28;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${charObj.name}</div>
          <div id="sph_ch_st" style="font-size:10.5px;color:#8B95A1;">在线</div>
        </div>
        <button id="sph_ch_edit" class="sph-icon-btn" title="编辑人设">${SVG.edit}</button>
      </div>
      <div id="sph_ch_msgs" class="sph-chat-msgs"></div>
      <div class="sph-chat-bar">
        <input id="sph_ch_inp" class="sph-chat-inp" placeholder="输入消息..." autocomplete="off">
        <button id="sph_ch_send" class="sph-send-btn" type="button">${SVG.send}</button>
      </div>
    `;
    doc.body.appendChild(room);

    const msgsEl = room.querySelector('#sph_ch_msgs');
    const stEl = room.querySelector('#sph_ch_st');
    const inpEl = room.querySelector('#sph_ch_inp');

    const renderMsgs = () => {
      const list = msgsMap[charObj.id] || [];
      msgsEl.innerHTML = '';
      list.forEach(m => {
        const line = doc.createElement('div');
        line.className = `sph-msg-line ${m.role === 'user' ? 'me' : 'ai'}`;
        if (m.role === 'ai') {
          const av = doc.createElement('div');
          av.className = 'sph-msg-av';
          av.innerHTML = charObj.avatar ? `<img src="${charObj.avatar}">` : charObj.name.slice(0, 1);
          line.appendChild(av);
        }
        const bbl = doc.createElement('div');
        bbl.className = `sph-bbl ${m.role === 'user' ? (cfg.theme === 'kakao' ? 'theme-kakao' : 'theme-dark') : ''}`;
        bbl.textContent = m.text;
        line.appendChild(bbl);

        const tm = doc.createElement('span');
        tm.className = 'sph-msg-t';
        tm.textContent = fmtTime(m.ts);
        line.appendChild(tm);
        msgsEl.appendChild(line);
      });
      msgsEl.scrollTop = msgsEl.scrollHeight;
    };
    renderMsgs();

    const doSend = async () => {
      const txt = (inpEl.value || '').trim();
      if (!txt || isGenerating) return;
      inpEl.value = '';
      if (!Array.isArray(msgsMap[charObj.id])) msgsMap[charObj.id] = [];
      msgsMap[charObj.id].push({ role: 'user', text: txt, ts: Date.now() });
      charObj.lastMsg = txt; charObj.lastTs = Date.now();
      saveJSON(K_MSGS, msgsMap); saveJSON(K_CHARS, chars);
      renderMsgs();

      isGenerating = true;
      stEl.textContent = '对方正在输入...';
      const reply = await generateAIReply(charObj, txt);
      isGenerating = false;
      stEl.textContent = '在线';

      msgsMap[charObj.id].push({ role: 'ai', text: reply, ts: Date.now() });
      charObj.lastMsg = reply; charObj.lastTs = Date.now();
      saveJSON(K_MSGS, msgsMap); saveJSON(K_CHARS, chars);
      renderMsgs();
    };

    room.querySelector('#sph_ch_back').onclick = () => { activeChatId = null; room.remove(); renderMain(); };
    room.querySelector('#sph_ch_edit').onclick = () => openCustomCharSheet(charObj);
    room.querySelector('#sph_ch_send').onclick = doSend;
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
    rightBtn.style.visibility = (activeTab === 'set') ? 'hidden' : 'visible';
    rightBtn.onclick = () => {
      if (activeTab === 'wb') openWbSheet();
      else openCustomCharSheet();
    };

    const body = root.querySelector('#sph_body');
    body.innerHTML = '';

    // 1. 消息页
    if (activeTab === 'msg') {
      body.innerHTML = `
        <div class="sph-action-strip">
          <div id="sph_act_imp" class="sph-strip-card">${SVG.imp}<span>导入角色卡</span></div>
          <div id="sph_act_new" class="sph-strip-card">${SVG.plus}<span>自定义 AI</span></div>
        </div>
        <div id="sph_msg_list" class="sph-list"></div>
      `;
      body.querySelector('#sph_act_imp').onclick = openImportCharSheet;
      body.querySelector('#sph_act_new').onclick = () => openCustomCharSheet();

      const box = body.querySelector('#sph_msg_list');
      const sorted = [...chars].sort((a, b) => (b.lastTs || 0) - (a.lastTs || 0));
      if (!sorted.length) {
        box.innerHTML = '<div style="text-align:center;color:#8B95A1;font-size:12.5px;padding:64px 20px;">还没有聊天记录，点上方导入酒馆角色卡或自定义一个 AI 吧</div>';
        return;
      }
      sorted.forEach(c => {
        const row = doc.createElement('div');
        row.className = 'sph-row';
        row.innerHTML = `
          <div class="sph-av">${c.avatar ? `<img src="${c.avatar}">` : c.name.slice(0, 1)}</div>
          <div class="sph-row-mid">
            <div class="sph-row-top"><span class="sph-name"></span><span class="sph-time">${fmtTime(c.lastTs)}</span></div>
            <div class="sph-sub"></div>
          </div>
        `;
        row.querySelector('.sph-name').textContent = c.name;
        row.querySelector('.sph-sub').textContent = c.lastMsg || '点击开始聊天';
        row.onclick = () => openChatRoom(c.id);
        box.appendChild(row);
      });
      return;
    }

    // 2. 联系人页
    if (activeTab === 'contact') {
      body.innerHTML = `<div style="padding:12px 16px 4px;font-size:12px;font-weight:700;color:#8B95A1;">全部联系人 (${chars.length})</div><div id="sph_ct_list" class="sph-list"></div>`;
      const box = body.querySelector('#sph_ct_list');
      if (!chars.length) {
        box.innerHTML = '<div style="text-align:center;color:#8B95A1;font-size:12.5px;padding:64px 20px;">暂无联系人，点右上角 + 新建</div>';
        return;
      }
      chars.forEach(c => {
        const row = doc.createElement('div');
        row.className = 'sph-row';
        row.innerHTML = `
          <div class="sph-av" style="width:44px;height:44px;border-radius:16px;">${c.avatar ? `<img src="${c.avatar}">` : c.name.slice(0, 1)}</div>
          <div class="sph-row-mid">
            <div class="sph-name"></div>
            <div class="sph-sub"></div>
          </div>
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
        <div class="sph-action-strip">
          <div id="sph_wb_add" class="sph-strip-card">${SVG.plus}<span>新建词条</span></div>
          <div id="sph_wb_imp" class="sph-strip-card">${SVG.imp}<span>导入 JSON 世界书</span></div>
          <input id="sph_wb_file" type="file" accept=".json,application/json" style="display:none;">
        </div>
        <div id="sph_wb_list" style="padding:8px 14px 24px;display:flex;flex-direction:column;gap:10px;"></div>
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
                always: !!en.constant,
                content,
                enabled: !en.disable
              });
              cnt++;
            });
            saveJSON(K_WB, worldbooks);
            if (win.toastr) win.toastr.success(`成功导入 ${cnt} 条世界书设定`, '小手机');
            renderMain();
          } catch (err) { win.alert('JSON 格式解析失败'); }
        };
        r.readAsText(f);
      };

      const box = body.querySelector('#sph_wb_list');
      if (!worldbooks.length) {
        box.innerHTML = '<div style="text-align:center;color:#8B95A1;font-size:12.5px;padding:56px 20px;">暂无世界书词条，可手动新建或直接导入酒馆 .json 世界书</div>';
        return;
      }
      worldbooks.forEach(w => {
        const card = doc.createElement('div');
        card.className = 'sph-wb-card';
        card.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="display:flex;align-items:center;gap:6px;min-width:0;">
              <span style="font-size:13.5px;font-weight:700;color:#191F28;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
              <span style="font-size:10px;padding:2px 6px;border-radius:6px;background:${w.always ? '#191F28' : '#E5E8EB'};color:${w.always ? '#FFF' : '#4E5968'};flex:none;">${w.always ? '常驻' : '关键词'}</span>
            </div>
            <label style="font-size:11.5px;color:#4E5968;display:flex;align-items:center;gap:4px;flex:none;">
              <input type="checkbox" class="sph-wb-tog" ${w.enabled ? 'checked' : ''}><span>启用</span>
            </label>
          </div>
          ${!w.always && w.keys ? `<div style="font-size:11px;color:#8B95A1;">触发词：${w.keys}</div>` : ''}
          <div style="font-size:12px;color:#4E5968;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;"></div>
        `;
        card.children[0].children[0].children[0].textContent = w.title;
        card.lastElementChild.textContent = w.content;
        card.querySelector('.sph-wb-tog').onclick = e => {
          e.stopPropagation();
          w.enabled = e.target.checked;
          saveJSON(K_WB, worldbooks);
        };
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
            <div style="font-size:13px;font-weight:800;color:#191F28;">我的资料（AI 会读取）</div>
            <input id="sph_set_name" class="sph-inp" placeholder="我的昵称" value="${cfg.myName || ''}">
            <textarea id="sph_set_per" class="sph-inp" rows="3" placeholder="我的人设（如：性格、职业、与角色的称呼...）" style="resize:none;">${cfg.myPersona || ''}</textarea>
          </div>
          <div class="sph-set-card">
            <div style="font-size:13px;font-weight:800;color:#191F28;">聊天偏好</div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:12.5px;color:#4E5968;">聊天气泡配色</span>
              <div style="display:flex;gap:6px;">
                <button id="sph_th_dark" class="sph-pill-btn ${cfg.theme === 'dark' ? 'dark' : ''}">极简黑</button>
                <button id="sph_th_kakao" class="sph-pill-btn ${cfg.theme === 'kakao' ? 'dark' : ''}">奶油黄</button>
              </div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:12.5px;color:#4E5968;">携带上下文消息条数</span>
              <input id="sph_set_ctx" type="number" min="4" max="40" value="${cfg.ctxLimit || 16}" style="width:64px;text-align:center;background:#FFF;border:1px solid #E5E8EB;border-radius:8px;padding:5px;font-size:12.5px;">
            </div>
          </div>
          <button id="sph_set_save" class="sph-pill-btn dark" style="width:100%;justify-content:center;padding:11px 0;font-size:13px;">保存设置</button>
        </div>
      `;
      body.querySelector('#sph_th_dark').onclick = () => { cfg.theme = 'dark'; saveJSON(K_CFG, cfg); renderMain(); };
      body.querySelector('#sph_th_kakao').onclick = () => { cfg.theme = 'kakao'; saveJSON(K_CFG, cfg); renderMain(); };
      body.querySelector('#sph_set_save').onclick = () => {
        cfg.myName = (body.querySelector('#sph_set_name').value || '').trim() || '我';
        cfg.myPersona = (body.querySelector('#sph_set_per').value || '').trim();
        cfg.ctxLimit = Math.max(4, Math.min(40, Number(body.querySelector('#sph_set_ctx').value) || 16));
        saveJSON(K_CFG, cfg);
        if (win.toastr) win.toastr.success('小手机设置已保存', '小手机');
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
        <button id="sph_exit" class="sph-icon-btn">${SVG.down}</button>
        <span id="sph_top_title" class="sph-title">消息</span>
        <button id="sph_top_right" class="sph-icon-btn">${SVG.plus}</button>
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
