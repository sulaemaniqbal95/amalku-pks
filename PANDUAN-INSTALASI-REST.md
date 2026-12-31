# Panduan Pasang AmalKu PKS — Arsitektur REST + GitHub Pages (PWA)

**Prinsip:** aplikasi lama (alamat /exec yang dipakai kader sekarang) **tidak diubah dan tetap berjalan**. Backend hanya ditambah pintu REST (`doPost`), data tetap di Google Sheets yang sama, sehingga **tidak ada migrasi data**. Frontend baru berdiri sendiri di GitHub Pages. Kader bisa pindah kapan saja; keduanya memakai data yang sama.

## Bagian A — Backend (± 5 menit)
1. Buka proyek Apps Script AmalKu yang sekarang.
2. Ganti isi **Kode.gs** dengan berkas Kode.gs terbaru (sudah memuat `doPost`, `batch`, `?ping`, pemanasan opsional). Simpan.
3. Deploy → **Kelola deployment** → ikon pensil → Versi: **Versi baru** → Deploy. **Alamat /exec tidak berubah.**
4. Pastikan pengaturan deployment: *Jalankan sebagai* **Saya**, *Siapa yang punya akses* **Siapa saja**. (Wajib agar GitHub Pages bisa memanggil.)
5. Tes: buka `ALAMAT_EXEC?ping` di browser. Harus tampil `{"success":true,"data":{"versi":"2.0.0"},...}`. Tampilan lama di `ALAMAT_EXEC` tanpa tambahan tetap muncul seperti biasa.
6. (Opsional, disarankan bila kader banyak) Jalankan fungsi **aktifkanPemanasan** sekali dari editor agar server tidak "dingin". Memakai pemicu tiap 5 menit. Matikan dengan `matikanPemanasan`.

**Rahasia:** kunci sesi (`SECRET`) dan data sensitif sudah tersimpan di *Script Properties*, tidak ada di kode maupun di frontend. Frontend hanya berisi alamat API.

## Bagian B — Frontend ke GitHub Pages
Folder kerja: **`amalku-web`** (hasil ekstrak ZIP). Folder inilah yang di-`git init`. `index.html` harus langsung terlihat di dalamnya.

1. Buka `js/config.js` dengan Notepad, ganti `TEMPEL_URL_EXEC_DI_SINI` dengan alamat /exec Anda (tetap di dalam tanda kutip). Simpan.
2. Install Git (https://git-scm.com/download/win) dan siapkan akun GitHub.
3. Di github.com: **New repository**, nama misal `amalku-pks`, **Public**, jangan centang README/.gitignore.
4. Buka PowerShell **di folder amalku-web** (di File Explorer, klik address bar, ketik `powershell`, Enter). Cek `dir`: harus tampak `index.html`, `css`, `js`, `icons`.
5. Satu per satu:
```
git init
git add .
git commit -m "AmalKu PKS pertama"
git branch -M main
git remote add origin https://github.com/USERNAME/amalku-pks.git
git push -u origin main
```
   Bila diminta kata sandi, gunakan **Personal Access Token** (GitHub → Settings → Developer settings → Tokens (classic) → centang `repo`). Saat menempel token layar tampak kosong; itu normal.
6. Repository → **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main` / `(root)` → Save. Centang **Enforce HTTPS**.
7. Setelah 1–2 menit situs hidup di `https://USERNAME.github.io/amalku-pks/`.

**Update kemudian:** ganti berkas, lalu `git add .` → `git commit -m "update"` → `git push`. Bila tampilan lama masih muncul tekan Ctrl+Shift+R.

## Bagian C — Pasang di HP (PWA)
Buka alamat situs di Chrome/Safari. Di Beranda ada menu **Pasang** (atau menu browser → *Pasang aplikasi* / iPhone: Bagikan → *Tambah ke Layar Utama*). Setelah terpasang, aplikasi terbuka layar penuh dan cangkangnya tersimpan di HP.
Kader perlu **masuk sekali lagi** di alamat baru (data sesi tidak terbawa antar-alamat). ID dan PIN tetap sama.

## Uji cepat
- Login berhasil, Beranda muncul, isi amalan → Simpan.
- Matikan internet, buka ulang: tampilan terbuka dari cache; isian tertahan di HP dan dikirim otomatis saat online.
- Chrome F12 → Network: tidak boleh ada permintaan `OPTIONS` ke script.google.com.

## Bila ada masalah
| Gejala | Penyebab / solusi |
|---|---|
| "Alamat server belum diisi" | `js/config.js` belum diisi |
| "Respons bukan JSON" | Alamat salah, atau deployment belum "Siapa saja", atau belum membuat **Versi baru** |
| Halaman 404 di github.io | `index.html` tidak di root repo (git init di folder yang salah) |
| Tampilan lama setelah update | Ctrl+Shift+R, atau tutup-buka aplikasi dua kali |
| Ingin kembali ke lama | Cukup pakai alamat /exec lama; tidak ada yang berubah |
