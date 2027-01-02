
/* ============================================================
 * MUTABA'AH AMALAN YAUMI — Frontend (SPA, satu URL)
 * Prinsip UX instan: render dari cache lokal dulu (SWR), simpan optimistis,
 * antrean ulang bila gagal, navigasi tanpa reload.
 * ============================================================ */
var S = { token: null, user: null, cfg: null, home: null, path: '/beranda', nav: 0, draft: null, dayTab: 'ini' };
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function jstr(v) { return esc(JSON.stringify(v)); } // aman untuk atribut onclick
function nz(v) { v = Number(v); return isFinite(v) ? v : 0; }
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { } }

/* ── Ikon (garis 1.75px, 24px) ── */
var ICON = {
  sunset: '<path d="M12 10V3M8 6l4-4 4 4M4 21h16M6 17a6 6 0 0112 0"/>', cloudsun: '<path d="M12 3v2M4.6 6.6L6 8M19.4 6.6L18 8M2 13h2M20 13h2"/><path d="M7 16a5 5 0 119.6-2H17a3 3 0 010 6H8a3 3 0 01-1-6z"/>', moonstar: '<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/><path d="M17 3v4M15 5h4"/>', cogs: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01"/><path d="M10 21v-4h4v4"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
  bell: '<path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21a2 2 0 004 0"/>',
  file: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  check: '<path d="M5 12l5 5L20 7"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  chev: '<path d="M9 6l6 6-6 6"/>', chevd: '<path d="M6 9l6 6 6-6"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  history: '<path d="M3 12a9 9 0 109-9 9 9 0 00-6.7 3L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
  download: '<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>', upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>', unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 017.5-2"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>', logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
  moon: '<path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  mosque: '<path d="M3 21h18M5 21v-7a7 7 0 0114 0v7M12 3v3"/><path d="M10 21v-4a2 2 0 014 0v4"/>', sunrise: '<path d="M12 4v3M5 11l2 2M19 11l-2 2M3 18h18"/><path d="M7 18a5 5 0 0110 0"/>',
  book: '<path d="M2 5c3-1.5 7-1.5 10 1 3-2.5 7-2.5 10-1v14c-3-1.5-7-1.5-10 1-3-2.5-7-2.5-10-1z"/><path d="M12 6v14"/>',
  beads: '<circle cx="12" cy="5" r="2"/><circle cx="6" cy="9" r="2"/><circle cx="18" cy="9" r="2"/><circle cx="7" cy="16" r="2"/><circle cx="17" cy="16" r="2"/><circle cx="12" cy="20" r="1.5"/>',
  run: '<circle cx="14" cy="4" r="2"/><path d="M5 22l4-6 3 2 3-5 4 3M9 11l3-3 4 2 2 4"/>', fork: '<path d="M6 3v8a2 2 0 002 2v8M10 3v8a2 2 0 01-2 2M17 3c-2 2-3 5-3 8h3v10"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0114 0M16 4.5a3.5 3.5 0 010 7M18 20a6 6 0 00-3-5"/>', wa: '<path d="M21 12a8 8 0 01-12 7l-5 1 1-4.5A8 8 0 1121 12z"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>', flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>', filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h9"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'
};
function ic(n, extra) { return '<svg class="i ' + (extra || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICON[n] || '') + '</svg>'; }

/* ── Toast & modal ── */
var toastT;
function toast(msg, type) {
  var t = $('#toast'); t.textContent = msg; t.className = 'on ' + (type || '');
  clearTimeout(toastT); toastT = setTimeout(function () { t.className = ''; }, type === 'err' ? 4500 : 2600);
}
function modal(html, locked) {
  var m = $('#modal');
  m.innerHTML = '<div class="ov" ' + (locked ? '' : 'onclick="if(event.target===this)closeModal()"') + '><div class="sheet" role="dialog" aria-modal="true">' + html + '</div></div>';
}
function closeModal() { $('#modal').innerHTML = ''; }
/* Format jam otomatis: ketik angka saja → 16.30 (blur = lengkapi, mis. 8 → 08.00) */
function jamFmt(raw, akhir) {
  var d = String(raw || '').replace(/\D/g, '').slice(0, 4); if (!d) return '';
  var h, m;
  if (d.length <= 2) { h = d; m = ''; }
  else if (d.length === 3) { if (+d.slice(0, 2) <= 23) { h = d.slice(0, 2); m = d.slice(2); } else { h = d.slice(0, 1); m = d.slice(1); } }
  else { h = d.slice(0, 2); m = d.slice(2); }
  if (akhir) { h = String(Math.min(23, +h)); if (h.length < 2) h = '0' + h; m = m === '' ? '00' : (m.length < 2 ? m + '0' : m); m = String(Math.min(59, +m)); if (m.length < 2) m = '0' + m; }
  else { if (h.length === 2 && +h > 23) h = '23'; if (m.length === 2 && +m > 59) m = '59'; }
  return m === '' ? h : h + '.' + m;
}
function jamMask(el, akhir) { var v = jamFmt(el.value, akhir); if (el.value !== v) el.value = v; }
function btnBusy(b, on, label) { if (!b) return; if (on) { b._h = b.innerHTML; b.innerHTML = '<span class="spin"></span> ' + (label || ''); b.disabled = true; } else { b.innerHTML = b._h || b.innerHTML; b.disabled = false; } }

/* ── Tanggal ── */
var HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function pD(s) { var a = String(s).split('-'); return new Date(Date.UTC(+a[0], +a[1] - 1, +a[2])); }
function fD(d) { return d.toISOString().slice(0, 10); }
function addD(s, n) { var d = pD(s); d.setUTCDate(d.getUTCDate() + n); return fD(d); }
function hariD(s) { return HARI[pD(s).getUTCDay()]; }
function tglPendek(s) { var a = s.split('-'); return +a[2] + ' ' + BLN[+a[1] - 1].slice(0, 3); }
function tglPanjang(s) { var a = s.split('-'); return +a[2] + ' ' + BLN[+a[1] - 1] + ' ' + a[0]; }
function hari3(s) { return hariD(s).slice(0, 3); }
function today() { return (S.home && S.home.tanggal) || fD(new Date(Date.now() + 7 * 3600000)); }
var HJ_BLN = ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', "Sya'ban", 'Ramadhan', 'Syawal', "Dzulqa'dah", 'Dzulhijjah'];
function hijriTab(y, m, d) { /* cadangan tanpa Intl: kalender Hijriyah aritmetika (algoritma Kuwaiti), selisih ±1 hari dari kalender resmi */
  var jd = Math.floor(Date.UTC(y, m - 1, d) / 86400000) + 2440588, l = jd - 1948440 + 10632, n = Math.floor((l - 1) / 10631); l = l - 10631 * n + 354;
  var j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  var mo = Math.floor((24 * l) / 709), dy = l - Math.floor((709 * mo) / 24); return [30 * n + j - 30, mo, dy];
}
function hijri(s) { // tanggal Hijriyah: pergantian hari setelah Maghrib (±18.00 WIB) untuk hari ini, plus koreksi admin (-2..+2) agar sesuai kalender Kemenag
  try {
    var off = parseInt((S.cfg && S.cfg.hijri_koreksi) || 0, 10) || 0, d = pD(s);
    if (s === today() && new Date(Date.now() + 7 * 3600000).getUTCHours() >= 18) off += 1;
    d = new Date(d.getTime() + off * 86400000);
    var y = 0, mo = 0, dy = 0, ok = false;
    /* Nama bulan memakai daftar sendiri (bukan dari peramban): sebagian HP/peramban tidak mendukung kalender Hijriyah atau nama bulannya dan diam-diam menampilkan bulan Masehi. Angka diminta dari Intl dan diperiksa; bila tidak masuk akal, pakai hitungan cadangan. */
    try { var o = {}; new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }).formatToParts(d).forEach(function (p) { o[p.type] = p.value; }); y = parseInt(o.year, 10); mo = parseInt(o.month, 10); dy = parseInt(o.day, 10); ok = y > 1300 && y < 1700 && mo >= 1 && mo <= 12 && dy >= 1 && dy <= 30; } catch (e) { }
    if (!ok) { var t = hijriTab(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()); y = t[0]; mo = t[1]; dy = t[2]; }
    return dy + ' ' + HJ_BLN[mo - 1] + ' ' + y + ' H';
  } catch (e) { return ''; }
}
function pct(n) { return Math.round(nz(n)); }
function namaDepan(n) { var p = String(n || '').replace(/^(Ustadz|Ust\.|Ustadzah|Akh\.|Ukh\.|Ir\.|Dr\.|H\.|Hj\.)\s+/i, '').split(' '); return p[0] || n; }
function avatarHtml(u, extra) { // foto profil bila ada, jika tidak inisial nama
  return u && u.foto ? '<img src="' + esc(u.foto) + '" alt="" onerror="this.remove()">' : esc(inisial(u && u.nama));
}
function inisial(n) { var p = String(n || '?').trim().split(/\s+/); return ((p[0] || '')[0] || '?').toUpperCase() + ((p[1] || '')[0] || '').toUpperCase(); }

/* ── Panggilan server: retry otomatis, tangani sesi habis ── */
var NET = 0, netT = null;
function netBar(d) { // garis kemajuan oranye di atas layar selama ada panggilan ke server
  var b = document.getElementById('nbar'); if (!b) return; var i = b.firstChild;
  NET = Math.max(0, NET + d); clearInterval(netT);
  if (NET) { b.className = 'on'; if (d > 0 && NET === 1) i.style.width = '12%'; var w = parseFloat(i.style.width) || 12; netT = setInterval(function () { w += (92 - w) * 0.12; i.style.width = w + '%'; }, 300); }
  else { i.style.width = '100%'; setTimeout(function () { if (!NET) { b.className = ''; i.style.width = '0'; } }, 350); }
}
function call(action, payload, opt) {
  netBar(1);
  var p = call_(action, payload, opt), fin = function () { netBar(-1); };
  p.then(fin, fin); return p;
}
/* ── Transport REST (GitHub Pages → Google Apps Script) ──
 * POST text/plain (tanpa preflight CORS). Aksi BACA pada tik yang sama digabung jadi satu 'batch' (maks. 10). */
var GAS_URL = (window.CONFIG || {}).GAS_URL || '';
var BACA_GAS = { ping: 1, publicInfo: 1, bootstrap: 1, riwayat: 1, rekap: 1, wilayah: 1, liqoDetail: 1, kaderList: 1, binaanTersedia: 1, liqoUbahList: 1, petaSebaran: 1, pengaturan: 1 };
var _gq = null;
function gasFetch(body) {
  var ctrl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 45000);
  return fetch(GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
    .then(function (r) { clearTimeout(to); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
    .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Respons bukan JSON. Periksa URL /exec dan akses "Anyone".'); } }, function (e) { clearTimeout(to); throw e; });
}
function gasKirim(action, payload) { // → Promise<{success,data,message,code}>
  if (!GAS_URL) return Promise.reject(new Error('Alamat server belum diisi (js/config.js).'));
  var token = S.token || '';
  if (!BACA_GAS[action]) return gasFetch({ action: action, token: token, payload: payload || {} });
  return new Promise(function (ok, gagal) {
    if (!_gq) { _gq = []; setTimeout(function () {
      var q = _gq; _gq = null;
      while (q.length) {
        var paket = q.splice(0, 10);
        if (paket.length === 1) { (function (j) { gasFetch({ action: j.a, token: token, payload: j.p }).then(j.ok, j.gagal); })(paket[0]); continue; }
        (function (paket) {
          gasFetch({ action: 'batch', token: token, payload: { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) } }).then(function (r) {
            paket.forEach(function (j, i) { var x = r && r.success && r.data && r.data[i]; if (x) j.ok(x); else j.gagal(new Error((r && r.message) || 'Batch gagal')); });
          }, function (e) { paket.forEach(function (j) { j.gagal(e); }); });
        })(paket);
      }
    }, 0); }
    _gq.push({ a: action, p: payload || {}, ok: ok, gagal: gagal });
  });
}
function call_(action, payload, opt) {
  opt = opt || {};
  return new Promise(function (res, rej) {
    var tries = 0;
    (function go() {
      if (navigator.onLine === false && !BACA_GAS[action]) { rej(new Error('Tidak ada koneksi internet.')); return; }
      gasKirim(action, payload).then(function (r) {
        if (r && r.success) return res(r.data);
        if (r && r.code === 'BUSY' && tries++ < 4) { setTimeout(go, 500 + Math.random() * 1200 * tries); return; } // server ramai: tunggu acak lalu coba lagi (tidak ada yang tersimpan saat ini)
        if (r && r.code === 'AUTH') { logout(r.message); return rej(new Error(r.message)); }
        if (r && r.code === 'PIN') { try { sheetGantiPin(true); } catch (x) { } }
        var e = new Error(r && r.message ? r.message : 'Terjadi kesalahan.'); e.code = r && r.code; rej(e);
      }, function (err) {
        if (opt.retry !== false && tries++ < 2) { setTimeout(go, 700 * tries); return; }
        rej(new Error(err && err.name === 'AbortError' ? 'Server tidak merespons. Coba lagi.' : 'Koneksi bermasalah. Periksa internet Anda.'));
      });
    })();
  });
}
/* ── Cache lokal per pengguna (stale-while-revalidate) ── */
function ckey(k) { return 'mut:' + (S.user ? S.user.id : '-') + ':' + k; }
function cGet(k) { try { return JSON.parse(lsGet(ckey(k))); } catch (e) { return null; } }
function cSet(k, d) { lsSet(ckey(k), JSON.stringify({ t: Date.now(), d: d })); }
function swr(key, action, payload, paint, fresh) {
  var tk = S.nav, c = cGet(key), had = !!c;
  if (c) paint(c.d, true);
  if (c && Date.now() - c.t < (fresh || 0)) return Promise.resolve();
  return call(action, payload).then(function (d) { cSet(key, d); if (tk === S.nav) paint(d, false); }).catch(function (e) {
    if (tk !== S.nav) return;
    if (!had) $('#view').innerHTML = '<div class="empty card">' + ic('alert') + '<p class="b" style="margin-top:8px">Gagal memuat data</p><p class="sm">' + esc(e.message) + '</p><button class="btn pri" style="margin-top:12px" onclick="draw()">Coba lagi</button></div>';
    else toast('Menampilkan data tersimpan (' + e.message + ')', 'err');
  });
}
function skel(n) { var h = ''; for (var i = 0; i < (n || 3); i++) h += '<div class="skc"><div class="sk t"></div><div class="sk l"></div>' + (i % 2 ? '' : '<div class="sk m"></div>') + '</div>'; return h; }

/* ── Grafik garis SVG ringan (tanpa pustaka) ── */
/* ===== Grafik animasi gaya Recharts (SVG murni, tanpa pustaka) ===== */
var RC = {}, rcN = 0;
function rcPath(xs, ys) {
  var n = xs.length, f = function (v) { return v.toFixed(1); };
  if (n === 1) return 'M' + f(xs[0]) + ' ' + f(ys[0]);
  var dx = [], m = [], t = [], i;
  for (i = 0; i < n - 1; i++) { dx[i] = xs[i + 1] - xs[i]; m[i] = (ys[i + 1] - ys[i]) / dx[i]; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    var a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
    if (s > 9) { var k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  var d = 'M' + f(xs[0]) + ' ' + f(ys[0]);
  for (i = 0; i < n - 1; i++) { var h = dx[i] / 3; d += 'C' + f(xs[i] + h) + ' ' + f(ys[i] + t[i] * h) + ' ' + f(xs[i + 1] - h) + ' ' + f(ys[i + 1] - t[i + 1] * h) + ' ' + f(xs[i + 1]) + ' ' + f(ys[i + 1]); }
  return d;
}
function rcY(c, v) { return c.pt + (100 - Math.max(0, Math.min(108, v))) * (c.H - c.pt - c.pb) / 100; }
function rcFrame(c, fac) {
  var r = rcCalc(c, fac);
  c.e.l.setAttribute('d', r.d); c.e.a.setAttribute('d', r.a);
  for (var i = 0; i < c.e.dots.length; i++) if (r.ys[i] !== null) { c.e.dots[i].setAttribute('cy', r.ys[i].toFixed(1)); c.e.dots[i].style.opacity = fac[i] > .02 ? 1 : 0; }
  c.ys = r.ys;
}
function rcCalc(c, fac) {
  var P = c.p, n = P.length, ys = [], i, d = '', a = '', run = [], base = rcY(c, 0);
  for (i = 0; i < n; i++) ys[i] = P[i].v === null ? null : rcY(c, P[i].v * fac[i]);
  var flush = function () {
    if (!run.length) return;
    var xs = run.map(function (k) { return P[k].x; }), yy = run.map(function (k) { return ys[k]; }), p = rcPath(xs, yy);
    d += p; a += p + 'L' + xs[xs.length - 1].toFixed(1) + ' ' + base + 'L' + xs[0].toFixed(1) + ' ' + base + 'Z'; run = [];
  };
  for (i = 0; i < n; i++) { if (ys[i] === null) flush(); else run.push(i); } flush();
  return { d: d, a: a, ys: ys };
}
function rcAt(c, ix) {   /* penanda + tooltip di titik ke-ix (boleh pecahan) */
  var P = c.p, i0 = Math.floor(ix), i1 = Math.min(P.length - 1, i0 + 1), fr = ix - i0, ys = c.ys;
  if (ys[i0] === null || ys[i0] === undefined) { c.e.mk.style.opacity = 0; c.e.cu.style.opacity = 0; c.e.tt.style.opacity = 0; return; }
  var y1 = ys[i1] === null ? ys[i0] : ys[i1], x = P[i0].x + (P[i1].x - P[i0].x) * fr, y = ys[i0] + (y1 - ys[i0]) * fr;
  c.e.mk.setAttribute('cx', x.toFixed(1)); c.e.mk.setAttribute('cy', y.toFixed(1)); c.e.mk.style.opacity = 1;
  c.e.cu.setAttribute('x1', x.toFixed(1)); c.e.cu.setAttribute('x2', x.toFixed(1)); c.e.cu.style.opacity = 1;
  var near = P[fr > .5 ? i1 : i0], nv = near.v === null ? P[i0].v : near.v;
  var val = Math.round(P[i0].v + ((P[i1].v === null ? P[i0].v : P[i1].v) - P[i0].v) * fr);
  c.e.tt.innerHTML = '<b>' + val + '%</b><span>' + esc(near.lab) + '</span>'; c.e.tt.style.opacity = 1;
  c.e.tt.style.left = Math.max(13, Math.min(87, x / c.W * 100)).toFixed(1) + '%'; c.e.tt.style.top = (y / c.H * 100).toFixed(1) + '%'; c.e.tt.classList.toggle('bw', y / c.H < .34);
  c.e.mk.classList.toggle('hi', nv >= 85);
}
function rcEnd(c) { var o = []; for (var i = 0; i < c.p.length; i++) o.push(1); rcFrame(c, o); }
function rcLast(c) { for (var i = c.p.length - 1; i >= 0; i--) if (c.p[i].v !== null) return i; return 0; }
function rcPlay(el) {
  var c = RC[el.getAttribute('data-rc')]; if (!c) return;
  if (c.raf) cancelAnimationFrame(c.raf);
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches, n = c.p.length;
  el.classList.add('rd');
  if (reduce) { rcEnd(c); rcAt(c, rcLast(c)); return; }
  var dur = Math.min(3600, 2100 + n * 55), t0 = 0, fac = [], i;
  el.classList.add('pl');
  var step = function (ts) {
    if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur);
    for (i = 0; i < n; i++) {
      var q = Math.max(0, Math.min(1, (p - i / n * .5) / .5));
      /* elastic: naik melewati nilai, turun, lalu menetap = terlihat "naik turun" */
      fac[i] = q <= 0 ? 0 : (q >= 1 ? 1 : Math.pow(2, -9 * q) * Math.sin((q * 9 - .75) * 2.0944) + 1);
    }
    rcFrame(c, fac);
    var lead = Math.min(1, p / .82) * (n - 1); rcAt(c, Math.max(0, Math.min(n - 1, lead)));
    if (p < 1) c.raf = requestAnimationFrame(step);
    else { c.raf = 0; el.classList.remove('pl'); rcEnd(c); rcAt(c, rcLast(c)); }
  };
  c.raf = requestAnimationFrame(step);
}
function rcInspect(el, ev) {
  var c = RC[el.getAttribute('data-rc')]; if (!c || c.raf) return;
  var r = c.e.svg.getBoundingClientRect(); if (!r.width) return;
  var sx = (ev.clientX - r.left) / r.width * c.W, best = -1, bd = 1e9, i;
  for (i = 0; i < c.p.length; i++) if (c.p[i].v !== null) { var dd = Math.abs(c.p[i].x - sx); if (dd < bd) { bd = dd; best = i; } }
  if (best >= 0) rcAt(c, best);
}
function rcMount(el) {
  var c = RC[el.getAttribute('data-rc')]; if (!c || el._m) return; el._m = 1;
  c.e = { svg: el.querySelector('svg'), l: el.querySelector('.rcl'), a: el.querySelector('.rca'), mk: el.querySelector('.rcm'), cu: el.querySelector('.rcc'), tt: el.querySelector('.rct'), dots: [].slice.call(el.querySelectorAll('.rcd')) };
  var start = function () { try { rcPlay(el); } catch (e) { el.classList.add('rd'); } };
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); start(); } }, { threshold: .35 });
    io.observe(el);
    setTimeout(function () { if (!el.classList.contains('rd')) { io.disconnect(); start(); } }, 2500);
  } else start();
}
function rcScan() { var l = document.querySelectorAll('.rc'); for (var i = 0; i < l.length; i++) { try { rcMount(l[i]); } catch (e) { l[i].classList.add('rd'); } } }
(function () {
  var app = document.getElementById('app'), q = 0;
  if (app && window.MutationObserver) new MutationObserver(function () { if (q) return; q = requestAnimationFrame(function () { q = 0; rcScan(); }); }).observe(app, { childList: true, subtree: true });
  document.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('.rc'); if (el) { try { rcPlay(el); } catch (x) { } } });
  document.addEventListener('pointermove', function (e) { var el = e.target.closest && e.target.closest('.rc'); if (el) rcInspect(el, e); });
  document.addEventListener('pointerleave', function () { }, true);
})();
function lineChart(pts, o) {
  o = o || {}; var W = 320, H = o.h || 160, pl = 24, pr = 10, pt = 16, pb = 24, n = pts.length;
  if (!n) return '<div class="empty sm">Belum ada data</div>';
  var id = 'rc' + (++rcN), P = [], i, k;
  var x = function (j) { return n === 1 ? W / 2 : pl + j * (W - pl - pr) / (n - 1); };
  for (i = 0; i < n; i++) P.push({ x: x(i), v: (pts[i].v === null || pts[i].v === undefined) ? null : Math.max(0, Math.min(100, pts[i].v)), lab: String(o.label ? o.label(pts[i].t) : pts[i].t) });
  var c = RC[id] = { p: P, W: W, H: H, pt: pt, pb: pb, ys: [] };
  var gid = 'g' + id, s = '<div class="rc" data-rc="' + id + '"><svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block;touch-action:pan-y" role="img" aria-label="Grafik tren, ketuk untuk memutar ulang">';
  s += '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F97316" stop-opacity=".38"/><stop offset="1" stop-color="#F97316" stop-opacity="0"/></linearGradient></defs>';
  [0, 25, 50, 75, 100].forEach(function (g) { var yy = rcY(c, g); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--line)" stroke-width="1"' + (g % 50 ? ' stroke-dasharray="2 4" opacity=".6"' : '') + '/>' + (g % 50 ? '' : '<text x="2" y="' + (yy + 3) + '" font-size="9" fill="var(--mut)">' + g + '</text>'); });
  if (o.target) s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + rcY(c, o.target) + '" y2="' + rcY(c, o.target) + '" stroke="var(--or)" stroke-width="1.5" stroke-dasharray="5 4"/><text x="' + (W - pr) + '" y="' + (rcY(c, o.target) - 4) + '" font-size="9" text-anchor="end" fill="var(--or)" font-weight="700">Target ' + o.target + '</text>';
  s += '<g class="rcv"><path class="rca" fill="url(#' + gid + ')"/><path class="rcl" fill="none" stroke="var(--or)" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>';
  if (n <= 40) for (i = 0; i < n; i++) if (P[i].v !== null) s += '<circle class="rcd" cx="' + P[i].x.toFixed(1) + '" cy="' + rcY(c, P[i].v) + '" r="3" fill="var(--card)" stroke="var(--or)" stroke-width="2"/>'; else s += '<circle class="rcd" cx="0" cy="0" r="0"/>';
  s += '<line class="rcc" y1="' + pt + '" y2="' + (H - pb) + '" stroke="var(--or)" stroke-width="1" stroke-dasharray="3 3" opacity="0"/><circle class="rcm" r="6.5" cx="0" cy="0" fill="var(--card)" stroke="var(--or)" stroke-width="3" opacity="0"/></g>';
  var step = Math.max(1, Math.ceil(n / 7));
  for (i = 0; i < n; i += step) s += '<text x="' + P[i].x.toFixed(1) + '" y="' + (H - 6) + '" font-size="9" text-anchor="middle" fill="var(--mut)">' + esc(P[i].lab) + '</text>';
  s += '</svg><div class="rct"></div><div class="rch">Ketuk grafik untuk memutar ulang ↻</div></div>';
  /* keadaan akhir (cadangan bila skrip animasi gagal) */
  var fac = []; for (k = 0; k < n; k++) fac.push(1);
  var fr = rcCalc(c, fac); c.ys = fr.ys;
  s = s.replace('class="rca"', 'class="rca" d="' + fr.a + '"').replace('class="rcl"', 'class="rcl" d="' + fr.d + '"');
  return s;
}
function ring(p, size, label) {
  var r = 44, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, p)), id = 'r' + Math.floor(Math.random() * 1e6);
  return '<div class="ring"><svg viewBox="0 0 104 104" width="104" height="104"><defs><linearGradient id="' + id + '"><stop offset="0" stop-color="#10B981"/><stop offset="1" stop-color="#059669"/></linearGradient></defs><circle cx="52" cy="52" r="' + r + '" fill="none" stroke="var(--track)" stroke-width="9"/><circle class="rgp" pathLength="100" style="--v:' + v.toFixed(1) + '" cx="52" cy="52" r="' + r + '" fill="none" stroke="url(#' + id + ')" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + v.toFixed(1) + ' 100"/></svg><div class="c"><b>' + pct(v) + '%</b><span>' + esc(label || '') + '</span></div></div>';
}
function bar(v, cls) { return '<div class="bar ' + (cls || '') + '"><i style="width:' + Math.max(0, Math.min(100, v)) + '%"></i></div>'; }
function barCls(v) { return v >= 85 ? '' : (v >= 60 ? 'am' : 'or'); }
function waLink(no, teks) {
  no = String(no || '').replace(/[^\d+]/g, '').replace(/^\+/, ''); if (no.charAt(0) === '0') no = '62' + no.slice(1);
  return 'https://wa.me/' + no + '?text=' + encodeURIComponent(teks);
}
function bukaUrl(u) { try { window.open(u, '_blank', 'noopener'); } catch (e) { location.href = u; } }

/* ============================================================
 * SESI, KERANGKA, NAVIGASI
 * ============================================================ */
function saveSess() { lsSet('mut_sess', JSON.stringify({ token: S.token, user: S.user })); }
function logout(msg) {
  S.token = null; S.user = null; S.home = null; lsDel('mut_sess'); closeModal();
  viewLogin(typeof msg === 'string' ? msg : '');
}
function setTheme(t) { document.documentElement.setAttribute('data-theme', t); lsSet('mut_theme', t); }
function toggleTheme() { setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); if (S.token) draw(); }

function tabs() {
  var r = S.user ? S.user.peran : 'Kader';
  var t = [['beranda', 'Beranda', 'home'], ['isi', 'Isi', 'edit'], ['riwayat', 'Riwayat', 'chart']];
  if (r === 'Kader') t.push(['akun', 'Akun', 'user']);
  else if (r === 'Naqib') t.push(['daerah', 'Binaan', 'building'], ['akun', 'Akun', 'user']);
  else t = [['beranda', 'Beranda', 'home'], ['daerah', 'Daerah', 'building'], ['kelola', 'Kelola', 'sliders']];
  return t;
}
function go(p) {
  S.path = p; S.nav++;
  try { history.pushState(null, '', '#' + p); } catch (e) { }
  draw(); try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { try { window.scrollTo(0, 0); } catch (e2) { } }
}
function back() { var p = S.path.split('/'); p.pop(); go(p.join('/') || '/beranda'); }
window.addEventListener('popstate', function () { var h = (location.hash || '').slice(1); if (S.token && h && h !== S.path) { S.path = h; S.nav++; draw(); } });

function shell() {
  if ($('#view')) return;
  $('#app').innerHTML = '<header class="top" id="top"><div class="in" id="topin"></div><div id="hero"></div></header><div class="mini" id="mini" aria-hidden="true"><div class="in"><span class="mlogo">'+logoImg(true)+'</span><b id="miniT">AmalKu PKS</b><span id="miniS"></span></div></div><div class="ptr" id="ptr" aria-hidden="true"><span class="ptri">'+ic('history')+'</span></div><main class="view" id="view"></main><div id="sticky"></div><button class="fab mag" id="fab" onclick="go(\'/isi\')" aria-label="Isi amalan"></button><nav class="bnav" aria-label="Navigasi utama"><div class="in" id="bn"></div></nav>';
}
function chrome() {
  if (!$('#topin')) return;
  var c = S.cfg || {}, u = S.user || {}, seg = S.path.split('/')[1] || 'beranda';
  var logo = c.logo_url ? '<img src="' + esc(c.logo_url) + '" alt="" onerror="this.remove()">' : logoImg(true);
  $('#topin').innerHTML = '<div class="logo">' + logo + '</div><div class="ttl"><b>' + esc(c.nama_aplikasi || "AmalKu PKS") + '</b><span>' + esc(c.sub_judul || 'PKS Tanah Datar') + '</span></div>' +
    '<button class="ib" aria-label="Mode tampilan" onclick="toggleTheme()">' + ic(document.documentElement.getAttribute('data-theme') === 'dark' ? 'sun' : 'moon') + '</button>' +
    '<button class="ib" aria-label="Pemberitahuan" onclick="sheetNotif()">' + ic('bell') + (notifs().length ? '<span class="dot"></span>' : '') + '</button>' +
    '<button class="av" aria-label="Akun saya" onclick="go(\'/akun\')">' + avatarHtml(u) + '</button>';
  var main = { beranda: 1, isi: 1, riwayat: 1, wilayah: 1, kelola: 1, akun: 1 }, act = (seg === 'liqo' || (seg === 'kelola' && S.user.peran === 'Naqib')) ? 'daerah' : (seg === 'cetak' ? (S.cetakDari || 'riwayat') : seg);
  var tp = $('#top'); if (tp) { var hr = seg === 'beranda'; tp.className = 'top' + (hr ? ' hero' : ''); $('#hero').innerHTML = hr ? heroHtml() : ''; if (hr) tickHero(true); }
  fabUpdate(seg);
  $('#bn').innerHTML = tabs().map(function (t) {
    return '<button class="' + (t[0] === act ? 'on' : '') + '" onclick="go(\'/' + t[0] + '\')" aria-label="' + t[1] + '">' + ic(t[2]) + '<span>' + t[1] + '</span>' + (t[0] === 'isi' ? '<i class="tagx">Harian</i>' : '') + '</button>';
  }).join('');
}
function notifs() {
  var h = S.home, l = [];
  if (!h || (S.user && S.user.peran === 'Admin')) return l;
  if (!h.hari_ini) l.push({ i: 'edit', t: 'Mutaba\'ah hari ini belum diisi', s: 'Luangkan satu menit untuk mencatat amalan Anda.', go: '/isi' });
  if (!h.kemarin && S.cfg && S.cfg.batas_koreksi >= 1) l.push({ i: 'history', t: 'Isian kemarin masih kosong', s: 'Masih bisa dilengkapi (H-1).', go: '/isi?kemarin' });
  if (h.liqo && h.liqo.perubahan && h.liqo.perubahan.length) l.push({ i: 'alert', t: 'Jadwal Liqo Usrah berubah', s: ketPerubahan(h.liqo.perubahan[0]), go: '/beranda' });
  if (h.liqo_hari_ini) l.push({ i: 'users', t: 'Hari ini ada Liqo Usrah', s: (h.liqo && h.liqo.nama || '') + ' ' + (h.liqo && h.liqo.jam || ''), go: '/isi' });
  return l;
}
function sheetNotif() {
  var l = notifs();
  modal('<div class="row sp"><h2 class="h2">Pemberitahuan</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div>' +
    (l.length ? l.map(function (n) { return '<button class="lnk" style="margin-top:10px" onclick="closeModal();go(\'' + n.go.split('?')[0] + '\')"><span class="ico or">' + ic(n.i) + '</span><span class="grow"><b>' + esc(n.t) + '</b><br><span class="sm mut">' + esc(n.s) + '</span></span>' + ic('chev') + '</button>'; }).join('') :
      '<div class="empty">' + ic('check') + '<p class="b" style="margin-top:6px">Tidak ada pemberitahuan</p><p class="sm">Barakallahu fiik, semua amalan hari ini tercatat.</p></div>'));
}

/* ── Penggambar utama ── */
function draw() {
  S.nav++;
  if (!S.token) { viewLogin(); return; }
  shell(); chrome();
  var p = S.path.split('?')[0], seg = p.split('/'), name = seg[1] || 'beranda', role = S.user.peran;
  $('#sticky').innerHTML = '';
  var V = { beranda: viewBeranda, isi: viewIsi, riwayat: viewRiwayat, akun: viewAkun, daerah: viewWilayah, kelola: viewKelola, cetak: viewCetak, liqo: viewLiqo };
  if ((name === 'daerah' || name === 'liqo') && role === 'Kader') name = 'beranda';
  if (role === 'Admin' && (name === 'isi' || name === 'riwayat')) name = 'beranda';
  if (name === 'kelola' && role !== 'Admin' && role !== 'Naqib') name = 'beranda';
  (V[name] || viewBeranda)(decodeURIComponent(seg.slice(2).join('/')));
  flushPending();
}

/* ============================================================
 * MASUK
 * ============================================================ */
function brandLogin() {
  var b = {}; try { b = JSON.parse(lsGet('mut_brand') || '{}') || {}; } catch (e) { }
  var big = $('#lgLogo'), bg = $('#lgBg'), h1 = $('#lgNama');
  if (big) { big.className = 'big' + (b.logo_url ? ' img' : ''); big.innerHTML = b.logo_url ? '<img src="' + esc(b.logo_url) + '" alt="" onerror="this.parentNode.className=\'big\';this.remove()">' : logoImg(true); }
  if (bg) bg.style.backgroundImage = b.bg_login ? 'url(' + b.bg_login + ')' : 'none';
  if (h1 && b.nama_aplikasi) h1.textContent = b.nama_aplikasi;
}
function muatBrand() {
  call('publicInfo', {}, { retry: false }).then(function (d) {
    if (!d) return; var s = JSON.stringify({ logo_url: d.logo_url || '', bg_login: d.bg_login || '', nama_aplikasi: d.nama_aplikasi || '' });
    if (s !== lsGet('mut_brand')) { lsSet('mut_brand', s); if ($('#lgLogo')) brandLogin(); }
  }).catch(function () { });
}
function viewLogin(msg) {
  $('#app').innerHTML = '<div class="login"><div class="lgbg" id="lgBg"></div><form class="box card stack" id="lf" onsubmit="return doLogin(event)" style="padding:24px">' +
    '<div style="text-align:center"><div class="big" id="lgLogo">' + logoImg(true) + '</div><h1 class="h1" id="lgNama">AmalKu PKS</h1><p class="mut sm" style="margin-top:4px">Mutaba\'ah Amalan Yaumi • PKS Tanah Datar<br>Masuk dengan ID Kader dan PIN</p></div>' +
    '<div><label class="lbl" for="lid">ID Kader</label><input class="inp" id="lid" autocomplete="username" autocapitalize="characters" placeholder="Contoh: KDR-0012" value="' + esc(lsGet('mut_id') || '') + '" required></div>' +
    '<div><label class="lbl" for="lpin">PIN</label><input class="inp" id="lpin" type="password" inputmode="numeric" autocomplete="current-password" placeholder="••••••" required></div>' +
    '<div class="err" id="lerr" role="alert">' + esc(msg || '') + '</div>' +
    '<button class="btn pri blk" id="lbtn" type="submit">Masuk</button>' +
    '<p class="sm mut" style="text-align:center">Belum punya ID atau lupa PIN? Hubungi admin atau naqib/naqibah Anda.</p></form></div>';
  brandLogin(); muatBrand();
  setTimeout(function () { var el = $(lsGet('mut_id') ? '#lpin' : '#lid'); if (el) el.focus(); }, 50);
}
function doLogin(ev) {
  ev.preventDefault();
  var id = $('#lid').value.trim(), pin = $('#lpin').value.trim(), b = $('#lbtn');
  btnBusy(b, true, 'Memeriksa…'); $('#lerr').textContent = '';
  call('login', { id: id, pin: pin }, { retry: false }).then(function (d) {
    S.token = d.token; S.user = d.user; setAmalanJK(S.user && S.user.jenis_kelamin); lsSet('mut_id', d.user.id); saveSess();
    S.home = null; S.path = '/beranda'; try { history.replaceState(null, '', '#/beranda'); } catch (e) { }
    return bootstrap().then(function () { draw(); if (d.wajib_ganti_pin) sheetGantiPin(true); });
  }).catch(function (e) { btnBusy(b, false); $('#lerr').textContent = e.message; });
  return false;
}
function bootstrap() {
  return call('bootstrap').then(function (d) { S.homeT = Date.now(); S.home = d; S.cfg = d.cfg; S.user = d.user; setAmalanJK(S.user && S.user.jenis_kelamin); cSet('home', d); saveSess(); chrome(); return d; });
}
function sheetGantiPin(wajib) {
  modal('<h2 class="h2">' + (wajib ? 'Buat PIN Baru' : 'Ganti PIN') + '</h2><p class="sm mut" style="margin-top:4px">' + (wajib ? 'Demi keamanan, ganti PIN awal Anda sebelum melanjutkan.' : 'Gunakan 4–8 angka yang mudah Anda ingat.') + '</p>' +
    '<label class="lbl" for="p0">PIN lama</label><input class="inp" id="p0" type="password" inputmode="numeric" autocomplete="current-password">' +
    '<label class="lbl" for="p1">PIN baru (4–8 angka)</label><input class="inp" id="p1" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password">' +
    '<label class="lbl" for="p2">Ulangi PIN baru</label><input class="inp" id="p2" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password">' +
    '<div class="err" id="perr"></div><div class="row" style="margin-top:12px">' + (wajib ? '' : '<button class="btn grow" onclick="closeModal()">Batal</button>') + '<button class="btn pri grow" id="pbtn" onclick="doGantiPin(' + (wajib ? 'true' : 'false') + ')">Simpan PIN</button></div>', !!wajib);
}
function doGantiPin(wajib) {
  var a = $('#p0').value, b = $('#p1').value, c = $('#p2').value, e = $('#perr');
  if (!/^\d{4,8}$/.test(b)) { e.textContent = 'PIN baru harus 4–8 angka.'; return; }
  if (b !== c) { e.textContent = 'Pengulangan PIN tidak sama.'; return; }
  var btn = $('#pbtn'); btnBusy(btn, true, 'Menyimpan…');
  call('gantiPin', { pin_lama: a, pin_baru: b }, { retry: false }).then(function (r) { if (r.token) { S.token = r.token; saveSess(); } closeModal(); toast('PIN berhasil diganti', 'ok'); }).catch(function (er) { btnBusy(btn, false); e.textContent = er.message; });
}

