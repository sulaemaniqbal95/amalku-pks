/* PWA: pendaftaran service worker, tombol "Pasang", dan ping hangat ke server */
(function () {
  var standalone = function () { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; };
  var tunda = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); tunda = e; });
  window.addEventListener('appinstalled', function () { tunda = null; try { toast('Aplikasi terpasang', 'ok'); } catch (x) { } });
  window.pwaTile = function () { return standalone() ? null : ['Pasang', 'download', 'gd', 'pasangApp()']; };
  window.pasangApp = function () {
    if (tunda) { tunda.prompt(); tunda.userChoice.then(function () { tunda = null; }); return; }
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    modal('<div style="padding:4px"><h2 class="h2">Pasang AmalKu di HP</h2><p class="mut" style="margin-top:8px;line-height:1.6">' + (ios
      ? 'Buka lewat <b>Safari</b>, ketuk tombol <b>Bagikan</b> lalu pilih <b>Tambah ke Layar Utama</b>.'
      : 'Buka menu browser (<b>⋮</b> di pojok kanan atas), lalu pilih <b>Pasang aplikasi</b> atau <b>Tambahkan ke layar utama</b>.') +
      '</p><button class="btn pri blk" style="margin-top:16px" onclick="closeModal()">Mengerti</button></div>');
  };
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js?v=202701020325').catch(function () { }); });
  }

  /* ── Pemberitahuan versi baru ──
   * Membandingkan versi yang sedang berjalan dengan ./versi.json di server (tanpa cache). Bila berbeda, tampil kotak
   * "Versi baru tersedia" dengan tombol Perbarui. Perbarui = hapus cache aplikasi + muat ulang (isian yang belum terkirim aman di HP). */
  var VER_INI = '202701020325', _cv = 0, _akhirNanti = 0;
  try { if (location.search.indexOf('u=') >= 0 && history.replaceState) history.replaceState(null, '', location.pathname + location.hash); } catch (x) { }
  function esc2(t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function gayaUpd() {
    if (document.getElementById('upd-css')) return;
    var st = document.createElement('style'); st.id = 'upd-css';
    st.textContent = '#upd{position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9000;max-width:520px;margin:0 auto;padding:12px 14px;border-radius:18px;color:#fff;background:linear-gradient(180deg,#FB923C,#C2410C);box-shadow:0 4px 0 #7C2D12,0 14px 30px rgba(0,0,0,.35);transform:translateY(140%);opacity:0;transition:transform .45s cubic-bezier(.2,1.3,.4,1),opacity .3s}'
      + '#upd.on{transform:none;opacity:1}#upd b{display:block;font-size:15px}#upd small{display:block;margin-top:2px;opacity:.95;font-size:12.5px;line-height:1.4}'
      + '#upd .ub{display:flex;gap:8px;margin-top:10px}#upd button{flex:1;height:40px;border-radius:12px;font-weight:800;font-size:14px;border:0}'
      + '#upd .up{background:#fff;color:#9A3412;box-shadow:0 3px 0 rgba(0,0,0,.25)}#upd .un{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.55)}#upd button:active{transform:translateY(2px)}'
      + '@media(prefers-reduced-motion:reduce){#upd{transition:none}}';
    document.head.appendChild(st);
  }
  function tampilUpdate(j) {
    if (Date.now() - _akhirNanti < 30 * 60000) return;
    gayaUpd();
    var e = document.getElementById('upd');
    if (!e) { e = document.createElement('div'); e.id = 'upd'; e.setAttribute('role', 'alert'); document.body.appendChild(e); }
    e.innerHTML = '<b>Versi baru tersedia</b><small>' + esc2(j.catatan || 'Ada perbaikan dan fitur baru untuk AmalKu.') + '</small><div class="ub"><button class="up" type="button" id="upd-go">Perbarui sekarang</button><button class="un" type="button" id="upd-no">Nanti</button></div>';
    document.getElementById('upd-go').onclick = window.perbaruiApp;
    document.getElementById('upd-no').onclick = function () { _akhirNanti = Date.now(); e.classList.remove('on'); };
    setTimeout(function () { e.classList.add('on'); }, 30);
  }
  window.perbaruiApp = function () {
    var b = document.getElementById('upd-go'); if (b) { b.disabled = true; b.textContent = 'Memperbarui…'; }
    var p = [], muat = function () { location.replace(location.pathname + '?u=' + Date.now() + location.hash); };
    try { if (window.caches) p.push(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('amalku-') === 0; }).map(function (k) { return caches.delete(k); })); })); } catch (x) { }
    try { if (navigator.serviceWorker) p.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); })); } catch (x) { }
    Promise.all(p).then(muat, muat);
  };
  window.cekVersi = function (paksa) {
    var n = Date.now(); if (!paksa && n - _cv < 5 * 60000) return; _cv = n;
    fetch('./versi.json?_=' + n, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (j && j.v && String(j.v) !== VER_INI) tampilUpdate(j);
    }).catch(function () { });
  };
  window.addEventListener('load', function () { setTimeout(function () { window.cekVersi(true); }, 8000); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) window.cekVersi(); });
  setInterval(function () { if (!document.hidden) window.cekVersi(true); }, 20 * 60000);
})();
