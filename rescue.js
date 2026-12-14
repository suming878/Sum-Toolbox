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