/* ============================================================
 * AMALAN: definisi, skor, status
 * ============================================================ */
/* Penyesuaian label menurut jenis kelamin: laki-laki berjamaah di masjid; perempuan cukup tepat waktu (tidak diwajibkan berjamaah di masjid) */
var RJK = '';
function lblSalat(jk) { return jk === 'Perempuan' ? 'Shalat Fardhu Tepat Waktu' : 'Shalat Fardhu Berjamaah di Masjid'; }
function lblSubuh(jk) { return jk === 'Perempuan' ? 'Shalat Subuh Tepat Waktu' : 'Subuh di Masjid'; }
function setAmalanJK(jk) {
  var p = jk === 'Perempuan';
  AMALAN.forEach(function (a) {
    if (a.k === 'shalat_berjamaah') { a.t = lblSalat(jk); a.s = p ? 'Dikerjakan di awal waktu' : ''; }
    if (a.k === 'subuh_masjid') { a.t = lblSubuh(jk); a.s = p ? 'Dikerjakan di awal waktu, sebelum terbit matahari' : ''; }
  });
}
var AMALAN = [
  { k: 'shalat_berjamaah', t: 'Shalat Fardhu Berjamaah di Masjid', s: '', ty: 'salat', ic: 'mosque', c: '' },
  { k: 'subuh_masjid', t: 'Subuh di Masjid', s: '', ty: 'check', ic: 'sunrise', c: 'or' },
  { k: 'tilawah', t: "Tilawah Al-Qur'an", s: 'Target minimal {t} lembar / hari', ty: 'num', unit: 'lembar', max: 60, ic: 'book', c: '' },
  { k: 'matsurat', t: "Al-Ma'tsurat", s: 'Dzikir pagi & petang', ty: 'matsurat', ic: 'beads', c: 'am' },
  { k: 'ziyadah', t: "Ziyadah Al-Qur'an", s: 'Target minimal {z} ayat hafalan baru / hari', ty: 'zy', unit: 'ayat', ic: 'book', c: 'em' },
  { k: 'puasa_sunnah', t: 'Puasa Sunnah', s: 'Senin–Kamis, Ayyamul Bidh, dll.', ty: 'yn', ic: 'fork', c: 'am' },
  { k: 'qiyamul_lail', t: 'Tahajjud', s: 'Minimal 2 rakaat di sepertiga malam', ty: 'check', ic: 'moon', c: 'bl' },
  { k: 'shalat_dhuha', t: 'Shalat Dhuha', s: 'Minimal 2 rakaat pagi hari', ty: 'check', ic: 'sun', c: 'am' },
  { k: 'olahraga', t: 'Olahraga', s: 'Target minimal {o} menit / hari', ty: 'step', unit: 'menit', step: 5, quick: [0, 15, 30, 45], ql: ['0 mnt', '15 mnt', '30 mnt', '45 mnt'], ic: 'run', c: 'or' },
  { k: 'materi_kkap', t: 'Materi KKAP', s: 'Bacaan tarbiyah & wawasan', ty: 'text', ic: 'book', c: '' },
  { k: 'hadir_liqo', t: 'Kehadiran Liqo Usrah', s: '', ty: 'liqo', ic: 'users', c: 'bl' }
];
var SALAT = ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'];
function liqoDay(tgl) { // hari Liqo Usrah: jadwal rutin, kecuali tanggal yang dipindah/ditiadakan, ditambah tanggal pengganti (perubahan sekali saja)
  if (!S.user) return false;
  var lu = (S.home && S.home.liqo_ubah) || {};
  if ((lu.baru || []).indexOf(tgl) >= 0) return true;
  if ((lu.asal || []).indexOf(tgl) >= 0) return false;
  return !!S.user.hari_liqo && hariD(tgl) === S.user.hari_liqo;
}
function ketPerubahan(p) { // satu kalimat untuk perubahan jadwal sekali-saja
  var s = p.baru ? 'Liqo ' + hariD(p.asal) + ', ' + tglPanjang(p.asal) + ' dipindah ke ' + hariD(p.baru) + ', ' + tglPanjang(p.baru) + (p.jam ? ' pukul ' + p.jam + ' WIB' : '') : 'Liqo ' + hariD(p.asal) + ', ' + tglPanjang(p.asal) + ' ditiadakan';
  return s + (p.catatan ? ' (' + p.catatan + ')' : '') + '.';
}
function perubahanBox(l) {
  var per = (l && l.perubahan) || []; if (!per.length) return '';
  return '<div style="margin-top:10px;padding:10px 12px;border-radius:12px;background:var(--am-s);border:1px solid var(--line)"><div class="sm b">' + ic('alert', '') + ' Perubahan jadwal (sekali saja)</div>' + per.map(function (p) { return '<div class="sm" style="margin-top:4px">' + esc(ketPerubahan(p)) + '</div>'; }).join('') + '<div class="sm mut" style="margin-top:4px">Pekan-pekan berikutnya kembali ke jadwal rutin.</div></div>';
}
/* 114 surat, penomoran Mushaf Standar Indonesia (Kemenag RI): [nama, jumlah ayat] */
var SURAT = [["Al-Fatihah",7],["Al-Baqarah",286],["Ali 'Imran",200],["An-Nisa'",176],["Al-Ma'idah",120],["Al-An'am",165],["Al-A'raf",206],["Al-Anfal",75],["At-Taubah",129],["Yunus",109],["Hud",123],["Yusuf",111],["Ar-Ra'd",43],["Ibrahim",52],["Al-Hijr",99],["An-Nahl",128],["Al-Isra'",111],["Al-Kahf",110],["Maryam",98],["Ta Ha",135],["Al-Anbiya'",112],["Al-Hajj",78],["Al-Mu'minun",118],["An-Nur",64],["Al-Furqan",77],["Asy-Syu'ara'",227],["An-Naml",93],["Al-Qasas",88],["Al-'Ankabut",69],["Ar-Rum",60],["Luqman",34],["As-Sajdah",30],["Al-Ahzab",73],["Saba'",54],["Fatir",45],["Yasin",83],["As-Saffat",182],["Sad",88],["Az-Zumar",75],["Gafir",85],["Fussilat",54],["Asy-Syura",53],["Az-Zukhruf",89],["Ad-Dukhan",59],["Al-Jasiyah",37],["Al-Ahqaf",35],["Muhammad",38],["Al-Fath",29],["Al-Hujurat",18],["Qaf",45],["Az-Zariyat",60],["At-Tur",49],["An-Najm",62],["Al-Qamar",55],["Ar-Rahman",78],["Al-Waqi'ah",96],["Al-Hadid",29],["Al-Mujadalah",22],["Al-Hasyr",24],["Al-Mumtahanah",13],["As-Saff",14],["Al-Jumu'ah",11],["Al-Munafiqun",11],["At-Tagabun",18],["At-Talaq",12],["At-Tahrim",12],["Al-Mulk",30],["Al-Qalam",52],["Al-Haqqah",52],["Al-Ma'arij",44],["Nuh",28],["Al-Jinn",28],["Al-Muzzammil",20],["Al-Muddassir",56],["Al-Qiyamah",40],["Al-Insan",31],["Al-Mursalat",50],["An-Naba'",40],["An-Nazi'at",46],["'Abasa",42],["At-Takwir",29],["Al-Infitar",19],["Al-Mutaffifin",36],["Al-Insyiqaq",25],["Al-Buruj",22],["At-Tariq",17],["Al-A'la",19],["Al-Gasyiyah",26],["Al-Fajr",30],["Al-Balad",20],["Asy-Syams",15],["Al-Lail",21],["Ad-Duha",11],["Al-Insyirah",8],["At-Tin",8],["Al-'Alaq",19],["Al-Qadr",5],["Al-Bayyinah",8],["Az-Zalzalah",8],["Al-'Adiyat",11],["Al-Qari'ah",11],["At-Takasur",8],["Al-'Asr",3],["Al-Humazah",9],["Al-Fil",5],["Quraisy",4],["Al-Ma'un",7],["Al-Kausar",3],["Al-Kafirun",6],["An-Nasr",3],["Al-Lahab",5],["Al-Ikhlas",4],["Al-Falaq",5],["An-Nas",6]];
function zHitung(d) { /* {n: jumlah ayat, err: pesan} dari surat + ayat awal/akhir; data lama (hanya jumlah) tetap terhitung */
  var zs = nz(d.zsurat), a = Math.round(nz(d.zdari)), b = Math.round(nz(d.zsampai)) || a;
  if (!(zs >= 1 && zs <= 114)) return { n: Math.round(nz(d.ziyadah)), err: '' };
  if (a < 1) return { n: 0, err: '' };
  var mx = SURAT[zs - 1][1];
  if (a > mx || b > mx) return { n: 0, err: SURAT[zs - 1][0] + ' hanya ' + mx + ' ayat' };
  if (b < a) return { n: 0, err: 'Ayat akhir harus sama atau lebih besar dari ayat awal' };
  return { n: b - a + 1, err: '' };
}
function ziTeks(o) { /* contoh: "Al-Baqarah 5–9 (5 ayat)" */
  var zs = nz(o.zsurat || o.zs), a = nz(o.zdari || o.zd), b = nz(o.zsampai || o.zk) || a, n = nz(o.ziyadah);
  if (!(zs >= 1 && zs <= 114) || a < 1) return n > 0 ? n + ' ayat' : '';
  return SURAT[zs - 1][0] + ' ' + (b > a ? a + '–' + b : a) + ' (' + (b - a + 1) + ' ayat)';
}
function kosongLog() { return { shalat_berjamaah: 0, shalat_mask: 0, subuh_masjid: 0, tilawah: 0, puasa_sunnah: 0, ziyadah: 0, zsurat: 0, zdari: 0, zsampai: 0, qiyamul_lail: 0, shalat_dhuha: 0, olahraga: 0, materi_kkap: '', matsurat_pagi: 0, matsurat_petang: 0, hadir_liqo: 0, udzur: '', udzur_ex: [], udzur_cat: '' }; }
function dariLog(l) { var d = kosongLog(); if (!l) return d; Object.keys(d).forEach(function (k) { if (l[k] !== undefined && l[k] !== null) d[k] = l[k]; }); if (!d.shalat_mask && d.shalat_berjamaah) d.shalat_mask = (1 << d.shalat_berjamaah) - 1; return d; }
function popc(m) { var n = 0; for (var i = 0; i < 5; i++) if (m & (1 << i)) n++; return n; }
var UDZ_J = [['haid', 'Haid / Nifas'], ['sakit', 'Sakit'], ['safar', 'Safar'], ['lain', 'Lainnya']];
var UDZ_A = [['shalat_berjamaah', 'Shalat fardhu'], ['subuh_masjid', 'Subuh'], ['tilawah', 'Tilawah'], ['qiyamul_lail', 'Tahajjud'], ['shalat_dhuha', 'Dhuha'], ['olahraga', 'Olahraga'], ['matsurat', "Al-Ma'tsurat"], ['puasa_sunnah', 'Puasa sunnah'], ['ziyadah', "Ziyadah Al-Qur'an"], ['hadir_liqo', 'Liqo Usrah']];
function udzJ(d) { var u = d && d.udzur; if (u === 1 || u === '1' || u === true) return 'haid'; return u ? String(u) : ''; } // jenis udzur ('' = tidak ada); angka 1 = data lama (haid)
function udzEx(d) { if (!udzJ(d)) return []; return Array.isArray(d.udzur_ex) ? d.udzur_ex : ((S.cfg && S.cfg.udzur_amalan) || []); }
function udzDef(j) { return j === 'haid' ? ((S.cfg && S.cfg.udzur_amalan) || []).slice() : (j === 'lain' ? [] : ['shalat_berjamaah', 'subuh_masjid', 'olahraga', 'hadir_liqo']); }
function udzurOn(d) { var j = udzJ(d); return !!j && (j !== 'haid' || (!!S.user && S.user.jenis_kelamin === 'Perempuan')); }
function keringanan(d, k) { return udzurOn(d) && udzEx(d).indexOf(k) >= 0; } // amalan yang diberi keringanan udzur
function udzNama(j) { var x = UDZ_J.filter(function (a) { return a[0] === j; })[0]; return x ? x[1] : ''; }
/* ── TARGET HARIAN (pengganti skor): amalan yang menjadi target diatur admin; amalan yang diberi udzur tidak dihitung ── */
function targetKlien(d, tgl) {
  var T = (S.cfg && S.cfg.target_amalan) || [], c = S.cfg || {}, n = 0, total = 0, belum = [], belumK = [];
  function cek(k, ok, nama) { if (T.indexOf(k) < 0 || keringanan(d, k)) return; total++; if (ok) n++; else { belum.push(nama); belumK.push(k); } }
  function nm(k) { var a = AMALAN.filter(function (x) { return x.k === k; })[0]; return a ? a.t : k; }
  cek('shalat_berjamaah', popc(d.shalat_mask) >= 5, nm('shalat_berjamaah')); cek('subuh_masjid', !!d.subuh_masjid, nm('subuh_masjid')); cek('tilawah', nz(d.tilawah) >= (c.target_tilawah || 1), 'Tilawah');
  cek('qiyamul_lail', !!d.qiyamul_lail, 'Tahajjud'); cek('shalat_dhuha', !!d.shalat_dhuha, 'Shalat dhuha'); cek('olahraga', nz(d.olahraga) >= (c.target_olahraga || 30), 'Olahraga');
  cek('matsurat', !!(d.matsurat_pagi && d.matsurat_petang), "Al-Ma'tsurat"); cek('puasa_sunnah', !!d.puasa_sunnah, 'Puasa sunnah'); cek('ziyadah', nz(d.ziyadah) >= (c.target_ziyadah || 1), "Ziyadah Al-Qur'an");
  if (liqoDay(tgl)) cek('hadir_liqo', !!d.hadir_liqo, 'Kehadiran Liqo');
  return { n: n, total: total, ok: total > 0 && n === total, belum: belum, belumK: belumK, persen: total ? Math.round(n / total * 100) : 0 };
}
function targetTeks(tc) { return tc.total ? tc.n + ' / ' + tc.total : '—'; }
/* Pesan penyemangat setelah mengisi: tanpa angka perbandingan, bahasa islami yang memotivasi */
var PESAN_OK = [
  'Alhamdulillah, semua target amalan tercapai hari ini. Semoga Allah mengistiqomahkan kita di atas kebaikan.',
  'Masya Allah, target amalan hari ini tuntas. Semoga Allah menerima amalan Anda dan menjaga istiqomahnya.',
  'Barakallahu fiik, seluruh target amalan hari ini tercapai. Semoga Allah mudahkan kita terus istiqomah hingga akhir hayat.'
];
var PESAN_BELUM = [
  'Jazakallahu khairan sudah mencatat amalan hari ini. Setiap kebaikan, sekecil apa pun, tidak luput dari Allah. Esok kita sempurnakan lagi, insya Allah. Amalan yang paling dicintai Allah adalah yang konsisten walau sedikit.',
  'Barakallahu fiik atas ikhtiar hari ini. Perjalanan menuju Allah ditempuh selangkah demi selangkah. Tetap semangat, esok kita tambah sedikit demi sedikit dengan niat yang lurus.',
  'Tetap semangat, insya Allah esok lebih baik. Allah menilai kesungguhan kita, bukan hanya hasilnya. Mari terus berbenah bersama dan saling mendoakan.'
];
var PESAN_UDZUR = 'Semoga Allah memberikan kemudahan, kesehatan, dan keberkahan. Udzur bukan kekurangan: yang terpenting niat tetap terjaga, insya Allah pahala tetap mengalir.';
function pilihPesan(arr, tgl) { var x = String(tgl || '').replace(/\D/g, ''); return arr[(parseInt(x.slice(-2), 10) || 0) % arr.length]; }
function pesanTarget(tc, tgl) {
  if (!tc.total) return { ok: false, ikon: 'check', judul: 'Jazakallahu khairan', teks: PESAN_UDZUR, belum: [] };
  if (tc.ok) return { ok: true, ikon: 'star', judul: 'Alhamdulillah!', teks: pilihPesan(PESAN_OK, tgl), belum: [] };
  return { ok: false, ikon: 'sprout', judul: 'Tetap Semangat!', teks: pilihPesan(PESAN_BELUM, tgl), belum: tc.belum };
}
function pesanKartu(tc, tgl) { // kartu pesan di Beranda
  var p = pesanTarget(tc, tgl);
  return '<div class="card ' + (p.ok ? 'em' : '') + '"><b>' + (p.ok ? '🌟 ' : '🌱 ') + p.judul + '</b><p class="sm" style="margin-top:6px;color:var(--tx2)">' + esc(p.teks) + '</p></div>';
}
function tampilPesan(tc, tgl) {
  var p = pesanTarget(tc, tgl);
  modal('<div style="text-align:center;padding:6px 4px"><svg class="okc ' + (p.ok ? '' : 'am') + '" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="M15 27l8 8 15-17"/></svg><h2 class="h2" style="margin-top:10px">' + p.judul + '</h2>' + (tc.total ? '<p class="mut sm" style="margin-top:4px">' + tc.n + ' dari ' + tc.total + ' target amalan hari ini tercapai</p>' : '') + '<p style="margin-top:12px;line-height:1.6">' + esc(p.teks) + '</p>' +
    (p.belum.length ? '<div class="sm mut" style="margin-top:12px;padding:10px;border-radius:12px;background:var(--card2)">Insya Allah bisa kita kejar berikutnya: ' + p.belum.map(esc).join(', ') + '</div>' : '') +
    kutipanHtml() + '<button class="btn pri blk" style="margin-top:16px" id="psnOk" onclick="closeModal()">' + (p.ok ? 'Aamiin, Alhamdulillah' : 'Aamiin, Insya Allah') + '</button></div>');
  if (p.ok) konfeti(120);
}
function terisi(d, tgl) { // [target tercapai, total target yang berlaku]; hanya amalan yang menjadi target, udzur tidak dihitung
  var tc = targetKlien(d, tgl); return [tc.n, tc.total];
}
function ringkasItem(k, d) { // teks status ringkas untuk Beranda
  if (keringanan(d, k)) return ['Keringanan', 'bl'];
  var c = S.cfg || {};
  switch (k) {
    case 'shalat_berjamaah': var n = popc(d.shalat_mask); return [n + '/5 Waktu', n >= 5 ? 'em' : (n ? 'em' : 'mu')];
    case 'subuh_masjid': return d.subuh_masjid ? ['Tercapai', 'em'] : ['Belum', 'mu'];
    case 'tilawah': return nz(d.tilawah) > 0 ? [nz(d.tilawah) + ' Lembar', 'em'] : ['Belum terisi', 'mu'];
    case 'matsurat': var m = (d.matsurat_pagi ? 1 : 0) + (d.matsurat_petang ? 1 : 0); return m === 2 ? ['Pagi & Petang', 'em'] : (m ? [d.matsurat_pagi ? 'Pagi Selesai' : 'Petang Selesai', 'am'] : ['Belum terisi', 'mu']);
    case 'ziyadah': return nz(d.ziyadah) > 0 ? [(nz(d.zsurat) > 0 ? ziTeks(d) : nz(d.ziyadah) + ' Ayat'), 'em'] : ['Belum terisi', 'mu'];
    case 'qiyamul_lail': return d.qiyamul_lail ? ['Tercapai', 'em'] : ['Belum terisi', 'mu'];
    case 'shalat_dhuha': return d.shalat_dhuha ? ['Tercapai', 'em'] : ['Belum terisi', 'mu'];
    case 'olahraga': return nz(d.olahraga) > 0 ? [d.olahraga + ' menit', 'em'] : ['Belum terisi', 'mu'];
  }
  return ['', 'mu'];
}

/* ============================================================
 * BERANDA
 * ============================================================ */
