/* =====================================================================
 * 321 App 生態系（ECO321）v1 · ES5 · eco1230h
 * 讓每個 321 App 都認得彼此：
 *   ECO321.open()                 打開「更多 321 App」面板（依類別列出全部 App，點一下就過去）
 *   ECO321.related(book, ch, cb)  這一章還有甚麼可以看：cb([{name, desc, url, icon}])
 *   ECO321.relatedHtml(book, ch, cb)  同上，直接給一張卡片的 HTML
 *   ECO321.arrive(fn)             別的 App 用「#ch=3」連過來時，呼叫 fn(3)（講義用）
 *   ECO321.chapterUrl(book, ch)   互動聖經某一章的網址
 *   <script src="eco321.js" data-auto>  不必改 App 的程式：自動在設定頁「檢查更新」按鈕下面放一顆「🧩 更多 321 App」
 *   <script src="eco321.js" data-auto="foot">  沒有「檢查更新」的 App：在頁面最底下放「🔄 檢查更新」與「🧩 更多 321 App」兩顆小按鈕
 * 總表只有一份：bible/apps321.json（新增 App 改那一份就好）；本檔可以原樣複製到任何 App。
 * 壞了不影響宿主：全部包在 try 裡，總表抓不到就用上次存的那一份。
 * ===================================================================== */
