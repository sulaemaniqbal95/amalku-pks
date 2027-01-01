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
    window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js?v=202701010151').catch(function () { }); });
  }
})();