function viewBeranda() {
  if (S.user && S.user.peran === 'Admin') { viewBerandaAdmin(); return; }
  var tk = S.nav, v = $('#view');
  if (S.home) paintBeranda(); else { var c = cGet('home'); if (c) { S.home = c.d; S.cfg = c.d.cfg; paintBeranda(); } else v.innerHTML = skel(4); }
  if (S.home && S.homeT && Date.now() - S.homeT < 10000) return; // baru dimuat (mis. setelah login): jangan minta ulang
  call('bootstrap').then(function (d) { S.homeT = Date.now(); S.home = d; S.cfg = d.cfg; S.user = d.user; setAmalanJK(S.user && S.user.jenis_kelamin); cSet('home', d); saveSess(); if (tk === S.nav) { chrome(); paintBeranda(); } }).catch(function (e) { if (!S.home) v.innerHTML = '<div class="empty card"><p class="b">Gagal memuat</p><p class="sm">' + esc(e.message) + '</p><button class="btn pri" style="margin-top:10px" onclick="draw()">Coba lagi</button></div>'; });
}
function viewBerandaAdmin() {
  $('#view').innerHTML = skel(4); swr('wilayah', 'wilayah', {}, paintBerandaAdmin, 30000);
  if (!S.cfg) bootstrap().catch(function () { });
}
/* ── Hero beranda: jam WIB, hitung mundur shalat, jadwal shalat (perkiraan Tanah Datar) ── */
var KOTA = { lat: -0.4617, lon: 100.5942, tz: 7 }, SH_NAMA = ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'], SH_IC = ['sunrise', 'sun', 'cloudsun', 'sunset', 'moonstar'];
var _shC = {};
function hitungShalat(tgl) { // menit sejak 00.00 WIB; Subuh 20°, Isya 18° (Kemenag), Ashar mazhab Syafi'i, ihtiyath +2 menit
  if (_shC[tgl]) return _shC[tgl];
  var R = Math.PI / 180, p = tgl.split('-'), y = +p[0], m = +p[1], dd = +p[2];
  var jd = Date.UTC(y, m - 1, dd) / 864e5 + 2440587.5 - KOTA.lon / 360, D = jd - 2451545.0;
  var fx = function (a) { a = a % 360; return a < 0 ? a + 360 : a; };
  var g = fx(357.529 + 0.98560028 * D), q = fx(280.459 + 0.98564736 * D), L = fx(q + 1.915 * Math.sin(g * R) + 0.020 * Math.sin(2 * g * R)), e = 23.439 - 0.00000036 * D;
  var RA = Math.atan2(Math.cos(e * R) * Math.sin(L * R), Math.cos(L * R)) / R / 15; RA = ((RA % 24) + 24) % 24;
  var eqt = q / 15 - RA; while (eqt > 12) eqt -= 24; while (eqt < -12) eqt += 24;
  var decl = Math.asin(Math.sin(e * R) * Math.sin(L * R)) / R, noon = 12 + KOTA.tz - KOTA.lon / 15 - eqt;
  var T = function (a) { var c = (-Math.sin(a * R) - Math.sin(decl * R) * Math.sin(KOTA.lat * R)) / (Math.cos(decl * R) * Math.cos(KOTA.lat * R)); c = Math.max(-1, Math.min(1, c)); return Math.acos(c) / R / 15; };
  var asr = -Math.atan(1 / (1 + Math.tan(Math.abs(KOTA.lat - decl) * R))) / R;
  var h = [noon - T(20), noon, noon + T(asr), noon + T(0.833), noon + T(-18)];
  h[4] = noon + T(18);
  h = h.map(function (x) { return Math.ceil(x * 60) + 2; });
  return (_shC[tgl] = h);
}
function jam2(mnt) { var h = Math.floor(mnt / 60) % 24, m = mnt % 60; return (h < 10 ? '0' : '') + h + '.' + (m < 10 ? '0' : '') + m; }
function nowWIB() { var d = new Date(Date.now() + 7 * 3600000); return { s: fD(d), mnt: d.getUTCHours() * 60 + d.getUTCMinutes(), det: d.getUTCSeconds(), h: d.getUTCHours(), m: d.getUTCMinutes() }; }
function shNext(n) { var t = hitungShalat(n.s), i; for (i = 0; i < 5; i++) if (t[i] > n.mnt) return { i: i, sisa: t[i] - n.mnt - (n.det ? 0 : 0), esok: false }; var b = hitungShalat(addD(n.s, 1)); return { i: 0, sisa: b[0] + 1440 - n.mnt, esok: true }; }
/* ── Langit hidup: latar kotak atas mengikuti waktu (subuh, pagi, siang, sore, maghrib, malam) ── */
var SKY_T = null;
function _rgb(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
var SKY_K = [  /* [offset menit, atas, bawah, bintang, awan, warna awan, siluet(rgba)], offset: sr=terbit, zh=dzuhur, ma=maghrib */
  ['sr', -100, '#0a0f24', '#17244a', 1, .25, '#9aa3c8', [6, 10, 24, .95]],
  ['sr', -55, '#1b2a5c', '#6a5a8c', .9, .3, '#c9b5d6', [14, 18, 48, .95]],
  ['sr', -15, '#4a5fa8', '#f4a372', .35, .5, '#ffd1b8', [40, 40, 80, .9]],
  ['sr', 30, '#3f86d6', '#ffd9a0', 0, .7, '#ffffff', [40, 70, 110, .6]],
  ['sr', 120, '#2b7fdb', '#8fd0f5', 0, .8, '#ffffff', [30, 80, 125, .5]],
  ['zh', 0, '#1d6fd8', '#6ec1f2', 0, .85, '#ffffff', [25, 75, 120, .5]],
  ['ma', -150, '#2f7fd9', '#9bd4f0', 0, .8, '#ffffff', [30, 75, 115, .55]],
  ['ma', -50, '#4a86c9', '#ffcf85', 0, .7, '#ffe2bd', [70, 60, 80, .7]],
  ['ma', 0, '#5a5fa8', '#ff8a4c', .05, .6, '#ffb98f', [40, 30, 60, .9]],
  ['ma', 25, '#2a2f6e', '#9a5a8a', .6, .35, '#b89bc0', [18, 18, 44, .95]],
  ['ma', 65, '#0f1535', '#24305e', 1, .2, '#8a93b8', [6, 10, 24, .95]]
];
function skyHitung(t) {  /* t: menit WIB sejak 00.00 -> peta variabel CSS */
  var tt = hitungShalat(t === null ? nowWIB().s : nowWIB().s), zh = tt[1], ma = tt[3], sr = 2 * zh - ma, base = { sr: sr, zh: zh, ma: ma };
  var ks = SKY_K.map(function (k) { return { t: base[k[0]] + k[1], a: _rgb(k[2]), b: _rgb(k[3]), st: k[4], cl: k[5], cc: _rgb(k[6]), sil: k[7] }; });
  var i, m = t; if (m < ks[0].t) m += 1440;
  var last = ks[ks.length - 1]; if (m > last.t + 0 && m < ks[0].t + 1440) { /* malam penuh sampai subuh berikutnya */ }
  var A, B, f;
  if (m >= last.t) { A = last; B = { t: ks[0].t + 1440, a: ks[0].a, b: ks[0].b, st: ks[0].st, cl: ks[0].cl, cc: ks[0].cc, sil: ks[0].sil }; }
  else { for (i = 0; i < ks.length - 1; i++) if (m >= ks[i].t && m < ks[i + 1].t) break; A = ks[i]; B = ks[i + 1]; }
  f = Math.max(0, Math.min(1, (m - A.t) / (B.t - A.t || 1)));
  var L = function (x, y) { return x + (y - x) * f; }, LA = function (x, y) { return x.map(function (v, j) { return L(v, y[j]); }); }, C = function (a) { return 'rgb(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ')'; };
  var sil = LA(A.sil, B.sil), out = { '--sk1': C(LA(A.a, B.a)), '--sk2': C(LA(A.b, B.b)), '--st': L(A.st, B.st).toFixed(2), '--cl': L(A.cl, B.cl).toFixed(2), '--cc': C(LA(A.cc, B.cc)), '--sil': 'rgba(' + Math.round(sil[0]) + ',' + Math.round(sil[1]) + ',' + Math.round(sil[2]) + ',' + sil[3].toFixed(2) + ')' };
  var siang = t >= sr - 8 && t <= ma + 8, p = (t - sr) / (ma - sr), e = Math.sin(Math.PI * Math.max(0, Math.min(1, p))), w = Math.max(0, Math.min(1, 1 - e * 2.6));
  out['--sv'] = siang ? Math.max(0, Math.min(1, Math.min(p + .03, 1.03 - p) * 14)).toFixed(2) : '0';
  out['--sx'] = (10 + 80 * Math.max(0, Math.min(1, p))).toFixed(1); out['--sy'] = (84 - 66 * e).toFixed(1);
  out['--su1'] = 'rgb(255,' + Math.round(248 - 98 * w) + ',' + Math.round(214 - 134 * w) + ')'; out['--su2'] = 'rgba(255,' + Math.round(200 - 60 * w) + ',' + Math.round(80 - 20 * w) + ',.55)';
  var mm = t < sr ? t + 1440 : t, q = (mm - ma) / (sr + 1440 - ma); q = Math.max(0, Math.min(1, q));
  out['--mv'] = siang ? '0' : '1'; out['--mx'] = (12 + 76 * q).toFixed(1); out['--my'] = (66 - 46 * Math.sin(Math.PI * q)).toFixed(1);
  return out;
}
function skyPasang(force) {
  var el = $('#hcard'); if (!el) return; var n = nowWIB(), t = SKY_T === null ? n.mnt : SKY_T;
  if (!force && el._t === t) return; el._t = t;
  var v = skyHitung(t), k; for (k in v) el.style.setProperty(k, v[k]);
}
function toggleHero(e) { if (e && e.target.closest && e.target.closest('.tgc,.tgl')) return; var c = $('#hcard'); if (c) c.classList.toggle('open'); }
var KUTIPAN_HARI = [["Sesungguhnya bersama kesulitan ada kemudahan.", "QS. Al-Insyirah: 6"], ["Amalan yang paling dicintai Allah adalah yang terus-menerus walaupun sedikit.", "HR. Bukhari & Muslim"], ["Maka ingatlah kepada-Ku, niscaya Aku ingat kepadamu.", "QS. Al-Baqarah: 152"], ["Sebaik-baik kalian adalah yang mempelajari Al-Qur'an dan mengajarkannya.", "HR. Bukhari"], ["Allah tidak membebani seseorang melainkan sesuai kesanggupannya.", "QS. Al-Baqarah: 286"], ["Barangsiapa bertakwa kepada Allah, Dia akan membuatkan baginya jalan keluar.", "QS. At-Talaq: 2"], ["Sesungguhnya Allah bersama orang-orang yang sabar.", "QS. Al-Baqarah: 153"], ["Shalat berjamaah lebih utama 27 derajat daripada shalat sendirian.", "HR. Bukhari & Muslim"], ["Barangsiapa menunjukkan kepada kebaikan, ia mendapat pahala seperti pelakunya.", "HR. Muslim"], ["Bersegeralah menuju ampunan dari Tuhanmu dan surga yang luasnya seluas langit dan bumi.", "QS. Ali Imran: 133"], ["Sesungguhnya setiap amal tergantung pada niatnya.", "HR. Bukhari & Muslim"], ["Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia lainnya.", "HR. Ahmad & Thabrani"], ["Bertolong-menolonglah kamu dalam kebajikan dan takwa.", "QS. Al-Maidah: 2"], ["Sesungguhnya Allah tidak mengubah keadaan suatu kaum sampai mereka mengubah keadaan diri mereka sendiri.", "QS. Ar-Ra'd: 11"], ["Senyummu di hadapan saudaramu adalah sedekah.", "HR. Tirmidzi"], ["Bacalah Al-Qur'an, karena ia akan datang pada hari kiamat sebagai pemberi syafaat bagi pembacanya.", "HR. Muslim"], ["Mukmin yang kuat lebih baik dan lebih dicintai Allah daripada mukmin yang lemah.", "HR. Muslim"], ["Mohonlah pertolongan dengan sabar dan shalat.", "QS. Al-Baqarah: 45"], ["Barangsiapa menempuh jalan untuk mencari ilmu, Allah mudahkan baginya jalan menuju surga.", "HR. Muslim"], ["Sesungguhnya shalat itu mencegah dari perbuatan keji dan mungkar.", "QS. Al-Ankabut: 45"], ["Dua nikmat yang sering dilalaikan manusia: kesehatan dan waktu luang.", "HR. Bukhari"], ["Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.", "QS. Ar-Ra'd: 28"], ["Agama itu adalah nasihat.", "HR. Muslim"], ["Tidak sempurna iman seseorang hingga ia mencintai untuk saudaranya apa yang ia cintai untuk dirinya sendiri.", "HR. Bukhari & Muslim"], ["Iringilah keburukan dengan kebaikan, niscaya kebaikan itu menghapusnya.", "HR. Tirmidzi"], ["Katakanlah kepada manusia perkataan yang baik.", "QS. Al-Baqarah: 83"], ["Sesungguhnya Allah menyukai orang-orang yang bertobat dan menyukai orang-orang yang menyucikan diri.", "QS. Al-Baqarah: 222"], ["Tidak ada yang lebih berat dalam timbangan seorang mukmin pada hari kiamat daripada akhlak yang baik.", "HR. Tirmidzi"], ["Aku dekat. Aku mengabulkan permohonan orang yang berdoa apabila ia berdoa kepada-Ku.", "QS. Al-Baqarah: 186"], ["Janganlah kamu berputus asa dari rahmat Allah.", "QS. Az-Zumar: 53"]];
function qurIkon() { return '<svg viewBox="0 0 64 78" aria-hidden="true"><defs><linearGradient id="qbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E11D48"/><stop offset="1" stop-color="#9F1239"/></linearGradient><linearGradient id="qgd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FDE68A"/><stop offset="1" stop-color="#F59E0B"/></linearGradient></defs><rect x="2" y="2" width="58" height="72" rx="7" fill="#7F1030"/><rect x="0" y="0" width="56" height="70" rx="7" fill="url(#qbg)"/><rect x="0" y="0" width="9" height="70" rx="5" fill="#9F1239" opacity=".75"/><rect x="8" y="64" width="44" height="6" rx="3" fill="#FFF7E6"/><g transform="translate(31 33)"><circle r="19" fill="url(#qgd)"/><circle r="15" fill="#E11D48"/><circle r="12.5" fill="none" stroke="#FDE68A" stroke-width="1.2"/><path d="M0-19l3.2 5.4 6-2.4-.9 6.4 6.1 1.6-4.3 4.5 4.3 4.5-6.1 1.6.9 6.4-6-2.4L0 19l-3.2-5.4-6 2.4.9-6.4-6.1-1.6 4.3-4.5-4.3-4.5 6.1-1.6-.9-6.4 6 2.4z" fill="none" stroke="#FDE68A" stroke-width=".9" opacity=".9"/><text y="4" font-size="11" text-anchor="middle" fill="#FFF7E6" font-family="Amiri,\'Noto Naskh Arabic\',\'Traditional Arabic\',serif">\u0627\u0644\u0642\u0631\u0622\u0646</text></g><path d="M44 66v11l5-3.5 5 3.5V66z" fill="#FB7185"/></svg>'; }
function heroTilawah() {
  var s = S.sm; if (!s || !s.tl7 || !S.user || S.user.peran === 'Admin') return '';
  var v = s.tl7.v, mx = Math.max(s.tl7.target || 1, 1), i, dow = (pD(s.tanggal).getUTCDay()), hr = ['A', 'S', 'S', 'R', 'K', 'J', 'S'], bars = '';
  for (i = 0; i < 7; i++) if (v[i] !== null && v[i] > mx) mx = v[i];
  for (i = 0; i < 7; i++) {
    var x = v[i], h = x === null ? 14 : (x > 0 ? Math.max(12, Math.round(x / mx * 46)) : 14), n = x === null ? 'fu' : (x > 0 ? 'ok' : 'nol');
    bars += '<div class="qb' + (i === dow ? ' td' : '') + '"><span class="qv">' + (x ? String(x).replace('.', ',') : '') + '</span><i class="' + n + '" style="height:' + h + 'px;animation-delay:' + (i * 70) + 'ms"></i><em>' + hr[i] + '</em></div>';
  }
  return '<div class="tlq"><div class="qbk">' + qurIkon() + '<small>AL QURAN</small></div><div class="qtx"><span>Pekan ini kamu telah tilawah</span><b>' + String(s.tl7.total).replace('.', ',') + '</b><small>Lembar</small></div><div class="qdv"></div><div class="qch">' + bars + '</div></div>';
}
function heroKutipan() {
  var t = (S.home && S.home.tanggal) || nowWIB().s, a = t.split('-'), doy = Math.floor((Date.UTC(+a[0], +a[1] - 1, +a[2]) - Date.UTC(+a[0], 0, 0)) / 864e5), q = KUTIPAN_HARI[doy % KUTIPAN_HARI.length];
  return '<div class="hqt"><i>&ldquo;' + esc(q[0]) + '&rdquo;</i><small>' + esc(q[1]) + '</small></div>';
}
/* Amalan berbatas waktu: true bila jamnya sudah terlewat hari ini (Dhuha s.d. menjelang Dzuhur, Tahajjud s.d. Subuh, Subuh di masjid s.d. terbit) */
function targetLewat(k, mnt, sh) {
  if (k === 'shalat_dhuha') return mnt >= sh[1] - 10;
  if (k === 'qiyamul_lail') return mnt >= sh[0];
  if (k === 'subuh_masjid') return mnt >= 2 * sh[1] - sh[3];
  return false;
}
function heroTarget() {
  if (!S.user || S.user.peran === 'Admin' || !S.home || !S.cfg) return '';
  var t = S.home.tanggal, d = dariLog(S.home.hari_ini), tc = targetKlien(d, t);
  if (!tc.total) return '';
  var pc = Math.round(tc.n / tc.total * 100);
  var nw = nowWIB(), sh = (t === nw.s) ? hitungShalat(t) : null, items = tc.belum.map(function (x, i) { return { t: x, lewat: !!(sh && targetLewat(tc.belumK[i], nw.mnt, sh)) }; });
  items.sort(function (a, b) { return (a.lewat ? 1 : 0) - (b.lewat ? 1 : 0); });
  var akt = items.filter(function (x) { return !x.lewat; }), lwt = items.filter(function (x) { return x.lewat; }), chip = function (x) { return '<button class="tgc' + (x.lewat ? ' lw' : '') + '" onclick="go(\'/isi\')"' + (x.lewat ? ' title="Waktunya sudah lewat"' : '') + '>' + esc(x.t) + '</button>'; };
  var chips = tc.ok ? '<span class="tgd">' + ic('check', '') + ' Alhamdulillah, target hari ini tuntas</span>' : akt.slice(0, 4).map(chip).join('') + (akt.length > 4 ? '<button class="tgc" onclick="go(\'/isi\')">+' + (akt.length - 4) + '</button>' : '') + lwt.map(chip).join('');
  return '<div class="tgl"><div class="row sp sm"><b>Target hari ini</b><b>' + tc.n + '/' + tc.total + '</b></div><div class="tgb"><i style="width:' + pc + '%"></i></div><div class="tgr">' + chips + '</div></div>';
}
function heroHtml() {
  var n = nowWIB(), t = (S.home && S.home.tanggal) || n.s, hj = hijri(t);
  return '<div class="hero-wrap"><div class="hcard sky" id="hcard"><div class="skl" aria-hidden="true"><div class="stars a"></div><div class="stars b"></div><div class="moon"></div><div class="sun"></div>' +
    '<i class="cld c1"></i><i class="cld c2"></i><i class="cld c3"></i>' +
    '<svg class="msj" viewBox="0 -8 400 72" preserveAspectRatio="xMidYMax slice"><g><rect x="0" y="54" width="400" height="10"/><rect x="60" y="44" width="60" height="20"/><path d="M70 44a20 20 0 0 1 40 0z"/><rect x="140" y="46" width="120" height="18"/><path d="M150 46a50 42 0 0 1 100 0z"/><rect x="199" y="-6" width="2" height="8"/><circle cx="200" cy="-7" r="2.5"/><rect x="280" y="44" width="60" height="20"/><path d="M290 44a20 20 0 0 1 40 0z"/><rect x="30" y="12" width="8" height="52"/><path d="M28 12L34 -6L40 12z"/><rect x="362" y="12" width="8" height="52"/><path d="M360 12L366 -6L372 12z"/></g></svg></div>' +
    '<div class="hsk"><div class="hdt"><span>' + hariD(t) + ', ' + tglPanjang(t) + '</span><span>' + esc(hj || '') + '</span></div>' +
    '<div class="hmain" onclick="toggleHero(event)" role="button" tabindex="0" aria-label="Waktu shalat berikutnya, ketuk untuk semua waktu shalat"><div class="hbig"><small id="hnm">Menuju</small><b id="htm">--:--</b><span class="hcd" id="hcd">--:--:--</span></div><div class="hdiv"></div><div class="hnx" id="hnx"></div></div>' +
    '<div class="hall"><div class="prayers" id="prow"></div></div>' +
    '<div class="hloc" onclick="toggleHero(event)"><span>' + ic('pin', '') + ' Tanah Datar</span><span id="hnow"></span><span class="hmore">Semua waktu shalat ' + ic('chev', '') + '</span></div>' +
    '<div id="htl">' + heroTilawah() + '</div><div id="htg">' + heroTarget() + '</div><div id="hqt">' + heroKutipan() + '</div></div></div></div>';
}
var _shI = -9, _tgI = '', _tlI = '';
function cd2(s) { var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), d = s % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (d < 10 ? '0' : '') + d; }
function tickHero(force) {
  var c = $('#hcard'); if (!c) return;
  var n = nowWIB(), nx = shNext(n), tt = hitungShalat(n.s), tgt = nx.esok ? hitungShalat(addD(n.s, 1))[0] + 1440 : tt[nx.i];
  var sisaDet = Math.max(0, tgt * 60 - (n.mnt * 60 + n.det)), jm = Math.floor(sisaDet / 3600), mn = Math.floor(sisaDet % 3600 / 60);
  $('#hnm').textContent = 'Menuju ' + SH_NAMA[nx.i]; $('#htm').textContent = jam2(tgt % 1440).replace('.', ':'); $('#hcd').textContent = '-' + cd2(sisaDet);
  $('#hnow').textContent = (n.h < 10 ? '0' : '') + n.h + '.' + (n.m < 10 ? '0' : '') + n.m + ' WIB';
  var mt = $('#miniS'); if (mt) mt.textContent = (jm ? jm + 'j ' : '') + mn + 'm ke ' + SH_NAMA[nx.i];
  var mask = 0; try { if (S.user && S.user.peran !== 'Admin' && S.home) mask = dariLog(S.home.hari_ini).shalat_mask || 0; } catch (e) { }
  var key = nx.i + '|' + mask + '|' + n.s;
  if (force || key !== _shI) {
    _shI = key;
    var i2 = (nx.i + 1) % 5, i3 = (nx.i + 2) % 5, tm = function (i) { return jam2(i < nx.i ? hitungShalat(addD(n.s, 1))[i] : tt[i]).replace('.', ':'); };
    $('#hnx').innerHTML = '<div><small>' + SH_NAMA[i2] + '</small><b>' + tm(i2) + '</b></div><div><small>' + SH_NAMA[i3] + '</small><b>' + tm(i3) + '</b></div>';
    $('#prow').innerHTML = SH_NAMA.map(function (nm, i) {
      return '<div class="pry' + (i === nx.i ? ' nx' : '') + '"><span class="pi">' + ic(SH_IC[i]) + ((mask & (1 << i)) ? '<span class="ck" title="Sudah dicatat berjamaah">' + ic('check') + '</span>' : '') + '</span><span>' + nm + '</span><small>' + jam2(tt[i]).replace('.', ':') + '</small></div>';
    }).join('');
  }
  var tl = heroTilawah(); if (tl !== _tlI || force) { _tlI = tl; var ht = $('#htl'); if (ht) ht.innerHTML = tl; }
  var tg = heroTarget(); if (tg !== _tgI || force) { _tgI = tg; var h = $('#htg'); if (h) h.innerHTML = tg; }
  skyPasang(force);
}
setInterval(function () { try { tickHero(); } catch (e) { } }, 1000);
(function () {
  var cur = null;
  function set(el, e) { var r = el.getBoundingClientRect(); if (!r.width) return; var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.setProperty('--ry', (x * 16).toFixed(1) + 'deg'); el.style.setProperty('--rx', (-y * 16).toFixed(1) + 'deg'); }
  function reset(el) { if (!el) return; el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); }
  document.addEventListener('pointermove', function (e) { var el = e.target.closest && e.target.closest('.mt'); if (cur && cur !== el) reset(cur); cur = el; if (el) set(el, e); }, { passive: true });
  document.addEventListener('pointerup', function () { reset(cur); }, { passive: true });
  document.addEventListener('pointercancel', function () { reset(cur); }, { passive: true });
})();
function menuGrid(a) {
  return '<div class="menu">' + a.map(function (m) {
    return '<button class="mt" onclick="' + m[3] + '"><span class="mi ' + m[2] + '">' + ic(m[1]) + '</span><span>' + m[0] + '</span>' + (m[4] ? '<i class="nb">' + m[4] + '</i>' : '') + '</button>';
  }).join('') + '</div>';
}
function menuKader() {
  var h = S.home, a = [['Isi Amalan', 'edit', 'pr', "go('/isi')"]];
  if ((S.cfg.batas_koreksi || 0) >= 1) a.push(['Koreksi H-1', 'history', 'gd', "S.dayTab='kemarin';go('/isi')"]);
  a.push(['Riwayat', 'chart', 'em', "go('/riwayat')"], ['Laporan', 'file', 'bl', "S.cetakDari='riwayat';S.cp=null;go('/cetak')"]);
  if (S.user.peran === 'Naqib') a.push(['Binaan', 'building', 'pr', "go('/daerah')"]);
  a.push(['Notifikasi', 'bell', 'gd', 'sheetNotif()', notifs().length || 0], ['Mode', document.documentElement.getAttribute('data-theme') === 'dark' ? 'sun' : 'moon', 'bl', 'toggleTheme()'], ['Akun', 'user', 'em', "go('/akun')"]);
  if (window.pwaTile) { var pt = window.pwaTile(); if (pt) a.push(pt); }
  return menuGrid(a);
}
function menuAdmin() {
  var a = [['Daerah', 'building', 'pr', "go('/daerah')"], ['Kelola', 'sliders', 'gd', "go('/kelola')"], ['Cetak PDF DPD', 'file', 'bl', "S.cetakDari='beranda';S.cp={cakupan:'semua',periode:'bulan',grafik:1,kkap:1,detail:1};go('/cetak')"], ['Pengingat', 'send', 'em', 'kirimPengingatUmum()'], ['Akun', 'user', 'pr', "go('/akun')"], ['Mode', document.documentElement.getAttribute('data-theme') === 'dark' ? 'sun' : 'moon', 'bl', 'toggleTheme()']];
  if (window.pwaTile) { var pt = window.pwaTile(); if (pt) a.push(pt); }
  return menuGrid(a);
}
function paintBerandaAdmin(d) {
  if (S.path.indexOf('/beranda') !== 0 || S.user.peran !== 'Admin') return;
  var t = d.tanggal, mini = function (lbl) { return '<div class="mut b" style="font-size:11px;white-space:nowrap;text-transform:uppercase;letter-spacing:.03em">' + lbl + '</div>'; };
  var html = '<div class="stack">' + menuAdmin() + '<div class="card hl"><div class="eyebrow">Admin • DPD PKS Tanah Datar</div><h1 class="h1" style="margin-top:6px">Assalamu\'alaikum, ' + esc(namaDepan(S.user.nama)) + '</h1></div>';
  html += '<div class="card"><div class="row" style="gap:12px"><span class="ico">' + ic('check') + '</span><div class="grow">' + mini('Partisipasi Hari Ini') + '<div class="row g8"><span class="stat">' + d.persen + '%</span><span class="mut">(' + d.hari_ini + '/' + d.total + ' Kader)</span></div></div><span class="badge ' + (d.delta >= 0 ? 'em' : 'rose') + '">' + (d.delta >= 0 ? '↗ +' : '↘ ') + d.delta + '%</span></div></div>';
  html += '<div class="grid2"><div class="card">' + mini('Hari Target Tercapai') + '<div class="stat" style="margin:4px 0">' + d.target_rata + '%</div><span class="badge am">dari hari yang diisi</span></div><div class="card">' + mini('Kader Aktif') + '<div class="stat" style="margin:4px 0">' + d.total + '</div><span class="badge bl">' + d.liqo_aktif + ' Liqo Usrah • ' + d.kecamatan_total + ' Daerah</span></div></div>';
  if (d.yatim && d.yatim.total) html += '<div class="card" style="border-color:var(--or-t);background:var(--orS,#FFF7ED)"><b>' + d.yatim.total + ' kader belum punya naqib/naqibah</b><div class="sm mut" style="margin-top:4px">Isian mereka tidak muncul di akun naqib mana pun. Buka Kelola → Ubah, lalu pilih Naqib/Naqibah pembina.</div><div class="sm" style="margin-top:6px">' + d.yatim.daftar.map(function (k) { return esc(k.nama) + ' <span class="mut">(' + esc(k.id) + ')</span>'; }).join(' • ') + (d.yatim.total > d.yatim.daftar.length ? ' • …' : '') + '</div></div>';
  html += '<div class="card"><div class="row sp"><b>Tren Partisipasi 7 Hari</b><span class="sm mut">% kader mengisi</span></div><div style="margin-top:6px">' + lineChart(d.tren7, { label: function (x) { return hari3(x); } }) + '</div></div>';
  if (d.kecamatan.length) html += '<div class="card"><div class="row sp"><div><b>Performa Antar-Daerah</b><div class="sm mut">Capaian pengisian bulan ini</div></div><span style="color:var(--mut)">' + ic('chart') + '</span></div><div style="margin-top:8px">' + d.kecamatan.slice(0, 6).map(function (k) { return '<div style="padding:6px 0"><div class="row sp sm" style="margin-bottom:4px"><b>● ' + esc(k.nama) + '</b><span><b>' + k.persen + '%</b> <span class="mut">(Target ' + k.target + '%)</span></span></div>' + bar(k.persen, barCls(k.persen)) + '</div>'; }).join('') + (d.kecamatan.length > 6 ? '<button class="btn sm blk" style="margin-top:6px" onclick="go(\'/daerah\')">Lihat semua daerah ›</button>' : '') + '</div></div>';
  html += '<div class="sec"><h2 class="sm mut" style="font-size:12px;letter-spacing:.06em;text-transform:uppercase">Perlu Perhatian</h2><span>' + d.perhatian_total + ' kader nihil ≥ 3 hari</span></div>';
  if (!d.perhatian.length) html += '<div class="empty card">' + ic('check') + '<p class="b" style="margin-top:6px">Alhamdulillah, tidak ada kader yang lama tidak mengisi</p></div>';
  else html += '<div class="stack">' + d.perhatian.map(function (k) {
    var msg = 'Assalamu\'alaikum ' + namaDepan(k.nama) + ', mohon isi Mutaba\'ah Amalan Yaumi ya. Semoga istiqomah. 🌿';
    return '<div class="kc alert"><div class="row"><span class="av" style="background:var(--rose-s);color:var(--rose)">!</span><div class="grow"><b>' + esc(k.nama) + '</b><div class="sm mut">' + esc(k.wilayah || '—') + (k.liqo ? ' • Usrah ' + esc(k.liqo) : '') + '</div><div class="sm b" style="color:var(--rose)">Belum mengisi ' + (k.kosong >= 8 ? '8+' : k.kosong) + ' hari' + (k.terakhir ? ' • terakhir ' + tglPendek(k.terakhir) : '') + '</div></div><a class="btn sm em" target="_blank" rel="noopener" href="' + esc(waLink(k.no_wa, msg)) + '">' + ic('send') + ' Ingatkan</a></div></div>';
  }).join('') + '</div>';
  html += '<div class="grid2"><button class="btn" onclick="kirimPengingatUmum()">' + ic('send') + ' Pengingat</button><button class="btn pri" onclick="S.cetakDari=\'beranda\';S.cp={cakupan:\'semua\',periode:\'bulan\',grafik:1,kkap:1,detail:1};go(\'/cetak\')">' + ic('file') + ' Cetak PDF DPD</button></div>';
  if (d.pengumuman) html += '<div class="card em"><b>' + ic('mosque', '') + ' Pengumuman</b><p class="sm" style="margin-top:6px;color:var(--tx2)">' + esc(d.pengumuman) + '</p></div>';
  $('#view').innerHTML = html + '</div>';
}
function paintBeranda() {
  var h = S.home, u = S.user, t = h.tanggal, d = dariLog(h.hari_ini), ti = terisi(d, t), r = h.ringkas;
  var sisa = ti[1] - ti[0], persenIsi = ti[1] ? (ti[1] ? ti[0] / ti[1] * 100 : 0) : 0, tc = targetKlien(d, t);
  var kem = h.kemarin, batas = (S.cfg.batas_koreksi || 0) >= 1;
  var hj = hijri(t), items = ['shalat_berjamaah', 'subuh_masjid', 'tilawah', 'matsurat', 'qiyamul_lail'];
  var html = '<div class="stack">' + menuKader() + '<div id="smw">' + (S.sm ? smHtml() + peringkatHtml(S.sm.liqo) : '') + '</div>' + bannerAntrean() + bannerIngat() + bannerProfil();
  smMark = S.sm ? JSON.stringify(S.sm) : '';
  html += '<div class="card hl"><div class="row sp" style="align-items:flex-start"><div class="grow"><div class="eyebrow">' + esc(u.peran === 'Kader' ? 'Kader' : (u.peran === 'Naqib' ? 'Naqib/Naqibah' : 'Admin')) + (u.liqo ? ' • Liqo Usrah ' + esc(u.liqo) : '') + '</div>' +
    '<h1 class="h1" style="margin-top:6px">Assalamu\'alaikum, ' + esc(namaDepan(u.nama)) + '</h1>' +
    '</div>' +
    '<span class="badge or" style="margin-top:2px"><i style="width:7px;height:7px;border-radius:50%;background:var(--or);display:inline-block"></i> ' + ti[0] + '/' + ti[1] + ' Amalan</span></div></div>';
  html += '<div class="card"><div class="row" style="gap:16px">' + ring(persenIsi, 104, 'Hari Ini') +
    '<div class="grow"><div class="row sp" style="align-items:flex-start"><div><div class="sm mut">Target Amalan Hari Ini</div><div class="stat">' + (h.hari_ini ? targetTeks(tc) : '—') + '<small class="mut" style="font-size:14px;font-weight:600"> tercapai</small></div></div>' +
    '<div style="text-align:right"><div class="sm mut">Streak</div><div class="b t-md" style="color:var(--or-t)">' + ic('flame', '') + ' ' + r.streak + ' Hari</div></div></div>' +
    '<div class="row sp sm" style="margin:10px 0 6px"><span class="mut">Konsistensi 7 hari</span><b style="color:var(--em)">' + r.konsistensi + '%</b></div>' + bar(r.konsistensi) + '</div></div></div>';
  if (h.hari_ini && tc.total) html += pesanKartu(tc, t);
  html += '<button class="cta" onclick="go(\'/isi\')"><span class="ico">' + ic('edit') + '</span><span class="grow"><b>' + (h.hari_ini ? (sisa > 0 ? 'Lanjutkan Isi Mutaba\'ah' : 'Mutaba\'ah Hari Ini Lengkap ✓') : 'Isi Mutaba\'ah Hari Ini') + '</b><span>' + (sisa > 0 ? 'Sisa ' + sisa + ' amalan menanti hari ini' : 'Alhamdulillah, semua amalan tercatat') + '</span></span>' + ic('arrow') + '</button>';
  if (batas) html += '<button class="lnk" onclick="S.dayTab=\'kemarin\';go(\'/isi\')"><span style="color:var(--or-t)">' + ic('history') + '</span><span class="grow">Koreksi Amalan Kemarin <span class="mut">(' + hari3(addD(t, -1)) + ', ' + tglPendek(addD(t, -1)) + ')</span></span><span class="badge or">H-1</span>' + ic('chev') + '</button>';
  html += '<div class="sec"><h2>Ringkasan Amalan Hari Ini</h2><span>Target Harian Kader</span></div><div class="stack">';
  items.forEach(function (k) {
    var a = AMALAN.filter(function (x) { return x.k === k; })[0], st = ringkasItem(k, d), sub = k === 'shalat_berjamaah' ? (popc(d.shalat_mask) ? SALAT.filter(function (_, i) { return d.shalat_mask & (1 << i); }).join(', ') : 'Belum ada yang tercatat') : a.s.replace('{t}', S.cfg.target_tilawah).replace('{o}', S.cfg.target_olahraga || 30).replace('{z}', S.cfg.target_ziyadah || 1);
    html += '<div class="item" onclick="go(\'/isi\')" role="button" tabindex="0"><span class="ico ' + a.c + '">' + ic(a.ic) + '</span><span class="grow"><b class="cut" style="display:block">' + a.t + '</b><span class="sm mut cut" style="display:block">' + esc(sub) + '</span></span><span class="badge ' + st[1] + '">' + esc(st[0]) + '</span></div>';
  });
  html += '</div>';
  if (h.liqo) html += '<div class="card" style="margin-top:20px"><div class="row sp"><span class="eyebrow or">● Jadwal Usrah Terdekat</span><span class="sm mut">' + (h.liqo.hari_ini ? 'Hari ini' : 'Pekan ini') + '</span></div>' + (h.liqo.diubah ? '<div class="badge or" style="margin-top:8px">Jadwal berubah — hanya sekali ini</div>' : '') +
    '<div class="row" style="margin-top:12px;padding:12px;border-radius:12px;background:var(--card2);border:1px solid var(--line);gap:12px"><div style="width:52px;text-align:center;padding:6px 0;border-radius:12px;background:var(--pr);color:#fff"><div style="font-size:10px;font-weight:700">' + hari3(h.liqo.tanggal).toUpperCase() + '</div><div style="font-size:20px;font-weight:800;line-height:22px">' + +h.liqo.tanggal.slice(8) + '</div></div>' +
    '<div class="grow"><b>Liqo Usrah ' + esc(h.liqo.nama) + '</b><div class="sm mut">' + ic('clock', '') + ' ' + esc(h.liqo.hari) + (h.liqo.jam ? ' • ' + esc(h.liqo.jam) + ' WIB' : '') + '</div>' + (h.liqo.naqib ? '<div class="sm b" style="color:var(--em)">Naqib: ' + esc(h.liqo.naqib) + '</div>' : '') + '</div></div>' + perubahanBox(h.liqo) + '</div>';
  html += '</div>';
  $('#view').innerHTML = html;
  var sw = $('#smw'); if (sw) sw._h = smMark; cuRun(sw); loadSemangat();
}

/* ============================================================
 * ISI MUTABA'AH (form harian — simpan optimistis)
 * ============================================================ */
