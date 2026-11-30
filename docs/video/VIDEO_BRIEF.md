# Sinemus Screen — Video Demo Production Brief (`VIDEO_BRIEF.md`)

Dokumen ini adalah acuan tunggal (*Single Source of Truth*) bagi AI Agent / Video Editor untuk menyusun dan menganimasikan **Video Demonstrasi Sinemus Screen** (Campus Software Expo Edition) berdurasi **±75–82 detik** dalam format **16:9 Landscape**.

---

## 1. Spesifikasi Teknis & Gaya Visual

* **Resolusi & Rasio:** `1920 × 1080` (16:9 Landscape), `60 fps`.
* **Referensi Pacing & Gaya Teks:** Mengadaptasi gaya *kinetic typography* & narasi *storytelling* dari [WhatsApp Video 2026-11-30 at 08.46.53.mp4](WhatsApp%20Video%202026-11-30%20at%2008.46.53.mp4) (subtitle tebal per frasa, sinkron dengan *voice-over*, jeda napas dramatis, dan highlight warna aksen pada kata kunci).
* **Identitas Visual (Mengacu pada `DESIGN.md`):**
  * **Canvas Background:** `#000000` (Obsidian Pitch Black).
  * **Warna Aksen & Highlight Teks `[...]`:** `#0066FF` (Sinemus Electric Royal Blue).
  * **Tipografi:** `Outfit` / `Plus Jakarta Sans` (Bold, Putih `#FFFFFF`) untuk narasi utama; `JetBrains Mono` untuk label teknis/metadata.
  * **Aturan Anti-Slop:** Dilarang menggunakan efek *neon glow* ungu/pink atau gradien warna-warni yang bertabrakan dengan tema *Obsidian Dark Cinema*. Gunakan cahaya/garis tipis `#0066FF` dan *border* tajam `1px` (`#2E2E2E`).

---

## 2. Daftar Aset Rekaman Mentah (`docs/video/assets/`)

Pastikan seluruh klip berikut tersedia sebelum proses *editing* dimulai:

| File Aset | Cakupan Layar | Digunakan pada Scene |
| :--- | :--- | :--- |
| `assets/01-event-browse.mp4` | Daftar Events / Screening → Klik 1 Event → Detail & Jadwal | Act 3A |
| `assets/02-seat-checkout-qr.mp4` | Interactive Seat Map (pilih kursi) → Timer Lock 15m → Voucher/Midtrans Checkout → E-Ticket QR Code | Act 3A & Act 3B |
| `assets/03-venue-scanner.mp4` | Admin Venue Scanner → Pilih Gate → Input/Scan Kode Tiket → Status Valid & Live Stats bertambah | Act 3C |
| `assets/04-vod-streaming.mp4` | Katalog Movies → Modal Sewa 48 Jam → `SinemusCinemaPlayer` memutar film | Act 3D |

---

## 3. Naskah Terstruktur & Storyboard (Scene-by-Scene)

> **Catatan Formatting Teks Layar:** Kata yang berada di dalam tanda kurung siku `[...]` wajib diberi warna highlight **`#0066FF`**. Sisanya berwarna putih bersih (`#FFFFFF`).

### Act 1 — `0:00 – 0:14` | Realita Filmmaker Indie (*The Why*)
* **Visual:** Full animasi/motion graphic gelap (`#000000`). Siluet ruang pemutaran / sorot cahaya proyektor tipis berwarna `#0066FF` yang perlahan meredup. *Kinetic text* muncul di tengah layar.
* **Voice-Over:**
  > "Banyak film independen hebat lahir dari tangan kreator muda. Tapi sering kali, setelah satu malam pemutaran selesai... [karya itu berhenti begitu saja]. Masuk bioskop besar terlalu sulit, tapi dibagikan gratis justru menghilangkan [nilai karyanya]."

---

### Act 2 — `0:14 – 0:24` | Jembatan Solusi (*Dua Panggung dalam Satu Tempat*)
* **Visual:** Transisi cepat dari cahaya proyektor menjadi logo **Sinemus Screen**, lalu terpecah menjadi dua node visual yang terhubung garis `#0066FF`: **Nonton di Bioskop** dan **Streaming Film Online**.
* **Voice-Over:**
  > "Untuk itu, kami membangun [Sinemus Screen] — platform yang menyatukan dua cara menonton sekaligus: [acara nonton bareng di bioskop] dan [streaming film online] dalam satu tempat."

