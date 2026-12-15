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
// Sum-Toolbox UI 补丁 v2.7：纯白耳语卡片风顶部推送(带头像+回复按钮) + 全屏适配 + 最后一条时间与已读
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_ui_patch_v27) return;
  win.__st_sum_ui_patch_v27 = true;

  const K_MY_ID = 'st_sum_friend_myid_v1';
  const myId = (() => { try { return win.localStorage.getItem(K_MY_ID) || ''; } catch (e) { return ''; } })();

  // 缓存好友头像表
  let avatarMap = new Map();
  function refreshAvatarCache() {
    if (!win.indexedDB) return;
    try {
      const req = win.indexedDB.open('ST_Sum_Friends_DB_v1', 1);
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv')) return;
        const g = db.transaction('kv', 'readonly').objectStore('kv').get('friends_full');
        g.onsuccess = () => {
          const list = g.result && Array.isArray(g.result.v) ? g.result.v : [];
          const next = new Map();
          list.forEach(f => {
            if (f && f.name && f.avatar) next.set(f.name.trim(), f.avatar);
          });
          avatarMap = next;
        };
      };
    } catch (e) {}
  }
  refreshAvatarCache();

  function injectStyle() {
    if (doc.getElementById('st_sum_ui_patch_css_v27')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_ui_patch_css_v27';
    st.textContent = `
      /* 1. 彻底隐藏在线时长悬浮球 */
      #st_sum_online_pill { display: none !important; }

      /* 2. 全浏览器兼容全屏 */
      #st_sum_overlay {
        position: fixed !important;
        top: 0 !important; right: 0 !important; bottom: 0 !important; left: 0 !important;
        width: 100% !important; height: 100% !important;
        padding: 0 !important; margin: 0 !important;
        background: #F4F5F7 !important;
        display: flex !important; align-items: stretch !important; justify-content: stretch !important;
        box-sizing: border-box !important;
      }
      #st_sum_modal {
        position: relative !important;
        width: 100% !important; max-width: 100% !important;
        height: 100% !important; max-height: 100% !important;
        margin: 0 !important; border-radius: 0 !important;
        display: flex !important; flex-direction: column !important;
        overflow: hidden !important; box-sizing: border-box !important;
        padding-top: env(safe-area-inset-top, 0px) !important;
        padding-bottom: env(safe-area-inset-bottom, 0px) !important;
      }
      #st_sum_modal > .sum-head { flex: none !important; }
      #st_sum_modal > .sum-body {
        flex: 1 1 auto !important; min-height: 0 !important;
        overflow-y: auto !important; -webkit-overflow-scrolling: touch !important;
      }

      /* 3. 仅最后一条消息显示时间戳（其余全部隐藏） */
      html body #st_sum_modal #sum_fr_msg_box > div.ig-row:not(:last-child) > div:last-child > span {
        display: none !important;
      }
      html body #st_sum_modal #sum_fr_msg_box > div.ig-row:last-child > div:last-child > span {
        display: block !important;
        font-size: 10px !important;
        color: #9CA3AF !important;
        margin-top: 4px !important;
      }

      /* 4. 纯白耳语卡片风顶部推送（左头像 + 名字/耳语·刚刚 + 右回复按钮） */
      #st_sum_ios_banner {
        position: fixed;
        top: calc(env(safe-area-inset-top, 0px) + 10px);
        left: 50%;
        transform: translateX(-50%) translateY(-140%);
        width: calc(100% - 24px);
        max-width: 400px;
        z-index: 9999999;
        background: #FFFFFF !important;
        color: #111827;
        border: 1px solid #ECEEF2;
        border-radius: 16px;
        padding: 10px 12px;
        box-shadow: 0 8px 24px rgba(17, 24, 39, 0.08), 0 2px 6px rgba(17, 24, 39, 0.04);
        display: flex;
        align-items: center;
        gap: 10px;
        opacity: 0;
        pointer-events: none;
        transition: transform 0.32s cubic-bezier(.22, 1, .36, 1), opacity 0.22s ease;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
        box-sizing: border-box;
      }
      #st_sum_ios_banner.show {
        transform: translateX(-50%) translateY(0);
        opacity: 1;
        pointer-events: auto;
      }
      .sum-bn-av {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        background: #F3F4F6;
        color: #4B5563;
        overflow: hidden;
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        font-weight: 700;
      }
      .sum-bn-av img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .sum-bn-body {
        min-width: 0;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .sum-bn-top {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .sum-bn-title {
        font-size: 13.5px;
        font-weight: 700;
        color: #111827;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .sum-bn-tag {
        font-size: 11.5px;
        color: #9CA3AF;
        flex: none;
      }
      .sum-bn-txt {
        font-size: 13px;
        color: #374151;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        line-height: 1.35;
      }
      .sum-bn-reply {
        background: #FFFFFF;
        color: #111827;
        border: 1px solid #E5E7EB;
        border-radius: 99px;
        padding: 6px 14px;
        font-size: 12.5px;
        font-weight: 500;
        cursor: pointer;
        white-space: nowrap;
        flex: none;
      }
      .sum-bn-reply:active {
        background: #F3F4F6;
      }
    `;
    doc.head.appendChild(st);
  }

  // ========== 轻量云端「已读」回执同步 ==========
  let readClient = null;
  const readByFriend = new Map();
  const lastMsgSig = new Map();
  const lastAckSent = new Map();

  function initReadReceipt() {
    if (!myId || !win.mqtt || readClient) return;
    try {
      readClient = win.mqtt.connect('wss://broker.emqx.io:8084/mqtt', {
        clientId: `sum_rd_${myId}_${Math.random().toString(16).slice(2, 6)}`,
        clean: true,
        keepalive: 30,
        reconnectPeriod: 4000
      });
      readClient.on('connect', () => {
        readClient.subscribe(`st_sum_cloud_v6/read/${myId}`);
      });
      readClient.on('message', (topic, msg) => {
        try {
          const data = JSON.parse(msg.toString());
          if (data && data.from && data.from !== myId) {
            readByFriend.set(data.from, true);
            syncLastMsgReadUI();
          }
        } catch (e) {}
      });
    } catch (e) {}
  }

  function sendReadAck(fid) {
    if (!readClient || !readClient.connected || !fid || fid === myId) return;
    const now = Date.now();
    if (now - (lastAckSent.get(fid) || 0) < 2500) return;
    lastAckSent.set(fid, now);
    try {
      readClient.publish(`st_sum_cloud_v6/read/${fid}`, JSON.stringify({ from: myId, ts: now }), { qos: 0 });
    } catch (e) {}
  }

  function syncLastMsgReadUI() {
    const shell = doc.querySelector('.sfr-chat-shell');
    const box = doc.getElementById('sum_fr_msg_box');
    if (!shell || !box) return;
    const fid = shell.dataset.fid;
    if (!fid) return;

    const rows = Array.from(box.children).filter(el => !el.classList.contains('sfr-chat-empty') && el.style.display !== 'none');
    if (!rows.length) return;
    const lastRow = rows[rows.length - 1];
    const isMe = lastRow.classList.contains('ig-me') || lastRow.style.flexDirection === 'row-reverse';
    const bbl = lastRow.lastElementChild?.firstElementChild;
    const tEl = lastRow.lastElementChild?.querySelector('span');
    if (!tEl) return;

    const sig = `${rows.length}_${isMe ? '1' : '0'}_${(bbl?.textContent || '').slice(0, 12)}`;
    const prevSig = lastMsgSig.get(fid);

    if (sig !== prevSig) {
      lastMsgSig.set(fid, sig);
      if (isMe) readByFriend.set(fid, false);
      else sendReadAck(fid);
    } else if (!isMe) {
      sendReadAck(fid);
    }

    if (isMe) {
      const rawT = (tEl.dataset.baseTime || tEl.textContent || '').replace(/\s*·\s*已读$/, '');
      if (!tEl.dataset.baseTime || rawT !== tEl.dataset.baseTime) tEl.dataset.baseTime = rawT;
      const isPending = rawT.includes('待送达') || rawT.includes('Pending');
      if (!isPending && readByFriend.get(fid)) {
        if (!tEl.textContent.includes('已读')) tEl.textContent = `${rawT} · 已读`;
      } else {
        if (tEl.textContent.includes('已读')) tEl.textContent = rawT;
      }
    }
  }

  // ========== 顶部纯白耳语卡片推送 ==========
  function parseNotify(rawTitle, rawMsg) {
    const str = String(rawMsg || '').trim();
    let name = rawTitle === 'Sum群聊' ? '群聊消息' : '新消息';
    let body = str;
    let avatar = '';

    const chatMatch = str.match(/^(?:★\s*)?([^：:]{1,24})[：:]\s*([\s\S]+)$/);
    if (chatMatch) {
      name = chatMatch[1].trim();
      body = chatMatch[2].trim();
      if (body.startsWith('[IMG:')) body = '[图片]';
      else if (body.startsWith('[REPLY:')) body = body.replace(/^\[REPLY:[^\]]+\]\n?/, '').trim() || '[引用消息]';
      else if (body.startsWith('[RECALL:')) body = '撤回了一条消息';
      avatar = avatarMap.get(name) || '';
    } else {
      for (const [fName, fAv] of avatarMap.entries()) {
        if (str.includes(fName)) { name = fName; avatar = fAv; break; }
      }
    }
    return { name, body, avatar };
  }

  let bannerTimer = null;
  function showTopBanner(rawTitle, rawMsg) {
    injectStyle();
    refreshAvatarCache();
    const { name, body, avatar } = parseNotify(rawTitle, rawMsg);

    let el = doc.getElementById('st_sum_ios_banner');
    if (!el) {
      el = doc.createElement('div');
      el.id = 'st_sum_ios_banner';
      el.innerHTML = `
        <div class="sum-bn-av"></div>
        <div class="sum-bn-body">
          <div class="sum-bn-top">
            <span class="sum-bn-title"></span>
            <span class="sum-bn-tag">耳语 · 刚刚</span>
          </div>
          <div class="sum-bn-txt"></div>
        </div>
        <button class="sum-bn-reply" type="button">回复</button>
      `;
      el.onclick = () => el.classList.remove('show');
      el.querySelector('.sum-bn-reply').onclick = (e) => {
        e.stopPropagation();
        el.classList.remove('show');
        // 自动尝试打开工具箱并切到好友页
        if (!doc.getElementById('st_sum_modal')) {
          const fab = doc.querySelector('#st_sum_fab, #st_sum_btn, .st-sum-fab');
          if (fab) fab.click();
        }
        win.setTimeout(() => {
          const frTab = doc.querySelector('#st_sum_modal .sum-tab[data-tab="friends"]');
          if (frTab) frTab.click();
          win.setTimeout(() => {
            const replyBtn = doc.getElementById('sfr_whisper_reply');
            if (replyBtn) replyBtn.click();
          }, 150);
        }, 180);
      };
      doc.body.appendChild(el);
    }

    const avEl = el.querySelector('.sum-bn-av');
    avEl.innerHTML = avatar ? `<img src="${avatar}">` : `<span>${name.slice(0, 1)}</span>`;
    el.querySelector('.sum-bn-title').textContent = name;
    el.querySelector('.sum-bn-txt').textContent = body;

    el.classList.add('show');
    win.clearTimeout(bannerTimer);
    bannerTimer = win.setTimeout(() => el.classList.remove('show'), 4000);
  }

  win.sumNotify = (msg) => showTopBanner('Sum好友联机', msg);

  function hookToastr() {
    if (!win.toastr || win.toastr.__sumBannerHookedV27) return;
    win.toastr.__sumBannerHookedV27 = true;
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
    initReadReceipt();
    syncLastMsgReadUI();
  }, 400);
})();