function draftKey(tgl) { return 'mut:draft:' + S.user.id + ':' + tgl; }
function viewIsi(arg) {
  if (!S.home) { var c = cGet('home'); if (c) { S.home = c.d; S.cfg = c.d.cfg; } else { $('#view').innerHTML = skel(3); bootstrap().then(draw); return; } }
  var tgl = S.dayTab === 'kemarin' && (S.cfg.batas_koreksi || 0) >= 1 ? addD(S.home.tanggal, -1) : S.home.tanggal;
  if (location.hash.indexOf('kemarin') > -1) { tgl = addD(S.home.tanggal, -1); S.dayTab = 'kemarin'; }
  var log = tgl === S.home.tanggal ? S.home.hari_ini : S.home.kemarin, dr = null;
  try { dr = JSON.parse(lsGet(draftKey(tgl))); } catch (e) { }
  var tLog = log ? Date.parse(String(log.diubah_pada || '').replace(' ', 'T') + '+07:00') : 0;
  var pakaiDraft = dr && dr.d && (!log || dr.t > (tLog || 0));
  S.draft = { tgl: tgl, d: dariLog(pakaiDraft ? dr.d : log), ada: !!log, diubah: log ? String(log.diubah_pada || '') : '' };
  if (pakaiDraft && dr.d && dr.d.z0 !== undefined) S.draft.d.z0 = dr.d.z0;
  paintIsi();
}
/* Keterangan di atas form: bila hari ini sudah pernah disimpan, kader tahu isiannya masih boleh diubah (menimpa isian lama). */
function catatanTersimpan(D) {
  if (!D.ada) return '';
  var tunggu = false; try { tunggu = !!queueGet()[D.tgl]; } catch (e) { }
  if (tunggu) return '<div class="card" style="border-color:var(--or-t);background:var(--orS,#FFF7ED)"><b>Perubahan Anda belum terkirim ke server</b><div class="sm mut">Tersimpan di HP ini dan dicoba lagi otomatis.</div></div>';
  var w = D.diubah || '', jam = w.slice(11, 16).replace(':', '.'), hari = w.slice(0, 10), kapan = jam ? (hari && hari !== S.home.tanggal ? tglPendek(hari) + ', ' + jam : 'pukul ' + jam) : '';
  return '<div class="card" style="background:var(--emS,#ECFDF5);border-color:var(--em)"><div class="row" style="gap:10px"><span style="color:var(--em)">' + ic('check') + '</span><div><b>Sudah tersimpan' + (kapan ? ' ' + esc(kapan) : '') + '</b><div class="sm mut">Salah mengisi? Ubah centang atau angkanya, lalu ketuk <b>Perbarui Isian</b>. Isian lama akan diganti.</div></div></div></div>';
}
function paintIsi() {
  var D = S.draft, d = D.d, t = S.home.tanggal, ti = terisi(d, D.tgl), tc = targetKlien(d, D.tgl), cfg = S.cfg, kem = addD(t, -1), liqo = liqoDay(D.tgl);
  var html = '<div class="stack"><div><h1 class="h1">Catat Amalan Yaumi</h1><p class="sm mut">Bismillah, niatkan istiqomah karena Allah SWT</p></div>';
  html += catatanTersimpan(D);
  html += '<div class="seg"><button class="' + (D.tgl === t ? 'on' : '') + '" onclick="gantiHari(\'ini\')"><span style="color:var(--em)">●</span> Hari Ini<small>' + hari3(t) + ', ' + tglPendek(t) + '</small></button>' +
    ((cfg.batas_koreksi || 0) >= 1 ? '<button class="' + (D.tgl === kem ? 'on' : '') + '" onclick="gantiHari(\'kemarin\')">Kemarin (H-1)<small>' + hari3(kem) + ', ' + tglPendek(kem) + ' · Batas Koreksi</small></button>' : '') + '</div>';
  html += '<div class="card"><div class="row sp"><span class="b"><span style="color:var(--em)">' + ic('check') + '</span> Kelengkapan Mutaba\'ah</span><span><b id="kl-n" style="font-size:18px">' + ti[0] + '</b><span class="mut"> / ' + ti[1] + ' Amalan</span> <span class="badge em" id="kl-p">' + pct((ti[1] ? ti[0] / ti[1] * 100 : 0)) + '%</span></span></div><div style="margin-top:10px" id="kl-b">' + bar((ti[1] ? ti[0] / ti[1] * 100 : 0)) + '</div></div>';
  html += udzurCard(d);
  AMALAN.forEach(function (a) {
    if (a.ty === 'liqo' && !liqo && !(S.user.hari_liqo)) return;
    html += '<div id="am-' + a.k + '">' + cardAmalan(a, d, D.tgl) + '</div>';
  });
  html += '<div class="quote"><div class="eyebrow">Mutiara Atsar</div><i>"Amalan yang paling dicintai Allah adalah amalan yang konsisten (istiqomah), walaupun sedikit."</i><span class="sm mut">(HR. Bukhari & Muslim)</span></div></div>';
  $('#view').innerHTML = html;
  $('#sticky').innerHTML = '<div class="sticky"><div class="in"><div class="sc"><div class="sm mut" style="font-size:10px;letter-spacing:.06em;text-transform:uppercase;font-weight:700">Target Hari Ini</div><b id="est">' + targetTeks(tc) + '</b><span class="mut sm"> tercapai</span></div><button class="btn pri blk grow mag" id="svb" onclick="simpanIsi()">' + ic('check') + (D.ada ? ' Perbarui Isian' : ' Simpan Mutaba\'ah') + '</button></div></div>';
}
function gantiHari(w) { S.dayTab = w; try { history.replaceState(null, '', '#/isi'); } catch (e) { } S.path = '/isi'; viewIsi(); }
function cardAmalan(a, d, tgl) {
  var sub = a.s.replace('{t}', S.cfg.target_tilawah).replace('{o}', S.cfg.target_olahraga || 30).replace('{z}', S.cfg.target_ziyadah || 1), done = false, body = '', head = '';
  var ikon = '<span class="ico ' + a.c + '">' + ic(a.ic) + '</span>', judul = '<span class="grow"><b class="cut" style="display:block">' + a.t + (a.tag ? ' <span class="badge or" style="padding:1px 8px;font-size:10px">' + a.tag + '</span>' : '') + '</b><span class="sm mut" style="display:block">' + esc(sub) + '</span></span>';
  var k = a.k;
  if (keringanan(d, k)) return '<div class="am-card" style="opacity:.7;background:var(--card2)"><div class="row">' + ikon + '<span class="grow"><b class="cut" style="display:block">' + a.t + '</b><span class="sm mut" style="display:block">Tidak dihitung hari ini</span></span><span class="badge bl">Keringanan</span></div></div>';
  if (a.ty === 'check') { done = !!d[k]; return '<div class="am-card tap ' + (done ? 'done' : '') + '" onclick="toggleK(\'' + k + '\')" role="checkbox" aria-checked="' + done + '" tabindex="0" onkeydown="if(event.key===\' \'||event.key===\'Enter\'){event.preventDefault();toggleK(\'' + k + '\')}"><div class="row">' + ikon + judul + '<span class="tog ' + (done ? 'on' : '') + '">' + ic('check') + '</span></div></div>'; }
  if (a.ty === 'yn') { var hr = hariD(tgl); return '<div class="am-card ' + (d[k] ? 'done' : '') + '"><div class="row">' + ikon + '<span class="grow"><b class="cut" style="display:block">' + a.t + ' <span class="badge am" style="padding:1px 8px;font-size:10px">' + hr + '</span></b><span class="sm mut cut" style="display:block">' + esc(sub) + '</span></span><span class="yn"><button class="' + (d[k] ? 'on' : '') + '" onclick="setK(\'' + k + '\',1)">Ya</button><button class="off ' + (!d[k] ? 'on' : '') + '" onclick="setK(\'' + k + '\',0)">Tidak</button></span></div></div>'; }
  if (a.ty === 'salat') {
    var n = popc(d.shalat_mask); done = n >= 5;
    return '<div class="am-card ' + (n ? 'done' : '') + '"><div class="row">' + ikon + judul.replace('<b class="cut" style="display:block">', '<b style="display:block;line-height:1.25">') + '<span class="badge ' + (n ? 'em' : '') + '" style="font-size:13px;white-space:nowrap">' + n + ' / 5 waktu</span></div><div class="salat">' + SALAT.map(function (s, i) { var on = d.shalat_mask & (1 << i); return '<button class="' + (on ? 'on' : '') + '" onclick="toggleSalat(' + i + ')" aria-pressed="' + !!on + '">' + ic(on ? 'check' : 'clock') + s + '</button>'; }).join('') + '</div></div>';
  }
  if (a.ty === 'step') {
    var v = nz(d[k]), st = a.step || 1; done = v > 0;
    return '<div class="am-card ' + (done ? 'done' : '') + '"><div class="row">' + ikon + judul + '<span class="row g4"><button class="sbtn" aria-label="Kurangi" onclick="stepK(\'' + k + '\',-' + st + ')">' + ic('minus') + '</button><span class="qty">' + v + '<small>' + a.unit + '</small></span><button class="sbtn plus" aria-label="Tambah" onclick="stepK(\'' + k + '\',' + st + ')">' + ic('plus') + '</button></span></div>' +
      '<div class="quick">' + a.quick.map(function (q, i) { return '<button class="' + (v === q ? 'on' : '') + '" onclick="setK(\'' + k + '\',' + q + ')">' + a.ql[i] + '</button>'; }).join('') + '</div></div>';
  }
  if (a.ty === 'zy') {
    var zs = nz(d.zsurat), zh = zHitung(d), legacy = !zs && zh.n > 0, z0 = zNol(d); done = zh.n > 0;
    var zinfo = zh.err ? '<span style="color:var(--rose);font-weight:700">' + esc(zh.err) + '</span>' : (zh.n > 0 && zs ? '<b>' + esc(ziTeks(d)) + '</b>' : (legacy ? 'Tercatat ' + zh.n + ' ayat (surat belum dicatat). Pilih surat agar jelas.' : 'Pilih surat, lalu isi nomor ayat yang baru dihafal.'));
    var pil = '<div class="zpil" role="group" aria-label="Hafalan baru hari ini"><button type="button" class="' + (z0 ? '' : 'on') + '" onclick="setZ0(0)">Ada hafalan baru</button><button type="button" class="' + (z0 ? 'on' : '') + '" onclick="setZ0(1)">Tidak ada</button></div>';
    if (z0) return '<div class="am-card z0"><div class="row">' + ikon + judul + '</div>' + pil + '<div class="sm mut" style="margin-top:8px">Tercatat: tidak ada hafalan baru hari ini. Tidak apa-apa, tetap semangat menjaga muraja\u2019ah.</div></div>';
    var pick;
    if (zs) pick = '<div class="zsel"><span><b>' + zs + '. ' + esc(SURAT[zs - 1][0]) + '</b> <small class="mut">(' + SURAT[zs - 1][1] + ' ayat)</small></span><button type="button" class="zgn" onclick="setZSurat(0)">Ganti</button></div>';
    else pick = '<div class="zsr">' + ic('search', '') + '<input class="inp" id="zs-cari" type="search" inputmode="search" autocomplete="off" placeholder="Cari surat: nama atau nomor" aria-label="Cari surat" value="' + esc(S.zq || '') + '" oninput="zCari(this.value)"></div><div class="zls" id="zs-list" role="listbox" aria-label="Daftar surat">' + zDaftar(S.zq || '') + '</div>';
    return '<div class="am-card ' + (done ? 'done' : '') + '"><div class="row">' + ikon + judul + '</div>' + pil + '<div style="margin-top:10px">' + pick + '</div>' +
      '<div class="grid2" style="margin-top:8px"><div><div class="sm mut">Dari ayat</div><input class="inp" id="zs-dari" type="text" inputmode="numeric" autocomplete="off" maxlength="3" placeholder="1" style="width:100%;height:44px;text-align:center;font-weight:800;font-size:18px" value="' + (nz(d.zdari) > 0 ? nz(d.zdari) : '') + '" aria-label="Dari ayat" oninput="setZAyat(\'zdari\',this)" onfocus="this.select()"' + (zs ? '' : ' disabled') + '></div>' +
      '<div><div class="sm mut">Sampai ayat <span class="mut">(boleh kosong)</span></div><input class="inp" id="zs-sampai" type="text" inputmode="numeric" autocomplete="off" maxlength="3" placeholder="sama" style="width:100%;height:44px;text-align:center;font-weight:800;font-size:18px" value="' + (nz(d.zsampai) > 0 ? nz(d.zsampai) : '') + '" aria-label="Sampai ayat" oninput="setZAyat(\'zsampai\',this)" onfocus="this.select()"' + (zs ? '' : ' disabled') + '></div></div>' +
      '<div class="sm" id="zs-info" style="margin-top:8px">' + zinfo + '</div></div>';
  }
  if (a.ty === 'num') {
    var nv = nz(d[k]); done = nv > 0;
    return '<div class="am-card ' + (done ? 'done' : '') + '"><div class="row">' + ikon + judul + '<span class="row g4 numbox"><input class="inp numinp" id="num-' + k + '" type="text" inputmode="decimal" autocomplete="off" maxlength="5" placeholder="0" value="' + (nv > 0 ? String(nv).replace('.', ',') : '') + '" aria-label="' + esc(a.t) + ' (' + a.unit + ')" oninput="setNum(\'' + k + '\',this)" onfocus="this.select()"><small class="mut">' + a.unit + '</small></span></div></div>';
  }
  if (a.ty === 'matsurat') {
    done = d.matsurat_pagi || d.matsurat_petang;
    return '<div class="am-card ' + (d.matsurat_pagi && d.matsurat_petang ? 'done' : '') + '"><div class="row">' + ikon + judul + '</div><div class="grid2" style="margin-top:10px"><button class="chip ' + (d.matsurat_pagi ? 'em on' : '') + '" style="height:44px" onclick="toggleK(\'matsurat_pagi\')">' + (d.matsurat_pagi ? '✓ ' : '') + 'Pagi</button><button class="chip ' + (d.matsurat_petang ? 'em on' : '') + '" style="height:44px" onclick="toggleK(\'matsurat_petang\')">' + (d.matsurat_petang ? '✓ ' : '') + 'Petang</button></div></div>';
  }
  if (a.ty === 'text') {
    var tx = String(d[k] || ''); return '<div class="am-card ' + (tx.trim() ? 'done' : '') + '"><div class="row">' + ikon + judul + (tx.trim() ? '<span class="badge em">Tercatat</span>' : '') + '</div><textarea class="ta" id="kkap" maxlength="300" placeholder="Contoh: Tadabbur QS Al-Baqarah ayat 1–10" style="margin-top:10px" oninput="setText(this.value)">' + esc(tx) + '</textarea><div class="sm mut" style="text-align:right;margin-top:4px"><span id="kkapn">' + tx.length + '</span>/300</div></div>';
  }
  if (a.ty === 'liqo') {
    var ada = liqoDay(tgl), jd = S.user.hari_liqo ? (S.user.hari_liqo + (S.user.jam_liqo ? ' • ' + S.user.jam_liqo : '')) : '';
    return '<div class="am-card ' + (ada && d.hadir_liqo ? 'done' : '') + '"><div class="row">' + ikon + '<span class="grow"><b class="cut" style="display:block">Kehadiran Liqo Usrah</b><span class="sm mut" style="display:block">Jadwal: ' + esc(jd || '-') + '</span></span>' + (ada ? '<span class="yn"><button class="' + (d.hadir_liqo ? 'on' : '') + '" onclick="setK(\'hadir_liqo\',1)">Hadir</button><button class="off ' + (!d.hadir_liqo ? 'on' : '') + '" onclick="setK(\'hadir_liqo\',0)">Tidak</button></span>' : '<span class="badge">Bukan hari Liqo</span>') + '</div>' +
      (ada ? '' : '<div class="sm mut" style="margin-top:10px;padding:10px;border-radius:12px;background:var(--blue-s)">' + ic('alert', '') + ' Amalan ini tidak termasuk target jika bukan hari Liqo Usrah Anda.</div>') + '</div>';
  }
  return '';
}
function simpanDraft() { var D = S.draft; lsSet(draftKey(D.tgl), JSON.stringify({ t: Date.now(), d: D.d })); }
function refreshIsi(k) {
  var D = S.draft, a = AMALAN.filter(function (x) { return x.k === k || (k === 'matsurat_pagi' || k === 'matsurat_petang') && x.k === 'matsurat' || (k === 'shalat_mask') && x.k === 'shalat_berjamaah'; })[0];
  if (a && a.ty !== 'text') { var el = $('#am-' + a.k); if (el) { el.innerHTML = cardAmalan(a, D.d, D.tgl); var c = el.firstChild; if (c) { c.classList.add('bump'); } } }
  var ti = terisi(D.d, D.tgl); $('#kl-n').textContent = ti[0]; $('#kl-p').textContent = pct((ti[1] ? ti[0] / ti[1] * 100 : 0)) + '%'; $('#kl-b').innerHTML = bar((ti[1] ? ti[0] / ti[1] * 100 : 0)); $('#est').textContent = targetTeks(targetKlien(D.d, D.tgl));
  simpanDraft();
}
function udzurCard(d) {
  var j = udzJ(d), p = S.user.jenis_kelamin === 'Perempuan', ex = udzEx(d);
  var h = '<div class="am-card ' + (j ? 'done' : '') + '"><div class="row"><span class="ico bl">' + ic('moon') + '</span><span class="grow"><b class="cut" style="display:block">Udzur / Keringanan</b><span class="sm mut" style="display:block">' + (j ? 'Aktif: ' + udzNama(j) + ' — amalan yang dipilih tidak dihitung' : 'Aktifkan bila berhalangan (sakit, safar, dll.); amalan tertentu tidak dihitung') + '</span></span></div>';
  h += '<div class="chips" style="margin-top:10px;flex-wrap:wrap;overflow:visible"><button class="chip ' + (!j ? 'on' : '') + '" onclick="setUdzur(\'\')">Tidak ada</button>' + UDZ_J.filter(function (x) { return x[0] !== 'haid' || p; }).map(function (x) { return '<button class="chip ' + (j === x[0] ? 'em on' : '') + '" onclick="setUdzur(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>';
  if (j) {
    h += '<div class="sm mut" style="margin:10px 0 6px">Amalan yang tidak dapat dikerjakan (tidak dihitung hari ini):</div><div class="chips" style="flex-wrap:wrap;overflow:visible">' + UDZ_A.map(function (a) { var on = ex.indexOf(a[0]) >= 0; return '<button class="chip ' + (on ? 'bl on' : '') + '" aria-pressed="' + on + '" onclick="toggleUdzurA(\'' + a[0] + '\')">' + (on ? '✓ ' : '') + a[1] + '</button>'; }).join('') + '</div>';
    if (j === 'lain') h += '<input class="inp" style="margin-top:10px" maxlength="40" placeholder="Keterangan singkat (opsional)" value="' + esc(d.udzur_cat || '') + '" oninput="setUdzurCat(this.value)">';
    if (j !== 'haid') h += '<div class="sm mut" style="margin-top:10px">' + ic('alert', '') + ' Naqib/naqibah dapat melihat jenis udzur ini agar bisa mendampingi. Cukup tulis "Sakit", tidak perlu diagnosis.</div>';
    else h += '<div class="sm mut" style="margin-top:10px">Haid/nifas bersifat pribadi: hanya Anda yang dapat melihatnya.</div>';
  }
  return h + '</div>';
}
function setUdzur(j) { var d = S.draft.d; if (!j || udzJ(d) === j) { d.udzur = ''; d.udzur_ex = []; d.udzur_cat = ''; } else { d.udzur = j; d.udzur_ex = udzDef(j); if (j !== 'lain') d.udzur_cat = ''; } simpanDraft(); paintIsi(); }
function toggleUdzurA(k) { var d = S.draft.d, ex = udzEx(d).slice(), i = ex.indexOf(k); d.udzur = udzJ(d); if (i >= 0) ex.splice(i, 1); else ex.push(k); d.udzur_ex = ex; simpanDraft(); paintIsi(); }
function setUdzurCat(v) { S.draft.d.udzur_cat = String(v || '').slice(0, 40); simpanDraft(); }
function toggleK(k) { S.draft.d[k] = S.draft.d[k] ? 0 : 1; refreshIsi(k); }
function setK(k, v) { S.draft.d[k] = v; refreshIsi(k); }
/* Ziyadah: pilihan "Tidak ada" + pencarian surat */
function zNol(d) { if (d.z0 !== undefined) return !!d.z0 && !nz(d.zsurat); return !!(S.draft && S.draft.ada) && !nz(d.ziyadah) && !nz(d.zsurat); }
function setZ0(on) { var d = S.draft.d; d.z0 = on ? 1 : 0; if (on) { d.zsurat = 0; d.zdari = 0; d.zsampai = 0; d.ziyadah = 0; S.zq = ''; } refreshIsi('ziyadah'); }
function zNorm(x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^al|^an|^as|^ar|^ad|^az|^ash|^at|^adh|^ath/, ''); }
function zNorm2(x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
function zDaftar(q) {
  var raw = String(q || '').trim(), nq = zNorm2(raw), nb = zNorm(raw), out = [];
  SURAT.forEach(function (s, i) {
    var n = i + 1, a = zNorm2(s[0]), b = zNorm(s[0]);
    if (!raw || String(n) === raw || (nq && (a.indexOf(nq) >= 0 || (nb && b.indexOf(nb) >= 0)))) out.push('<button type="button" class="zit" role="option" onclick="setZSurat(' + n + ')"><span class="zn">' + n + '</span><span class="zm">' + esc(s[0]) + '</span><small>' + s[1] + ' ayat</small></button>');
  });
  return out.length ? out.join('') : '<div class="zko">Surat tidak ditemukan. Coba ketik sebagian namanya, misalnya "baqarah", atau nomornya.</div>';
}
function zCari(v) { S.zq = v; var l = $('#zs-list'); if (l) { l.innerHTML = zDaftar(v); l.scrollTop = 0; } }
function setZSurat(v) {
  var d = S.draft.d, zs = Math.round(nz(v)); d.zsurat = zs;
  if (!zs) { d.zdari = 0; d.zsampai = 0; d.ziyadah = 0; d.z0 = 0; } else { d.z0 = 0; S.zq = ''; var mx = SURAT[zs - 1][1]; if (nz(d.zdari) > mx) d.zdari = mx; if (nz(d.zsampai) > mx) d.zsampai = mx; d.ziyadah = zHitung(d).n; }
  refreshIsi('ziyadah'); if (zs) { var el = $('#zs-dari'); if (el && !nz(d.zdari)) el.focus(); }
}
function setZAyat(f, el) {
  var d = S.draft.d, raw = String(el.value).replace(/[^0-9]/g, '').slice(0, 3), v = raw ? parseInt(raw, 10) : 0, zs = nz(d.zsurat), mx = zs ? SURAT[zs - 1][1] : 999;
  if (v > mx) { v = mx; raw = String(mx); } if (el.value !== raw) el.value = raw;
  d[f] = v; var h = zHitung(d); d.ziyadah = h.n;
  var inf = $('#zs-info'); if (inf) inf.innerHTML = h.err ? '<span style="color:var(--rose);font-weight:700">' + esc(h.err) + '</span>' : (h.n > 0 ? '<b>' + esc(ziTeks(d)) + '</b>' : 'Pilih surat, lalu isi nomor ayat yang baru dihafal.');
  var c = el.closest('.am-card'); if (c) c.classList.toggle('done', h.n > 0);
  var ti = terisi(d, S.draft.tgl); $('#kl-n').textContent = ti[0]; $('#kl-p').textContent = pct((ti[1] ? ti[0] / ti[1] * 100 : 0)) + '%'; $('#kl-b').innerHTML = bar((ti[1] ? ti[0] / ti[1] * 100 : 0)); $('#est').textContent = targetTeks(targetKlien(d, S.draft.tgl)); simpanDraft();
}
function setNum(k, el) {
  var a0 = AMALAN.filter(function (x) { return x.k === k; })[0], raw = String(el.value).replace(/[^0-9.,]/g, '').replace(',', '.'), pt = raw.indexOf('.');
  if (a0 && a0.int) { raw = raw.replace(/[.,].*$/, ''); pt = -1; } /* ayat: bilangan bulat */
  if (pt > -1) raw = raw.slice(0, pt + 1) + raw.slice(pt + 1).replace(/\./g, '').slice(0, 1);
  var a = AMALAN.filter(function (x) { return x.k === k; })[0], v = parseFloat(raw); if (isNaN(v)) v = 0; v = Math.min(a.max || 999, v);
  var shown = raw.replace('.', ','); if (v === (a.max || 999) && parseFloat(raw) > v) shown = String(v); if (el.value !== shown) el.value = shown;
  S.draft.d[k] = v; var c = el.closest('.am-card'); if (c) c.classList.toggle('done', v > 0);
  var ti = terisi(S.draft.d, S.draft.tgl); $('#kl-n').textContent = ti[0]; $('#kl-p').textContent = pct((ti[1] ? ti[0] / ti[1] * 100 : 0)) + '%'; $('#kl-b').innerHTML = bar((ti[1] ? ti[0] / ti[1] * 100 : 0)); $('#est').textContent = targetTeks(targetKlien(S.draft.d, S.draft.tgl)); simpanDraft();
}
function stepK(k, n) { var d = S.draft.d, v = Math.max(0, nz(d[k]) + n); d[k] = Math.round(v * 10) / 10; refreshIsi(k); }
function toggleSalat(i) { var d = S.draft.d; d.shalat_mask ^= (1 << i); d.shalat_berjamaah = popc(d.shalat_mask); refreshIsi('shalat_mask'); }
function setText(v) { S.draft.d.materi_kkap = v; $('#kkapn').textContent = v.length; var ti = terisi(S.draft.d, S.draft.tgl); $('#kl-n').textContent = ti[0]; $('#kl-p').textContent = pct((ti[1] ? ti[0] / ti[1] * 100 : 0)) + '%'; $('#kl-b').innerHTML = bar((ti[1] ? ti[0] / ti[1] * 100 : 0)); simpanDraft(); }

/* Simpan optimistis: UI langsung diperbarui, server menyusul; bila gagal masuk antrean */
function simpanIsi() {
  var D = S.draft, d = JSON.parse(JSON.stringify(D.d)), tgl = D.tgl, tc = targetKlien(d, tgl), now = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 19).replace('T', ' '); /* waktu WIB, sama dengan format server */
  var zh = zHitung(d); if (zh.err) { toast('Ziyadah: ' + zh.err, 'err'); return; }
  if (nz(d.zsurat) && !(nz(d.zdari) > 0)) { toast('Ziyadah: isi nomor ayat, atau pilih "Tidak ada" bila tidak ada hafalan baru.', 'err'); return; }
  d.ziyadah = zh.n; delete d.z0;
  d.shalat_berjamaah = popc(d.shalat_mask);
  var rec = Object.assign({ tanggal: tgl, skor_harian: tc.persen, diubah_pada: now }, d);
  if (tgl === S.home.tanggal) S.home.hari_ini = rec; else S.home.kemarin = rec;
  cSet('home', S.home);
  queuePut(tgl, d); tampilPesan(tc, tgl);
  var b = $('#svb'); btnBusy(b, true, 'Mengirim…');
  kirimAntrean(true).then(function (ok) { btnBusy(b, false); if (ok) { lsDel(draftKey(tgl)); pascaSimpan(); } if (S.path.indexOf('/isi') === 0 && S.nav) { go('/beranda'); } });
}
function queueGet() { try { return JSON.parse(lsGet('mut:q:' + S.user.id)) || {}; } catch (e) { return {}; } }
function queuePut(tgl, d) { var q = queueGet(); q[tgl] = d; lsSet('mut:q:' + S.user.id, JSON.stringify(q)); }
var sending = false, sendingSince = 0, kirimUlang = false;
/* Kirim antrean ke server. Entri antrean HANYA dihapus bila (1) server mengonfirmasi tersimpan dan isiannya belum diubah lagi, atau
 * (2) server menolak karena aturan (kode TOLAK/FORBIDDEN, misalnya melewati batas koreksi). Semua kegagalan lain (jaringan, server ramai,
 * kesalahan sementara Google) membuat isian tetap tersimpan di HP dan dicoba lagi otomatis — isian tidak pernah hilang diam-diam. */
function kirimAntrean(verbose) {
  if (sending && Date.now() - sendingSince < 90000) { kirimUlang = true; return Promise.resolve(false); }
  var q = queueGet(), ks = Object.keys(q); if (!ks.length) return Promise.resolve(true);
  sending = true; sendingSince = Date.now(); kirimUlang = false;
  return ks.reduce(function (p, tgl) {
    return p.then(function (ok) {
      var kirim = JSON.stringify(q[tgl]), payload = Object.assign({ tanggal: tgl }, q[tgl]);
      return call('simpanLog', payload).then(function (r) {
        var q2 = queueGet(), sama = JSON.stringify(q2[tgl]) === kirim;
        if (sama) { delete q2[tgl]; lsSet('mut:q:' + S.user.id, JSON.stringify(q2)); } else kirimUlang = true; // diubah lagi saat mengirim: kirim versi terbaru berikutnya
        if (S.home) { var rec = tgl === S.home.tanggal ? S.home.hari_ini : S.home.kemarin; if (rec && r.target) { rec.skor_harian = Math.round(r.target.n / Math.max(1, r.target.total) * 100); } }
        return ok && sama;
      }).catch(function (e) {
        if (e.code === 'AUTH') return false;
        if (e.code === 'TOLAK' || e.code === 'FORBIDDEN') { var q3 = queueGet(); delete q3[tgl]; lsSet('mut:q:' + S.user.id, JSON.stringify(q3)); toast(e.message, 'err'); }
        else if (verbose) toast('Belum terkirim — akan dicoba lagi otomatis.', 'err');
        return false;
      });
    });
  }, Promise.resolve(true)).then(function (ok) {
    sending = false; if (S.home && ok) { cSet('home', S.home); }
    if (kirimUlang) setTimeout(flushPending, 600);
    if (S.path === '/beranda' && S.nav) { try { var ban = document.getElementById('antrBan'); if (ban && !Object.keys(queueGet()).length) ban.remove(); } catch (x) { } }
    return ok;
  });
}
function bannerAntrean() { // pemberitahuan jelas bila ada isian yang masih menunggu terkirim
  var n = 0; try { n = Object.keys(queueGet()).length; } catch (e) { }
  if (!n) return '';
  return '<div class="card" id="antrBan" style="border-color:var(--or-t);background:var(--orS,#FFF7ED)"><div class="row sp"><div class="grow"><b>' + n + ' isian belum terkirim ke server</b><div class="sm mut">Tersimpan aman di HP ini dan dicoba lagi otomatis. Jangan keluar dari akun sebelum terkirim.</div></div><button class="btn sm" onclick="kirimSekarang(this)">Kirim sekarang</button></div></div>';
}
function bannerIngat() { /* pengingat lembut di Beranda kader/naqib: hari ini / kemarin belum tercatat */
  var h = S.home, u = S.user; if (!h || !u || u.peran === 'Admin') return '';
  var t = h.tanggal, q = {}; try { q = queueGet(); } catch (e) { }
  var jam = new Date(Date.now() + 7 * 3600000).getUTCHours(), out = '';
  var kemBlm = !h.kemarin && !q[addD(t, -1)] && (S.cfg.batas_koreksi || 0) >= 1 && !!h.daftar && h.daftar <= addD(t, -1);
  var hrBlm = !h.hari_ini && !q[t];
  if (kemBlm) out += '<div class="card" style="border-color:var(--or-t);background:var(--orS,#FFF7ED)"><div class="row sp"><div class="grow"><b>Amalan kemarin belum tercatat</b><div class="sm mut">' + hari3(addD(t, -1)) + ', ' + tglPendek(addD(t, -1)) + ' — masih bisa dilengkapi sekarang.</div></div><button class="btn sm pri" onclick="S.dayTab=\'kemarin\';go(\'/isi\')">Isi kemarin</button></div></div>';
  if (hrBlm) out += '<div class="card" style="border-color:var(--or-t);background:var(--orS,#FFF7ED)"><div class="row sp"><div class="grow"><b>Amalan hari ini belum tercatat</b><div class="sm mut">' + (jam >= 20 ? 'Hari hampir berakhir. Luangkan satu menit untuk mencatatnya.' : 'Catat sekarang, atau nanti setelah beramal. Cukup satu menit.') + '</div></div><button class="btn sm pri" onclick="go(\'/isi\')">Isi sekarang</button></div></div>';
  return out;
}
function kirimSekarang(b) { btnBusy(b, true, ''); kirimAntrean(true).then(function (ok) { btnBusy(b, false); if (ok) toast('Terkirim ke server', 'ok'); if (S.path === '/beranda') draw(); }); }
function flushPending() { if (S.token && S.user && Object.keys(queueGet()).length) kirimAntrean(false); }
window.addEventListener('online', function () { flushPending(); });
setInterval(function () { flushPending(); }, 20000); // coba lagi tiap 20 detik selama masih ada isian yang menunggu

/* ============================================================
 * RIWAYAT
 * ============================================================ */
var RP = { p: 'bulan', g: 'harian' };
function viewRiwayat() {
  $('#view').innerHTML = skel(4);
  swr('riw:' + RP.p, 'riwayat', { periode: RP.p }, paintRiwayat, 45000);
}
function setRp(p) { RP.p = p; viewRiwayat(); }
function setRg(g) { RP.g = g; var c = cGet('riw:' + RP.p); if (c) paintRiwayat(c.d); }
function paintRiwayat(d) {
  RJK = (d.kader || {}).jenis_kelamin || '';
  if (S.path.indexOf('/riwayat') !== 0) return;
  var st = d.stat, ser = d[RP.g === 'harian' ? 'harian' : (RP.g === 'mingguan' ? 'mingguan' : 'bulanan')], lbl = RP.g === 'bulanan' ? function (t) { return BLN[+t.slice(5, 7) - 1].slice(0, 3); } : (RP.g === 'mingguan' ? function (t) { return tglPendek(t); } : function (t) { return RP.p === 'pekan' ? hari3(t) : +t.slice(8); });
  var html = '<div class="stack anim"><div class="card hl"><div class="eyebrow">Evaluasi Ruhaniyah</div><h1 class="h1" style="margin-top:4px">Muhasabah & Istiqomah</h1><p class="sm mut">Perjalanan komitmen ibadah harian Anda</p></div>';
  if (!d.kader || !d.kader.id || !S.user || d.kader.id === S.user.id) html += '<div id="rwx">' + (S.sm ? rwxHtml(S.sm) : '') + '</div>'; rwMark = S.sm ? JSON.stringify(S.sm) : '';
  html += '<div class="seg or">' + [['pekan', 'Pekan Ini'], ['bulan', BLN[+d.periode.to.slice(5, 7) - 1] + ' ' + d.periode.to.slice(0, 4)], ['semua', 'Semua']].map(function (x) { return '<button class="' + (RP.p === x[0] ? 'on' : '') + '" onclick="setRp(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>';
  html += '<div class="grid2"><div class="card"><div class="row sp wrap g4"><span class="mut b" style="font-size:11px;white-space:nowrap;text-transform:uppercase;letter-spacing:.03em">Hari Target Tercapai</span><span class="badge em">🌟</span></div><div class="stat" style="margin-top:6px"><span class="cu" data-to="' + st.target_penuh + '">0</span><small class="mut" style="font-size:14px"> /' + st.hari_terisi + ' Hari</small></div></div>' +
    '<div class="card"><div class="row sp wrap g4"><span class="mut b" style="font-size:11px;white-space:nowrap;text-transform:uppercase;letter-spacing:.03em">Keaktifan Isi</span><span class="badge or">' + st.keaktifan + '%</span></div><div class="stat" style="margin-top:6px"><span class="cu" data-to="' + st.hari_terisi + '">0</span><small class="mut" style="font-size:14px"> /' + st.hari_periode + ' Hari</small></div></div></div>';
  if (st.hari_terisi) html += '<div class="card"><div class="row sp"><b>' + ic('star', '') + ' Paling Konsisten</b><span class="sm" style="color:var(--em);font-weight:700">Pencapaian Tertinggi</span></div><div class="grid2" style="margin-top:10px">' + d.konsisten.map(function (k) { return '<div style="padding:12px;border-radius:12px;background:var(--card2)"><div class="sm mut">' + esc(k[0]) + '</div><div class="stat" style="font-size:22px;color:var(--em)">' + k[1] + '%</div></div>'; }).join('') + '</div></div>';
  html += '<button class="lnk" onclick="S.cetakDari=\'riwayat\';S.cp=null;go(\'/cetak\')"><span class="ico or">' + ic('file') + '</span><span class="grow"><b>Cetak Rekap ' + (RP.p === 'pekan' ? 'Pekanan' : 'Bulanan') + '</b><br><span class="sm mut">Kop resmi DPD PKS Tanah Datar</span></span><span class="badge or">PDF</span></button>';
  html += '<div class="card"><div class="row sp wrap"><b>Tren Ketercapaian Target</b><span class="seg" style="padding:3px;gap:2px">' + [['harian', 'Harian'], ['mingguan', 'Pekan'], ['bulanan', 'Bulan']].map(function (g) { return '<button class="' + (RP.g === g[0] ? 'on' : '') + '" style="padding:5px 10px;font-size:12px" onclick="setRg(\'' + g[0] + '\')">' + g[1] + '</button>'; }).join('') + '</span></div><div style="margin-top:8px">' + lineChart(ser, { label: lbl }) + '</div></div>';
  html += '<div class="card"><div class="row sp"><b>Ketercapaian per Amalan</b><span class="sm mut">Rata-rata periode</span></div><div style="margin-top:6px">' + d.amalan.map(function (a) { return '<div class="bl"><span class="nm">' + esc(a[0]) + '</span>' + bar(a[1], barCls(a[1])) + '<span class="v">' + a[1] + '%</span></div>'; }).join('') + '</div></div>';
  html += '<div class="sec"><h2>Riwayat Harian</h2><span>Terakhir diperbarui</span></div><div class="stack">';
  if (!d.daftar.length) html += '<div class="empty card">' + ic('cal') + '<p class="b" style="margin-top:6px">Belum ada isian pada periode ini</p></div>';
  d.daftar.forEach(function (l) {
    var ring = []; if (l.tilawah) ring.push('Tilawah ' + l.tilawah + ' Lembar'); if (l.subuh) ring.push(RJK === 'Perempuan' ? 'Subuh Tepat Waktu' : 'Subuh Masjid'); if (l.puasa) ring.push('Puasa Sunnah'); if (l.qiyamul) ring.push('Tahajjud'); if (l.olahraga) ring.push('Olahraga ' + l.olahraga + ' mnt');
    html += '<div class="item" onclick="sheetHari(' + jstr(l) + ')" role="button" tabindex="0"><div class="date"><b>' + ('0' + +l.tanggal.slice(8)).slice(-2) + '</b><span>' + l.hari.slice(0, 3).toUpperCase() + '</span></div><div class="grow"><b class="cut" style="display:block">' + tglPanjang(l.tanggal) + '</b><span class="sm mut cut" style="display:block">' + (l.udzur ? 'Udzur ' + udzNama(udzJ(l)).toLowerCase() + ' • ' : '') + esc(ring.join(', ') || 'Tidak ada amalan tercatat') + '</span></div><div style="text-align:right">' + targetBadge(l.target) + '</div></div>';
  });
  html += '</div><div class="quote"><i>"Amalan yang paling dicintai Allah adalah yang terus-menerus dikerjakan walaupun sedikit." (HR. Bukhari & Muslim)</i></div></div>';
  $('#view').innerHTML = html;
  fxRiwayat();
}
function targetBadge(t) { if (!t || !t.total) return '<span class="badge bl">Udzur</span>'; return t.ok ? '<span class="badge em">✓ Target penuh</span>' : '<span class="badge">' + t.n + '/' + t.total + ' target</span>'; }
function udzurNaqib(d) {
  if (!d.udzur || !d.udzur.length) return '';
  var h = '<div class="sec"><h2 class="sm mut" style="font-size:12px;letter-spacing:.06em;text-transform:uppercase">Sedang Berudzur</h2><span>' + d.udzur_total + ' kader</span></div><div class="stack">';
  d.udzur.forEach(function (k) {
    var msg = 'Assalamu\'alaikum ' + namaDepan(k.nama) + ', kami mendoakan semoga segera pulih/lancar urusannya. Kabari kami bila ada yang bisa dibantu ya. 🌿';
    h += '<div class="kc' + (k.lewat ? ' alert' : '') + '"><div class="row"><span class="av" style="background:' + (k.lewat ? 'var(--rose-s);color:var(--rose)' : 'var(--blue-s);color:#4F6BED') + '">' + esc(inisial(k.nama)) + '</span><div class="grow"><b>' + esc(k.nama) + '</b><div class="sm mut">' + esc(udzNama(k.jenis)) + (k.cat ? ' (' + esc(k.cat) + ')' : '') + (k.liqo ? ' • Usrah ' + esc(k.liqo) : '') + '</div><div class="sm b" style="color:' + (k.lewat ? 'var(--rose)' : 'var(--tx)') + '">' + (k.hari >= 16 ? '16+' : k.hari) + ' hari berturut-turut' + (k.lewat ? ' • perlu ditindaklanjuti' : '') + '</div></div><a class="btn sm em" target="_blank" rel="noopener" href="' + esc(waLink(k.no_wa, msg)) + '">' + ic('send') + ' Sapa</a></div></div>';
  });
  return h + '</div>';
}
function sheetHari(l) {
  var rows = [[RJK === 'Perempuan' ? 'Shalat fardhu tepat waktu' : 'Shalat fardhu berjamaah di masjid', popc(l.mask || 0) || l.shalat + ' / 5 waktu'], [RJK === 'Perempuan' ? 'Subuh tepat waktu' : 'Subuh di masjid', l.subuh ? 'Ya' : 'Tidak'], ['Tilawah', l.tilawah + ' lembar'], ['Al-Ma\'tsurat', l.matsurat + ' / 2 sesi'], ['Puasa sunnah', l.puasa ? 'Ya' : 'Tidak'], ['Ziyadah Al-Qur\'an', l.zs ? ziTeks(l) : (l.ziyadah || 0) + ' ayat'], ['Tahajjud', l.qiyamul ? 'Ya' : 'Tidak'], ['Shalat dhuha', l.dhuha ? 'Ya' : 'Tidak'], ['Olahraga', l.olahraga + ' menit'], ['Materi KKAP', l.kkap || '-']];
  if (l.udzur) rows.unshift(['Keterangan', 'Udzur ' + udzNama(udzJ(l)).toLowerCase() + (l.udzur_cat ? ' (' + l.udzur_cat + ')' : '') + ' — keringanan']);
  if (typeof rows[0][1] === 'number') rows[0][1] = rows[0][1] + ' / 5 waktu';
  modal('<div class="row sp"><div><h2 class="h2">' + tglPanjang(l.tanggal) + '</h2><span class="sm mut">' + l.hari + '</span></div>' + targetBadge(l.target) + '</div><div style="margin-top:12px">' + rows.map(function (r) { return '<div class="row sp" style="padding:9px 0;border-top:1px solid var(--line)"><span class="mut">' + r[0] + '</span><b style="text-align:right">' + esc(r[1]) + '</b></div>'; }).join('') + '</div><button class="btn blk" style="margin-top:12px" onclick="closeModal()">Tutup</button>');
}

/* ============================================================
 * AKUN
 * ============================================================ */
var NAGARI = {'Batipuh': ['Andaleh', 'Batipuh Ateh', 'Batipuh Baruh', 'Bungo Tanjung', 'Gunung Rajo', 'Pitalah', 'Sabu', 'Tanjung Barulak'], 'Batipuh Selatan': ['Batu Taba', 'Guguak Malalo', 'Padang Laweh Malalo', 'Sumpur'], 'Lima Kaum': ['Baringin', 'Cubadak', 'Labuah', 'Limo Kaum', 'Parambahan'], 'Lintau Buo': ['Buo', 'Pangian', 'Taluak', 'Tigo Jangko'], 'Lintau Buo Utara': ['Balai Tangah', 'Batu Bulek', 'Lubuak Jantan', 'Tanjuang Bonai', 'Tapi Selo'], 'Padang Ganting': ['Atar', 'Padang Ganting'], 'Pariangan': ['Batu Basa', 'Pariangan', 'Sawah Tangah', 'Simabur', 'Sungai Jambu', 'Tabek'], 'Rambatan': ['Balimbing', 'III Koto', 'Padang Magek', 'Rambatan', 'Simawang'], 'Salimpaung': ['Lawang Mandahiling', 'Salimpaung', 'Situmbuk', 'Sumanik', 'Supayang', 'Tabek Patah'], 'Sungai Tarab': ['Gurun', 'Koto Baru', 'Koto Tuo', 'Kumango', 'Padang Laweh', 'Pasie Laweh', 'Rao Rao', 'Simpuruik', 'Sungai Tarab', 'Talang Tangah'], 'Sungayang': ['Andaleh Barung Bukik', 'Minang Kabau', 'Sungai Patai', 'Sungayang', 'Tanjung'], 'Tanjung Baru': ['Barulak', 'Tanjung Alam'], 'Tanjung Emas': ['Koto Tangah', 'Pagaruyung', 'Saruaso', 'Tanjung Barulak'], 'X Koto': ['Aie Angek', 'Jaho', 'Koto Baru', 'Koto Laweh', 'Pandai Sikek', 'Paninjauan', 'Panyalaian', 'Singgalang', 'Tambangan']};
function nagariOpsi(wil) { var a = []; if (wil && NAGARI[wil]) a = NAGARI[wil]; else Object.keys(NAGARI).forEach(function (k) { a = a.concat(NAGARI[k]); }); return '<datalist id="dl_nag">' + a.map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>'; }
function gantiDaerahForm(idSel) { var w = $('#' + idSel).value; var d = $('#dl_nag'); if (d) d.outerHTML = nagariOpsi(w); }
function daerahOpts(v) { var l = Object.keys(NAGARI); if (v && l.indexOf(v) < 0) l.unshift(v); return '<option value="">— Pilih kecamatan —</option>' + l.map(function (w) { return '<option value="' + esc(w) + '"' + (w === v ? ' selected' : '') + '>' + esc(w) + '</option>'; }).join(''); }
function sheetProfil() {
  var u = S.user;
  modal('<div class="row sp"><h2 class="h2">Daerah &amp; Kelurahan/Nagari</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div>' +
    '<p class="sm mut" style="margin-top:4px">Lengkapi alamat Anda agar rekap per daerah lebih tepat. Tidak wajib, bisa diubah kapan saja.</p>' +
    '<label class="lbl" for="p_wil">Daerah / Kecamatan</label><select class="sel" id="p_wil" onchange="gantiDaerahForm(\'p_wil\')">' + daerahOpts(u.wilayah || '') + '</select>' +
    '<label class="lbl" for="p_nag">Kelurahan / Nagari</label><input class="inp" id="p_nag" list="dl_nag" maxlength="60" autocomplete="off" placeholder="Pilih dari daftar atau ketik" value="' + esc(u.nagari || '') + '">' + nagariOpsi(u.wilayah || '') +
    '<div class="err" id="perr"></div><div class="row" style="margin-top:12px"><button class="btn grow" onclick="closeModal()">Batal</button><button class="btn pri grow" id="psv" onclick="simpanProfil()">Simpan</button></div>');
}
function simpanProfil() {
  var b = $('#psv'); btnBusy(b, true, 'Menyimpan…');
  call('profilSimpan', { wilayah: $('#p_wil').value, nagari: $('#p_nag').value }, { retry: false }).then(function (r) {
    r.user.foto = (S.user || {}).foto || ''; S.user = r.user; setAmalanJK(S.user && S.user.jenis_kelamin); saveSess(); if (S.home) S.home.user = r.user; closeModal(); toast('Data alamat disimpan', 'ok'); chrome(); draw();
  }).catch(function (e) { btnBusy(b, false); $('#perr').textContent = e.message; });
}
function bannerProfil() {
  var u = S.user; if (!u || u.peran === 'Admin' || (u.wilayah && u.nagari) || S.hideProf) return '';
  return '<div class="card" style="background:var(--blue-s);border-color:transparent"><div class="row" style="align-items:flex-start"><span class="ico bl">' + ic('building') + '</span><div class="grow"><b>Lengkapi alamat Anda</b><div class="sm mut" style="margin-top:2px">Pilih ' + (u.wilayah ? '' : 'daerah dan ') + 'kelurahan/nagari agar rekap daerah akurat.</div><div class="row g8" style="margin-top:8px"><button class="btn sm pri" onclick="sheetProfil()">Lengkapi</button><button class="btn sm" onclick="S.hideProf=1;draw()">Nanti</button></div></div></div></div>';
}
function simpanFoto(d) {
  call('fotoSimpan', { foto: d }, { retry: false }).then(function (r) {
    S.user.foto = r.foto || ''; if (S.home && S.home.user) S.home.user.foto = S.user.foto; saveSess(); chrome && chrome(); viewAkun(); toast(r.foto ? 'Foto profil diperbarui' : 'Foto profil dihapus', 'ok');
  }).catch(function (e) { var el = $('#foto_err'); if (el) el.textContent = e.message; });
}
function pilihFoto(inp) {
  var f = inp.files && inp.files[0], er = $('#foto_err'); if (!f) return; er.textContent = '';
  if (!/^image\//.test(f.type)) { er.textContent = 'File harus berupa gambar.'; return; }
  if (f.size > 12 * 1024 * 1024) { er.textContent = 'Ukuran file terlalu besar (maksimal 12 MB).'; return; }
  var url = URL.createObjectURL(f), im = new Image();
  im.onload = function () {
    var d = '', Z = 192;
    for (var t = 0; t < 5 && (!d || d.length > 28000); t++) {
      var cv = document.createElement('canvas'); cv.width = cv.height = Z; var sd = Math.min(im.width, im.height), sx = (im.width - sd) / 2, sy = (im.height - sd) / 2;
      var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, Z, Z); x.drawImage(im, sx, sy, sd, sd, 0, 0, Z, Z);
      d = cv.toDataURL('image/jpeg', 0.85 - t * 0.1); Z = Math.round(Z * 0.85);
    }
    URL.revokeObjectURL(url);
    if (d.length > 29000) { er.textContent = 'Foto terlalu rumit. Pilih foto lain.'; return; }
    simpanFoto(d);
  };
  im.onerror = function () { URL.revokeObjectURL(url); er.textContent = 'Gambar tidak dapat dibaca.'; }; im.src = url;
}
function hapusFoto() { simpanFoto(''); }
function viewAkun() {
  var u = S.user, dark = document.documentElement.getAttribute('data-theme') === 'dark';
  $('#view').innerHTML = '<div class="stack"><div class="card"><div class="row" style="gap:14px"><div class="av" style="width:64px;height:64px;font-size:22px;position:relative" onclick="$(\'#foto_file\').click()" role="button" aria-label="Ubah foto">' + avatarHtml(u) + '</div><div class="grow"><h1 class="h2">' + esc(u.nama) + '</h1><div class="sm mut">' + esc(u.id) + ' • ' + esc(u.wilayah || 'Daerah belum diisi') + (u.nagari ? ' • ' + esc(u.nagari) : '') + '</div><div class="row g4 wrap" style="margin-top:6px"><span class="badge or">' + (u.peran === 'Naqib' ? 'Naqib/Naqibah' : esc(u.peran)) + '</span><span class="badge em">' + esc(u.level || 'Muntasib') + '</span>' + (u.liqo ? '<span class="badge bl">Liqo Usrah ' + esc(u.liqo) + '</span>' : '') + '</div></div></div>' +
    '<input type="file" id="foto_file" accept="image/*" style="display:none" onchange="pilihFoto(this)"><div class="row g8" style="margin-top:12px"><button class="btn sm grow" onclick="$(\'#foto_file\').click()">' + ic('plus') + ' ' + (u.foto ? 'Ganti Foto' : 'Unggah Foto') + '</button>' + (u.foto ? '<button class="btn sm" onclick="hapusFoto()">Hapus Foto</button>' : '') + '</div><div class="err" id="foto_err" style="min-height:0;margin-top:6px"></div></div>' +
    (u.peran === 'Admin' ? '' : '<button class="lnk" onclick="sheetProfil()"><span class="ico">' + ic('building') + '</span><span class="grow"><b>Daerah &amp; Kelurahan/Nagari</b><br><span class="sm mut">' + (u.wilayah ? esc(u.wilayah) + (u.nagari ? ' • ' + esc(u.nagari) : ' • nagari belum diisi') : 'Belum diisi — lengkapi sekarang') + '</span></span>' + ic('chev') + '</button>') +
    '<button class="lnk" onclick="sheetGantiPin(false)"><span class="ico or">' + ic('key') + '</span><span class="grow"><b>Ganti PIN</b><br><span class="sm mut">Perbarui PIN masuk Anda</span></span>' + ic('chev') + '</button>' +
    '<button class="lnk" onclick="toggleTheme()"><span class="ico bl">' + ic(dark ? 'sun' : 'moon') + '</span><span class="grow"><b>Mode ' + (dark ? 'Terang' : 'Gelap') + '</b><br><span class="sm mut">Nyaman dipakai saat malam hari</span></span>' + ic('chev') + '</button>' +
    (u.peran === 'Admin' ? '' : '<button class="lnk" onclick="S.cetakDari=\'riwayat\';S.cp=null;go(\'/cetak\')"><span class="ico">' + ic('file') + '</span><span class="grow"><b>Cetak Rekap PDF</b><br><span class="sm mut">Rekap amalan pribadi' + (u.peran !== 'Kader' ? ' & binaan' : '') + '</span></span>' + ic('chev') + '</button>') +
    '<button class="lnk" onclick="if(confirm(Object.keys(queueGet()).length?\'Ada isian yang BELUM terkirim ke server. Keluar sekarang? (isian tetap tersimpan di HP ini dan akan dikirim saat Anda masuk lagi)\':\'Keluar dari aplikasi?\'))logout()"><span class="ico" style="background:var(--rose-s);color:var(--rose)">' + ic('logout') + '</span><span class="grow"><b style="color:var(--rose)">Keluar</b></span></button>' +
    '<p class="sm mut" style="text-align:center;margin-top:16px">Mutaba\'ah Amalan Yaumi PKS Tanah Datar • v2.0</p></div>';
}

/* ============================================================
 * WILAYAH / BINAAN (Naqib & Admin)
 * ============================================================ */
var WF = { kec: '' };
function viewWilayah() { $('#view').innerHTML = skel(4); swr('wilayah', 'wilayah', {}, paintWilayah, 30000); }
function paintWilayah(d) {
  if (S.path.indexOf('/daerah') !== 0) return;
  var adm = S.user.peran === 'Admin', ls = d.liqo.filter(function (l) { return !WF.kec || (l.wilayah || 'Belum diisi') === WF.kec; });
  var html = '<div class="stack"><div class="card" style="background:var(--blue-s);border-color:transparent"><div class="row sp"><div class="row g8 wrap"><span class="badge em">' + (adm ? 'DPD PKS Tanah Datar' : 'Binaan Saya') + '</span><span class="badge or">' + BLN[+d.bulan.slice(5) - 1] + ' ' + d.bulan.slice(0, 4) + '</span></div><span style="color:var(--em)">' + ic('shield') + '</span></div><h1 class="h1" style="margin-top:8px">Monitoring ' + (adm ? 'Daerah' : 'Binaan') + '</h1><p class="sm mut">' + d.total + ' Kader terdaftar dalam ' + d.liqo_aktif + ' Liqo Usrah</p><div class="row sp sm" style="margin-top:8px"><span style="color:var(--em);font-weight:600">● Sinkronisasi realtime</span><span class="mut">Pekan ke-' + d.minggu_ke + '</span></div></div>';
  if (!adm) html += '<div class="card"><div class="row" style="gap:12px"><span class="ico">' + ic('check') + '</span><div class="grow"><div class="mut b" style="font-size:11px;white-space:nowrap;text-transform:uppercase;letter-spacing:.03em">Partisipasi Hari Ini</div><div class="row g8"><span class="stat">' + d.persen + '%</span><span class="mut">(' + d.hari_ini + '/' + d.total + ' Kader)</span></div></div><span class="badge ' + (d.delta >= 0 ? 'em' : 'rose') + '">' + (d.delta >= 0 ? '↗ +' : '↘ ') + d.delta + '%</span></div></div>';
  if (!adm) html += '<div class="grid2"><div class="card"><div class="mut b" style="font-size:11px;white-space:nowrap;text-transform:uppercase;letter-spacing:.03em">Hari Target Tercapai</div><div class="stat" style="margin:4px 0">' + d.target_rata + '%</div><span class="badge am">dari hari yang diisi</span></div><div class="card"><div class="mut b" style="font-size:11px;white-space:nowrap;text-transform:uppercase;letter-spacing:.03em">Liqo Usrah Aktif</div><div class="stat" style="margin:4px 0">' + d.liqo_aktif + '</div><span class="badge bl">Terpantau</span></div></div>';
  if (!adm) html += kartuBelum(d);
  if (!adm) html += '<button class="btn pri blk" onclick="formBinaan(\'baru\')">' + ic('plus') + ' Tambah Liqo Usrah</button><button class="btn blk" style="margin-top:8px" onclick="formBinaan()">' + ic('users') + ' Tambah Anggota ke Liqo yang Ada</button>';
  if (!adm) html += kartuLiqoSaya(d);
  if (!adm) html += '<button class="btn blue blk" onclick="KL.tab=\'kader\';go(\'/kelola\')">' + ic('users') + ' Kelola Binaan Saya (Tambah / Impor / Unduh)</button>';
  if (!adm) html += '<div class="grid2"><button class="btn" onclick="kirimPengingatUmum()">' + ic('send') + ' Pengingat</button><button class="btn pri" onclick="S.cetakDari=\'daerah\';S.cp={cakupan:\'' + (adm ? 'semua' : 'binaan') + '\',periode:\'bulan\',grafik:1,kkap:1,detail:1};go(\'/cetak\')">' + ic('file') + ' Cetak PDF ' + (adm ? 'DPD' : 'Binaan') + '</button></div>';
  if (adm && ls.length) html += performaLiqo(ls);
  html += udzurNaqib(d);
  html += '<div class="sec"><h2 class="sm mut" style="font-size:12px;letter-spacing:.06em;text-transform:uppercase">Rekap Kelompok Usrah</h2><span>' + ls.length + ' dari ' + d.liqo.length + ' Usrah</span></div>';
  if (adm && d.kecamatan.length > 1) html += '<div class="chips"><button class="chip ' + (!WF.kec ? 'on' : '') + '" onclick="WF.kec=\'\';paintWilayah(cGet(\'wilayah\').d)">Semua Usrah</button>' + d.kecamatan.map(function (k) { return '<button class="chip ' + (WF.kec === k.nama ? 'on' : '') + '" onclick="WF.kec=' + jstr(k.nama) + ';paintWilayah(cGet(\'wilayah\').d)">' + esc(k.nama) + '</button>'; }).join('') + '</div>';
  html += '<div class="stack">';
  ls.forEach(function (l) {
    var tag = l.lengkap ? '<span class="badge em">★ 100% Konsisten</span>' : (l.perlu ? '<span class="badge rose">⚑ Perlu Dampingan</span>' : '');
    html += '<div class="kc"><div class="row" style="align-items:flex-start"><span class="av" style="background:var(--or-s);color:var(--or)">' + esc(inisial(l.nama)) + '</span><div class="grow"><b>Liqo Usrah ' + esc(l.nama) + '</b><div class="sm mut">' + esc(l.naqib || '—') + ' • ' + esc(l.wilayah || 'Daerah belum diisi') + '</div></div>' + tag + '</div>' +
      '<div class="row sp" style="margin-top:12px;padding:10px;border-radius:12px;background:var(--card2)"><div><div class="sm mut">Pengisian Hari Ini</div><b style="font-size:16px;color:' + (l.perlu ? 'var(--rose)' : 'var(--tx)') + '">' + l.hari_ini + '/' + l.total + ' Kader</b> <span class="mut sm">(' + pct(l.total ? l.hari_ini / l.total * 100 : 0) + '%)</span></div><div style="text-align:right"><div class="sm mut">Hari Target Tercapai</div><b style="font-size:16px">' + l.target + '%</b></div></div>' +
      '<div class="row sp sm" style="margin-top:10px">' + (l.kosong3 ? '<span style="color:var(--rose);font-weight:600">' + ic('alert', '') + ' ' + l.kosong3 + ' Kader nihil > 2 hari</span>' : '<span class="mut">' + ic('clock', '') + ' ' + (l.terakhir ? 'Terakhir input: ' + esc(l.terakhir) : 'Belum ada input hari ini') + '</span>') + '<button style="color:var(--or-t);font-weight:700" onclick="go(\'/liqo/' + encodeURIComponent(l.nama) + '\')">Detail Kader ›</button></div></div>';
  });
  html += '</div>';
  if (d.pengumuman) html += '<div class="card em"><b>' + ic('mosque', '') + ' Pengumuman</b><p class="sm" style="margin-top:6px;color:var(--tx2)">' + esc(d.pengumuman) + '</p></div>';
  $('#view').innerHTML = html + '</div>';
}
var PL = { semua: false };
function performaLiqo(ls) { /* Admin: capaian pengisian bulan ini, dibandingkan antar Liqo Usrah (mengikuti filter daerah di bawahnya) */
  var urut = ls.filter(function (l) { return l.total > 0 && l.nama !== '—'; }).slice().sort(function (a, b) { return (b.persen - a.persen) || (b.target - a.target) || (a.nama < b.nama ? -1 : 1); });
  if (!urut.length) return '';
  var tampil = PL.semua ? urut : urut.slice(0, 10);
  return '<div class="card"><div class="row sp"><div><b>Performa Antar Liqo Usrah</b><div class="sm mut">Capaian pengisian bulan ini' + (WF.kec ? ' • ' + esc(WF.kec) : '') + '</div></div><span style="color:var(--mut)">' + ic('chart') + '</span></div><div style="margin-top:8px">' +
    tampil.map(function (l) { return '<div style="padding:6px 0;cursor:pointer" onclick="go(\'/liqo/' + encodeURIComponent(l.nama) + '\')"><div class="row sp sm" style="margin-bottom:4px"><b class="cut">● ' + esc(l.nama) + ' <span class="mut" style="font-weight:500">(' + l.total + ' kader)</span></b><span><b>' + l.persen + '%</b> <span class="mut">(Target ' + l.target + '%)</span></span></div>' + bar(l.persen, barCls(l.persen)) + '</div>'; }).join('') + '</div>' +
    (urut.length > 10 ? '<button class="btn sm blk" style="margin-top:8px" onclick="PL.semua=!PL.semua;paintWilayah(cGet(\'wilayah\').d)">' + (PL.semua ? 'Tampilkan 10 teratas' : 'Tampilkan semua ' + urut.length + ' Liqo Usrah') + '</button>' : '') + '</div>';
}
/* Naqib: binaan yang belum mengisi hari ini, tombol WhatsApp per orang + satu pesan untuk grup */
function kartuBelum(d) {
  var b = d.belum || []; if (!b.length) return d.total ? '<div class="card em"><b>' + ic('check', '') + ' Alhamdulillah, semua binaan sudah mengisi hari ini</b></div>' : '';
  var tampil = b.slice(0, 15), grup = 'https://wa.me/?text=' + encodeURIComponent('Assalamu\'alaikum warahmatullahi wabarakatuh. Pengingat: mohon isi Mutaba\'ah Amalan Yaumi hari ini bagi: ' + b.map(function (k) { return namaDepan(k.nama); }).join(', ') + '. Barakallahu fiikum. 🌿');
  return '<div class="card"><div class="row sp"><div><b>Belum Mengisi Hari Ini</b><div class="sm mut">' + b.length + ' dari ' + d.total + ' binaan</div></div><span class="badge rose">' + b.length + '</span></div><div style="margin-top:8px">' +
    tampil.map(function (k) { var msg = 'Assalamu\'alaikum ' + namaDepan(k.nama) + ', mohon isi Mutaba\'ah Amalan Yaumi hari ini ya. Semoga istiqomah. 🌿'; return '<div class="row sp" style="padding:8px 0;border-top:1px solid var(--line)"><div class="grow" style="min-width:0"><b class="cut" style="display:block">' + esc(k.nama) + '</b><span class="sm ' + (k.kosong >= 2 ? '" style="color:var(--rose);font-weight:600' : 'mut') + '">' + (k.kosong >= 2 ? 'Belum mengisi ' + k.kosong + ' hari berturut-turut' : esc(k.liqo || 'Belum mengisi hari ini')) + '</span></div><a class="btn sm em" target="_blank" rel="noopener" href="' + esc(waLink(k.no_wa, msg)) + '">' + ic('send') + ' Ingatkan</a></div>'; }).join('') + '</div>' +
    (b.length > 15 ? '<div class="sm mut" style="margin-top:6px">+ ' + (b.length - 15) + ' lainnya: lihat di Detail Kader tiap Liqo Usrah.</div>' : '') +
    '<a class="btn pri blk" target="_blank" rel="noopener" href="' + esc(grup) + '" style="margin-top:10px">' + ic('bell') + ' Pengingat ke Grup (semua yang belum)</a></div>';
}
function kirimPengingatUmum() { bukaUrl('https://wa.me/?text=' + encodeURIComponent('Assalamu\'alaikum, mohon isi Mutaba\'ah Amalan Yaumi hari ini ya. Barakallahu fiikum. 🌿')); }

/* ── Detail Liqo Usrah ── */
var LF = 'semua';
function viewLiqo(nama) { $('#view').innerHTML = skel(4); swr('liqo:' + nama, 'liqoDetail', { liqo: nama }, paintLiqo, 20000); }
function paintLiqo(d) {
  if (S.path.indexOf('/liqo/') !== 0) return;
  var belum = d.kader.filter(function (k) { return !k.sudah_hari_ini; }), perlu = d.kader.filter(function (k) { return k.kosong >= 2; });
  var list = d.kader.filter(function (k) { return LF === 'semua' ? 1 : (LF === 'belum' ? !k.sudah_hari_ini : k.kosong >= 2); });
  var html = '<div class="stack"><button class="btn sm" style="align-self:flex-start" onclick="go(\'/daerah\')">' + ic('back') + ' Kembali</button>';
  html += '<div class="card hl"><div class="row sp"><span class="badge or">' + ic('users', '') + ' ' + esc(d.wilayah) + '</span><button class="btn sm blue" onclick="S.cetakDari=\'daerah\';S.cp={cakupan:\'binaan\',periode:\'bulan\',liqo:' + jstr(d.liqo) + ',grafik:1,kkap:1,detail:1};go(\'/cetak\')">' + ic('file') + ' PDF</button></div><h1 class="h1" style="margin-top:8px">Liqo Usrah ' + esc(d.liqo) + '</h1><div class="sm mut">Naqib: ' + esc(d.naqib || '—') + ' • ' + esc(d.jadwal.trim()) + '</div>' +
    '<div class="grid2" style="margin-top:12px"><div class="row" style="padding:10px;border-radius:12px;background:var(--blue-s)">' + ring(d.persen, 56, '') .replace('width="104" height="104"', 'width="64" height="64"').replace('class="ring"', 'class="ring" style="width:64px;height:64px"') + '<div><div class="sm mut">Hari Ini Terisi</div><b style="font-size:20px">' + d.hari_ini + '</b><span class="mut"> /' + d.total + '</span></div></div><div style="padding:10px;border-radius:12px;background:var(--blue-s)"><div class="sm mut">Hari Target Tercapai</div><div class="stat">' + d.rata_target + '%</div></div></div></div>';
  html += '<div class="card"><div class="row sp"><b>Tren Keaktifan Sepekan</b><span class="sm mut">Senin–Ahad</span></div><div style="margin-top:6px">' + lineChart(d.tren, { target: d.target, label: function (t) { return hari3(t); } }) + '</div></div>';
  html += '<div class="sec" style="margin-top:8px"><h2>Daftar Kader Binaan</h2><span>Total ' + d.total + ' Kader</span></div><div class="chips">' + [['semua', 'Semua (' + d.total + ')'], ['belum', 'Belum Isi Hari Ini (' + belum.length + ')'], ['perlu', 'Perlu Perhatian (' + perlu.length + ')']].map(function (c) { return '<button class="chip ' + (LF === c[0] ? 'on' : '') + '" onclick="LF=\'' + c[0] + '\';paintLiqo(cGet(\'liqo:\'+' + jstr(d.liqo) + ').d)">' + c[1] + '</button>'; }).join('') + '</div><div class="stack">';
  if (!list.length) html += '<div class="empty card">' + ic('check') + '<p class="b" style="margin-top:6px">Tidak ada kader pada filter ini</p></div>';
  list.forEach(function (k) {
    var al = k.kosong >= 2, msg = 'Assalamu\'alaikum ' + namaDepan(k.nama) + ', mohon isi Mutaba\'ah Amalan Yaumi hari ini ya. Semoga istiqomah. 🌿';
    html += '<div class="kc ' + (al ? 'alert' : '') + '"><div class="row" style="align-items:flex-start"><span class="av" style="background:' + (al ? 'var(--rose-s)' : 'var(--em-s)') + ';color:' + (al ? 'var(--rose)' : 'var(--em)') + '">' + (al ? '!' : esc(inisial(k.nama))) + '</span><div class="grow"><b>' + esc(k.nama) + '</b> ' + (k.sudah_hari_ini ? '<span style="color:var(--em)">' + ic('check', '').replace('class="i ', 'style="width:16px;height:16px" class="i ') + '</span>' : '') + '<div class="row g4 wrap" style="margin-top:2px"><span class="badge ' + (k.level === 'Muntazhim' ? 'or' : 'am') + '">' + esc(k.level) + '</span><span class="sm mut">' + esc(k.wilayah) + '</span></div></div><div style="text-align:right"><span class="score">' + k.target7 + '<small>Target Penuh</small></span></div></div>' +
      '<div class="row g4 wrap" style="margin-top:10px"><span class="badge ' + (k.hari7 >= 6 ? 'em' : (k.hari7 >= 4 ? 'am' : 'rose')) + '">' + k.hari7 + ' / 7 Hari Terisi</span>' + (k.subuh7 >= 7 ? '<span class="badge em">Subuh Jamaah 100%</span>' : '') + (k.tilawah7 ? '<span class="badge am">Tilawah ' + k.tilawah7 + '/7 Hari</span>' : '') + (k.puasa7 ? '<span class="badge bl">Puasa Sunnah ' + k.puasa7 + 'x</span>' : '') + '</div>' +
      (!k.sudah_hari_ini ? '<div class="row sp" style="margin-top:10px;padding:10px;border-radius:12px;background:' + (al ? 'var(--card)' : 'var(--card2)') + '"><div class="sm">' + (al ? '<b style="color:var(--rose)">Belum mengisi ' + k.kosong + ' hari berturut-turut</b><br>' : '<b>Belum mengisi hari ini</b><br>') + '<span class="mut">Terakhir mengisi: ' + (k.terakhir ? tglPendek(k.terakhir) : '—') + '</span></div><a class="btn sm em" target="_blank" rel="noopener" href="' + esc(waLink(k.no_wa, msg)) + '">' + ic('send') + ' Ingatkan</a></div>' : '') + '</div>';
  });
  html += '</div>';
  if (belum.length) html += '<a class="btn pri blk" target="_blank" rel="noopener" href="' + esc('https://wa.me/?text=' + encodeURIComponent('Assalamu\'alaikum warahmatullahi wabarakatuh. Pengingat Liqo Usrah ' + d.liqo + ': mohon isi Mutaba\'ah Amalan Yaumi hari ini bagi: ' + belum.map(function (k) { return k.nama; }).join(', ') + '. Barakallahu fiikum. 🌿')) + '" style="margin-top:12px">' + ic('bell') + ' Broadcast Pengingat ke Grup Usrah</a>';
  $('#view').innerHTML = html + '</div>';
}

/* ============================================================
 * KELOLA (Admin): Data Kader & Akun | Pengaturan & Target
 * ============================================================ */
var KL = { tab: 'kader', q: '', f: 'semua' };
function viewKelola() {
  $('#view').innerHTML = skel(3);
  if (KL.tab === 'kader') swr('kader', 'kaderList', {}, paintKelola, 10000);
  else if (KL.tab === 'peta') muatPeta();
  else call('pengaturan').then(paintPengaturan).catch(function (e) { toast(e.message, 'err'); });
}
function kelolaHead() {
  if (S.user.peran !== 'Admin') return '<div class="row sp"><button class="btn sm" onclick="go(\'/daerah\')">' + ic('back') + ' Kembali</button><b>Kelola Binaan Saya</b></div>';
  return '<div class="seg"><button class="' + (KL.tab === 'kader' ? 'on' : '') + '" onclick="KL.tab=\'kader\';viewKelola()">Data Kader & Akun</button><button class="' + (KL.tab === 'set' ? 'on' : '') + '" onclick="KL.tab=\'set\';viewKelola()">Pengaturan & Target</button><button class="' + (KL.tab === 'peta' ? 'on' : '') + '" onclick="KL.tab=\'peta\';viewKelola()">Peta</button></div>';
}
/* ── Peta sebaran kader (Admin): ringkasan per daerah/nagari + peta Leaflet/OpenStreetMap ── */
var PT = { map: null };
function muatLeaflet(cb) {
  if (window.L && window.L.map) return cb(true);
  if (window._lfq) return window._lfq.push(cb);
  window._lfq = [cb]; var fin = function (v) { var q = window._lfq || []; window._lfq = null; q.forEach(function (f) { f(v); }); };
  try {
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
    var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; s.onload = function () { fin(!!window.L); }; s.onerror = function () { fin(false); }; document.head.appendChild(s);
  } catch (e) { fin(false); }
}
function muatPeta(ulang) {
  $('#view').innerHTML = '<div class="stack">' + kelolaHead() + '<div class="card"><p class="sm mut">Menyiapkan peta dan mencari koordinat daerah…</p></div></div>';
  call('petaSebaran', ulang ? { ulang: true } : {}, { retry: false }).then(paintPeta).catch(function (e) { toast(e.message, 'err'); });
}
function paintPeta(d) {
  if (S.path.indexOf('/kelola') !== 0 || KL.tab !== 'peta') return;
  var berlokasi = d.titik.filter(function (x) { return typeof x.lat === 'number'; }), sudah = d.total - d.tanpa_daerah, mx = d.kecamatan.length ? d.kecamatan[0].n : 1;
  var h = '<div class="stack">' + kelolaHead() +
    '<div class="grid2"><div class="card"><div class="sm mut">Kader aktif</div><div style="font-size:24px;font-weight:800">' + d.total + '</div></div><div class="card"><div class="sm mut">Sudah isi daerah</div><div style="font-size:24px;font-weight:800;color:var(--em)">' + sudah + '</div><div class="sm mut">' + (d.total ? Math.round(sudah / d.total * 100) : 0) + '%</div></div></div>' +
    (d.tanpa_daerah ? '<div class="card" style="background:var(--am-s)"><span class="sm">' + ic('alert', '') + ' <b>' + d.tanpa_daerah + ' kader</b> belum mengisi daerah/nagari, sehingga belum tampil di peta. Minta mereka mengisinya lewat banner "Lengkapi alamat Anda" di Beranda.</span></div>' : '') +
    '<div class="card"><div class="row sp"><h2 class="t-md">Peta Sebaran</h2><button class="btn sm" id="pt_ulang">Muat ulang</button></div><div id="pt_map" style="height:340px;border-radius:12px;margin-top:10px;background:var(--card2);display:flex;align-items:center;justify-content:center"><span class="sm mut">Memuat peta…</span></div>' +
    '<p class="sm mut" style="margin-top:8px">Satu lingkaran = satu nagari (ukuran sesuai jumlah kader). Lokasi dihitung dari nama daerah/nagari, bukan alamat rumah, sehingga bersifat perkiraan dan tidak menampilkan nama kader.' + (d.tertunda ? ' <b>' + d.tertunda + ' lokasi masih dicari</b>, tekan Muat ulang.' : '') + '</p></div>' +
    '<div class="card"><h2 class="t-md">Per Daerah / Kecamatan</h2>' + (d.kecamatan.length ? d.kecamatan.map(function (k) { return '<div style="margin-top:10px"><div class="row sp sm"><b>' + esc(k.wilayah) + '</b><span>' + k.n + ' kader</span></div><div style="height:8px;border-radius:99px;background:var(--card2);margin-top:4px"><div style="height:8px;border-radius:99px;background:var(--or);width:' + Math.max(4, Math.round(k.n / mx * 100)) + '%"></div></div></div>'; }).join('') : '<p class="sm mut">Belum ada kader yang mengisi daerah.</p>') + '</div>' +
    '<div class="card"><h2 class="t-md">Per Nagari / Kelurahan</h2>' + (d.titik.length ? '<div style="margin-top:6px">' + d.titik.map(function (x) { return '<div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="sm"><b>' + esc(x.nagari || '(nagari belum diisi)') + '</b> • ' + esc(x.wilayah) + (x.perkiraan && x.nagari ? ' <span class="mut">(titik kecamatan)</span>' : '') + '</span><b>' + x.n + '</b></div>'; }).join('') + '</div>' : '<p class="sm mut">Belum ada data.</p>') + '</div></div>';
  $('#view').innerHTML = h;
  var bt = $('#pt_ulang'); if (bt) bt.onclick = function () { muatPeta(true); };
  muatLeaflet(function (ok) {
    var el = $('#pt_map'); if (!el || KL.tab !== 'peta') return;
    if (!ok) { el.innerHTML = '<span class="sm mut" style="padding:16px;text-align:center">Peta tidak dapat dimuat (periksa koneksi internet). Daftar per daerah dan nagari di bawah tetap tersedia.</span>'; return; }
    if (!berlokasi.length) { el.innerHTML = '<span class="sm mut" style="padding:16px;text-align:center">Belum ada lokasi yang bisa ditampilkan.</span>'; return; }
    try {
      if (PT.map) { PT.map.remove(); PT.map = null; } el.innerHTML = '';
      var m = L.map(el, { scrollWheelZoom: false }); PT.map = m;
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; OpenStreetMap' }).addTo(m);
      var pts = [];
      berlokasi.forEach(function (x) {
        var ll = [x.lat, x.lng]; pts.push(ll);
        L.circleMarker(ll, { radius: Math.min(30, 8 + Math.sqrt(x.n) * 3.5), color: '#C2410C', weight: 2, fillColor: '#F97316', fillOpacity: .55 }).addTo(m)
          .bindPopup('<b>' + esc(x.nagari || x.wilayah) + '</b><br>' + esc(x.wilayah) + '<br>' + x.n + ' kader (' + x.kader + ' kader, ' + x.naqib + ' naqib/naqibah)<br>Laki-laki ' + x.l + ' • Perempuan ' + x.p + (x.perkiraan ? '<br><i>Titik perkiraan (pusat kecamatan)</i>' : ''));
      });
      m.fitBounds(pts, { padding: [28, 28], maxZoom: 13 });
    } catch (e) { el.innerHTML = '<span class="sm mut" style="padding:16px;text-align:center">Peta gagal ditampilkan.</span>'; }
  });
}
function paintKelola(d) {
  if (S.path.indexOf('/kelola') !== 0 || KL.tab !== 'kader') return;
  S.kl = d; var r = d.ringkas, q = KL.q.toLowerCase();
  var list = d.kader.filter(function (k) {
    if (q && (k.nama + ' ' + k.id_kader + ' ' + k.wilayah + ' ' + (k.nagari || '') + ' ' + k.nama_liqo_usrah).toLowerCase().indexOf(q) < 0) return false;
    return KL.f === 'semua' ? 1 : (KL.f === 'aktif' ? k.status === 'Aktif' : (KL.f === 'nonaktif' ? k.status !== 'Aktif' : (KL.f === 'naqib' ? k.peran === 'Naqib' : k.terkunci)));
  });
  var adm = S.user.peran === 'Admin';
  var html = '<div class="stack">' + kelolaHead() + '<div class="card"><div class="row"><span class="ico">' + ic('users') + '</span><div class="grow"><div class="stat" style="font-size:24px">' + r.total + (adm ? ' Kader' : ' Binaan') + '</div><div class="sm mut">' + r.aktif + ' Aktif • ' + r.nonaktif + ' Nonaktif' + (adm ? ' • ' + r.naqib + ' Naqib' : '') + '</div></div><span class="badge em">' + (adm ? 'Tanah Datar' : 'Binaan') + '</span></div></div>' +
    (adm ? '' : '<button class="btn pri blk" onclick="formBinaan()">' + ic('users') + ' Pilih dari Data Kader yang Ada</button>') +
    '<div class="grid2"><button class="btn' + (adm ? ' pri' : '') + '" onclick="formKader()">' + ic('plus') + ' Tambah Kader Baru</button><button class="btn" onclick="formImpor()">' + ic('upload') + ' Impor Excel</button></div>' +
    (adm ? '<button class="btn blk" onclick="formKartu()">' + ic('key') + ' Cetak Kartu Login Kader</button>' : '') +
    '<button class="btn blk" onclick="unduhData()">' + ic('file') + ' Unduh Data ' + (adm ? 'Kader' : 'Binaan') + ' (Excel)</button>' +
    '<div class="row"><div class="grow" style="position:relative"><span style="position:absolute;left:12px;top:13px;color:var(--mut)">' + ic('search') + '</span><input class="inp" id="kq" placeholder="Cari nama atau ID (KDR-0104)…" value="' + esc(KL.q) + '" style="padding-left:40px" oninput="KL.q=this.value;clearTimeout(window._kt);window._kt=setTimeout(function(){paintKelola(S.kl);var e=$(\'#kq\');e.focus();e.setSelectionRange(e.value.length,e.value.length)},180)"></div></div>' +
    '<div class="chips">' + [['semua', 'Semua'], ['aktif', 'Aktif'], ['nonaktif', 'Nonaktif'], ['naqib', 'Naqib'], ['kunci', 'PIN Terkunci']].filter(function (c) { return adm || c[0] === 'semua' || c[0] === 'aktif' || c[0] === 'nonaktif'; }).map(function (c) { return '<button class="chip ' + (KL.f === c[0] ? 'on' : '') + '" onclick="KL.f=\'' + c[0] + '\';paintKelola(S.kl)">' + c[1] + '</button>'; }).join('') + '</div><div class="stack">';
  if (!list.length) html += '<div class="empty card">' + ic('search') + '<p class="b" style="margin-top:6px">Tidak ada kader yang cocok</p></div>';
  list.slice(0, 120).forEach(function (k) {
    var non = k.status !== 'Aktif';
    html += '<div class="kc ' + (k.terkunci ? 'warn' : '') + '" style="' + (k.terkunci ? 'background:var(--am-s)' : '') + '"><div class="row" style="align-items:flex-start"><span class="av" style="' + (non ? 'background:var(--card2);color:var(--mut)' : 'background:var(--or-s);color:var(--or)') + '">' + esc(inisial(k.nama)) + '</span><div class="grow"><b>' + esc(k.nama) + '</b> ' + (k.peran !== 'Kader' ? '<span class="badge or" style="padding:1px 8px">' + (k.peran === 'Naqib' ? 'Naqib • ' + esc(k.level) : esc(k.peran)) + '</span>' : '') + '<div class="sm mut">' + esc(k.id_kader) + ' • ' + esc(k.wilayah || 'daerah belum diisi') + (k.nagari ? ' / ' + esc(k.nagari) : '') + (k.jenis_kelamin ? ' • ' + (k.jenis_kelamin === 'Perempuan' ? 'P' : 'L') : '') + '</div>' + (k.nama_liqo_usrah ? '<div class="sm b" style="color:var(--em)">Usrah ' + esc(k.nama_liqo_usrah) + '</div>' : '') + '</div><span class="badge ' + (k.terkunci ? 'am' : (non ? '' : 'em')) + '">' + (k.terkunci ? 'PIN Terkunci' : esc(k.status)) + '</span></div>' +
      '<div class="row g8 wrap" style="margin-top:10px;justify-content:flex-end">' + (k.ro ? '<span class="sm mut" style="align-self:center">Data naqib diubah oleh Admin</span>' : '<button class="btn sm blue" onclick="formKader(' + jstr(k.id_kader) + ')">' + ic('edit') + ' Ubah</button>') + (adm ? '' : '<button class="btn sm" onclick="keluarkanBinaan(' + jstr(k.id_kader) + ',' + jstr(k.nama) + ')">Keluarkan</button>') + (adm ? '<button class="btn sm soft" onclick="resetPin(' + jstr(k.id_kader) + ')">' + ic(k.terkunci ? 'unlock' : 'key') + ' ' + (k.terkunci ? 'Buka & Reset PIN' : 'Reset PIN') + '</button>' + (non ? '<button class="btn sm em" onclick="ubahStatus(' + jstr(k.id_kader) + ',\'Aktif\')">' + ic('check') + ' Aktifkan</button>' : '<button class="btn sm" onclick="ubahStatus(' + jstr(k.id_kader) + ',\'Nonaktif\')">Nonaktifkan</button>') + (k.id_kader !== S.user.id ? '<button class="btn sm rose" onclick="hapusKader(' + jstr(k.id_kader) + ',' + jstr(k.nama) + ')">' + ic('trash') + ' Hapus</button>' : '') : '') + '</div></div>';
  });
  if (list.length > 120) html += '<p class="sm mut" style="text-align:center">Menampilkan 120 dari ' + list.length + ' kader. Gunakan pencarian untuk mempersempit.</p>';
  if (adm) html += '<div class="card" style="border:1px solid var(--rose);margin-top:8px"><h2 class="t-md" style="color:var(--rose)">' + ic('alert', '') + ' Zona Berbahaya</h2><p class="sm mut" style="margin-top:6px">Hapus <b>semua kader dan naqib/naqibah</b> beserta akun, riwayat amalan, dan perubahan jadwal liqo. Akun Admin tetap ada. Berguna untuk mengosongkan data uji coba sebelum launching.</p><button class="btn blk" style="margin-top:10px;color:var(--rose);border-color:var(--rose)" onclick="formHapusSemua()">Hapus Semua Kader…</button></div>';
  $('#view').innerHTML = html + '</div></div>';
}
function formHapusSemua() {
  modal('<div class="row sp"><h2 class="h2" style="color:var(--rose)">Hapus Semua Kader</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div>' +
    '<p style="margin-top:8px">Semua kader dan naqib/naqibah akan dihapus <b>permanen</b> bersama riwayat amalannya. Tindakan ini <b>tidak bisa dibatalkan</b>. Akun Admin tidak dihapus.</p>' +
    '<p class="sm" style="margin-top:6px">Sebaiknya <b>unduh data Excel</b> dulu sebagai cadangan (tombol "Unduh Data Kader" di halaman ini).</p>' +
    '<label class="lbl" for="hs_k">Ketik <b>HAPUS SEMUA</b> untuk melanjutkan</label><input class="inp" id="hs_k" autocomplete="off" placeholder="HAPUS SEMUA">' +
    '<label class="lbl" for="hs_p">PIN Admin Anda</label><input class="inp" id="hs_p" type="password" inputmode="numeric" autocomplete="current-password" placeholder="PIN">' +
    '<div class="err" id="hs_err"></div><div class="row" style="margin-top:12px"><button class="btn grow" onclick="closeModal()">Batal</button><button class="btn grow" id="hs_sv" style="background:var(--rose);color:#fff;border-color:var(--rose)" onclick="hapusSemua()">Hapus Semua</button></div>');
}
function hapusSemua() {
  var b = $('#hs_sv'); $('#hs_err').textContent = '';
  if ($('#hs_k').value.trim() !== 'HAPUS SEMUA') { $('#hs_err').textContent = 'Ketik persis: HAPUS SEMUA'; return; }
  if (!$('#hs_p').value) { $('#hs_err').textContent = 'Masukkan PIN Admin.'; return; }
  btnBusy(b, true, 'Menghapus…');
  call('kaderHapusSemua', { konfirmasi: $('#hs_k').value, pin: $('#hs_p').value }, { retry: false }).then(function (r) {
    ['kader', 'wilayah', 'home', 'riwayat'].forEach(function (x) { try { lsDel(ckey(x)); } catch (e) { } });
    modal('<h2 class="h2">Selesai</h2><p style="margin-top:8px">' + r.kader_dihapus + ' kader/naqib dan ' + r.log_dihapus + ' isian amalan dihapus. ' + r.admin_tersisa + ' akun Admin tetap ada.</p><button class="btn pri blk" style="margin-top:12px" onclick="closeModal();viewKelola()">Tutup</button>');
  }).catch(function (e) { btnBusy(b, false); b.textContent = 'Hapus Semua'; $('#hs_err').textContent = e.message; });
}
function levelSel(peran, v) {
  var o = peran === 'Naqib' ? ['Amil', 'Muntazhim', 'Muntasib'] : ['Muntasib', 'Muntazhim']; if (o.indexOf(v) < 0) v = peran === 'Naqib' ? 'Amil' : 'Muntasib';
  return '<select class="sel" id="f_level">' + o.map(function (x) { return '<option value="' + x + '"' + (x === v ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>';
}
function gantiPeranForm(p) { var cur = $('#f_level').value; $('#lvwrap').innerHTML = levelSel(p, cur); }
function liqoDariNaqib(idn) { // jadwal liqo yang sudah ada pada binaan seorang naqib/naqibah (unik: nama + hari + jam), terbanyak anggota lebih dulu
  var m = {}, out = []; if (!idn) return out;
  (S.kl && S.kl.kader || []).forEach(function (x) {
    if (x.id_naqib !== idn || !x.nama_liqo_usrah) return;
    var key = x.nama_liqo_usrah + '|' + (x.hari_liqo_usrah || '') + '|' + (x.jam_liqo || '');
    if (!m[key]) { m[key] = { nama: x.nama_liqo_usrah, hari: x.hari_liqo_usrah || '', jam: x.jam_liqo || '', n: 0 }; out.push(m[key]); }
    m[key].n++;
  });
  return out.sort(function (a, b) { return b.n - a.n; });
}
function isiLiqoNaqib(auto) { // dipanggil saat naqib dipilih / form dibuka: tawarkan & isi otomatis jadwal liqo yang sudah ada
  var nq = $('#f_nq'), box = $('#lqpbox'); if (!nq || !box) return;
  var L = liqoDariNaqib(nq.value); FL = L;
  if (!L.length) { box.innerHTML = ''; return; }
  box.innerHTML = '<label class="lbl" for="f_lqp">Liqo Usrah yang sudah ada</label><select class="sel" id="f_lqp" onchange="pilihLiqoAda(this.value)">' + L.map(function (l, i) { return '<option value="' + i + '">' + esc(l.nama + (l.hari ? ' • ' + l.hari : '') + (l.jam ? ' ' + l.jam : '') + ' (' + l.n + ' anggota)') + '</option>'; }).join('') + '<option value="-1">— Liqo baru / isi manual —</option></select>';
  if (auto) pilihLiqoAda('0');
  else { var cur = -1; L.forEach(function (l, i) { if (l.nama === $('#f_lq').value && l.hari === $('#f_hr').value && l.jam === $('#f_jm').value) cur = i; }); $('#f_lqp').value = String(cur); }
}
var FL = [];
function pilihLiqoAda(i) {
  var l = FL[+i]; if (!l) return;
  $('#f_lq').value = l.nama; $('#f_hr').value = l.hari; $('#f_jm').value = l.jam;
}
function formKader(id) {
  var d = S.kl, nq = S.user.peran === 'Naqib', k = id ? d.kader.filter(function (x) { return x.id_kader === id; })[0] : { peran: 'Kader', level: 'Muntasib' };
  var sel = function (idn, opts, v) { return '<select class="sel" id="' + idn + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
  modal('<div class="row sp"><h2 class="h2">' + (id ? 'Ubah Kader' : 'Tambah Kader') + '</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div>' +
    '<label class="lbl" for="f_nama">Nama lengkap</label><input class="inp" id="f_nama" maxlength="80" value="' + esc(k.nama || '') + '">' +
    '<label class="lbl" for="f_jk">Jenis kelamin</label>' + sel('f_jk', [['', '— Pilih jenis kelamin —'], ['Laki-laki', 'Laki-laki'], ['Perempuan', 'Perempuan']], k.jenis_kelamin || '') +
    (nq ? '<input type="hidden" id="f_peran" value="Kader"><label class="lbl" for="f_level">Level</label><span id="lvwrap">' + levelSel('Kader', k.level) + '</span>' : '<div class="grid2"><div><label class="lbl" for="f_peran">Peran</label>' + sel('f_peran', [['Kader', 'Kader'], ['Naqib', 'Naqib/Naqibah'], ['Admin', 'Admin']], k.peran).replace('<select', '<select onchange="gantiPeranForm(this.value)"') + '</div><div><label class="lbl" for="f_level">Level</label><span id="lvwrap">' + levelSel(k.peran, k.level) + '</span></div></div>') +
    '<label class="lbl" for="f_wil">Daerah / Kecamatan <span class="mut">(boleh dikosongkan — kader bisa mengisi sendiri)</span></label>' + sel('f_wil', [['', '— Belum diisi —']].concat((k.wilayah && d.wilayah.indexOf(k.wilayah) < 0 ? [k.wilayah] : []).concat(d.wilayah).map(function (w) { return [w, w]; })), k.wilayah || '').replace('<select', '<select onchange="gantiDaerahForm(\'f_wil\')"') +
    '<label class="lbl" for="f_nag">Kelurahan / Nagari <span class="mut">(opsional)</span></label><input class="inp" id="f_nag" list="dl_nag" maxlength="60" autocomplete="off" placeholder="Pilih dari daftar atau ketik" value="' + esc(k.nagari || '') + '">' + nagariOpsi(k.wilayah || '') +
    (nq ? '<input type="hidden" id="f_nq" value="' + esc(S.user.id) + '"><p class="sm mut" style="margin-top:10px">Pembina: Anda sendiri. Kader ini otomatis masuk binaan Anda.</p>' : '<label class="lbl" for="f_nq">Naqib/Naqibah pembina</label>' + sel('f_nq', [['', '— Tidak ada —']].concat(d.naqib.map(function (n) { return [n.id, n.nama + ' (' + n.id + ')']; })), k.id_naqib || '').replace('<select', '<select onchange="isiLiqoNaqib(true)"')) +
    '<div id="lqpbox"></div><label class="lbl" for="f_lq">Nama Liqo Usrah</label><input class="inp" id="f_lq" maxlength="60" value="' + esc(k.nama_liqo_usrah || '') + '">' +
    '<div class="grid2"><div><label class="lbl" for="f_hr">Hari Liqo Usrah</label>' + sel('f_hr', [['', '—']].concat(HARI.map(function (h) { return [h, h]; })), k.hari_liqo_usrah || '') + '</div><div><label class="lbl" for="f_jm">Jam</label><input class="inp" id="f_jm" placeholder="16.30" maxlength="5" inputmode="numeric" oninput="jamMask(this)" onblur="jamMask(this,1)" value="' + esc(k.jam_liqo || '') + '"></div></div>' +
    '<label class="lbl" for="f_wa">No. WhatsApp (untuk pengingat)</label><input class="inp" id="f_wa" inputmode="tel" placeholder="08xxxxxxxxxx" value="' + esc(k.no_wa || '') + '"><div class="err" id="ferr"></div>' +
    '<div class="row" style="margin-top:12px"><button class="btn grow" onclick="closeModal()">Batal</button><button class="btn pri grow" id="fsv" onclick="simpanKader(' + jstr(id || '') + ')">Simpan</button></div>');
  isiLiqoNaqib(!id); // kader baru: bila naqib sudah ada (naqib menambah binaan), jadwal liqo langsung terisi
}
function simpanKader(id, paksa) {
  var p = { id_kader: id, nama: $('#f_nama').value, jenis_kelamin: $('#f_jk').value, peran: $('#f_peran').value, level: $('#f_level').value, wilayah: $('#f_wil').value, nagari: $('#f_nag').value, id_naqib: $('#f_nq').value, nama_liqo_usrah: $('#f_lq').value, hari_liqo_usrah: $('#f_hr').value, jam_liqo: $('#f_jm').value, no_wa: $('#f_wa').value }; if (paksa) p.paksa = true;
  if (!p.jenis_kelamin) { $('#ferr').textContent = 'Jenis kelamin wajib dipilih.'; return; }
  var b = $('#fsv'); btnBusy(b, true, 'Menyimpan…');
  call('kaderSimpan', p, { retry: false }).then(function (r) {
    closeModal(); lsDel(ckey('kader')); lsDel(ckey('wilayah')); viewKelola();
    if (r.baru) modal('<h2 class="h2">Kader ditambahkan</h2><p style="margin-top:8px">ID Kader: <b>' + esc(r.id_kader) + '</b><br>PIN awal: <b>' + esc(r.pin_awal) + '</b></p><p class="sm mut" style="margin-top:6px">Kader akan diminta mengganti PIN saat masuk pertama kali.</p><button class="btn pri blk" style="margin-top:12px" onclick="closeModal()">Selesai</button>');
    else toast('Data kader diperbarui', 'ok');
  }).catch(function (e) {
    btnBusy(b, false);
    if (e.code === 'DUPLIKAT') { $('#ferr').textContent = ''; if (confirm(e.message + '\n\nJika ini ORANG YANG SAMA, tekan Batal lalu gunakan tombol Ubah pada data yang sudah ada.\nJika benar-benar orang yang berbeda, tekan OK untuk tetap menyimpan.')) simpanKader(id, true); else $('#ferr').textContent = 'Penyimpanan dibatalkan karena data tampak sudah ada.'; return; }
    $('#ferr').textContent = e.message;
  });
}
function ubahStatus(id, st) {
  if (st === 'Nonaktif' && !confirm('Nonaktifkan kader ini? Riwayat tetap tersimpan, tetapi ia tidak bisa masuk.')) return;
  call('kaderStatus', { id_kader: id, status: st }, { retry: false }).then(function () { toast('Status diperbarui', 'ok'); lsDel(ckey('kader')); viewKelola(); }).catch(function (e) { toast(e.message, 'err'); });
}
/* ── Binaan: pilih dari data kader → masukkan ke Liqo Usrah ── */
var BN = { items: [], liqo: [], hari: [], sel: {}, q: '' };
function formBinaan(mode, pre) {
  BN.mode = mode || ''; BN.pre = pre || '';
  modal('<div class="row sp"><h2 class="h2">Tambah Binaan dari Data Kader</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div><p class="sm mut" style="margin-top:8px">Memuat daftar kader…</p>');
  call('binaanTersedia', {}, { retry: false }).then(function (d) { BN = { items: d.kandidat, liqo: d.liqo, hari: d.hari, sel: {}, q: '', mode: BN.mode, pre: BN.pre }; paintBinaan(true); }).catch(function (e) { closeModal(); toast(e.message, 'err'); });
}
function bnLiqoVal() {
  var v = ($('#b_liqo') || {}).value, baru = BN.mode === 'baru' || !BN.liqo.length || v === '__baru';
  if (!baru) { var l = BN.liqo.filter(function (x) { return x.nama === v; })[0] || BN.liqo[0]; return { nama: l.nama, hari: l.hari, jam: l.jam }; }
  return { nama: ($('#b_nama') || {}).value || '', hari: ($('#b_hari') || {}).value || '', jam: ($('#b_jam') || {}).value || '' };
}
function bnLiqoUi() { var baru = !$('#b_liqo') || $('#b_liqo').value === '__baru'; var e = $('#b_baru'); if (e) e.style.display = baru ? '' : 'none'; }
function bnTampil() { var q = BN.q.toLowerCase(); return BN.items.filter(function (k) { return !q || (k.nama + ' ' + k.id_kader + ' ' + k.wilayah + ' ' + k.nagari).toLowerCase().indexOf(q) > -1; }); }
function bnList() {
  var l = bnTampil(), n = Object.keys(BN.sel).length, h = '';
  if (!l.length) h = '<div class="empty" style="padding:18px 8px"><p class="b">' + (BN.items.length ? 'Tidak ada kader yang cocok' : 'Semua kader sudah memiliki naqib/naqibah pembina') + '</p><p class="sm mut">' + (BN.items.length ? 'Coba kata kunci lain.' : 'Kader yang belum terdaftar bisa ditambahkan lewat "Tambah Kader" atau "Impor Excel".') + '</p></div>';
  l.slice(0, 80).forEach(function (k) {
    h += '<label class="bnrow" style="display:flex;gap:12px;align-items:center;padding:10px 4px;border-bottom:1px solid var(--line);cursor:pointer"><input type="checkbox" ' + (BN.sel[k.id_kader] ? 'checked' : '') + ' onchange="bnPilih(' + jstr(k.id_kader) + ',this.checked)" style="width:22px;height:22px;accent-color:var(--em);flex:none"><span class="grow"><b>' + esc(k.nama) + '</b>' + (k.peran === 'Naqib' ? ' <span class="badge or" style="padding:1px 8px">Naqib</span>' : '') + '<span class="sm mut" style="display:block">' + esc(k.id_kader) + ' • ' + esc(k.wilayah || 'daerah belum diisi') + (k.nagari ? ' / ' + esc(k.nagari) : '') + (k.jenis_kelamin ? ' • ' + (k.jenis_kelamin === 'Perempuan' ? 'P' : 'L') : '') + '</span></span></label>';
  });
  if (l.length > 80) h += '<p class="sm mut" style="text-align:center;padding:8px">Menampilkan 80 dari ' + l.length + ' kader. Gunakan pencarian.</p>';
  $('#bn_list').innerHTML = h; $('#bn_n').textContent = n; var b = $('#bn_sv'); b.disabled = !n; b.textContent = n ? (BN.mode === 'baru' ? 'Buat Liqo (' + n + ' Kader)' : 'Masukkan ' + n + ' Kader') : (BN.mode === 'baru' ? 'Pilih Minimal 1 Kader' : 'Pilih Kader Dulu');
  $('#bn_info').textContent = l.length + ' kader tersedia' + (BN.q ? ' (hasil pencarian)' : '') + ' • ' + n + ' dipilih';
}
function bnPilih(id, on) { if (on) BN.sel[id] = 1; else delete BN.sel[id]; bnList(); }
function bnSemua() { var l = bnTampil().slice(0, 80), semua = l.every(function (k) { return BN.sel[k.id_kader]; }); l.forEach(function (k) { if (semua) delete BN.sel[k.id_kader]; else BN.sel[k.id_kader] = 1; }); bnList(); }
function paintBinaan() {
  var opt = BN.liqo.map(function (l) { return '<option value="' + esc(l.nama) + '">' + esc(l.nama) + (l.hari ? ' — ' + esc(l.hari) : '') + (l.jam ? ' ' + esc(l.jam) : '') + ' (' + l.jumlah + ' kader)</option>'; }).join('') + '<option value="__baru">+ Liqo Usrah baru…</option>';
  var isBaru = BN.mode === 'baru', pakaiPilih = !isBaru && BN.liqo.length;
  modal('<div class="row sp"><h2 class="h2">' + (isBaru ? 'Tambah Liqo Usrah' : 'Tambah Anggota Liqo') + '</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div>' +
    '<p class="sm mut" style="margin-top:4px">' + (isBaru ? 'Isi nama dan jadwal Liqo Usrah, lalu pilih kader binaan dari data kader yang belum memiliki naqib/naqibah.' : 'Pilih kader yang sudah terdaftar dan belum memiliki naqib/naqibah, lalu masukkan ke Liqo Usrah Anda.') + '</p>' +
    (pakaiPilih ? '<label class="lbl" for="b_liqo">Masukkan ke Liqo Usrah</label><select class="sel" id="b_liqo" onchange="bnLiqoUi()">' + opt + '</select>' : '') +
    '<div id="b_baru" style="' + (pakaiPilih ? 'display:none' : '') + '"><label class="lbl" for="b_nama">Nama Liqo Usrah ' + (pakaiPilih ? '' : '<span class="mut">(baru)</span>') + '</label><input class="inp" id="b_nama" maxlength="60" placeholder="contoh: Al-Fatih"><div class="grid2"><div><label class="lbl" for="b_hari">Hari</label><select class="sel" id="b_hari"><option value="">—</option>' + BN.hari.map(function (h) { return '<option>' + h + '</option>'; }).join('') + '</select></div><div><label class="lbl" for="b_jam">Jam</label><input class="inp" id="b_jam" maxlength="5" inputmode="numeric" placeholder="16.30" oninput="jamMask(this)" onblur="jamMask(this,1)"></div></div></div>' +
    '<label class="lbl" for="bn_q">Pilih kader</label><input class="inp" id="bn_q" placeholder="Cari nama, ID, atau daerah…" oninput="BN.q=this.value;bnList()" autocomplete="off">' +
    '<div class="row sp" style="margin-top:8px"><span class="sm mut" id="bn_info"></span><button class="lnk" style="width:auto;padding:4px 8px" onclick="bnSemua()">Pilih / lepas yang tampil</button></div>' +
    '<div id="bn_list" style="max-height:300px;overflow:auto;border:1px solid var(--line);border-radius:14px;padding:0 10px;margin-top:6px"></div>' +
    '<div class="err" id="bn_err"></div><div class="row" style="margin-top:12px"><button class="btn grow" onclick="closeModal()">Batal</button><button class="btn pri grow" id="bn_sv" onclick="simpanBinaan()" disabled>Pilih Kader Dulu</button></div><span id="bn_n" style="display:none">0</span>');
  if (pakaiPilih && BN.pre) { $('#b_liqo').value = BN.pre; }
  bnLiqoUi(); bnList();
}
function simpanBinaan() {
  var ids = Object.keys(BN.sel), lq = bnLiqoVal(), b = $('#bn_sv'); $('#bn_err').textContent = '';
  if (!lq.nama.trim()) { $('#bn_err').textContent = 'Nama Liqo Usrah wajib diisi.'; return; }
  if (BN.mode === 'baru' && !lq.hari) { $('#bn_err').textContent = 'Pilih hari Liqo Usrah.'; return; }
  btnBusy(b, true, 'Memproses…');
  call('binaanTambah', { ids: ids, liqo: lq, baru: BN.mode === 'baru' }, { retry: false }).then(function (r) {
    lsDel(ckey('kader')); lsDel(ckey('wilayah')); closeModal(); toast(BN.mode === 'baru' ? 'Liqo ' + r.liqo + ' dibuat dengan ' + r.ditambah + ' anggota' : r.ditambah + ' kader masuk ke Liqo ' + r.liqo, 'ok');
    if (r.dilewati && r.dilewati.length) modal('<h2 class="h2">Sebagian tidak diproses</h2><p class="sm mut" style="margin-top:6px">' + r.ditambah + ' kader berhasil dimasukkan. Yang belum:</p><div class="sm" style="margin-top:8px;max-height:220px;overflow:auto">' + r.dilewati.map(function (x) { return '• ' + esc(x); }).join('<br>') + '</div><button class="btn pri blk" style="margin-top:12px" onclick="closeModal()">Mengerti</button>');
    draw();
  }).catch(function (e) { btnBusy(b, false); b.textContent = (BN.mode === 'baru' ? 'Buat Liqo (' : 'Masukkan (') + ids.length + ' Kader)'; $('#bn_err').textContent = e.message; });
}
function kartuLiqoSaya(d) {
  var ls = (d.liqo || []).filter(function (l) { return l.nama !== '—'; });
  var h = '<div class="sec"><h2 class="sm mut" style="font-size:12px;letter-spacing:.06em;text-transform:uppercase">Liqo Usrah Saya</h2><span>' + ls.length + ' liqo</span></div>';
  if (!ls.length) return h + '<div class="card"><p class="sm mut">Belum ada Liqo Usrah. Tekan "Tambah Liqo Usrah" untuk membuat liqo, mengisi jadwalnya, dan memilih binaan dari data kader.</p></div>';
  window.LQ = ls;
  h += '<div class="stack">';
  ls.forEach(function (l, i) {
    h += '<div class="kc"><div class="row" style="align-items:flex-start"><span class="av" style="background:var(--or-s);color:var(--or)">' + esc(inisial(l.nama)) + '</span><div class="grow"><b>Liqo Usrah ' + esc(l.nama) + '</b><div class="sm mut">' + ic('clock', '') + ' ' + (l.hari ? esc(l.hari) + (l.jam ? ', ' + esc(l.jam) : '') : 'Jadwal belum diisi') + ' • ' + l.total + ' anggota</div></div></div>' +
      '<div class="grid2" style="margin-top:10px"><button class="btn" onclick="formBinaan(\'\',window.LQ[' + i + '].nama)">' + ic('plus') + ' Anggota</button><button class="btn" onclick="sheetLiqo(' + i + ')">' + ic('edit') + ' Jadwal</button></div>' +
      '<div class="row sp" style="margin-top:6px"><button class="lnk" onclick="anggotaLiqo(' + i + ')">Lihat / keluarkan anggota ›</button><button class="lnk" onclick="sekaliLiqo(' + i + ')">Jadwal sekali saja ›</button></div></div>';
  });
  return h + '</div>';
}
/* ── Naqib: ubah jadwal liqo SEKALI SAJA (pindah tanggal/jam atau ditiadakan) ── */
var SK = { i: 0, mode: 'pindah', daftar: [] };
function tglRutin(hari, n) { // n tanggal liqo rutin berikutnya (mulai hari ini)
  var idx = HARI.indexOf(hari), t = today(), out = []; if (idx < 0) return out;
  var d = (idx - pD(t).getUTCDay() + 7) % 7; for (var w = 0; w < n; w++) out.push(addD(t, d + 7 * w)); return out;
}
function sekaliLiqo(i) {
  SK.i = i; SK.mode = 'pindah'; var l = window.LQ[i];
  modal('<div class="row sp"><h2 class="h2">Jadwal Sekali Saja</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div><p class="sm mut" id="sk_load" style="margin-top:8px">Memuat…</p>');
  call('liqoUbahList', {}, { retry: false }).then(function (r) { SK.daftar = (r.daftar || []).filter(function (o) { return o.nama_liqo === l.nama; }); paintSekali(); }).catch(function (e) { closeModal(); toast(e.message, 'err'); });
}
function paintSekali() {
  var l = window.LQ[SK.i], tg = tglRutin(l.hari, 5);
  if (!tg.length) { modal('<div class="row sp"><h2 class="h2">Jadwal Sekali Saja</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div><p class="sm mut" style="margin-top:8px">Isi dulu hari liqo rutin lewat tombol Jadwal, lalu perubahan sekali saja bisa dibuat.</p>'); return; }
  var jenis = function (v, t) { return '<button class="' + (SK.mode === v ? 'on' : '') + '" onclick="SK.mode=\'' + v + '\';paintSekali()">' + t + '</button>'; };
  modal('<div class="row sp"><h2 class="h2">Jadwal Sekali Saja</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div>' +
    '<p class="sm mut" style="margin-top:4px">Liqo ' + esc(l.nama) + ' (rutin: ' + esc(l.hari) + (l.jam ? ', ' + esc(l.jam) : '') + '). Hanya berlaku untuk satu tanggal; pekan berikutnya kembali ke jadwal rutin.</p>' +
    (SK.daftar.length ? '<div class="sm b" style="margin-top:10px">Perubahan yang sudah dibuat</div>' + SK.daftar.map(function (o) { return '<div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--line);gap:8px"><span class="sm">' + esc(ketPerubahan({ asal: o.tgl_asal, baru: o.tgl_baru, jam: o.jam_baru, catatan: o.catatan })) + '</span><button class="btn" style="width:auto;padding:6px 10px;color:var(--rose)" onclick="batalSekali(' + jstr(o.id) + ')">Batalkan</button></div>'; }).join('') : '') +
    '<div class="seg" style="margin-top:12px">' + jenis('pindah', 'Dipindah') + jenis('tiadakan', 'Ditiadakan') + '</div>' +
    '<label class="lbl" for="sk_asal">Liqo rutin tanggal berapa yang diubah?</label><select class="sel" id="sk_asal">' + tg.map(function (x) { return '<option value="' + x + '">' + esc(hariD(x) + ', ' + tglPanjang(x)) + '</option>'; }).join('') + '</select>' +
    (SK.mode === 'pindah' ? '<div class="grid2"><div><label class="lbl" for="sk_baru">Pindah ke tanggal</label><input class="inp" type="date" id="sk_baru" min="' + today() + '"></div><div><label class="lbl" for="sk_jam">Jam baru</label><input class="inp" id="sk_jam" placeholder="' + esc(l.jam || '16.30') + '" maxlength="5" inputmode="numeric" oninput="jamMask(this)" onblur="jamMask(this,1)"></div></div><p class="sm mut" style="margin-top:4px">Jam dikosongkan = tetap jam rutin.</p>' : '') +
    '<label class="lbl" for="sk_cat">Alasan / tempat (opsional)</label><input class="inp" id="sk_cat" maxlength="120" placeholder="' + (SK.mode === 'pindah' ? 'Contoh: pindah ke rumah Pak Budi' : 'Contoh: hujan deras / ada acara nagari') + '">' +
    '<div class="err" id="sk_err"></div><div class="row" style="margin-top:12px"><button class="btn grow" onclick="closeModal()">Tutup</button><button class="btn pri grow" id="sk_sv" onclick="simpanSekali()">Simpan</button></div>');
}
function simpanSekali() {
  var l = window.LQ[SK.i], b = $('#sk_sv'); $('#sk_err').textContent = '';
  var p = { nama_liqo: l.nama, mode: SK.mode, tgl_asal: $('#sk_asal').value, tgl_baru: SK.mode === 'pindah' ? $('#sk_baru').value : '', jam: SK.mode === 'pindah' ? $('#sk_jam').value : '', catatan: $('#sk_cat').value };
  if (p.mode === 'pindah' && !p.tgl_baru) { $('#sk_err').textContent = 'Isi tanggal pengganti.'; return; }
  btnBusy(b, true, 'Menyimpan…');
  call('liqoUbahSimpan', p, { retry: false }).then(function (r) {
    lsDel(ckey('kader')); lsDel(ckey('wilayah'));
    var o = { asal: p.tgl_asal, baru: p.tgl_baru, jam: p.jam, catatan: p.catatan };
    var wa = 'Assalamu\'alaikum warahmatullahi wabarakatuh. Info Liqo Usrah ' + l.nama + ': ' + ketPerubahan(o) + ' Mohon hadir tepat waktu. Jazakumullahu khairan.';
    modal('<h2 class="h2">Tersimpan</h2><p style="margin-top:8px">' + esc(ketPerubahan(o)) + '</p><p class="sm mut" style="margin-top:6px">' + r.anggota + ' anggota akan melihat perubahan ini di Beranda mereka. Anda juga bisa mengabari lewat WhatsApp.</p>' +
      '<a class="btn pri blk" style="margin-top:12px" target="_blank" rel="noopener" href="' + esc('https://wa.me/?text=' + encodeURIComponent(wa)) + '">' + ic('send', '') + ' Bagikan lewat WhatsApp</a><button class="btn blk" style="margin-top:8px" onclick="closeModal()">Selesai</button>');
  }).catch(function (e) { btnBusy(b, false); b.textContent = 'Simpan'; $('#sk_err').textContent = e.message; });
}
function batalSekali(id) {
  if (!confirm('Batalkan perubahan ini? Jadwal kembali ke jadwal rutin.')) return;
  call('liqoUbahHapus', { id: id }, { retry: false }).then(function () { SK.daftar = SK.daftar.filter(function (o) { return o.id !== id; }); toast('Perubahan dibatalkan', 'ok'); paintSekali(); }).catch(function (e) { toast(e.message, 'err'); });
}
function sheetLiqo(i) {
  var l = window.LQ[i], hari = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  modal('<div class="row sp"><h2 class="h2">Ubah Liqo Usrah</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div><p class="sm mut" style="margin-top:4px">Perubahan berlaku untuk semua anggota liqo ini.</p>' +
    '<label class="lbl" for="lq_nama">Nama Liqo Usrah</label><input class="inp" id="lq_nama" maxlength="60" value="' + esc(l.nama) + '"><div class="grid2"><div><label class="lbl" for="lq_hari">Hari</label><select class="sel" id="lq_hari"><option value="">—</option>' + hari.map(function (x) { return '<option' + (x === l.hari ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div><div><label class="lbl" for="lq_jam">Jam</label><input class="inp" id="lq_jam" maxlength="5" inputmode="numeric" oninput="jamMask(this)" onblur="jamMask(this,1)" value="' + esc(l.jam || '') + '" placeholder="16.30"></div></div>' +
    '<div class="err" id="lq_err"></div><div class="row" style="margin-top:12px"><button class="btn grow" onclick="closeModal()">Batal</button><button class="btn pri grow" id="lq_sv" onclick="simpanLiqo(' + i + ')">Simpan</button></div>');
}
function simpanLiqo(i) {
  var l = window.LQ[i], b = $('#lq_sv'); $('#lq_err').textContent = '';
  var nama = $('#lq_nama').value.trim(); if (!nama) { $('#lq_err').textContent = 'Nama Liqo Usrah wajib diisi.'; return; }
  btnBusy(b, true, 'Menyimpan…');
  call('liqoSimpan', { nama_lama: l.nama, nama: nama, hari: $('#lq_hari').value, jam: $('#lq_jam').value }, { retry: false }).then(function (r) {
    lsDel(ckey('kader')); lsDel(ckey('wilayah')); closeModal(); toast('Liqo ' + r.liqo + ' diperbarui', 'ok'); draw();
  }).catch(function (e) { btnBusy(b, false); b.textContent = 'Simpan'; $('#lq_err').textContent = e.message; });
}
function anggotaLiqo(i) {
  var l = window.LQ[i];
  modal('<div class="row sp"><h2 class="h2">Anggota ' + esc(l.nama) + '</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div><div style="margin-top:8px">' +
    (l.anggota || []).map(function (a) { return '<div class="row sp" style="padding:10px 0;border-bottom:1px solid var(--line)"><b>' + esc(a.nama) + '</b><button class="btn" style="width:auto;padding:6px 12px;color:var(--rose)" onclick="closeModal();keluarkanBinaan(' + jstr(a.id) + ',' + jstr(a.nama) + ')">Keluarkan</button></div>'; }).join('') + '</div>');
}
function keluarkanBinaan(id, nama) {
  if (!confirm('Keluarkan ' + nama + ' dari binaan Anda?\n\nAkunnya tetap ada dan riwayat amalannya tidak dihapus. Kader akan kembali tanpa naqib/naqibah dan Liqo Usrah sampai dimasukkan lagi.')) return;
  call('binaanKeluarkan', { ids: [id] }, { retry: false }).then(function () { lsDel(ckey('kader')); lsDel(ckey('wilayah')); toast(nama + ' dikeluarkan dari binaan', 'ok'); draw(); }).catch(function (e) { toast(e.message, 'err'); });
}
function hapusKader(id, nama) {
  if (!confirm('HAPUS PERMANEN ' + nama + ' (' + id + ')?\n\nAkun dan SELURUH riwayat amalannya akan dihapus dan tidak bisa dikembalikan.\nJika hanya ingin menutup akses, gunakan "Nonaktifkan".')) return;
  if (!confirm('Konfirmasi terakhir: hapus ' + nama + ' selamanya?')) return;
  call('kaderHapus', { id_kader: id }, { retry: false }).then(function (r) { toast('Data ' + nama + ' dihapus', 'ok'); lsDel(ckey('kader')); viewKelola(); }).catch(function (e) { toast(e.message, 'err'); });
}
function resetPin(id) {
  if (!confirm('Reset PIN kader ' + id + '? PIN baru akan ditampilkan sekali.')) return;
  call('resetPin', { id_kader: id }, { retry: false }).then(function (r) {
    lsDel(ckey('kader')); viewKelola();
    modal('<h2 class="h2">PIN Baru</h2><p style="margin-top:8px">ID Kader: <b>' + esc(r.id_kader) + '</b></p><div class="stat" style="text-align:center;margin:12px 0;letter-spacing:.2em">' + esc(r.pin) + '</div><p class="sm mut">Sampaikan PIN ini secara pribadi. Kader wajib menggantinya saat masuk.</p><div class="row" style="margin-top:12px"><button class="btn grow" onclick="navigator.clipboard&&navigator.clipboard.writeText(\'' + esc(r.pin) + '\');toast(\'PIN disalin\',\'ok\')">' + ic('copy') + ' Salin</button><button class="btn pri grow" onclick="closeModal()">Selesai</button></div>');
  }).catch(function (e) { toast(e.message, 'err'); });
}
/* ── Impor CSV/Sheets ── */
var ALIAS = { id_kader: 'id_kader', id: 'id_kader', kode: 'id_kader', status: 'status', status_akun: 'status', jenis_kelamin: 'jenis_kelamin', kelamin: 'jenis_kelamin', jk: 'jenis_kelamin', gender: 'jenis_kelamin', l_p: 'jenis_kelamin', nama: 'nama', nama_lengkap: 'nama', wilayah: 'wilayah', daerah: 'wilayah', kecamatan: 'wilayah', daerah_kecamatan: 'wilayah', nagari: 'nagari', kelurahan: 'nagari', kelurahan_nagari: 'nagari', nagari_kelurahan: 'nagari', desa: 'nagari', desa_nagari: 'nagari', nagari_desa: 'nagari', id_naqib: 'id_naqib', naqib: 'id_naqib', naqib_id: 'id_naqib', nama_naqib: 'id_naqib', pembina: 'id_naqib', naqib_naqibah: 'id_naqib', naqib_naqibah_pembina: 'id_naqib', liqo: 'nama_liqo_usrah', usrah: 'nama_liqo_usrah', liqo_usrah: 'nama_liqo_usrah', nama_liqo_usrah: 'nama_liqo_usrah', nama_liqo: 'nama_liqo_usrah', nama_usrah: 'nama_liqo_usrah', hari: 'hari_liqo_usrah', hari_liqo: 'hari_liqo_usrah', hari_liqo_usrah: 'hari_liqo_usrah', jam: 'jam_liqo', jam_liqo: 'jam_liqo', level: 'level', peran: 'peran', wa: 'no_wa', no_wa: 'no_wa', no_whatsapp: 'no_wa', whatsapp: 'no_wa', hp: 'no_wa', no_hp: 'no_wa' };
var IMP = { rows: [], ok: 0 };
function normHead(h) { return String(h || '').toLowerCase().replace(/\*/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''); }
function csvMatrix(txt) {
  var lines = String(txt || '').replace(/\r/g, '').split('\n').filter(function (l) { return l.trim(); }); if (!lines.length) return [];
  var del = lines[0].indexOf('\t') > -1 ? '\t' : (lines[0].split(';').length > lines[0].split(',').length ? ';' : ',');
  function split(l) { var o = [], c = '', q = false; for (var i = 0; i < l.length; i++) { var ch = l[i]; if (ch === '"') { if (q && l[i + 1] === '"') { c += '"'; i++; } else q = !q; } else if (ch === del && !q) { o.push(c); c = ''; } else c += ch; } o.push(c); return o; }
  return lines.map(split);
}
function rowsFromMatrix(m) { // → { rows, err }
  var hi = -1, map = [];
  for (var i = 0; i < Math.min(m.length, 15) && hi < 0; i++) { var mp = (m[i] || []).map(function (h) { return ALIAS[normHead(h)] || ''; }); if (mp.indexOf('nama') > -1) { hi = i; map = mp; } }
  if (hi < 0) return { rows: [], err: 'Baris judul tidak ditemukan. Pastikan ada kolom "Nama Lengkap" — gunakan template dari tombol Unduh Template.' };
  var rows = [];
  for (var r = hi + 1; r < m.length; r++) {
    var c = m[r] || [], o = { _baris: r + 1 }, any = false;
    map.forEach(function (f, k) { if (f) { var v = String(c[k] === undefined || c[k] === null ? '' : c[k]).trim(); if (v) any = true; if (f === 'jam_liqo' && /^0?\.\d+$/.test(v)) { var mn = Math.round(parseFloat(v) * 1440); v = ('0' + Math.floor(mn / 60) % 24).slice(-2) + '.' + ('0' + mn % 60).slice(-2); } if (o[f] === undefined || v) o[f] = v; } });
    if (any) rows.push(o);
  }
  return { rows: rows, err: rows.length ? '' : 'Belum ada baris data di bawah judul kolom.' };
}
/* Pembaca .xlsx bawaan (tanpa pustaka luar): zip → XML. Butuh DecompressionStream (Chrome/Edge/Safari 16.4+/Firefox 113+). */
function zipEntries(buf) {
  var u8 = new Uint8Array(buf), dv = new DataView(buf), n = u8.length, e = -1;
  for (var i = n - 22; i >= Math.max(0, n - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('File ini bukan .xlsx yang valid. Gunakan template dari tombol Unduh Template.');
  var cnt = dv.getUint16(e + 10, true), off = dv.getUint32(e + 16, true), out = {}, dec = new TextDecoder();
  for (var k = 0; k < cnt; k++) {
    if (dv.getUint32(off, true) !== 0x02014b50) break;
    var meth = dv.getUint16(off + 10, true), cs = dv.getUint32(off + 20, true), nl = dv.getUint16(off + 28, true), el = dv.getUint16(off + 30, true), cl = dv.getUint16(off + 32, true), lo = dv.getUint32(off + 42, true);
    var name = dec.decode(u8.subarray(off + 46, off + 46 + nl)), ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
    out[name] = { m: meth, d: u8.subarray(ds, ds + cs) }; off += 46 + nl + el + cl;
  }
  return out;
}
function entText(z, name) {
  var en = z[name]; if (!en) return Promise.resolve('');
  if (en.m === 0) return Promise.resolve(new TextDecoder().decode(en.d));
  if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('Browser ini belum bisa membaca .xlsx. Perbarui browser, atau simpan file sebagai CSV lalu unggah.'));
  return new Response(new Blob([en.d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function (ab) { return new TextDecoder().decode(ab); });
}
function xmlDoc(t) { return new DOMParser().parseFromString(t, 'application/xml'); }
function els(n, nm) { return Array.prototype.slice.call(n.getElementsByTagNameNS('*', nm)); }
function colIdx(ref) { var m = /^[A-Z]+/i.exec(ref || ''), s = m ? m[0].toUpperCase() : 'A', n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + s.charCodeAt(i) - 64; return n - 1; }
function sheetMatrix(xml, ss) {
  var doc = xmlDoc(xml), m = [], last = 0;
  els(doc, 'row').forEach(function (row) {
    var ri = (+row.getAttribute('r') || last + 1) - 1; last = ri + 1; var arr = m[ri] = m[ri] || [], ci = 0;
    els(row, 'c').forEach(function (c) {
      var col = c.getAttribute('r') ? colIdx(c.getAttribute('r')) : ci; ci = col + 1;
      var t = c.getAttribute('t'), vn = els(c, 'v')[0], v = vn ? vn.textContent : '';
      if (t === 's') v = ss[+v] === undefined ? '' : ss[+v]; else if (t === 'inlineStr') v = els(c, 't').map(function (x) { return x.textContent; }).join(''); else if (t === 'b') v = v === '1' ? 'TRUE' : 'FALSE';
      arr[col] = v;
    });
  });
  for (var i = 0; i < m.length; i++) { m[i] = m[i] || []; for (var j = 0; j < m[i].length; j++) if (m[i][j] === undefined) m[i][j] = ''; }
  return m;
}
function readXlsx(buf) { // → Promise<[{nama, matrix}]> (sheet "Data Kader" didahulukan)
  var z; try { z = zipEntries(buf); } catch (e) { return Promise.reject(e); }
  return Promise.all([entText(z, 'xl/workbook.xml'), entText(z, 'xl/_rels/workbook.xml.rels'), entText(z, 'xl/sharedStrings.xml')]).then(function (r) {
    var wb = xmlDoc(r[0]), rel = {}, ss = [];
    els(xmlDoc(r[1]), 'Relationship').forEach(function (x) { rel[x.getAttribute('Id')] = x.getAttribute('Target'); });
    if (r[2]) els(xmlDoc(r[2]), 'si').forEach(function (si) { ss.push(els(si, 't').filter(function (t) { return !t.parentNode || t.parentNode.localName !== 'rPh'; }).map(function (t) { return t.textContent; }).join('')); });
    var sh = els(wb, 'sheet').map(function (s) { var id = s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || s.getAttribute('r:id'), tg = rel[id] || ''; return { nama: s.getAttribute('name') || '', path: tg.charAt(0) === '/' ? tg.slice(1) : 'xl/' + tg }; });
    if (!sh.length) throw new Error('Tidak ada lembar kerja di file ini.');
    sh.sort(function (a, b) { return (/data\s*kader/i.test(b.nama) ? 1 : 0) - (/data\s*kader/i.test(a.nama) ? 1 : 0); });
    return sh.reduce(function (pr, s) { return pr.then(function (acc) { return entText(z, s.path).then(function (x) { acc.push({ nama: s.nama, matrix: x ? sheetMatrix(x, ss) : [] }); return acc; }); }); }, Promise.resolve([]));
  });
}
var TPL_B64 = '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';
function unduhTemplate() {
  try {
    var bin = atob(TPL_B64), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    var u = URL.createObjectURL(new Blob([a], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })), l = document.createElement('a'); l.href = u; l.download = 'Template_Impor_Kader_Naqib.xlsx'; document.body.appendChild(l); l.click();
    setTimeout(function () { URL.revokeObjectURL(u); l.remove(); }, 4000); toast('Template diunduh', 'ok');
  } catch (e) { toast('Gagal mengunduh template', 'err'); }
}
/* ── Unduh data (Excel) — penulis .xlsx bawaan, tanpa pustaka luar ── */
var CRC_T = null;
function crc32(u8) { if (!CRC_T) { CRC_T = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC_T[n] = c >>> 0; } } var c2 = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c2 = CRC_T[(c2 ^ u8[i]) & 255] ^ (c2 >>> 8); return (c2 ^ 0xFFFFFFFF) >>> 0; }
function zipStore(files) { // files: [{n, t}] → Uint8Array (tanpa kompresi)
  var enc = new TextEncoder(), parts = [], cen = [], off = 0;
  files.forEach(function (f) {
    var nm = enc.encode(f.n), d = enc.encode(f.t), crc = crc32(d), h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, 0, true); h.setUint16(12, 0x21, true);
    h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), nm, d);
    var c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, 0, true); c.setUint16(14, 0x21, true);
    c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + d.length;
  });
  var cl = 0; cen.forEach(function (x) { cl += x.length; });
  var e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cl, true); e.setUint32(16, off, true);
  var all = parts.concat(cen, [new Uint8Array(e.buffer)]), tot = 0; all.forEach(function (x) { tot += x.length; });
  var out = new Uint8Array(tot), o = 0; all.forEach(function (x) { out.set(x, o); o += x.length; }); return out;
}
function xmlEsc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
function colName(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
function buatXlsx(judul, matrix, lebar) {
  var rows = matrix.map(function (r, ri) {
    return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) { return v === '' || v == null ? '' : '<c r="' + colName(ci) + (ri + 1) + '" t="inlineStr"' + (ri === 0 ? ' s="1"' : '') + '><is><t xml:space="preserve">' + xmlEsc(v) + '</t></is></c>'; }).join('') + '</row>';
  }).join('');
  var cols = '<cols>' + lebar.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>';
  var ns = 'http://schemas.openxmlformats.org/', X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return zipStore([
    { n: '[Content_Types].xml', t: X + '<Types xmlns="' + ns + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
    { n: '_rels/.rels', t: X + '<Relationships xmlns="' + ns + 'package/2006/relationships"><Relationship Id="rId1" Type="' + ns + 'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
    { n: 'xl/workbook.xml', t: X + '<workbook xmlns="' + ns + 'spreadsheetml/2006/main" xmlns:r="' + ns + 'officeDocument/2006/relationships"><sheets><sheet name="' + xmlEsc(judul) + '" sheetId="1" r:id="rId1"/></sheets></workbook>' },
    { n: 'xl/_rels/workbook.xml.rels', t: X + '<Relationships xmlns="' + ns + 'package/2006/relationships"><Relationship Id="rId1" Type="' + ns + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + ns + 'officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
    { n: 'xl/styles.xml', t: X + '<styleSheet xmlns="' + ns + 'spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F766E"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="49" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' },
    { n: 'xl/worksheets/sheet1.xml', t: X + '<worksheet xmlns="' + ns + 'spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' + cols + '<sheetData>' + rows + '</sheetData></worksheet>' }
  ]);
}
function unduhData() {
  var d = S.kl; if (!d || !d.kader.length) { toast('Belum ada data untuk diunduh', 'err'); return; }
  var adm = S.user.peran === 'Admin';
  var head = ['ID Kader', 'Nama Lengkap', 'Jenis Kelamin', 'Peran', 'Level', 'Daerah/Kecamatan', 'Kelurahan/Nagari', 'Naqib/Naqibah Pembina', 'Nama Liqo Usrah', 'Hari Liqo Usrah', 'Jam Liqo', 'No. WhatsApp'].concat(adm ? ['Status'] : []);
  var m = [head].concat(d.kader.map(function (k) { return [k.id_kader, k.nama, k.jenis_kelamin || '', k.peran, k.level || '', k.wilayah || '', k.nagari || '', k.id_naqib || '', k.nama_liqo_usrah || '', k.hari_liqo_usrah || '', k.jam_liqo || '', k.no_wa || ''].concat(adm ? [k.status] : []); }));
  try {
    var bytes = buatXlsx('Data Kader', m, [12, 28, 14, 10, 12, 20, 22, 16, 22, 14, 10, 16, 10]);
    var u = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })), l = document.createElement('a');
    l.href = u; l.download = 'Data_' + (adm ? 'Kader' : 'Binaan') + '_AmalKu_' + new Date().toISOString().slice(0, 10) + '.xlsx'; document.body.appendChild(l); l.click();
    setTimeout(function () { URL.revokeObjectURL(u); l.remove(); }, 4000); toast('Data diunduh. Ubah di Excel lalu unggah lewat Impor Excel untuk memperbarui.', 'ok');
  } catch (e) { toast('Gagal membuat file Excel', 'err'); }
}
/* ===== Kartu login kader (Admin) ===== */
var KT = { daftar: [], sel: {}, kartu: [], url: '', nama: '' };
function formKartu() {
  modal('<div class="empty" style="padding:24px"><p class="b">Memuat data kader…</p></div>');
  call('kaderList', {}).then(function (d) {
    KT.daftar = (d.kader || []).filter(function (k) { return k.status !== 'Nonaktif' && k.peran !== 'Admin'; }); KT.sel = {}; KT.daftar.forEach(function (k) { KT.sel[k.id_kader] = 1; });
    var wil = {}; KT.daftar.forEach(function (k) { wil[k.wilayah || ''] = 1; });
    modal('<div class="row sp"><h2 class="h2">Cetak Kartu Login</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div>' +
      '<p class="sm mut" style="margin-top:4px">Pilih kader yang kartunya akan dicetak. Kartu memuat ID Kader, PIN awal, dan alamat aplikasi.</p>' +
      '<div class="grid2"><div><label class="lbl" for="kt_w">Daerah</label><select class="sel" id="kt_w" onchange="ktTampil()"><option value="*">Semua daerah</option>' + Object.keys(wil).sort().map(function (w) { return '<option value="' + esc(w) + '">' + esc(w || 'Belum diisi') + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="lbl" for="kt_p">Peran</label><select class="sel" id="kt_p" onchange="ktTampil()"><option value="*">Kader &amp; Naqib</option><option>Kader</option><option>Naqib</option></select></div></div>' +
      '<input class="inp" id="kt_q" placeholder="Cari nama / ID…" oninput="ktTampil()" style="margin-top:8px"><div class="row sp" style="margin-top:8px"><span class="sm mut" id="kt_info"></span><button class="lnk" style="width:auto;padding:4px 8px" onclick="ktSemua()">Pilih / kosongkan semua tampil</button></div>' +
      '<div id="kt_list" style="max-height:30vh;overflow:auto;border:1px solid var(--line);border-radius:12px;margin-top:6px"></div>' +
      '<label class="row g8" style="margin-top:12px;align-items:flex-start"><input type="checkbox" id="kt_acak" checked style="margin-top:3px"><span class="sm"><b>PIN acak berbeda untuk tiap kader</b><br><span class="mut">Lebih aman daripada PIN awal sama (123456). Hanya untuk kader yang belum mengganti PIN. Kartu lama yang sudah dibagikan tidak berlaku lagi.</span></span></label>' +
      '<div class="err" id="kt_err"></div><button class="btn pri blk" id="kt_go" onclick="buatKartu()">Buat Kartu</button>');
    ktTampil();
  }).catch(function (e) { modal('<p class="err">' + esc(e.message) + '</p><button class="btn blk" onclick="closeModal()">Tutup</button>'); });
}
function ktFiltered() {
  var w = $('#kt_w').value, p = $('#kt_p').value, q = ($('#kt_q').value || '').toLowerCase();
  return KT.daftar.filter(function (k) { return (w === '*' || (k.wilayah || '') === w) && (p === '*' || k.peran === p) && (!q || (k.nama + ' ' + k.id_kader).toLowerCase().indexOf(q) > -1); });
}
function ktTampil() {
  var l = ktFiltered(), n = Object.keys(KT.sel).length;
  $('#kt_list').innerHTML = l.slice(0, 120).map(function (k) { return '<label class="row g8" style="padding:8px 10px;border-bottom:1px solid var(--line)"><input type="checkbox" ' + (KT.sel[k.id_kader] ? 'checked' : '') + ' onchange="ktPilih(\'' + esc(k.id_kader) + '\',this.checked)"><span class="grow"><b>' + esc(k.nama) + '</b><br><span class="sm mut">' + esc(k.id_kader) + ' • ' + esc(k.peran) + (k.wilayah ? ' • ' + esc(k.wilayah) : '') + '</span></span></label>'; }).join('') || '<div class="empty" style="padding:14px"><p class="sm mut">Tidak ada kader yang cocok</p></div>';
  $('#kt_info').textContent = n + ' dipilih • ' + l.length + ' tampil' + (l.length > 120 ? ' (120 pertama)' : '');
  var b = $('#kt_go'); if (b) b.disabled = !n;
}
function ktPilih(id, on) { if (on) KT.sel[id] = 1; else delete KT.sel[id]; ktTampil(); }
function ktSemua() { var l = ktFiltered(), semua = l.every(function (k) { return KT.sel[k.id_kader]; }); l.forEach(function (k) { if (semua) delete KT.sel[k.id_kader]; else KT.sel[k.id_kader] = 1; }); ktTampil(); }
function buatKartu() {
  var ids = Object.keys(KT.sel), b = $('#kt_go'); if (!ids.length) return;
  if (ids.length > 300) { $('#kt_err').textContent = 'Maksimal 300 kartu sekali cetak. Kurangi pilihan.'; return; }
  var acak = $('#kt_acak').checked;
  if (acak && !confirm('PIN awal ' + ids.length + ' kader yang belum mengganti PIN akan diganti dengan PIN acak baru. Kartu lama yang sudah dibagikan tidak berlaku lagi. Lanjutkan?')) return;
  btnBusy(b, true, 'Membuat kartu…'); $('#kt_err').textContent = '';
  call('kartuLogin', { ids: ids, acak: acak }, { retry: false }).then(function (r) {
    KT.kartu = r.kartu; KT.nama = r.nama_aplikasi || 'AmalKu PKS'; KT.url = lsGet('mut_kt_url') || r.url || ''; lsDel(ckey('kader')); paintKartu();
  }).catch(function (e) { btnBusy(b, false); b.textContent = 'Buat Kartu'; $('#kt_err').textContent = e.message; });
}
function kartuHtml(k) {
  var logo = (S.cfg || {}).logo_url;
  return '<div class="kt"><div class="kt-h"><span class="kt-lg">' + (logo ? '<img src="' + esc(logo) + '" alt="">' : '') + '</span><div><b>' + esc(KT.nama) + '</b><span>Kartu Login Kader</span></div></div>' +
    '<div class="kt-b"><div class="kt-n">' + esc(k.nama) + '</div><div class="kt-s">' + esc(k.peran === 'Naqib' ? 'Naqib/Naqibah' : 'Kader') + (k.wilayah ? ' • ' + esc(k.wilayah) : '') + '</div>' +
    '<div class="kt-c"><div><small>ID KADER</small><b>' + esc(k.id) + '</b></div><div><small>PIN</small>' + (k.pin ? '<b>' + esc(k.pin) + '</b>' : '<b style="font-size:10px;letter-spacing:0">Sudah diganti</b>') + '</div></div>' +
    '<div class="kt-u">' + (k.pin ? 'Segera ganti PIN setelah masuk. Jangan bagikan PIN.' : 'PIN sudah Anda ganti. Lupa PIN? Hubungi admin/naqib.') + '<br>' + esc(KT.url || '(isi alamat aplikasi)') + '</div></div></div>';
}
function paintKartu() {
  var sudah = KT.kartu.filter(function (k) { return !k.pin; }).length;
  modal('<div class="row sp"><h2 class="h2">' + KT.kartu.length + ' Kartu Siap</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div>' +
    (sudah ? '<p class="sm" style="margin-top:6px;color:var(--am)">' + sudah + ' kader sudah mengganti PIN sendiri, jadi PIN-nya tidak dapat ditampilkan. Kartunya hanya memuat ID. Gunakan Reset PIN bila ada yang lupa.</p>' : '') +
    '<label class="lbl" for="kt_url">Alamat aplikasi (tampil di kartu)</label><input class="inp" id="kt_url" value="' + esc(KT.url) + '" placeholder="https://script.google.com/macros/s/…/exec" oninput="ktUrl(this.value)">' +
    '<p class="sm mut" style="margin-top:8px">Pratinjau kartu pertama:</p><div class="ktprev">' + KT.kartu.slice(0, 1).map(kartuHtml).join('') + '</div>' +
    '<p class="sm mut" style="margin-top:8px">Tekan Cetak, lalu pilih printer atau &quot;Simpan sebagai PDF&quot;. Satu lembar A4 memuat 10 kartu. Gunting mengikuti garis putus-putus. <b>Simpan/musnahkan hasil cetak dengan aman karena memuat PIN.</b></p>' +
    '<div class="row g8" style="margin-top:10px"><button class="btn grow" onclick="closeModal()">Tutup</button><button class="btn pri grow" onclick="cetakKartu()">' + ic('file') + ' Cetak</button></div>');
}
function ktUrl(v) { KT.url = v.trim(); lsSet('mut_kt_url', KT.url); var p = document.querySelector('.ktprev'); if (p) p.innerHTML = KT.kartu.slice(0, 1).map(kartuHtml).join(''); }
function cetakKartu() {
  var el = $('#kartuPrint'); if (!el) { el = document.createElement('div'); el.id = 'kartuPrint'; document.body.appendChild(el); }
  el.innerHTML = '<div class="ktgrid">' + KT.kartu.map(kartuHtml).join('') + '</div>'; document.body.classList.add('print-kartu');
  var bersih = function () { document.body.classList.remove('print-kartu'); el.innerHTML = ''; window.removeEventListener('afterprint', bersih); };
  window.addEventListener('afterprint', bersih); setTimeout(function () { window.print(); }, 150);
}
function formImpor() {
  IMP = { rows: [], ok: 0 };
  modal('<div class="row sp"><h2 class="h2">Impor Kader & Naqib</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div>' +
    '<p class="sm mut" style="margin-top:6px">Tambahkan banyak ' + (S.user.peran === 'Admin' ? 'kader dan naqib/naqibah' : 'kader binaan') + ' sekaligus dari Excel, atau perbarui data yang sudah ada (baris dengan ID Kader). Sistem otomatis mengecek data ganda.</p>' +
    '<button class="btn blue blk" style="margin-top:10px" onclick="unduhTemplate()">' + ic('file') + ' 1. Unduh Template Excel</button>' +
    '<label class="lbl" for="ifile">2. Unggah file yang sudah diisi (.xlsx / .csv)</label><input type="file" accept=".xlsx,.csv,.tsv,.txt" class="inp" id="ifile" onchange="bacaFile(this)">' +
    '<details style="margin-top:10px"><summary class="sm b" style="cursor:pointer;color:var(--or)">Atau tempel dari Google Sheets / CSV</summary><textarea class="ta" id="itxt" style="margin-top:8px;min-height:110px" placeholder="Nama Lengkap,Jenis Kelamin,Peran,Level,Daerah,Naqib,Liqo Usrah,Hari,Jam,No WA&#10;Fathur Rahman,Laki-laki,Kader,Muntasib,Lima Kaum,Ahmad Fauzi,Al-Fatih,Sabtu,16.30,0812…" oninput="clearTimeout(window._it);window._it=setTimeout(prevTempel,350)"></textarea></details>' +
    '<div id="iprev" class="sm" style="margin-top:10px"></div><div class="err" id="ierr"></div>' +
    '<div class="row" style="margin-top:12px"><button class="btn grow" onclick="closeModal()">Batal</button><button class="btn pri grow" id="isv" onclick="kirimImpor()" disabled>Impor</button></div>');
}
function bacaFile(el) {
  var f = el.files[0]; if (!f) return; $('#ierr').textContent = ''; $('#iprev').innerHTML = '<span class="mut"><span class="spin"></span> Membaca file…</span>'; $('#isv').disabled = true;
  var r = new FileReader();
  if (/\.xls$/i.test(f.name)) { $('#iprev').innerHTML = ''; $('#ierr').textContent = 'Format .xls (Excel lama) tidak didukung. Buka di Excel lalu "Simpan sebagai" .xlsx, atau gunakan template.'; return; }
  if (/\.xlsx$/i.test(f.name)) {
    r.onload = function () {
      readXlsx(r.result).then(function (sheets) {
        var best = null; sheets.forEach(function (s) { if (best) return; var rr = rowsFromMatrix(s.matrix); if (rr.rows.length) best = rr; });
        setImpor(best || rowsFromMatrix(sheets[0].matrix));
      }).catch(function (e) { $('#iprev').innerHTML = ''; $('#ierr').textContent = e.message || 'File Excel tidak bisa dibaca.'; });
    }; r.readAsArrayBuffer(f);
  } else { r.onload = function () { setImpor(rowsFromMatrix(csvMatrix(r.result))); }; r.readAsText(f); }
}
function prevTempel() { var t = $('#itxt').value; if (!t.trim()) { IMP = { rows: [], ok: 0 }; $('#iprev').innerHTML = ''; $('#isv').disabled = true; return; } setImpor(rowsFromMatrix(csvMatrix(t))); }
function setImpor(r) {
  IMP = { rows: r.rows, ok: 0 }; $('#ierr').textContent = r.err || ''; $('#isv').disabled = true;
  if (!r.rows.length) { $('#iprev').innerHTML = ''; return; }
  if (r.rows.length > 500) { $('#iprev').innerHTML = ''; $('#ierr').textContent = 'Maksimal 500 baris per impor (file Anda ' + r.rows.length + ' baris). Bagi menjadi beberapa file.'; return; }
  $('#iprev').innerHTML = '<span class="mut"><span class="spin"></span> Memeriksa ' + r.rows.length + ' baris…</span>';
  call('importKader', { rows: r.rows, uji: true }, { retry: false }).then(function (d) {
    IMP.ok = d.berhasil;
    var h = d.berhasil ? '<b style="color:var(--em)">' + ic('check', '').replace('class="i ', 'style="width:16px;height:16px" class="i ') + ' ' + d.berhasil + ' baris siap diproses</b><div class="mut" style="margin-top:2px">' + (d.baru ? d.baru + ' data baru (' + d.kader + ' kader, ' + d.naqib + ' naqib/naqibah' + (d.admin ? ', ' + d.admin + ' admin' : '') + ')' : '') + (d.baru && d.ubah ? ' • ' : '') + (d.ubah ? d.ubah + ' data diperbarui' : '') + (d.sama ? ' • ' + d.sama + ' tidak berubah' : '') + '</div>' + (d.contoh && d.contoh.length ? '<div class="sm" style="margin-top:6px;padding:8px 10px;border-radius:12px;background:var(--card2)"><b>Perubahan:</b><div style="max-height:120px;overflow:auto;margin-top:2px">' + d.contoh.map(esc).join('<br>') + (d.ubah > d.contoh.length ? '<br>… dan ' + (d.ubah - d.contoh.length) + ' lainnya' : '') + '</div></div>' : '') : '<b style="color:var(--rose)">' + (d.sama ? 'Semua baris sama dengan data saat ini — tidak ada yang perlu diubah.' : 'Tidak ada baris yang bisa diproses.') + '</b>';
    if (d.total_gagal) h += '<div style="margin-top:8px;padding:10px;border-radius:12px;background:var(--rose-s);color:var(--rose)"><b>' + d.total_gagal + ' baris bermasalah (tidak diimpor):</b><div style="max-height:150px;overflow:auto;margin-top:4px">' + d.gagal.map(esc).join('<br>') + (d.total_gagal > d.gagal.length ? '<br>… dan ' + (d.total_gagal - d.gagal.length) + ' lainnya' : '') + '</div><div class="sm" style="margin-top:6px;color:var(--tx2)">Perbaiki di Excel lalu unggah ulang, atau lanjutkan untuk mengimpor baris yang valid saja.</div></div>';
    $('#iprev').innerHTML = h; var b = $('#isv'); b.disabled = !d.berhasil; b.textContent = d.berhasil ? 'Proses ' + d.berhasil + ' Baris' : 'Impor';
  }).catch(function (e) { $('#iprev').innerHTML = ''; $('#ierr').textContent = e.message; });
}
function kirimImpor() {
  var b = $('#isv'); btnBusy(b, true, 'Mengimpor…');
  call('importKader', { rows: IMP.rows }, { retry: false }).then(function (r) {
    lsDel(ckey('kader')); lsDel(ckey('wilayah')); viewKelola();
    modal('<h2 class="h2">Impor selesai</h2><p style="margin-top:8px">' + (r.baru ? '<b style="color:var(--em)">' + r.baru + '</b> akun baru ditambahkan (' + r.kader + ' kader, ' + r.naqib + ' naqib/naqibah). PIN awal: <b>' + esc(r.pin_awal) + '</b> — wajib diganti saat masuk pertama kali.<br>' : '') + (r.ubah ? '<b style="color:var(--em)">' + r.ubah + '</b> data diperbarui.<br>' : '') + (r.sama ? '<span class="mut">' + r.sama + ' baris tidak berubah.</span>' : '') + '</p>' + (r.total_gagal ? '<div class="sm" style="margin-top:8px;color:var(--rose)"><b>' + r.total_gagal + ' baris dilewati:</b><br>' + r.gagal.map(esc).join('<br>') + '</div>' : '') + '<button class="btn pri blk" style="margin-top:12px" onclick="closeModal()">Selesai</button>');
  }).catch(function (e) { btnBusy(b, false); $('#ierr').textContent = e.message; });
}
/* ── Pengaturan & skor ── */
var UDZUR = [['shalat_berjamaah', 'Shalat fardhu'], ['subuh_masjid', 'Subuh'], ['tilawah', "Tilawah Al-Qur'an"], ['qiyamul_lail', 'Tahajjud'], ['shalat_dhuha', 'Shalat dhuha'], ['olahraga', 'Olahraga'], ['matsurat', "Al-Ma'tsurat"], ['puasa_sunnah', 'Puasa sunnah'], ['ziyadah', "Ziyadah Al-Qur'an"], ['hadir_liqo', 'Kehadiran Liqo Usrah']];
function paintPengaturan(c) {
  if (S.path.indexOf('/kelola') !== 0) return;
  var f = function (id, lbl, v, ph) { return '<label class="lbl" for="s_' + id + '">' + lbl + '</label><input class="inp" id="s_' + id + '" value="' + esc(v) + '" placeholder="' + esc(ph || '') + '">'; };
  var html = '<div class="stack">' + kelolaHead() + '<div class="card"><h2 class="t-md">Identitas & Kop Cetak</h2>' + f('nama_aplikasi', 'Nama aplikasi', c.nama_aplikasi) + f('sub_judul', 'Sub judul (di header)', c.sub_judul) + f('nama_org', 'Nama organisasi (kop PDF)', c.nama_org) + f('kabupaten', 'Kabupaten (kop PDF)', c.kabupaten) + f('bidang', 'Bidang', c.bidang) + f('alamat', 'Alamat', c.alamat) + f('no_dok_prefix', 'Awalan nomor dokumen', c.no_dok_prefix) + '<label class="lbl">Logo aplikasi (opsional)</label><div class="row" style="gap:12px;align-items:center"><div class="logo" id="s_logo_prev" style="flex:none;width:56px;height:56px;border-radius:14px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:var(--card2)">' + (c.logo_url ? '<img src="' + esc(c.logo_url) + '" alt="" style="width:100%;height:100%;object-fit:contain">' : logoImg(false)) + '</div><div class="grow"><input type="file" id="s_logo_file" accept="image/png,image/jpeg,image/webp,image/gif" style="display:none" onchange="pilihLogo(this)"><button class="btn" type="button" onclick="$(\'#s_logo_file\').click()">' + ic('plus') + ' Unggah Logo</button> <button class="btn" type="button" onclick="hapusLogo()">Hapus</button></div></div><input type="hidden" id="s_logo_url" value="' + esc(c.logo_url || '') + '"><p class="sm mut" id="s_logo_info">Logo tampil di header dan di halaman masuk. PNG/JPG, otomatis diperkecil. Disarankan logo persegi dengan latar transparan atau polos.</p>' +
    '<label class="lbl">Foto latar halaman masuk (opsional)</label><div class="row" style="gap:12px;align-items:center"><div id="s_bg_prev" style="flex:none;width:96px;height:64px;border-radius:12px;overflow:hidden;background:var(--card2) center/cover no-repeat;' + (c.bg_login ? 'background-image:url(' + c.bg_login + ');opacity:.45' : '') + '"></div><div class="grow"><input type="file" id="s_bg_file" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="pilihBg(this)"><button class="btn" type="button" onclick="$(\'#s_bg_file\').click()">' + ic('plus') + ' Unggah Foto</button> <button class="btn" type="button" onclick="hapusBg()">Hapus</button></div></div><input type="hidden" id="s_bg_login" value="' + esc(c.bg_login || '') + '"><p class="sm mut" id="s_bg_info">Foto otomatis dibuat pudar agar tulisan tetap jelas. Disarankan foto lanskap (masjid, kegiatan kader, dll).</p>' +
    '<label class="lbl" for="s_pengumuman">Pengumuman di Beranda & Daerah</label><textarea class="ta" id="s_pengumuman" maxlength="400">' + esc(c.pengumuman || '') + '</textarea></div>' +
    '<div class="card"><h2 class="t-md">Aturan Pengisian</h2><div class="grid2"><div>' + f('batas_koreksi', 'Batas koreksi (hari)', c.batas_koreksi) + '</div><div>' + f('target_tilawah', 'Target tilawah (lembar)', c.target_tilawah) + '</div></div>' + f('target_olahraga', 'Target olahraga (menit)', c.target_olahraga) + f('target_ziyadah', "Target ziyadah Al-Qur'an (ayat)", c.target_ziyadah) + '</div>' +
    '<div class="card"><h2 class="t-md">Target Harian</h2><p class="sm mut">Centang amalan yang menjadi target harian kader. Bila semua target tercapai, kader mendapat pesan syukur; bila belum, kader mendapat pesan penyemangat. Tidak ada skor atau peringkat. Kehadiran Liqo hanya dihitung pada hari Liqo, dan amalan yang diberi udzur tidak dihitung. Target tilawah dan olahraga diatur di bagian Aturan Pengisian di atas.</p>' + UDZUR.map(function (u) { return '<label class="row" style="padding:8px 0;gap:10px"><input type="checkbox" id="t_' + u[0] + '"' + (((c.target_amalan || []).indexOf(u[0]) >= 0) ? ' checked' : '') + ' style="width:20px;height:20px;accent-color:var(--em)"><span>' + u[1] + '</span></label>'; }).join('') + '</div>' +
    '<div class="card"><h2 class="t-md">Keringanan Udzur</h2><p class="sm mut">Kader memilih jenis udzur saat mengisi: haid/nifas (khusus perempuan), sakit, safar, atau lainnya. Amalan yang diberi keringanan tidak dihitung dalam target pada hari itu. Pilihan di bawah adalah <b>isian awal untuk haid/nifas</b>; kader masih bisa mengubahnya. Haid/nifas hanya terlihat oleh kader itu sendiri, sedangkan sakit/safar/lainnya terlihat oleh naqib/naqibah untuk pendampingan.</p>' + UDZUR.map(function (u) { return '<label class="row" style="padding:8px 0;gap:10px"><input type="checkbox" id="u_' + u[0] + '"' + (((c.udzur_amalan || []).indexOf(u[0]) >= 0) ? ' checked' : '') + ' style="width:20px;height:20px;accent-color:var(--em)"><span>' + u[1] + '</span></label>'; }).join('') + '<div style="margin-top:8px">' + f('batas_udzur_sakit', 'Tandai bila udzur sakit/safar berlangsung ≥ ... hari berturut-turut (1–14)', c.batas_udzur_sakit || 7) + '</div></div>' +
    '<div class="card"><h2 class="t-md">Batas Status Laporan</h2><p class="sm mut">Pada laporan PDF, amalan berstatus "Tercapai" bila terpenuhi pada minimal persentase hari berikut (50–100).</p>' + f('ambang_target', 'Batas Tercapai (%)', c.ambang_target || 80) + '</div>' +
    '<div class="card"><h2 class="t-md">Tanggal Hijriyah</h2><p class="sm mut">Tanggal Hijriyah berganti otomatis setelah Maghrib (pukul 18.00 WIB). Bila berbeda dengan kalender Kemenag, atur koreksi di bawah: 0 = bawaan, -1 = mundur sehari, 1 = maju sehari.</p>' + f('hijri_koreksi', 'Koreksi tanggal Hijriyah (-2 sampai 2 hari)', c.hijri_koreksi || 0) + '</div>' +
    '<div class="card"><h2 class="t-md">Semangat &amp; Peringkat</h2><p class="sm mut">Peringkat Usrah menampilkan target bersama per kelompok (bukan peringkat perorangan). Matikan bila tidak diinginkan.</p><label class="lbl" for="s_peringkat_liqo">Peringkat Usrah di Beranda kader</label><select class="sel" id="s_peringkat_liqo"><option value="on"' + (c.peringkat_liqo === 'off' ? '' : ' selected') + '>Tampilkan</option><option value="off"' + (c.peringkat_liqo === 'off' ? ' selected' : '') + '>Sembunyikan</option></select></div>' +
    '<button class="btn pri blk" id="ssv" onclick="simpanSet()">Simpan Pengaturan</button></div>';
  $('#view').innerHTML = html;
}
function pilihLogo(inp) {
  var f = inp.files && inp.files[0]; if (!f) return; var info = $('#s_logo_info');
  if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type)) { info.textContent = 'File harus berupa gambar PNG, JPG, WEBP, atau GIF.'; return; }
  if (f.size > 8 * 1024 * 1024) { info.textContent = 'Ukuran file terlalu besar (maksimal 8 MB).'; return; }
  var url = URL.createObjectURL(f), im = new Image();
  im.onload = function () {
    var M = 192, r = Math.min(1, M / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * r)), h = Math.max(1, Math.round(im.height * r));
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h); URL.revokeObjectURL(url);
    var d = cv.toDataURL('image/png'); if (d.length > 40000) d = cv.toDataURL('image/jpeg', 0.85);
    if (d.length > 44000) { info.textContent = 'Gambar terlalu rumit. Gunakan logo yang lebih sederhana.'; return; }
    $('#s_logo_url').value = d; $('#s_logo_prev').innerHTML = '<img src="' + d + '" alt="" style="width:100%;height:100%;object-fit:contain">'; info.textContent = 'Logo siap. Tekan "Simpan Pengaturan" untuk menerapkan.';
  };
  im.onerror = function () { URL.revokeObjectURL(url); info.textContent = 'Gambar tidak dapat dibaca.'; }; im.src = url;
}
function pilihBg(inp) {
  var f = inp.files && inp.files[0]; if (!f) return; var info = $('#s_bg_info');
  if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { info.textContent = 'File harus berupa gambar PNG, JPG, atau WEBP.'; return; }
  if (f.size > 12 * 1024 * 1024) { info.textContent = 'Ukuran file terlalu besar (maksimal 12 MB).'; return; }
  var url = URL.createObjectURL(f), im = new Image();
  im.onload = function () {
    var d = '', M = 900;
    for (var t = 0; t < 8 && (!d || d.length > 46000); t++) {
      var r = Math.min(1, M / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(im.width * r)); cv.height = Math.max(1, Math.round(im.height * r));
      var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0, cv.width, cv.height);
      d = cv.toDataURL('image/jpeg', Math.max(0.3, 0.6 - t * 0.05)); M = Math.round(M * 0.85);
    }
    URL.revokeObjectURL(url);
    if (d.length > 46000) { info.textContent = 'Foto terlalu rumit untuk diperkecil. Coba foto lain.'; return; }
    $('#s_bg_login').value = d; var pv = $('#s_bg_prev'); pv.style.backgroundImage = 'url(' + d + ')'; pv.style.opacity = '.45'; info.textContent = 'Foto siap. Tekan "Simpan Pengaturan" untuk menerapkan.';
  };
  im.onerror = function () { URL.revokeObjectURL(url); info.textContent = 'Gambar tidak dapat dibaca.'; }; im.src = url;
}
function hapusBg() { $('#s_bg_login').value = ''; $('#s_bg_prev').style.backgroundImage = 'none'; $('#s_bg_info').textContent = 'Foto latar dihapus. Tekan "Simpan Pengaturan" untuk menerapkan.'; }
function hapusLogo() { $('#s_logo_url').value = ''; $('#s_logo_prev').innerHTML = logoImg(false); $('#s_logo_info').textContent = 'Logo dihapus. Tekan "Simpan Pengaturan" untuk menerapkan.'; }
function simpanSet() {
  var p = {}; ['nama_aplikasi', 'sub_judul', 'nama_org', 'kabupaten', 'bidang', 'alamat', 'no_dok_prefix', 'logo_url', 'bg_login', 'pengumuman', 'batas_koreksi', 'batas_udzur_sakit', 'hijri_koreksi', 'ambang_target', 'target_ziyadah', 'target_tilawah', 'target_olahraga', 'peringkat_liqo'].forEach(function (k) { p[k] = $('#s_' + k).value; });
  p.target_amalan = UDZUR.filter(function (u) { return $('#t_' + u[0]).checked; }).map(function (u) { return u[0]; });
  p.udzur_amalan = UDZUR.filter(function (u) { return $('#u_' + u[0]).checked; }).map(function (u) { return u[0]; });
  var b = $('#ssv'); btnBusy(b, true, 'Menyimpan…');
  call('simpanPengaturan', p, { retry: false }).then(function () { btnBusy(b, false); toast('Pengaturan tersimpan', 'ok'); lsSet('mut_brand', JSON.stringify({ logo_url: p.logo_url || '', bg_login: p.bg_login || '', nama_aplikasi: p.nama_aplikasi || '' })); return bootstrap(); }).catch(function (e) { btnBusy(b, false); toast(e.message, 'err'); });
}

/* ============================================================
 * CETAK REKAP PDF
 * ============================================================ */
function cetakOpsi() { var r = S.user.peran, o = r === 'Admin' ? [] : [['saya', 'Pribadi Saya']]; if (r !== 'Kader') o.push(['binaan', r === 'Admin' ? 'Semua Usrah' : 'Usrah Binaan']); if (r === 'Admin') o.push(['semua', 'Tanah Datar']); return o; }
function viewCetak() {
  S.cp = S.cp || { cakupan: S.user.peran === 'Admin' ? 'semua' : 'saya', periode: 'bulan', grafik: 1, kkap: 1, ringkas: 0, detail: 1, detail_kader: 0 };
  if (!cetakOpsi().some(function (o) { return o[0] === S.cp.cakupan; })) S.cp.cakupan = cetakOpsi()[0][0];
  var t = today(); S.cp.from = S.cp.from || t.slice(0, 8) + '01'; S.cp.to = S.cp.to || t;
  paintCetak(); prevCetak();
}
function cpSet(k, v) { if (k === 'periode') { cpMode(v); return; } S.cp[k] = v; if (k === 'ringkas' && v) S.cp.detail = 0; if (k === 'detail' && v) S.cp.ringkas = 0; paintCetak(); if (k === 'cakupan' || k === 'periode' || k === 'from' || k === 'to') prevCetak(); }
/* Unduh rekap per tahun & bulan pilihan */
function cpTahun() { var t = +today().slice(0, 4), d = S.home && S.home.daftar ? +String(S.home.daftar).slice(0, 4) : t - 2, a = []; for (var y = t; y >= Math.min(d, t) && y >= t - 5; y--) a.push(y); return a; }
function cpHitung() { var c = S.cp, y = +c.tahun, m = +c.bulan, t = today(), akhir = new Date(Date.UTC(y, m, 0)).getUTCDate(), mm = (m < 10 ? '0' : '') + m; c.periode = 'custom'; c.from = y + '-' + mm + '-01'; var to = y + '-' + mm + '-' + (akhir < 10 ? '0' : '') + akhir; c.to = to > t ? t : to; }
function cpMode(pm) {
  var c = S.cp, t = today(); c.pm = pm;
  if (pm === 'pilih') { c.tahun = c.tahun || +t.slice(0, 4); c.bulan = c.bulan || +t.slice(5, 7); cpHitung(); }
  else if (pm === 'custom') { c.periode = 'custom'; c.from = c.from || t.slice(0, 8) + '01'; c.to = c.to || t; }
  else c.periode = pm;
  paintCetak(); prevCetak();
}
function cpBulan(k, v) {
  var c = S.cp, t = today(); c[k] = +v;
  if (+c.tahun === +t.slice(0, 4) && +c.bulan > +t.slice(5, 7)) c.bulan = +t.slice(5, 7);
  cpHitung(); paintCetak(); prevCetak();
}
function paintCetak() {
  var c = S.cp, ops = cetakOpsi(), t = today(), pm = c.pm || c.periode;
  var chk = function (k, ico, lbl) { return '<label class="row" style="padding:12px;border-radius:12px;background:var(--card2);cursor:pointer"><span style="color:var(--em)">' + ic(ico) + '</span><span class="grow b">' + lbl + '</span><input type="checkbox" ' + (c[k] ? 'checked' : '') + ' onchange="cpSet(\'' + k + '\',this.checked?1:0)" style="width:22px;height:22px;accent-color:var(--or)"></label>'; };
  var html = '<div class="stack"><button class="btn sm" style="align-self:flex-start" onclick="go(\'/' + (S.cetakDari || 'riwayat') + '\')">' + ic('back') + ' Kembali</button><div class="card hl"><div class="row"><span class="ico or" style="background:var(--pr);color:#fff">' + ic('file') + '</span><div><h1 class="h2">Konfigurasi Laporan PDF</h1><p class="sm mut">Dokumen resmi terverifikasi ' + esc((S.cfg && S.cfg.nama_org) || '') + '</p></div></div></div>' +
    '<div class="card"><div class="row sp"><b>' + ic('users', '') + ' Cakupan Laporan</b><span class="sm mut">Pilih Entitas</span></div><div class="seg or" style="margin-top:10px">' + ops.map(function (o) { return '<button class="' + (c.cakupan === o[0] ? 'on' : '') + '" onclick="cpSet(\'cakupan\',\'' + o[0] + '\')">' + o[1] + '</button>'; }).join('') + '</div>' +
    '<div class="row sp" style="margin-top:16px"><b>' + ic('cal', '') + ' Periode Rekapitulasi</b><span class="sm b" style="color:var(--em)">' + (pm === 'pilih' ? BLN[c.bulan - 1].slice(0, 3) + ' ' + c.tahun : BLN[+t.slice(5, 7) - 1].slice(0, 3) + ' ' + t.slice(0, 4)) + '</span></div><div class="chips" style="margin-top:8px">' + [['pekan', 'Pekan Ini'], ['bulan', 'Bulan Ini (' + BLN[+t.slice(5, 7) - 1].slice(0, 3) + ' ' + t.slice(0, 4) + ')'], ['pilih', 'Pilih Bulan'], ['custom', 'Rentang Kustom']].map(function (p) { return '<button class="chip or ' + (pm === p[0] ? 'on' : '') + '" onclick="cpMode(\'' + p[0] + '\')">' + p[1] + '</button>'; }).join('') + '</div>' +
    (pm === 'pilih' ? '<div class="grid2" style="margin-top:8px"><div><label class="sm mut" for="cp-thn">Tahun</label><select class="inp" id="cp-thn" style="width:100%;height:44px" onchange="cpBulan(\'tahun\',this.value)">' + cpTahun().map(function (y) { return '<option value="' + y + '"' + (+c.tahun === y ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select></div><div><label class="sm mut" for="cp-bln">Bulan</label><select class="inp" id="cp-bln" style="width:100%;height:44px" onchange="cpBulan(\'bulan\',this.value)">' + BLN.map(function (n, i) { var mx = (+c.tahun === +t.slice(0, 4) && i + 1 > +t.slice(5, 7)); return mx ? '' : '<option value="' + (i + 1) + '"' + (+c.bulan === i + 1 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div></div>' : '') +
    (pm === 'custom' ? '<div class="grid2" style="margin-top:8px"><input class="inp" type="date" value="' + c.from + '" max="' + t + '" onchange="cpSet(\'from\',this.value)" aria-label="Dari tanggal"><input class="inp" type="date" value="' + c.to + '" max="' + t + '" onchange="cpSet(\'to\',this.value)" aria-label="Sampai tanggal"></div>' : '') +
    '<div class="sm mut b" style="margin:16px 0 8px;text-transform:uppercase;letter-spacing:.04em">Komponen Ekstra</div><div class="stack">' + chk('detail', 'file', 'Laporan Detail (status tercapai / belum tiap amalan + tabel harian)') + (c.detail && c.cakupan === 'binaan' ? chk('detail_kader', 'users', 'Sertakan lembar detail tiap kader (maks. 40 kader)') : '') + chk('kkap', 'book', 'Sertakan Catatan Materi KKAP') + chk('grafik', 'trend', 'Grafik tren (format lama)') + chk('ringkas', 'file', 'Format Ringkas Lama (1 Lembar)') + '</div></div>' +
    (c.detail ? '<div class="card" style="background:var(--em-s)"><b class="sm">Isi Laporan Detail</b><ul class="sm" style="margin:6px 0 0 18px;line-height:1.6"><li>Status tiap amalan: <b>Tercapai</b> atau <b>Belum tercapai</b>, beserta jumlah hari</li><li>' + (c.cakupan === 'saya' ? 'Tabel harian (Ya / Belum / Udzur) dan rekap per pekan' : 'Matriks kader × amalan berwarna dan daftar kader yang perlu didampingi') + '</li><li>Status Tercapai bila ≥ ' + ((S.cfg && S.cfg.ambang_target) || 80) + '% hari memenuhi target (diatur admin)</li></ul></div>' : '') +
    '<h2 class="h2">' + ic('eye', '') + ' Pratinjau Dokumen</h2><div id="cprev"><div class="sk" style="height:200px"></div></div>' +
    '<button class="btn pri blk" id="cdl" onclick="unduhCetak()">' + ic('download') + ' Unduh Berkas PDF (A4)</button><div id="cdrv"></div><p class="sm mut" style="text-align:center">Salinan PDF juga tersimpan otomatis di folder Google Drive aplikasi.</p></div>';
  $('#view').innerHTML = html;
}
var prevT;
function prevCetak() {
  clearTimeout(prevT);
  prevT = setTimeout(function () {
    var c = S.cp, tk = S.nav, p = { cakupan: c.cakupan, periode: c.periode, from: c.from, to: c.to, liqo: c.liqo || '', wilayah: c.wilayah || '' };
    call('rekap', p).then(function (d) {
      if (tk !== S.nav || !$('#cprev')) return; var r = d.ringkasan, cfg = S.cfg || {};
      $('#cprev').innerHTML = '<div class="pdfprev"><div class="kop"><b>' + esc(cfg.nama_org || '') + '</b><br><span style="color:#EA580C;font-weight:700">' + esc(cfg.kabupaten || '') + '</span><br><span style="color:#475569">' + esc(cfg.bidang || '') + '</span></div><div style="text-align:center;font-weight:800;font-size:13px">REKAPITULASI MUTABA\'AH AMALAN YAUMI</div><div class="row sp" style="margin:8px 0;padding:8px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px"><div><span style="color:#475569">Entitas</span><br><b>' + esc(c.cakupan === 'saya' ? S.user.nama : (c.liqo ? 'Liqo Usrah ' + c.liqo : (c.cakupan === 'semua' ? cfg.kabupaten : 'Usrah Binaan'))) + '</b></div><div style="text-align:right"><span style="color:#475569">Periode</span><br><b>' + tglPanjang(d.periode.from) + ' – ' + tglPanjang(d.periode.to) + '</b></div></div>' +
        '<div class="grid2" style="grid-template-columns:repeat(4,1fr);gap:6px;text-align:center"><div style="padding:6px;background:#FFF7ED;border-radius:8px"><b style="color:#EA580C;font-size:15px">' + r.keaktifan + '%</b><br>Keaktifan</div><div style="padding:6px;background:#ECFDF5;border-radius:8px"><b style="color:#059669;font-size:15px">' + r.target_persen + '%</b><br>Target</div><div style="padding:6px;background:#F8FAFC;border-radius:8px"><b style="font-size:15px">' + r.subuh + '%</b><br>Subuh</div><div style="padding:6px;background:#F8FAFC;border-radius:8px"><b style="font-size:15px">' + r.tilawah + '%</b><br>Tilawah</div></div>' +
        '<table style="margin-top:8px"><tr><th>Nama Kader</th><th>Subuh</th><th>Tilawah</th><th>Target</th></tr>' + d.kader.slice(0, 4).map(function (k) { return '<tr><td>' + esc(k.nama) + '</td><td>' + k.subuh + '%</td><td>' + k.tilawah + '%</td><td><b>' + k.target_penuh + ' hari</b></td></tr>'; }).join('') + '</table>' + (d.kader.length > 4 ? '<div style="text-align:center;color:#64748B;margin-top:4px">… dan ' + (d.kader.length - 4) + ' kader lainnya</div>' : '') + '</div>';
    }).catch(function (e) { if ($('#cprev')) $('#cprev').innerHTML = '<div class="empty card sm">' + esc(e.message) + '</div>'; });
  }, 250);
}
function unduhCetak() {
  var c = S.cp, b = $('#cdl'); btnBusy(b, true, 'Menyusun PDF…');
  call('cetak', { cakupan: c.cakupan, periode: c.periode, from: c.from, to: c.to, liqo: c.liqo || '', wilayah: c.wilayah || '', grafik: !!c.grafik, kkap: !!c.kkap, ringkas: !!c.ringkas, detail: !!c.detail, detail_kader: !!(c.detail && c.detail_kader && c.cakupan === 'binaan') }, { retry: false }).then(function (r) {
    btnBusy(b, false); unduhPdf(r); toast('PDF siap diunduh', 'ok');
    if (r.url) $('#cdrv').innerHTML = '<a class="btn blk" style="margin-top:8px" target="_blank" rel="noopener" href="' + esc(r.url) + '">' + ic('file') + ' Buka salinan di Google Drive</a>';
  }).catch(function (e) { btnBusy(b, false); toast(e.message, 'err'); });
}
function unduhPdf(r) {
  try {
    var bin = atob(r.base64), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    var u = URL.createObjectURL(new Blob([a], { type: 'application/pdf' })), l = document.createElement('a'); l.href = u; l.download = r.nama_file; document.body.appendChild(l); l.click();
    setTimeout(function () { URL.revokeObjectURL(u); l.remove(); }, 4000);
  } catch (e) { if (r.url) bukaUrl(r.url); }
}

/* ============================================================
 * START
 * ============================================================ */
document.addEventListener('visibilitychange', function () {
  if (document.visibilityState !== 'visible' || !S.token) return;
  flushPending();
  if (S.home && S.home.tanggal !== fD(new Date(Date.now() + 7 * 3600000))) bootstrap().then(draw); // pergantian hari
});

/* ============================================================
 * EFEK INTERAKSI v3: spotlight card, scroll reveal, header lengket,
 * tarik-untuk-segarkan, tombol melayang (FAB), tombol magnetik
 * Semua ringan (tanpa pustaka) dan mati otomatis bila perangkat memilih "kurangi gerakan".
 * ============================================================ */
var FX = { rm: false, hover: false };
try { FX.rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; FX.hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) { }

/* FAB: tombol utama untuk mengisi amalan (kader & naqib), di beranda dan riwayat */
function fabUpdate(seg) {
  var f = $('#fab'); if (!f) return;
  var ok = S.user && S.user.peran !== 'Admin' && (seg === 'beranda' || seg === 'riwayat');
  var sudah = !!(S.home && S.home.hari_ini);
  f.className = 'fab mag' + (ok ? ' on' : '') + (sudah ? '' : ' pulse');
  f.innerHTML = ic('edit') + '<span>' + (sudah ? 'Perbarui Isian' : 'Isi Amalan') + '</span>';
  f.tabIndex = ok ? 0 : -1; f.setAttribute('aria-hidden', ok ? 'false' : 'true');
}

/* Spotlight card: cahaya mengikuti kursor / jari */
function fxSpot(e) {
  if (FX.rm) return;
  var t = e.target && e.target.closest ? e.target.closest('.spot') : null; if (!t) return;
  var r = t.getBoundingClientRect();
  t.style.setProperty('--mx', (e.clientX - r.left) + 'px'); t.style.setProperty('--my', (e.clientY - r.top) + 'px');
}
document.addEventListener('pointermove', fxSpot, { passive: true });
document.addEventListener('pointerdown', fxSpot, { passive: true });

/* Tombol magnetik: tertarik pelan ke arah kursor (hanya perangkat dengan mouse) */
(function () {
  if (FX.rm) return; var cur = null;
  function lepas() { if (cur) { cur.style.transform = ''; cur.classList.remove('magon'); cur = null; } }
  document.addEventListener('pointermove', function (e) {
    if (!FX.hover || e.pointerType !== 'mouse') return;
    var near = null, els = document.querySelectorAll('.mag.on, #svb.mag, .mag:not(.fab)');
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') continue;
      var r = el.getBoundingClientRect(); if (!r.width) continue;
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy;
      if (Math.abs(dx) < r.width / 2 + 40 && Math.abs(dy) < r.height / 2 + 40) { near = el; near._d = [dx, dy]; break; }
    }
    if (!near) { lepas(); return; }
    if (cur && cur !== near) lepas();
    cur = near; near.classList.add('magon');
    near.style.transform = 'translate(' + Math.max(-9, Math.min(9, near._d[0] * .22)).toFixed(1) + 'px,' + Math.max(-7, Math.min(7, near._d[1] * .3)).toFixed(1) + 'px)';
  }, { passive: true });
  document.addEventListener('pointerleave', lepas); window.addEventListener('blur', lepas);
})();

/* Scroll reveal: kartu di bawah layar muncul pelan saat digulir ke sana */
var FXIO = null;
function fxScan() {
  var v = $('#view'); if (!v) return;
  var els = v.querySelectorAll('.card, .mt, .kc, .skc, .sec, .lnk');
  var vh = window.innerHeight || 700, i, el;
  for (i = 0; i < els.length; i++) {
    el = els[i];
    if (!el.classList.contains('spot') && (el.classList.contains('card') || el.classList.contains('mt') || el.classList.contains('kc'))) el.classList.add('spot');
    if (el._rv || FX.rm || !FXIO) continue;
    el._rv = 1;
    if (el.getBoundingClientRect().top < vh * .96) continue; // sudah terlihat: jangan disembunyikan
    el.classList.add('rv'); FXIO.observe(el);
  }
}
(function () {
  if ('IntersectionObserver' in window) {
    FXIO = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { var tg = en.target; tg.classList.add('rvin'); FXIO.unobserve(tg); setTimeout(function () { tg.classList.remove('rv', 'rvin'); }, 650); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: .05 });
  }
  var q = 0, app = $('#app');
  function sched() { if (q) return; q = requestAnimationFrame(function () { q = 0; try { fxScan(); } catch (e) { } }); }
  if (app && window.MutationObserver) new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.id === 'view' || (t.closest && t.closest('#view'))) { sched(); return; } }
  }).observe(app, { childList: true, subtree: true });
})();