(function () {
  'use strict';
  if (window.ECO321) return;
  var LS = 'eco321.reg.v1', REG = null, loading = null, autoLang = '';
  var AUTO = false, FOOT = false; try { AUTO = !!(document.currentScript && document.currentScript.hasAttribute('data-auto')); FOOT = AUTO && document.currentScript.getAttribute('data-auto') === 'foot'; } catch (e) { }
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
  function paint(reg) {
    var box = document.querySelector('#eco321 .eco-bd'); if (!box) return;
    if (!reg) { box.innerHTML = '<p class="eco-none">' + esc(T('現在連不上網路，稍後再試一次。', '现在连不上网络，稍后再试一次。', 'Cannot reach the network right now. Please try again later.')) + '</p>'; return; }
    var mine = me().toLowerCase(), h = '';
    reg.cats.forEach(function (c) {
      var list = reg.apps.filter(function (a) { return a.cat === c.id; }); if (!list.length) return;
      var grid = c.id === 'ot' || c.id === 'nt';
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
  function open() {
    try {
      css(); close();
      var w = document.createElement('div'); w.id = 'eco321';
      w.innerHTML = '<div class="eco-sh" role="dialog" aria-modal="true"><div class="eco-hd"><b>' + esc(T('更多 321 App', '更多 321 App', 'More 321 apps')) + '</b><button class="eco-x" type="button">' + esc(T('關閉', '关闭', 'Close')) + '</button></div>' +
        '<input class="eco-q" type="search" placeholder="' + esc(T('找 App：輸入名稱或書卷', '找 App：输入名称或书卷', 'Find an app: type a name or a book')) + '">' +
        '<div class="eco-bd"><p class="eco-none">…</p></div></div>';
      w.addEventListener('click', function (e) { if (e.target === w || (e.target.className || '') === 'eco-x') close(); });
      document.body.appendChild(w);
      w.querySelector('.eco-q').addEventListener('input', function () { filter(this.value); });
      load(paint);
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
        w.appendChild(u); w.appendChild(n); w.appendChild(msg); document.body.appendChild(w);
      } catch (e) { }
    };
    put(); try { new MutationObserver(function () { if (!document.querySelector('.eco-foot')) put(); }).observe(document.body, { childList: true }); } catch (e) { }
  }
  function chapterUrl(book, ch) { return root() + 'bible/#/read/' + book + '/' + ch; }
  window.ECO321 = { open: open, close: close, related: related, relatedHtml: relatedHtml, arrive: arrive, chapterUrl: chapterUrl, load: load, autoEntry: autoEntry, footEntry: footEntry, checkUpdate: checkUpdate, hubHome: hubHome, recent: recent, todayHtml: todayHtml, version: 'eco1230h' };
  /* ---------- 接著上次（第三階段）----------
     每個 App 打開時在 localStorage 記一筆「我最近被用過」（eco321.recent：{ App 代號: 時間 }）。
     在總入口裡（同一個視窗、資料共用），空中團契首頁用 ECO321.todayHtml() 列出：今天要複習的、上次讀到的聖經、最近用過的 App。
     各自安裝的 App 資料互不相通，那裡只會記到自己，卡片自然是空的，不顯示。 */
  var RK = 'eco321.recent';
  function recentMap() { try { var o = JSON.parse(localStorage.getItem(RK) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; } }
  function track() {
    try {
      if (window.top !== window.self) return;
      var id = me(); if (!id || !/^[\w.\-]+$/.test(id)) return;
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
  function dueReviews(reg) {          /* 各卷講義「記在心裡」今天到期的複習卡 */
    var out = [], i, k, m, S, c, n, id, t = today8(), a;
    try {
      for (i = 0; i < localStorage.length; i++) {
        k = localStorage.key(i) || ''; m = k.match(/^r321\.([\w\-]+)\.v1$/); if (!m) continue;
        try { S = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { S = null; }
        c = S && S.mem && S.mem.cards; if (!c) continue;
        n = 0; for (id in c) if (c.hasOwnProperty(id) && c[id] && c[id].due && c[id].due <= t) n++;
        if (!n) continue;
        a = byId(reg, '321-' + m[1]) || byId(reg, '321' + m[1]); if (a) out.push({ a: a, n: n });
      }
    } catch (e) { }
    return out;
  }
  function byId(reg, id) { var i; id = String(id).toLowerCase(); for (i = 0; i < reg.apps.length; i++) if (reg.apps[i].id.toLowerCase() === id) return reg.apps[i]; return null; }
  function row(a, title, sub, href) {
    var ic = iconOf(a);
    return '<a href="' + esc(href || urlOf(a)) + '">' + (ic ? '<img loading="lazy" src="' + esc(ic) + '" alt="" onerror="this.style.visibility=\'hidden\'">' : '') +
      '<span><span class="eco-t">' + esc(title) + '</span>' + (sub ? '<br><span class="eco-d">' + esc(sub) + '</span>' : '') + '</span></a>';
  }
  function todayHtml(cb) {
    load(function (reg) {
      try {
        if (!reg) return cb('');
        var h = '', rs = null, bib = byId(reg, 'bible'), m, list;
        dueReviews(reg).forEach(function (d) { h += row(d.a, nm(d.a), T('今天有 ' + d.n + ' 張複習卡', '今天有 ' + d.n + ' 张复习卡', d.n + ' review card' + (d.n > 1 ? 's' : '') + ' due today')); });
        try { rs = JSON.parse(localStorage.getItem('ib_resume') || 'null'); } catch (e) { }
        if (bib && rs && rs.h && (m = String(rs.h).match(/^#\/read\/[\w]+\/(\d+)/))) h += row(bib, nm(bib), T('接著上次讀到的地方（第 ' + m[1] + ' 章）', '接着上次读到的地方（第 ' + m[1] + ' 章）', 'Continue where you left off (chapter ' + m[1] + ')'), root() + 'bible/' + rs.h);
        list = recent().slice(0, 5);
        list.forEach(function (r) { var a = byId(reg, r.id); if (a && !(a === bib && rs && rs.h)) h += row(a, nm(a), ago(r.t)); });
        if (!h) return cb('');
        css();
        cb('<div class="eco-rel eco-today"><p class="eco-rt">' + esc(T('接著上次', '接着上次', 'Pick up where you left off')) + '</p>' + h +
          '<button type="button" class="eco-more" onclick="ECO321.open()">🧩 ' + esc(T('全部 321 App', '全部 321 App', 'All 321 apps')) + '</button></div>');
      } catch (e) { cb(''); }
    });
  }
  try { track(); } catch (e) { }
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
  if (document.body) hubHome(); else document.addEventListener('DOMContentLoaded', hubHome);
  try { window.addEventListener('pageshow', hubHome); } catch (e) { }
  if (AUTO) { var go0 = FOOT ? footEntry : autoEntry; if (document.body) go0(); else document.addEventListener('DOMContentLoaded', go0); }
})();
