// Sum-Toolbox UI 增强补丁：全屏工具箱 + 常驻在线时长 + 全局消息弹窗
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_ui_patch_v1) return;
  win.__st_sum_ui_patch_v1 = true;

  const K_ONLINE = 'st_toolbox_online_v1';
  const lsGet = (k) => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };

  function fmtDur(sec) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }

  // 1. 注入全屏工具箱 + 全局弹窗置顶样式
  function injectStyle() {
    if (doc.getElementById('st_sum_ui_patch_css')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_ui_patch_css';
    st.textContent = `
      /* 工具箱整体全屏 */
      #st_sum_overlay {
        padding: 0 !important;
        background: #F4F5F7 !important;
      }
      #st_sum_modal {
        width: 100vw !important;
        max-width: 100vw !important;
        height: 100dvh !important;
        max-height: 100dvh !important;
        border-radius: 0 !important;
        padding-top: env(safe-area-inset-top, 0px) !important;
        padding-bottom: env(safe-area-inset-bottom, 0px) !important;
      }
      /* 确保系统提示/弹窗在消息页及任何页面都能置顶显示 */
      #toast-container {
        z-index: 9999999 !important;
      }
      /* 消息页常驻在线时长小胶囊 */
      #st_sum_online_pill {
        position: fixed;
        top: calc(env(safe-area-inset-top, 0px) + 10px);
        right: 12px;
        z-index: 99985;
        background: rgba(255, 255, 255, 0.82);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        color: #111827;
        border: 1px solid rgba(229, 231, 235, 0.9);
        border-radius: 99px;
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 5px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
        cursor: pointer;
        user-select: none;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
      }
      #st_sum_online_pill .dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #10B981;
      }
      /* 全局轻量弹窗（消息页可直接弹出） */
      #st_sum_global_toast {
        position: fixed;
        top: calc(env(safe-area-inset-top, 0px) + 46px);
        left: 50%;
        transform: translateX(-50%) translateY(-10px);
        z-index: 9999998;
        background: rgba(24, 24, 27, 0.92);
        color: #FFF;
        padding: 8px 16px;
        border-radius: 99px;
        font-size: 12.5px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
        opacity: 0;
        pointer-events: none;
        transition: all 0.22s ease;
        max-width: 88vw;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #st_sum_global_toast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
    `;
    doc.head.appendChild(st);
  }

  // 2. 全局消息页弹窗方法（任何脚本调用 win.sumNotify('内容') 都会在消息页顶部弹出）
  let toastTimer = null;
  win.sumNotify = function (msg) {
    injectStyle();
    let el = doc.getElementById('st_sum_global_toast');
    if (!el) {
      el = doc.createElement('div');
      el.id = 'st_sum_global_toast';
      doc.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    win.clearTimeout(toastTimer);
    toastTimer = win.setTimeout(() => el.classList.remove('show'), 2600);
  };

  // 3. 消息页常驻在线时长胶囊（每 5 秒同步）
  function updateOnlinePill() {
    injectStyle();
    let pill = doc.getElementById('st_sum_online_pill');
    if (!pill) {
      pill = doc.createElement('div');
      pill.id = 'st_sum_online_pill';
      pill.innerHTML = `<span class="dot"></span><span id="st_sum_online_txt">在线 0m</span>`;
      pill.onclick = () => {
        if (typeof win.openSumContacts === 'function') win.openSumContacts();
        else win.sumNotify('今日活跃时长正在实时记录中');
      };
      doc.body.appendChild(pill);
    }
    try {
      const data = JSON.parse(lsGet(K_ONLINE) || '{}');
      const sec = Number(data.sec) || 0;
      const txt = doc.getElementById('st_sum_online_txt');
      if (txt) txt.textContent = `在线 ${fmtDur(sec)}`;
    } catch (e) {}
  }

  const init = win.setInterval(() => {
    if (!doc.body) return;
    win.clearInterval(init);
    injectStyle();
    updateOnlinePill();
    win.setInterval(updateOnlinePill, 5000);
  }, 600);
})();