/* Header lengket: bar mini muncul setelah hero beranda tergulir; FAB menepi saat menggulir turun */
(function () {
  var lastY = 0, tk = 0;
  function onScroll() {
    if (tk) return; tk = requestAnimationFrame(function () {
      tk = 0; var y = window.pageYOffset || 0, tp = $('#top'), mi = $('#mini'), fb = $('#fab');
      if (tp) tp.classList.toggle('sc', y > 8);
      if (mi) { var hero = tp && tp.classList.contains('hero'), lim = tp ? tp.offsetHeight - 60 : 200; mi.classList.toggle('on', !!hero && y > lim); }
      if (fb) fb.classList.toggle('away', y > lastY + 4 && y > 120);
      if (fb && y < lastY - 4) fb.classList.remove('away');
      lastY = y;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* Tarik untuk menyegarkan (hanya layar sentuh, hanya bila sudah di paling atas) */
function refreshNow() {
  var p = S.path.split('?')[0], seg = p.split('/')[1] || 'beranda';
  try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('mut:' + (S.user ? S.user.id : '-') + ':') === 0) { var o = JSON.parse(localStorage.getItem(k)); if (o && o.t) { o.t = 0; localStorage.setItem(k, JSON.stringify(o)); } } } } catch (e) { }
  S.homeT = 0; flushPending();
  var tk = S.nav;
  return bootstrap().catch(function () { }).then(function () { if (tk === S.nav) { draw(); } });
}
(function () {
  var y0 = 0, dy = 0, on = false, busy = false, TH = 72;
  function ptr() { return $('#ptr'); }
  function skip(t) { return !!(t.closest && t.closest('.modal, #modal, input, textarea, select, .tbw, table, [data-noptr]')) || !!document.querySelector('#modal.on, .modal.on'); }
  document.addEventListener('touchstart', function (e) {
    if (busy || !S.token || e.touches.length !== 1 || (window.pageYOffset || 0) > 0 || skip(e.target)) { on = false; return; }
    y0 = e.touches[0].clientY; dy = 0; on = true;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!on) return; var d = e.touches[0].clientY - y0;
    if (d <= 0 || (window.pageYOffset || 0) > 0) { if (dy) set(0); dy = 0; if (d <= 0) on = false; return; }
    if (e.cancelable) e.preventDefault();
    dy = Math.min(110, d * .5); set(dy);
  }, { passive: false });
  function set(v) { var p = ptr(); if (!p) return; p.style.transform = 'translate(-50%,' + (v - 44) + 'px) rotate(' + (v * 4) + 'deg)'; p.style.opacity = Math.min(1, v / 40); p.classList.toggle('rdy', v >= TH * .5); }
  document.addEventListener('touchend', function () {
    if (!on) return; on = false; var p = ptr(); if (!p) return;
    if (dy >= TH * .5 && !busy) {
      busy = true; p.classList.add('spin'); p.style.transform = 'translate(-50%,28px)'; p.style.opacity = 1;
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) { }
      var t0 = Date.now();
      refreshNow().then(function () { return new Promise(function (ok) { setTimeout(ok, Math.max(0, 700 - (Date.now() - t0))); }); }).then(function () {
        busy = false; var q = ptr(); if (q) { q.classList.remove('spin', 'rdy'); q.style.transform = ''; q.style.opacity = ''; } toast('Data diperbarui', 'ok');
      });
    } else { p.style.transform = ''; p.style.opacity = ''; p.classList.remove('rdy'); }
    dy = 0;
  }, { passive: true });
})();

