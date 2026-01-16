# Wan Jian Gui Zong - Cyber Xianxia Gesture Control 🗡️✨

Sebuah eksperimen web interaktif yang menggabungkan tema kultivasi "Xianxia" dengan teknologi web modern. Menggunakan **MediaPipe** untuk deteksi gerakan tangan (Hand Tracking) dan **Three.js** untuk visualisasi 3D pedang terbang.

## 🎮 Fitur & Jurus (Gestur)
Kendalikan ribuan pedang menggunakan gerakan tanganmu melalui webcam. Pastikan pencahayaan cukup terang agar tangan terdeteksi dengan baik.

| Gerakan Tangan | Nama Jurus | Efek Visual |
| :--- | :--- | :--- |
| **Telapak Terbuka** ✋ | *Sword Shield* | Menyebarkan pedang menjauh untuk pertahanan. |
| **Kepalan Tangan** ✊ | *Gathering Qi* | Mengumpulkan pedang ke tengah (tahan untuk menumpuk energi). |
| **Satu Jari (Telunjuk)** ☝️ | *Spirit Sword Beam* | Menembakkan pedang dengan kecepatan tinggi ke arah yang ditunjuk. |
| **Dua Tangan Berdekatan** 👐<br>*(Jarak ±10-20cm)* | *Void Vortex* | Membuat pedang berputar membentuk pusaran (spiral). |
| **Dua Tangan Menempel** 🙏<br>*(Posisi Berdoa/Bertapa)* | *Heavenly Sword Merge* | Menyatukan seluruh pedang menjadi satu pedang raksasa (garis vertikal). |

## 🛠️ Teknologi yang Digunakan
- **HTML5, CSS3, JavaScript (ES6 Modules)**
- **Three.js** (Visualisasi 3D & Efek Bloom/Glow)
- **MediaPipe Hands** (Computer Vision via Browser)

## 🚀 Cara Menjalankan (PENTING)
Karena proyek ini menggunakan `ES6 Modules` dan akses kamera, kamu **tidak bisa** membukanya hanya dengan klik dua kali pada `index.html`. Browser akan memblokirnya karena kebijakan keamanan (CORS).

Kamu harus menggunakan **Local Server**.

### Opsi 1: Menggunakan VS Code (Paling Mudah)
1. Install ekstensi **Live Server** di VS Code.
2. Buka file `index.html`.
3. Klik kanan di area kode dan pilih **"Open with Live Server"**.

### Opsi 2: Menggunakan Python
Jika kamu memiliki Python terinstall, buka terminal/CMD di folder proyek ini dan ketik:
```bash
python -m http.server
Lalu buka browser di http://localhost:8000.
```
⚠️ Catatan
Izin Kamera: Pastikan untuk mengizinkan akses webcam saat browser memintanya.

Performa: Jika terasa berat (lag), kurangi jumlah pedang (swordCount) di dalam file script.js pada bagian CONFIG.

