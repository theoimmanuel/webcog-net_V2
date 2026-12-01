# QA Smoke Test Checklist: Prototype Multi-Step Booking

Daftar periksa pengujian smoke manual untuk validasi fungsional alur booking 6-langkah dan Task Checklist pada ketiga skenario prototipe WebCog-Net (`scenario-a.html`, `scenario-b.html`, `scenario-c.html`).

---

## Scenario A — Baseline (Calm, Low Cognitive Load)

- [ ] Halaman dimuat tanpa error pada console browser
- [ ] Task Checklist tampil di pojok kiri bawah, item 1 dalam status aktif (`→`) dan item lainnya pending (`○`)
- [ ] Alur lengkap Step 1 → 2 → 3 → 4 → 5 → 6 dapat diselesaikan tanpa error
- [ ] Tombol Kembali di Step 2–5 mengembalikan ke step sebelumnya dengan data input/pilihan tetap terjaga
- [ ] Klik "Pilih & Lanjutkan" pada Step 2 tanpa memilih penerbangan: tetap di Step 2 dan pesan error inline muncul
- [ ] Klik "Konfirmasi Kursi" pada Step 3 tanpa memilih kursi: tetap di Step 3 dan pesan error inline muncul
- [ ] Klik "Lanjutkan ke Ringkasan" pada Step 4 dengan salah satu field kosong: tetap di Step 4 dan pesan error inline muncul pada field yang bersangkutan
- [ ] Kode booking yang dihasilkan pada Step 6 selalu terdiri dari 8 karakter alfanumerik
- [ ] Tombol "Mulai Ulang Studi" pada Step 6 mereset semua state ke kondisi awal dan kembali ke Step 1
- [ ] Fitur collapse/expand Task Checklist berfungsi dengan satu kali klik pada header

---

## Scenario B — High Load (Chaos, No Intervention)

- [ ] Elemen chaos (popup, toast, marquee, countdown timer) tetap aktif dan berjalan normal saat Booking Flow dieksekusi di semua step
- [ ] Task Checklist panel tidak tertutup atau terhalang oleh modal popup chaos (`z-index: 800` < popup `z-index: 1000`)
- [ ] Alur booking 6-langkah berfungsi normal dengan tema visual Scenario B (merah, ungu, hijau)
- [ ] Validasi step, pemilihan kursi, form penumpang, dan reset flow berjalan identik dengan Scenario A

---

## Scenario C — Adaptive (WebCog-Net Closed-Loop)

- [ ] WebCog-Net Monitor HUD (`<div class="hud">`) dan gaze overlay (`#gazeLayer`) tetap terlihat dan fungsional di semua step Booking Flow
- [ ] Tombol "Force declutter" (atau simulasi high load >= 65% selama 3 detik) mengubah seluruh tampilan Booking Flow ke gaya minimalis Calm Mode
- [ ] Semua step Booking Flow (1–6) di-render dengan palet dan gaya Calm Mode saat `body.calm` aktif
- [ ] Task Checklist beradaptasi otomatis ke gaya tenang/minimalis saat Calm Mode aktif
- [ ] Tombol "Reset UI" pada HUD berhasil mengembalikan tampilan chaos semula pada antarmuka dan Booking Flow
