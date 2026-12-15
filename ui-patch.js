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
// Sum-Toolbox UI 补丁 v2.0：全屏工具箱 + 彻底移除在线悬浮球 + 阅读页顶部消息弹窗
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_ui_patch_v2) return;
  win.__st_sum_ui_patch_v2 = true;

  function injectStyle() {
    if (doc.getElementById('st_sum_ui_patch_css_v2')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_ui_patch_css_v2';
    st.textContent = `
      /* 1. 彻底隐藏在线时长悬浮球 */
      #st_sum_online_pill { display: none !important; }

      /* 2. 工具箱整体全屏 */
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

      /* 3. 阅读页顶部 iOS 风格消息通知横幅 */
      #st_sum_ios_banner {
        position: fixed;
        top: calc(env(safe-area-inset-top, 0px) + 10px);
        left: 50%;
        transform: translateX(-50%) translateY(-120%);
        width: calc(100vw - 24px);
        max-width: 390px;
        z-index: 9999999;
        background: rgba(255, 255, 255, 0.94);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        color: #111827;
        border: 1px solid rgba(0, 0, 0, 0.08);
        border-radius: 16px;
        padding: 11px 14px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.14);
        display: flex;
        align-items: center;
        gap: 10px;
        opacity: 0;
        pointer-events: none;
        transition: transform 0.28s cubic-bezier(.22, 1, .36, 1), opacity 0.22s ease;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
        box-sizing: border-box;
      }
      #st_sum_ios_banner.show {
        transform: translateX(-50%) translateY(0);
        opacity: 1;
        pointer-events: auto;
      }
      .sum-bn-dot {
        width: 8px; height: 8px; border-radius: 50%;
        background: #10B981; flex: none;
      }
      .sum-bn-body { min-width: 0; flex: 1; }
      .sum-bn-title { font-size: 12px; font-weight: 700; color: #111827; }
      .sum-bn-txt {
        font-size: 13px; color: #374151; margin-top: 2px;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
    `;
    doc.head.appendChild(st);
  }

  let bannerTimer = null;
  function showTopBanner(title, msg) {
    injectStyle();
    let el = doc.getElementById('st_sum_ios_banner');
    if (!el) {
      el = doc.createElement('div');
      el.id = 'st_sum_ios_banner';
      el.innerHTML = `<span class="sum-bn-dot"></span><div class="sum-bn-body"><div class="sum-bn-title"></div><div class="sum-bn-txt"></div></div>`;
      el.onclick = () => el.classList.remove('show');
      doc.body.appendChild(el);
    }
    el.querySelector('.sum-bn-title').textContent = title || '新消息';
    el.querySelector('.sum-bn-txt').textContent = msg || '';
    el.classList.add('show');
    win.clearTimeout(bannerTimer);
    bannerTimer = win.setTimeout(() => el.classList.remove('show'), 3500);
  }

  win.sumNotify = (msg) => showTopBanner('Sum好友联机', msg);

  // 劫持 play.js / group.js 的通知，让它在阅读页顶部也能直接弹出
  function hookToastr() {
    if (!win.toastr || win.toastr.__sumBannerHooked) return;
    win.toastr.__sumBannerHooked = true;
    ['info', 'success'].forEach(fn => {
      const orig = win.toastr[fn];
      if (typeof orig !== 'function') return;
      win.toastr[fn] = function (msg, title, opts) {
        if (title === 'Sum好友联机' || title === 'Sum群聊') {
          showTopBanner(title, msg);
        }
        return orig.apply(this, arguments);
      };
    });
  }

  const t = win.setInterval(() => {
    if (!doc.body) return;
    injectStyle();
    doc.getElementById('st_sum_online_pill')?.remove();
    hookToastr();
  }, 500);
})();
// Sum-Toolbox UI 补丁 v2.1：全浏览器兼容全屏 + 移除在线悬浮球 + 阅读页顶部消息弹窗
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_ui_patch_v21) return;
  win.__st_sum_ui_patch_v21 = true;

  function injectStyle() {
    if (doc.getElementById('st_sum_ui_patch_css_v21')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_ui_patch_css_v21';
    st.textContent = `
      /* 1. 彻底隐藏在线时长悬浮球 */
      #st_sum_online_pill { display: none !important; }

      /* 2. 全浏览器兼容全屏（不用 100dvh，彻底解决半屏塌陷与顶栏消失） */
      #st_sum_overlay {
        position: fixed !important;
        top: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        left: 0 !important;
        width: 100% !important;
        height: 100% !important;
        padding: 0 !important;
        margin: 0 !important;
        background: #F4F5F7 !important;
        display: flex !important;
        align-items: stretch !important;
        justify-content: stretch !important;
        box-sizing: border-box !important;
      }
      #st_sum_modal {
        position: relative !important;
        width: 100% !important;
        max-width: 100% !important;
        height: 100% !important;
        max-height: 100% !important;
        margin: 0 !important;
        border-radius: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
        padding-top: env(safe-area-inset-top, 0px) !important;
        padding-bottom: env(safe-area-inset-bottom, 0px) !important;
      }
      #st_sum_modal > .sum-head {
        flex: none !important;
      }
      #st_sum_modal > .sum-body {
        flex: 1 1 auto !important;
        min-height: 0 !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch !important;
      }

      /* 3. 阅读页顶部 iOS 风格消息通知横幅 */
      #st_sum_ios_banner {
        position: fixed;
        top: calc(env(safe-area-inset-top, 0px) + 10px);
        left: 50%;
        transform: translateX(-50%) translateY(-120%);
        width: calc(100% - 24px);
        max-width: 390px;
        z-index: 9999999;
        background: rgba(255, 255, 255, 0.94);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        color: #111827;
        border: 1px solid rgba(0, 0, 0, 0.08);
        border-radius: 16px;
        padding: 11px 14px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.14);
        display: flex;
        align-items: center;
        gap: 10px;
        opacity: 0;
        pointer-events: none;
        transition: transform 0.28s cubic-bezier(.22, 1, .36, 1), opacity 0.22s ease;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
        box-sizing: border-box;
      }
      #st_sum_ios_banner.show {
        transform: translateX(-50%) translateY(0);
        opacity: 1;
        pointer-events: auto;
      }
      .sum-bn-dot {
        width: 8px; height: 8px; border-radius: 50%;
        background: #10B981; flex: none;
      }
      .sum-bn-body { min-width: 0; flex: 1; }
      .sum-bn-title { font-size: 12px; font-weight: 700; color: #111827; }
      .sum-bn-txt {
        font-size: 13px; color: #374151; margin-top: 2px;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
    `;
    doc.head.appendChild(st);
  }

  let bannerTimer = null;
  function showTopBanner(title, msg) {
    injectStyle();
    let el = doc.getElementById('st_sum_ios_banner');
    if (!el) {
      el = doc.createElement('div');
      el.id = 'st_sum_ios_banner';
      el.innerHTML = `<span class="sum-bn-dot"></span><div class="sum-bn-body"><div class="sum-bn-title"></div><div class="sum-bn-txt"></div></div>`;
      el.onclick = () => el.classList.remove('show');
      doc.body.appendChild(el);
    }
    el.querySelector('.sum-bn-title').textContent = title || '新消息';
    el.querySelector('.sum-bn-txt').textContent = msg || '';
    el.classList.add('show');
    win.clearTimeout(bannerTimer);
    bannerTimer = win.setTimeout(() => el.classList.remove('show'), 3500);
  }

  win.sumNotify = (msg) => showTopBanner('Sum好友联机', msg);

  function hookToastr() {
    if (!win.toastr || win.toastr.__sumBannerHooked) return;
    win.toastr.__sumBannerHooked = true;
    ['info', 'success'].forEach(fn => {
      const orig = win.toastr[fn];
      if (typeof orig !== 'function') return;
      win.toastr[fn] = function (msg, title) {
        if (title === 'Sum好友联机' || title === 'Sum群聊') {
          showTopBanner(title, msg);
        }
        return orig.apply(this, arguments);
      };
    });
  }

  win.setInterval(() => {
    if (!doc.body) return;
    injectStyle();
    doc.getElementById('st_sum_online_pill')?.remove();
    hookToastr();
  }, 500);
})();
// Sum-Toolbox UI 补丁 v2.2：全浏览器全屏 + 屏蔽蓝色默认弹窗 + 仅保留白色 iOS 顶部横幅
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_ui_patch_v22) return;
  win.__st_sum_ui_patch_v22 = true;

  function injectStyle() {
    if (doc.getElementById('st_sum_ui_patch_css_v22')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_ui_patch_css_v22';
    st.textContent = `
      /* 1. 彻底隐藏在线时长悬浮球 */
      #st_sum_online_pill { display: none !important; }

      /* 2. 全浏览器兼容全屏 */
      #st_sum_overlay {
        position: fixed !important;
        top: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        left: 0 !important;
        width: 100% !important;
        height: 100% !important;
        padding: 0 !important;
        margin: 0 !important;
        background: #F4F5F7 !important;
        display: flex !important;
        align-items: stretch !important;
        justify-content: stretch !important;
        box-sizing: border-box !important;
      }
      #st_sum_modal {
        position: relative !important;
        width: 100% !important;
        max-width: 100% !important;
        height: 100% !important;
        max-height: 100% !important;
        margin: 0 !important;
        border-radius: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
        padding-top: env(safe-area-inset-top, 0px) !important;
        padding-bottom: env(safe-area-inset-bottom, 0px) !important;
      }
      #st_sum_modal > .sum-head { flex: none !important; }
      #st_sum_modal > .sum-body {
        flex: 1 1 auto !important;
        min-height: 0 !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch !important;
      }

      /* 3. 阅读页顶部 iOS 风格消息通知横幅 */
      #st_sum_ios_banner {
        position: fixed;
        top: calc(env(safe-area-inset-top, 0px) + 10px);
        left: 50%;
        transform: translateX(-50%) translateY(-120%);
        width: calc(100% - 24px);
        max-width: 390px;
        z-index: 9999999;
        background: rgba(255, 255, 255, 0.94);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        color: #111827;
        border: 1px solid rgba(0, 0, 0, 0.08);
        border-radius: 16px;
        padding: 11px 14px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.14);
        display: flex;
        align-items: center;
        gap: 10px;
        opacity: 0;
        pointer-events: none;
        transition: transform 0.28s cubic-bezier(.22, 1, .36, 1), opacity 0.22s ease;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
        box-sizing: border-box;
      }
      #st_sum_ios_banner.show {
        transform: translateX(-50%) translateY(0);
        opacity: 1;
        pointer-events: auto;
      }
      .sum-bn-dot {
        width: 8px; height: 8px; border-radius: 50%;
        background: #10B981; flex: none;
      }
      .sum-bn-body { min-width: 0; flex: 1; }
      .sum-bn-title { font-size: 12px; font-weight: 700; color: #111827; }
      .sum-bn-txt {
        font-size: 13px; color: #374151; margin-top: 2px;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
    `;
    doc.head.appendChild(st);
  }

  let bannerTimer = null;
  function showTopBanner(title, msg) {
    injectStyle();
    let el = doc.getElementById('st_sum_ios_banner');
    if (!el) {
      el = doc.createElement('div');
      el.id = 'st_sum_ios_banner';
      el.innerHTML = `<span class="sum-bn-dot"></span><div class="sum-bn-body"><div class="sum-bn-title"></div><div class="sum-bn-txt"></div></div>`;
      el.onclick = () => el.classList.remove('show');
      doc.body.appendChild(el);
    }
    el.querySelector('.sum-bn-title').textContent = title || '新消息';
    el.querySelector('.sum-bn-txt').textContent = msg || '';
    el.classList.add('show');
    win.clearTimeout(bannerTimer);
    bannerTimer = win.setTimeout(() => el.classList.remove('show'), 3500);
  }

  win.sumNotify = (msg) => showTopBanner('Sum好友联机', msg);

  // 拦截好友/群聊通知并直接屏蔽原版蓝色弹窗
  function hookToastr() {
    if (!win.toastr || win.toastr.__sumBannerHookedV22) return;
    win.toastr.__sumBannerHookedV22 = true;
    ['info', 'success'].forEach(fn => {
      const orig = win.toastr[fn];
      if (typeof orig !== 'function') return;
      win.toastr[fn] = function (msg, title) {
        if (title === 'Sum好友联机' || title === 'Sum群聊') {
          showTopBanner(title, msg);
          return null;
        }
        return orig.apply(this, arguments);
      };
    });
  }

  win.setInterval(() => {
    if (!doc.body) return;
    injectStyle();
    doc.getElementById('st_sum_online_pill')?.remove();
    hookToastr();
  }, 500);
})();
