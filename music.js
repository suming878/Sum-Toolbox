// ==========================================================================
// 【Sum工具箱独立模块：music.js v3.7 · 纯白 iPod + 网易云VIP扫码 + 播放模式 + 双人SVG头像框】
// ==========================================================================
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_music_v37) return;
  win.__st_sum_music_v37 = true;

  const K_MY_ID = 'st_sum_friend_myid_v1';
  const K_PLAYLIST = 'st_sum_music_playlist_v3';
  const K_STATS = 'st_sum_music_stats_v2';
  const K_SHOP = 'st_sum_music_shop_v1';
  const K_WY_COOKIE = 'st_sum_wy_vip_cookie_v1';
  const K_WY_API = 'st_sum_wy_api_base_v1';
  const TOPIC_PRE = 'st_sum_cloud_v6/music/';
  const INV_PRE = 'st_sum_cloud_v6/music_inv/';

  const lsGet = k => { try { return win.localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { win.localStorage.setItem(k, v); } catch (e) {} };
  const getCtx = () => (win.SillyTavern && typeof win.SillyTavern.getContext === 'function') ? win.SillyTavern.getContext() : null;
  const myId = lsGet(K_MY_ID) || `sum-${Math.random().toString(36).slice(2, 6)}`;

  const loadList = () => { try { return JSON.parse(lsGet(K_PLAYLIST) || '[]'); } catch (e) { return []; } };
  const saveList = arr => lsSet(K_PLAYLIST, JSON.stringify(arr.slice(0, 200)));
  const loadStats = () => { try { return JSON.parse(lsGet(K_STATS) || '{}'); } catch (e) { return {}; } };
  const saveStats = obj => lsSet(K_STATS, JSON.stringify(obj));

  const DEFAULT_SHOP = { stars: 3, owned: ['none'], equipped: 'none', partnerEquipped: 'none', lastCheckin: '' };
  const loadShop = () => { try { return Object.assign({}, DEFAULT_SHOP, JSON.parse(lsGet(K_SHOP) || '{}')); } catch (e) { return { ...DEFAULT_SHOP }; } };
  const saveShop = s => lsSet(K_SHOP, JSON.stringify(s));

  const DEFAULT_WY_APIS = [
    'https://netease-cloud-music-api-beta-lyart.vercel.app',
    'https://music-api.heheda.top',
    'https://ncm.zhenxin.me'
  ];
  function getWyApis() {
    const custom = (lsGet(K_WY_API) || '').trim().replace(/\/+$/, '');
    return custom ? [custom, ...DEFAULT_WY_APIS] : DEFAULT_WY_APIS;
  }

  // 12 款精致纯矢量 SVG 头像框（零 Emoji，支持给自己和 Char/好友佩戴）
  const FRAMES = [
    { id: 'none', name: '无框', price: 0, svg: '' },
    {
      id: 'ribbon', name: '丝带蝴蝶结', price: 10,
      svg: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="29" stroke="#FBCFE8" stroke-width="1.6"/><circle cx="40" cy="40" r="31.5" stroke="#FCE7F3" stroke-width="1" stroke-dasharray="3 3"/><path d="M40 11 C35 6, 27 8, 29 13 C31 16, 37 14, 40 12 Z" fill="#F9A8D4" stroke="#F472B6" stroke-width="1"/><path d="M40 11 C45 6, 53 8, 51 13 C49 16, 43 14, 40 12 Z" fill="#F9A8D4" stroke="#F472B6" stroke-width="1"/><circle cx="40" cy="11.5" r="2.2" fill="#FFFFFF" stroke="#F472B6" stroke-width="1"/><path d="M38.5 13.5 L35 19 M41.5 13.5 L45 19" stroke="#F472B6" stroke-width="1.2" stroke-linecap="round"/></svg>`
    },
    {
      id: 'cat', name: '软萌猫耳', price: 18,
      svg: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="29" stroke="#E5E7EB" stroke-width="1.5"/><path d="M19 25 L22 10 L33 17 Z" fill="#FFFFFF" stroke="#9CA3AF" stroke-width="1.4" stroke-linejoin="round"/><path d="M22.5 22 L24 14 L30 18 Z" fill="#FBCFE8"/><path d="M61 25 L58 10 L47 17 Z" fill="#FFFFFF" stroke="#9CA3AF" stroke-width="1.4" stroke-linejoin="round"/><path d="M57.5 22 L56 14 L50 18 Z" fill="#FBCFE8"/></svg>`
    },
    {
      id: 'bunny', name: '软萌兔耳', price: 24,
      svg: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="29" stroke="#E5E7EB" stroke-width="1.5"/><path d="M27 16 C23 4, 31 2, 34 13" fill="#FFFFFF" stroke="#D1D5DB" stroke-width="1.5" stroke-linejoin="round"/><path d="M28.5 14.5 C26.5 7, 30.5 6.5, 32 13" fill="#FBCFE8"/><path d="M53 16 C57 4, 49 2, 46 13" fill="#FFFFFF" stroke="#D1D5DB" stroke-width="1.5" stroke-linejoin="round"/><path d="M51.5 14.5 C53.5 7, 49.5 6.5, 48 13" fill="#FBCFE8"/><circle cx="20" cy="56" r="2" fill="#FBCFE8"/><circle cx="60" cy="56" r="2" fill="#FBCFE8"/></svg>`
    },
    {
      id: 'bear', name: '小熊圆耳', price: 30,
      svg: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="29" stroke="#E7D8C9" stroke-width="1.5"/><circle cx="22" cy="18" r="7" fill="#F5EBE0" stroke="#C8B6A6" stroke-width="1.4"/><circle cx="22" cy="18" r="3.4" fill="#E3D5CA"/><circle cx="58" cy="18" r="7" fill="#F5EBE0" stroke="#C8B6A6" stroke-width="1.4"/><circle cx="58" cy="18" r="3.4" fill="#E3D5CA"/></svg>`
    },
    {
      id: 'sakura', name: '樱花花环', price: 38,
      svg: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="29.5" stroke="#FBCFE8" stroke-width="1.4"/><g fill="#FCE7F3" stroke="#F472B6" stroke-width="0.9"><circle cx="20" cy="22" r="4"/><circle cx="60" cy="22" r="3.5"/><circle cx="17" cy="54" r="3.2"/><circle cx="62" cy="56" r="4"/></g><circle cx="20" cy="22" r="1.2" fill="#F472B6"/><circle cx="62" cy="56" r="1.2" fill="#F472B6"/></svg>`
    },
    {
      id: 'starlight', name: '星轨银环', price: 48,
      svg: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="29.5" stroke="#CBD5E1" stroke-width="1.3"/><ellipse cx="40" cy="40" rx="35" ry="13" transform="rotate(-24 40 40)" stroke="#94A3B8" stroke-width="1" stroke-dasharray="2 2.5" opacity=".75"/><path d="M64 16 L65.4 19.6 L69 21 L65.4 22.4 L64 26 L62.6 22.4 L59 21 L62.6 19.6 Z" fill="#94A3B8"/><path d="M16 56 L17 58.5 L19.5 59.5 L17 60.5 L16 63 L15 60.5 L12.5 59.5 L15 58.5 Z" fill="#CBD5E1"/></svg>`
    },
    {
      id: 'devil', name: '暗夜恶魔角', price: 58,
      svg: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="29" stroke="#374151" stroke-width="1.4"/><path d="M21 23 C16 14, 21 8, 28 15" fill="#1F2937" stroke="#111827" stroke-width="1.3" stroke-linejoin="round"/><path d="M59 23 C64 14, 59 8, 52 15" fill="#1F2937" stroke="#111827" stroke-width="1.3" stroke-linejoin="round"/><path d="M62 56 L68 62 L64 64 Z" fill="#1F2937"/></svg>`
    },
    {
      id: 'butterfly', name: '流光蝶翼', price: 68,
      svg: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="29.5" stroke="#DDD6FE" stroke-width="1.3"/><path d="M60 22 C67 14, 73 20, 65 26 C70 29, 65 34, 60 28 Z" fill="#EDE9FE" stroke="#8B5CF6" stroke-width="1.1" stroke-linejoin="round"/><path d="M60 22 C54 15, 50 21, 56 26 C52 29, 57 33, 60 28 Z" fill="#F5F3FF" stroke="#8B5CF6" stroke-width="1.1" stroke-linejoin="round"/><circle cx="18" cy="58" r="1.6" fill="#C4B5FD"/><circle cx="23" cy="63" r="1.1" fill="#A78BFA"/></svg>`
    },
    {
      id: 'wings', name: '天使羽翼', price: 82,
      svg: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="29" stroke="#E2E8F0" stroke-width="1.4"/><path d="M12 36 C4 32, 3 41, 10 43 C5 45, 6 51, 13 50 C10 53, 12 57, 17 54" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4" stroke-linejoin="round"/><path d="M68 36 C76 32, 77 41, 70 43 C75 45, 74 51, 67 50 C70 53, 68 57, 63 54" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4" stroke-linejoin="round"/><ellipse cx="40" cy="7.5" rx="9" ry="2.5" stroke="#FCD34D" stroke-width="1.4"/></svg>`
    },
    {
      id: 'pearl', name: '法式珍珠链', price: 95,
      svg: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="30.5" stroke="#E5E7EB" stroke-width="2.6" stroke-dasharray="0.1 6.4" stroke-linecap="round"/><circle cx="40" cy="40" r="29" stroke="#F3F4F6" stroke-width="1"/><path d="M40 70 L40 74" stroke="#D1D5DB" stroke-width="1.2"/><circle cx="40" cy="75.5" r="2.3" fill="#FFFFFF" stroke="#D1D5DB" stroke-width="1.2"/></svg>`
    },
    {
      id: 'moon', name: '星月垂链', price: 108,
      svg: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="29.5" stroke="#CBD5E1" stroke-width="1.3"/><path d="M22 14 A7 7 0 1 0 30 22 A5.2 5.2 0 1 1 22 14 Z" fill="#FDE68A" stroke="#D97706" stroke-width="1"/><path d="M58 60 L58 70 M63 54 L63 63" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="1.5 1.5"/><circle cx="58" cy="71.5" r="2" fill="#FDE68A" stroke="#D97706" stroke-width="0.9"/><circle cx="63" cy="64.5" r="1.5" fill="#FFFFFF" stroke="#94A3B8" stroke-width="0.9"/></svg>`
    },
    {
      id: 'crown', name: '珍珠皇冠', price: 120,
      svg: `<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="29.5" stroke="#E5C07B" stroke-width="1.4"/><circle cx="40" cy="40" r="32" stroke="#F3E5AB" stroke-width="1" stroke-dasharray="1.5 4.5" stroke-linecap="round"/><path d="M31 13 L33 6 L37.5 10 L40 4.5 L42.5 10 L47 6 L49 13 Z" fill="#FEF3C7" stroke="#D97706" stroke-width="1.2" stroke-linejoin="round"/><circle cx="40" cy="4" r="1.4" fill="#FFFFFF" stroke="#D97706" stroke-width="1"/><circle cx="33" cy="5.5" r="1.1" fill="#FFFFFF" stroke="#D97706" stroke-width="1"/><circle cx="47" cy="5.5" r="1.1" fill="#FFFFFF" stroke="#D97706" stroke-width="1"/></svg>`
    }
  ];

  function getFrameSvg(id) {
    const f = FRAMES.find(x => x.id === id);
    return f ? f.svg : '';
  }

  let myProfile = { name: lsGet('st_sum_friend_myname_v1') || '我', avatar: '' };
  let friendsCache = [];

  function syncFromIDB(cb) {
    if (!win.indexedDB) { cb && cb(); return; }
    try {
      const req = win.indexedDB.open('ST_Sum_Friends_DB_v1', 1);
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv')) { cb && cb(); return; }
        const tx = db.transaction('kv', 'readonly').objectStore('kv');
        const g1 = tx.get('profile_full'), g2 = tx.get('friends_full');
        let done = 0;
        const fin = () => { if (++done === 2 && cb) cb(); };
        g1.onsuccess = () => { if (g1.result?.v) myProfile = Object.assign(myProfile, g1.result.v); fin(); };
        g1.onerror = fin;
        g2.onsuccess = () => { if (Array.isArray(g2.result?.v)) friendsCache = g2.result.v; fin(); };
        g2.onerror = fin;
      };
      req.onerror = () => cb && cb();
    } catch (e) { cb && cb(); }
  }
  syncFromIDB();

  const SVG = {
    down: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    dotsV: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/></svg>`,
    dotsH: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>`,
    star: `<svg width="13" height="13" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    music: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    play: `<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg>`,
    pause: `<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.2" height="16" rx="1.2"/><rect x="13.8" y="4" width="4.2" height="16" rx="1.2"/></svg>`,
    prev: `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="19 20 9 12 19 4 19 20"/><rect x="5" y="4" width="2.4" height="16" rx="1"/></svg>`,
    next: `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 4 15 12 5 20 5 4"/><rect x="16.6" y="4" width="2.4" height="16" rx="1"/></svg>`,
    wPrev: `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="5" width="2.5" height="14"/><polygon points="13 12 21 5 21 19"/><polygon points="5.5 12 13.5 5 13.5 19"/></svg>`,
    wNext: `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="18.5" y="5" width="2.5" height="14"/><polygon points="11 12 3 5 3 19"/><polygon points="18.5 12 10.5 5 10.5 19"/></svg>`,
    wPlay: `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="3 5 13 12 3 19"/><rect x="15" y="5" width="2.5" height="14"/><rect x="19" y="5" width="2.5" height="14"/></svg>`,
    loopList: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`,
    loopOne: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/><path d="M11 10h1v4"/></svg>`,
    shuffle: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/></svg>`,
    list: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="14" y2="18"/></svg>`,
    chatFill: `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.5 3 2 6.8 2 11.5c0 2.5 1.3 4.8 3.4 6.3-.2 1.2-.8 2.4-1.4 3.1 1.6-.1 3.3-.7 4.4-1.4 1.1.3 2.3.5 3.6.5 5.5 0 10-3.8 10-8.5S17.5 3 12 3z"/></svg>`,
    chatLine: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`,
    heart: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    plus: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`,
    send: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`
  };

  let audio = doc.getElementById('st_sum_global_audio');
  if (!audio) {
    audio = doc.createElement('audio');
    audio.id = 'st_sum_global_audio';
    audio.crossOrigin = 'anonymous';
    audio.style.display = 'none';
    doc.body.appendChild(audio);
  }

  let client = null, curRoom = '', partner = null, isRemote = false, liked = false;
  let playMode = 'list'; // 'list' | 'one' | 'shuffle'
  let curTrack = { title: '未播放歌曲', artist: '点右下角导入网易云歌单', cover: '', url: '', wyId: '', swapped: false };
  let myBubbleTimer = null, partnerBubbleTimer = null, lastChatStarTs = 0, listenTick = 0;
  let swapBadgeText = '换源', isSwapping = false, qrTimer = null;
  const swappedTrackKeys = new Set();

  // ========== 网易云 VIP 音源直取 + 免费换源 ==========
  async function fetchWyVipUrl(songId) {
    const cookie = (lsGet(K_WY_COOKIE) || '').trim();
    if (!songId || !cookie) return '';
    for (const base of getWyApis()) {
      try {
        const r = await win.fetch(`${base}/song/url/v1?id=${songId}&level=exhigh&cookie=${encodeURIComponent(cookie)}&timestamp=${Date.now()}`);
        if (!r.ok) continue;
        const j = await r.json();
        const u = j?.data?.[0]?.url;
        if (u && /^https?:\/\//i.test(u)) return u.replace(/^http:\/\//i, 'https://');
      } catch (e) {}
    }
    return '';
  }

  async function searchFullAudioUrl(title, artist) {
    const cleanTitle = String(title || '').replace(/\s*[\(（\[【].*?[\)）\]】]/g, '').trim();
    const cleanArtist = String(artist || '').split(/[/,&、]/)[0].trim();
    const kw = encodeURIComponent(`${cleanTitle} ${cleanArtist}`.trim());

    for (const src of ['kuwo', 'joox']) {
      try {
        const sr = await win.fetch(`https://music-api.gdstudio.xyz/api.php?types=search&source=${src}&name=${kw}&count=3&pages=1`);
        if (!sr.ok) continue;
        const arr = await sr.json();
        if (!Array.isArray(arr) || !arr.length) continue;
        for (const item of arr) {
          const sid = item.id || item.url_id;
          if (!sid) continue;
          const ur = await win.fetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=${src}&id=${encodeURIComponent(sid)}&br=320`);
          if (!ur.ok) continue;
          const uj = await ur.json();
          if (uj && uj.url && /^https?:\/\//i.test(uj.url)) return uj.url;
        }
      } catch (e) {}
    }
    return '';
  }

  async function trySwapSource(force = false) {
    if (!curTrack || !curTrack.title || isSwapping) return;
    const key = `${curTrack.title}_${curTrack.artist}`;
    if (!force && (curTrack.swapped || swappedTrackKeys.has(key))) return;

    isSwapping = true;
    swappedTrackKeys.add(key);
    swapBadgeText = '解析中...';
    updateUI();

    let newUrl = '';
    if (curTrack.wyId && lsGet(K_WY_COOKIE)) newUrl = await fetchWyVipUrl(curTrack.wyId);
    if (!newUrl) newUrl = await searchFullAudioUrl(curTrack.title, curTrack.artist);
    isSwapping = false;

    if (newUrl && newUrl !== curTrack.url) {
      const oldUrl = curTrack.url;
      curTrack.url = newUrl;
      curTrack.swapped = true;
      swapBadgeText = lsGet(K_WY_COOKIE) && curTrack.wyId ? 'VIP完整' : '完整源';

      const list = loadList();
      const idx = list.findIndex(x => x.url === oldUrl || (x.title === curTrack.title && x.artist === curTrack.artist));
      if (idx >= 0) { list[idx].url = newUrl; list[idx].swapped = true; saveList(list); }

      const resumeTime = audio.currentTime || 0;
      audio.src = newUrl;
      audio.play().then(() => {
        if (resumeTime > 1 && resumeTime < 25) { try { audio.currentTime = resumeTime; } catch (e) {} }
        broadcastState('play');
      }).catch(() => {});
    } else {
      swapBadgeText = '试听';
    }
    updateUI();
  }

  audio.addEventListener('loadedmetadata', () => {
    if (audio.duration > 0 && audio.duration < 48 && !curTrack.swapped) trySwapSource(false);
    else if (audio.duration >= 48) { swapBadgeText = curTrack.swapped ? 'VIP完整' : '完整'; updateUI(); }
  });
  audio.addEventListener('error', () => {
    if (curTrack && curTrack.title && !curTrack.swapped) trySwapSource(false);
  });

  // ========== 网易云扫码登录弹窗 ==========
  function openWyQrModal(onLoggedIn) {
    doc.getElementById('sum_wy_qr_ov')?.remove();
    win.clearInterval(qrTimer);
    const ov = doc.createElement('div'); ov.id = 'sum_wy_qr_ov'; ov.className = 'smu-sheet-ov';
    const hasCookie = !!lsGet(K_WY_COOKIE);
    ov.innerHTML = `
      <div class="smu-sheet" style="align-items:center;text-align:center;">
        <div style="width:100%;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:15px;font-weight:700;color:#111827;">网易云 VIP 扫码登录</span>
          <button id="smu_qr_c" style="background:#F3F4F6;color:#4B5563;border:none;border-radius:99px;padding:5px 12px;font-size:12px;cursor:pointer;">关闭</button>
        </div>
        <div id="smu_qr_box" style="width:176px;height:176px;border-radius:14px;background:#F7F8FA;border:1px solid #ECEEF2;display:flex;align-items:center;justify-content:center;overflow:hidden;">
          <span style="font-size:12px;color:#9CA3AF;">正在获取二维码...</span>
        </div>
        <div id="smu_qr_st" style="font-size:12px;color:#4B5563;">请用网易云音乐 App 扫码确认登录（凭证仅存本地）</div>
        <div style="width:100%;display:flex;gap:6px;">
          <button id="smu_qr_chk" style="flex:1;background:#18181B;color:#FFF;border:none;border-radius:10px;padding:8px 0;font-size:12px;font-weight:600;cursor:pointer;">我已确认登录</button>
          <button id="smu_qr_ref" style="background:#F3F4F6;color:#111827;border:none;border-radius:10px;padding:0 14px;font-size:12px;font-weight:600;cursor:pointer;">刷新码</button>
        </div>
        <input id="smu_qr_api" value="${lsGet(K_WY_API) || ''}" placeholder="可选：自定义网易云API地址 (留空用默认)" style="width:100%;box-sizing:border-box;background:#F7F8FA;border:1px solid #E5E7EB;border-radius:10px;padding:7px 10px;font-size:11.5px;outline:none;">
        ${hasCookie ? `<button id="smu_qr_out" style="background:#FEF2F2;color:#EF4444;border:none;border-radius:99px;padding:6px 14px;font-size:11.5px;font-weight:600;cursor:pointer;">退出当前 VIP 登录</button>` : ''}
      </div>
    `;
    doc.body.appendChild(ov);

    let activeBase = '', activeKey = '', checking = false;
    const stEl = ov.querySelector('#smu_qr_st');

    const checkOnce = async (isManual = false) => {
      if (!activeBase || !activeKey || checking) return;
      checking = true;
      if (isManual) stEl.textContent = '正在向网易云确认授权状态...';
      try {
        const chk = await win.fetch(`${activeBase}/login/qr/check?key=${encodeURIComponent(activeKey)}&noCookie=true&timestamp=${Date.now()}`);
        const chj = await chk.json();
        if (chj.code === 800) {
          stEl.textContent = '二维码已过期（800），请点「刷新码」重新扫';
          win.clearInterval(qrTimer);
        } else if (chj.code === 801) {
          if (isManual) stEl.textContent = '等待扫码中（801），请先在网易云里点确认';
        } else if (chj.code === 802) {
          stEl.textContent = '已扫码（802），请在网易云 App 里点「确认登录」';
        } else if (chj.code === 803) {
          if (chj.cookie) {
            lsSet(K_WY_COOKIE, chj.cookie);
            stEl.textContent = '登录成功！已解锁 VIP 完整版播放';
            close();
            onLoggedIn && onLoggedIn();
          } else {
            stEl.textContent = '授权成功但该节点未返回凭证，请换一个节点或点刷新重试';
            win.clearInterval(qrTimer);
          }
        } else {
          stEl.textContent = `状态异常 (${chj.code || '未知'})，请点刷新码重试`;
        }
      } catch (e) {
        if (isManual) stEl.textContent = '网络请求失败，请检查网络或点刷新码';
      } finally {
        checking = false;
      }
    };

    const onVis = () => { if (!doc.hidden) checkOnce(false); };
    doc.addEventListener('visibilitychange', onVis);

    const close = () => {
      win.clearInterval(qrTimer);
      doc.removeEventListener('visibilitychange', onVis);
      ov.remove();
    };
    ov.onclick = e => { if (e.target === ov) close(); };
    ov.querySelector('#smu_qr_c').onclick = close;
    ov.querySelector('#smu_qr_chk').onclick = () => checkOnce(true);
    const outBtn = ov.querySelector('#smu_qr_out');
    if (outBtn) outBtn.onclick = () => { lsSet(K_WY_COOKIE, ''); close(); onLoggedIn && onLoggedIn(); };

    async function loadQr() {
      win.clearInterval(qrTimer);
      activeBase = ''; activeKey = '';
      const box = ov.querySelector('#smu_qr_box');
      box.innerHTML = '<span style="font-size:12px;color:#9CA3AF;">正在连接节点...</span>';

      for (const base of getWyApis()) {
        try {
          const kr = await win.fetch(`${base}/login/qr/key?timestamp=${Date.now()}`);
          if (!kr.ok) continue;
          const kj = await kr.json();
          const unikey = kj?.data?.unikey;
          if (!unikey) continue;

          const cr = await win.fetch(`${base}/login/qr/create?key=${encodeURIComponent(unikey)}&qrimg=true&timestamp=${Date.now()}`);
          if (!cr.ok) continue;
          const cj = await cr.json();
          const qrimg = cj?.data?.qrimg;
          if (!qrimg) continue;

          activeBase = base;
          activeKey = unikey;
          box.innerHTML = `<img src="${qrimg}" style="width:100%;height:100%;object-fit:contain;">`;
          stEl.textContent = '请用网易云扫码，确认后切回点「我已确认登录」';
          qrTimer = win.setInterval(() => checkOnce(false), 2500);
          return;
        } catch (e) {}
      }
      box.innerHTML = '<span style="font-size:11.5px;color:#EF4444;padding:12px;">公共节点暂时繁忙</span>';
      stEl.textContent = '公共节点限流，可稍后再试或在下方填入自定义网易云 API 地址';
    }

    ov.querySelector('#smu_qr_ref').onclick = () => {
      lsSet(K_WY_API, (ov.querySelector('#smu_qr_api').value || '').trim());
      loadQr();
    };
    loadQr();
  }

  function addStars(n = 1) {
    const shop = loadShop();
    shop.stars = (shop.stars || 0) + n;
    saveShop(shop);
    const pill = doc.getElementById('smu_star_pill');
    if (pill) { pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump'); }
    updateUI();
  }

  function loadMQTT(cb) {
    if (win.mqtt) return cb();
    if (doc.getElementById('st_sum_mqtt_cdn')) {
      const w = win.setInterval(() => { if (win.mqtt) { win.clearInterval(w); cb(); } }, 250);
      return;
    }
    const sc = doc.createElement('script');
    sc.id = 'st_sum_mqtt_cdn';
    sc.src = 'https://cdn.jsdelivr.net/npm/mqtt@5.3.4/dist/mqtt.min.js';
    sc.onload = () => cb();
    doc.head.appendChild(sc);
  }

  function initMQTT() {
    if (client) return;
    loadMQTT(() => {
      client = win.mqtt.connect('wss://broker.emqx.io:8084/mqtt', {
        clientId: `sum_mu37_${myId}_${Math.random().toString(16).slice(2, 6)}`,
        clean: true, keepalive: 30, reconnectPeriod: 3000
      });
      client.on('connect', () => {
        client.subscribe(`${INV_PRE}${myId}`);
        if (curRoom) client.subscribe(`${TOPIC_PRE}${curRoom}`);
      });
      client.on('message', (topic, raw) => {
        try {
          const d = JSON.parse(raw.toString());
          if (!d || d.from === myId) return;
          if (topic === `${INV_PRE}${myId}`) { showInvitePopup(d); return; }
          if (topic === `${TOPIC_PRE}${curRoom}`) {
            if (d.action === 'bubble' && d.text) { showAvatarBubble('partner', d.text); return; }
            if (partner && d.from === partner.id) partner.joined = true;
            if (d.action === 'join') { broadcastState('sync'); updateUI(); return; }
            applyRemoteState(d);
          }
        } catch (e) {}
      });
    });
  }
  initMQTT();

  function broadcastState(action = 'sync') {
    if (!client || !client.connected || !curRoom || isRemote || (partner && partner.isChar)) return;
    const payload = {
      from: myId, action,
      title: curTrack.title, artist: curTrack.artist || '', cover: curTrack.cover || '', url: curTrack.url, wyId: curTrack.wyId || '',
      playing: !audio.paused, time: audio.currentTime || 0, ts: Date.now()
    };
    try { client.publish(`${TOPIC_PRE}${curRoom}`, JSON.stringify(payload), { qos: 0, retain: true }); } catch (e) {}
  }

  function applyRemoteState(d) {
    isRemote = true;
    try {
      if (d.url && d.url !== curTrack.url) {
        curTrack = { title: d.title || '好友分享的音乐', artist: d.artist || '未知歌手', cover: d.cover || '', url: d.url, wyId: d.wyId || '', swapped: false };
        swapBadgeText = '换源';
        audio.src = d.url;
      }
      if (typeof d.time === 'number' && Math.abs((audio.currentTime || 0) - d.time) > 1.8) audio.currentTime = d.time;
      if (d.playing && audio.paused && audio.src) audio.play().catch(() => {});
      else if (!d.playing && !audio.paused) audio.pause();
      updateUI();
    } finally {
      win.setTimeout(() => { isRemote = false; }, 350);
    }
  }

  function bindPartner(p, sendInvite = false) {
    if (!p || !p.id) return;
    if (curRoom && client && client.connected) client.unsubscribe(`${TOPIC_PRE}${curRoom}`);
    partner = { id: p.id, name: p.name || p.id, avatar: p.avatar || '', isChar: !!p.isChar, joined: !!p.isChar || !sendInvite };

    if (partner.isChar) {
      curRoom = '';
      showAvatarBubble('partner', `在听《${curTrack.title}》吗？`);
    } else {
      curRoom = [myId, partner.id].sort().join('_');
      if (client && client.connected) {
        client.subscribe(`${TOPIC_PRE}${curRoom}`);
        if (sendInvite) {
          client.publish(`${INV_PRE}${partner.id}`, JSON.stringify({
            from: myId, name: myProfile.name || '好友', room: curRoom, track: curTrack.title, ts: Date.now()
          }), { qos: 0 });
        } else {
          broadcastState('join');
        }
      }
    }
    updateUI();
  }

  function showAvatarBubble(who, text, keepMs = 9000) {
    const el = doc.getElementById(who === 'me' ? 'smu_my_bbl' : 'smu_p_bbl');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    if (who === 'me') {
      win.clearTimeout(myBubbleTimer);
      myBubbleTimer = win.setTimeout(() => el.classList.remove('show'), keepMs);
    } else {
      win.clearTimeout(partnerBubbleTimer);
      partnerBubbleTimer = win.setTimeout(() => el.classList.remove('show'), keepMs);
    }
  }

  async function sendBubbleMsg(text) {
    const clean = (text || '').trim();
    if (!clean) return;
    showAvatarBubble('me', clean);

    const now = Date.now();
    if (now - lastChatStarTs > 60000) { lastChatStarTs = now; addStars(1); }

    if (!partner) return;
    if (!partner.isChar) {
      if (client && client.connected && curRoom) {
        try { client.publish(`${TOPIC_PRE}${curRoom}`, JSON.stringify({ from: myId, action: 'bubble', text: clean, ts: now }), { qos: 0 }); } catch (e) {}
      }
      return;
    }

    showAvatarBubble('partner', '...', 25000);
    const ctx = getCtx();
    try {
      if (ctx && typeof ctx.generateQuietPrompt === 'function') {
        const prompt = `你现在是${partner.name}，正在和${myProfile.name || '用户'}戴着耳机一起听歌，当前播放的歌曲是《${curTrack.title}》（歌手：${curTrack.artist || '未知'}）。对方刚对你耳语说：「${clean}」。请直接以${partner.name}的口吻简短回复一句话（不超过28个字，自然亲密，不要加引号或括号动作描写）。`;
        const reply = await ctx.generateQuietPrompt({ quietPrompt: prompt });
        const finalTxt = String(reply || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim().slice(0, 60);
        if (finalTxt) { showAvatarBubble('partner', finalTxt, 12000); return; }
      }
    } catch (e) {}

    const fallbacks = ['这首歌挺好听的。', '嗯，我在听呢。', '跟你一起听很舒服。', '这句旋律我挺喜欢的。'];
    showAvatarBubble('partner', fallbacks[Math.floor(Math.random() * fallbacks.length)], 9000);
  }

  function pickNextTrack(dir = 1) {
    const list = loadList();
    if (!list.length) return null;
    const i = list.findIndex(x => x.url === curTrack.url);
    if (playMode === 'shuffle' && list.length > 1) {
      let r = i;
      while (r === i) r = Math.floor(Math.random() * list.length);
      return list[r];
    }
    return list[(i + dir + list.length) % list.length];
  }

  audio.addEventListener('ended', () => {
    if (playMode === 'one') {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }
    const next = pickNextTrack(1);
    if (next) playTrack(next);
  });

  win.setInterval(() => {
    if (!audio.paused && partner && partner.id) {
      const stats = loadStats();
      if (!stats[partner.id]) stats[partner.id] = { sec: 0 };
      stats[partner.id].sec += 1;
      saveStats(stats);
      listenTick += 1;
      if (listenTick >= 300) { listenTick = 0; addStars(1); }
      else updateUI();
    }
  }, 1000);

  function fmtDur(sec) {
    const h = Math.floor((sec || 0) / 3600), m = Math.floor(((sec || 0) % 3600) / 60);
    return `一起听了 ${h} 小时 ${m} 分钟`;
  }
  function fmtTime(sec) {
    if (!sec || isNaN(sec)) return '00:00';
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  }

  function injectCSS() {
    if (doc.getElementById('sum_music_v37_css')) return;
    const st = doc.createElement('style');
    st.id = 'sum_music_v37_css';
    st.textContent = `
      @keyframes smuBump { 0%{transform:scale(1)} 40%{transform:scale(1.18)} 100%{transform:scale(1)} }
      #sum_music_full {
        position: fixed; top: 0; left: 0; right: 0;
        z-index: 999998; background: #F9FAFC;
        display: flex; flex-direction: column; justify-content: space-between;
        padding: calc(env(safe-area-inset-top, 0px) + 10px) 22px calc(env(safe-area-inset-bottom, 0px) + 14px);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
        box-sizing: border-box; overflow: hidden;
      }
      .smu-top { display: flex; align-items: center; justify-content: space-between; flex: none; }
      .smu-icon-btn { width: 36px; height: 36px; border-radius: 50%; border: none; background: transparent; color: #374151; display: flex; align-items: center; justify-content: center; cursor: pointer; }
      .smu-star-pill {
        display: inline-flex; align-items: center; gap: 5px; background: #EFF1F5;
        border: 1px solid #E5E7EB; border-radius: 99px; padding: 5px 12px;
        font-size: 13px; font-weight: 700; color: #374151; cursor: pointer;
      }
      .smu-star-pill.bump { animation: smuBump 0.35s ease; }

      .smu-head-av { display: flex; flex-direction: column; align-items: center; gap: 8px; flex: none; position: relative; z-index: 5; }
      .smu-av-pair { display: flex; align-items: flex-start; justify-content: center; gap: 28px; }
      .smu-av-slot { position: relative; display: flex; flex-direction: column; align-items: center; }

      .smu-av-box { position: relative; width: 54px; height: 54px; overflow: visible; cursor: pointer; }
      .smu-av-deco { position: absolute; inset: -13px; pointer-events: none; z-index: 3; }
      .smu-av-deco svg { width: 100%; height: 100%; display: block; overflow: visible; }
      .smu-av {
        width: 54px; height: 54px; border-radius: 50%; background: #F3F4F6;
        border: 2px solid #FFF; overflow: hidden; display: flex; align-items: center; justify-content: center;
        font-size: 17px; font-weight: 700; color: #6B7280; box-shadow: 0 4px 14px rgba(17,24,39,.07);
        box-sizing: border-box; position: relative; z-index: 1;
      }
      .smu-av.dashed { border: 1.6px dashed #D1D5DB; box-shadow: none; background: #FFF; }
      .smu-av img { width: 100%; height: 100%; object-fit: cover; display: block; }

      .smu-bbl {
        position: absolute; top: 66px; left: 50%; transform: translateX(-50%) translateY(-4px) scale(0.92);
        min-width: 44px; max-width: 148px; width: max-content;
        background: #FFFFFF; color: #1F2937; border: 1px solid #ECEEF2;
        border-radius: 13px; padding: 6px 10px; font-size: 11.5px; line-height: 1.38;
        box-shadow: 0 6px 18px rgba(17, 24, 39, 0.09); text-align: center;
        word-break: break-word; opacity: 0; pointer-events: none; z-index: 12;
        transition: opacity 0.22s ease, transform 0.24s cubic-bezier(.22, 1, .36, 1);
      }
      .smu-bbl::before {
        content: ''; position: absolute; top: -5px; left: 50%; transform: translateX(-50%) rotate(45deg);
        width: 8px; height: 8px; background: #FFFFFF;
        border-left: 1px solid #ECEEF2; border-top: 1px solid #ECEEF2;
      }
      .smu-bbl.show { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
      .smu-dur { font-size: 12px; color: #9CA3AF; letter-spacing: .2px; }

      .smu-ipod-wrap { flex: 1; display: flex; align-items: center; justify-content: center; min-height: 0; padding: 6px 0; }
      .smu-ipod {
        width: 210px; height: 320px; border-radius: 22px;
        background: linear-gradient(145deg, #FFFFFF 0%, #F4F5F7 100%);
        border: 1px solid #E5E7EB;
        box-shadow: 0 22px 44px rgba(17, 24, 39, 0.11), inset 0 2px 3px #FFFFFF, inset 0 -3px 6px rgba(0, 0, 0, 0.04);
        padding: 15px 14px 18px; display: flex; flex-direction: column; align-items: center; justify-content: space-between;
        box-sizing: border-box; flex: none;
      }
      .smu-lcd {
        width: 100%; height: 122px; border-radius: 7px; background: #FFFFFF;
        border: 2px solid #27272A; box-shadow: inset 0 1px 4px rgba(0,0,0,.14);
        display: flex; flex-direction: column; overflow: hidden; box-sizing: border-box;
      }
      .smu-lcd-bar {
        height: 18px; background: linear-gradient(180deg, #E5E7EB 0%, #D1D5DB 100%);
        border-bottom: 1px solid #C5C8CE; padding: 0 6px;
        display: flex; align-items: center; justify-content: space-between;
        font-size: 9px; font-weight: 700; color: #374151; flex: none;
      }
      .smu-bat { width: 14px; height: 8px; border: 1px solid #4B5563; border-radius: 1.5px; padding: 1px; box-sizing: border-box; display: flex; }
      .smu-bat i { display: block; width: 80%; height: 100%; background: #22C55E; }
      .smu-lcd-main { flex: 1; display: flex; align-items: center; gap: 8px; padding: 8px; min-height: 0; }
      .smu-lcd-cov {
        width: 56px; height: 56px; border-radius: 3px; background: #F3F4F6;
        overflow: hidden; flex: none; display: flex; align-items: center; justify-content: center;
        color: #9CA3AF; box-shadow: 0 2px 6px rgba(0,0,0,.1);
      }
      .smu-lcd-cov img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .smu-lcd-meta { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 3px; }
      .smu-lcd-t { font-size: 11px; font-weight: 700; color: #111827; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .smu-lcd-a { font-size: 9.5px; color: #6B7280; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .smu-lcd-foot { padding: 0 8px 6px; display: flex; align-items: center; gap: 5px; font-size: 8px; color: #6B7280; }
      .smu-lcd-prog { flex: 1; height: 5px; background: #E5E7EB; border-radius: 2px; overflow: hidden; }
      .smu-lcd-prog-fill { height: 100%; width: 0%; background: linear-gradient(180deg, #60A5FA 0%, #2563EB 100%); }

      .smu-wheel {
        width: 138px; height: 138px; border-radius: 50%; background: #ECEEF2;
        border: 1px solid #E2E4E9; position: relative;
        display: flex; align-items: center; justify-content: center;
        box-shadow: inset 0 2px 5px rgba(0,0,0,.04);
      }
      .smu-w-btn {
        position: absolute; background: transparent; border: none; color: #9CA3AF;
        font-size: 9px; font-weight: 700; letter-spacing: .5px; cursor: pointer;
        padding: 9px; display: flex; align-items: center; justify-content: center;
      }
      .smu-w-btn:active { color: #111827; }
      .smu-w-top { top: 3px; }
      .smu-w-bot { bottom: 3px; }
      .smu-w-left { left: 3px; }
      .smu-w-right { right: 3px; }
      .smu-w-center {
        width: 48px; height: 48px; border-radius: 50%; background: #FFFFFF;
        border: 1px solid #E5E7EB; box-shadow: inset 0 1px 3px rgba(0,0,0,.05); cursor: pointer;
      }

      .smu-bottom { flex: none; display: flex; flex-direction: column; gap: 12px; }

      #smu_chat_float {
        position: fixed; left: 14px; right: 14px; bottom: calc(env(safe-area-inset-bottom, 0px) + 14px);
        z-index: 999999; display: none; align-items: center; gap: 8px;
        background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 99px;
        padding: 5px 6px 5px 15px;
        box-shadow: 0 12px 30px rgba(17, 24, 39, 0.14);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
      }
      #smu_chat_float.open { display: flex; }
      #smu_chat_float input { flex: 1; border: none; background: transparent; font-size: 13.5px; color: #111827; outline: none; min-width: 0; }
      #smu_chat_float .smu-send-btn { width: 32px; height: 32px; border-radius: 50%; border: none; background: #18181B; color: #FFF; display: flex; align-items: center; justify-content: center; cursor: pointer; flex: none; }
      #smu_chat_float .smu-cancel-btn { background: #F3F4F6; color: #6B7280; border: none; border-radius: 99px; padding: 6px 10px; font-size: 11.5px; cursor: pointer; flex: none; }

      .smu-info-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .smu-info-l { min-width: 0; flex: 1; }
      .smu-title-line { display: flex; align-items: center; gap: 6px; }
      .smu-song-name { font-size: 18px; font-weight: 700; color: #1F2937; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .smu-swap-tag {
        font-size: 9.5px; font-weight: 700; color: #6B7280; background: #ECEEF2;
        border: none; padding: 2px 6px; border-radius: 5px; flex: none; cursor: pointer;
      }
      .smu-artist { font-size: 13px; color: #6B7280; margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .smu-info-r { display: flex; align-items: center; gap: 12px; flex: none; }
      .smu-chat-fab { width: 38px; height: 38px; border-radius: 50%; background: #ECEEF2; color: #4B5563; border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; }

      .smu-seek-box { display: flex; flex-direction: column; gap: 6px; }
      .smu-prog-wrap { position: relative; height: 18px; display: flex; align-items: center; }
      .smu-prog-track { position: relative; width: 100%; height: 3px; background: #E5E7EB; border-radius: 99px; }
      .smu-prog-fill { position: absolute; left: 0; top: 0; height: 100%; width: 0%; background: #374151; border-radius: 99px; }
      .smu-prog-thumb {
        position: absolute; top: 50%; left: 0%; transform: translate(-50%, -50%);
        width: 8px; height: 8px; border-radius: 50%; background: #1F2937;
        box-shadow: 0 1px 4px rgba(0,0,0,.25); pointer-events: none;
      }
      .smu-seek-real { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; margin: 0; cursor: pointer; }
      .smu-time-row { display: flex; justify-content: space-between; font-size: 10.5px; color: #9CA3AF; font-variant-numeric: tabular-nums; }

      .smu-ctrls { display: flex; align-items: center; justify-content: space-between; padding: 0 4px; color: #27272A; }
      .smu-ctrls button { background: transparent; border: none; color: inherit; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 6px; }

      .smu-foot-bar { display: flex; align-items: center; justify-content: center; position: relative; padding-top: 2px; }
      .smu-seg {
        display: inline-flex; align-items: center; background: #FFFFFF;
        border: 1px solid #ECEEF2; border-radius: 99px; padding: 2px;
        box-shadow: 0 2px 8px rgba(17,24,39,.04);
      }
      .smu-seg-btn {
        width: 46px; height: 26px; border-radius: 99px; border: none;
        background: transparent; color: #9CA3AF; display: flex; align-items: center; justify-content: center; cursor: pointer;
      }
      .smu-seg-btn.active { background: #ECEEF2; color: #1F2937; }
      .smu-foot-more { position: absolute; right: 2px; background: transparent; border: none; color: #9CA3AF; padding: 6px; cursor: pointer; display: flex; }

      .smu-sheet-ov { position: fixed; inset: 0; z-index: 999999; background: rgba(0,0,0,.35); display: flex; align-items: flex-end; justify-content: center; }
      .smu-sheet { width: 100%; max-height: 82%; background: #FFF; border-radius: 22px 22px 0 0; padding: 16px 16px calc(20px + env(safe-area-inset-bottom,0px)); display: flex; flex-direction: column; gap: 12px; box-sizing: border-box; overflow-y: auto; }
      .smu-tab-row { display: flex; gap: 8px; background: #F4F5F7; padding: 3px; border-radius: 12px; }
      .smu-tab-btn { flex: 1; border: none; background: transparent; color: #6B7280; padding: 7px 0; border-radius: 9px; font-size: 12.5px; font-weight: 600; cursor: pointer; }
      .smu-tab-btn.active { background: #FFFFFF; color: #111827; box-shadow: 0 1px 4px rgba(0,0,0,.06); }
      .smu-shop-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
      .smu-shop-card {
        background: #F7F8FA; border: 1.5px solid transparent; border-radius: 16px;
        padding: 16px 6px 11px; display: flex; flex-direction: column; align-items: center; gap: 9px; cursor: pointer;
      }
      .smu-shop-card.equipped { border-color: #18181B; background: #FFFFFF; }
      #sum_mu_inv_banner {
        position: fixed; top: calc(env(safe-area-inset-top, 0px) + 10px); left: 50%; transform: translateX(-50%);
        width: calc(100% - 24px); max-width: 400px; z-index: 9999999;
        background: #FFFFFF; border: 1px solid #ECEEF2; border-radius: 16px; padding: 10px 12px;
        box-shadow: 0 10px 28px rgba(17,24,39,.12); display: flex; align-items: center; gap: 10px; box-sizing: border-box;
      }
    `;
    doc.head.appendChild(st);
  }

  // 星星小铺：支持给自己戴 / 给 Char(或好友) 戴
  function openStarShop() {
    doc.getElementById('sum_mu_shop_ov')?.remove();
    const ov = doc.createElement('div'); ov.id = 'sum_mu_shop_ov'; ov.className = 'smu-sheet-ov';
    const today = new Date().toISOString().slice(0, 10);
    let wearTarget = 'me'; // 'me' | 'partner'

    const renderShop = () => {
      const shop = loadShop();
      const checked = shop.lastCheckin === today;
      const pName = partner ? partner.name : 'Char / TA';
      const curEq = wearTarget === 'me' ? (shop.equipped || 'none') : (shop.partnerEquipped || 'none');
      const previewAv = wearTarget === 'me'
        ? (myProfile.avatar ? `<img src="${myProfile.avatar}">` : (myProfile.name || '我').slice(0, 1))
        : (partner && partner.avatar ? `<img src="${partner.avatar}">` : (partner ? partner.name.slice(0, 1) : 'TA'));

      ov.innerHTML = `
        <div class="smu-sheet">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="font-size:15.5px;font-weight:700;color:#111827;">星星小铺 · 头像框</span>
              <span class="smu-star-pill" style="padding:3px 10px;font-size:12px;">${SVG.star}<span>${shop.stars}</span></span>
            </div>
            <button id="smu_sh_close" style="background:#F3F4F6;color:#4B5563;border:none;border-radius:99px;padding:5px 12px;font-size:12px;cursor:pointer;">完成</button>
          </div>
          <div class="smu-tab-row">
            <button id="smu_sh_me" class="smu-tab-btn ${wearTarget === 'me' ? 'active' : ''}">给自己戴</button>
            <button id="smu_sh_ta" class="smu-tab-btn ${wearTarget === 'partner' ? 'active' : ''}">给 ${pName} 戴</button>
          </div>
          <div style="background:#F7F8FA;border-radius:14px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="font-size:11.5px;color:#6B7280;line-height:1.45;">
              <div>一起听歌每满 5 分钟 +1 星星</div>
              <div>发送气泡耳语每分钟 +1 星星</div>
            </div>
            <button id="smu_sh_checkin" style="background:${checked ? '#E5E7EB' : '#18181B'};color:${checked ? '#9CA3AF' : '#FFF'};border:none;border-radius:99px;padding:6px 13px;font-size:12px;font-weight:600;cursor:pointer;flex:none;">${checked ? '今日已签' : '签到 +3'}</button>
          </div>
          <div class="smu-shop-grid" id="smu_sh_grid"></div>
        </div>
      `;
      ov.querySelector('#smu_sh_close').onclick = () => ov.remove();
      ov.querySelector('#smu_sh_me').onclick = () => { wearTarget = 'me'; renderShop(); };
      ov.querySelector('#smu_sh_ta').onclick = () => { wearTarget = 'partner'; renderShop(); };
      ov.querySelector('#smu_sh_checkin').onclick = () => {
        if (checked) return;
        const s = loadShop(); s.stars = (s.stars || 0) + 3; s.lastCheckin = today;
        saveShop(s); renderShop(); updateUI();
      };

      const grid = ov.querySelector('#smu_sh_grid');
      FRAMES.forEach(fr => {
        const owned = shop.owned.includes(fr.id);
        const eq = curEq === fr.id;
        const card = doc.createElement('div');
        card.className = `smu-shop-card ${eq ? 'equipped' : ''}`;
        card.innerHTML = `
          <div class="smu-av-box" style="width:48px;height:48px;">
            <div class="smu-av" style="width:48px;height:48px;font-size:14px;">${previewAv}</div>
            <div class="smu-av-deco" style="inset:-11px;">${fr.svg}</div>
          </div>
          <div style="font-size:12px;font-weight:700;color:#111827;margin-top:2px;">${fr.name}</div>
          <div style="font-size:10.5px;font-weight:600;color:${eq ? '#10B981' : (owned ? '#6B7280' : '#D97706')};">${eq ? '已佩戴' : (owned ? '点击佩戴' : `${fr.price} 星星兑换`)}</div>
        `;
        card.onclick = () => {
          const s = loadShop();
          const setEq = id => {
            if (wearTarget === 'me') s.equipped = id;
            else s.partnerEquipped = id;
          };
          if (s.owned.includes(fr.id)) {
            setEq(fr.id); saveShop(s); renderShop(); updateUI();
          } else if (s.stars >= fr.price) {
            s.stars -= fr.price; s.owned.push(fr.id); setEq(fr.id);
            saveShop(s); renderShop(); updateUI();
          } else {
            win.alert(`星星还差 ${fr.price - s.stars} 颗`);
          }
        };
        grid.appendChild(card);
      });
    };

    doc.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    renderShop();
  }

  function showInvitePopup(d) {
    injectCSS();
    syncFromIDB(() => {
      doc.getElementById('sum_mu_inv_banner')?.remove();
      const fr = friendsCache.find(x => x.id === d.from) || { id: d.from, name: d.name || '好友', avatar: '' };
      const el = doc.createElement('div');
      el.id = 'sum_mu_inv_banner';
      el.innerHTML = `
        <div style="width:38px;height:38px;border-radius:50%;background:#F3F4F6;overflow:hidden;flex:none;display:flex;align-items:center;justify-content:center;font-weight:700;color:#4B5563;">${fr.avatar ? `<img src="${fr.avatar}" style="width:100%;height:100%;object-fit:cover;">` : fr.name.slice(0, 1)}</div>
        <div style="min-width:0;flex:1;">
          <div style="font-size:13px;font-weight:700;color:#111827;">${fr.name} <span style="font-size:11px;font-weight:400;color:#9CA3AF;">邀请一起听歌</span></div>
          <div style="font-size:12px;color:#4B5563;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${d.track || '快来和我一起听歌吧'}</div>
        </div>
        <button id="smu_inv_acc" style="background:#18181B;color:#FFF;border:none;border-radius:99px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;flex:none;">接受</button>
        <button id="smu_inv_ign" style="background:#F3F4F6;color:#6B7280;border:none;border-radius:99px;padding:6px 10px;font-size:12px;cursor:pointer;flex:none;">关闭</button>
      `;
      doc.body.appendChild(el);
      el.querySelector('#smu_inv_ign').onclick = () => el.remove();
      el.querySelector('#smu_inv_acc').onclick = () => { el.remove(); bindPartner(fr, false); openMusicFull(); };
      win.setTimeout(() => el.remove(), 12000);
    });
  }

  function openPartnerPicker() {
    syncFromIDB(() => {
      doc.getElementById('sum_mu_picker_ov')?.remove();
      let pickTab = 'friends';
      const ov = doc.createElement('div'); ov.id = 'sum_mu_picker_ov'; ov.className = 'smu-sheet-ov';
      ov.innerHTML = `
        <div class="smu-sheet">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:15px;font-weight:700;color:#111827;">选择一起听歌对象</span>
            <button id="smu_pk_close" style="background:#F3F4F6;color:#4B5563;border:none;border-radius:99px;padding:5px 12px;font-size:12px;cursor:pointer;">关闭</button>
          </div>
          <div class="smu-tab-row">
            <button id="smu_tb_fr" class="smu-tab-btn active">好友</button>
            <button id="smu_tb_ch" class="smu-tab-btn">角色 (Char)</button>
          </div>
          <div id="smu_pk_list" style="display:flex;flex-direction:column;gap:8px;max-height:320px;overflow-y:auto;"></div>
        </div>
      `;
      doc.body.appendChild(ov);
      ov.onclick = e => { if (e.target === ov) ov.remove(); };
      ov.querySelector('#smu_pk_close').onclick = () => ov.remove();

      const box = ov.querySelector('#smu_pk_list');
      const renderTab = () => {
        ov.querySelector('#smu_tb_fr').classList.toggle('active', pickTab === 'friends');
        ov.querySelector('#smu_tb_ch').classList.toggle('active', pickTab === 'chars');
        box.innerHTML = '';

        if (pickTab === 'friends') {
          if (!friendsCache.length) { box.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12.5px;padding:24px 0;">还没有好友</div>'; return; }
          friendsCache.forEach(fr => {
            const row = doc.createElement('div');
            row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:#F7F8FA;border-radius:14px;';
            row.innerHTML = `<div style="display:flex;align-items:center;gap:10px;min-width:0;"><div style="width:36px;height:36px;border-radius:50%;background:#E5E7EB;overflow:hidden;flex:none;display:flex;align-items:center;justify-content:center;font-weight:700;color:#4B5563;">${fr.avatar ? `<img src="${fr.avatar}" style="width:100%;height:100%;object-fit:cover;">` : (fr.name || '友').slice(0, 1)}</div><span style="font-size:13.5px;font-weight:600;color:#111827;">${fr.name}</span></div><button style="background:#18181B;color:#FFF;border:none;border-radius:99px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;">邀请</button>`;
            row.querySelector('button').onclick = () => {
              bindPartner({ ...fr, isChar: false }, true); ov.remove();
              if (win.toastr) win.toastr.info(`已向「${fr.name}」发送听歌邀请`, 'Sum好友联机');
            };
            box.appendChild(row);
          });
        } else {
          const ctx = getCtx();
          const chars = (ctx && Array.isArray(ctx.characters)) ? ctx.characters : [];
          if (!chars.length) { box.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12.5px;padding:24px 0;">未检测到酒馆角色卡</div>'; return; }
          chars.slice(0, 50).forEach(ch => {
            if (!ch || !ch.name) return;
            const avUrl = ch.avatar ? `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}` : '';
            const row = doc.createElement('div');
            row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:#F7F8FA;border-radius:14px;';
            row.innerHTML = `<div style="display:flex;align-items:center;gap:10px;min-width:0;"><div style="width:36px;height:36px;border-radius:50%;background:#E5E7EB;overflow:hidden;flex:none;display:flex;align-items:center;justify-content:center;font-weight:700;color:#4B5563;">${avUrl ? `<img src="${avUrl}" style="width:100%;height:100%;object-fit:cover;">` : ch.name.slice(0, 1)}</div><span style="font-size:13.5px;font-weight:600;color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ch.name}</span></div><button style="background:#18181B;color:#FFF;border:none;border-radius:99px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;">一起听</button>`;
            row.querySelector('button').onclick = () => {
              bindPartner({ id: `char_${ch.avatar || ch.name}`, name: ch.name, avatar: avUrl, isChar: true }, false);
              ov.remove();
            };
            box.appendChild(row);
          });
        }
      };

      ov.querySelector('#smu_tb_fr').onclick = () => { pickTab = 'friends'; renderTab(); };
      ov.querySelector('#smu_tb_ch').onclick = () => { pickTab = 'chars'; renderTab(); };
      renderTab();
    });
  }

  async function importNetease(rawInput, mode, statusEl, onDone) {
    const clean = String(rawInput || '').trim();
    if (!clean) { statusEl.textContent = '请先输入歌单链接、歌单ID 或 网易云UID'; return; }

    let pid = '';
    if (mode === 'uid') {
      const uidMatch = clean.match(/id=(\d+)/) || clean.match(/(\d{5,})/);
      if (!uidMatch) { statusEl.textContent = '未识别到有效 UID'; return; }
      const uid = uidMatch[1];
      statusEl.textContent = `正在通过 UID (${uid}) 查找「我喜欢的音乐」...`;
      for (const base of getWyApis()) {
        try {
          const r = await win.fetch(`${base}/user/playlist?uid=${uid}`);
          if (!r.ok) continue;
          const j = await r.json();
          if (j && Array.isArray(j.playlist) && j.playlist.length) { pid = String(j.playlist[0].id); break; }
        } catch (e) {}
      }
      if (!pid) { statusEl.textContent = 'UID 查询繁忙，请直接复制「我喜欢的音乐」分享链接导入'; return; }
    } else {
      const m = clean.match(/id=(\d+)/) || clean.match(/(\d{6,})/);
      if (!m) { statusEl.textContent = '未识别到歌单 ID，请粘贴网易云歌单分享链接'; return; }
      pid = m[1];
    }

    statusEl.textContent = `正在导入歌单 (${pid})...`;
    const apis = [
      `https://api.injahow.cn/meting/?type=playlist&id=${pid}`,
      `https://api.i-meto.com/meting/api?server=netease&type=playlist&id=${pid}`
    ];
    for (const api of apis) {
      try {
        const res = await win.fetch(api);
        if (!res.ok) continue;
        const data = await res.json();
        if (Array.isArray(data) && data.length) {
          const imported = data.map(s => {
            const idMatch = String(s.url || '').match(/id=(\d+)/);
            return {
              title: s.name || s.title || '未知歌曲',
              artist: s.artist || s.author || '未知歌手',
              cover: s.pic || s.cover || '',
              url: s.url || '',
              wyId: idMatch ? idMatch[1] : '',
              swapped: false
            };
          }).filter(x => x.url);
          if (imported.length) {
            saveList(imported);
            statusEl.textContent = `导入成功！共 ${imported.length} 首`;
            playTrack(imported[0]);
            onDone && onDone();
            return;
          }
        }
      } catch (e) {}
    }
    statusEl.textContent = '导入失败：请确认歌单已设为公开，或稍后重试';
  }

  function openPlaylistSheet() {
    doc.getElementById('sum_mu_pl_ov')?.remove();
    const ov = doc.createElement('div'); ov.id = 'sum_mu_pl_ov'; ov.className = 'smu-sheet-ov';
    const hasVip = !!lsGet(K_WY_COOKIE);
    ov.innerHTML = `
      <div class="smu-sheet">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:15.5px;font-weight:700;color:#111827;">歌单与网易云 VIP</span>
          <div style="display:flex;gap:6px;">
            <button id="smu_qr_open" style="background:${hasVip ? '#ECFDF5' : '#18181B'};color:${hasVip ? '#059669' : '#FFF'};border:none;border-radius:99px;padding:5px 12px;font-size:11.5px;font-weight:600;cursor:pointer;">${hasVip ? 'VIP 已登录' : '扫码登 VIP'}</button>
            <button id="smu_pl_c" style="background:#F3F4F6;color:#4B5563;border:none;border-radius:99px;padding:5px 12px;font-size:12px;cursor:pointer;">完成</button>
          </div>
        </div>
        <div style="background:#F7F8FA;border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:7px;">
          <div style="font-size:12px;font-weight:700;color:#111827;">导入网易云「我喜欢的音乐」/ 歌单</div>
          <input id="smu_wy_inp" placeholder="粘贴网易云歌单链接、歌单ID 或 用户UID" style="background:#FFF;border:1px solid #E5E7EB;border-radius:10px;padding:8px 10px;font-size:12px;outline:none;">
          <div style="display:flex;gap:6px;">
            <button id="smu_wy_btn_pl" style="flex:1;background:#18181B;color:#FFF;border:none;border-radius:10px;padding:7px 0;font-size:12px;font-weight:600;cursor:pointer;">按歌单链接/ID导入</button>
            <button id="smu_wy_btn_uid" style="flex:1;background:#FFFFFF;color:#111827;border:1px solid #E5E7EB;border-radius:10px;padding:7px 0;font-size:12px;font-weight:600;cursor:pointer;">按用户 UID 导入</button>
          </div>
          <div id="smu_wy_st" style="font-size:11px;color:#6B7280;">${hasVip ? '已登录网易云 VIP，播放 VIP 曲目将优先直取完整版' : '点右上角「扫码登 VIP」可直连你的网易云会员播放完整版'}</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12.5px;font-weight:700;color:#374151;">当前歌单</span>
          <button id="smu_add_t" style="background:#F3F4F6;color:#111827;border:none;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:600;cursor:pointer;">+ 手动加直链</button>
        </div>
        <div id="smu_add_box" style="display:none;flex-direction:column;gap:6px;background:#F7F8FA;padding:10px;border-radius:12px;">
          <input id="smu_in_name" placeholder="歌名" style="background:#FFF;border:1px solid #E5E7EB;border-radius:8px;padding:7px 10px;font-size:12px;outline:none;">
          <input id="smu_in_url" placeholder="音频直链 (https://...mp3)" style="background:#FFF;border:1px solid #E5E7EB;border-radius:8px;padding:7px 10px;font-size:12px;outline:none;">
          <button id="smu_in_save" style="background:#18181B;color:#FFF;border:none;border-radius:8px;padding:7px 0;font-size:12px;font-weight:600;cursor:pointer;">添加并播放</button>
        </div>
        <div id="smu_pl_list" style="display:flex;flex-direction:column;gap:6px;max-height:220px;overflow-y:auto;"></div>
      </div>
    `;
    doc.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#smu_pl_c').onclick = () => ov.remove();
    ov.querySelector('#smu_qr_open').onclick = () => { ov.remove(); openWyQrModal(() => openPlaylistSheet()); };
    const addBox = ov.querySelector('#smu_add_box');
    ov.querySelector('#smu_add_t').onclick = () => { addBox.style.display = addBox.style.display === 'none' ? 'flex' : 'none'; };

    const renderList = () => {
      const box = ov.querySelector('#smu_pl_list');
      const list = loadList();
      box.innerHTML = '';
      if (!list.length) { box.innerHTML = '<div style="text-align:center;color:#9CA3AF;font-size:12px;padding:18px 0;">暂无歌曲，上方可一键导入网易云歌单</div>'; return; }
      list.forEach((it, idx) => {
        const active = curTrack.url === it.url;
        const row = doc.createElement('div');
        row.style.cssText = `display:flex;align-items:center;justify-content:space-between;padding:9px 11px;border-radius:11px;background:${active ? '#18181B' : '#F7F8FA'};color:${active ? '#FFF' : '#111827'};cursor:pointer;gap:8px;`;
        row.innerHTML = `<div style="min-width:0;flex:1;"><div style="font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${it.title}</div><div style="font-size:10.5px;opacity:.65;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${it.artist || ''}</div></div><span class="mu-del" style="font-size:12px;opacity:.6;padding:2px 6px;">×</span>`;
        row.onclick = e => {
          if (e.target.classList.contains('mu-del')) { const next = loadList(); next.splice(idx, 1); saveList(next); renderList(); return; }
          playTrack(it); renderList();
        };
        box.appendChild(row);
      });
    };
    renderList();

    ov.querySelector('#smu_wy_btn_pl').onclick = () => importNetease(ov.querySelector('#smu_wy_inp').value, 'playlist', ov.querySelector('#smu_wy_st'), renderList);
    ov.querySelector('#smu_wy_btn_uid').onclick = () => importNetease(ov.querySelector('#smu_wy_inp').value, 'uid', ov.querySelector('#smu_wy_st'), renderList);
    ov.querySelector('#smu_in_save').onclick = () => {
      const title = (ov.querySelector('#smu_in_name').value || '').trim() || '未命名歌曲';
      const url = (ov.querySelector('#smu_in_url').value || '').trim();
      if (!/^https?:\/\//i.test(url)) return win.alert('请输入 http/https 音频直链');
      const list = loadList(); list.unshift({ title, artist: '本地直链', cover: '', url, wyId: '', swapped: true }); saveList(list);
      ov.querySelector('#smu_in_name').value = ''; ov.querySelector('#smu_in_url').value = '';
      addBox.style.display = 'none';
      playTrack(list[0]); renderList();
    };
  }

  async function playTrack(track) {
    if (!track || !track.url) return;
    curTrack = { ...track };
    swapBadgeText = track.swapped ? '完整源' : '换源';

    if (track.wyId && lsGet(K_WY_COOKIE) && !track.swapped) {
      swapBadgeText = 'VIP解析...';
      updateUI();
      const vipUrl = await fetchWyVipUrl(track.wyId);
      if (vipUrl) {
        curTrack.url = vipUrl;
        curTrack.swapped = true;
        swapBadgeText = 'VIP完整';
      }
    }

    audio.src = curTrack.url;
    audio.play().then(() => broadcastState('play')).catch(() => {});
    updateUI();
  }

  function updateUI() {
    const root = doc.getElementById('sum_music_full');
    if (!root) return;
    const stats = loadStats();
    const st = (partner && stats[partner.id]) ? stats[partner.id] : { sec: 0 };
    const shop = loadShop();

    root.querySelector('#smu_star_cnt').textContent = String(shop.stars || 0);
    root.querySelector('#smu_dur_txt').textContent = partner ? fmtDur(st.sec) : '点右侧头像选好友或 Char 一起听';

    const myDeco = root.querySelector('#smu_my_deco');
    if (myDeco) myDeco.innerHTML = getFrameSvg(shop.equipped || 'none');

    const pAv = root.querySelector('#smu_p_av');
    const pDeco = root.querySelector('#smu_p_deco');
    if (partner) {
      pAv.className = 'smu-av';
      pAv.innerHTML = partner.avatar ? `<img src="${partner.avatar}">` : `<span>${partner.name.slice(0, 1)}</span>`;
      if (pDeco) pDeco.innerHTML = getFrameSvg(shop.partnerEquipped || 'none');
    } else {
      pAv.className = 'smu-av dashed';
      pAv.innerHTML = SVG.plus;
      if (pDeco) pDeco.innerHTML = '';
    }

    const modeBtn = root.querySelector('#smu_loop_btn');
    if (modeBtn) {
      if (playMode === 'one') { modeBtn.innerHTML = SVG.loopOne; modeBtn.title = '单曲循环'; modeBtn.style.color = '#111827'; }
      else if (playMode === 'shuffle') { modeBtn.innerHTML = SVG.shuffle; modeBtn.title = '随机播放'; modeBtn.style.color = '#111827'; }
      else { modeBtn.innerHTML = SVG.loopList; modeBtn.title = '列表循环'; modeBtn.style.color = '#6B7280'; }
    }

    root.querySelector('#smu_lcd_t').textContent = curTrack.title;
    root.querySelector('#smu_lcd_a').textContent = curTrack.artist || '';
    root.querySelector('#smu_song_name').textContent = curTrack.title;
    root.querySelector('#smu_swap_btn').textContent = swapBadgeText;
    root.querySelector('#smu_artist_name').textContent = `${curTrack.artist || '未知歌手'} >`;

    const covEl = root.querySelector('#smu_lcd_cov');
    covEl.innerHTML = curTrack.cover ? `<img src="${curTrack.cover}">` : SVG.music;

    root.querySelector('#smu_play_btn').innerHTML = audio.paused ? SVG.play : SVG.pause;
    root.querySelector('#smu_cur_t').textContent = fmtTime(audio.currentTime);
    root.querySelector('#smu_tot_t').textContent = fmtTime(audio.duration);
    root.querySelector('#smu_lcd_cur').textContent = fmtTime(audio.currentTime);
    root.querySelector('#smu_lcd_rem').textContent = audio.duration ? `-${fmtTime(audio.duration - audio.currentTime)}` : '-00:00';

    const pct = audio.duration ? Math.min(100, Math.max(0, (audio.currentTime / audio.duration) * 100)) : 0;
    root.querySelector('#smu_seek').value = Math.round(pct);
    root.querySelector('#smu_prog_fill').style.width = `${pct}%`;
    root.querySelector('#smu_prog_thumb').style.left = `${pct}%`;
    root.querySelector('#smu_lcd_fill').style.width = `${pct}%`;
  }

  audio.addEventListener('timeupdate', updateUI);
  audio.addEventListener('play', updateUI);
  audio.addEventListener('pause', updateUI);

  function syncFloatChatPos() {
    const bar = doc.getElementById('smu_chat_float');
    if (!bar || !bar.classList.contains('open')) return;
    if (win.visualViewport) {
      const kbH = Math.max(0, win.innerHeight - win.visualViewport.height - win.visualViewport.offsetTop);
      bar.style.bottom = kbH > 40 ? `${kbH + 10}px` : 'calc(env(safe-area-inset-bottom, 0px) + 14px)';
    }
  }
  if (win.visualViewport) {
    win.visualViewport.addEventListener('resize', syncFloatChatPos);
    win.visualViewport.addEventListener('scroll', syncFloatChatPos);
  }

  function openMusicFull(targetPartner = null) {
    injectCSS();
    syncFromIDB(() => {
      if (targetPartner && (!partner || partner.id !== targetPartner.id)) bindPartner(targetPartner, false);
      doc.getElementById('sum_music_full')?.remove();
      doc.getElementById('smu_chat_float')?.remove();

      const lockedH = Math.max(win.innerHeight || 0, doc.documentElement.clientHeight || 0, 660);

      const root = doc.createElement('div');
      root.id = 'sum_music_full';
      root.style.height = `${lockedH}px`;
      root.innerHTML = `
        <div class="smu-top">
          <button id="smu_close_btn" class="smu-icon-btn">${SVG.down}</button>
          <div style="display:flex;align-items:center;gap:6px;">
            <span id="smu_star_pill" class="smu-star-pill" title="星星小铺·兑换头像框">${SVG.star}<span id="smu_star_cnt">0</span></span>
            <button id="smu_more_btn" class="smu-icon-btn">${SVG.dotsV}</button>
          </div>
        </div>

        <div class="smu-head-av">
          <div class="smu-av-pair">
            <div class="smu-av-slot">
              <div id="smu_my_box" class="smu-av-box">
                <div class="smu-av">${myProfile.avatar ? `<img src="${myProfile.avatar}">` : `<span>${(myProfile.name || '我').slice(0, 1)}</span>`}</div>
                <div id="smu_my_deco" class="smu-av-deco"></div>
              </div>
              <div id="smu_my_bbl" class="smu-bbl"></div>
            </div>
            <div class="smu-av-slot">
              <div class="smu-av-box">
                <div id="smu_p_av" class="smu-av dashed">${SVG.plus}</div>
                <div id="smu_p_deco" class="smu-av-deco"></div>
              </div>
              <div id="smu_p_bbl" class="smu-bbl"></div>
            </div>
          </div>
          <div id="smu_dur_txt" class="smu-dur">一起听了 0 小时 0 分钟</div>
        </div>

        <div class="smu-ipod-wrap">
          <div class="smu-ipod">
            <div class="smu-lcd">
              <div class="smu-lcd-bar"><span>Now Playing</span><span class="smu-bat"><i></i></span></div>
              <div class="smu-lcd-main">
                <div id="smu_lcd_cov" class="smu-lcd-cov">${SVG.music}</div>
                <div class="smu-lcd-meta">
                  <div id="smu_lcd_t" class="smu-lcd-t">${curTrack.title}</div>
                  <div id="smu_lcd_a" class="smu-lcd-a">${curTrack.artist}</div>
                </div>
              </div>
              <div class="smu-lcd-foot">
                <span id="smu_lcd_cur">00:00</span>
                <div class="smu-lcd-prog"><div id="smu_lcd_fill" class="smu-lcd-prog-fill"></div></div>
                <span id="smu_lcd_rem">-00:00</span>
              </div>
            </div>

            <div class="smu-wheel">
              <button id="smu_w_menu" class="smu-w-btn smu-w-top">MENU</button>
              <button id="smu_w_prev" class="smu-w-btn smu-w-left">${SVG.wPrev}</button>
              <button id="smu_w_next" class="smu-w-btn smu-w-right">${SVG.wNext}</button>
              <button id="smu_w_play" class="smu-w-btn smu-w-bot">${SVG.wPlay}</button>
              <button id="smu_w_ok" class="smu-w-center"></button>
            </div>
          </div>
        </div>

        <div class="smu-bottom">
          <div class="smu-info-row">
            <div class="smu-info-l">
              <div class="smu-title-line">
                <span id="smu_song_name" class="smu-song-name">${curTrack.title}</span>
                <button id="smu_swap_btn" class="smu-swap-tag" type="button" title="点击手动换源">${swapBadgeText}</button>
              </div>
              <div id="smu_artist_name" class="smu-artist">${curTrack.artist} ></div>
            </div>
            <div class="smu-info-r">
              <button id="smu_chat_btn" class="smu-chat-fab" title="发气泡聊天">${SVG.chatFill}</button>
              <button id="smu_heart_btn" class="smu-icon-btn" title="喜欢">${SVG.heart}</button>
            </div>
          </div>

          <div class="smu-seek-box">
            <div class="smu-prog-wrap">
              <div class="smu-prog-track">
                <div id="smu_prog_fill" class="smu-prog-fill"></div>
                <div id="smu_prog_thumb" class="smu-prog-thumb"></div>
              </div>
              <input id="smu_seek" type="range" min="0" max="100" value="0" class="smu-seek-real">
            </div>
            <div class="smu-time-row"><span id="smu_cur_t">00:00</span><span id="smu_tot_t">00:00</span></div>
          </div>

          <div class="smu-ctrls">
            <button id="smu_loop_btn" title="列表循环">${SVG.loopList}</button>
            <button id="smu_prev_btn">${SVG.prev}</button>
            <button id="smu_play_btn">${SVG.play}</button>
            <button id="smu_next_btn">${SVG.next}</button>
            <button id="smu_list_btn" title="歌单与导入">${SVG.list}</button>
          </div>

          <div class="smu-foot-bar">
            <div class="smu-seg">
              <button id="smu_seg_mu" class="smu-seg-btn active" type="button">${SVG.music}</button>
              <button id="smu_seg_chat" class="smu-seg-btn" type="button" title="气泡聊天">${SVG.chatLine}</button>
            </div>
            <button id="smu_foot_more" class="smu-foot-more" type="button">${SVG.dotsH}</button>
          </div>
        </div>
      `;
      doc.body.appendChild(root);

      const chatFloat = doc.createElement('div');
      chatFloat.id = 'smu_chat_float';
      chatFloat.innerHTML = `
        <input id="smu_chat_inp" placeholder="发一句气泡耳语..." autocomplete="off">
        <button id="smu_chat_cancel" class="smu-cancel-btn" type="button">收起</button>
        <button id="smu_chat_send" class="smu-send-btn" type="button">${SVG.send}</button>
      `;
      doc.body.appendChild(chatFloat);

      const chatInp = chatFloat.querySelector('#smu_chat_inp');
      const segMu = root.querySelector('#smu_seg_mu');
      const segChat = root.querySelector('#smu_seg_chat');

      const toggleChat = (forceOpen) => {
        const open = typeof forceOpen === 'boolean' ? forceOpen : !chatFloat.classList.contains('open');
        chatFloat.classList.toggle('open', open);
        segChat.classList.toggle('active', open);
        segMu.classList.toggle('active', !open);
        if (open) {
          chatInp.focus();
          win.setTimeout(syncFloatChatPos, 120);
        } else {
          chatInp.blur();
          chatFloat.style.bottom = 'calc(env(safe-area-inset-bottom, 0px) + 14px)';
        }
      };

      const doSendBubble = () => {
        const v = (chatInp.value || '').trim();
        if (!v) return;
        chatInp.value = '';
        sendBubbleMsg(v);
        toggleChat(false);
      };

      const togglePlay = () => {
        if (!audio.src) { openPlaylistSheet(); return; }
        if (audio.paused) audio.play().then(() => broadcastState('play')).catch(() => {});
        else { audio.pause(); broadcastState('pause'); }
      };
      const step = d => {
        const next = pickNextTrack(d);
        if (!next) { openPlaylistSheet(); return; }
        playTrack(next);
      };

      root.querySelector('#smu_close_btn').onclick = () => { chatFloat.remove(); root.remove(); };
      root.querySelector('#smu_star_pill').onclick = openStarShop;
      root.querySelector('#smu_my_box').onclick = openStarShop;
      root.querySelector('#smu_swap_btn').onclick = () => trySwapSource(true);
      root.querySelector('#smu_chat_btn').onclick = () => toggleChat();
      segChat.onclick = () => toggleChat(true);
      segMu.onclick = () => toggleChat(false);
      chatFloat.querySelector('#smu_chat_cancel').onclick = () => toggleChat(false);
      chatFloat.querySelector('#smu_chat_send').onclick = doSendBubble;
      chatInp.onkeydown = e => { if (e.key === 'Enter') doSendBubble(); };

      root.querySelector('#smu_more_btn').onclick = openPlaylistSheet;
      root.querySelector('#smu_foot_more').onclick = openPlaylistSheet;
      root.querySelector('#smu_list_btn').onclick = openPlaylistSheet;
      root.querySelector('#smu_w_menu').onclick = openPlaylistSheet;
      root.querySelector('#smu_p_av').onclick = openPartnerPicker;
      root.querySelector('#smu_heart_btn').onclick = e => {
        liked = !liked;
        const svgEl = e.currentTarget.querySelector('svg');
        if (svgEl) {
          svgEl.setAttribute('fill', liked ? '#EF4444' : 'none');
          svgEl.setAttribute('stroke', liked ? '#EF4444' : 'currentColor');
        }
      };
      root.querySelector('#smu_play_btn').onclick = togglePlay;
      root.querySelector('#smu_w_play').onclick = togglePlay;
      root.querySelector('#smu_w_ok').onclick = togglePlay;
      root.querySelector('#smu_prev_btn').onclick = () => step(-1);
      root.querySelector('#smu_w_prev').onclick = () => step(-1);
      root.querySelector('#smu_next_btn').onclick = () => step(1);
      root.querySelector('#smu_w_next').onclick = () => step(1);
      root.querySelector('#smu_loop_btn').onclick = () => {
        playMode = playMode === 'list' ? 'one' : (playMode === 'one' ? 'shuffle' : 'list');
        const label = playMode === 'one' ? '单曲循环' : (playMode === 'shuffle' ? '随机播放' : '列表循环');
        if (win.toastr) win.toastr.info(`已切换为：${label}`, '一起听歌');
        updateUI();
      };
      root.querySelector('#smu_seek').onchange = e => {
        if (!audio.duration) return;
        audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
        broadcastState('seek');
      };
      updateUI();
    });
  }

  win.setInterval(() => {
    const tools = doc.querySelector('.sfr-chat-tools');
    if (tools && !doc.getElementById('sum_fr_music_btn')) {
      const btn = doc.createElement('button');
      btn.id = 'sum_fr_music_btn';
      btn.className = 'sfr-mini-pill';
      btn.innerHTML = `${SVG.music}<span>一起听歌</span>`;
      btn.onclick = () => {
        const fid = doc.querySelector('.sfr-chat-shell')?.dataset.fid;
        const fr = friendsCache.find(x => x.id === fid) || (fid ? { id: fid, name: doc.getElementById('sum_chat_fname')?.textContent || '好友', avatar: '' } : null);
        openMusicFull(fr ? { ...fr, isChar: false } : null);
      };
      tools.appendChild(btn);
    }

    const appGrid = doc.querySelector('.sfr-app-grid');
    if (appGrid && !doc.getElementById('sfr_open_app_music')) {
      const item = doc.createElement('div');
      item.id = 'sfr_open_app_music';
      item.className = 'sfr-app-item';
      item.innerHTML = `<div class="sfr-app-icon">${SVG.music}</div><div class="sfr-app-lbl">一起听歌</div>`;
      item.onclick = () => openMusicFull();
      appGrid.insertBefore(item, appGrid.firstChild);
    }
  }, 400);
})();
// 【末尾补丁：兑换头像框前二次确认，防误扣星星】
(function () {
  const win = window.parent || window;
  const doc = win.document;
  if (win.__st_sum_music_confirm_patch) return;
  win.__st_sum_music_confirm_patch = true;

  doc.addEventListener('click', function (e) {
    const card = e.target && e.target.closest ? e.target.closest('#sum_mu_shop_ov .smu-shop-card') : null;
    if (!card) return;
    const m = (card.textContent || '').match(/(\d+)\s*星星兑换/);
    if (!m) return;
    const name = (card.children[1]?.textContent || '该头像框').trim();
    if (!win.confirm(`确定花费 ${m[1]} 颗星星兑换「${name}」吗？`)) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    }
  }, true);
})();
