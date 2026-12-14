// 酒馆助手 - Sum工具箱 v12.0（安全深度瘦身保记忆 / 完整备份 / 防误刷新弹窗拦截 / 完整保留v11.9全部功能）
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_toolbox_v120) return;
  win.__st_sum_toolbox_v120 = true;

  const K = {
    DRAFT: 'st_toolbox_draft_v1',
    ANTICRASH: 'st_toolbox_anticrash_v1',
    KEEP_DOM: 'st_toolbox_keep_dom_v1',
    AUTOVAULT: 'st_toolbox_autovault_v1',
    NO_SCROLL: 'st_toolbox_no_autoscroll_v1',
    PREVENT_RELOAD: 'st_toolbox_prevent_reload_v1',
    MASK_WORDS: 'st_toolbox_mask_words_v1',
    MASK_SEL: 'st_toolbox_mask_select_v1',
    MASK_STYLE: 'st_toolbox_mask_style_v1',
    API_SITES: 'st_toolbox_api_sites_v2',
    ACTIVE_API: 'st_toolbox_active_api_v2',
    BILLING: 'st_toolbox_billing_v1',
    BAL_CACHE: 'st_toolbox_balance_cache_v1',
    FLOAT_SHOW: 'st_toolbox_float_show_v1',
    FLOAT_POS: 'st_toolbox_float_pos_v1',
    FLOAT_STYLE: 'st_toolbox_float_style_v1',
    FLOAT_IMG: 'st_toolbox_float_img_v1',
    RECENT_CHARS: 'st_toolbox_recent_chars_v1',
    CSS_THEMES: 'st_toolbox_css_themes_v1',
    ACTIVE_THEME: 'st_toolbox_active_theme_v1',
    NATIVE_CSS_BAK: 'st_toolbox_native_css_bak_v1',
    ONLINE_TIME: 'st_toolbox_online_v1',
    ONLINE_HIST: 'st_toolbox_online_hist_v1',
    ONLINE_REMIND: 'st_toolbox_online_remind_v1',
    TEXT_ONLY: 'st_toolbox_text_only_v1',
    BOND_MAP: 'st_toolbox_bond_v1',
    SYM_BAR: 'st_toolbox_sym_bar_v1',
    SYM_LIST: 'st_toolbox_sym_list_v1'
  };

  const DEFAULT_SYMS = '“|”, （|）, *|*, [OOC: |], ……, ——';

  function lsGet(k) { try { return win.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { win.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function toast(msg, type = 'success') {
    if (win.toastr && win.toastr[type]) win.toastr[type](msg, 'Sum工具箱');
    else win.alert(msg);
  }
  function getCtx() { return (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null; }
  function todayStr() { return new Date().toISOString().slice(0, 10); }
  function dateStrOffset(daysAgo) {
    const d = new Date(Date.now() - daysAgo * 86400000);
    return d.toISOString().slice(0, 10);
  }
  function setNativeVal(el, val) {
    if (!el) return;
    el.value = val;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function triggerDL(chunks, name, mime) {
    const url = win.URL.createObjectURL(new Blob(chunks, { type: mime }));
    const a = doc.createElement('a'); a.href = url; a.download = name;
    doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
    win.setTimeout(() => win.URL.revokeObjectURL(url), 5000);
  }

  let keepAlive = true;
  let antiCrash = lsGet(K.ANTICRASH) === '1';
  let keepDomCount = Math.max(0, parseInt(lsGet(K.KEEP_DOM) || '25', 10) || 0);
  let autoVault = lsGet(K.AUTOVAULT) !== '0';
  let noAutoScroll = lsGet(K.NO_SCROLL) === '1';
  let preventReload = lsGet(K.PREVENT_RELOAD) !== '0';
  let selectMask = lsGet(K.MASK_SEL) === '1';
  let floatBallOn = lsGet(K.FLOAT_SHOW) !== '0';
  let floatBallStyle = lsGet(K.FLOAT_STYLE) || 'ear';
  let symBarOn = lsGet(K.SYM_BAR) !== '0';
  let onlineRemindOn = lsGet(K.ONLINE_REMIND) !== '0';
  let textOnlyOn = lsGet(K.TEXT_ONLY) === '1';
  let maskStyle = lsGet(K.MASK_STYLE) || 'blur';
  let lastTab = 'quick';
  let lastRegexTab = 'global';
  let lastAutoSelectedWbKey = '';
  let lastBallAvatar = '';
  let wakeLock = null, hbTimer = null, pruneTimer = null, savedRange = null;
  let userLockScrollTop = null, isScrollingUp = false;

  // ========== 0. 活跃在线时长 + 7日统计 + 今日角色陪伴 + 轻提醒 ==========
  let lastActiveTs = Date.now();
  let sessionActiveSec = 0;
  let reminded2h = false;
  let remindedNightDate = '';

  const markActive = () => { lastActiveTs = Date.now(); };
  ['touchstart', 'mousedown', 'keydown', 'wheel'].forEach(ev => {
    doc.addEventListener(ev, markActive, { passive: true });
  });

  function loadOnlineHist() {
    try { return JSON.parse(lsGet(K.ONLINE_HIST) || '{}'); } catch (e) { return {}; }
  }
  function saveOnlineHist(hist) {
    const keys = Object.keys(hist).sort();
    if (keys.length > 35) keys.slice(0, keys.length - 35).forEach(k => delete hist[k]);
    lsSet(K.ONLINE_HIST, JSON.stringify(hist));
  }
  function getTodaySec() {
    const t = todayStr(), hist = loadOnlineHist();
    if (hist[t] && typeof hist[t].sec === 'number') return hist[t].sec;
    try {
      const old = JSON.parse(lsGet(K.ONLINE_TIME) || '{}');
      return old.date === t ? (Number(old.sec) || 0) : 0;
    } catch (e) { return 0; }
  }
  function fmtDuration(sec) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }
  function fmtShortMin(sec) {
    const m = Math.round(sec / 60);
    return m >= 60 ? `${(m / 60).toFixed(1)}h` : `${m}m`;
  }

  let todayOnlineSec = getTodaySec();
  win.setInterval(() => {
    if (doc.visibilityState !== 'visible') return;
    const stopBtn = doc.getElementById('mes_stop');
    const isGenerating = stopBtn && win.getComputedStyle(stopBtn).display !== 'none';
    const isRecentlyActive = (Date.now() - lastActiveTs) < 120000;
    if (!isRecentlyActive && !isGenerating) return;

    const t = todayStr(), hist = loadOnlineHist();
    if (!hist[t]) hist[t] = { sec: todayOnlineSec, chars: {} };
    hist[t].sec = Math.max(hist[t].sec || 0, todayOnlineSec) + 5;
    todayOnlineSec = hist[t].sec;
    sessionActiveSec += 5;

    const c = getCtx();
    const ch = (c && c.characterId !== undefined && Array.isArray(c.characters)) ? c.characters[c.characterId] : null;
    if (ch && ch.avatar) {
      if (!hist[t].chars) hist[t].chars = {};
      if (!hist[t].chars[ch.avatar]) hist[t].chars[ch.avatar] = { name: ch.name || '角色', sec: 0 };
      hist[t].chars[ch.avatar].name = ch.name || hist[t].chars[ch.avatar].name;
      hist[t].chars[ch.avatar].sec += 5;
    }
    saveOnlineHist(hist);
    lsSet(K.ONLINE_TIME, JSON.stringify({ date: t, sec: todayOnlineSec }));

    const el = doc.getElementById('sum_online_badge');
    if (el) el.textContent = `今日 ${fmtDuration(todayOnlineSec)} ▾`;

    if (onlineRemindOn) {
      if (!reminded2h && sessionActiveSec >= 7200) {
        reminded2h = true;
        toast('已连续游玩 2 小时，记得歇歇眼睛哦', 'info');
      }
      const hr = new Date().getHours();
      if (hr >= 1 && hr < 5 && remindedNightDate !== t) {
        remindedNightDate = t;
        toast('夜深了，早点休息哦', 'info');
      }
    }
  }, 5000);

  function getOnlineSummary() {
    const hist = loadOnlineHist();
    const days7 = [];
    for (let i = 6; i >= 0; i--) {
      const ds = dateStrOffset(i);
      days7.push({ date: ds, label: i === 0 ? '今日' : ds.slice(5).replace('-', '/'), sec: hist[ds]?.sec || 0, isToday: i === 0 });
    }
    let totalSec = 0;
    Object.values(hist).forEach(v => { totalSec += (v?.sec || 0); });
    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const ds = dateStrOffset(i);
      if ((hist[ds]?.sec || 0) > 0) streak++;
      else if (i > 0) break;
    }
    const tChars = hist[todayStr()]?.chars || {};
    const todayRank = Object.keys(tChars).map(av => ({
      avatar: av, name: tChars[av].name || av, sec: tChars[av].sec || 0
    })).filter(x => x.sec > 0).sort((a, b) => b.sec - a.sec);
    return { days7, totalSec, streak, todayRank };
  }

  // ========== 0.5 纯文字极速模式（强覆盖修复版） ==========
  function applyTextOnlyCSS(on) {
    const id = 'st_sum_text_only_css';
    const ex = doc.getElementById(id);
    if (doc.documentElement) doc.documentElement.classList.toggle('sum-text-only', !!on);
    if (doc.body) doc.body.classList.toggle('sum-text-only', !!on);
    if (on) {
      if (ex) ex.remove();
      const st = doc.createElement('style'); st.id = id;
      st.textContent = `
        html.sum-text-only,
        html.sum-text-only body,
        html.sum-text-only #bg1,
        html.sum-text-only #bg_custom,
        html.sum-text-only #bg_menu_content,
        html.sum-text-only #sheld,
        html.sum-text-only #chat {
          background-image: none !important;
          background: #F8F9FA !important;
        }
        html.sum-text-only body::before,
        html.sum-text-only body::after,
        html.sum-text-only #bg1::before,
        html.sum-text-only #bg1::after,
        html.sum-text-only #sheld::before,
        html.sum-text-only #sheld::after {
          display: none !important;
          background-image: none !important;
          content: none !important;
        }
        html.sum-text-only #chat .mes .mesAvatarWrapper,
        html.sum-text-only #chat .mes .avatar,
        html.sum-text-only #chat .mes .mes_text img,
        html.sum-text-only #chat .mes .mes_text video,
        html.sum-text-only #chat .mes .mes_text picture,
        html.sum-text-only #chat .mes .mes_img_container {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
          max-width: 0 !important;
          max-height: 0 !important;
          opacity: 0 !important;
          overflow: hidden !important;
          pointer-events: none !important;
        }
        html.sum-text-only #chat .mes .mes_block {
          margin-left: 0 !important;
          padding-left: 4px !important;
          width: 100% !important;
          max-width: 100% !important;
        }
      `;
      (doc.body || doc.documentElement).appendChild(st);
    } else if (ex) ex.remove();
  }
  applyTextOnlyCSS(textOnlyOn);

  // ========== 0.6 防误刷新拦截（下拉禁用 + 刷新确认弹窗） ==========
  function applyPreventReload(on) {
    if (doc.documentElement) doc.documentElement.style.overscrollBehaviorY = on ? 'none' : '';
    if (doc.body) doc.body.style.overscrollBehaviorY = on ? 'none' : '';
  }
  applyPreventReload(preventReload);
  win.addEventListener('beforeunload', (e) => {
    if (!preventReload) return;
    e.preventDefault();
    e.returnValue = '';
  });

  // ========== 1. 自定义输入框快捷符号条 ==========
  function parseSymItems() {
    const raw = (lsGet(K.SYM_LIST) ?? DEFAULT_SYMS).trim();
    if (!raw) return [];
    return raw.split(/[,，\n]/).map(s => s.trim()).filter(Boolean).map(token => {
      const idx = token.indexOf('|');
      if (idx !== -1) {
        const l = token.slice(0, idx), r = token.slice(idx + 1);
        return { label: (l + r).trim() || token, l, r };
      }
      return { label: token, l: token, r: '' };
    });
  }

  function insertSymbolToInput(leftStr, rightStr = '') {
    const ta = doc.getElementById('send_textarea');
    if (!ta) return;
    ta.focus();
    const start = ta.selectionStart ?? ta.value.length;
    const end = ta.selectionEnd ?? ta.value.length;
    const selected = ta.value.slice(start, end);
    const nextVal = ta.value.slice(0, start) + leftStr + selected + rightStr + ta.value.slice(end);
    setNativeVal(ta, nextVal);
    const cursorPos = selected ? (start + leftStr.length + selected.length + rightStr.length) : (start + leftStr.length);
    try { ta.setSelectionRange(cursorPos, cursorPos); } catch (e) {}
  }

  function createOrUpdateSymBar(rebuild = false) {
    ensureStyles();
    let bar = doc.getElementById('st_sum_sym_bar');
    if (!symBarOn) { if (bar) bar.remove(); return; }
    if (bar && !rebuild) return;
    if (bar && rebuild) bar.remove();
    const form = doc.getElementById('send_form') || doc.getElementById('nonQRFormItems') || doc.getElementById('send_textarea')?.parentElement;
    if (!form) return;

    const items = parseSymItems();
    if (!items.length) return;
    bar = doc.createElement('div');
    bar.id = 'st_sum_sym_bar';
    items.forEach(it => {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'sum-sym-btn';
      btn.textContent = it.label;
      btn.addEventListener('mousedown', e => e.preventDefault());
      btn.addEventListener('click', e => { e.preventDefault(); insertSymbolToInput(it.l, it.r); });
      bar.appendChild(btn);
    });
    form.parentNode.insertBefore(bar, form);
  }

  // ========== 2. IndexedDB（完整保留记忆与元数据） ==========
  const DB_NAME = 'ST_Toolbox_Vault_DB', V_STORE = 'snapshots', KV_STORE = 'kv_config';
  function openDB() {
    return new Promise((res, rej) => {
      if (!win.indexedDB) return rej(new Error('无 IndexedDB'));
      const req = win.indexedDB.open(DB_NAME, 2);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(V_STORE)) db.createObjectStore(V_STORE, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(KV_STORE)) db.createObjectStore(KV_STORE, { keyPath: 'key' });
      };
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
  }
  async function kvGet(key, fb = []) {
    try {
      const db = await openDB();
      const v = await new Promise(r => {
        const req = db.transaction(KV_STORE, 'readonly').objectStore(KV_STORE).get(key);
        req.onsuccess = () => r(req.result ? req.result.value : null);
        req.onerror = () => r(null);
      });
      if (v !== null && v !== undefined) return v;
    } catch (e) {}
    try { const raw = lsGet(key); return raw ? JSON.parse(raw) : fb; } catch (e) { return fb; }
  }
  async function kvSet(key, val) {
    try {
      const db = await openDB();
      await new Promise((res, rej) => {
        const tx = db.transaction(KV_STORE, 'readwrite');
        tx.objectStore(KV_STORE).put({ key, value: val });
        tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
      });
      lsSet(key, JSON.stringify(val)); return true;
    } catch (e) { if (lsSet(key, JSON.stringify(val))) return true; throw e; }
  }
  async function saveSnap(silent = false) {
    try {
      const c = getCtx();
      if (!c || !Array.isArray(c.chat) || !c.chat.length) { if (!silent) toast('没有可备份的记录', 'warning'); return false; }
      const now = new Date();
      const timeStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const fullChat = JSON.parse(JSON.stringify(c.chat));
      const fullMeta = JSON.parse(JSON.stringify(c.chatMetadata || {}));
      const db = await openDB();
      await new Promise((res, rej) => {
        const tx = db.transaction(V_STORE, 'readwrite');
        tx.objectStore(V_STORE).put({
          id: Date.now(),
          charName: c.name2 || 'Character',
          userName: c.name1 || 'User',
          timeStr,
          count: fullChat.length,
          chat_metadata: fullMeta,
          chat: fullChat
        });
        tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
      });
      const all = await listSnaps();
      if (all.length > 5) {
        const tx = db.transaction(V_STORE, 'readwrite');
        all.slice(5).forEach(x => tx.objectStore(V_STORE).delete(x.id));
      }
      if (!silent) toast(`已存入完整快照：${c.name2 || '角色'} (${fullChat.length}楼)`);
      return true;
    } catch (e) { if (!silent) toast('快照保存失败', 'error'); return false; }
  }
  async function listSnaps() {
    try {
      const db = await openDB();
      return await new Promise((res, rej) => {
        const req = db.transaction(V_STORE, 'readonly').objectStore(V_STORE).getAll();
        req.onsuccess = () => res((req.result || []).sort((a, b) => b.id - a.id));
        req.onerror = () => rej(req.error);
      });
    } catch (e) { return []; }
  }
  async function delSnap(id) {
    const db = await openDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(V_STORE, 'readwrite'); tx.objectStore(V_STORE).delete(id);
      tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
    });
  }

  // ========== 3. 禁止自动拉底 ==========
  (function initNoScroll() {
    const t = win.setInterval(() => {
      const el = doc.getElementById('chat'); if (!el) return; win.clearInterval(t);
      const mark = () => {
        const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
        if (dist > 35) { isScrollingUp = true; userLockScrollTop = el.scrollTop; }
        else { isScrollingUp = false; userLockScrollTop = null; }
      };
      el.addEventListener('wheel', mark, { passive: true });
      el.addEventListener('touchmove', mark, { passive: true });
      el.addEventListener('scroll', () => {
        if (!noAutoScroll) return;
        const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
        if (dist <= 20) { isScrollingUp = false; userLockScrollTop = null; }
        else if (isScrollingUp) userLockScrollTop = el.scrollTop;
      }, { passive: true });
      new win.MutationObserver(() => {
        if (!noAutoScroll || userLockScrollTop === null || !isScrollingUp) return;
        const stop = doc.getElementById('mes_stop');
        if (stop && win.getComputedStyle(stop).display !== 'none') el.scrollTop = userLockScrollTop;
      }).observe(el, { childList: true, subtree: true, characterData: true });
    }, 1000);
  })();

  // ========== 4. 羁绊 & 排行 + 原生世界书置顶直开 + 彻底删卡 ==========
  function calcBondLv(words) {
    const levels = [
      { min: 0, lv: 'Lv.1 初遇' }, { min: 5000, lv: 'Lv.2 熟稔' },
      { min: 20000, lv: 'Lv.3 偏爱' }, { min: 60000, lv: 'Lv.4 羁绊' }, { min: 150000, lv: 'Lv.5 灵魂共振' }
    ];
    let cur = levels[0].lv;
    levels.forEach(x => { if (words >= x.min) cur = x.lv; });
    return cur;
  }
  function loadBondMap() { try { return JSON.parse(lsGet(K.BOND_MAP) || '{}'); } catch (e) { return {}; } }

  function getBondInfo() {
    const c = getCtx();
    if (!c || c.characterId === undefined || c.characterId === null || !Array.isArray(c.characters)) return null;
    const ch = c.characters[c.characterId];
    if (!ch) return null;
    const map = loadBondMap();
    const rawEntry = map[ch.avatar];
    let firstTs = typeof rawEntry === 'number' ? rawEntry : (rawEntry && rawEntry.firstTs ? rawEntry.firstTs : 0);
    if (!firstTs) {
      const d0 = c.chat && c.chat[0] && (c.chat[0].send_date || c.chat[0].create_date);
      const parsed = d0 ? Date.parse(String(d0).replace(/@/, ' ')) : NaN;
      firstTs = (!isNaN(parsed) && parsed > 1000000000000) ? parsed : (ch.date_added || ch.date_last_chat || Date.now());
    }
    const floors = Array.isArray(c.chat) ? c.chat.length : 0;
    let words = 0;
    if (Array.isArray(c.chat)) {
      c.chat.forEach(m => {
        if (m && m.mes) words += m.mes.replace(/<think>[\s\S]*?<\/think>|<style[\s\S]*?<\/style>|<[^>]+>/gi, '').replace(/\s+/g, '').length;
      });
    }
    map[ch.avatar] = { firstTs, name: ch.name, avatar: ch.avatar, floors, words };
    lsSet(K.BOND_MAP, JSON.stringify(map));
    const days = Math.max(1, Math.floor((Date.now() - firstTs) / 86400000) + 1);
    const dObj = new Date(firstTs);
    const firstDate = `${dObj.getFullYear()}.${String(dObj.getMonth() + 1).padStart(2, '0')}.${String(dObj.getDate()).padStart(2, '0')}`;
    return { ch, name: ch.name, avatar: ch.avatar, firstDate, days, floors, words, lv: calcBondLv(words) };
  }

  function getBondRanking() {
    const map = loadBondMap(), c = getCtx(), chars = (c && Array.isArray(c.characters)) ? c.characters : [];
    const byAvatar = new Map();
    chars.forEach(ch => {
      if (!ch || !ch.avatar) return;
      const hasChatted = (ch.date_last_chat && ch.date_last_chat > 0) || (ch.chat_size && ch.chat_size > 0);
      if (!hasChatted && !map[ch.avatar]) return;
      const firstTs = ch.date_added || ch.date_last_chat || Date.now();
      const estWords = ch.chat_size ? Math.round(ch.chat_size / 3.2) : 0;
      byAvatar.set(ch.avatar, {
        avatar: ch.avatar, name: ch.name || ch.avatar.replace(/\.png$/i, ''),
        firstTs, words: estWords, floors: 0, exact: false, lastChat: ch.date_last_chat || 0
      });
    });
    Object.keys(map).forEach(av => {
      const e = map[av], prev = byAvatar.get(av);
      const firstTs = typeof e === 'number' ? e : (e.firstTs || (prev ? prev.firstTs : Date.now()));
      const words = (e && e.words) ? e.words : (prev ? prev.words : 0);
      const floors = (e && e.floors) ? e.floors : 0;
      const name = (e && e.name) || (prev ? prev.name : av.replace(/\.png$/i, ''));
      byAvatar.set(av, { avatar: av, name, firstTs, words, floors, exact: floors > 0, lastChat: prev ? prev.lastChat : firstTs });
    });
    return Array.from(byAvatar.values()).map(item => ({
      ...item,
      days: Math.max(1, Math.floor((Date.now() - item.firstTs) / 86400000) + 1),
      lv: calcBondLv(item.words)
    })).sort((a, b) => (b.words - a.words) || (b.lastChat - a.lastChat));
  }

  function getWorldbookList() {
    const names = [], sel = doc.getElementById('world_editor_select') || doc.getElementById('world_info');
    if (sel && sel.options) {
      Array.from(sel.options).forEach(o => {
        const txt = (o.dataset.sumOrigText || o.textContent || '').trim();
        if (txt && o.value !== '' && txt !== '--- 选择一个世界 ---' && txt !== '--- Pick to edit ---') names.push(txt);
      });
    } else if (Array.isArray(win.world_names)) win.world_names.forEach(n => names.push(n));
    return Array.from(new Set(names));
  }
  function getCharWorldbook(ch) { return (ch && (ch.data?.extensions?.world || ch.extensions?.world)) || ''; }

  function pinBoundWorldbookInNativeUI(forceSelect = false) {
    const c = getCtx();
    const ch = (c && c.characterId !== undefined && Array.isArray(c.characters)) ? c.characters[c.characterId] : null;
    const curWb = getCharWorldbook(ch);
    const wbKey = `${ch ? ch.avatar : ''}::${curWb}`;

    ['world_editor_select', 'world_info'].forEach(selId => {
      const sel = doc.getElementById(selId);
      if (!sel || !sel.options || !sel.options.length) return;
      if (sel.dataset.sumPinnedWb !== curWb) {
        Array.from(sel.options).forEach(o => {
          if (o.dataset.sumOrigText) { o.textContent = o.dataset.sumOrigText; delete o.dataset.sumOrigText; }
        });
        sel.dataset.sumPinnedWb = curWb;
        if (curWb) {
          const target = Array.from(sel.options).find(o => o.textContent.trim() === curWb || o.value === curWb);
          if (target) {
            target.dataset.sumOrigText = target.textContent.trim();
            target.textContent = `★ [当前绑定] ${target.dataset.sumOrigText}`;
            const firstOpt = sel.options[0];
            if (firstOpt && (firstOpt.value === '' || firstOpt.disabled)) {
              if (firstOpt.nextSibling !== target) sel.insertBefore(target, firstOpt.nextSibling);
            } else {
              if (firstOpt !== target) sel.insertBefore(target, firstOpt);
            }
          }
        }
      }
      if (selId === 'world_editor_select' && curWb && (forceSelect || lastAutoSelectedWbKey !== wbKey)) {
        const target = Array.from(sel.options).find(o => (o.dataset.sumOrigText || o.textContent).trim() === curWb || o.value === curWb);
        if (target && sel.value !== target.value) setNativeVal(sel, target.value);
        lastAutoSelectedWbKey = wbKey;
      }
    });
  }
  win.setInterval(() => pinBoundWorldbookInNativeUI(false), 2000);
  doc.addEventListener('click', (e) => {
    if (e.target && e.target.closest('#WI-SP-button, #world_info_button')) win.setTimeout(() => pinBoundWorldbookInNativeUI(true), 180);
  });

  async function bindWorldbookToChar(wbName) {
    const c = getCtx();
    if (!c || c.characterId === undefined || !c.characters[c.characterId]) return toast('未选中角色卡', 'warning');
    const ch = c.characters[c.characterId];
    if (!ch.data) ch.data = {};
    if (!ch.data.extensions) ch.data.extensions = {};
    ch.data.extensions.world = wbName;
    if (ch.extensions) ch.extensions.world = wbName;
    try {
      const headers = typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
      const res = await win.fetch('/api/characters/merge-attributes', {
        method: 'POST', headers, body: JSON.stringify({ avatar: ch.avatar, data: { extensions: { world: wbName } } })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const stIcon = doc.getElementById('character_world_button');
      if (stIcon) stIcon.classList.toggle('world_set', !!wbName);
      const badge = doc.getElementById('kr_wb_cur_badge');
      if (badge) badge.textContent = wbName ? `已绑：${wbName}` : '未绑定';
      ['world_editor_select', 'world_info'].forEach(id => { const s = doc.getElementById(id); if (s) delete s.dataset.sumPinnedWb; });
      lastAutoSelectedWbKey = '';
      pinBoundWorldbookInNativeUI(true);
      toast(wbName ? `已绑定并置顶世界书「${wbName}」` : '已解除世界书绑定');
    } catch (e) { toast('绑定失败：' + (e.message || e), 'error'); }
  }

  function openWorldbookInST(wbName) {
    if (!wbName) return toast('请先选择或绑定一本世界书', 'warning');
    const drawer = doc.getElementById('WorldInfo');
    const drawerBtn = doc.querySelector('#WI-SP-button .drawer-icon, #world_info_button');
    if (drawer && !drawer.classList.contains('openDrawer') && drawerBtn) drawerBtn.click();
    win.setTimeout(() => pinBoundWorldbookInNativeUI(true), 220);
  }

  function getCategorizedRegex() {
    const c = getCtx();
    const globalList = (c && c.extensionSettings && Array.isArray(c.extensionSettings.regex))
      ? c.extensionSettings.regex
      : (win.extension_settings && Array.isArray(win.extension_settings.regex) ? win.extension_settings.regex : []);
    const ch = (c && c.characterId !== undefined && Array.isArray(c.characters)) ? c.characters[c.characterId] : null;
    const charList = (ch && ch.data && ch.data.extensions && Array.isArray(ch.data.extensions.regex_scripts))
      ? ch.data.extensions.regex_scripts : [];
    const presetList = (c && c.chatCompletionSettings && c.chatCompletionSettings.extensions && Array.isArray(c.chatCompletionSettings.extensions.regex_scripts))
      ? c.chatCompletionSettings.extensions.regex_scripts
      : (win.oai_settings && win.oai_settings.extensions && Array.isArray(win.oai_settings.extensions.regex_scripts) ? win.oai_settings.extensions.regex_scripts : []);
    return { global: globalList, char: charList, preset: presetList, ch };
  }

  async function saveCharRegex(ch, list) {
    const c = getCtx(); if (!c || !ch) return;
    try {
      const headers = typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
      await win.fetch('/api/characters/merge-attributes', {
        method: 'POST', headers, body: JSON.stringify({ avatar: ch.avatar, data: { extensions: { regex_scripts: list } } })
      });
    } catch (e) {}
  }

  async function purgeCurrentCharacter() {
    const c = getCtx();
    if (!c || c.characterId === undefined || !c.characters[c.characterId]) return toast('未选中角色卡', 'warning');
    const ch = c.characters[c.characterId];
    const wb = getCharWorldbook(ch);
    const { global: globalRx } = getCategorizedRegex();
    const matchedRegex = globalRx.filter(r => r && r.scriptName && ch.name && r.scriptName.toLowerCase().includes(ch.name.toLowerCase()));
    const msg = [
      `确定彻底删除角色卡「${ch.name}」吗？`,
      wb ? `• 同时删除绑定世界书：${wb}` : '• 无绑定世界书',
      matchedRegex.length ? `• 同时删除同名全局正则 (${matchedRegex.length}个)：${matchedRegex.map(r => r.scriptName).join('、')}` : '• 无同名全局正则',
      '此操作不可撤销！'
    ].join('\n');
    if (!win.confirm(msg)) return;
    const headers = typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
    try {
      if (wb) await win.fetch('/api/worldinfo/delete', { method: 'POST', headers, body: JSON.stringify({ name: wb }) }).catch(() => {});
      if (matchedRegex.length) {
        for (let i = globalRx.length - 1; i >= 0; i--) if (matchedRegex.includes(globalRx[i])) globalRx.splice(i, 1);
        if (typeof c.saveSettingsDebounced === 'function') c.saveSettingsDebounced();
      }
      const delRes = await win.fetch('/api/characters/delete', { method: 'POST', headers, body: JSON.stringify({ avatar_url: ch.avatar, delete_chats: true }) });
      if (!delRes.ok) throw new Error(`删卡失败 (${delRes.status})`);
      toast(`已彻底清理：${ch.name}`);
      preventReload = false;
      win.setTimeout(() => win.location.reload(), 900);
    } catch (e) { toast('彻底删除失败：' + (e.message || e), 'error'); }
  }

  // ========== 5. 美化管理 & 角色/人设 ==========
  function applyThemeCSS(css) {
    let st = doc.getElementById('st_sum_custom_theme_css');
    if (!css || !css.trim()) { if (st) st.remove(); return; }
    if (!st) { st = doc.createElement('style'); st.id = 'st_sum_custom_theme_css'; doc.head.appendChild(st); }
    st.textContent = css;
  }
  (async () => {
    const id = lsGet(K.ACTIVE_THEME); if (!id) return;
    const list = await kvGet(K.CSS_THEMES, []), found = list.find(x => x.id === id);
    if (found) applyThemeCSS(found.css);
  })();
  function clearAllBeautify() {
    lsSet(K.ACTIVE_THEME, ''); applyThemeCSS('');
    const nIn = doc.getElementById('customCSS'), nSt = doc.getElementById('custom_style');
    if (nIn && nIn.value && nIn.value.trim()) { lsSet(K.NATIVE_CSS_BAK, nIn.value); setNativeVal(nIn, ''); }
    if (nSt) nSt.textContent = '';
    toast('已一键清空自定义美化（原CSS已自动备份）');
  }

  function getCharAvatarUrl(av) { return av ? `/thumbnail?type=avatar&file=${encodeURIComponent(av)}` : ''; }
  function getCharFallbackUrl(av) { return av ? `/characters/${encodeURIComponent(av)}` : ''; }
  function loadRecentChars() { try { return JSON.parse(lsGet(K.RECENT_CHARS) || '[]'); } catch (e) { return []; } }
  function recordCurrentChar() {
    const c = getCtx();
    if (!c || c.characterId === undefined || c.characterId === null || !Array.isArray(c.characters)) return;
    const ch = c.characters[c.characterId]; if (!ch || !ch.name) return;
    const list = loadRecentChars().filter(x => x.avatar !== ch.avatar && x.name !== ch.name);
    list.unshift({ id: Number(c.characterId), name: ch.name, avatar: ch.avatar || '' });
    lsSet(K.RECENT_CHARS, JSON.stringify(list.slice(0, 8)));
    if (floatBallStyle === 'avatar' && ch.avatar !== lastBallAvatar) {
      lastBallAvatar = ch.avatar;
      renderFloatBallContent();
    }
  }
  win.setInterval(recordCurrentChar, 3000);

  async function switchChar(idx, avatar) {
    const c = getCtx(); if (!c) return toast('未获取到上下文', 'error');
    let tIdx = idx;
    if (avatar && Array.isArray(c.characters)) {
      const f = c.characters.findIndex(x => x && x.avatar === avatar);
      if (f !== -1) tIdx = f;
    }
    if (tIdx === undefined || tIdx === null || tIdx < 0) return toast('未找到该角色卡', 'warning');
    try {
      if (typeof c.selectCharacterById === 'function') {
        await c.selectCharacterById(String(tIdx));
        recordCurrentChar();
        win.setTimeout(() => { pinBoundWorldbookInNativeUI(true); renderFloatBallContent(); }, 450);
        toast(`已切换角色：${c.characters[tIdx]?.name || ''}`); return true;
      }
      const card = doc.querySelector(`.character_select[chid="${tIdx}"], .character_select[data-chid="${tIdx}"]`);
      if (card) { card.click(); win.setTimeout(() => { recordCurrentChar(); pinBoundWorldbookInNativeUI(true); renderFloatBallContent(); }, 450); toast('已切换角色'); return true; }
      toast('不支持直接切卡', 'warning'); return false;
    } catch (e) { toast('切卡失败', 'error'); return false; }
  }

  function getPersonasList() {
    const c = getCtx(), pu = (c && c.powerUserSettings) || win.power_user || {};
    const curAvatar = win.user_avatar || pu.default_persona || '';
    const map = pu.personas || {}, descs = pu.persona_descriptions || {}, res = [], seen = new Set();
    Object.keys(map).forEach(av => {
      if (!av || seen.has(av)) return; seen.add(av);
      const d = descs[av];
      res.push({ avatar: av, name: map[av] || av, desc: typeof d === 'string' ? d : (d?.description || ''), active: av === curAvatar });
    });
    if (!res.length) {
      doc.querySelectorAll('#user_avatar_block .avatar-container').forEach(el => {
        const av = el.dataset.avatarId || el.getAttribute('imgfile') || '';
        if (av && !seen.has(av)) { seen.add(av); res.push({ avatar: av, name: el.querySelector('.ch_name')?.textContent?.trim() || av, desc: '', active: el.classList.contains('selected') }); }
      });
    }
    return res;
  }
  function switchPersona(av, name) {
    const card = doc.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${av}"], #user_avatar_block .avatar-container[imgfile="${av}"]`);
    if (card) { card.click(); toast(`已切换人设：${name}`); return true; }
    if (typeof win.setUserAvatar === 'function') { win.setUserAvatar(av); toast(`已切换人设：${name}`); return true; }
    toast('请先点一次右上角人设栏以加载列表', 'warning'); return false;
  }

  // ========== 6. 打码 & 计费 & API ==========
  function ensureMaskCSS() {
    if (doc.body) doc.body.dataset.krMaskStyle = maskStyle;
    if (doc.getElementById('st_sum_mask_style')) return;
    const st = doc.createElement('style'); st.id = 'st_sum_mask_style';
    st.textContent = `
      .kr-spoiler{border-radius:5px!important;padding:1px 5px!important;margin:0 1px!important;cursor:pointer!important;user-select:none!important;transition:all .2s!important}
      body[data-kr-mask-style="blur"] .kr-spoiler,body[data-kr-mask-style="blur"] .kr-spoiler *{color:transparent!important;text-shadow:0 0 8px rgba(130,134,142,.72)!important;background:rgba(156,163,175,.16)!important}
      body[data-kr-mask-style="frost"] .kr-spoiler,body[data-kr-mask-style="frost"] .kr-spoiler *{color:transparent!important;text-shadow:0 0 14px rgba(75,85,99,.95)!important;background:rgba(229,231,235,.55)!important;border:1px solid rgba(209,213,219,.6)!important}
      body[data-kr-mask-style="pill"] .kr-spoiler,body[data-kr-mask-style="pill"] .kr-spoiler *{color:transparent!important;text-shadow:none!important;background:#D1D5DB!important}
      body[data-kr-mask-style="tape"] .kr-spoiler,body[data-kr-mask-style="tape"] .kr-spoiler *{color:transparent!important;text-shadow:none!important;background:repeating-linear-gradient(-45deg,#F3F4F6,#F3F4F6 4px,#E5E7EB 4px,#E5E7EB 8px)!important;border:1px solid #D1D5DB!important}
      body[data-kr-mask-style="mosaic"] .kr-spoiler,body[data-kr-mask-style="mosaic"] .kr-spoiler *{color:transparent!important;text-shadow:none!important;background-color:#F3F4F6!important;background-image:linear-gradient(45deg,#D1D5DB 25%,transparent 25%,transparent 75%,#D1D5DB 75%,#D1D5DB),linear-gradient(45deg,#D1D5DB 25%,transparent 25%,transparent 75%,#D1D5DB 75%,#D1D5DB)!important;background-size:8px 8px!important;background-position:0 0,4px 4px!important}
      body .kr-spoiler.revealed,body .kr-spoiler.revealed *{color:inherit!important;text-shadow:none!important;background:rgba(156,163,175,.12)!important;background-image:none!important;border-color:transparent!important}
      #kr_float_mask_btn{position:fixed;bottom:88px;left:50%;transform:translateX(-50%);z-index:99998;background:#FFF;color:#111827;border:1px solid #E5E7EB;border-radius:99px;padding:8px 20px;font-size:12.5px;font-weight:500;box-shadow:0 6px 20px rgba(17,24,39,.12);display:none;align-items:center;cursor:pointer}
      #chat .mes[is_system="true"]{opacity:.52!important;border-left:3px dashed #9CA3AF!important}
    `;
    doc.head.appendChild(st);
  }
  function getFloatMaskBtn() {
    ensureMaskCSS();
    let b = doc.getElementById('kr_float_mask_btn'); if (b) return b;
    b = doc.createElement('button'); b.id = 'kr_float_mask_btn'; b.textContent = '遮盖选中文字';
    const prev = e => { e.preventDefault(); e.stopPropagation(); };
    b.addEventListener('mousedown', prev); b.addEventListener('touchstart', prev, { passive: false });
    const run = e => {
      e.preventDefault(); e.stopPropagation(); if (!savedRange) return;
      try {
        const sp = doc.createElement('span'); sp.className = 'kr-spoiler';
        try { savedRange.surroundContents(sp); } catch (err) { sp.appendChild(savedRange.extractContents()); savedRange.insertNode(sp); }
        win.getSelection()?.removeAllRanges(); savedRange = null; b.style.display = 'none';
      } catch (err) { toast('请在同一段内划选', 'info'); }
    };
    b.addEventListener('click', run); b.addEventListener('touchend', run);
    doc.body.appendChild(b); return b;
  }
  doc.addEventListener('selectionchange', () => {
    const b = doc.getElementById('kr_float_mask_btn');
    if (!selectMask) { if (b) b.style.display = 'none'; return; }
    const sel = win.getSelection();
    if (!sel || sel.isCollapsed || !sel.toString().trim()) { savedRange = null; if (b) b.style.display = 'none'; return; }
    try {
      const r = sel.getRangeAt(0);
      const c = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement;
      if (c && c.closest('#chat .mes_text')) { savedRange = r.cloneRange(); getFloatMaskBtn().style.display = 'flex'; }
      else { savedRange = null; if (b) b.style.display = 'none'; }
    } catch (e) {}
  });
  function applyKeywordMasks() {
    ensureMaskCSS();
    const raw = (lsGet(K.MASK_WORDS) || '').trim(); if (!raw) return;
    const ws = raw.split(/[,，\n]/).map(w => w.trim()).filter(Boolean); if (!ws.length) return;
    const reg = new RegExp(`(${ws.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
    doc.querySelectorAll('#chat .mes_text').forEach(el => {
      if (el.dataset.krMasked === raw) return;
      const w = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false), nodes = []; let n;
      while ((n = w.nextNode())) {
        if (n.parentElement && (n.parentElement.closest('.kr-spoiler') || ['SCRIPT', 'STYLE'].includes(n.parentElement.tagName))) continue;
        if (reg.test(n.nodeValue)) nodes.push(n);
      }
      nodes.forEach(tn => { const sp = doc.createElement('span'); sp.innerHTML = tn.nodeValue.replace(reg, '<span class="kr-spoiler">$1</span>'); tn.parentNode.replaceChild(sp, tn); });
      el.dataset.krMasked = raw;
    });
  }
  doc.addEventListener('click', e => { const sp = e.target.closest('.kr-spoiler'); if (sp) sp.classList.toggle('revealed'); });

  function loadBill() {
    const def = { date: todayStr(), currency: '¥', inPrice: 2.0, outPrice: 8.0, todayIn: 0, todayOut: 0, todayCost: 0 };
    try {
      const d = Object.assign(def, JSON.parse(lsGet(K.BILLING) || '{}'));
      if (d.date !== todayStr()) { d.date = todayStr(); d.todayIn = 0; d.todayOut = 0; d.todayCost = 0; }
      return d;
    } catch (e) { return def; }
  }
  function fmtBal(bal, bill) {
    if (!bal) return { t: 'Key 额度', v: '—', s: '点击右上角查询' };
    if (bal.unlimited) return { t: `Key 累计已用 ${bal.updatedAt}`, v: `$${bal.usedUsd.toFixed(2)}`, s: '该 Key 未设限额' };
    const avg = ((bill.inPrice || 0) + (bill.outPrice || 0)) / 2;
    const tok = avg > 0 ? ((bal.remainUsd / avg) >= 1 ? ` · 约${(bal.remainUsd / avg).toFixed(1)}M` : ` · 约${Math.round((bal.remainUsd / avg) * 1000)}k`) : '';
    return { t: `Key 剩余 ${bal.updatedAt}`, v: `$${bal.remainUsd.toFixed(2)}`, s: `已用$${bal.usedUsd.toFixed(2)}${tok}` };
  }
  async function fetchBal(url, key) {
    const u = (url || '').trim().replace(/\/+$/, '');
    if (!u || !key || !key.trim()) throw new Error('缺少 URL 或 Key');
    const base = u.endsWith('/v1') ? u : `${u}/v1`, h = { Authorization: `Bearer ${key.trim()}`, 'Content-Type': 'application/json' };
    const sr = await win.fetch(`${base}/dashboard/billing/subscription`, { headers: h });
    if (!sr.ok) throw new Error(`不支持查询 (${sr.status})`);
    const sd = await sr.json(), total = Number(sd.hard_limit_usd ?? sd.system_hard_limit_usd ?? 0);
    const now = new Date(), ed = new Date(now.getTime() + 86400000).toISOString().slice(0, 10), st = new Date(now.getTime() - 99 * 86400000).toISOString().slice(0, 10);
    let used = 0;
    try { const ur = await win.fetch(`${base}/dashboard/billing/usage?start_date=${st}&end_date=${ed}`, { headers: h }); if (ur.ok) used = Number((await ur.json()).total_usage || 0) / 100; } catch (e) {}
    const unlimited = total >= 1000000;
    return { totalUsd: total, usedUsd: used, remainUsd: unlimited ? -1 : Math.max(0, total - used), unlimited, updatedAt: new Date().toTimeString().slice(0, 5) };
  }
  function estTok(s) { if (!s) return 0; const cn = (s.match(/[\u4e00-\u9fa5]/g) || []).length; return Math.ceil(cn * 1.3 + (s.length - cn) * 0.35); }
  (function initGenListener() {
    const t = win.setInterval(() => {
      const c = getCtx(); if (!c || !c.eventSource || !c.event_types) return; win.clearInterval(t);
      c.eventSource.on(c.event_types.GENERATION_ENDED || 'generation_ended', () => {
        try {
          win.setTimeout(() => { applyKeywordMasks(); getBondInfo(); }, 400);
          const cx = getCtx(); if (!cx || !Array.isArray(cx.chat) || !cx.chat.length) return;
          if (autoVault) win.setTimeout(() => saveSnap(true), 800);
          const last = cx.chat[cx.chat.length - 1]; if (!last || last.is_user) return;
          const outT = (last.extra && last.extra.token_count) ? Number(last.extra.token_count) : estTok(last.mes || '');
          let inT = 1000;
          for (let i = Math.max(0, cx.chat.length - 26); i < cx.chat.length - 1; i++) {
            const m = cx.chat[i]; if (m && !m.is_system && m.mes) inT += estTok(m.mes);
          }
          const b = loadBill();
          b.todayIn += inT; b.todayOut += outT; b.todayCost += (inT / 1e6) * b.inPrice + (outT / 1e6) * b.outPrice;
          lsSet(K.BILLING, JSON.stringify(b));
        } catch (e) {}
      });
    }, 1000);
  })();

  function applySiteModel(site, model) {
    const u = doc.getElementById('custom_api_url_text'), k = doc.getElementById('api_key_custom'), m = doc.getElementById('custom_model_id'), btn = doc.getElementById('api_button_openai');
    if (!u && !m) return toast('请先将 API 源切到 Custom', 'warning');
    if (u && site.url) setNativeVal(u, site.url);
    if (k && site.key !== undefined) setNativeVal(k, site.key);
    if (m && model) setNativeVal(m, model);
    if (btn) win.setTimeout(() => btn.click(), 150);
    lsSet(K.ACTIVE_API, `${site.id}::${model}`);
    toast(`已切换：${site.name} · ${model}`);
  }
  async function fetchModels(url, key) {
    const u = url.trim().replace(/\/+$/, ''); if (!u) throw new Error('请填写反代 URL');
    const h = { 'Content-Type': 'application/json' }; if (key && key.trim()) h.Authorization = `Bearer ${key.trim()}`;
    let r = await win.fetch(u.endsWith('/v1') ? `${u}/models` : `${u}/v1/models`, { headers: h });
    if (!r.ok && !u.endsWith('/v1')) r = await win.fetch(`${u}/models`, { headers: h });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = await r.json(), list = Array.isArray(j.data) ? j.data : (Array.isArray(j) ? j : []);
    const names = list.map(x => typeof x === 'string' ? x : x.id).filter(Boolean);
    if (!names.length) throw new Error('模型列表为空');
    return Array.from(new Set(names)).sort();
  }

  // ========== 7. 防崩溃 + 保活 + 草稿 ==========
  function applyAntiCrashCSS(on) {
    const ex = doc.getElementById('st_kr_anticrash_css');
    if (on) {
      if (ex) return;
      const s = doc.createElement('style'); s.id = 'st_kr_anticrash_css';
      s.textContent = `*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}#chat .mes{box-shadow:none!important;will-change:auto!important;contain:layout style!important}`;
      doc.head.appendChild(s);
    } else if (ex) ex.remove();
  }
  function pruneDOM(keep = keepDomCount) {
    if (keep <= 0) return 0;
    const el = doc.getElementById('chat'); if (!el) return 0;
    const ms = el.querySelectorAll('.mes'); if (ms.length <= keep) return 0;
    const rm = ms.length - keep;
    for (let i = 0; i < rm; i++) { ms[i].querySelectorAll('img,video,iframe').forEach(x => { x.src = ''; x.remove(); }); ms[i].remove(); }
    return rm;
  }
  (function startObs() {
    const t = win.setInterval(() => {
      const el = doc.getElementById('chat'); if (!el) return; win.clearInterval(t);
      new win.MutationObserver(() => {
        applyKeywordMasks();
        if (!antiCrash || keepDomCount <= 0 || isScrollingUp) return;
        win.clearTimeout(pruneTimer); pruneTimer = win.setTimeout(() => pruneDOM(keepDomCount), 1500);
      }).observe(el, { childList: true });
      if (antiCrash && keepDomCount > 0) pruneDOM(keepDomCount);
      applyKeywordMasks();
    }, 1000);
  })();
  win.addEventListener('unhandledrejection', e => { if (antiCrash) e.preventDefault(); });
  applyAntiCrashCSS(antiCrash);
  if (win.navigator.locks?.request) win.navigator.locks.request('st_keepalive_lock', () => new Promise(() => {}));
  async function reqWL() { if (keepAlive && 'wakeLock' in win.navigator && doc.visibilityState === 'visible') try { wakeLock = await win.navigator.wakeLock.request('screen'); } catch (e) {} }
  async function relWL() { if (wakeLock) { try { await wakeLock.release(); } catch (e) {} wakeLock = null; } }
  function startHB() { if (hbTimer) win.clearInterval(hbTimer); hbTimer = win.setInterval(() => { if (keepAlive && doc.visibilityState === 'visible') win.fetch('/favicon.ico', { method: 'HEAD', cache: 'no-store' }).catch(() => {}); }, 45000); }
  doc.addEventListener('visibilitychange', () => { if (keepAlive && doc.visibilityState === 'visible') reqWL(); });
  reqWL(); startHB();
  (function initDraft() {
    const t = win.setInterval(() => {
      const ta = doc.getElementById('send_textarea'), sb = doc.getElementById('send_but');
      if (!ta) return; win.clearInterval(t);
      createOrUpdateSymBar();
      const sv = lsGet(K.DRAFT); if (sv && !ta.value.trim()) { setNativeVal(ta, sv); toast('已恢复草稿', 'info'); }
      ta.addEventListener('input', () => { if (ta.value.trim()) lsSet(K.DRAFT, ta.value); else try { win.localStorage.removeItem(K.DRAFT); } catch (e) {} });
      if (sb) sb.addEventListener('click', () => win.setTimeout(() => { if (!ta.value.trim()) try { win.localStorage.removeItem(K.DRAFT); } catch (e) {} }, 300));
    }, 800);
  })();

  // ========== 8. 样式 + 4种高颜值悬浮球 ==========
  function ensureStyles() {
    if (doc.getElementById('st_sum_tb_style_v120')) return;
    const s = doc.createElement('style'); s.id = 'st_sum_tb_style_v120';
    s.textContent = `
      #st_sum_sym_bar{display:flex;align-items:center;gap:6px;padding:4px 8px 6px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}
      #st_sum_sym_bar::-webkit-scrollbar{display:none}
      .sum-sym-btn{flex:none;background:rgba(244,245,247,.82);color:#374151;border:1px solid rgba(209,213,219,.85);border-radius:99px;padding:3px 10px;font-size:11.5px;font-weight:500;cursor:pointer;line-height:1.4;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
      .sum-sym-btn:active{background:#E5E7EB}
      #st_sum_float_ball{position:fixed;z-index:99990;display:flex;align-items:center;justify-content:center;cursor:grab;user-select:none;-webkit-user-select:none;touch-action:none;transition:transform .16s,opacity .25s,left .22s ease;opacity:.76}
      #st_sum_float_ball:hover,#st_sum_float_ball:active{opacity:1}
      #st_sum_float_ball:active{transform:scale(.92)}
      #st_sum_float_ball.fb-ear{width:30px;height:46px;background:rgba(255,255,255,.72);border:1px solid rgba(255,255,255,.92);box-shadow:0 4px 16px rgba(17,24,39,.14),inset 0 1px 1px rgba(255,255,255,.9);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-radius:15px}
      #st_sum_float_ball.fb-ear.snap-r{border-radius:16px 0 0 16px;border-right:none}
      #st_sum_float_ball.fb-ear.snap-l{border-radius:0 16px 16px 0;border-left:none}
      #st_sum_float_ball.fb-star{width:40px;height:40px;border-radius:50%;background:linear-gradient(145deg,rgba(255,255,255,.88),rgba(241,243,246,.72));border:1px solid rgba(255,255,255,.95);box-shadow:0 6px 18px rgba(17,24,39,.14),inset 0 1px 2px rgba(255,255,255,1);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
      #st_sum_float_ball.fb-avatar,#st_sum_float_ball.fb-img{width:42px;height:42px;border-radius:50%;background:#FFF;border:2px solid rgba(255,255,255,.96);box-shadow:0 6px 18px rgba(17,24,39,.18);overflow:hidden;opacity:.92}
      #st_sum_float_ball img{width:100%;height:100%;object-fit:cover;pointer-events:none;display:block}
      #st_sum_float_ball svg{pointer-events:none}

      #st_sum_overlay{position:fixed;inset:0;background:rgba(17,24,39,.34);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC",sans-serif;-webkit-font-smoothing:antialiased}
      #st_sum_modal{position:relative;background:#F4F5F7;color:#111827;width:100%;max-width:394px;height:78vh;max-height:665px;border-radius:20px;box-shadow:0 20px 50px rgba(17,24,39,.16);display:flex;flex-direction:column;overflow:hidden}
      #st_sum_modal *{box-sizing:border-box}
      .sum-head{background:#FFF;padding:14px 14px 12px;border-bottom:1px solid #ECEEF2;flex:none}
      .sum-head-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:11px;padding:0 2px}
      .sum-title-wrap{display:flex;align-items:center;gap:8px}
      .sum-title{font-size:15.5px;font-weight:600;color:#111827}
      .sum-online-tag{font-size:11px;color:#374151;background:#F3F4F6;padding:3px 9px;border-radius:99px;font-weight:500;cursor:pointer;border:1px solid #E5E7EB;transition:background .15s}
      .sum-online-tag:active{background:#E5E7EB}
      .sum-close{background:#F3F4F6;color:#6B7280;border:none;width:26px;height:26px;font-size:13px;cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:50%}
      .sum-seg{display:flex;background:#F1F2F5;border-radius:10px;padding:3px;gap:2px}
      .sum-tab,.sum-subtab{flex:1;text-align:center;padding:6px 0;border-radius:8px;font-size:12px;color:#6B7280;font-weight:500;cursor:pointer;transition:all .16s}
      .sum-tab.active,.sum-subtab.active{background:#FFF;color:#111827;box-shadow:0 1px 3px rgba(0,0,0,.08)}
      .sum-subtab{padding:4px 0;font-size:11.5px}
      .sum-body{flex:1;overflow-y:auto;padding:13px;-webkit-overflow-scrolling:touch}
      .sum-pane{display:none;flex-direction:column;gap:13px}.sum-pane.active{display:flex}

      #sum_time_sheet{position:absolute;inset:0;background:#F4F5F7;z-index:20;display:none;flex-direction:column;overflow:hidden}
      #sum_time_sheet.open{display:flex}
      .sum-chart-wrap{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;height:112px;padding:14px 6px 4px}
      .sum-bar-col{flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;height:100%;justify-content:flex-end}
      .sum-bar-val{font-size:9.5px;color:#9CA3AF;height:12px;line-height:12px}
      .sum-bar-track{width:14px;flex:1;display:flex;align-items:flex-end;justify-content:center;background:#F3F4F6;border-radius:99px;overflow:hidden}
      .sum-bar-fill{width:100%;background:#D1D5DB;border-radius:99px;transition:height .3s ease;min-height:3px}
      .sum-bar-fill.today{background:#18181B}
      .sum-bar-lbl{font-size:10px;color:#6B7280}
      .sum-bar-lbl.today{color:#111827;font-weight:600}

      .sum-sec-head{font-size:11.5px;color:#6B7280;font-weight:500;margin:0 0 6px 4px;display:flex;justify-content:space-between;align-items:center;gap:6px}
      .sum-card{background:#FFF;border-radius:14px;padding:13px;box-shadow:0 1px 2px rgba(17,24,39,.03)}
      .sum-list{background:#FFF;border-radius:14px;padding:0 13px;box-shadow:0 1px 2px rgba(17,24,39,.03)}
      .sum-list-row{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #F3F4F6;gap:10px}
      .sum-list-row:last-child{border-bottom:none}
      .sum-r-title{font-size:13px;color:#111827;font-weight:500}
      .sum-r-desc{font-size:11px;color:#9CA3AF;margin-top:2px}
      .sum-row{display:flex;gap:8px;align-items:center;width:100%}
      .sum-col{display:flex;flex-direction:column;gap:9px;width:100%}
      .sum-lbl{font-size:12px;color:#6B7280;width:30px;flex:none}
      .sum-input,.sum-textarea,.sum-select{width:100%;min-width:0;background:#F3F4F6;color:#111827;border:1px solid transparent;border-radius:9px;padding:8px 10px;font-size:12.5px;outline:none}
      .sum-input:focus,.sum-textarea:focus,.sum-select:focus{background:#FFF;border-color:#D1D5DB}
      .sum-select{appearance:none;-webkit-appearance:none;font-weight:500;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2.2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;padding-right:26px}
      .sum-num{width:60px!important;flex:none;text-align:center;padding:7px 4px!important}
      .sum-btn{background:#18181B;color:#FFF;border:none;border-radius:9px;padding:8px 12px;font-size:12px;font-weight:500;cursor:pointer;white-space:nowrap}
      .sum-btn:active{opacity:.72}
      .sum-btn-soft{background:#F3F4F6;color:#374151}
      .sum-btn-danger{background:#FEE2E2;color:#B91C1C}
      .sum-btn-link{background:transparent;color:#4B5563;border:none;padding:2px 6px;font-size:11.5px;font-weight:500;cursor:pointer}
      .sum-btn-sm{padding:6px 10px;font-size:11.5px}.sum-btn-full{width:100%}
      .sum-switch{display:inline-block;width:38px;height:22px;border-radius:99px;background:#D1D5DB;position:relative;cursor:pointer;transition:background .2s;flex:none}
      .sum-switch.on{background:#18181B}
      .sum-switch::after{content:'';position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#FFF;transition:transform .2s;box-shadow:0 1px 2px rgba(0,0,0,.12)}
      .sum-switch.on::after{transform:translateX(16px)}
      .sum-stats{display:flex;gap:8px}
      .sum-stat{flex:1;background:#F8F9FA;border-radius:10px;padding:9px 11px;min-width:0;border:1px solid #F0F1F4}
      .sum-stat-k{font-size:11px;color:#6B7280}.sum-stat-v{font-size:15.5px;font-weight:600;color:#111827;margin:3px 0 2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sum-stat-s{font-size:10.5px;color:#9CA3AF;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sum-bond-card{display:flex;align-items:center;gap:11px}
      .sum-bond-card img{width:44px;height:44px;border-radius:12px;object-fit:cover;background:#E5E7EB;flex:none}
      .sum-bond-meta{font-size:11px;color:#6B7280;margin-top:3px;display:flex;flex-wrap:wrap;gap:5px}
      .sum-bond-lv{font-size:10.5px;background:#18181B;color:#FFF;padding:1px 7px;border-radius:99px;font-weight:500}
      .sum-rank-num{width:20px;text-align:center;font-size:12px;font-weight:700;color:#6B7280;flex:none}
      .sum-rank-num.top{color:#111827}
      .sum-chips{display:flex;flex-wrap:wrap;gap:6px}
      .sum-chip{background:#F3F4F6;color:#4B5563;border-radius:7px;padding:5px 10px;font-size:11.5px;cursor:pointer}
      .sum-chip.active{background:#18181B;color:#FFF;font-weight:500}
      .sum-av-scroll{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;-webkit-overflow-scrolling:touch}
      .sum-av-pill{flex:none;display:flex;align-items:center;gap:6px;background:#F3F4F6;border-radius:99px;padding:4px 10px 4px 4px;cursor:pointer;max-width:130px}
      .sum-av-pill.active{background:#18181B;color:#FFF}
      .sum-av-pill img{width:24px;height:24px;border-radius:50%;object-fit:cover;background:#E5E7EB;flex:none}
      .sum-av-pill span{font-size:11.5px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sum-av-list{max-height:165px;overflow-y:auto;display:flex;flex-direction:column;gap:6px}
      .sum-av-card{display:flex;align-items:center;gap:10px;padding:7px 8px;border-radius:10px;background:#F8F9FA;border:1px solid #F0F1F4;cursor:pointer}
      .sum-av-card.active{background:#F1F5F9;border-color:#18181B}
      .sum-av-card img{width:34px;height:34px;border-radius:9px;object-fit:cover;background:#E5E7EB;flex:none}
      .sum-av-info{min-width:0;flex:1}
      .sum-av-name{font-size:12.5px;font-weight:600;color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sum-av-sub{font-size:11px;color:#9CA3AF;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px}
      .sum-checklist,.sum-hidden-box{max-height:150px;overflow-y:auto;background:#F8F9FA;border:1px solid #E5E7EB;border-radius:9px;padding:7px;display:flex;flex-direction:column;gap:5px}
      .sum-hidden-item{background:#FFF;border:1px solid #ECEEF2;border-radius:8px;padding:8px;font-size:11.5px;color:#374151}
      .sum-hidden-item-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;color:#6B7280;font-weight:500}
      .sum-hidden-item-text{white-space:pre-wrap;word-break:break-word;line-height:1.45;max-height:85px;overflow-y:auto}
      .sum-check-row{display:flex;align-items:center;gap:8px;padding:4px 5px;font-size:12px;color:#111827;cursor:pointer}
      .sum-snap-item{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #F3F4F6;gap:8px}
      .sum-snap-item:last-child{border-bottom:none}
      .sum-divider{height:1px;background:#F3F4F6;margin:8px 0}
      .sum-muted{font-size:11.5px;color:#9CA3AF;text-align:center;padding:8px 0}
    `;
    doc.head.appendChild(s);
  }

  const STAR_SVG = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#374151" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"/></svg>`;

  function renderFloatBallContent() {
    const ball = doc.getElementById('st_sum_float_ball');
    if (!ball) return;
    ball.classList.remove('fb-ear', 'fb-star', 'fb-avatar', 'fb-img');
    ball.classList.add(`fb-${floatBallStyle}`);

    if (floatBallStyle === 'avatar') {
      const c = getCtx();
      const ch = (c && c.characterId !== undefined && Array.isArray(c.characters)) ? c.characters[c.characterId] : null;
      if (ch && ch.avatar) {
        ball.innerHTML = `<img src="${getCharAvatarUrl(ch.avatar)}" onerror="this.src='${getCharFallbackUrl(ch.avatar)}'">`;
        return;
      }
      ball.innerHTML = STAR_SVG;
      return;
    }
    if (floatBallStyle === 'img') {
      const dataUrl = lsGet(K.FLOAT_IMG);
      if (dataUrl) { ball.innerHTML = `<img src="${dataUrl}">`; return; }
      ball.innerHTML = STAR_SVG;
      return;
    }
    ball.innerHTML = STAR_SVG;
  }

  function snapFloatBall(ball) {
    if (!ball) return;
    ball.classList.remove('snap-l', 'snap-r');
    const mid = win.innerWidth / 2;
    const isRight = (ball.offsetLeft + ball.offsetWidth / 2) >= mid;
    if (floatBallStyle === 'ear') {
      ball.style.left = isRight ? `${win.innerWidth - 30}px` : '0px';
      ball.classList.add(isRight ? 'snap-r' : 'snap-l');
    } else {
      ball.style.left = isRight ? `${win.innerWidth - ball.offsetWidth - 10}px` : '10px';
    }
    lsSet(K.FLOAT_POS, JSON.stringify({ left: ball.offsetLeft, top: ball.offsetTop }));
  }

  function createOrUpdateFloatBall() {
    ensureStyles();
    let ball = doc.getElementById('st_sum_float_ball');
    if (!floatBallOn) { if (ball) ball.remove(); return; }
    if (ball) { renderFloatBallContent(); snapFloatBall(ball); return; }

    ball = doc.createElement('div');
    ball.id = 'st_sum_float_ball';
    ball.title = 'Sum工具箱';
    doc.body.appendChild(ball);
    renderFloatBallContent();

    let pos = { left: win.innerWidth - 30, top: Math.round(win.innerHeight * 0.58) };
    try {
      const sv = JSON.parse(lsGet(K.FLOAT_POS) || 'null');
      if (sv && typeof sv.left === 'number') {
        pos.left = Math.min(Math.max(0, sv.left), win.innerWidth - 30);
        pos.top = Math.min(Math.max(20, sv.top), win.innerHeight - 56);
      }
    } catch (e) {}
    ball.style.left = `${pos.left}px`;
    ball.style.top = `${pos.top}px`;
    snapFloatBall(ball);

    let drag = false, moved = false, sx = 0, sy = 0, ol = 0, ot = 0;
    const down = e => {
      const p = e.touches ? e.touches[0] : e;
      drag = true; moved = false; sx = p.clientX; sy = p.clientY; ol = ball.offsetLeft; ot = ball.offsetTop;
      ball.style.transition = 'none';
    };
    const move = e => {
      if (!drag) return;
      const p = e.touches ? e.touches[0] : e, dx = p.clientX - sx, dy = p.clientY - sy;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
      if (!moved) return;
      if (e.cancelable) e.preventDefault();
      ball.classList.remove('snap-l', 'snap-r');
      ball.style.left = `${Math.min(Math.max(0, ol + dx), win.innerWidth - ball.offsetWidth)}px`;
      ball.style.top = `${Math.min(Math.max(12, ot + dy), win.innerHeight - ball.offsetHeight - 12)}px`;
    };
    const up = () => {
      if (!drag) return; drag = false;
      ball.style.transition = 'transform .16s,opacity .25s,left .22s ease';
      if (moved) snapFloatBall(ball);
      else openModal();
    };
    ball.addEventListener('mousedown', down); win.addEventListener('mousemove', move); win.addEventListener('mouseup', up);
    ball.addEventListener('touchstart', down, { passive: true }); win.addEventListener('touchmove', move, { passive: false }); win.addEventListener('touchend', up);
  }

  function hiddenStatusText() {
    const c = getCtx(); if (!c || !Array.isArray(c.chat) || !c.chat.length) return '暂无记录';
    let cnt = 0, last = -1;
    c.chat.forEach((m, i) => { if (m && m.is_system) { cnt++; last = i; } });
    return cnt === 0 ? '未隐藏' : `已隐藏至第 ${last} 楼 (共${cnt}楼)`;
  }

  // ========== 9. 弹窗面板 ==========
  function openModal() {
    ensureStyles(); ensureMaskCSS(); pinBoundWorldbookInNativeUI(false);
    const old = doc.getElementById('st_sum_overlay'); if (old) old.remove();
    const c = getCtx(), total = (c && Array.isArray(c.chat)) ? c.chat.length : 0;
    const domCnt = doc.querySelectorAll('#chat .mes').length;
    const bill = loadBill(), balDisp = fmtBal(JSON.parse(lsGet(K.BAL_CACHE) || 'null'), bill);
    const bond = getBondInfo();
    const curWbName = bond ? getCharWorldbook(bond.ch) : '';
    const savedSyms = lsGet(K.SYM_LIST) ?? DEFAULT_SYMS;
    let sites = [], themes = [], fetchedModels = [], selModels = new Set();

    const maskOpts = [
      { id: 'blur', n: '雾面柔焦' }, { id: 'frost', n: '强力磨砂' },
      { id: 'pill', n: '极简灰块' }, { id: 'tape', n: '涂改纸带' }, { id: 'mosaic', n: '浅灰像素' }
    ];
    const ballOpts = [
      { id: 'ear', n: '磨砂小耳朵' }, { id: 'avatar', n: '当前角色头像' },
      { id: 'star', n: '星芒玻璃球' }, { id: 'img', n: '自定义图片' }
    ];

    const ov = doc.createElement('div'); ov.id = 'st_sum_overlay';
    ov.innerHTML = `
      <div id="st_sum_modal">
        <div class="sum-head">
          <div class="sum-head-top">
            <div class="sum-title-wrap">
              <span class="sum-title">Sum工具箱</span>
              <span id="sum_online_badge" class="sum-online-tag" title="点击查看时长详情">今日 ${fmtDuration(todayOnlineSec)} ▾</span>
            </div>
            <button class="sum-close" id="sum_close">✕</button>
          </div>
          <div class="sum-seg">
            <div class="sum-tab ${lastTab === 'quick' ? 'active' : ''}" data-tab="quick">快捷</div>
            <div class="sum-tab ${lastTab === 'api' ? 'active' : ''}" data-tab="api">接口</div>
            <div class="sum-tab ${lastTab === 'read' ? 'active' : ''}" data-tab="read">阅读</div>
            <div class="sum-tab ${lastTab === 'guard' ? 'active' : ''}" data-tab="guard">守护</div>
            <div class="sum-tab ${lastTab === 'backup' ? 'active' : ''}" data-tab="backup">备份</div>
          </div>
        </div>

        <!-- 屏幕时间专属子面板 -->
        <div id="sum_time_sheet">
          <div class="sum-head" style="padding-bottom:14px;">
            <div class="sum-head-top" style="margin-bottom:0;">
              <span class="sum-title">在线时长统计</span>
              <button class="sum-btn sum-btn-soft sum-btn-sm" id="sum_time_back">返回</button>
            </div>
          </div>
          <div class="sum-body" id="sum_time_body"></div>
        </div>

        <div class="sum-body">
          <!-- 1. 快捷 -->
          <div class="sum-pane ${lastTab === 'quick' ? 'active' : ''}" data-pane="quick">
            <div>
              <div class="sum-sec-head">
                <span>角色羁绊 ${bond ? `· 初见 ${bond.firstDate}` : ''}</span>
                <button id="kr_bond_rank_toggle" class="sum-btn-link" style="color:#111827;">羁绊排行 ▾</button>
              </div>
              <div class="sum-card sum-col">
                ${bond ? `
                <div class="sum-bond-card">
                  <img src="${getCharAvatarUrl(bond.avatar)}" onerror="this.src='${getCharFallbackUrl(bond.avatar)}'">
                  <div style="min-width:0;flex:1;">
                    <div style="display:flex;align-items:center;gap:6px;">
                      <span class="sum-av-name">${bond.name}</span>
                      <span class="sum-bond-lv">${bond.lv}</span>
                    </div>
                    <div class="sum-bond-meta">
                      <span>相伴 ${bond.days} 天</span>·<span>${bond.floors} 楼</span>·<span>${(bond.words / 10000).toFixed(2)} 万字</span>
                    </div>
                  </div>
                </div>
                ` : '<div class="sum-muted">进入角色聊天后自动记录羁绊</div>'}
                <div id="kr_bond_rank_box" class="sum-av-list" style="display:none;padding-top:8px;border-top:1px solid #F3F4F6;"></div>
              </div>
            </div>

            ${bond ? `
            <div>
              <div class="sum-sec-head">
                <span>世界书绑定 & 彻底删卡</span>
                <span id="kr_wb_cur_badge" style="color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:160px;">${curWbName ? `已绑：${curWbName}` : '未绑定'}</span>
              </div>
              <div class="sum-card sum-col">
                <div class="sum-row">
                  <select id="kr_wb_bind_sel" class="sum-select" style="flex:1;"></select>
                  <button id="kr_wb_bind_btn" class="sum-btn sum-btn-sm">绑定</button>
                  <button id="kr_wb_open_btn" class="sum-btn sum-btn-soft sum-btn-sm">打开</button>
                </div>
                <button id="kr_purge_char_btn" class="sum-btn sum-btn-danger sum-btn-full">彻底删除当前卡（连带世界书与同名正则）</button>
              </div>
            </div>
            ` : ''}

            <div>
              <div class="sum-sec-head"><span>常聊角色 & 全部角色快切</span><span id="kr_char_cnt"></span></div>
              <div class="sum-card sum-col">
                <div id="kr_recent_chars" class="sum-av-scroll"></div>
                <input id="kr_char_search" class="sum-input" placeholder="搜索角色名 / 备注...">
                <div id="kr_all_chars_list" class="sum-av-list"></div>
              </div>
            </div>

            <div>
              <div class="sum-sec-head"><span>人设（Persona）快捷切换</span><span id="kr_persona_cnt"></span></div>
              <div class="sum-card sum-col"><div id="kr_persona_list" class="sum-av-list" style="max-height:130px;"></div></div>
            </div>

            <div>
              <div class="sum-sec-head"><span>主题与 CSS 美化</span><button id="kr_theme_toggle_add" class="sum-btn-link">+ 存新CSS</button></div>
              <div class="sum-card sum-col">
                <div class="sum-row"><span class="sum-lbl" style="width:42px;">原生主题</span><select id="kr_native_theme_sel" class="sum-select" style="flex:1;"></select></div>
                <div class="sum-row"><span class="sum-lbl" style="width:42px;">CSS方案</span><select id="kr_theme_select" class="sum-select" style="flex:1;"></select><button id="kr_theme_apply" class="sum-btn sum-btn-sm">应用</button><button id="kr_theme_del" class="sum-btn-link" style="color:#9CA3AF;">删</button></div>
                <div class="sum-row"><button id="kr_theme_clear_all" class="sum-btn sum-btn-danger" style="flex:1;">一键删除/还原美化</button><button id="kr_theme_restore_bak" class="sum-btn sum-btn-soft sum-btn-sm">恢复原CSS</button></div>
                <div id="kr_theme_form" class="sum-col" style="display:none;padding-top:10px;border-top:1px solid #F3F4F6;">
                  <div class="sum-row"><input id="kr_theme_name" class="sum-input" placeholder="美化方案名称" style="flex:1;"><button id="kr_theme_read_native" class="sum-btn sum-btn-soft sum-btn-sm">读当前CSS</button></div>
                  <textarea id="kr_theme_css" class="sum-textarea" rows="3" placeholder="粘贴自定义 CSS 代码..."></textarea>
                  <button id="kr_theme_save" class="sum-btn sum-btn-full">保存并应用</button>
                </div>
              </div>
            </div>
          </div>

          <!-- 2. 接口 -->
          <div class="sum-pane ${lastTab === 'api' ? 'active' : ''}" data-pane="api">
            <div>
              <div class="sum-sec-head"><span>站点与预设</span><button id="kr_api_toggle_add" class="sum-btn-link">+ 新增站子</button></div>
              <div class="sum-card">
                <div id="kr_api_empty" class="sum-muted" style="display:none;">暂无站子，点右上角新增</div>
                <div id="kr_api_selector_wrap" class="sum-col" style="display:none;">
                  <div class="sum-row"><span class="sum-lbl">站子</span><select id="kr_site_select" class="sum-select" style="flex:1;"></select><button id="kr_site_ping" class="sum-btn sum-btn-soft sum-btn-sm">测速</button><button id="kr_site_del_cur" class="sum-btn-link" style="color:#9CA3AF;">删</button></div>
                  <div class="sum-row"><span class="sum-lbl">模型</span><select id="kr_model_select" class="sum-select" style="flex:1;"></select><button id="kr_api_apply_btn" class="sum-btn sum-btn-sm">切换</button></div>
                </div>
                <div class="sum-divider"></div>
                <div class="sum-row"><span class="sum-lbl">预设</span><select id="kr_preset_select" class="sum-select" style="flex:1;"></select></div>
                <div id="kr_api_form" class="sum-col" style="display:none;margin-top:11px;padding-top:11px;border-top:1px solid #F3F4F6;">
                  <div class="sum-row"><input id="kr_api_name" class="sum-input" placeholder="站子名称" style="flex:1;"><button id="kr_api_read_cur" class="sum-btn sum-btn-soft sum-btn-sm">读当前</button></div>
                  <input id="kr_api_url" class="sum-input" placeholder="反代 URL (https://.../v1)">
                  <input id="kr_api_key" class="sum-input" type="password" placeholder="API Key (sk-...)">
                  <button id="kr_api_fetch" class="sum-btn sum-btn-soft sum-btn-full">拉取该站模型列表</button>
                  <div id="kr_model_picker" class="sum-col" style="display:none;">
                    <div class="sum-row"><input id="kr_model_search" class="sum-input" placeholder="搜索模型..." style="flex:1;"><span id="kr_model_sel_cnt" style="font-size:11.5px;color:#6B7280;">已选 0</span></div>
                    <div id="kr_model_checklist" class="sum-checklist"></div>
                  </div>
                  <input id="kr_api_manual_models" class="sum-input" placeholder="或手动填写模型 (逗号隔开)">
                  <button id="kr_api_save" class="sum-btn sum-btn-full">保存站子与已选模型</button>
                </div>
              </div>
            </div>
            <div>
              <div class="sum-sec-head"><span>额度与消耗</span><div><button id="kr_bal_query" class="sum-btn-link" style="color:#111827;">查余额</button><button id="kr_bill_reset" class="sum-btn-link" style="color:#9CA3AF;">清零</button></div></div>
              <div class="sum-card sum-col">
                <div class="sum-stats">
                  <div class="sum-stat"><div class="sum-stat-k">今日消耗 (${bill.date.slice(5)})</div><div class="sum-stat-v" id="kr_bill_today">${bill.currency}${bill.todayCost.toFixed(3)}</div><div class="sum-stat-s" id="kr_bill_today_tok">入${(bill.todayIn / 1000).toFixed(1)}k / 出${(bill.todayOut / 1000).toFixed(1)}k</div></div>
                  <div class="sum-stat"><div class="sum-stat-k" id="kr_bal_title">${balDisp.t}</div><div class="sum-stat-v" id="kr_bal_remain">${balDisp.v}</div><div class="sum-stat-s" id="kr_bal_sub">${balDisp.s}</div></div>
                </div>
                <div class="sum-row"><span style="font-size:11.5px;color:#6B7280;">单价/M</span><input id="kr_bill_in" class="sum-input sum-num" type="number" step="0.1" value="${bill.inPrice}"><span style="color:#D1D5DB;">/</span><input id="kr_bill_out" class="sum-input sum-num" type="number" step="0.1" value="${bill.outPrice}"><button id="kr_bill_save" class="sum-btn sum-btn-soft" style="flex:1;">保存单价</button></div>
              </div>
            </div>
          </div>

          <!-- 3. 阅读 -->
          <div class="sum-pane ${lastTab === 'read' ? 'active' : ''}" data-pane="read">
            <div>
              <div class="sum-sec-head"><span>快捷操作与定位</span><span>共 ${total} 楼</span></div>
              <div class="sum-card sum-col">
                <div class="sum-row"><button id="kr_withdraw_btn" class="sum-btn" style="flex:1;">撤回重发</button><button id="kr_scroll_bottom" class="sum-btn sum-btn-soft" style="flex:1;">回到最底部</button></div>
                <div class="sum-row"><span style="font-size:12px;color:#6B7280;">定位第</span><input id="kr_jump_num" class="sum-input sum-num" type="number" min="0" max="${Math.max(0, total - 1)}" placeholder="楼层"><span style="font-size:12px;color:#6B7280;">楼</span><button id="kr_jump_go" class="sum-btn sum-btn-soft" style="flex:1;">跳转 / 预览</button></div>
                <textarea id="kr_jump_preview" class="sum-textarea" rows="3" readonly style="display:none;"></textarea>
              </div>
            </div>
            <div>
              <div class="sum-sec-head"><span>隐藏楼层（省 Token）</span><span id="kr_hide_status">${hiddenStatusText()}</span></div>
              <div class="sum-card sum-col">
                <div class="sum-row"><span style="font-size:12px;color:#6B7280;">从第</span><input id="kr_hide_s" class="sum-input sum-num" type="number" value="0" min="0"><span style="font-size:12px;color:#6B7280;">至</span><input id="kr_hide_e" class="sum-input sum-num" type="number" value="${Math.max(0, total - 20)}" min="0"><span style="font-size:12px;color:#6B7280;">楼</span></div>
                <div class="sum-row"><button id="kr_hide_run" class="sum-btn" style="flex:1;">隐藏区间</button><button id="kr_unhide_run" class="sum-btn sum-btn-soft" style="flex:1;">取消隐藏</button></div>
                <button id="kr_view_hidden_btn" class="sum-btn sum-btn-soft sum-btn-full">展开查看已隐藏楼层原文</button>
                <div id="kr_hidden_viewer" class="sum-hidden-box" style="display:none;"></div>
              </div>
            </div>
            <div>
              <div class="sum-sec-head"><span>局部打码（防窥）</span><div style="display:flex;align-items:center;gap:6px;"><span>划词开关</span><div id="kr_select_mask_pill" class="sum-switch ${selectMask ? 'on' : ''}"></div></div></div>
              <div class="sum-card sum-col">
                <div class="sum-chips" id="kr_mask_style_chips">${maskOpts.map(s => `<span class="sum-chip ${maskStyle === s.id ? 'active' : ''}" data-style="${s.id}">${s.n}</span>`).join('')}</div>
                <div class="sum-row"><input id="kr_mask_words" class="sum-input" style="flex:1;" placeholder="自动打码关键词 (逗号隔开)" value="${lsGet(K.MASK_WORDS) || ''}"><button id="kr_mask_save" class="sum-btn sum-btn-soft">应用</button></div>
              </div>
            </div>
          </div>

          <!-- 4. 守护 -->
          <div class="sum-pane ${lastTab === 'guard' ? 'active' : ''}" data-pane="guard">
            <div>
              <div class="sum-sec-head">
                <span>悬浮球外观（自动吸边半隐）</span>
                <div id="kr_float_pill" class="sum-switch ${floatBallOn ? 'on' : ''}"></div>
              </div>
              <div class="sum-card sum-col">
                <div class="sum-chips" id="kr_ball_style_chips">
                  ${ballOpts.map(s => `<span class="sum-chip ${floatBallStyle === s.id ? 'active' : ''}" data-bstyle="${s.id}">${s.n}</span>`).join('')}
                </div>
                <input id="kr_ball_img_file" type="file" accept="image/*" style="display:none;">
              </div>
            </div>

            <div>
              <div class="sum-sec-head"><span>后台守护与显示</span></div>
              <div class="sum-list">
                <div class="sum-list-row">
                  <div><div class="sum-r-title">防误刷新拦截</div><div class="sum-r-desc">禁用下拉刷新，刷新前弹出确认提示</div></div>
                  <div id="kr_preload_pill" class="sum-switch ${preventReload ? 'on' : ''}"></div>
                </div>
                <div class="sum-list-row">
                  <div><div class="sum-r-title">纯文字极速模式</div><div class="sum-r-desc">隐藏头像、背景与楼内图片，省电防社死</div></div>
                  <div id="kr_textonly_pill" class="sum-switch ${textOnlyOn ? 'on' : ''}"></div>
                </div>
                <div class="sum-list-row"><div><div class="sum-r-title">防崩溃守护</div><div class="sum-r-desc">关闭毛玻璃并按下方数字控楼</div></div><div id="kr_ac_pill" class="sum-switch ${antiCrash ? 'on' : ''}"></div></div>
                <div class="sum-list-row">
                  <div><div class="sum-r-title">自定义保留楼层</div><div class="sum-r-desc">填 0 = 不卸载，可自由往上翻看</div></div>
                  <div style="display:flex;gap:6px;align-items:center;">
                    <input id="kr_keep_dom_input" class="sum-input sum-num" type="number" min="0" value="${keepDomCount}">
                    <button id="kr_keep_dom_save" class="sum-btn sum-btn-soft sum-btn-sm">保存</button>
                  </div>
                </div>
                <div class="sum-list-row"><div><div class="sum-r-title">跑字禁止自动拉底</div><div class="sum-r-desc">往上翻阅时锁定位置，不弹回底部</div></div><div id="kr_noscroll_pill" class="sum-switch ${noAutoScroll ? 'on' : ''}"></div></div>
                <div class="sum-list-row"><div><div class="sum-r-title">无音频保活</div><div class="sum-r-desc">防切后台断连，不抢音乐播放</div></div><div id="kr_ka_pill" class="sum-switch ${keepAlive ? 'on' : ''}"></div></div>
              </div>
            </div>

            <div>
              <div class="sum-sec-head">
                <span>输入框快捷符号条（| 代表光标位置）</span>
                <div id="kr_symbar_pill" class="sum-switch ${symBarOn ? 'on' : ''}"></div>
              </div>
              <div class="sum-card sum-col">
                <input id="kr_sym_input" class="sum-input" value="${savedSyms.replace(/"/g, '&quot;')}" placeholder="逗号隔开，如：“|”, （|）, *|*, [OOC: |]">
                <div class="sum-row">
                  <button id="kr_sym_save" class="sum-btn" style="flex:1;">保存符号条</button>
                  <button id="kr_sym_reset" class="sum-btn sum-btn-soft sum-btn-sm">恢复默认</button>
                </div>
              </div>
            </div>

            <div>
              <div class="sum-sec-head"><span>正则脚本快捷开关</span><span id="kr_regex_cnt"></span></div>
              <div class="sum-card sum-col">
                <div class="sum-seg" id="kr_rx_seg">
                  <div class="sum-subtab ${lastRegexTab === 'global' ? 'active' : ''}" data-rx="global">全局</div>
                  <div class="sum-subtab ${lastRegexTab === 'char' ? 'active' : ''}" data-rx="char">角色卡</div>
                  <div class="sum-subtab ${lastRegexTab === 'preset' ? 'active' : ''}" data-rx="preset">预设</div>
                </div>
                <div id="kr_regex_list" style="max-height:165px;overflow-y:auto;"></div>
              </div>
            </div>

            <div>
              <div class="sum-sec-head"><span>内存与瘦身（保记忆）</span><span id="kr_dom_badge">当前渲染 ${domCnt} 楼</span></div>
              <div class="sum-card"><div class="sum-row"><button id="kr_deep_clean" class="sum-btn" style="flex:1;">深度清理内存</button><button id="kr_clean_swipes" class="sum-btn sum-btn-soft" style="flex:1;">安全深度瘦身</button></div></div>
            </div>
          </div>

          <!-- 5. 备份 -->
          <div class="sum-pane ${lastTab === 'backup' ? 'active' : ''}" data-pane="backup">
            <div>
              <div class="sum-sec-head"><span>工具箱配置同步（换设备防丢）</span></div>
              <div class="sum-card">
                <div class="sum-row">
                  <button id="kr_cfg_export" class="sum-btn" style="flex:1;">导出配置 .json</button>
                  <button id="kr_cfg_import" class="sum-btn sum-btn-soft" style="flex:1;">导入配置 .json</button>
                  <input id="kr_cfg_file" type="file" accept=".json" style="display:none;">
                </div>
              </div>
            </div>
            <div>
              <div class="sum-sec-head"><span>本地保险箱（每轮自动存完整快照）</span><div id="kr_vault_pill" class="sum-switch ${autoVault ? 'on' : ''}"></div></div>
              <div class="sum-card sum-col"><div id="kr_vault_list"></div><button id="kr_vault_now" class="sum-btn sum-btn-full">立即存入完整快照</button></div>
            </div>
            <div>
              <div class="sum-sec-head"><span>完整聊天备份（保留记忆与元数据）</span><span>共 ${total} 楼</span></div>
              <div class="sum-card"><div class="sum-row"><button id="kr_exp_jsonl" class="sum-btn" style="flex:1;">完整备份 .jsonl</button><button id="kr_exp_txt" class="sum-btn sum-btn-soft" style="flex:1;">纯文本 .txt</button></div></div>
            </div>
          </div>
        </div>
      </div>
    `;
    doc.body.appendChild(ov);

    doc.getElementById('sum_close').onclick = () => ov.remove();
    ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
    ov.querySelectorAll('.sum-tab').forEach(t => {
      t.onclick = () => {
        lastTab = t.dataset.tab;
        ov.querySelectorAll('.sum-tab').forEach(x => x.classList.toggle('active', x.dataset.tab === lastTab));
        ov.querySelectorAll('.sum-pane').forEach(x => x.classList.toggle('active', x.dataset.pane === lastTab));
      };
    });

    // === 0. 屏幕时间统计面板 ===
    const timeSheet = doc.getElementById('sum_time_sheet');
    const timeBody = doc.getElementById('sum_time_body');
    function renderTimeSheet() {
      const { days7, totalSec, streak, todayRank } = getOnlineSummary();
      const maxSec = Math.max(60, ...days7.map(d => d.sec));
      timeBody.innerHTML = `
        <div class="sum-col" style="gap:13px;">
          <div class="sum-stats">
            <div class="sum-stat"><div class="sum-stat-k">今日活跃</div><div class="sum-stat-v">${fmtDuration(todayOnlineSec)}</div><div class="sum-stat-s">防挂机精准计时</div></div>
            <div class="sum-stat"><div class="sum-stat-k">累计总时长</div><div class="sum-stat-v">${fmtDuration(totalSec)}</div><div class="sum-stat-s">已连续 ${streak} 天</div></div>
          </div>

          <div>
            <div class="sum-sec-head"><span>近 7 天活跃趋势</span><span>单位：分钟/小时</span></div>
            <div class="sum-card">
              <div class="sum-chart-wrap">
                ${days7.map(d => {
                  const pct = d.sec > 0 ? Math.max(8, Math.round((d.sec / maxSec) * 100)) : 4;
                  return `<div class="sum-bar-col">
                    <div class="sum-bar-val">${d.sec > 0 ? fmtShortMin(d.sec) : ''}</div>
                    <div class="sum-bar-track"><div class="sum-bar-fill ${d.isToday ? 'today' : ''}" style="height:${pct}%;"></div></div>
                    <div class="sum-bar-lbl ${d.isToday ? 'today' : ''}">${d.label}</div>
                  </div>`;
                }).join('')}
              </div>
            </div>
          </div>

          <div>
            <div class="sum-sec-head"><span>今日角色陪伴排行</span><span>共 ${todayRank.length} 位</span></div>
            <div class="sum-card">
              <div id="sum_today_char_rank" class="sum-av-list" style="max-height:150px;"></div>
            </div>
          </div>

          <div class="sum-list">
            <div class="sum-list-row">
              <div><div class="sum-r-title">熬夜 / 久玩轻提醒</div><div class="sum-r-desc">连续满 2 小时或凌晨 1 点后轻提示</div></div>
              <div id="kr_remind_pill" class="sum-switch ${onlineRemindOn ? 'on' : ''}"></div>
            </div>
          </div>
        </div>
      `;
      const rWrap = doc.getElementById('sum_today_char_rank');
      if (!todayRank.length) {
        rWrap.innerHTML = '<div class="sum-muted">今日暂无角色聊天时长记录</div>';
      } else {
        todayRank.forEach((item, idx) => {
          const card = doc.createElement('div');
          card.className = 'sum-av-card';
          card.innerHTML = `<span class="sum-rank-num ${idx < 3 ? 'top' : ''}">${idx + 1}</span><img src="${getCharAvatarUrl(item.avatar)}" onerror="this.src='${getCharFallbackUrl(item.avatar)}'"><div class="sum-av-info"><div class="sum-av-name"></div><div class="sum-av-sub">今日陪伴 ${fmtDuration(item.sec)}</div></div>`;
          card.querySelector('.sum-av-name').textContent = item.name;
          card.onclick = async () => { if (await switchChar(-1, item.avatar)) ov.remove(); };
          rWrap.appendChild(card);
        });
      }
      doc.getElementById('kr_remind_pill').onclick = function () {
        onlineRemindOn = !onlineRemindOn;
        this.classList.toggle('on', onlineRemindOn);
        lsSet(K.ONLINE_REMIND, onlineRemindOn ? '1' : '0');
      };
    }
    doc.getElementById('sum_online_badge').onclick = () => { renderTimeSheet(); timeSheet.classList.add('open'); };
    doc.getElementById('sum_time_back').onclick = () => timeSheet.classList.remove('open');

    // === 1. 羁绊排行 & 世界书绑定/直达 ===
    const rankBtn = doc.getElementById('kr_bond_rank_toggle'), rankBox = doc.getElementById('kr_bond_rank_box');
    rankBtn.onclick = () => {
      const show = rankBox.style.display === 'none';
      rankBox.style.display = show ? 'flex' : 'none';
      rankBtn.textContent = show ? '收起排行 ▴' : '羁绊排行 ▾';
      if (!show) return;
      const list = getBondRanking();
      if (!list.length) { rankBox.innerHTML = '<div class="sum-muted">暂无聊过的角色</div>'; return; }
      rankBox.innerHTML = '';
      list.forEach((item, idx) => {
        const card = doc.createElement('div');
        card.className = 'sum-av-card' + (bond && bond.avatar === item.avatar ? ' active' : '');
        const statText = item.exact
          ? `相伴${item.days}天 · ${item.floors}楼 · ${(item.words / 10000).toFixed(2)}万字`
          : `相伴${item.days}天 · 约${(item.words / 10000).toFixed(2)}万字`;
        card.innerHTML = `<span class="sum-rank-num ${idx < 3 ? 'top' : ''}">${idx + 1}</span><img src="${getCharAvatarUrl(item.avatar)}" onerror="this.src='${getCharFallbackUrl(item.avatar)}'"><div class="sum-av-info"><div style="display:flex;align-items:center;gap:5px;"><span class="sum-av-name"></span><span class="sum-bond-lv" style="font-size:10px;">${item.lv}</span></div><div class="sum-av-sub">${statText}</div></div>`;
        card.querySelector('.sum-av-name').textContent = item.name;
        card.onclick = async () => { if (await switchChar(-1, item.avatar)) ov.remove(); };
        rankBox.appendChild(card);
      });
    };

    if (bond) {
      const wbSel = doc.getElementById('kr_wb_bind_sel');
      wbSel.innerHTML = '<option value="">（不绑定世界书）</option>';
      getWorldbookList().forEach(w => { const o = doc.createElement('option'); o.value = w; o.textContent = w; if (w === curWbName) o.selected = true; wbSel.appendChild(o); });
      doc.getElementById('kr_wb_bind_btn').onclick = () => bindWorldbookToChar(wbSel.value);
      doc.getElementById('kr_wb_open_btn').onclick = () => {
        const target = wbSel.value || getCharWorldbook(bond.ch);
        if (!target) return toast('请先选择一本世界书', 'warning');
        ov.remove(); openWorldbookInST(target);
      };
      doc.getElementById('kr_purge_char_btn').onclick = () => purgeCurrentCharacter();
    }

    // 角色头像卡
    recordCurrentChar();
    const recWrap = doc.getElementById('kr_recent_chars'), recList = loadRecentChars();
    if (!recList.length) recWrap.innerHTML = '<span style="font-size:11.5px;color:#9CA3AF;">聊过角色后会自动出现在这里</span>';
    else recList.forEach(rc => {
      const p = doc.createElement('div');
      p.className = 'sum-av-pill' + (c && c.name2 === rc.name ? ' active' : '');
      p.innerHTML = `<img src="${getCharAvatarUrl(rc.avatar)}" onerror="this.src='${getCharFallbackUrl(rc.avatar)}'"><span></span>`;
      p.querySelector('span').textContent = rc.name;
      p.onclick = async () => { if (await switchChar(rc.id, rc.avatar)) ov.remove(); };
      recWrap.appendChild(p);
    });

    const allChars = (c && Array.isArray(c.characters)) ? c.characters : [];
    doc.getElementById('kr_char_cnt').textContent = `共 ${allChars.length} 个`;
    function renderCharList(kw = '') {
      const wrap = doc.getElementById('kr_all_chars_list'), k = kw.trim().toLowerCase(); wrap.innerHTML = '';
      const matched = allChars.map((ch, idx) => ({ ch, idx })).filter(({ ch }) => {
        if (!ch || !ch.name) return false;
        if (!k) return true;
        return ch.name.toLowerCase().includes(k) || (ch.data?.creator_notes || ch.description || '').toLowerCase().includes(k);
      });
      if (!matched.length) { wrap.innerHTML = '<div class="sum-muted">无匹配角色</div>'; return; }
      matched.slice(0, 80).forEach(({ ch, idx }) => {
        const card = doc.createElement('div');
        card.className = 'sum-av-card' + (String(c.characterId) === String(idx) ? ' active' : '');
        const sub = (ch.data?.creator_notes || ch.description || ch.first_mes || '点击切换').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        card.innerHTML = `<img src="${getCharAvatarUrl(ch.avatar)}" onerror="this.src='${getCharFallbackUrl(ch.avatar)}'"><div class="sum-av-info"><div class="sum-av-name"></div><div class="sum-av-sub"></div></div>`;
        card.querySelector('.sum-av-name').textContent = ch.name; card.querySelector('.sum-av-sub').textContent = sub;
        card.onclick = async () => { if (await switchChar(idx, ch.avatar)) ov.remove(); };
        wrap.appendChild(card);
      });
    }
    renderCharList(''); doc.getElementById('kr_char_search').oninput = e => renderCharList(e.target.value);

    // 人设
    const pList = getPersonasList(), pWrap = doc.getElementById('kr_persona_list');
    doc.getElementById('kr_persona_cnt').textContent = `共 ${pList.length} 个`;
    if (!pList.length) pWrap.innerHTML = '<div class="sum-muted">未检测到人设</div>';
    else pList.forEach(p => {
      const card = doc.createElement('div'); card.className = 'sum-av-card' + (p.active ? ' active' : '');
      card.innerHTML = `<img src="/User Avatars/${encodeURIComponent(p.avatar)}" onerror="this.style.visibility='hidden'"><div class="sum-av-info"><div class="sum-av-name"></div><div class="sum-av-sub"></div></div>`;
      card.querySelector('.sum-av-name').textContent = p.name; card.querySelector('.sum-av-sub').textContent = (p.desc || '点击切换人设').replace(/\s+/g, ' ').trim();
      card.onclick = () => { if (switchPersona(p.avatar, p.name)) ov.remove(); };
      pWrap.appendChild(card);
    });

    // 主题与 CSS
    const nThemeSel = doc.getElementById('kr_native_theme_sel'), stThemeEl = doc.getElementById('themes');
    if (stThemeEl?.options?.length) {
      Array.from(stThemeEl.options).forEach(opt => { const o = doc.createElement('option'); o.value = opt.value; o.textContent = opt.textContent; if (opt.selected) o.selected = true; nThemeSel.appendChild(o); });
      nThemeSel.onchange = () => { setNativeVal(stThemeEl, nThemeSel.value); toast(`已切主题：${nThemeSel.options[nThemeSel.selectedIndex].textContent}`); };
    } else nThemeSel.innerHTML = '<option>未检测到原生主题</option>';
    const themeSel = doc.getElementById('kr_theme_select');
    async function renderThemes() {
      themes = await kvGet(K.CSS_THEMES, []); const act = lsGet(K.ACTIVE_THEME) || '';
      themeSel.innerHTML = '<option value="">（无附加 CSS）</option>';
      themes.forEach(t => { const o = doc.createElement('option'); o.value = t.id; o.textContent = t.name; if (t.id === act) o.selected = true; themeSel.appendChild(o); });
    }
    renderThemes();
    doc.getElementById('kr_theme_apply').onclick = () => {
      const id = themeSel.value; lsSet(K.ACTIVE_THEME, id);
      if (!id) { applyThemeCSS(''); return toast('已关闭附加 CSS', 'info'); }
      const f = themes.find(x => x.id === id); if (f) { applyThemeCSS(f.css); toast(`已应用：${f.name}`); }
    };
    doc.getElementById('kr_theme_del').onclick = async () => {
      const id = themeSel.value; if (!id) return; const i = themes.findIndex(x => x.id === id); if (i === -1) return;
      themes.splice(i, 1); await kvSet(K.CSS_THEMES, themes);
      if (lsGet(K.ACTIVE_THEME) === id) { lsSet(K.ACTIVE_THEME, ''); applyThemeCSS(''); }
      await renderThemes(); toast('已删除美化方案', 'info');
    };
    doc.getElementById('kr_theme_clear_all').onclick = async () => { clearAllBeautify(); await renderThemes(); };
    doc.getElementById('kr_theme_restore_bak').onclick = () => {
      const bak = lsGet(K.NATIVE_CSS_BAK); if (!bak) return toast('无备份 CSS', 'info');
      setNativeVal(doc.getElementById('customCSS'), bak);
      if (doc.getElementById('custom_style')) doc.getElementById('custom_style').textContent = bak;
      toast('已恢复原 CSS');
    };
    doc.getElementById('kr_theme_toggle_add').onclick = () => { const f = doc.getElementById('kr_theme_form'); f.style.display = f.style.display === 'none' ? 'flex' : 'none'; };
    doc.getElementById('kr_theme_read_native').onclick = () => {
      const v = doc.getElementById('customCSS')?.value || '';
      if (v) { doc.getElementById('kr_theme_css').value = v; toast('已读取当前 CSS', 'info'); } else toast('当前无自定义 CSS', 'info');
    };
    doc.getElementById('kr_theme_save').onclick = async () => {
      const name = doc.getElementById('kr_theme_name').value.trim(), css = doc.getElementById('kr_theme_css').value.trim();
      if (!name || !css) return toast('请填全名称和 CSS', 'warning');
      const arr = await kvGet(K.CSS_THEMES, []), id = String(Date.now());
      arr.push({ id, name, css }); await kvSet(K.CSS_THEMES, arr);
      lsSet(K.ACTIVE_THEME, id); applyThemeCSS(css); await renderThemes();
      doc.getElementById('kr_theme_form').style.display = 'none'; toast(`已保存并应用：${name}`);
    };

    // === 2. 接口 ===
    const pSel = doc.getElementById('kr_preset_select'), stP = doc.getElementById('settings_preset_openai');
    if (stP?.options?.length) {
      Array.from(stP.options).forEach(opt => { const o = doc.createElement('option'); o.value = opt.value; o.textContent = opt.textContent; if (opt.selected) o.selected = true; pSel.appendChild(o); });
      pSel.onchange = () => { setNativeVal(stP, pSel.value); toast(`已切预设：${pSel.options[pSel.selectedIndex].textContent}`); };
    } else pSel.innerHTML = '<option>未检测到预设</option>';

    const sSel = doc.getElementById('kr_site_select'), mSel = doc.getElementById('kr_model_select');
    function fillModels(site, pref = '') { mSel.innerHTML = ''; (site?.models || []).forEach(m => { const o = doc.createElement('option'); o.value = m; o.textContent = m; if (m === pref) o.selected = true; mSel.appendChild(o); }); }
    async function renderSites() {
      sites = await kvGet(K.API_SITES, []);
      doc.getElementById('kr_api_empty').style.display = sites.length ? 'none' : 'block';
      doc.getElementById('kr_api_selector_wrap').style.display = sites.length ? 'flex' : 'none';
      if (!sites.length) return;
      const [aid, am] = (lsGet(K.ACTIVE_API) || '').split('::');
      sSel.innerHTML = ''; let sel = sites[0];
      sites.forEach(s => { const o = doc.createElement('option'); o.value = s.id; o.textContent = `${s.name} (${(s.models || []).length})`; if (s.id === aid) { o.selected = true; sel = s; } sSel.appendChild(o); });
      fillModels(sel, sel.id === aid ? am : '');
    }
    renderSites();
    sSel.onchange = () => fillModels(sites.find(x => x.id === sSel.value));
    mSel.onchange = () => { const s = sites.find(x => x.id === sSel.value); if (s && mSel.value) applySiteModel(s, mSel.value); };
    doc.getElementById('kr_api_apply_btn').onclick = () => { const s = sites.find(x => x.id === sSel.value); if (s && mSel.value) applySiteModel(s, mSel.value); };
    doc.getElementById('kr_site_ping').onclick = async () => {
      const s = sites.find(x => x.id === sSel.value); if (!s) return;
      const b = doc.getElementById('kr_site_ping'); b.textContent = '...';
      try { const t0 = performance.now(); await fetchModels(s.url, s.key); const ms = Math.round(performance.now() - t0); b.textContent = `${ms}ms`; toast(`${s.name}：${ms}ms`); }
      catch (e) { b.textContent = '超时'; toast('测速失败', 'error'); }
    };
    doc.getElementById('kr_site_del_cur').onclick = async () => {
      const i = sites.findIndex(x => x.id === sSel.value); if (i === -1) return;
      sites.splice(i, 1); await kvSet(K.API_SITES, sites); await renderSites(); toast('已删除站子', 'info');
    };
    function renderChecks(kw = '') {
      const w = doc.getElementById('kr_model_checklist'), k = kw.trim().toLowerCase();
      const arr = k ? fetchedModels.filter(m => m.toLowerCase().includes(k)) : fetchedModels;
      w.innerHTML = arr.length ? '' : '<div class="sum-muted">无匹配</div>';
      arr.forEach(m => {
        const l = doc.createElement('label'); l.className = 'sum-check-row';
        l.innerHTML = `<input type="checkbox" ${selModels.has(m) ? 'checked' : ''} style="margin:0;"><span style="word-break:break-all;">${m}</span>`;
        l.querySelector('input').onchange = e => { if (e.target.checked) selModels.add(m); else selModels.delete(m); doc.getElementById('kr_model_sel_cnt').textContent = `已选 ${selModels.size}`; };
        w.appendChild(l);
      });
    }
    doc.getElementById('kr_api_toggle_add').onclick = () => { const f = doc.getElementById('kr_api_form'); f.style.display = f.style.display === 'none' ? 'flex' : 'none'; };
    doc.getElementById('kr_api_read_cur').onclick = () => {
      doc.getElementById('kr_api_url').value = doc.getElementById('custom_api_url_text')?.value || '';
      doc.getElementById('kr_api_key').value = doc.getElementById('api_key_custom')?.value || '';
      doc.getElementById('kr_api_manual_models').value = doc.getElementById('custom_model_id')?.value || '';
      toast('已读取当前配置', 'info');
    };
    doc.getElementById('kr_api_fetch').onclick = async () => {
      const b = doc.getElementById('kr_api_fetch'); b.textContent = '拉取中...';
      try {
        fetchedModels = await fetchModels(doc.getElementById('kr_api_url').value, doc.getElementById('kr_api_key').value);
        selModels = new Set(); doc.getElementById('kr_model_picker').style.display = 'flex';
        doc.getElementById('kr_model_sel_cnt').textContent = '已选 0'; renderChecks(''); toast(`共 ${fetchedModels.length} 个模型`);
      } catch (e) { toast('拉取失败：' + e.message, 'error'); } finally { b.textContent = '拉取该站模型列表'; }
    };
    doc.getElementById('kr_model_search').oninput = e => renderChecks(e.target.value);
    doc.getElementById('kr_api_save').onclick = async () => {
      const name = doc.getElementById('kr_api_name').value.trim(), url = doc.getElementById('kr_api_url').value.trim(), key = doc.getElementById('kr_api_key').value.trim();
      const man = doc.getElementById('kr_api_manual_models').value.trim().split(/[,，\n]/).map(x => x.trim()).filter(Boolean);
      const ms = Array.from(new Set([...Array.from(selModels), ...man]));
      if (!name || !url || !ms.length) return toast('请填全名称、URL与模型', 'warning');
      const arr = await kvGet(K.API_SITES, []); arr.push({ id: String(Date.now()), name, url, key, models: ms });
      await kvSet(K.API_SITES, arr); await renderSites();
      doc.getElementById('kr_api_form').style.display = 'none'; toast(`已保存：${name}`);
    };
    doc.getElementById('kr_bal_query').onclick = async () => {
      const b = doc.getElementById('kr_bal_query'), s = sites.find(x => x.id === sSel.value); b.textContent = '查询中...';
      try {
        const res = await fetchBal(s ? s.url : doc.getElementById('custom_api_url_text')?.value, s ? s.key : doc.getElementById('api_key_custom')?.value);
        lsSet(K.BAL_CACHE, JSON.stringify(res)); const d = fmtBal(res, loadBill());
        doc.getElementById('kr_bal_title').textContent = d.t; doc.getElementById('kr_bal_remain').textContent = d.v; doc.getElementById('kr_bal_sub').textContent = d.s;
      } catch (e) { doc.getElementById('kr_bal_remain').textContent = '不支持'; doc.getElementById('kr_bal_sub').textContent = e.message; }
      finally { b.textContent = '查余额'; }
    };
    doc.getElementById('kr_bill_save').onclick = () => {
      const b = loadBill(); b.inPrice = parseFloat(doc.getElementById('kr_bill_in').value) || 0; b.outPrice = parseFloat(doc.getElementById('kr_bill_out').value) || 0;
      lsSet(K.BILLING, JSON.stringify(b)); toast('单价已保存');
    };
    doc.getElementById('kr_bill_reset').onclick = () => {
      const b = loadBill(); b.todayIn = 0; b.todayOut = 0; b.todayCost = 0; lsSet(K.BILLING, JSON.stringify(b));
      doc.getElementById('kr_bill_today').textContent = `${b.currency}0.000`; doc.getElementById('kr_bill_today_tok').textContent = '入0.0k / 出0.0k';
    };

    // === 3. 阅读 ===
    doc.getElementById('kr_withdraw_btn').onclick = async () => {
      const st = doc.getElementById('mes_stop'); if (st && win.getComputedStyle(st).display !== 'none') st.click();
      const cx = getCtx(); if (!cx?.chat?.length) return;
      let txt = '';
      if (!cx.chat[cx.chat.length - 1].is_user && cx.chat.length >= 2 && cx.chat[cx.chat.length - 2].is_user) { cx.chat.pop(); txt = cx.chat.pop().mes || ''; }
      else if (cx.chat[cx.chat.length - 1].is_user) txt = cx.chat.pop().mes || '';
      else return toast('最后一楼不是你的消息', 'info');
      await cx.saveChat(); if (cx.reloadCurrentChat) await cx.reloadCurrentChat();
      const ta = doc.getElementById('send_textarea'); if (ta && txt) { setNativeVal(ta, txt); ta.focus(); }
      ov.remove(); toast('已撤回并放回输入框');
    };
    doc.getElementById('kr_scroll_bottom').onclick = () => {
      const el = doc.getElementById('chat'); if (el) { isScrollingUp = false; userLockScrollTop = null; el.scrollTop = el.scrollHeight; }
      ov.remove();
    };
    doc.getElementById('kr_jump_go').onclick = () => {
      const i = parseInt(doc.getElementById('kr_jump_num').value, 10), cx = getCtx();
      if (isNaN(i) || !cx?.chat || i < 0 || i >= cx.chat.length) return toast('楼层超出范围', 'warning');
      const d = doc.querySelector(`#chat .mes[mesid="${i}"]`);
      if (d) { isScrollingUp = true; d.scrollIntoView({ behavior: 'smooth', block: 'center' }); ov.remove(); }
      else { const pv = doc.getElementById('kr_jump_preview'); pv.style.display = 'block'; pv.value = `【#${i} ${cx.chat[i].name || ''}】\n${(cx.chat[i].mes || '').replace(/<[^>]+>/g, '').trim()}`; }
    };
    function renderHidden() {
      const v = doc.getElementById('kr_hidden_viewer'), cx = getCtx(); if (!cx?.chat) return;
      const list = []; cx.chat.forEach((m, i) => { if (m && m.is_system) list.push({ i, m }); });
      if (!list.length) { v.innerHTML = '<div class="sum-muted">没有已隐藏的楼层</div>'; return; }
      v.innerHTML = '';
      list.forEach(({ i, m }) => {
        const it = doc.createElement('div'); it.className = 'sum-hidden-item';
        it.innerHTML = `<div class="sum-hidden-item-head"><span>#${i} ${m.name || ''}</span><button class="sum-btn-link kr-uh" style="color:#111827;">取消隐藏</button></div><div class="sum-hidden-item-text"></div>`;
        it.querySelector('.sum-hidden-item-text').textContent = (m.mes || '').replace(/<[^>]+>/g, '').trim() || '（空）';
        it.querySelector('.kr-uh').onclick = async () => {
          cx.chat[i].is_system = false; doc.querySelector(`#chat .mes[mesid="${i}"]`)?.setAttribute('is_system', 'false');
          await cx.saveChat(); doc.getElementById('kr_hide_status').textContent = hiddenStatusText(); renderHidden();
        };
        v.appendChild(it);
      });
    }
    async function setHide(hide) {
      const cx = getCtx(); if (!cx?.chat?.length) return;
      const s = Math.max(0, parseInt(doc.getElementById('kr_hide_s').value, 10) || 0), e = Math.min(cx.chat.length - 1, parseInt(doc.getElementById('kr_hide_e').value, 10) || 0);
      if (s > e) return toast('区间无效', 'warning');
      for (let i = s; i <= e; i++) if (cx.chat[i]) { cx.chat[i].is_system = hide; doc.querySelector(`#chat .mes[mesid="${i}"]`)?.setAttribute('is_system', hide ? 'true' : 'false'); }
      await cx.saveChat(); doc.getElementById('kr_hide_status').textContent = hiddenStatusText();
      if (doc.getElementById('kr_hidden_viewer').style.display !== 'none') renderHidden();
      toast(`${hide ? '已隐藏' : '已取消隐藏'} ${s}-${e} 楼`);
    }
    doc.getElementById('kr_hide_run').onclick = () => setHide(true);
    doc.getElementById('kr_unhide_run').onclick = () => setHide(false);
    doc.getElementById('kr_view_hidden_btn').onclick = () => {
      const v = doc.getElementById('kr_hidden_viewer'), show = v.style.display === 'none';
      v.style.display = show ? 'flex' : 'none';
      doc.getElementById('kr_view_hidden_btn').textContent = show ? '收起已隐藏楼层' : '展开查看已隐藏楼层原文';
      if (show) renderHidden();
    };
    doc.querySelectorAll('#kr_mask_style_chips .sum-chip').forEach(ch => {
      ch.onclick = () => {
        maskStyle = ch.dataset.style; lsSet(K.MASK_STYLE, maskStyle); doc.body.dataset.krMaskStyle = maskStyle;
        doc.querySelectorAll('#kr_mask_style_chips .sum-chip').forEach(x => x.classList.remove('active')); ch.classList.add('active');
      };
    });
    doc.getElementById('kr_select_mask_pill').onclick = function () {
      selectMask = !selectMask; this.classList.toggle('on', selectMask); lsSet(K.MASK_SEL, selectMask ? '1' : '0');
      if (!selectMask) { const b = doc.getElementById('kr_float_mask_btn'); if (b) b.style.display = 'none'; }
    };
    doc.getElementById('kr_mask_save').onclick = () => {
      lsSet(K.MASK_WORDS, doc.getElementById('kr_mask_words').value.trim());
      doc.querySelectorAll('#chat .mes_text').forEach(el => delete el.dataset.krMasked); applyKeywordMasks(); toast('已应用关键词打码');
    };

    // === 4. 守护 + 防误刷新 + 纯文字模式 + 4种悬浮球 + 自定义符号条 + 分类正则 ===
    doc.getElementById('kr_float_pill').onclick = function () { floatBallOn = !floatBallOn; this.classList.toggle('on', floatBallOn); lsSet(K.FLOAT_SHOW, floatBallOn ? '1' : '0'); createOrUpdateFloatBall(); };
    const ballImgFile = doc.getElementById('kr_ball_img_file');
    doc.querySelectorAll('#kr_ball_style_chips .sum-chip').forEach(ch => {
      ch.onclick = () => {
        const st = ch.dataset.bstyle;
        if (st === 'img') { ballImgFile.click(); return; }
        floatBallStyle = st; lsSet(K.FLOAT_STYLE, st);
        doc.querySelectorAll('#kr_ball_style_chips .sum-chip').forEach(x => x.classList.remove('active'));
        ch.classList.add('active');
        createOrUpdateFloatBall();
        toast(`悬浮球：${ch.textContent}`);
      };
    });
    ballImgFile.onchange = (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const cv = doc.createElement('canvas'); cv.width = 120; cv.height = 120;
          const ctx2d = cv.getContext('2d');
          const minS = Math.min(img.width, img.height);
          ctx2d.drawImage(img, (img.width - minS) / 2, (img.height - minS) / 2, minS, minS, 0, 0, 120, 120);
          lsSet(K.FLOAT_IMG, cv.toDataURL('image/jpeg', 0.85));
          floatBallStyle = 'img'; lsSet(K.FLOAT_STYLE, 'img');
          doc.querySelectorAll('#kr_ball_style_chips .sum-chip').forEach(x => x.classList.toggle('active', x.dataset.bstyle === 'img'));
          createOrUpdateFloatBall();
          toast('已更换自定义悬浮球图片');
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(f);
    };

    doc.getElementById('kr_preload_pill').onclick = function () {
      preventReload = !preventReload;
      this.classList.toggle('on', preventReload);
      lsSet(K.PREVENT_RELOAD, preventReload ? '1' : '0');
      applyPreventReload(preventReload);
      toast(preventReload ? '已开启防误刷新拦截' : '已关闭防误刷新拦截', preventReload ? 'success' : 'info');
    };
    doc.getElementById('kr_textonly_pill').onclick = function () {
      textOnlyOn = !textOnlyOn;
      this.classList.toggle('on', textOnlyOn);
      lsSet(K.TEXT_ONLY, textOnlyOn ? '1' : '0');
      applyTextOnlyCSS(textOnlyOn);
      toast(textOnlyOn ? '已开启纯文字极速模式' : '已恢复图文显示', textOnlyOn ? 'success' : 'info');
    };
    doc.getElementById('kr_ac_pill').onclick = function () { antiCrash = !antiCrash; this.classList.toggle('on', antiCrash); lsSet(K.ANTICRASH, antiCrash ? '1' : '0'); applyAntiCrashCSS(antiCrash); if (antiCrash && keepDomCount > 0) pruneDOM(keepDomCount); };
    doc.getElementById('kr_keep_dom_save').onclick = () => {
      keepDomCount = Math.max(0, parseInt(doc.getElementById('kr_keep_dom_input').value, 10) || 0);
      lsSet(K.KEEP_DOM, String(keepDomCount));
      toast(keepDomCount === 0 ? '已设为不卸载，可自由往上翻看' : `已设为保留最新 ${keepDomCount} 楼`);
    };
    doc.getElementById('kr_noscroll_pill').onclick = function () { noAutoScroll = !noAutoScroll; this.classList.toggle('on', noAutoScroll); lsSet(K.NO_SCROLL, noAutoScroll ? '1' : '0'); };
    doc.getElementById('kr_ka_pill').onclick = async function () { keepAlive = !keepAlive; this.classList.toggle('on', keepAlive); if (keepAlive) { await reqWL(); startHB(); } else { await relWL(); if (hbTimer) win.clearInterval(hbTimer); } };

    doc.getElementById('kr_symbar_pill').onclick = function () { symBarOn = !symBarOn; this.classList.toggle('on', symBarOn); lsSet(K.SYM_BAR, symBarOn ? '1' : '0'); createOrUpdateSymBar(true); };
    doc.getElementById('kr_sym_save').onclick = () => {
      lsSet(K.SYM_LIST, doc.getElementById('kr_sym_input').value.trim());
      createOrUpdateSymBar(true); toast('自定义符号条已更新');
    };
    doc.getElementById('kr_sym_reset').onclick = () => {
      lsSet(K.SYM_LIST, DEFAULT_SYMS); doc.getElementById('kr_sym_input').value = DEFAULT_SYMS;
      createOrUpdateSymBar(true); toast('已恢复默认符号条', 'info');
    };

    const rxCats = getCategorizedRegex();
    function renderRegexList(cat) {
      lastRegexTab = cat;
      doc.querySelectorAll('#kr_rx_seg .sum-subtab').forEach(t => t.classList.toggle('active', t.dataset.rx === cat));
      const list = rxCats[cat] || [], wrap = doc.getElementById('kr_regex_list');
      doc.getElementById('kr_regex_cnt').textContent = `全局${rxCats.global.length} · 角色${rxCats.char.length} · 预设${rxCats.preset.length}`;
      if (!list.length) {
        wrap.innerHTML = `<div class="sum-muted">${cat === 'char' ? '当前角色卡无局部正则' : (cat === 'preset' ? '当前预设无局部正则' : '未检测到全局正则')}</div>`;
        return;
      }
      wrap.innerHTML = '';
      list.forEach(r => {
        if (!r) return;
        const row = doc.createElement('div'); row.className = 'sum-list-row';
        row.innerHTML = `<div style="min-width:0;flex:1;"><div class="sum-r-title" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></div></div><div class="sum-switch ${!r.disabled ? 'on' : ''}"></div>`;
        row.querySelector('.sum-r-title').textContent = r.scriptName || '未命名正则';
        row.querySelector('.sum-switch').onclick = async function () {
          r.disabled = !r.disabled; this.classList.toggle('on', !r.disabled);
          if (cat === 'char') await saveCharRegex(rxCats.ch, list);
          else if (c && typeof c.saveSettingsDebounced === 'function') c.saveSettingsDebounced();
          toast(`${r.scriptName || '正则'}：${r.disabled ? '已关闭' : '已开启'}`, r.disabled ? 'info' : 'success');
        };
        wrap.appendChild(row);
      });
    }
    doc.querySelectorAll('#kr_rx_seg .sum-subtab').forEach(t => { t.onclick = () => renderRegexList(t.dataset.rx); });
    renderRegexList(lastRegexTab);

    doc.getElementById('kr_deep_clean').onclick = async () => {
      const rm = pruneDOM(3);
      try { if (win.caches?.keys) for (const k of await win.caches.keys()) await win.caches.delete(k); } catch (e) {}
      doc.getElementById('kr_dom_badge').textContent = `当前渲染 ${doc.querySelectorAll('#chat .mes').length} 楼`;
      toast(`已卸载 ${rm} 楼缓存`);
    };

    // 安全深度瘦身（先只读扫描，确认后再清理废稿残留与旧思维链，绝对保记忆）
    doc.getElementById('kr_clean_swipes').onclick = async () => {
      const cx = getCtx(); if (!cx?.chat?.length) return;
      const keepRecent = 20;
      const endIdx = Math.max(0, cx.chat.length - keepRecent);
      let swipeBytes = 0, thinkBytes = 0, swipeCnt = 0, thinkCnt = 0;

      for (let i = 0; i < endIdx; i++) {
        const m = cx.chat[i]; if (!m) continue;
        if (Array.isArray(m.swipes) && m.swipes.length > 1) {
          swipeCnt += m.swipes.length - 1;
          swipeBytes += JSON.stringify(m.swipes).length - (m.mes || '').length;
        }
        if (Array.isArray(m.swipe_info) && m.swipe_info.length > 1) {
          swipeBytes += JSON.stringify(m.swipe_info).length;
        }
        if (m.mes && /<think>[\s\S]*?<\/think>/i.test(m.mes)) {
          const matched = m.mes.match(/<think>[\s\S]*?<\/think>/gi) || [];
          matched.forEach(t => { thinkBytes += t.length; thinkCnt++; });
        }
      }

      const mb = ((swipeBytes + thinkBytes) / 1048576).toFixed(1);
      if (swipeCnt === 0 && thinkCnt === 0 && swipeBytes < 10240) {
        return toast('没有可清理的废稿残留或旧思维链', 'info');
      }

      const ok = win.confirm(
        `【安全深度瘦身扫描结果】\n` +
        `• 废稿及残留元数据：约 ${(swipeBytes / 1048576).toFixed(1)} MB\n` +
        `• 旧楼层思维链 (${thinkCnt}段)：约 ${(thinkBytes / 1048576).toFixed(1)} MB\n` +
        `• 预计可释放：约 ${mb} MB\n\n` +
        `※ 仅清理最新 ${keepRecent} 楼之前的废稿残留与思维链，绝对不碰正文与任何记忆总结。确定清理吗？`
      );
      if (!ok) return;

      for (let i = 0; i < endIdx; i++) {
        const m = cx.chat[i]; if (!m) continue;
        const sid = m.swipe_id || 0;
        if (Array.isArray(m.swipes) && m.swipes.length > 1) {
          m.swipes = [m.mes]; m.swipe_id = 0;
        }
        if (Array.isArray(m.swipe_info) && m.swipe_info.length > 1) {
          m.swipe_info = m.swipe_info[sid] ? [m.swipe_info[sid]] : [];
        }
        if (m.mes && /<think>[\s\S]*?<\/think>/i.test(m.mes)) {
          m.mes = m.mes.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        }
      }
      await cx.saveChat();
      toast(`安全瘦身完成，释放约 ${mb} MB（记忆完好）`);
    };

    // === 5. 备份 + 配置导入导出 ===
    doc.getElementById('kr_cfg_export').onclick = async () => {
      const payload = {
        ver: '12.0', date: todayStr(),
        apiSites: await kvGet(K.API_SITES, []),
        cssThemes: await kvGet(K.CSS_THEMES, []),
        maskWords: lsGet(K.MASK_WORDS) || '',
        maskStyle: lsGet(K.MASK_STYLE) || 'blur',
        keepDom: lsGet(K.KEEP_DOM) || '25',
        billing: lsGet(K.BILLING) || '',
        bondMap: lsGet(K.BOND_MAP) || '{}',
        onlineHist: lsGet(K.ONLINE_HIST) || '{}',
        recentChars: lsGet(K.RECENT_CHARS) || '[]',
        symList: lsGet(K.SYM_LIST) ?? DEFAULT_SYMS,
        floatStyle: floatBallStyle,
        textOnly: textOnlyOn,
        preventReload: preventReload
      };
      triggerDL([JSON.stringify(payload, null, 2)], `Sum工具箱配置_${todayStr()}.json`, 'application/json;charset=utf-8');
      toast('已导出工具箱全部配置');
    };
    const cfgFile = doc.getElementById('kr_cfg_file');
    doc.getElementById('kr_cfg_import').onclick = () => cfgFile.click();
    cfgFile.onchange = async (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        if (Array.isArray(data.apiSites)) await kvSet(K.API_SITES, data.apiSites);
        if (Array.isArray(data.cssThemes)) await kvSet(K.CSS_THEMES, data.cssThemes);
        if (data.maskWords !== undefined) lsSet(K.MASK_WORDS, data.maskWords);
        if (data.maskStyle) lsSet(K.MASK_STYLE, data.maskStyle);
        if (data.keepDom !== undefined) { lsSet(K.KEEP_DOM, String(data.keepDom)); keepDomCount = parseInt(data.keepDom, 10) || 0; }
        if (data.billing) lsSet(K.BILLING, data.billing);
        if (data.bondMap) lsSet(K.BOND_MAP, data.bondMap);
        if (data.onlineHist) lsSet(K.ONLINE_HIST, data.onlineHist);
        if (data.recentChars) lsSet(K.RECENT_CHARS, data.recentChars);
        if (data.symList !== undefined) { lsSet(K.SYM_LIST, data.symList); createOrUpdateSymBar(true); }
        if (data.floatStyle) { floatBallStyle = data.floatStyle; lsSet(K.FLOAT_STYLE, data.floatStyle); createOrUpdateFloatBall(); }
        if (data.textOnly !== undefined) { textOnlyOn = !!data.textOnly; lsSet(K.TEXT_ONLY, textOnlyOn ? '1' : '0'); applyTextOnlyCSS(textOnlyOn); }
        if (data.preventReload !== undefined) { preventReload = !!data.preventReload; lsSet(K.PREVENT_RELOAD, preventReload ? '1' : '0'); applyPreventReload(preventReload); }
        toast('配置导入成功，正在刷新面板'); openModal();
      } catch (err) { toast('导入失败：文件格式错误', 'error'); }
    };

    async function renderSnaps() {
      const el = doc.getElementById('kr_vault_list'), items = await listSnaps();
      if (!items.length) { el.innerHTML = '<div class="sum-muted">暂无快照</div>'; return; }
      el.innerHTML = '';
      items.forEach(r => {
        const row = doc.createElement('div'); row.className = 'sum-snap-item';
        row.innerHTML = `<div style="min-width:0;flex:1;"><div style="font-size:12.5px;font-weight:500;">${r.charName} · ${r.count}楼</div><div style="font-size:11px;color:#9CA3AF;">${r.timeStr}</div></div><button class="sum-btn sum-btn-soft sum-btn-sm kr-ve">导出</button><button class="sum-btn-link kr-vd" style="color:#9CA3AF;">✕</button>`;
        row.querySelector('.kr-ve').onclick = () => {
          const ch = [JSON.stringify({ user_name: r.userName, character_name: r.charName, create_date: todayStr(), chat_metadata: r.chat_metadata || {} }) + '\n'];
          r.chat.forEach(m => ch.push(JSON.stringify(m) + '\n'));
          triggerDL(ch, `${r.charName}_完整快照_${r.count}楼.jsonl`, 'application/x-ndjson;charset=utf-8');
        };
        row.querySelector('.kr-vd').onclick = async () => { await delSnap(r.id); renderSnaps(); };
        el.appendChild(row);
      });
    }
    renderSnaps();
    doc.getElementById('kr_vault_pill').onclick = function () { autoVault = !autoVault; this.classList.toggle('on', autoVault); lsSet(K.AUTOVAULT, autoVault ? '1' : '0'); };
    doc.getElementById('kr_vault_now').onclick = async () => { if (await saveSnap(false)) renderSnaps(); };
    doc.getElementById('kr_exp_jsonl').onclick = () => {
      const cx = getCtx(); if (!cx?.chat?.length) return;
      const header = {
        user_name: cx.name1 || 'User',
        character_name: cx.name2 || 'Char',
        create_date: todayStr(),
        chat_metadata: cx.chatMetadata || {}
      };
      const ch = [JSON.stringify(header) + '\n'];
      cx.chat.forEach(m => { if (m) ch.push(JSON.stringify(m) + '\n'); });
      triggerDL(ch, `${cx.name2 || 'Char'}_完整备份_${todayStr()}.jsonl`, 'application/x-ndjson;charset=utf-8');
      toast('已导出完整原版备份（含记忆与元数据）');
    };
    doc.getElementById('kr_exp_txt').onclick = () => {
      const cx = getCtx(); if (!cx?.chat?.length) return;
      const ch = [];
      cx.chat.forEach((m, i) => {
        if (!m?.mes) return;
        const cl = m.mes.replace(/<think>[\s\S]*?<\/think>|<details[\s\S]*?<\/details>|<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<[^>]+>/gi, '').trim();
        if (cl) ch.push(`【${m.name || '角色'}】(#${i})\n${cl}\n\n---\n\n`);
      });
      triggerDL(ch, `${cx.name2 || 'Char'}_纯文本_${todayStr()}.txt`, 'text/plain;charset=utf-8');
    };
  }

  // ========== 10. 入口注入 + 启动悬浮球与符号条 ==========
  function injectBtn() {
    const menu = doc.getElementById('extensionsMenu'); if (!menu || doc.getElementById('st_sum_tb_btn')) return;
    const btn = doc.createElement('div'); btn.id = 'st_sum_tb_btn';
    btn.className = 'list-group-item flex-container flexGap5'; btn.style.cursor = 'pointer';
    btn.innerHTML = `<div class="fa-solid fa-sliders extensionsMenuExtensionButton" style="color:#6B7280;"></div><span>Sum工具箱</span>`;
    btn.onclick = () => { openModal(); doc.getElementById('extensionsMenuButton')?.click(); };
    menu.appendChild(btn);
  }
  const t = win.setInterval(() => {
    if (doc.getElementById('extensionsMenu')) {
      injectBtn();
      createOrUpdateFloatBall();
      createOrUpdateSymBar();
      pinBoundWorldbookInNativeUI(true);
      win.clearInterval(t);
    }
  }, 500);
// ========== Sum工具箱 · 防崩溃抢救补丁 (v1.3 底层事件监听+避开灵动岛) ==========
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_rescue_patch_v13) return;
  win.__st_sum_rescue_patch_v13 = true;

  const K_RESCUE = 'st_sum_crash_rescue_v1';
  const lsGet = (k) => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };
  const lsDel = (k) => { try { win.localStorage.removeItem(k); } catch (e) {} };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;
  const toast = (m, t = 'success') => (win.toastr && win.toastr[t]) ? win.toastr[t](m, '崩溃抢救') : win.alert(m);

  lsSet('st_toolbox_autovault_v1', '0');
  lsSet('st_toolbox_prevent_reload_v1', '0');

  let lastSaveTs = 0;
  function saveDraftText(rawText) {
    if (!rawText || typeof rawText !== 'string') return;
    const clean = rawText.trim();
    if (clean.length < 10 || clean === '...') return;
    const cx = getCtx();
    lsSet(K_RESCUE, JSON.stringify({
      charName: (cx && cx.name2) ? cx.name2 : '',
      text: rawText,
      time: new Date().toTimeString().slice(0, 5)
    }));
  }

  // 1. 挂载酒馆底层流式与接收事件（实时抓取原始文本，零延迟）
  const hookTimer = win.setInterval(() => {
    const cx = getCtx();
    if (!cx || !cx.eventSource || !cx.event_types) return;
    win.clearInterval(hookTimer);

    const es = cx.eventSource, et = cx.event_types;
    // 流式输出中：每 600ms 存一次最新原文
    if (et.STREAM_TOKEN_RECEIVED) {
      es.on(et.STREAM_TOKEN_RECEIVED, (text) => {
        const now = Date.now();
        if (now - lastSaveTs < 600) return;
        lastSaveTs = now;
        saveDraftText(text);
      });
    }
    // 刚接收完回复、还没来得及写盘前：立刻存一份完整原文
    const onDone = () => {
      const c = getCtx();
      const last = c && Array.isArray(c.chat) ? c.chat[c.chat.length - 1] : null;
      if (last && !last.is_user && last.mes) saveDraftText(last.mes);
    };
    if (et.MESSAGE_RECEIVED) es.on(et.MESSAGE_RECEIVED, onDone);
    if (et.GENERATION_ENDED) es.on(et.GENERATION_ENDED, onDone);
  }, 800);

  // 2. 顶部抢救条（下移至 top:64px 避开灵动岛，智能覆盖 ... 空楼）
  function showRescueBar(saved) {
    if (doc.getElementById('st_sum_rescue_bar')) return;
    const bar = doc.createElement('div');
    bar.id = 'st_sum_rescue_bar';
    bar.style.cssText = 'position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:999999;background:#18181B;color:#FFF;padding:10px 14px;border-radius:14px;box-shadow:0 10px 28px rgba(0,0,0,.28);display:flex;align-items:center;gap:8px;max-width:92vw;font-size:12px;font-family:-apple-system,sans-serif;';
    bar.innerHTML = `
      <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">抢救到 ${saved.time} 未保存回复</span>
      <button id="sr_restore" style="background:#FFF;color:#111827;border:none;border-radius:8px;padding:5px 10px;font-size:11.5px;font-weight:600;cursor:pointer;flex:none;">补回</button>
      <button id="sr_copy" style="background:#3F3F46;color:#FFF;border:none;border-radius:8px;padding:5px 10px;font-size:11.5px;cursor:pointer;flex:none;">复制</button>
      <button id="sr_close" style="background:transparent;color:#A1A1AA;border:none;font-size:14px;cursor:pointer;padding:0 3px;flex:none;">✕</button>
    `;
    doc.body.appendChild(bar);

    doc.getElementById('sr_restore').onclick = async () => {
      const cx = getCtx();
      if (!cx || !Array.isArray(cx.chat)) return toast('请先进入对应角色聊天', 'warning');

      const last = cx.chat[cx.chat.length - 1];
      const lastTxt = (last && last.mes ? last.mes.trim() : '');
      if (last && !last.is_user && (!lastTxt || lastTxt === '...' || saved.text.startsWith(lastTxt))) {
        last.mes = saved.text;
        last.swipes = [saved.text];
        last.swipe_id = 0;
      } else {
        cx.chat.push({
          name: cx.name2 || saved.charName || 'Char',
          is_user: false,
          is_system: false,
          send_date: new Date().toLocaleString(),
          mes: saved.text,
          swipes: [saved.text],
          swipe_id: 0
        });
      }

      lsDel(K_RESCUE);
      bar.remove();
      try {
        await cx.saveChat();
        if (cx.reloadCurrentChat) await cx.reloadCurrentChat();
        toast('已无损补回（已自动覆盖空楼）');
      } catch (e) { toast('已写入末尾，请手动保存', 'info'); }
    };

    doc.getElementById('sr_copy').onclick = () => {
      try { win.navigator.clipboard.writeText(saved.text); toast('已复制到剪贴板'); }
      catch (e) { win.prompt('请手动全选复制：', saved.text); }
    };
    doc.getElementById('sr_close').onclick = () => { lsDel(K_RESCUE); bar.remove(); };
  }

  // 3. 启动检测
  const checkTimer = win.setInterval(() => {
    const cx = getCtx();
    if (!cx || !Array.isArray(cx.chat) || !cx.chat.length) return;
    win.clearInterval(checkTimer);
    toast('崩溃抢救补丁 v1.3 已就绪', 'info');

    const raw = lsGet(K_RESCUE);
    if (!raw) return;
    try {
      const saved = JSON.parse(raw);
      if (!saved || !saved.text) return lsDel(K_RESCUE);
      const last = cx.chat[cx.chat.length - 1];
      if (last && !last.is_user && last.mes && last.mes.trim().length >= saved.text.trim().length && last.mes.slice(0, 35) === saved.text.slice(0, 35)) {
        lsDel(K_RESCUE);
        return;
      }
      if (!saved.charName || saved.charName === cx.name2) showRescueBar(saved);
    } catch (e) { lsDel(K_RESCUE); }
  }, 1500);
})();