/* Getar halus saat menekan navigasi bawah dan tombol utama (bila perangkat mendukung) */
document.addEventListener('click', function (e) {
  if (e.target.closest && e.target.closest('.bnav button, .fab, #svb')) { try { if (navigator.vibrate) navigator.vibrate(8); } catch (x) { } }
}, true);


/* ============================================================
 * SEMANGAT v3: maskot, level & XP, lencana, tantangan pekan, kalender amal,
 * peringkat Usrah (target bersama), perayaan, kartu bagikan, Rekap "Wrapped"
 * ============================================================ */
var LOGO_W = 'data:image/png;base64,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', LOGO_O = 'data:image/png;base64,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';
function logoImg(putih) { return '<img class="lgm" src="' + (putih ? LOGO_W : LOGO_O) + '" alt="">'; }
var FLAME = 'M50 6C56 24 80 34 80 62C80 82 66 94 50 94C34 94 20 82 20 62C20 46 30 40 36 28C40 36 44 38 46 36C48 26 46 16 50 6Z';
var LV_NAMA = ['Pemula', 'Pejalan Amal', 'Istiqomah', 'Penjaga Amal', 'Pejuang Amal', 'Mujahid Amal', 'Teladan Kader'];
function lvHitung(xp) {
  xp = xp || 0; var lv = Math.floor(Math.sqrt(xp / 40)) + 1, a = 40 * (lv - 1) * (lv - 1), b = 40 * lv * lv;
  return { lv: lv, nama: LV_NAMA[Math.min(lv - 1, LV_NAMA.length - 1)], pct: Math.round((xp - a) / (b - a) * 100), sisa: b - xp, xp: xp };
}
var LENCANA = [
  { id: 's3', n: 'Api Pertama', d: 'Mengisi 3 hari berturut-turut', ic: 'flame', p: function (s) { return [s.terbaik, 3]; } },
  { id: 's7', n: 'Sepekan Istiqomah', d: 'Mengisi 7 hari berturut-turut', ic: 'flame', p: function (s) { return [s.terbaik, 7]; } },
  { id: 's30', n: 'Sebulan Tanpa Putus', d: 'Mengisi 30 hari berturut-turut', ic: 'flame', p: function (s) { return [s.terbaik, 30]; } },
  { id: 'sb7', n: 'Pejuang Subuh', d: 'Subuh tepat waktu 7 hari', ic: 'sunrise', p: function (s) { return [s.cnt.subuh, 7]; } },
  { id: 'sb30', n: 'Penjaga Subuh', d: 'Subuh tepat waktu 30 hari', ic: 'sunrise', p: function (s) { return [s.cnt.subuh, 30]; } },
  { id: 'tl50', n: "Sahabat Al-Qur'an", d: 'Membaca 50 lembar', ic: 'book', p: function (s) { return [s.cnt.tilawah_lembar, 50]; } },
  { id: 'tl200', n: "Pecinta Al-Qur'an", d: 'Membaca 200 lembar', ic: 'book', p: function (s) { return [s.cnt.tilawah_lembar, 200]; } },
  { id: 'zy50', n: 'Penghafal', d: 'Menambah 50 ayat hafalan', ic: 'beads', p: function (s) { return [s.cnt.ziyadah_ayat, 50]; } },
  { id: 'tj10', n: 'Qiyamul Lail', d: 'Tahajjud 10 malam', ic: 'moon', p: function (s) { return [s.cnt.tahajjud, 10]; } },
  { id: 'tp10', n: 'Target Sempurna', d: 'Target harian tercapai 10 hari', ic: 'check', p: function (s) { return [s.cnt.penuh, 10]; } },
  { id: 'tp50', n: 'Master Target', d: 'Target harian tercapai 50 hari', ic: 'star', p: function (s) { return [s.cnt.penuh, 50]; } },
  { id: 'lq10', n: 'Setia Liqo', d: 'Hadir Liqo Usrah 10 kali', ic: 'users', p: function (s) { return [s.cnt.liqo, 10]; } },
  { id: 'or600', n: 'Sehat Kuat', d: 'Berolahraga 600 menit', ic: 'run', p: function (s) { return [s.cnt.olahraga_menit, 600]; } },
  { id: 'h100', n: 'Seratus Hari', d: 'Mencatat amalan 100 hari', ic: 'cal', p: function (s) { return [s.cnt.hari, 100]; } }
];
function lencanaStatus(s) { return LENCANA.map(function (o) { var p = o.p(s); return { o: o, on: p[0] >= p[1], cur: p[0], max: p[1] }; }); }
function maskot(streak, px) {
  var L = streak >= 30 ? 3 : (streak >= 7 ? 2 : (streak >= 1 ? 1 : 0)), co = [['#B8C0CC', '#8A94A6'], ['#FDBA74', '#F97316'], ['#FCD34D', '#EA580C'], ['#FEF08A', '#F59E0B']][L], id = 'mk' + Math.floor(Math.random() * 1e6);
  var mata = L === 0 ? '<path d="M35 62q5 4 10 0M55 62q5 4 10 0" fill="none" stroke="#3B2A1A" stroke-width="3" stroke-linecap="round"/>' : '<circle cx="40" cy="62" r="4.5" fill="#3B2A1A"/><circle cx="60" cy="62" r="4.5" fill="#3B2A1A"/><circle cx="41.6" cy="60.4" r="1.5" fill="#fff"/><circle cx="61.6" cy="60.4" r="1.5" fill="#fff"/>';
  var mulut = L === 0 ? '<path d="M44 74h12" stroke="#3B2A1A" stroke-width="3" stroke-linecap="round"/>' : (L === 1 ? '<path d="M42 72q8 8 16 0" fill="none" stroke="#3B2A1A" stroke-width="3" stroke-linecap="round"/>' : '<path d="M41 71q9 12 18 0z" fill="#3B2A1A"/>');
  var pipi = L ? '<circle cx="32" cy="70" r="4" fill="#FB7185" opacity=".45"/><circle cx="68" cy="70" r="4" fill="#FB7185" opacity=".45"/>' : '';
  var kilau = L === 3 ? '<path class="mks" d="M12 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FDE047"/><path class="mks s2" d="M86 30l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#FDE047"/>' : '';
  return '<svg class="mk l' + L + '" viewBox="0 0 100 100" width="' + px + '" height="' + px + '" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + co[0] + '"/><stop offset="1" stop-color="' + co[1] + '"/></linearGradient></defs><path class="mkb" d="' + FLAME + '" fill="url(#' + id + ')"/><path d="M50 40C54 49 64 55 64 68C64 79 57 86 50 86C43 86 36 79 36 68C36 59 45 53 47 45C48 47 50 44 50 40Z" fill="#fff" opacity=".2"/>' + pipi + mata + mulut + kilau + '</svg>';
}
function salamWaktu() { var h = nowWIB().h; return h < 4 ? 'Selamat malam' : (h < 11 ? 'Selamat pagi' : (h < 15 ? 'Selamat siang' : (h < 18 ? 'Selamat sore' : 'Selamat malam'))); }
function tantangan(s) {
  var hari = Date.UTC(+s.tanggal.slice(0, 4), +s.tanggal.slice(5, 7) - 1, +s.tanggal.slice(8, 10)) / 86400000, w = Math.floor((hari + 3) / 7), pk = s.pekan, pr = S.user && S.user.jenis_kelamin === 'Perempuan';
  var T = [{ t: 'Capai target harian 5 hari pekan ini', c: pk.penuh, m: 5 }, { t: (pr ? 'Subuh tepat waktu' : 'Subuh di masjid') + ' 5 hari pekan ini', c: pk.subuh, m: 5 }, { t: 'Tilawah sesuai target 6 hari pekan ini', c: pk.tilawah, m: 6 }, { t: 'Tahajjud 3 malam pekan ini', c: pk.tahajjud, m: 3 }];
  return T[w % 4];
}
function pesanSemangat(s) {
  if (s.streak >= 30) return 'Masya Allah, istiqomah sebulan lebih!';
  if (s.streak >= 7) return 'Barakallahu fiik, terus istiqomah!';
  if (s.streak >= 1) return 'Alhamdulillah, pertahankan semangatmu!';
  return 'Yuk mulai catat amalan hari ini';
}
function smHtml() {
  var s = S.sm; if (!s) return '<div class="skc"><div class="sk t"></div><div class="sk l"></div></div>';
  var lv = lvHitung(s.xp), L = lencanaStatus(s), on = L.filter(function (x) { return x.on; }), off = L.filter(function (x) { return !x.on; }), tg = tantangan(s), pc = Math.min(100, Math.round(tg.c / tg.m * 100));
  off.sort(function (a, b) { return b.cur / b.max - a.cur / a.max; });
  var chips = on.slice(-4).concat(off.slice(0, Math.max(1, 5 - Math.min(4, on.length)))).slice(0, 5).map(function (x) { return '<span class="bch ' + (x.on ? 'on' : 'off') + '" title="' + esc(x.o.n) + '"><span class="bci">' + ic(x.o.ic, '') + '</span><small>' + esc(x.o.n) + '</small>' + (x.on ? '' : '<em>' + Math.min(x.max, Math.round(x.cur * 10) / 10) + '/' + x.max + '</em>') + '</span>'; }).join('');
  return '<div class="smc spot"><div class="smh"><div class="mkw">' + maskot(s.streak, 88) + '</div><div class="grow"><div class="sm2">' + salamWaktu() + ', ' + esc(namaDepan(S.user.nama)) + '</div><div class="lvl">' + pesanSemangat(s) + '</div></div></div>' +
    '<div class="smst"><span>' + ic('flame', '') + ' <b class="cu" data-to="' + s.streak + '">0</b> hari berturut-turut</span><span>Terbaik <b>' + s.terbaik + '</b></span></div>' +
    '<div class="chl' + (pc >= 100 ? ' done' : '') + '"><div class="row sp sm"><b>' + (pc >= 100 ? ic('check', '') + ' Tantangan pekan ini selesai!' : 'Tantangan Pekan Ini') + '</b><span>' + Math.min(tg.c, tg.m) + '/' + tg.m + '</span></div><div class="sm">' + esc(tg.t) + '</div><div class="bar"><i style="width:' + pc + '%"></i></div></div>' +
    '<div class="bdg" onclick="sheetLencana()" role="button" tabindex="0" aria-label="Lihat semua lencana">' + chips + '</div>' +
    '<div class="smb"><button class="btn sm" onclick="sheetLencana()">' + ic('star', '') + ' ' + on.length + '/' + L.length + ' Lencana</button><button class="btn sm" onclick="bagikanKartu(\'pekan\')">' + ic('send', '') + ' Bagikan</button><button class="btn sm pri" onclick="wrapped()">' + ic('trend', '') + ' Rekap Bulan</button></div></div>';
}
function peringkatHtml(l) {
  if (!l || !l.aktif || !l.punya) return '';
  if (l.kecil) return '<div class="card spot"><b>Peringkat Usrah</b><p class="sm mut" style="margin-top:4px">Usrah ' + esc(l.nama) + ' baru berisi ' + l.n + ' anggota. Peringkat tampil bila anggota minimal 3 orang.</p></div>';
  var rows = l.top.map(function (o, i) { return (i === 5 ? '<div class="rkd">&hellip;</div>' : '') + '<div class="rk' + (o.saya ? ' me' : '') + '"><span class="no">' + o.no + '</span><div class="grow"><div class="row sp sm"><b class="cut">' + esc(o.nama) + (o.saya ? ' (Usrah Anda)' : '') + '</b><span><b>' + o.persen + '%</b></span></div>' + bar(o.persen, barCls(o.persen)) + '</div></div>'; }).join('');
  return '<div class="card spot"><div class="row sp"><div><b>Peringkat Usrah Pekan Ini</b><div class="sm mut">Usrah Anda urutan ' + l.no + ' dari ' + l.dari + '</div></div><span class="ico or">' + ic('users') + '</span></div><div class="rkw">' + rows + '</div>' +
    '<p class="sm mut" style="margin-top:10px">' + l.ada + ' dari ' + l.n + ' anggota Usrah Anda sudah mengisi hari ini. Ini target bersama untuk saling menyemangati, bukan perlombaan perorangan.</p></div>';
}
function paintSemangat(d) {
  S.sm = d; var id = S.user ? S.user.id : '-';
  if (lsGet('mut_bdg:' + id) === null) { lsSet('mut_bdg:' + id, JSON.stringify(lencanaStatus(d).filter(function (x) { return x.on; }).map(function (x) { return x.o.id; }))); lsSet('mut_lv:' + id, String(lvHitung(d.xp).lv)); }
  var hs = JSON.stringify(d), el = $('#smw'); if (el && S.path.indexOf('/beranda') === 0 && el._h !== hs) { el._h = hs; el.innerHTML = smHtml() + peringkatHtml(d.liqo); cuRun(el); }
  var rx = $('#rwx'); if (rx && S.path.indexOf('/riwayat') === 0 && rx._h !== hs) { rx._h = hs; rx.innerHTML = rwxHtml(d); cuRun(rx); }
}
function loadSemangat() {
  if (!S.user || S.user.peran === 'Admin') return;
  var c = cGet('sm'); if (c) paintSemangat(c.d);
  if (c && Date.now() - c.t < 60000) return;
  call('semangat', {}, { retry: false }).then(function (d) { cSet('sm', d); paintSemangat(d); }).catch(function () { if (!S.sm) { var e = $('#smw'); if (e) e.innerHTML = ''; var r = $('#rwx'); if (r) r.innerHTML = ''; } });
}
function sheetLencana() {
  var s = S.sm; if (!s) return; var L = lencanaStatus(s);
  modal('<div class="row sp"><h2 class="h2">Lencana Saya</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div><p class="sm mut" style="margin-top:4px">' + L.filter(function (x) { return x.on; }).length + ' dari ' + L.length + ' lencana terbuka. Terus istiqomah!</p><div class="lgrid">' + L.map(function (x) {
    return '<div class="lcn ' + (x.on ? 'on' : 'off') + '"><span class="bci">' + ic(x.o.ic, '') + '</span><b>' + esc(x.o.n) + '</b><small>' + esc(x.o.d) + '</small>' + (x.on ? '' : '<div class="bar"><i style="width:' + Math.min(100, Math.round(x.cur / x.max * 100)) + '%"></i></div><em>' + Math.min(x.max, Math.round(x.cur * 10) / 10) + ' / ' + x.max + '</em>') + '</div>';
  }).join('') + '</div>');
}

/* Kalender amal (Riwayat) */
function rwxHtml(s) {
  return '<button class="wrb" onclick="wrapped()"><span class="wri">' + ic('trend', '') + '</span><span class="grow"><b>Rekap Bulan Ini</b><br><span class="sm">Lihat perjalanan amalmu seperti cerita</span></span>' + ic('chev', '') + '</button>';
}
function hmTip(i) {  /* (kalender dihapus; fungsi dibiarkan agar aman) */ var s = S.sm; if (!s) return; var v = s.kal.v[i]; toast(tglPendek(addD(s.kal.mulai, i)) + ': ' + (v === null ? 'belum diisi' : v + '% target tercapai'), ''); }

/* Hitung naik */
function cuRun(root) {
  var els = (root || document).querySelectorAll('.cu'), i;
  for (i = 0; i < els.length; i++) (function (el) {
    if (el._d) return; el._d = 1;
    var to = parseFloat(el.getAttribute('data-to')) || 0, dec = parseInt(el.getAttribute('data-dec'), 10) || 0, t0 = null, dur = FX.rm ? 0 : 900;
    function fmt(v) { return v.toFixed(dec).replace('.', ','); }
    if (!dur) { el.textContent = fmt(to); return; }
    el.textContent = fmt(0);
    requestAnimationFrame(function step(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(step); });
  })(els[i]);
}
var smMark = '', rwMark = '';
function fxRiwayat() { var rx = $('#rwx'); if (rx) rx._h = rwMark; cuRun($('#view')); loadSemangat(); }

/* Perayaan */
var KUTIPAN = [
  ['Amalan yang paling dicintai Allah adalah yang terus-menerus walaupun sedikit.', 'HR. Bukhari & Muslim'],
  ['Sesungguhnya bersama kesulitan ada kemudahan.', 'QS. Al-Insyirah: 6'],
  ['Maka ingatlah kepada-Ku, niscaya Aku ingat kepadamu.', 'QS. Al-Baqarah: 152'],
  ["Sebaik-baik kalian adalah yang mempelajari Al-Qur'an dan mengajarkannya.", 'HR. Bukhari'],
  ['Allah tidak membebani seseorang melainkan sesuai kesanggupannya.', 'QS. Al-Baqarah: 286'],
  ['Barangsiapa bertakwa kepada Allah, Dia akan membuatkan baginya jalan keluar.', 'QS. At-Talaq: 2'],
  ['Sesungguhnya Allah bersama orang-orang yang sabar.', 'QS. Al-Baqarah: 153'],
  ['Shalat berjamaah lebih utama 27 derajat daripada shalat sendirian.', 'HR. Bukhari & Muslim'],
  ['Barangsiapa menunjukkan kepada kebaikan, ia mendapat pahala seperti pelakunya.', 'HR. Muslim'],
  ['Bersegeralah menuju ampunan dari Tuhanmu dan surga yang luasnya seluas langit dan bumi.', 'QS. Ali Imran: 133']
];
function kutipanAcak() { return KUTIPAN[Math.floor(Math.random() * KUTIPAN.length)]; }
function kutipanHtml() { var q = kutipanAcak(); return '<div class="qt"><i>&ldquo;' + esc(q[0]) + '&rdquo;</i><small>' + esc(q[1]) + '</small></div>'; }
function konfeti(n) {
  if (FX.rm) return;
  var cv = document.createElement('canvas'); cv.className = 'cfx'; cv.width = window.innerWidth; cv.height = window.innerHeight; document.body.appendChild(cv);
  var x = cv.getContext('2d'), P = [], C = ['#F97316', '#FDBA74', '#FACC15', '#10B981', '#38BDF8', '#F43F5E'], i, t0 = performance.now();
  for (i = 0; i < (n || 110); i++) P.push({ x: cv.width / 2 + (Math.random() - .5) * 80, y: cv.height * .62, vx: (Math.random() - .5) * 14, vy: -8 - Math.random() * 12, s: 5 + Math.random() * 7, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: C[i % C.length] });
  (function f(t) {
    var e = t - t0; x.clearRect(0, 0, cv.width, cv.height);
    P.forEach(function (p) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - e / 2600); x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .6); x.restore(); });
    if (e < 2600) requestAnimationFrame(f); else cv.remove();
  })(t0);
}
function pascaSimpan() {
  lsDel(ckey('sm'));
  call('semangat', {}, { retry: false }).then(function (d) {
    cSet('sm', d); var id = S.user.id, k1 = 'mut_bdg:' + id, k2 = 'mut_lv:' + id, st = lencanaStatus(d), lv = lvHitung(d.xp), pr = null, plv;
    try { pr = JSON.parse(lsGet(k1)); } catch (e) { } plv = parseInt(lsGet(k2), 10);
    lsSet(k1, JSON.stringify(st.filter(function (x) { return x.on; }).map(function (x) { return x.o.id; }))); lsSet(k2, String(lv.lv));
    paintSemangat(d); if (!pr) return;
    var baru = st.filter(function (x) { return x.on && pr.indexOf(x.o.id) < 0; });
    if (baru.length) setTimeout(function () { toast('Lencana baru: ' + baru.map(function (x) { return x.o.n; }).join(', '), 'ok'); konfeti(160); }, 1400);
  }).catch(function () { });
}

