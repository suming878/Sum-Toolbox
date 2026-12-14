// ========== Sum工具箱 · 防崩溃抢救补丁 (v1.4 自动折叠/剥离思维链 + 避开灵动岛) ==========
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_rescue_patch_v14) return;
  win.__st_sum_rescue_patch_v14 = true;

  const K_RESCUE = 'st_sum_crash_rescue_v1';
  const lsGet = (k) => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };
  const lsDel = (k) => { try { win.localStorage.removeItem(k); } catch (e) {} };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;
  const toast = (m, t = 'success') => (win.toastr && win.toastr[t]) ? win.toastr[t](m, '崩溃抢救') : win.alert(m);

  lsSet('st_toolbox_autovault_v1', '0');
  lsSet('st_toolbox_prevent_reload_v1', '0');

  // 解析并分离思维链（兼容闭合与未闭合的 <think> / <thinking> / <thought>）
  function parseThinkContent(raw) {
    if (!raw || typeof raw !== 'string') return { reasoning: '', cleanMes: '', foldedMes: '' };
    let reasoning = '';
    let cleanMes = raw;

    // 1. 匹配已闭合的 <think>...</think>
    const closedReg = /<(think|thinking|thought)>([\s\S]*?)<\/\1>\s*/gi;
    cleanMes = cleanMes.replace(closedReg, (_, _tag, inner) => {
      if (inner && inner.trim()) reasoning += (reasoning ? '\n\n' : '') + inner.trim();
      return '';
    });

    // 2. 匹配流式崩溃时未闭合的 <think>...
    const openMatch = cleanMes.match(/<(think|thinking|thought)>([\s\S]*)$/i);
    if (openMatch) {
      const inner = (openMatch[2] || '').trim();
      if (inner) reasoning += (reasoning ? '\n\n' : '') + inner + '\n（思考途中崩溃中断）';
      cleanMes = cleanMes.slice(0, openMatch.index).trim();
    }

    cleanMes = cleanMes.trim();
    // 兜底：如果酒馆版本不支持 extra.reasoning 渲染，也可选择用 <details> 原生折叠
    const foldedMes = reasoning
      ? `<details class="mes_reasoning_details" style="margin-bottom:8px;opacity:0.85;font-size:0.9em;"><summary style="cursor:pointer;user-select:none;color:#888;">思考过程（点击展开）</summary><div style="padding:6px 10px;border-left:2px solid #ccc;margin-top:4px;white-space:pre-wrap;">${reasoning.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div></details>\n\n${cleanMes}`
      : cleanMes;

    return { reasoning, cleanMes: cleanMes || '（仅抢救到思考过程，正文尚未生成）', foldedMes };
  }

  let lastSaveTs = 0;
  function saveDraftText(rawText, extraReasoning = '') {
    if (!rawText || typeof rawText !== 'string') return;
    const clean = rawText.trim();
    if (clean.length < 10 || clean === '...') return;
    const cx = getCtx();
    lsSet(K_RESCUE, JSON.stringify({
      charName: (cx && cx.name2) ? cx.name2 : '',
      text: rawText,
      reasoning: extraReasoning || '',
      time: new Date().toTimeString().slice(0, 5)
    }));
  }

  // 1. 挂载酒馆底层流式与接收事件
  const hookTimer = win.setInterval(() => {
    const cx = getCtx();
    if (!cx || !cx.eventSource || !cx.event_types) return;
    win.clearInterval(hookTimer);

    const es = cx.eventSource, et = cx.event_types;
    if (et.STREAM_TOKEN_RECEIVED) {
      es.on(et.STREAM_TOKEN_RECEIVED, (text) => {
        const now = Date.now();
        if (now - lastSaveTs < 600) return;
        lastSaveTs = now;
        saveDraftText(text);
      });
    }
    const onDone = () => {
      const c = getCtx();
      const last = c && Array.isArray(c.chat) ? c.chat[c.chat.length - 1] : null;
      if (last && !last.is_user && last.mes) {
        saveDraftText(last.mes, last.extra && last.extra.reasoning ? last.extra.reasoning : '');
      }
    };
    if (et.MESSAGE_RECEIVED) es.on(et.MESSAGE_RECEIVED, onDone);
    if (et.GENERATION_ENDED) es.on(et.GENERATION_ENDED, onDone);
  }, 800);

  // 2. 顶部抢救条（自动折叠思维链 / 支持仅补正文）
  function showRescueBar(saved) {
    if (doc.getElementById('st_sum_rescue_bar')) return;
    const bar = doc.createElement('div');
    bar.id = 'st_sum_rescue_bar';
    bar.style.cssText = 'position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:999999;background:#18181B;color:#FFF;padding:10px 14px;border-radius:14px;box-shadow:0 10px 28px rgba(0,0,0,.28);display:flex;align-items:center;gap:7px;max-width:94vw;font-size:12px;font-family:-apple-system,sans-serif;';
    bar.innerHTML = `
      <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">抢救到 ${saved.time} 回复</span>
      <button id="sr_restore" style="background:#FFF;color:#111827;border:none;border-radius:8px;padding:5px 9px;font-size:11.5px;font-weight:600;cursor:pointer;flex:none;" title="自动把思维链收起折叠">折叠补回</button>
      <button id="sr_clean" style="background:#3F3F46;color:#FFF;border:none;border-radius:8px;padding:5px 9px;font-size:11.5px;cursor:pointer;flex:none;" title="彻底去掉思维链只留正文">仅正文</button>
      <button id="sr_copy" style="background:#27272A;color:#D4D4D8;border:none;border-radius:8px;padding:5px 8px;font-size:11.5px;cursor:pointer;flex:none;">复制</button>
      <button id="sr_close" style="background:transparent;color:#A1A1AA;border:none;font-size:14px;cursor:pointer;padding:0 3px;flex:none;">✕</button>
    `;
    doc.body.appendChild(bar);

    async function doRestore(stripThinkOnly) {
      const cx = getCtx();
      if (!cx || !Array.isArray(cx.chat)) return toast('请先进入对应角色聊天', 'warning');

      const parsed = parseThinkContent(saved.text);
      const finalReasoning = saved.reasoning || parsed.reasoning;
      // 如果酒馆原生支持 extra.reasoning，则写入 extra.reasoning 且正文只留 cleanMes；否则用 <details> 折叠盒包裹
      const finalMes = stripThinkOnly ? parsed.cleanMes : parsed.cleanMes;

      const last = cx.chat[cx.chat.length - 1];
      const lastTxt = (last && last.mes ? last.mes.trim() : '');
      let targetMsg;

      if (last && !last.is_user && (!lastTxt || lastTxt === '...' || saved.text.startsWith(lastTxt) || parsed.cleanMes.startsWith(lastTxt))) {
        targetMsg = last;
        targetMsg.mes = finalMes;
        targetMsg.swipes = [finalMes];
        targetMsg.swipe_id = 0;
      } else {
        targetMsg = {
          name: cx.name2 || saved.charName || 'Char',
          is_user: false,
          is_system: false,
          send_date: new Date().toLocaleString(),
          mes: finalMes,
          swipes: [finalMes],
          swipe_id: 0,
          extra: {}
        };
        cx.chat.push(targetMsg);
      }

      if (!targetMsg.extra) targetMsg.extra = {};
      if (!stripThinkOnly && finalReasoning) {
        // 写入酒馆原生折叠思维链字段 + swipe_info
        targetMsg.extra.reasoning = finalReasoning;
        targetMsg.extra.reasoning_type = 'model';
        targetMsg. swipe_info = [{
          send_date: targetMsg.send_date,
          gen_started: Date.now() - 5000,
          gen_finished: Date.now(),
          extra: { reasoning: finalReasoning, reasoning_type: 'model' }
        }];
      } else if (stripThinkOnly) {
        delete targetMsg.extra.reasoning;
      }

      lsDel(K_RESCUE);
      bar.remove();
      try {
        await cx.saveChat();
        if (cx.reloadCurrentChat) await cx.reloadCurrentChat();
        toast(stripThinkOnly ? '已剔除思维链并补回正文' : '已补回并自动折叠思维链');
      } catch (e) { toast('已写入末尾，请手动保存', 'info'); }
    }

    doc.getElementById('sr_restore').onclick = () => doRestore(false);
    doc.getElementById('sr_clean').onclick = () => doRestore(true);
    doc.getElementById('sr_copy').onclick = () => {
      const parsed = parseThinkContent(saved.text);
      try { win.navigator.clipboard.writeText(parsed.cleanMes); toast('已复制纯正文（不含思维链）'); }
      catch (e) { win.prompt('请手动全选复制：', parsed.cleanMes); }
    };
    doc.getElementById('sr_close').onclick = () => { lsDel(K_RESCUE); bar.remove(); };
  }

  // 3. 启动检测
  const checkTimer = win.setInterval(() => {
    const cx = getCtx();
    if (!cx || !Array.isArray(cx.chat) || !cx.chat.length) return;
    win.clearInterval(checkTimer);

    const raw = lsGet(K_RESCUE);
    if (!raw) return;
    try {
      const saved = JSON.parse(raw);
      if (!saved || !saved.text) return lsDel(K_RESCUE);
      const parsed = parseThinkContent(saved.text);
      const last = cx.chat[cx.chat.length - 1];
      if (last && !last.is_user && last.mes) {
        const curMes = last.mes.trim();
        if (curMes.length >= parsed.cleanMes.length && curMes.slice(0, 30) === parsed.cleanMes.slice(0, 30)) {
          lsDel(K_RESCUE);
          return;
        }
      }
      if (!saved.charName || saved.charName === cx.name2) showRescueBar(saved);
    } catch (e) { lsDel(K_RESCUE); }
  }, 1500);
})();
