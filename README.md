# 💌 Surat Bunga

Website surat: amplop → bunga mekar memenuhi layar → music player (Mystery of Love – Sufjan Stevens) → scroll ke bawah ada surat berisi pesanmu.

## Ganti pesan
Buka **`config.js`** dan ubah isinya (nama, salam, paragraf pesan, penutup). Tidak perlu menyentuh file lain.

## Lagu
- Sudah memakai audio lokal `assets/mystery-of-love.mp3`, jadi langsung diputar dari website tanpa harus buka YouTube.
- Kalau mau ganti lagu, taruh file `.mp3` atau `.m4a` baru di folder `assets/` lalu ubah `fileMp3` di `config.js`.
- Voice note ("A note from …"): isi `voiceNote.file` dengan rekaman suaramu (mp3/m4a) kalau mau. Kalau kosong, tombol itu ikut memutar lagu.

## Upload ke GitHub Pages
1. Buat repository baru di GitHub (misal `surat-untukmu`).
2. Upload **semua isi folder ini** (`index.html`, `style.css`, `script.js`, `config.js`, folder `assets`).
3. Masuk **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main` / `(root)` → Save.
4. Tunggu 1–2 menit, link-nya: `https://USERNAME.github.io/surat-untukmu/`

## Tips
- Tambahkan `#preview` di akhir link untuk langsung melihat halaman surat (lewati amplop) saat mengedit.
- Pesan muncul dengan efek mengetik; ketuk kertasnya untuk menampilkan semuanya sekaligus. Matikan dengan `efekKetik: false`.
