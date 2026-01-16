# Wan Jian Gui Zong - Cyber Xianxia Gesture Control 🗡️✨

Sebuah eksperimen web interaktif yang menggabungkan tema kultivasi "Xianxia" dengan teknologi web modern. Menggunakan **MediaPipe** untuk deteksi gerakan tangan (Hand Tracking) dan **Three.js** untuk visualisasi 3D pedang terbang.

## 🎮 Fitur
Kendalikan ribuan pedang menggunakan gerakan tanganmu melalui webcam:

| Gerakan Tangan | Efek (Jurus) | Deskripsi |
| :--- | :--- | :--- |
| **Telapak Terbuka** ✋ | *Sword Shield* | Menyebarkan pedang untuk pertahanan. |
| **Kepalan Tangan** ✊ | *Gathering Qi* | Mengumpulkan pedang ke tengah (tahan untuk menumpuk energi). |
| **Satu Jari (Telunjuk)** ☝️ | *Spirit Sword Beam* | Menembakkan pedang ke arah yang ditunjuk. |
| **Dua Tangan Berdekatan** 👐 | *Void Vortex* | Membuat pusaran pedang (spiral). |

## 🛠️ Teknologi yang Digunakan
- **HTML5, CSS3, JavaScript (ES6 Modules)**
- **Three.js** (Visualisasi 3D & Efek Bloom)
- **MediaPipe Hands** (Computer Vision via Browser)

## 🚀 Cara Menjalankan (PENTING)
Karena proyek ini menggunakan `ES6 Modules` dan akses kamera, kamu **tidak bisa** membukanya hanya dengan klik dua kali pada `index.html`. Browser akan memblokirnya karena kebijakan keamanan (CORS).

Kamu harus menggunakan **Local Server**.

### Opsi 1: Menggunakan VS Code (Paling Mudah)
1. Install ekstensi **Live Server** di VS Code.
2. Buka `index.html`.
3. Klik kanan dan pilih **"Open with Live Server"**.

### Opsi 2: Menggunakan Python
Jika kamu memiliki Python terinstall, buka terminal di folder proyek ini dan ketik:
```bash
python -m http.server
Lalu buka browser di http://localhost:8000.

⚠️ Izin Kamera
Pastikan untuk mengizinkan akses webcam saat browser memintanya agar fitur deteksi tangan dapat bekerja.