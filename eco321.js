/* =====================================================================
 * 321 App 生態系（ECO321）v1 · ES5 · eco1231c
 * 讓每個 321 App 都認得彼此：
 *   ECO321.open()                 打開「更多 321 App」面板（依類別列出全部 App，點一下就過去）
 *   ECO321.related(book, ch, cb)  這一章還有甚麼可以看：cb([{name, desc, url, icon}])
 *   ECO321.relatedHtml(book, ch, cb)  同上，直接給一張卡片的 HTML
 *   ECO321.arrive(fn)             別的 App 用「#ch=3」連過來時，呼叫 fn(3)（講義用）
 *   ECO321.chapterUrl(book, ch)   互動聖經某一章的網址
 *   <script src="eco321.js" data-auto>  不必改 App 的程式：自動在設定頁「檢查更新」按鈕下面放一顆「🧩 更多 321 App」
 *   <script src="eco321.js" data-auto="foot" data-solo>  不加入生態系的 App：只借用頁尾的「檢查更新」，沒有「更多 321 App」、不記錄、不顯示「⌂」
 *   <script src="eco321.js" data-auto="foot">  沒有「檢查更新」的 App：在頁面最底下放「🔄 檢查更新」與「🧩 更多 321 App」兩顆小按鈕
 * 總表只有一份：bible/apps321.json（新增 App 改那一份就好）；本檔可以原樣複製到任何 App。
 * 壞了不影響宿主：全部包在 try 裡，總表抓不到就用上次存的那一份。
 * ===================================================================== */
