// Sum-Toolbox 独立模块：真实好友微信风外壳（全屏去顶栏 + 底部导航栏 + 消息页 + 真实好友联系人）
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_real_contacts_v2) return;
  win.__st_sum_real_contacts_v2 = true;

  const K_FRIENDS = 'st_sum_friends_list_v1';
  const FR_DB_NAME = 'ST_Sum_Friends_DB_v1';
  const FR_STORE = 'kv';

  let activeNav = 'me'; // 'msg' | 'contacts' | 'me'
  let cachedFriends = [];

  function lsGet(k) { try { return win.localStorage.getItem(k); } catch (e) { return null; } }

  // 读取 play.js 存的真实好友数据（优先 IndexedDB 拿高清头像，降级 localStorage）
  function loadRealFriends() {
    return new Promise((resolve) => {
      const fallback = () => {
        try { resolve(JSON.parse(lsGet(K_FRIENDS) || '[]')); } catch (e) { resolve([]); }
      };
      if (!win.indexedDB) return fallback();
      try {
        const req = win.indexedDB.open(FR_DB_NAME, 1);
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(FR_STORE)) return fallback();
          const tx = db.transaction(FR_STORE, 'readonly');
          const g = tx.objectStore(FR_STORE).get('friends_full');
          g.onsuccess = () => {
            if (g.result && Array.isArray(g.result.v)) resolve(g.result.v);
            else fallback();
          };
          g.onerror = fallback;
        };
        req.onerror = fallback;
      } catch (e) { fallback(); }
    });
  }

  function ensureCSS() {
    if (doc.getElementById('st_sum_real_contacts_css_v2')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_real_contacts_css_v2';
    st.textContent = `
      /* 进入好友模块时，隐藏顶部 Sum工具箱标题与标签栏 */
      #st_sum_modal.sfr-app-mode > .sum-head {
        display: none !important;
      }
      #st_sum_modal.sfr-app-mode > .sum-body {
        padding-bottom: 62px !important;
      }
      /* 进入私聊页时，连底部导航栏也隐藏，给输入框留足空间 */
      #st_sum_modal.sfr-app-mode.sfr-in-chat > .sum-body {
        padding-bottom: 0 !important;
      }
      #st_sum_modal.sfr-in-chat #sfr_bottom_nav {
        display: none !important;
      }

      /* 底部导航栏 */
      #sfr_bottom_nav {
        position: absolute;
        left: 0; right: 0; bottom: 0;
        height: calc(54px + env(safe-area-inset-bottom, 0px));
        padding-bottom: env(safe-area-inset-bottom, 0px);
        background: rgba(255, 255, 255, 0.96);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border-top: 1px solid #ECEEF2;
        display: none;
        align-items: center;
        justify-content: space-around;
        z-index: 60;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
      }
      #st_sum_modal.sfr-app-mode #sfr_bottom_nav {
        display: flex;
      }
      .sfr-bnav-item {
        flex: 1;
        height: 54px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        color: #9CA3AF;
        font-size: 10.5px;
        font-weight: 500;
        cursor: pointer;
        user-select: none;
        position: relative;
      }
      .sfr-bnav-item.active {
        color: #111827;
        font-weight: 600;
      }
      .sfr-bnav-badge {
        position: absolute;
        top: 6px;
        right: calc(50% - 18px);
        min-width: 15px;
        height: 15px;
        padding: 0 4px;
        border-radius: 99px;
        background: #EF4444;
        color: #FFF;
        font-size: 9px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      /* 消息页 / 联系人页覆盖层 */
      #sfr_sub_overlay {
        position: absolute;
        top: env(safe-area-inset-top, 0px);
        left: 0; right: 0;
        bottom: calc(54px + env(safe-area-inset-bottom, 0px));
        background: #F4F5F7;
        z-index: 50;
        display: none;
        flex-direction: column;
        overflow: hidden;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
      }
      #sfr_sub_overlay.open { display: flex; }
      .sfr-ov-head {
        background: #FFF;
        padding: 13px 16px 11px;
        border-bottom: 1px solid #ECEEF2;
        flex: none;
      }
      .sfr-ov-title-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .sfr-ov-title { font-size: 16px; font-weight: 700; color: #111827; }
      .sfr-ov-btn {
        background: #F3F4F6; color: #111827; border: none;
        border-radius: 99px; padding: 5px 12px; font-size: 11.5px; font-weight: 500; cursor: pointer;
      }
      .sfr-ov-search {
        width: 100%; margin-top: 10px; background: #F3F4F6; border: none;
        border-radius: 10px; padding: 8px 12px; font-size: 12.5px; outline: none; color: #111827;
        box-sizing: border-box;
      }
      .sfr-ov-body {
        flex: 1; overflow-y: auto; padding: 12px 14px; -webkit-overflow-scrolling: touch;
      }
      .sfr-ov-sec { font-size: 11.5px; color: #6B7280; margin: 4px 0 7px 4px; font-weight: 500; }
      .sfr-ov-card {
        background: #FFF; border-radius: 14px; overflow: hidden;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03); margin-bottom: 12px;
      }
      .sfr-ov-row {
        display: flex; align-items: center; gap: 11px; padding: 11px 13px;
        border-bottom: 1px solid #F3F4F6; cursor: pointer;
      }
      .sfr-ov-row:last-child { border-bottom: none; }
      .sfr-ov-row:active { background: #F9FAFB; }
      .sfr-ov-av {
        width: 42px; height: 42px; border-radius: 50%; background: #E5E7EB;
        overflow: hidden; display: flex; align-items: center; justify-content: center;
        font-size: 15px; font-weight: 600; color: #4B5563; flex: none; position: relative;
      }
      .sfr-ov-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .sfr-ov-info { min-width: 0; flex: 1; }
      .sfr-ov-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
      .sfr-ov-name { font-size: 14px; font-weight: 600; color: #111827; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .sfr-ov-time { font-size: 10.5px; color: #9CA3AF; flex: none; }
      .sfr-ov-sub { font-size: 12px; color: #6B7280; margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .sfr-ov-dot {
        min-width: 17px; height: 17px; padding: 0 5px; border-radius: 99px;
        background: #EF4444; color: #FFF; font-size: 10px; font-weight: 600;
        display: flex; align-items: center; justify-content: center; flex: none;
      }
    `;
    doc.head.appendChild(st);
  }

  function avHTML(av, name) {
    return av ? `<img src="${av}">` : `<span>${(name || '友').slice(0, 1)}</span>`;
  }

  function fmtPreview(m) {
    if (!m || !m.text) return '暂无消息';
    const t = m.text.trim();
    if (t.startsWith('[IMG:')) return '[图片]';
    if (m.type === 'quote') return `[分享剧情] ${t.slice(0, 20)}`;
    return t;
  }

  // 无缝联动 play.js 打开好友主页或直接进私聊
  function jumpToFriend(friendName, openChatDirectly) {
    activeNav = 'me';
    const ov = doc.getElementById('sfr_sub_overlay');
    if (ov) ov.classList.remove('open');
    updateNavActive();

    const items = Array.from(doc.querySelectorAll('#sfr_friends_row .sfr-f-item'));
    const target = items.find(el => {
      const n = el.querySelector('.sfr-f-name');
      return n && n.textContent.trim() === friendName;
    });
    if (target) {
      target.click();
      if (openChatDirectly) {
        win.setTimeout(() => {
          const sendBtn = doc.getElementById('sfr_fp_sendmsg');
          if (sendBtn) sendBtn.click();
        }, 40);
      }
    }
  }

  async function renderOverlay() {
    const ov = doc.getElementById('sfr_sub_overlay');
    if (!ov) return;
    if (activeNav === 'me') {
      ov.classList.remove('open');
      return;
    }

    cachedFriends = await loadRealFriends();
    ov.classList.add('open');

    // 1. 消息列表页（按最近聊天展示）
    if (activeNav === 'msg') {
      const chatted = cachedFriends.filter(f => Array.isArray(f.msgs) && f.msgs.length > 0);
      ov.innerHTML = `
        <div class="sfr-ov-head">
          <div class="sfr-ov-title-row">
            <span class="sfr-ov-title">消息</span>
            <button id="sfr_ov_to_contacts" class="sfr-ov-btn">联系人</button>
          </div>
        </div>
        <div class="sfr-ov-body" id="sfr_msg_list_body"></div>
      `;
      doc.getElementById('sfr_ov_to_contacts').onclick = () => { activeNav = 'contacts'; updateNavActive(); renderOverlay(); };

      const body = doc.getElementById('sfr_msg_list_body');
      if (!chatted.length) {
        body.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12.5px;padding:40px 0;">还没有聊天记录，去「联系人」找好友发条消息吧</div>';
        return;
      }
      const card = doc.createElement('div');
      card.className = 'sfr-ov-card';
      chatted.forEach(f => {
        const last = f.msgs[f.msgs.length - 1];
        const row = doc.createElement('div');
        row.className = 'sfr-ov-row';
        row.innerHTML = `
          <div class="sfr-ov-av">${avHTML(f.avatar, f.name)}</div>
          <div class="sfr-ov-info">
            <div class="sfr-ov-top">
              <span class="sfr-ov-name"></span>
              <span class="sfr-ov-time">${last?.time || ''}</span>
            </div>
            <div class="sfr-ov-sub"></div>
          </div>
          ${f.unread > 0 ? `<span class="sfr-ov-dot">${f.unread}</span>` : ''}
        `;
        row.querySelector('.sfr-ov-name').textContent = f.name;
        row.querySelector('.sfr-ov-sub').textContent = fmtPreview(last);
        row.onclick = () => jumpToFriend(f.name, true);
        card.appendChild(row);
      });
      body.appendChild(card);
      return;
    }

    // 2. 联系人页（真实好友列表，特别关心置顶 + 搜索 + 添加好友）
    if (activeNav === 'contacts') {
      ov.innerHTML = `
        <div class="sfr-ov-head">
          <div class="sfr-ov-title-row">
            <span class="sfr-ov-title">联系人 (${cachedFriends.length})</span>
            <button id="sfr_ov_add_fr" class="sfr-ov-btn">+ 添加好友</button>
          </div>
          <input id="sfr_ov_search" class="sfr-ov-search" placeholder="搜索好友备注或好友码...">
        </div>
        <div class="sfr-ov-body" id="sfr_contacts_body"></div>
      `;

      doc.getElementById('sfr_ov_add_fr').onclick = () => {
        activeNav = 'me';
        ov.classList.remove('open');
        updateNavActive();
        const addBtn = doc.querySelector('#sfr_friends_row .sfr-add-circle')?.parentElement;
        if (addBtn) addBtn.click();
      };

      function drawList(kw = '') {
        const body = doc.getElementById('sfr_contacts_body');
        if (!body) return;
        const k = kw.trim().toLowerCase();
        const list = cachedFriends.filter(f => !k || (f.name || '').toLowerCase().includes(k) || (f.id || '').toLowerCase().includes(k));
        body.innerHTML = '';

        if (!list.length) {
          body.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12.5px;padding:40px 0;">暂无匹配的好友</div>';
          return;
        }

        const specials = list.filter(f => f.special);
        const normals = list.filter(f => !f.special);

        const buildGroup = (title, arr) => {
          if (!arr.length) return;
          const sec = doc.createElement('div');
          sec.className = 'sfr-ov-sec';
          sec.textContent = title;
          body.appendChild(sec);

          const card = doc.createElement('div');
          card.className = 'sfr-ov-card';
          arr.forEach(f => {
            const row = doc.createElement('div');
            row.className = 'sfr-ov-row';
            row.innerHTML = `
              <div class="sfr-ov-av">${avHTML(f.avatar, f.name)}</div>
              <div class="sfr-ov-info">
                <div class="sfr-ov-top"><span class="sfr-ov-name"></span></div>
                <div class="sfr-ov-sub"></div>
              </div>
              <button class="sfr-ov-btn sfr-quick-chat">发消息</button>
            `;
            row.querySelector('.sfr-ov-name').textContent = f.name;
            row.querySelector('.sfr-ov-sub').textContent = f.bio || `@${f.id}`;
            row.onclick = () => jumpToFriend(f.name, false);
            row.querySelector('.sfr-quick-chat').onclick = (e) => {
              e.stopPropagation();
              jumpToFriend(f.name, true);
            };
            card.appendChild(row);
          });
          body.appendChild(card);
        };

        buildGroup('特别关心', specials);
        buildGroup('全部好友', normals);
      }

      drawList('');
      doc.getElementById('sfr_ov_search').oninput = (e) => drawList(e.target.value);
    }
  }

  function updateNavActive() {
    const nav = doc.getElementById('sfr_bottom_nav');
    if (!nav) return;
    nav.querySelectorAll('.sfr-bnav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.nav === activeNav);
    });
  }

  function mountShell(modal) {
    ensureCSS();
    if (!doc.getElementById('sfr_sub_overlay')) {
      const ov = doc.createElement('div');
      ov.id = 'sfr_sub_overlay';
      modal.appendChild(ov);
    }
    if (!doc.getElementById('sfr_bottom_nav')) {
      const nav = doc.createElement('div');
      nav.id = 'sfr_bottom_nav';
      nav.innerHTML = `
        <div class="sfr-bnav-item" data-nav="msg">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
          <span>消息</span>
        </div>
        <div class="sfr-bnav-item" data-nav="contacts">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          <span>联系人</span>
        </div>
        <div class="sfr-bnav-item active" data-nav="me">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>
          <span>我的</span>
        </div>
        <div class="sfr-bnav-item" data-nav="toolbox">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/></svg>
          <span>工具箱</span>
        </div>
      `;
      modal.appendChild(nav);

      nav.querySelectorAll('.sfr-bnav-item').forEach(btn => {
        btn.onclick = () => {
          const target = btn.dataset.nav;
          if (target === 'toolbox') {
            activeNav = 'me';
            const ov = doc.getElementById('sfr_sub_overlay');
            if (ov) ov.classList.remove('open');
            const quickTab = modal.querySelector('.sum-tab[data-tab="quick"]');
            if (quickTab) quickTab.click();
            return;
          }
          activeNav = target;
          updateNavActive();
          renderOverlay();
        };
      });
    }
  }

  // 定时同步模式状态（检测是否在好友页 / 是否在私聊中）
  win.setInterval(() => {
    const modal = doc.getElementById('st_sum_modal');
    if (!modal) return;
    mountShell(modal);

    const frPane = modal.querySelector('.sum-pane[data-pane="friends"]');
    const isFriendsActive = !!(frPane && frPane.classList.contains('active'));
    const isInChat = !!(frPane && frPane.classList.contains('in-chat'));

    modal.classList.toggle('sfr-app-mode', isFriendsActive);
    modal.classList.toggle('sfr-in-chat', isInChat);

    if (!isFriendsActive) {
      const ov = doc.getElementById('sfr_sub_overlay');
      if (ov) ov.classList.remove('open');
    }
  }, 250);
})();
// 底部导航栏纯白不透明补丁
(function () {
  const doc = (window.parent || window).document;
  if (doc.getElementById('sfr_nav_solid_patch')) return;
  const s = doc.createElement('style');
  s.id = 'sfr_nav_solid_patch';
  s.textContent = '#sfr_bottom_nav{background:#FFFFFF!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}';
  doc.head.appendChild(s);
})();