/* Kartu bagikan (PNG 1080x1920) */
function rrect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function wrapTxt(x, t, cx, y, maxW, lh) { var w = t.split(' '), ln = '', i, tt; for (i = 0; i < w.length; i++) { tt = ln ? ln + ' ' + w[i] : w[i]; if (x.measureText(tt).width > maxW && ln) { x.fillText(ln, cx, y); y += lh; ln = w[i]; } else ln = tt; } if (ln) x.fillText(ln, cx, y); return y; }
function gambarKartuRekap(o, cb) {
  var W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d'), FF = (getComputedStyle(document.body).fontFamily || 'sans-serif');
  var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#F97316'); g.addColorStop(.55, '#C2410C'); g.addColorStop(1, '#7C2D12'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff'; x.globalAlpha = .07; [[900, 200, 380], [120, 760, 300], [980, 1300, 420], [60, 1750, 260]].forEach(function (c) { x.beginPath(); x.arc(c[0], c[1], c[2], 0, 7); x.fill(); }); x.globalAlpha = 1;
  x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '800 52px ' + FF; x.fillText('AmalKu PKS', W / 2, 150);
  x.font = '600 32px ' + FF; x.globalAlpha = .85; x.fillText('Mutaba\'ah Amalan Yaumi \u2022 PKS Tanah Datar', W / 2, 200); x.globalAlpha = 1;
  x.font = '800 78px ' + FF; x.fillText(o.judul, W / 2, 360); x.font = '600 38px ' + FF; x.globalAlpha = .9; x.fillText(o.sub, W / 2, 420); x.globalAlpha = 1;
  var L = o.streak >= 30 ? 3 : (o.streak >= 7 ? 2 : (o.streak >= 1 ? 1 : 0)), fg = x.createLinearGradient(0, 480, 0, 880), cs = [['#D1D5DB', '#9CA3AF'], ['#FED7AA', '#FB923C'], ['#FDE68A', '#F59E0B'], ['#FEF9C3', '#FACC15']][L];
  fg.addColorStop(0, cs[0]); fg.addColorStop(1, cs[1]);
  x.save(); x.translate(W / 2 - 230, 470); x.scale(4.6, 4.6); x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = 30; x.fillStyle = fg; x.fill(new Path2D(FLAME)); x.restore();
  x.fillStyle = '#3B2A1A'; x.beginPath(); x.arc(W / 2 - 46, 755, 20, 0, 7); x.arc(W / 2 + 46, 755, 20, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(W / 2 - 38, 747, 7, 0, 7); x.arc(W / 2 + 54, 747, 7, 0, 7); x.fill();
  x.strokeStyle = '#3B2A1A'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); x.arc(W / 2, 800, 36, .15 * Math.PI, .85 * Math.PI); x.stroke();
  x.fillStyle = '#fff'; x.font = '800 200px ' + FF; x.fillText(String(o.streak), W / 2, 1090); x.font = '700 42px ' + FF; x.fillText('hari berturut-turut', W / 2, 1150);
  var bx = 70, bw = 290, gap = 30, by = 1230, bh = 220;
  o.angka.forEach(function (a, i) { var px = bx + i * (bw + gap); x.fillStyle = 'rgba(255,255,255,.16)'; rrect(x, px, by, bw, bh, 36); x.fill(); x.fillStyle = '#fff'; x.font = '800 84px ' + FF; x.fillText(String(a[0]), px + bw / 2, by + 110); x.font = '600 29px ' + FF; x.globalAlpha = .9; wrapTxt(x, a[1], px + bw / 2, by + 160, bw - 30, 34); x.globalAlpha = 1; });
  x.fillStyle = '#FFD58A'; rrect(x, W / 2 - 260, 1520, 520, 96, 48); x.fill(); x.fillStyle = '#7C2D12'; x.font = '800 40px ' + FF; x.fillText(o.nb + ' lencana terkumpul', W / 2, 1582);
  x.fillStyle = '#fff'; x.font = 'italic 600 34px ' + FF; x.globalAlpha = .92; wrapTxt(x, '\u201CAmalan yang paling dicintai Allah adalah yang terus-menerus walaupun sedikit.\u201D \u2014 HR. Bukhari & Muslim', W / 2, 1690, 880, 44); x.globalAlpha = 1;
  x.font = '700 34px ' + FF; x.globalAlpha = .85; x.fillText(o.nama + ' \u2022 AmalKu PKS', W / 2, 1878); x.globalAlpha = 1;
  cv.toBlob(function (b) { cb(b); }, 'image/png');
}
function bagikanKartu(jenis) {
  var s = S.sm; if (!s) { toast('Data belum siap, coba lagi sebentar', 'err'); return; }
  var lv = lvHitung(s.xp), nb = lencanaStatus(s).filter(function (x) { return x.on; }).length, nama = namaDepan(S.user.nama);
  function jadi(o) {
    gambarKartuRekap(o, function (blob) {
      S.kb = blob; if (S.ku) URL.revokeObjectURL(S.ku); S.ku = URL.createObjectURL(blob);
      modal('<div class="row sp"><h2 class="h2">Kartu Bagikan</h2><button class="ib" onclick="closeModal()" aria-label="Tutup">' + ic('x') + '</button></div><img class="kimg" src="' + S.ku + '" alt="Pratinjau kartu rekap"><div class="row" style="margin-top:12px"><button class="btn grow" onclick="unduhKartu()">' + ic('download', '') + ' Unduh</button><button class="btn pri grow" onclick="kirimKartu()">' + ic('send', '') + ' Bagikan</button></div>');
    });
  }
  if (jenis === 'bulan') ambilBulan().then(function (d) {
    if (!d) { toast('Data bulan ini belum tersedia', 'err'); return; } var st = d.stat;
    jadi({ judul: 'Rekap ' + BLN[+d.periode.to.slice(5, 7) - 1], sub: 'Perjalanan amal ' + nama, nama: nama, streak: s.streak, lv: 'Level ' + lv.lv + ' ' + lv.nama, nb: nb, angka: [[st.hari_terisi, 'hari mencatat amalan'], [st.target_penuh, 'hari target tercapai'], [st.tilawah_total, 'lembar tilawah']] });
  });
  else jadi({ judul: 'Rekap Pekan Saya', sub: nama + ' \u2022 ' + tglPendek(s.tanggal), nama: nama, streak: s.streak, lv: 'Level ' + lv.lv + ' ' + lv.nama, nb: nb, angka: [[s.pekan.terisi, 'hari mencatat pekan ini'], [s.pekan.penuh, 'hari target tercapai'], [s.terbaik, 'streak terbaik (hari)']] });
}
function kirimKartu() {
  var b = S.kb; if (!b) return; var f = null; try { f = new File([b], 'amalku-rekap.png', { type: 'image/png' }); } catch (e) { }
  if (f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'Rekap AmalKu', text: 'Rekap amalan saya di AmalKu PKS' }).catch(function () { }); else unduhKartu();
}
function unduhKartu() { if (!S.ku) return; var a = document.createElement('a'); a.href = S.ku; a.download = 'amalku-rekap.png'; document.body.appendChild(a); a.click(); a.remove(); toast('Kartu diunduh', 'ok'); }