(function () {
  'use strict';
  if (window.ECO321) return;
  var LS = 'eco321.reg.v1', REG = null, loading = null, autoLang = '';
  var AUTO = false, FOOT = false, SOLO = false; try { SOLO = !!(document.currentScript && document.currentScript.hasAttribute('data-solo')); } catch (e) { } try { AUTO = !!(document.currentScript && document.currentScript.hasAttribute('data-auto')); FOOT = AUTO && document.currentScript.getAttribute('data-auto') === 'foot'; } catch (e) { }
  function root() {
    if (window.ECO321_BASE) return window.ECO321_BASE;                       /* 測試或特殊網域可自訂 */
    if (/github\.io$/.test(location.hostname)) return '/';
    return '../';
  }
  function me() { var m = location.pathname.match(/^\/([^\/]+)\//); return window.ECO321_ME || (m ? m[1] : ''); }
  function lang() {
    try { if (typeof window.ECO321_LANG === 'function') return window.ECO321_LANG(); } catch (e) { }
    if (autoLang) return autoLang;                                           /* 自動入口：跟著「檢查更新」那顆按鈕的語言 */
    var l = (document.documentElement.lang || '').toLowerCase();
    if (/^en/.test(l)) return 'en';
    if (/hans|zh-cn|^zs/.test(l)) return 'zs';
    if (/^zh/.test(l) || !l) return 'zh';
    return 'en';
  }
  function T(zh, zs, en) { var l = lang(); return l === 'en' ? en : l === 'zs' ? zs : zh; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nm(a) { return a[lang()] || a.zh; }
  function ds(a) { return a.d ? (a.d[lang()] || a.d.zh) : ''; }
  function urlOf(a) { return root() + a.id + '/'; }
  function iconOf(a) { return a.icon ? root() + a.id + '/' + a.icon : ''; }
  function cached() { try { var o = JSON.parse(localStorage.getItem(LS) || 'null'); return o && o.apps ? o : null; } catch (e) { return null; } }
  function load(cb) {
    if (REG) { cb(REG); return; }
    var c = cached(); if (c) { REG = c; cb(REG); cb = null; }                /* 先用上次的，背景再更新 */
    if (loading) { if (cb) loading.push(cb); return; }
    loading = cb ? [cb] : [];
    var done = function (o) { var q = loading; loading = null; if (o) { REG = o; try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) { } } for (var i = 0; i < q.length; i++) { try { q[i](REG); } catch (e) { } } };
    try {
      fetch(root() + 'bible/apps321.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (o) { done(o && o.apps ? o : null); }).catch(function () { done(null); });
    } catch (e) { done(null); }
  }
  function css() {
    if (document.getElementById('eco321-css')) return;
    var st = document.createElement('style'); st.id = 'eco321-css';
    st.textContent = '#eco321{position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}' +
      '#eco321 .eco-sh{background:#fbfaf6;color:#1f2a24;width:100%;max-width:680px;max-height:92vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;font-size:17px;line-height:1.5;box-shadow:0 -8px 30px rgba(0,0,0,.25)}' +
      '#eco321 .eco-hd{display:flex;align-items:center;gap:10px;padding:14px 16px 10px;border-bottom:1px solid #e3dfd3}#eco321 .eco-hd b{flex:1;font-size:20px}' +
      '#eco321 .eco-x{font:inherit;font-size:16px;padding:9px 16px;border-radius:999px;border:1px solid #cfc9b8;background:#fff;color:inherit}' +
      '#eco321 .eco-q{margin:10px 16px 0;padding:11px 14px;font:inherit;font-size:17px;border-radius:12px;border:1px solid #cfc9b8;background:#fff;color:inherit;box-sizing:border-box;width:calc(100% - 32px)}' +
      '#eco321 .eco-bd{overflow:auto;-webkit-overflow-scrolling:touch;padding:4px 12px calc(20px + env(safe-area-inset-bottom))}' +
      '#eco321 h4{margin:16px 6px 6px;font-size:15px;letter-spacing:.08em;color:#7a6a3a}' +
      '#eco321 .eco-it{display:flex;align-items:center;gap:12px;padding:10px 8px;border-radius:12px;text-decoration:none;color:inherit}#eco321 .eco-it:active{background:#efeadb}' +
      '#eco321 .eco-it img,#eco321 .eco-ph{width:46px;height:46px;border-radius:11px;flex:0 0 46px;background:#e9e4d4;object-fit:cover}' +
      '#eco321 .eco-t{font-weight:700}#eco321 .eco-d{font-size:14.5px;color:#5d665f}#eco321 .eco-now{font-size:12.5px;font-weight:400;color:#fff;background:#2f6b4f;border-radius:999px;padding:1px 8px;margin-left:6px;vertical-align:2px}' +
      '#eco321 .eco-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:2px 6px}#eco321 .eco-grid .eco-it{padding:8px 6px}#eco321 .eco-grid img,#eco321 .eco-grid .eco-ph{width:34px;height:34px;flex-basis:34px;border-radius:8px}#eco321 .eco-grid .eco-t{font-weight:400;font-size:16px}' +
      '#eco321 .eco-none{padding:24px 8px;color:#5d665f;text-align:center}' +
      '@media (prefers-color-scheme:dark){#eco321 .eco-sh{background:#1d211e;color:#e8e6dd}#eco321 .eco-hd{border-color:#343a35}#eco321 .eco-x,#eco321 .eco-q{background:#262b27;border-color:#444b45}#eco321 h4{color:#c9b673}#eco321 .eco-d{color:#a7aea8}#eco321 .eco-it:active{background:#2b312c}}' +
      '.eco-rel{margin:14px 0;padding:14px 16px;border-radius:14px;border:1px solid rgba(128,128,128,.3);font-size:16.5px;line-height:1.55}.eco-rel .eco-rt{font-size:14px;letter-spacing:.08em;opacity:.7;margin:0 0 6px}' +
      '#eco321 .eco-tabs{display:flex;gap:8px;margin:10px 16px 0}#eco321 .eco-tabs button{flex:1;font:inherit;font-size:16.5px;padding:10px 6px;border-radius:12px;border:1px solid #cfc9b8;background:transparent;color:inherit}#eco321 .eco-tabs button.on{background:#1f3a6e;border-color:#1f3a6e;color:#fff;font-weight:700}' +
      '#eco321 .eco-step{display:inline-block;width:1.7em;height:1.7em;line-height:1.7em;text-align:center;border-radius:50%;background:#1f3a6e;color:#fff;font-size:.9em;margin-right:8px}#eco321 .eco-sd{margin:2px 8px 6px;font-size:15px;opacity:.78}#eco321 .eco-sub{margin:10px 8px 2px;font-size:14.5px;font-weight:700;opacity:.75}#eco321 .eco-pn{margin:10px 8px 0;font-size:15px;line-height:1.6;opacity:.8}' +
      '#eco321 .eco-hits{padding:0}#eco321 .eco-hits:empty{display:none}#eco321 .eco-hn{margin:12px 8px 4px;font-size:14.5px;font-weight:700;opacity:.75}' +
      '#eco321 .eco-hit{display:block;padding:10px 8px;border-bottom:1px solid rgba(128,128,128,.2);text-decoration:none;color:inherit;line-height:1.5}#eco321 .eco-hit .eco-t{font-size:17.5px;font-weight:700}#eco321 .eco-hit .eco-d{font-size:14.5px;opacity:.75}#eco321 .eco-sn{font-size:15px;opacity:.9}#eco321 .eco-sn mark{background:#ffe08a;color:#222;border-radius:3px;padding:0 1px}' +
      '#eco321 .eco-syncrow{padding:14px 4px 4px}#eco321 .eco-syncrow:empty{display:none}' +
      '#eco-sync{position:fixed;inset:0;z-index:2147482900;background:rgba(10,14,22,.55);display:flex;align-items:flex-end;justify-content:center}' +
      '#eco-sync .eco-sy{background:#f7f5ef;color:#1c2333;width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom));box-sizing:border-box;font:17px/1.6 -apple-system,"PingFang TC","Noto Sans TC",sans-serif}' +
      '#eco-sync .eco-syt{display:block;font-size:21px;margin-bottom:6px}#eco-sync p{margin:8px 0}#eco-sync .eco-syok{color:#1d7a3a;font-weight:700}#eco-sync .eco-syw{background:#fff3cd;border-radius:10px;padding:10px 12px;color:#5c4400}#eco-sync .eco-sym{font-weight:700}#eco-sync .eco-d{font-size:15px;opacity:.8}' +
      '#eco-sync button{display:block;width:100%;font:inherit;font-size:18px;font-weight:700;padding:13px;margin:9px 0 0;border-radius:13px;box-sizing:border-box}#eco-sync .eco-syb{background:#1f3a6e;color:#fff;border:0}#eco-sync .eco-syg{background:transparent;color:inherit;border:1px solid #cfc9b8}' +
      '@media (prefers-color-scheme:dark){#eco-sync .eco-sy{background:#1d211e;color:#e8e6dd}#eco-sync .eco-syg{border-color:#444b45}#eco-sync .eco-syw{background:#4a3d12;color:#ffe9a6}}' +
      '.eco-refs{margin:10px 0 4px;font-size:15px;line-height:1.5}.eco-refs b{display:block;font-size:13.5px;letter-spacing:.06em;opacity:.7;margin-bottom:5px;font-weight:600}.eco-refs a{display:inline-block;margin:0 7px 7px 0;padding:7px 12px;border-radius:999px;border:1px solid rgba(128,128,128,.45);text-decoration:none;color:inherit;background:rgba(128,128,128,.08)}' +
      '.eco-rel .eco-row{display:flex;align-items:center}.eco-rel .eco-row a{flex:1;min-width:0}.eco-rel .eco-del{font:inherit;font-size:17px;flex:0 0 42px;width:42px;height:42px;border:0;background:transparent;color:inherit;opacity:.5;-webkit-tap-highlight-color:transparent}' +
      '.eco-rel a{display:flex;align-items:center;gap:11px;padding:8px 2px;text-decoration:none;color:inherit}.eco-rel img{width:38px;height:38px;border-radius:9px;flex:0 0 38px;object-fit:cover}.eco-rel .eco-t{font-weight:700}.eco-rel .eco-d{font-size:14px;opacity:.75}.eco-rel .eco-more{display:block;margin-top:6px;font:inherit;font-size:15.5px;padding:9px 14px;border-radius:999px;border:1px solid rgba(128,128,128,.45);background:transparent;color:inherit}';
    document.head.appendChild(st);
  }
  function item(a, here) {
    var ic = iconOf(a);
    return '<a class="eco-it" href="' + esc(urlOf(a)) + '" data-k="' + esc((a.zh + ' ' + a.zs + ' ' + a.en + ' ' + (a.d ? a.d.zh + a.d.zs + a.d.en : '')).toLowerCase()) + '">' +
      (ic ? '<img loading="lazy" src="' + esc(ic) + '" alt="" onerror="this.style.visibility=\'hidden\'">' : '<span class="eco-ph"></span>') +
      '<span><span class="eco-t">' + esc(nm(a)) + (here ? '<span class="eco-now">' + esc(T('目前', '当前', 'here')) + '</span>' : '') + '</span>' +
      (ds(a) ? '<br><span class="eco-d">' + esc(ds(a)) + '</span>' : '') + '</span></a>';
  }
  function close() { var e = document.getElementById('eco321'); if (e) e.parentNode.removeChild(e); }
  var VK = 'eco321.view';
  function viewNow() { try { return localStorage.getItem(VK) === 'path' ? 'path' : 'cat'; } catch (e) { return 'cat'; } }
  function setView(v) { try { localStorage.setItem(VK, v); } catch (e) { } load(paint); var q = document.querySelector('#eco321 .eco-q'); if (q && q.value) setTimeout(function () { filter(q.value); }, 0); }
  function paintPath(reg, mine) {      /* 成長路徑：慕道 → 初信 → 門徒 → 同工 → 領袖，每一階段列出建議的 App */
    var h = '<p class="eco-pn">' + esc(T('照著屬靈成長的階段，一步一步往前走。沒有列在這裡的 App，請看「依類別」。', '照着属灵成长的阶段，一步一步往前走。没有列在这里的 App，请看「依类别」。', 'Follow the stages of spiritual growth, one step at a time. Apps not listed here are under “By category”.')) + '</p>';
    reg.path.forEach(function (st, i) {
      var list = st.apps.map(function (id) { return byId(reg, id); }).filter(function (a) { return a; });
      h += '<div class="eco-cat"><h4><span class="eco-step">' + (i + 1) + '</span>' + esc(st[lang()] || st.zh) + '</h4>' +
        (st.d ? '<p class="eco-sd">' + esc(st.d[lang()] || st.d.zh) + '</p>' : '') +
        '<div>' + list.map(function (a) { return item(a, a.id.toLowerCase() === mine); }).join('') + '</div>';
      (st.cats || []).forEach(function (cid) {
        var c = null, k; for (k = 0; k < reg.cats.length; k++) if (reg.cats[k].id === cid) c = reg.cats[k];
        var cl = reg.apps.filter(function (a) { return a.cat === cid; }); if (!c || !cl.length) return;
        h += '<p class="eco-sub">' + esc(c[lang()] || c.zh) + '</p><div class="eco-grid">' + cl.map(function (a) { return item(a, a.id.toLowerCase() === mine); }).join('') + '</div>';
      });
      h += '</div>';
    });
    return h;
  }
  function paint(reg) {
    var box = document.querySelector('#eco321 .eco-list'); if (!box) return;
    var tabs = document.querySelector('#eco321 .eco-tabs'), v = viewNow();
    if (tabs) { if (reg && reg.path && reg.path.length) { tabs.style.display = ''; var bs = tabs.querySelectorAll('button'), bi; for (bi = 0; bi < bs.length; bi++) bs[bi].className = bs[bi].getAttribute('data-v') === v ? 'on' : ''; } else { tabs.style.display = 'none'; v = 'cat'; } }
    if (reg && v === 'path' && reg.path && reg.path.length) { box.innerHTML = paintPath(reg, me().toLowerCase()); return; }
    if (!reg) { box.innerHTML = '<p class="eco-none">' + esc(T('現在連不上網路，稍後再試一次。', '现在连不上网络，稍后再试一次。', 'Cannot reach the network right now. Please try again later.')) + '</p>'; return; }
    var mine = me().toLowerCase(), h = '';
    reg.cats.forEach(function (c) {
      var list = reg.apps.filter(function (a) { return a.cat === c.id; }); if (!list.length) return;
      var grid = c.id === 'ot' || c.id === 'nt' || !!c.grid;
      h += '<div class="eco-cat"><h4>' + esc(c[lang()] || c.zh) + '</h4><div' + (grid ? ' class="eco-grid"' : '') + '>' +
        list.map(function (a) { return item(a, a.id.toLowerCase() === mine); }).join('') + '</div></div>';
    });
    box.innerHTML = h;
  }
  function filter(q) {
    q = String(q || '').trim().toLowerCase();
    var cats = document.querySelectorAll('#eco321 .eco-cat'), i, j;
    for (i = 0; i < cats.length; i++) {
      var its = cats[i].querySelectorAll('.eco-it'), any = 0;
      for (j = 0; j < its.length; j++) { var ok = !q || its[j].getAttribute('data-k').indexOf(q) >= 0; its[j].style.display = ok ? '' : 'none'; if (ok) any = 1; }
      cats[i].style.display = any ? '' : 'none';
    }
  }
  /* ---------- 雲端備份（321 共用帳號）----------
     給還沒有自己備份外掛（k321acct-addon.js）的 App 用的通用備份：
       ‧ 這個 App 寫過哪些 localStorage 的鍵，由 setItem 的包裝記下來（sync321.keys），備份就備這些鍵
       ‧ 登入共用帳號後自動加密備份到 K321ACCT 的位置 'eco:<App 代號>'；內容在手機上先加密才上傳
       ‧ 取回一律要使用者按確認；蓋掉之前，這支手機原本的資料先留一份在 sync321.bak.<App 代號>
     要不要開放由總表決定：apps321.json 的 sync 是 App 代號陣列，或 "*"（全部）。沒列到的 App 完全不動。 */
  var SK = 'sync321.keys', SKIP = /^(eco321\.|k321|sync321\.|hub321|cr_|eco-|__)/, syncSet = {}, syncDirty = 0, syncTm = 0, syncBusy = false, syncLock = null;
  function syncId() { return me(); }
  function syncOn(reg) { try { if (SOLO || window.top !== window.self) return false; if (document.querySelector('script[src*="k321acct-addon"]')) return false; var s = reg && reg.sync, id = syncId().toLowerCase(), i; if (!s || !id) return false; if (s === '*') return true; for (i = 0; i < s.length; i++) if (String(s[i]).toLowerCase() === id) return true; } catch (e) { } return false; }
  function syncKeys() { try { var o = JSON.parse(localStorage.getItem(SK) || '{}'); return (o && o[syncId()]) || []; } catch (e) { return []; } }
  function syncSaveKeys() { try { var o = JSON.parse(localStorage.getItem(SK) || '{}') || {}, cur = o[syncId()] || [], m = {}, i, k; for (i = 0; i < cur.length; i++) m[cur[i]] = 1; for (k in syncSet) if (syncSet.hasOwnProperty(k)) m[k] = 1; o[syncId()] = Object.keys(m).slice(0, 400); _set.call(localStorage, SK, JSON.stringify(o)); } catch (e) { } }
  var _set = null;
  try {
    _set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      try { if (syncLock && this === window.localStorage && syncLock[k]) return; } catch (e) { }      /* 剛取回備份、等重新載入的這一小段時間，不讓 App 離開前的存檔把取回的資料蓋掉 */
      try { if (this === window.localStorage && typeof k === 'string' && !SKIP.test(k) && !syncSet[k]) { syncSet[k] = 1; clearTimeout(syncTm); syncTm = setTimeout(syncSaveKeys, 1500); } if (this === window.localStorage) syncDirty = 1; } catch (e) { }
      return _set.apply(this, arguments);
    };
  } catch (e) { }
  function syncStore() { var ks = syncKeys(), st = {}, i, v, n = 0; for (i = 0; i < ks.length; i++) { try { v = localStorage.getItem(ks[i]); } catch (e) { v = null; } if (v != null) { st[ks[i]] = v; n += v.length; } } return { store: st, size: n, count: Object.keys(st).length }; }
  function acct(cb) {            /* 載入共用帳號模組（321管家那裡的一份） */
    if (window.K321ACCT) return cb(window.K321ACCT);
    try { var sc = document.createElement('script'); sc.src = root() + '321steward/k321acct.js?v=ac1111'; sc.onload = function () { cb(window.K321ACCT || null); }; sc.onerror = function () { cb(null); }; document.head.appendChild(sc); } catch (e) { cb(null); }
  }
  function hasAcct() { try { var a = JSON.parse(localStorage.getItem('k321_acct') || 'null'); return !!(a && a.id && a.key && a.sec); } catch (e) { return false; } }
  function syncAt() { try { return (JSON.parse(localStorage.getItem('k321_acct_at') || '{}'))['eco:' + syncId()] || 0; } catch (e) { return 0; } }
  function syncNow(cb) {
    cb = cb || function () { };
    if (syncBusy) return cb('busy'); if (!hasAcct()) return cb('noacct');
    var d = syncStore(); if (!d.count) return cb('empty'); if (d.size > 1500000) return cb('big');
    syncBusy = true;
    acct(function (A) { if (!A) { syncBusy = false; return cb('net'); } A.put('eco:' + syncId(), { v: 1, at: Date.now(), app: syncId(), store: d.store }, function (err) { syncBusy = false; if (!err) syncDirty = 0; cb(err || ''); }); });
  }
  function syncErr(e) {
    if (e === 'empty') return T('這個 App 還沒有可以備份的資料。先用一下再備份。', '这个 App 还没有可以备份的资料。先用一下再备份。', 'Nothing to back up yet. Use the app first.');
    if (e === 'big') return T('資料太大，無法備份。', '资料太大，无法备份。', 'The data is too large to back up.');
    if (e === 'net' || e === 'busy') return T('現在連不上，請稍後再試。', '现在连不上，请稍后再试。', 'Could not connect. Please try again later.');
    if (e === 'gone') return T('雲端還沒有這個 App 的備份。', '云端还没有这个 App 的备份。', 'There is no cloud backup for this app yet.');
    if (e === 'key' || e === 'fmt') return T('這份備份解不開，可能不是同一組帳號碼。', '这份备份解不开，可能不是同一组账号码。', 'This backup cannot be opened; it may belong to a different account code.');
    return T('沒有成功（', '没有成功（', 'Failed (') + e + T('）', '）', ')');
  }
  function fmtTime(t) { try { return new Date(t).toLocaleString(); } catch (e) { return ''; } }
  function syncClose() { var e = document.getElementById('eco-sync'); if (e) e.parentNode.removeChild(e); }
  function syncOpen(found) {       /* found：{store, at}＝自動發現雲端有備份時帶進來，直接問要不要取回 */
    try {
      css(); syncClose();
      var w = document.createElement('div'); w.id = 'eco-sync'; document.body.appendChild(w);
      var msg = '', pend = found || null;
      var paint = function () {
        var h = '<div class="eco-sy" role="dialog" aria-modal="true"><b class="eco-syt">🔑 ' + esc(T('雲端備份', '云端备份', 'Cloud backup')) + '</b>';
        if (pend) {
          h += '<p>' + esc(T('雲端有這個 App 的備份（' + fmtTime(pend.at) + '，' + Object.keys(pend.store).length + ' 項資料）。', '云端有这个 App 的备份（' + fmtTime(pend.at) + '，' + Object.keys(pend.store).length + ' 项资料）。', 'A cloud backup of this app was found (' + fmtTime(pend.at) + ', ' + Object.keys(pend.store).length + ' items).')) + '</p>' +
            '<p class="eco-syw">' + esc(T('取回之後，這支手機上這個 App 現在的筆記、畫線與進度，會換成備份裡的內容。', '取回之后，这支手机上这个 App 现在的笔记、画线与进度，会换成备份里的内容。', 'Restoring replaces this app’s current notes, highlights and progress on this phone with the backup.')) + '</p>' +
            '<button type="button" data-k="apply" class="eco-syb">' + esc(T('取回這份備份', '取回这份备份', 'Restore this backup')) + '</button><button type="button" data-k="skip" class="eco-syg">' + esc(T('不用，保留手機上的', '不用，保留手机上的', 'No, keep what is on this phone')) + '</button>';
        } else if (!hasAcct()) {
          h += '<p>' + esc(T('用一組「321 共用帳號」把這個 App 的筆記、畫線、進度與複習卡加密備份到雲端；換手機或重新安裝時，登入同一組帳號碼就能取回。', '用一组「321 共用账号」把这个 App 的笔记、画线、进度与复习卡加密备份到云端；换手机或重新安装时，登录同一组账号码就能取回。', 'Use a 321 Account to keep an encrypted cloud backup of this app’s notes, highlights, progress and review cards. Sign in with the same code on a new phone to restore.')) + '</p>' +
            '<button type="button" data-k="acct" class="eco-syb">' + esc(T('建立或登入共用帳號', '建立或登录共用账号', 'Create or sign in')) + '</button>';
        } else {
          var at = syncAt(), d = syncStore();
          h += '<p class="eco-syok">✓ ' + esc(T('已登入共用帳號', '已登录共用账号', 'Signed in')) + '</p><p>' + esc(at ? T('上次備份：', '上次备份：', 'Last backup: ') + fmtTime(at) : T('這個 App 還沒有備份過。', '这个 App 还没有备份过。', 'This app has not been backed up yet.')) + '</p>' +
            '<p class="eco-d">' + esc(T('登入後會自動備份；資料先在手機上加密才上傳。目前有 ' + d.count + ' 項資料。', '登录后会自动备份；资料先在手机上加密才上传。目前有 ' + d.count + ' 项资料。', 'Backups run automatically; data is encrypted on this phone before upload. ' + d.count + ' items now.')) + '</p>' +
            '<button type="button" data-k="now" class="eco-syb">' + esc(T('立即備份', '立即备份', 'Back up now')) + '</button><button type="button" data-k="get" class="eco-syg">' + esc(T('從雲端取回', '从云端取回', 'Restore from the cloud')) + '</button><button type="button" data-k="acct" class="eco-syg">' + esc(T('帳號碼與登出', '账号码与登出', 'Account code / sign out')) + '</button>';
        }
        if (msg) h += '<p class="eco-sym">' + esc(msg) + '</p>';
        w.innerHTML = h + '<button type="button" data-k="close" class="eco-syg">' + esc(T('關閉', '关闭', 'Close')) + '</button></div>';
      };
      w.addEventListener('click', function (e) {
        if (e.target === w) return syncClose();
        var k = e.target && e.target.getAttribute && e.target.getAttribute('data-k'); if (!k) return;
        if (k === 'close') return syncClose();
        if (k === 'skip') { pend = null; msg = ''; return paint(); }
        if (k === 'acct') { msg = T('請稍候…', '请稍候…', 'One moment…'); paint(); return acct(function (A) { if (!A) { msg = syncErr('net'); return paint(); } msg = ''; syncClose(); A.open({ lang: lang(), onChange: function (kind) { try { A.close(); } catch (x) { } if (kind === 'logout') return syncOpen(); if (kind === 'create') return syncNow(function () { syncOpen(); }); syncFind(true); } }); }); }
        if (k === 'now') { msg = T('備份中…', '备份中…', 'Backing up…'); paint(); return syncNow(function (err) { msg = err ? syncErr(err) : T('備份好了。', '备份好了。', 'Backed up.'); paint(); }); }
        if (k === 'get') { msg = T('查看雲端…', '查看云端…', 'Checking the cloud…'); paint(); return acct(function (A) { if (!A) { msg = syncErr('net'); return paint(); } A.fetch('eco:' + syncId(), function (err, o) { if (err || !o || !o.store) { msg = syncErr(err || 'gone'); return paint(); } msg = ''; pend = { store: o.store, at: o.at || 0 }; paint(); }); }); }
        if (k === 'apply' && pend) {
          try {
            var cur = syncStore(); if (cur.count) _set.call(localStorage, 'sync321.bak.' + syncId(), JSON.stringify({ at: Date.now(), store: cur.store }));
          } catch (x) { }
          try { var kk, n = 0; for (kk in pend.store) if (pend.store.hasOwnProperty(kk) && !SKIP.test(kk)) { _set.call(localStorage, kk, pend.store[kk]); syncSet[kk] = 1; n++; } syncSaveKeys(); try { var m = JSON.parse(localStorage.getItem('k321_acct_at') || '{}'); m['eco:' + syncId()] = Date.now(); _set.call(localStorage, 'k321_acct_at', JSON.stringify(m)); } catch (x) { } w.innerHTML = '<div class="eco-sy"><p>' + esc(T('已取回 ' + n + ' 項資料，重新載入中…', '已取回 ' + n + ' 项资料，重新载入中…', n + ' items restored. Reloading…')) + '</p></div>'; syncLock = {}; for (kk in pend.store) if (pend.store.hasOwnProperty(kk)) syncLock[kk] = 1; setTimeout(function () { location.reload(); }, 700); } catch (x) { msg = syncErr('net'); paint(); }
        }
      });
      paint();
    } catch (e) { }
  }
  function syncFind(force) {       /* 登入著、這個 App 在這支手機上還沒有資料（或剛登入）→ 看雲端有沒有備份，有就問要不要取回 */
    acct(function (A) {
      if (!A || !A.get()) return;
      A.fetch('eco:' + syncId(), function (err, o) {
        if (!err && o && o.store && Object.keys(o.store).length) { if (force || !syncKeys().length) return syncOpen({ store: o.store, at: o.at || 0 }); }
        else if (force) syncNow(function () { syncOpen(); });
      });
    });
  }
  function syncBoot() {
    load(function (reg) {
      try {
        if (!syncOn(reg) || !hasAcct()) return;
        var asked = 0; try { asked = sessionStorage.getItem('sync321.asked.' + syncId()); } catch (e) { }
        if (!syncKeys().length && !asked) { try { sessionStorage.setItem('sync321.asked.' + syncId(), '1'); } catch (e) { } setTimeout(function () { syncFind(false); }, 3500); }
        setTimeout(function () { if (syncKeys().length && Date.now() - syncAt() > 10 * 60000) syncNow(); }, 8000);
        document.addEventListener('visibilitychange', function () { try { if (document.visibilityState === 'hidden' && syncDirty && syncKeys().length && Date.now() - syncAt() > 3 * 60000) syncNow(); } catch (e) { } });
      } catch (e) { }
    });
  }
  try { if (document.body) syncBoot(); else document.addEventListener('DOMContentLoaded', syncBoot); } catch (e) { }
  /* ---------- 跨 App 搜尋內容 ----------
     索引 search321.json（互動聖經那裡的一份，約 1MB，第一次搜尋才下載，之後留在記憶體）：66 卷講義每一章、點心系每一課、落實321、教會歷史。
     比對在「簡體」空間做（索引附的 ts 是繁→簡單字對照），所以打繁體或簡體都找得到。多個詞用空白隔開＝每個詞都要有。 */
  var SI = null, siLoading = null, hitTm = 0, hitSeq = 0;
  function t2s(x) { var m = SI && SI.map, o = '', i, c; x = String(x || ''); if (!m) return x; for (i = 0; i < x.length; i++) { c = x.charAt(i); o += m[c] || c; } return o; }
  function loadSearch(cb) {
    if (SI) return cb(SI);
    if (siLoading) { siLoading.push(cb); return; }
    siLoading = [cb];
    var done = function (v) { var q = siLoading || []; siLoading = null; SI = v; for (var i = 0; i < q.length; i++) try { q[i](v); } catch (e) { } };
    try {
      var x = new XMLHttpRequest(); x.open('GET', root() + 'bible/search321.json'); x.timeout = 30000;
      x.onload = function () {
        try {
          var j = JSON.parse(x.responseText), m = {}, i, ts = j.ts || '';
          for (i = 0; i + 1 < ts.length; i += 2) m[ts.charAt(i)] = ts.charAt(i + 1);
          var si = { map: m, items: j.items || [], n: [] }; SI = si;
          for (i = 0; i < si.items.length; i++) si.n.push([t2s(si.items[i][2]).toLowerCase(), t2s(si.items[i][3]).toLowerCase()]);
          done(si);
        } catch (e) { SI = null; done(null); }
      };
      x.onerror = x.ontimeout = function () { done(null); };
      x.send();
    } catch (e) { done(null); }
  }
  function searchAll(q, cb, max) {      /* cb([{a, n, title, text, url, at}])；找不到索引時 cb(null) */
    load(function (reg) {
      loadSearch(function (si) {
        if (!si || !reg) return cb(null);
        var terms = t2s(String(q || '').trim()).toLowerCase().split(/\s+/).filter(function (w) { return w; }), out = [], i, j, tn, xn, ok, sc, a, it;
        if (!terms.length) return cb([]);
        for (i = 0; i < si.items.length; i++) {
          tn = si.n[i][0]; xn = si.n[i][1]; ok = 1; sc = 0;
          for (j = 0; j < terms.length; j++) { if (tn.indexOf(terms[j]) >= 0) sc += 10; else if (xn.indexOf(terms[j]) >= 0) sc += 1; else { ok = 0; break; } }
          if (!ok) continue;
          it = si.items[i]; a = byId(reg, it[0]); if (!a) continue;
          out.push({ a: a, n: it[1], title: it[2], text: it[3], url: urlOf(a) + (it[4] || ''), sc: sc, at: xn.indexOf(terms[0]), i: i });
        }
        out.sort(function (x, y) { return y.sc - x.sc || x.i - y.i; });
        cb(out.slice(0, max || 40), out.length);
      });
    });
  }
  function hitHtml(h, term) {
    var zs = lang() === 'zs', show = function (x) { return zs ? t2s(x) : x; }, isBook = false, k;
    for (k in (REG && REG.books) || {}) if (REG.books[k] === h.a.id) { isBook = true; break; }
    var unit = isBook ? T('第 ' + h.n + ' 章', '第 ' + h.n + ' 章', 'ch. ' + h.n) : T('第 ' + h.n + ' 課', '第 ' + h.n + ' 课', 'no. ' + h.n), sn = '';
    if (h.at >= 0 && term) {        /* 內文命中：切出前後一小段（簡體空間的位置與原文字數相同，因為是一對一換字） */
      var a0 = Math.max(0, h.at - 14), b0 = Math.min(h.text.length, h.at + term.length + 26);
      sn = (a0 > 0 ? '…' : '') + esc(show(h.text.slice(a0, h.at))) + '<mark>' + esc(show(h.text.slice(h.at, h.at + term.length))) + '</mark>' + esc(show(h.text.slice(h.at + term.length, b0))) + (b0 < h.text.length ? '…' : '');
    }
    return '<a class="eco-hit" href="' + esc(h.url) + '"><span class="eco-t">' + esc(show(h.title)) + '</span><br><span class="eco-d">' + esc(nm(h.a)) + ' · ' + esc(unit) + '</span>' + (sn ? '<br><span class="eco-sn">' + sn + '</span>' : '') + '</a>';
  }
  function showHits(q) {
    var box = document.querySelector('#eco321 .eco-hits'); if (!box) return;
    q = String(q || '').trim();
    var long = /[\u3400-\u9fff]/.test(q) ? q.length >= 2 : q.length >= 3;
    if (!long) { box.innerHTML = ''; return; }
    var seq = ++hitSeq;
    if (!SI) box.innerHTML = '<p class="eco-hn">' + esc(T('正在準備搜尋…', '正在准备搜索…', 'Preparing search…')) + '</p>';
    searchAll(q, function (list, total) {
      if (seq !== hitSeq) return;
      var b2 = document.querySelector('#eco321 .eco-hits'); if (!b2) return;
      if (!list) { b2.innerHTML = '<p class="eco-hn">' + esc(T('現在連不上，只能找 App 名稱。', '现在连不上，只能找 App 名称。', 'Offline: only app names can be searched.')) + '</p>'; return; }
      if (!list.length) { b2.innerHTML = '<p class="eco-hn">' + esc(T('內容裡找不到「' + q + '」。', '内容里找不到「' + q + '」。', 'Nothing found for “' + q + '”.')) + '</p>'; return; }
      var term = t2s(q.split(/\s+/)[0]).toLowerCase();
      b2.innerHTML = '<p class="eco-hn">' + esc(T('內容裡找到 ' + total + ' 處' + (total > list.length ? '，先列前 ' + list.length + ' 處' : ''), '内容里找到 ' + total + ' 处' + (total > list.length ? '，先列前 ' + list.length + ' 处' : ''), total + ' matches' + (total > list.length ? ', showing ' + list.length : ''))) + '</p>' +
        list.map(function (h) { return hitHtml(h, term); }).join('');
    }, 40);
  }
  function open(focus) {
    try {
      css(); close();
      var w = document.createElement('div'); w.id = 'eco321';
      w.innerHTML = '<div class="eco-sh" role="dialog" aria-modal="true"><div class="eco-hd"><b>' + esc(T('更多 321 App', '更多 321 App', 'More 321 apps')) + '</b><button class="eco-x" type="button">' + esc(T('關閉', '关闭', 'Close')) + '</button></div>' +
        '<input class="eco-q" type="search" placeholder="' + esc(T('搜尋：App 名稱、書卷，或內容（例：饒恕）', '搜索：App 名称、书卷，或内容（例：饶恕）', 'Search: an app, a book, or a topic')) + '">' +
        '<div class="eco-tabs" style="display:none"><button type="button" data-v="cat">' + esc(T('依類別', '依类别', 'By category')) + '</button><button type="button" data-v="path">' + esc(T('成長路徑', '成长路径', 'Growth path')) + '</button></div>' +
        '<div class="eco-bd"><div class="eco-list"><p class="eco-none">…</p></div><div class="eco-hits"></div><div class="eco-syncrow"></div></div></div>';
      w.addEventListener('click', function (e) { if (e.target === w || (e.target.className || '') === 'eco-x') close(); var tv = e.target && e.target.getAttribute && e.target.getAttribute('data-v'); if (tv && e.target.parentNode && e.target.parentNode.className === 'eco-tabs') setView(tv); });
      document.body.appendChild(w);
      w.querySelector('.eco-q').addEventListener('input', function () { var v = this.value; filter(v); clearTimeout(hitTm); hitTm = setTimeout(function () { showHits(v); }, 280); });
      if (focus === 1) setTimeout(function () { try { w.querySelector('.eco-q').focus(); } catch (e) { } }, 60);
      load(paint);
      load(function (reg) { try { var r0 = document.querySelector('#eco321 .eco-syncrow'); if (r0 && syncOn(reg)) r0.innerHTML = '<button type="button" class="eco-more" onclick="ECO321.sync()">🔑 ' + esc(T('雲端備份這個 App 的資料', '云端备份这个 App 的资料', 'Back up this app to the cloud')) + '</button>'; } catch (e) { } });
    } catch (e) { }
  }
  /* 這一章還有：依書卷找講義（直接到那一章）、概論、導讀 */
  function related(book, ch, cb) {
    load(function (reg) {
      var out = []; if (!reg) { cb(out); return; }
      var by = {}; reg.apps.forEach(function (a) { by[a.id] = a; });
      var rid = reg.books && reg.books[book], a = rid && by[rid];
      if (a) out.push({ name: nm(a), desc: T('第 ' + ch + ' 章的逐節解經、講章與操練', '第 ' + ch + ' 章的逐节解经、讲章与操练', 'Verse-by-verse notes, sermon and practice for chapter ' + ch), url: urlOf(a) + '#ch=' + ch, icon: iconOf(a) });
      var ot = a ? a.cat === 'ot' : null;
      if (ot === null) { reg.apps.forEach(function (x) { if (x.book === book) ot = x.cat === 'ot'; }); }
      [ot ? '321-O.T.overview' : '321N.T.overview', ot ? '321ot' : '321devotion', '321biblemusic'].forEach(function (id) {
        var x = by[id]; if (x) out.push({ name: nm(x), desc: ds(x), url: urlOf(x), icon: iconOf(x) });
      });
      cb(out);
    });
  }
  function relatedHtml(book, ch, cb) {
    related(book, ch, function (list) {
      css();
      if (!list.length) { cb(''); return; }
      cb('<div class="eco-rel"><p class="eco-rt">' + esc(T('這一章還有', '这一章还有', 'More on this chapter')) + '</p>' +
        list.map(function (x) { return '<a href="' + esc(x.url) + '">' + (x.icon ? '<img loading="lazy" src="' + esc(x.icon) + '" alt="" onerror="this.style.visibility=\'hidden\'">' : '') + '<span><span class="eco-t">' + esc(x.name) + '</span><br><span class="eco-d">' + esc(x.desc) + '</span></span></a>'; }).join('') +
        '<button class="eco-more" type="button" onclick="ECO321.open()">' + esc(T('更多 321 App', '更多 321 App', 'More 321 apps')) + ' ›</button></div>');
    });
  }
  /* 從別的 App 連過來：網址尾巴是 #ch=3 → fn(3)，用完把尾巴拿掉 */
  function arrive(fn) {
    try {
      var m = (location.hash || '').match(/^#ch=(\d{1,3})$/); if (!m) return false;
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { }
      fn(+m[1]); return true;
    } catch (e) { return false; }
  }
  /* ---------- 自動入口（data-auto）----------
     各 App 的設定頁寫法都不一樣，但都有一顆「檢查更新」。找到它，就在它那一列下面放一顆同樣式的按鈕。
     畫面重畫（單頁 App）後按鈕會不見，所以用 MutationObserver 看著，不見了再補。 */
  var RX_UPD = /檢查更新|检查更新|check\s*(for\s*)?updates?|更新を確認|アップデートを確認|업데이트\s*확인|periksa\s*pembaruan|susiha\s*ang\s*update/i;
  function scanAuto() {
    try {
      var old = document.querySelector('.eco-auto'); if (old && old.offsetParent !== null) return;
      var c = document.querySelectorAll('button,a,[role="button"]'), i, b = null, t;
      for (i = 0; i < c.length; i++) {
        t = (c[i].textContent || '').replace(/\s+/g, ' ').trim();
        if (t.length <= 40 && RX_UPD.test(t) && c[i].offsetParent !== null && !(c[i].closest && c[i].closest('#eco321'))) { b = c[i]; break; }
      }
      if (!b) return;
      if (old && old.parentNode) old.parentNode.removeChild(old);
      t = b.textContent || '';
      autoLang = /檢查更新/.test(t) ? 'zh' : /检查更新/.test(t) ? 'zs' : (window.ECO321_LANG ? '' : 'en');
      var w = document.createElement('div'); w.className = 'eco-auto'; w.style.cssText = 'margin-top:10px';
      var n = document.createElement('button'); n.type = 'button'; n.className = b.tagName === 'BUTTON' ? b.className : 'btn';
      n.textContent = '🧩 ' + T('更多 321 App', '更多 321 App', 'More 321 apps');
      n.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(); });
      w.appendChild(n);
      var row = b.parentNode, host = (row && row !== document.body && row.children.length <= 6) ? row : b;
      host.parentNode.insertBefore(w, host.nextSibling);
    } catch (e) { }
  }
  function autoEntry() {
    var tm = 0, kick = function () { clearTimeout(tm); tm = setTimeout(scanAuto, 350); };
    try { new MutationObserver(kick).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
    window.addEventListener('hashchange', kick); document.addEventListener('click', kick, true); kick();
  }
  /* ---------- 檢查更新（給本來沒有這顆按鈕的 App）----------
     請 Service Worker 重新比對 sw.js；有新版就等它裝好、請它接手、重新整理。
     每個 App 的 sw.js 寫法不同：有的自己接手，有的要收到訊息才接手，所以兩種訊息都送；8 秒內沒接手就請使用者關掉重開。
     沒有 Service Worker 的 App：直接向網路重抓這一頁再重新整理。 */
  var updBusy = false;
  function checkUpdate(say) {
    say = say || function () { };
    if (updBusy) return; updBusy = true;
    var end = function (t) { updBusy = false; say(t); }, reloaded = false;
    var reload = function () { if (reloaded) return; reloaded = true; say(T('正在換成新版…', '正在换成新版…', 'Updating…')); setTimeout(function () { location.reload(); }, 400); };
    say(T('檢查中…', '检查中…', 'Checking…'));
    try {
      if (!('serviceWorker' in navigator)) throw 0;
      navigator.serviceWorker.getRegistration().then(function (reg) {
        if (!reg) { return fresh(); }
        var found = false;
        var take = function (w) {
          if (!w || found) return; found = true;
          say(T('找到新版本，下載中…', '找到新版本，下载中…', 'New version found, downloading…'));
          try { navigator.serviceWorker.addEventListener('controllerchange', reload); } catch (e) { }
          var ready = function () {
            try { w.postMessage('skip'); w.postMessage({ type: 'SKIP_WAITING' }); } catch (e) { }
            setTimeout(function () { if (!reloaded) { if (w.state === 'activated') reload(); else end(T('新版已下載。請把 App 整個關掉再重開一次。', '新版已下载。请把 App 整个关掉再重开一次。', 'The new version is downloaded. Please close the app completely and open it again.')); } }, 8000);
          };
          if (w.state === 'installed' || w.state === 'activating' || w.state === 'activated') ready();
          else w.addEventListener('statechange', function () { if (w.state === 'installed') ready(); else if (w.state === 'activated') reload(); else if (w.state === 'redundant' && !reloaded) end(T('更新沒有成功，請稍後再試。', '更新没有成功，请稍后再试。', 'The update did not finish. Please try again later.')); });
        };
        if (reg.waiting) return take(reg.waiting);
        if (reg.installing) return take(reg.installing);
        reg.addEventListener('updatefound', function () { take(reg.installing); });
        reg.update().then(function () {
          setTimeout(function () { if (!found) { if (reg.installing || reg.waiting) take(reg.installing || reg.waiting); else end(T('目前已是最新版本。', '目前已是最新版本。', 'You already have the latest version.')); } }, 1200);
        }, function () { if (!found) end(T('連不上網路，請稍後再試。', '连不上网络，请稍后再试。', 'Could not connect. Please try again later.')); });
      }, function () { fresh(); });
    } catch (e) { fresh(); }
    function fresh() {
      try {
        fetch(location.pathname + location.search, { cache: 'reload' }).then(function (r) { if (!r.ok) throw 0; reload(); }, function () { end(T('連不上網路，請稍後再試。', '连不上网络，请稍后再试。', 'Could not connect. Please try again later.')); })['catch'](function () { end(T('連不上網路，請稍後再試。', '连不上网络，请稍后再试。', 'Could not connect. Please try again later.')); });
      } catch (e) { reload(); }
    }
  }
  /* 頁尾入口（data-auto="foot"）：頁面最底下一行小連結，捲到底才看得到，不擋內容 */
  function footEntry() {
    var put = function () {
      try {
        if (document.querySelector('.eco-foot')) return;
        var w = document.createElement('div'); w.className = 'eco-foot';
        w.style.cssText = 'clear:both;text-align:center;padding:22px 12px calc(104px + env(safe-area-inset-bottom));font-size:15.5px;line-height:1.5';
        var n = document.createElement('button'); n.type = 'button';
        n.style.cssText = 'font:inherit;color:inherit;background:transparent;border:1px solid rgba(128,128,128,.5);border-radius:999px;padding:9px 18px;opacity:.85';
        n.textContent = '🧩 ' + T('更多 321 App', '更多 321 App', 'More 321 apps');
        n.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); n.textContent = '🧩 ' + T('更多 321 App', '更多 321 App', 'More 321 apps'); open(); });
        var u = document.createElement('button'); u.type = 'button'; u.style.cssText = n.style.cssText + ';margin:0 5px 8px';
        n.style.cssText += ';margin:0 5px 8px';
        u.textContent = '🔄 ' + T('檢查更新', '检查更新', 'Check for updates');
        var msg = document.createElement('div'); msg.className = 'eco-upd-msg'; msg.setAttribute('aria-live', 'polite'); msg.style.cssText = 'min-height:1.5em;font-size:14.5px;opacity:.85;padding:2px 6px';
        u.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); checkUpdate(function (t) { msg.textContent = t; }); });
        w.appendChild(u); if (!SOLO) w.appendChild(n); w.appendChild(msg); document.body.appendChild(w);
      } catch (e) { }
    };
    put(); try { new MutationObserver(function () { if (!document.querySelector('.eco-foot')) put(); }).observe(document.body, { childList: true }); } catch (e) { }
  }
  function chapterUrl(book, ch) { return root() + 'bible/#/read/' + book + '/' + ch; }
  window.ECO321 = { open: open, close: close, related: related, relatedHtml: relatedHtml, arrive: arrive, chapterUrl: chapterUrl, load: load, autoEntry: autoEntry, footEntry: footEntry, checkUpdate: checkUpdate, hubHome: hubHome, recent: recent, todayHtml: todayHtml, todayDrop: todayDrop, findRefs: findRefs, search: searchAll, sync: syncOpen, syncNow: syncNow, version: 'eco1231c' };
  /* ---------- 接著上次（第三階段）----------
     每個 App 打開時在 localStorage 記一筆「我最近被用過」（eco321.recent：{ App 代號: 時間 }）。
     在總入口裡（同一個視窗、資料共用），空中團契首頁用 ECO321.todayHtml() 列出：今天要複習的、上次讀到的聖經、最近用過的 App。
     各自安裝的 App 資料互不相通，那裡只會記到自己，卡片自然是空的，不顯示。 */
  var RK = 'eco321.recent';
  function recentMap() { try { var o = JSON.parse(localStorage.getItem(RK) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; } }
  function track() {
    try {
      if (window.top !== window.self) return;
      var id = me(); if (!id || !/^[\w.\-]+(\/[\w.\-]+)?$/.test(id)) return;
      var o = recentMap(), ks, i; o[id] = Date.now();
      ks = Object.keys(o).sort(function (a, b) { return o[b] - o[a]; });
      for (i = 16; i < ks.length; i++) delete o[ks[i]];
      localStorage.setItem(RK, JSON.stringify(o));
    } catch (e) { }
  }
  function recent() { var o = recentMap(), mine = me().toLowerCase(); return Object.keys(o).filter(function (k) { return k.toLowerCase() !== mine; }).sort(function (a, b) { return o[b] - o[a]; }).map(function (k) { return { id: k, t: o[k] }; }); }
  function ago(t) {
    var m = Math.round((Date.now() - t) / 60000);
    if (m < 60) return T('剛剛', '刚刚', 'just now');
    if (m < 1440) return Math.round(m / 60) + T(' 小時前', ' 小时前', ' h ago');
    var d = Math.round(m / 1440); return d + T(' 天前', ' 天前', ' d ago');
  }
  function today8() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function dueReviews(reg) {          /* 各卷講義「記在心裡」今天到期的複習卡：各卷的 mem321.js 把到期日統計寫在 eco321.due（{ App 代號: { 日期: 張數 } }） */
    var out = [], o = {}, t = today8(), id, d, n, a;
    try { o = JSON.parse(localStorage.getItem('eco321.due') || '{}') || {}; } catch (e) { o = {}; }
    for (id in o) {
      if (!o.hasOwnProperty(id) || !o[id]) continue;
      n = 0; for (d in o[id]) if (o[id].hasOwnProperty(d) && d <= t) n += (+o[id][d] || 0);
      if (!n) continue;
      a = byId(reg, id); if (a) out.push({ a: a, n: n });
    }
    out.sort(function (x, y) { return y.n - x.n; });
    return out.slice(0, 4);
  }
  function byId(reg, id) { var i; id = String(id).toLowerCase(); for (i = 0; i < reg.apps.length; i++) if (reg.apps[i].id.toLowerCase() === id) return reg.apps[i]; return null; }
  var todayAlways = false;
  function hideMap() { try { var o = JSON.parse(localStorage.getItem('eco321.hide') || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; } }
  /* 從「接著上次」拿掉一列：最近用過的 → 刪掉那筆紀錄；聖經閱讀位置 → 刪掉位置；複習卡 → 今天先不顯示（卡片本身不動） */
  function todayDrop(kind, id, el) {
    try {
      var o;
      if (kind === 'r') { o = recentMap(); delete o[id]; localStorage.setItem(RK, JSON.stringify(o)); }
      else if (kind === 'b') { localStorage.removeItem('ib_resume'); o = recentMap(); delete o.bible; localStorage.setItem(RK, JSON.stringify(o)); }
      else if (kind === 'd') { o = hideMap(); o[id] = today8(); localStorage.setItem('eco321.hide', JSON.stringify(o)); o = recentMap(); delete o[id]; localStorage.setItem(RK, JSON.stringify(o)); }
    } catch (e) { }
    try {
      var box = el; while (box && !(box.className && String(box.className).indexOf('eco-today') >= 0)) box = box.parentNode;
      var host = box && box.parentNode; if (!host) return;
      todayHtml(function (h) { try { host.innerHTML = h || ''; } catch (e) { } }, todayAlways);
    } catch (e) { }
  }
  function row(a, title, sub, href, kind) {
    var ic = iconOf(a);
    return '<div class="eco-row"><a href="' + esc(href || urlOf(a)) + '">' + (ic ? '<img loading="lazy" src="' + esc(ic) + '" alt="" onerror="this.style.visibility=\'hidden\'">' : '') +
      '<span><span class="eco-t">' + esc(title) + '</span>' + (sub ? '<br><span class="eco-d">' + esc(sub) + '</span>' : '') + '</span></a>' +
      (kind ? '<button type="button" class="eco-del" aria-label="' + esc(T('從這裡移除', '从这里移除', 'Remove from this list')) + '" onclick="ECO321.todayDrop(\'' + kind + '\',\'' + esc(a.id) + '\',this)">✕</button>' : '') + '</div>';
  }
  function todayHtml(cb, always) {
    todayAlways = !!always;
    load(function (reg) {
      try {
        if (!reg) return cb('');
        var h = '', rs = null, bib = byId(reg, 'bible'), m, list, shown = {};
        var hid = hideMap(), td = today8();
        dueReviews(reg).forEach(function (d) { if (hid[d.a.id] === td) return; shown[d.a.id] = 1; h += row(d.a, nm(d.a), T('今天有 ' + d.n + ' 張複習卡', '今天有 ' + d.n + ' 张复习卡', d.n + ' review card' + (d.n > 1 ? 's' : '') + ' due today'), '', 'd'); });
        try { rs = JSON.parse(localStorage.getItem('ib_resume') || 'null'); } catch (e) { }
        if (bib && rs && rs.h && (m = String(rs.h).match(/^#\/read\/([\w]+)\/(\d+)/))) {
          var bk = byId(reg, (reg.books || {})[m[1]] || ''), bn = bk ? String(nm(bk)).replace(/^321/, '').replace(/(講義|讲义| Notes)$/, '') : '';
          h += row(bib, nm(bib), bn ? T('接著讀：' + bn + ' 第 ' + m[2] + ' 章', '接着读：' + bn + ' 第 ' + m[2] + ' 章', 'Continue: ' + bn + ' ' + m[2]) : T('接著上次讀到的地方（第 ' + m[2] + ' 章）', '接着上次读到的地方（第 ' + m[2] + ' 章）', 'Continue where you left off (chapter ' + m[2] + ')'), root() + 'bible/' + rs.h, 'b');
        }
        list = recent().slice(0, 5);
        list.forEach(function (r) { var a = byId(reg, r.id); if (a && !shown[a.id] && !(a === bib && rs && rs.h)) h += row(a, (a.pre ? (a.pre[lang()] || a.pre.zh) + ' ' : '') + nm(a), ago(r.t), '', 'r'); });
        var has = !!h;
        if (!h && !always) return cb('');
        if (!h) h = '<div class="eco-d" style="padding:4px 2px 8px">' + esc(T('讀經、講義、靈修、生活操練……全部的 321 App 都在這裡。用過的 App 之後會列在這裡，方便接著上次。', '读经、讲义、灵修、生活操练……全部的 321 App 都在这里。用过的 App 之后会列在这里，方便接着上次。', 'Bible, study notes, devotions, life practice — every 321 app is here. Apps you have used will be listed here so you can pick up where you left off.')) + '</div>';
        css();
        cb('<div class="eco-rel eco-today"><p class="eco-rt">' + esc(has ? T('接著上次', '接着上次', 'Pick up where you left off') : T('321 App 生態系', '321 App 生态系', '321 apps')) + '</p>' + h +
          '<button type="button" class="eco-more" onclick="ECO321.open(1)">🔎 ' + esc(T('搜尋全部 321 App 的內容', '搜索全部 321 App 的内容', 'Search across all 321 apps')) + '</button>' +
          '<button type="button" class="eco-more" onclick="ECO321.open()">🧩 ' + esc(T('全部 321 App', '全部 321 App', 'All 321 apps')) + '</button></div>');
      } catch (e) { cb(''); }
    });
  }
  try { if (!SOLO) track(); } catch (e) { }
  /* ---------- 小智回答裡的經文出處 → 講義那一章（第四階段，不花 API 費用）----------
     回答畫好之後，在回答下面補一排小按鈕：「約翰福音講義 第 3 章」「在聖經裡讀 約翰福音 3」。
     全部在手機上比對（書卷表在總表 apps321.json 的 bk），不多送任何東西給小智。
     只認得很明確的寫法：書卷全名＋章（約翰福音 3:16、羅馬書八章、詩篇 23 篇、John 3:16），
     以及簡稱＋章:節（約3:16、太 5:3、啟二二 13）；簡稱前面如果緊接著中文字就不算（「大約3:30」不會被當成約翰福音）。 */
  var RX = null;
  function rxEsc(x) { return String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function cnNum(x) {
    if (/^\d+$/.test(x)) return +x;
    var D = { '〇': 0, '零': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 }, n = 0, i, c, cur = 0;
    if (!/[十百]/.test(x)) { for (i = 0; i < x.length; i++) { if (D[x.charAt(i)] === undefined) return 0; n = n * 10 + D[x.charAt(i)]; } return n; }
    for (i = 0; i < x.length; i++) { c = x.charAt(i); if (c === '百') { n += (cur || 1) * 100; cur = 0; } else if (c === '十') { n += (cur || 1) * 10; cur = 0; } else if (D[c] !== undefined) cur = D[c]; else return 0; }
    return n + cur;
  }
  function buildRx(reg) {
    if (RX || !reg || !reg.bk) return RX;
    var full = {}, ab = {}, en = {}, CN = '[〇零一二三四五六七八九十百]{1,5}';
    reg.bk.forEach(function (b) { full[b[1]] = b; full[b[2]] = b; ab[b[3]] = b; ab[b[4]] = b; en[b[5].toLowerCase()] = b; });
    if (en.psalms) en.psalm = en.psalms;
    /* 約翰一二三書常見的另一種簡稱 */
    [['1John', '約一 約壹 约一 约壹'], ['2John', '約二 約貳 约二 约贰'], ['3John', '約三 約參 约三 约叁']].forEach(function (x) { var b = null; reg.bk.forEach(function (q) { if (q[0] === x[0]) b = q; }); if (b) x[1].split(' ').forEach(function (k) { if (!ab[k]) ab[k] = b; }); });
    var ab1 = {}, ab2 = {}; Object.keys(ab).forEach(function (k) { (k.length > 1 ? ab2 : ab1)[k] = ab[k]; });
    var by = function (o) { return Object.keys(o).sort(function (a, b) { return b.length - a.length; }).map(rxEsc).join('|'); };
    RX = {
      full: full, ab: ab, en: en,
      f: new RegExp('(' + by(full) + ')\\s*(?:第\\s*)?(\\d{1,3}|' + CN + ')\\s*(?:[:：]\\s*\\d|章|篇)', 'g'),
      /* 一個字的簡稱前面如果是中文字，只接受常見的引導字（參、見、如、及、和…），免得「大約3:30」「贏得3:1」被當成經文；兩個字的簡稱（林前、撒上…）不限 */
      a: new RegExp('(^|[^\\u3400-\\u9fff]|[參参見见看如及和與与或並并在讀读於于據据照按引自從从是即])(' + by(ab1) + ')\\s*(?:(\\d{1,3})\\s*[:：]\\s*[1-9]|(' + CN + ')\\s*[:：]?\\s*[1-9]\\d{0,2}(?!\\d*\\s*[:：]\\s*\\d))', 'g'),
      a2: new RegExp('()(' + by(ab2) + ')\\s*(?:(\\d{1,3})\\s*[:：]\\s*[1-9]|(' + CN + ')\\s*[:：]?\\s*[1-9])', 'g'),
      e: new RegExp('(^|[^A-Za-z0-9])(' + by(en).replace(/ /g, '\\s+') + ')\\s+(\\d{1,3})(?=\\s*:\\s*\\d|\\b)', 'gi')
    };
    return RX;
  }
  function findRefs(text, reg, max) {
    var R = buildRx(reg), out = [], seen = {}, m, b, ch, hits = [];
    if (!R || !text) return out;
    text = String(text);
    R.f.lastIndex = 0; while ((m = R.f.exec(text))) hits.push([m.index, R.full[m[1]], cnNum(m[2])]);
    R.a.lastIndex = 0; while ((m = R.a.exec(text))) hits.push([m.index + m[1].length, R.ab[m[2]], m[3] ? +m[3] : cnNum(m[4])]);
    R.a2.lastIndex = 0; while ((m = R.a2.exec(text))) hits.push([m.index, R.ab[m[2]], m[3] ? +m[3] : cnNum(m[4])]);
    R.e.lastIndex = 0; while ((m = R.e.exec(text))) { b = R.en[m[2].toLowerCase().replace(/\s+/g, ' ')]; if (b && (/^\s*:\s*\d/.test(text.slice(m.index + m[0].length)) || /^psalms?$/i.test(m[2]))) hits.push([m.index + m[1].length, b, +m[3]]); }
    hits.sort(function (x, y) { return x[0] - y[0]; });
    hits.forEach(function (h) { b = h[1]; ch = h[2]; if (!b || !(ch >= 1 && ch <= b[6])) return; var k = b[0] + '/' + ch; if (seen[k]) return; seen[k] = 1; out.push({ book: b[0], ch: ch, zh: b[1], zs: b[2], en: b[5] }); });
    return out.slice(0, max || 3);
  }
  var REF_SEL = '.xzm.assistant .xzt, .msg.ai .msg-body, .aic-msg.aic-ai .msg-body';
  function refScan() {
    load(function (reg) {
      try {
        if (!reg || !reg.bk) return; css();
        var els = document.querySelectorAll(REF_SEL), i, el, tx, refs, key, nx, h, mine = me().toLowerCase(), box, par;
        for (i = 0; i < els.length; i++) {
          el = els[i]; par = el.parentNode; if (!par) continue;
          nx = el.nextElementSibling; if (!(nx && nx.className === 'eco-refs')) nx = null;
          if (/xzwait/.test(par.className || '') || el.querySelector('.aic-typing') || par.querySelector('.msg-cont,.xzcont')) { if (nx) par.removeChild(nx); continue; }
          tx = el.textContent || ''; refs = tx.length > 12 ? findRefs(tx, reg, 3) : [];
          key = refs.map(function (r) { return r.book + r.ch; }).join(',');
          if (nx && nx.getAttribute('data-k') === key) continue;
          if (nx) par.removeChild(nx);
          h = '';
          refs.forEach(function (r) {
            var bn = lang() === 'en' ? r.en : (lang() === 'zs' ? r.zs : r.zh), a = byId(reg, (reg.books || {})[r.book] || '');
            if (a && a.id.toLowerCase() !== mine) h += '<a href="' + esc(urlOf(a) + '#ch=' + r.ch) + '">📘 ' + esc(T(bn + '講義 第 ' + r.ch + ' 章', bn + '讲义 第 ' + r.ch + ' 章', bn + ' Notes, ch. ' + r.ch)) + '</a>';
            if (mine !== 'bible') h += '<a href="' + esc(chapterUrl(r.book, r.ch)) + '">📖 ' + esc(T('讀 ' + bn + ' ' + r.ch, '读 ' + bn + ' ' + r.ch, 'Read ' + bn + ' ' + r.ch)) + '</a>';
          });
          if (!h) continue;
          box = document.createElement('div'); box.className = 'eco-refs'; box.setAttribute('data-k', key);
          box.innerHTML = '<b>' + esc(T('延伸閱讀', '延伸阅读', 'Read further')) + '</b>' + h;
          par.insertBefore(box, el.nextSibling);
        }
      } catch (e) { }
    });
  }
  function refWatch() {
    if (window.ECO321_NOREFS) return;
    var tm = 0, kick = function () { clearTimeout(tm); tm = setTimeout(function () { try { if (document.querySelector(REF_SEL)) refScan(); } catch (e) { } }, 1500); };
    try { new MutationObserver(kick).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) { }
    kick();
  }
  if (!SOLO) { if (document.body) refWatch(); else document.addEventListener('DOMContentLoaded', refWatch); }
  /* ---------- 總入口（第二階段試作）----------
     從總入口 App 進來時（總入口在 sessionStorage 放 hub321=1 與 hub321.url），畫面左下角放一顆「⌂」回入口。
     不是從總入口進來的（各自加到主畫面的 App、一般瀏覽器）完全不受影響；被嵌在別的頁面裡（iframe）時也不顯示。 */
  function hubUrl() { try { if (window.top !== window.self) return ''; if (sessionStorage.getItem('hub321') !== '1') return ''; var u = sessionStorage.getItem('hub321.url') || ''; return (/^\/[^\/]/.test(u) && location.pathname.indexOf(u.replace(/[^\/]*$/, '')) !== 0) ? u : ''; } catch (e) { return ''; } }
  function hubHome() {
    try {
      var u = hubUrl(); if (!u || document.getElementById('eco-hub')) return;
      var a = document.createElement('a'); a.id = 'eco-hub'; a.href = u; a.setAttribute('aria-label', T('回到 321 總入口', '回到 321 总入口', 'Back to 321 home'));
      a.textContent = '⌂';
      a.style.cssText = 'position:fixed;left:0;bottom:calc(132px + env(safe-area-inset-bottom));z-index:99980;width:30px;height:44px;display:flex;align-items:center;justify-content:center;font:700 20px/1 -apple-system,sans-serif;color:#fff;background:rgba(31,58,110,.6);border-radius:0 12px 12px 0;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.25);-webkit-tap-highlight-color:transparent';
      document.body.appendChild(a);
    } catch (e) { }
  }
  if (!SOLO) { if (document.body) hubHome(); else document.addEventListener('DOMContentLoaded', hubHome); try { window.addEventListener('pageshow', hubHome); } catch (e) { } }
  if (AUTO) { var go0 = FOOT ? footEntry : autoEntry; if (document.body) go0(); else document.addEventListener('DOMContentLoaded', go0); }
})();
