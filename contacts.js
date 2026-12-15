// Sum-Toolbox 独立模块：全屏联系人列表 (contacts.js)
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_contacts_v1) return;
  win.__st_sum_contacts_v1 = true;

  const K_RECENT = 'st_toolbox_recent_chars_v1';
  const K_BOND = 'st_toolbox_bond_v1';
  const lsGet = (k) => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;
  const avUrl = (av) => av ? `/thumbnail?type=avatar&file=${encodeURIComponent(av)}` : '';
  const avFb = (av) => av ? `/characters/${encodeURIComponent(av)}` : '';

  function ensureCSS() {
    if (doc.getElementById('st_sum_contacts_css')) return;
    const st = doc.createElement('style');
    st.id = 'st_sum_contacts_css';
    st.textContent = `
      #st_sum_contacts_page {
        position: fixed; inset: 0; z-index: 999995;
        background: #F4F5F7; color: #111827;
        display: flex; flex-direction: column;
        padding-top: env(safe-area-inset-top, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
      }
      #st_sum_contacts_page * { box-sizing: border-box; }
      .sc-head {
        background: #FFF; padding: 14px 16px 12px;
        border-bottom: 1px solid #ECEEF2; flex: none;
      }
      .sc-head-top {
        display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;
      }
      .sc-title { font-size: 16px; font-weight: 600; }
      .sc-close {
        background: #F3F4F6; color: #4B5563; border: none;
        width: 28px; height: 28px; border-radius: 50%; font-size: 14px; cursor: pointer;
      }
      .sc-search {
        width: 100%; background: #F3F4F6; border: none; border-radius: 10px;
        padding: 9px 12px; font-size: 13px; outline: none; color: #111827;
      }
      .sc-body { flex: 1; overflow-y: auto; padding: 12px 14px; -webkit-overflow-scrolling: touch; }
      .sc-sec { font-size: 11.5px; color: #6B7280; margin: 4px 0 8px 4px; font-weight: 500; }
      .sc-recent { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 12px; }
      .sc-recent-item {
        flex: none; width: 58px; display: flex; flex-direction: column; align-items: center; gap: 5px; cursor: pointer;
      }
      .sc-recent-item img {
        width: 46px; height: 46px; border-radius: 14px; object-fit: cover; background: #E5E7EB;
      }
      .sc-recent-item span {
        font-size: 11px; color: #374151; width: 100%; text-align: center;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .sc-list {
        background: #FFF; border-radius: 14px; overflow: hidden;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
      }
      .sc-row {
        display: flex; align-items: center; gap: 12px; padding: 11px 14px;
        border-bottom: 1px solid #F3F4F6; cursor: pointer;
      }
      .sc-row:last-child { border-bottom: none; }
      .sc-row:active { background: #F9FAFB; }
      .sc-row.active { background: #F1F5F9; }
      .sc-row img {
        width: 42px; height: 42px; border-radius: 11px; object-fit: cover; background: #E5E7EB; flex: none;
      }
      .sc-info { min-width: 0; flex: 1; }
      .sc-name-line { display: flex; align-items: center; gap: 6px; }
      .sc-name { font-size: 14px; font-weight: 600; color: #111827; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .sc-tag { font-size: 10px; background: #F3F4F6; color: #4B5563; padding: 1px 6px; border-radius: 99px; flex: none; }
      .sc-sub { font-size: 11.5px; color: #9CA3AF; margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    `;
    doc.head.appendChild(st);
  }

  async function switchToChar(idx, avatar, name) {
    const cx = getCtx();
    if (!cx) return;
    let targetIdx = idx;
    if (avatar && Array.isArray(cx.characters)) {
      const f = cx.characters.findIndex(x => x && x.avatar === avatar);
      if (f !== -1) targetIdx = f;
    }
    if (targetIdx < 0) return;
    if (typeof cx.selectCharacterById === 'function') {
      await cx.selectCharacterById(String(targetIdx));
      if (typeof win.sumNotify === 'function') win.sumNotify(`已切换到：${name}`);
    }
  }

  function openContacts() {
    ensureCSS();
    const old = doc.getElementById('st_sum_contacts_page');
    if (old) old.remove();

    const cx = getCtx();
    const chars = (cx && Array.isArray(cx.characters)) ? cx.characters : [];
    const bondMap = (() => { try { return JSON.parse(lsGet(K_BOND) || '{}'); } catch (e) { return {}; } })();
    const recent = (() => { try { return JSON.parse(lsGet(K_RECENT) || '[]'); } catch (e) { return []; } })();

    const page = doc.createElement('div');
    page.id = 'st_sum_contacts_page';
    page.innerHTML = `
      <div class="sc-head">
        <div class="sc-head-top">
          <span class="sc-title">联系人 (${chars.length})</span>
          <button class="sc-close" id="sc_close_btn">✕</button>
        </div>
        <input id="sc_search_input" class="sc-search" placeholder="搜索联系人名字或备注...">
      </div>
      <div class="sc-body">
        <div id="sc_recent_wrap"></div>
        <div class="sc-sec">全部联系人</div>
        <div id="sc_list_wrap" class="sc-list"></div>
      </div>
    `;
    doc.body.appendChild(page);
    doc.getElementById('sc_close_btn').onclick = () => page.remove();

    // 渲染最近常聊
    const recWrap = doc.getElementById('sc_recent_wrap');
    if (recent.length) {
      recWrap.innerHTML = `<div class="sc-sec">最近常聊</div><div class="sc-recent" id="sc_recent_row"></div>`;
      const row = doc.getElementById('sc_recent_row');
      recent.forEach(rc => {
        const it = doc.createElement('div');
        it.className = 'sc-recent-item';
        it.innerHTML = `<img src="${avUrl(rc.avatar)}" onerror="this.src='${avFb(rc.avatar)}'"><span></span>`;
        it.querySelector('span').textContent = rc.name;
        it.onclick = async () => { page.remove(); await switchToChar(rc.id, rc.avatar, rc.name); };
        row.appendChild(it);
      });
    }

    // 渲染全部联系人
    function renderList(kw = '') {
      const wrap = doc.getElementById('sc_list_wrap');
      const k = kw.trim().toLowerCase();
      wrap.innerHTML = '';
      const matched = chars.map((ch, idx) => ({ ch, idx })).filter(({ ch }) => {
        if (!ch || !ch.name) return false;
        if (!k) return true;
        return ch.name.toLowerCase().includes(k) || (ch.data?.creator_notes || '').toLowerCase().includes(k);
      });
      if (!matched.length) {
        wrap.innerHTML = '<div style="padding:20px;text-align:center;color:#9CA3AF;font-size:12.5px;">没有找到联系人</div>';
        return;
      }
      matched.forEach(({ ch, idx }) => {
        const row = doc.createElement('div');
        row.className = 'sc-row' + (String(cx?.characterId) === String(idx) ? ' active' : '');
        const b = bondMap[ch.avatar];
        const tag = (b && b.floors) ? `${b.floors}楼` : '';
        const sub = (ch.data?.creator_notes || ch.description || '点击开始聊天').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        row.innerHTML = `
          <img src="${avUrl(ch.avatar)}" onerror="this.src='${avFb(ch.avatar)}'">
          <div class="sc-info">
            <div class="sc-name-line"><span class="sc-name"></span>${tag ? `<span class="sc-tag">${tag}</span>` : ''}</div>
            <div class="sc-sub"></div>
          </div>
        `;
        row.querySelector('.sc-name').textContent = ch.name;
        row.querySelector('.sc-sub').textContent = sub;
        row.onclick = async () => { page.remove(); await switchToChar(idx, ch.avatar, ch.name); };
        wrap.appendChild(row);
      });
    }

    renderList('');
    doc.getElementById('sc_search_input').oninput = (e) => renderList(e.target.value);
  }

  // 暴露给全局（点消息页右上角在线胶囊也能直接打开联系人）
  win.openSumContacts = openContacts;

  // 在扩展菜单加一个「联系人列表」入口
  const t = win.setInterval(() => {
    const menu = doc.getElementById('extensionsMenu');
    if (!menu || doc.getElementById('st_sum_contacts_btn')) return;
    win.clearInterval(t);
    const btn = doc.createElement('div');
    btn.id = 'st_sum_contacts_btn';
    btn.className = 'list-group-item flex-container flexGap5';
    btn.style.cursor = 'pointer';
    btn.innerHTML = `<div class="fa-solid fa-address-book extensionsMenuExtensionButton" style="color:#6B7280;"></div><span>联系人列表</span>`;
    btn.onclick = () => { openContacts(); doc.getElementById('extensionsMenuButton')?.click(); };
    menu.appendChild(btn);
  }, 800);
})();