/* Rekap "Wrapped": cerita layar penuh */
function ambilBulan() {
  var c = cGet('riw:bulan'); if (c && Date.now() - c.t < 300000) return Promise.resolve(c.d);
  return call('riwayat', { periode: 'bulan' }).then(function (d) { cSet('riw:bulan', d); return d; }).catch(function () { return c ? c.d : null; });
}
var WR = { i: 0, n: 0, tm: 0, sl: [] };
function wrapped() {
  toast('Menyiapkan rekap…', '');
  var pS = S.sm ? Promise.resolve(S.sm) : call('semangat', {}, { retry: false }).then(function (d) { cSet('sm', d); S.sm = d; return d; }).catch(function () { return null; });
  Promise.all([ambilBulan(), pS]).then(function (r) { if (!r[0]) { toast('Belum ada data bulan ini', 'err'); return; } bukaWrapped(r[0], r[1]); });
}
function bukaWrapped(d, s) {
  var st = d.stat, bln = BLN[+d.periode.to.slice(5, 7) - 1], lv = lvHitung(s ? s.xp : 0), nb = s ? lencanaStatus(s).filter(function (x) { return x.on; }).length : 0, top = d.konsisten || [], str = s ? s.streak : 0, q = kutipanAcak();
  WR.sl = [
    { c: 'wa', h: '<div class="wmk">' + maskot(str, 150) + '</div><div class="wk">Rekap ' + bln + '</div><h2>Perjalanan amalmu bulan ini</h2><p>Ketuk untuk melanjutkan</p>' },
    { c: 'wb', h: '<p>Kamu mencatat amalan selama</p><div class="wn"><span class="cu" data-to="' + st.hari_terisi + '">0</span></div><p>hari dari ' + st.hari_periode + ' hari &middot; keaktifan <b>' + st.keaktifan + '%</b></p>' },
    { c: 'wc', h: '<p>Hari target harian tercapai</p><div class="wn"><span class="cu" data-to="' + st.target_penuh + '">0</span></div><p>' + (s && s.terbaik ? 'Streak terbaikmu <b>' + s.terbaik + '</b> hari berturut-turut' : 'Terus tambah, insya Allah') + '</p>' },
    { c: 'wd', h: '<p>Amalan terbaikmu</p><div class="wt">' + esc(top[0] ? top[0][0] : '-') + '</div><div class="wn"><span class="cu" data-to="' + (top[0] ? top[0][1] : 0) + '">0</span><small>%</small></div>' + (top[1] ? '<p>disusul ' + esc(top[1][0]) + ' <b>' + top[1][1] + '%</b></p>' : '') },
    { c: 'we', h: '<p>Bulan ini kamu membaca Al-Qur\'an</p><div class="wn"><span class="cu" data-to="' + st.tilawah_total + '" data-dec="1">0</span></div><p>lembar' + (st.olahraga_total ? ' dan berolahraga <b>' + st.olahraga_total + '</b> menit' : '') + '</p>' },
    { c: 'wf', h: '<p>Lencana yang kamu kumpulkan</p><div class="wt">' + nb + '</div><p>dari ' + (s ? lencanaStatus(s).length : 14) + ' lencana</p>' },
    { c: 'wg', h: '<div class="wmk">' + maskot(str, 120) + '</div><h2>Barakallahu fiik, ' + esc(namaDepan(S.user.nama)) + '</h2><div class="qt w"><i>&ldquo;' + esc(q[0]) + '&rdquo;</i><small>' + esc(q[1]) + '</small></div><button class="btn pri blk" onclick="tutupWrapped();bagikanKartu(\'bulan\')">' + ic('send', '') + ' Bagikan Kartu</button>' }
  ];
  WR.n = WR.sl.length; WR.i = 0;
  var el = document.createElement('div'); el.className = 'wrp'; el.id = 'wrp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Rekap bulanan');
  el.innerHTML = '<div class="wpb">' + WR.sl.map(function () { return '<span><i></i></span>'; }).join('') + '</div><button class="wx" aria-label="Tutup" onclick="tutupWrapped()">' + ic('x', '') + '</button><div class="wsl" id="wsl"></div><div class="wtap l" onclick="wrapGo(-1)"></div><div class="wtap r" onclick="wrapGo(1)"></div>';
  document.body.appendChild(el); document.body.classList.add('nosc'); wrapShow(0);
}
function wrapShow(i) {
  clearTimeout(WR.tm); WR.i = Math.max(0, Math.min(WR.n - 1, i)); var el = $('#wrp'); if (!el) return;
  el.className = 'wrp ' + WR.sl[WR.i].c; var s = $('#wsl'); s.innerHTML = '<div class="wc">' + WR.sl[WR.i].h + '</div>'; cuRun(s);
  var segs = el.querySelectorAll('.wpb span'), k; for (k = 0; k < segs.length; k++) segs[k].className = k < WR.i ? 'dn' : (k === WR.i ? 'ac' : '');
  if (WR.i < WR.n - 1) WR.tm = setTimeout(function () { wrapShow(WR.i + 1); }, 5500);
}
function wrapGo(d) { if (d > 0 && WR.i >= WR.n - 1) return; wrapShow(WR.i + d); }
function tutupWrapped() { clearTimeout(WR.tm); var e = $('#wrp'); if (e) e.remove(); document.body.classList.remove('nosc'); }
document.addEventListener('keydown', function (e) { if (!$('#wrp')) return; if (e.key === 'Escape') tutupWrapped(); else if (e.key === 'ArrowRight') wrapGo(1); else if (e.key === 'ArrowLeft') wrapGo(-1); });

(function boot() {
  var s = null; try { s = JSON.parse(lsGet('mut_sess')); } catch (e) { }
  if (s && s.token && s.user) {
    S.token = s.token; S.user = s.user; setAmalanJK(S.user && S.user.jenis_kelamin); var c = cGet('home'); if (c) { S.home = c.d; S.cfg = c.d.cfg; }
    var h = (location.hash || '').slice(1); S.path = h && h.charAt(0) === '/' ? h : '/beranda'; draw();
  } else viewLogin();
})();