---

### Act 3A — `0:24 – 0:36` | Fitur 1: Jadwal Acara & Pilih Kursi Langsung
* **Aset:** `assets/01-event-browse.mp4` → transisi ke awal `assets/02-seat-checkout-qr.mp4`
* **Arahan Animasi UI:** Tampilkan rekaman web dalam *frame* browser gelap dengan *3D subtle tilt*, lalu *smooth auto-zoom* ke area kursi yang diklik dan indikator **Kunci Kursi 15 Menit**.
* **Callout Badge (Kecil di pojok, opsional):** `Kunci Kursi Otomatis 15 Menit`
* **Voice-Over:**
  > "Untuk pemutaran langsung, penonton bisa melihat jadwal acara dan memilih posisi duduk lewat [denah kursi bioskop]. Begitu dipilih, kursi otomatis terkunci [15 menit] agar tidak bentrok dengan pembeli lain."

---

### Act 3B — `0:36 – 0:48` | Fitur 2: Bayar Mudah & Tiket Digital QR
* **Aset:** Lanjutan `assets/02-seat-checkout-qr.mp4`
* **Arahan Animasi UI:** *Zoom-in* ke bagian input **Voucher**, proses pembayaran simulasi, dan *cut* ke momen **Tiket QR Code** muncul utuh di layar.
* **Voice-Over:**
  > "Pembayarannya pun praktis—mendukung [kode promo] dan pembayaran online instan, lalu langsung menerbitkan [tiket digital QR] yang siap dipakai."

---

### Act 3C — `0:48 – 0:58` | Fitur 3: Scan Tiket di Pintu Masuk
* **Aset:** `assets/03-venue-scanner.mp4`
* **Arahan Animasi UI:** *Slide* ke tampilan scanner panitia. Sorot momen kode tiket divalidasi hingga muncul status **Valid** dan jumlah penonton yang masuk bertambah.
* **Voice-Over:**
  > "Di lokasi acara, panitia tak perlu repot cek daftar nama manual. Cukup [scan QR tiket] di pintu masuk, statusnya langsung terverifikasi dan jumlah penonton terpantau [secara langsung]."

---

### Act 3D — `0:58 – 1:12` | Fitur 4: Sewa & Streaming Film Online (48 Jam)
* **Aset:** `assets/04-vod-streaming.mp4`
* **Arahan Animasi UI:** Transisi ke katalog film, klik **Sewa 48 Jam**, lalu *zoom-in* halus ke pemutar film saat film mulai berjalan dan sisa waktu sewa 48 jam terlihat.
* **Callout Badge (Kecil di pojok, opsional):** `Sewa 48 Jam • Proteksi Anti-Bajak`
* **Voice-Over:**
  > "Dan setelah acara selesai, karyanya tetap hidup. Penonton dari mana saja bisa menyewa dan menonton filmnya secara online selama [48 jam] dengan [sistem keamanan khusus] yang melindungi hak cipta pembuat film."

---

### Act 4 — `1:12 – 1:22` | Closing Vision & Engineering Stamp
* **Visual:** *Zoom-out* dari *video player* kembali ke kanvas hitam `#000000`. Logo **Sinemus Screen** tampil di tengah, diikuti baris *tech stack* (`Laravel 11 • React 19 • TypeScript • Anti-Bentrok Kursi • Streaming Terproteksi`) di bagian bawah dengan font `JetBrains Mono`.
* **Voice-Over:**
  > "Dari ruang pemutaran komunitas, menuju layar di seluruh negeri. Bersama [Sinemus Screen], setiap karya independen punya [panggung yang berkelanjutan]."

---

## 4. Arahan Audio & Editing untuk AI Agent

1. **Voice-Over (VO):** Nada tenang, jelas, berwibawa, dan meyakinkan (tidak terlalu cepat agar penonton pameran sempat membaca UI).
2. **Musik Latar (BGM):** *Dark cinematic ambient / minimal electronic* yang tenang di Act 1, mulai membangun ritme di Act 3 saat demo UI berjalan, dan mencapai klimaks elegan di Act 4. Volume BGM diturunkan (*ducking*) saat VO berbicara.
3. **Transisi Antar-Klip:** Gunakan transisi *smooth zoom*, *slide*, atau *cross-dissolve* cepat (150–250 ms) agar terasa seperti satu alur produk yang menyatu.
