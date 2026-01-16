import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// --- Konfigurasi ---
const CONFIG = {
    swordCount: 300,        // Jumlah pedang
    swordColor: 0x00f0ff,   // Warna pedang (Cyan)
    coreColor: 0xffffff,    // Warna inti
    bgTop: 0x000814,        // Warna background atas
    bgBottom: 0x0a1a2f,     // Warna background bawah
    bloomStrength: 1.0,     // Kekuatan efek cahaya (glow)
    bloomRadius: 0.5,       // Radius efek cahaya
    bloomThreshold: 0.1     // Ambang batas cahaya
};

// --- Variabel Global ---
let scene, camera, renderer, composer;
let swords = [];
let particles;
let clock = new THREE.Clock();
let handResults = null;
let currentState = 'IDLE'; // Status saat ini (DIAM)
let targetPoint = new THREE.Vector3(0, 0, 0);
let audioCtx, oscMap = new Map();

// --- Sistem Audio (Prosedural) ---
function initAudio() {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();
    } catch (e) { console.warn("Audio tidak didukung di browser ini"); }
}

function playSound(type) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;
    
    if (type === 'whoosh') {
        // Suara gerakan pedang (efek sabetan)
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.1);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.5);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
    } else if (type === 'hum') {
        // Suara pengumpulan energi (dengungan)
        osc.type = 'sine';
        osc.frequency.setValueAtTime(100, now);
        osc.frequency.linearRampToValueAtTime(150, now + 0.1);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(0, now + 1.0);
        osc.start(now);
        osc.stop(now + 1.0);
    }
}

// --- Pengaturan Three.js ---
function initScene() {
    const container = document.getElementById('canvas-container');

    // Pemandangan (Scene)
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000814, 0.02);

    // Kamera
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 15;
    camera.position.y = 2;

    // Renderer (Penyaji Gambar)
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ReinhardToneMapping;
    container.appendChild(renderer.domElement);

    // Pasca Pemrosesan (Efek Bloom/Cahaya)
    const renderScene = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
    bloomPass.threshold = CONFIG.bloomThreshold;
    bloomPass.strength = CONFIG.bloomStrength;
    bloomPass.radius = CONFIG.bloomRadius;

    composer = new EffectComposer(renderer);
    composer.addPass(renderScene);
    composer.addPass(bloomPass);

    // Pencahayaan
    const ambientLight = new THREE.AmbientLight(0x404040);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(0, 10, 10);
    scene.add(dirLight);

    // Latar Belakang Bintang
    createStarfield();

    // Pedang
    createSwords();

    // Penanganan Perubahan Ukuran Layar
    window.addEventListener('resize', onWindowResize, false);
}

function createStarfield() {
    const geometry = new THREE.BufferGeometry();
    const count = 2000;
    const positions = new Float32Array(count * 3);
    for(let i=0; i<count*3; i++) {
        positions[i] = (Math.random() - 0.5) * 100;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.1,
        transparent: true,
        opacity: 0.8
    });
    const stars = new THREE.Points(geometry, material);
    scene.add(stars);
}

// --- Logika Pedang ---
class Sword {
    constructor(mesh, index) {
        this.mesh = mesh;
        this.index = index;
        this.basePos = new THREE.Vector3();
        this.velocity = new THREE.Vector3();
        this.acceleration = new THREE.Vector3();
        this.target = new THREE.Vector3();
        this.randomOffset = Math.random() * Math.PI * 2;
        this.speedMult = 0.5 + Math.random() * 0.5;
        
        // Inisialisasi posisi acak
        this.mesh.position.set(
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 10
        );
    }

    update(time, state, handsData) {
        let force = new THREE.Vector3();
        let currentPos = this.mesh.position;

        // Perilaku berdasarkan Status (State)
        if (state === 'IDLE') {
            // Perilaku Mengorbit (Santai)
            const radius = 8 + Math.sin(time * 0.5 + this.index * 0.1) * 2;
            const angle = time * 0.2 + this.randomOffset + (this.index / CONFIG.swordCount) * Math.PI * 2;
            this.target.set(
                Math.cos(angle) * radius,
                Math.sin(time * 0.3) * 3 + Math.sin(this.index) * 2,
                Math.sin(angle) * radius * 0.5
            );
            
            // Gerakan mengikuti target dengan halus
            this.target.sub(currentPos).multiplyScalar(0.02 * this.speedMult);
            this.velocity.add(this.target);
            this.velocity.multiplyScalar(0.95); // redaman (damping)
        } 
        
        else if (state === 'GATHER') {
            // Bergerak ke tengah/tangan dengan cepat
            let center = new THREE.Vector3(0, 0, 5); // Default di depan kamera
            if (handsData && handsData.multiHandLandmarks.length > 0) {
                // Di sini kita bisa menghitung posisi rata-rata telapak tangan dalam ruang 3D
                // Disederhanakan: menggunakan titik pusat untuk kejelasan visual demo ini
            }
            
            // Tambahkan getaran (noise jitter)
            const jitter = new THREE.Vector3(
                (Math.random()-0.5), (Math.random()-0.5), (Math.random()-0.5)
            ).multiplyScalar(0.2);

            const dir = new THREE.Vector3().copy(center).sub(currentPos);
            const dist = dir.length();
            
            if (dist > 2) {
                dir.normalize().multiplyScalar(0.8); // Daya tarik tinggi
                this.velocity.add(dir);
                this.velocity.add(jitter);
            } else {
                // Mengorbit ketat saat terkumpul
                const angle = time * 10 + this.index;
                this.velocity.set(
                    Math.cos(angle)*5 - currentPos.x,
                    Math.sin(angle)*5 - currentPos.y,
                    0
                ).multiplyScalar(0.1);
            }
            this.velocity.multiplyScalar(0.9);
        }

        else if (state === 'ATTACK_BEAM') {
            // Titik target telah ditentukan oleh gestur jari
            const dir = new THREE.Vector3().copy(targetPoint).sub(currentPos).normalize();
            this.velocity.add(dir.multiplyScalar(1.5)); // Sangat cepat
            this.velocity.multiplyScalar(0.98);
        }

        else if (state === 'DISPERSE') {
            // Menyebar menjauh dari pusat
            const dir = new THREE.Vector3().copy(currentPos).normalize();
            this.velocity.add(dir.multiplyScalar(0.5));
            this.velocity.multiplyScalar(0.95);
            // Jaga agar tetap dalam batas
            if(currentPos.length() > 20) this.velocity.multiplyScalar(0.9);
        }

        else if (state === 'VORTEX') {
                // Logika Spiral/Pusaran
                const angle = Math.atan2(currentPos.y, currentPos.x) + 0.1; // Rotasi
                const rad = currentPos.length();
                const targetRad = 5;
                
                const tanX = Math.cos(angle) * targetRad;
                const tanY = Math.sin(angle) * targetRad;
                
                this.target.set(tanX, tanY, 0);
                this.target.sub(currentPos).multiplyScalar(0.05);
                this.velocity.add(this.target);
                this.velocity.multiplyScalar(0.96);
        }
    else if (state === 'MERGE') {
            // Membentuk Pedang Raksasa (Garis Lurus Vertikal/Horizontal)
            // Mengatur pedang berbaris berdasarkan index-nya
            const linePos = (this.index - CONFIG.swordCount / 2) * 0.05;
            
            this.target.set(0, linePos, 0); // Membentuk garis vertikal di tengah
            
            // Gerakan scara magnetik yang kuat ke posisi baris
            const dir = new THREE.Vector3().copy(this.target).sub(currentPos);
            this.velocity.add(dir.multiplyScalar(0.1));
            this.velocity.multiplyScalar(0.9); // Redaman agar tidak goyang
        }
        // -----------------------------
        // Terapkan kecepatan ke posisi
        this.mesh.position.add(this.velocity);
        
        // Arahkan pedang agar menghadap ke arah kecepatan (Terlihat keren)
        if (this.velocity.lengthSq() > 0.01) {
            const lookTarget = new THREE.Vector3().copy(this.mesh.position).add(this.velocity);
            this.mesh.lookAt(lookTarget);
        }
    }
}

function createSwords() {
    // Geometri: Kerucut Sederhana + Kotak untuk gagang
    const bladeGeom = new THREE.ConeGeometry(0.1, 2, 4);
    bladeGeom.rotateX(Math.PI / 2); // Arahkan ke depan
    const hiltGeom = new THREE.BoxGeometry(0.4, 0.05, 0.4);
    hiltGeom.translate(0, 0, -1);
    
    // Penggabungan untuk performa (merge sederhana)
    // Idealnya menggunakan BufferGeometryUtils tapi kita tetap pakai cara dasar agar file tetap simpel
    
    const material = new THREE.MeshStandardMaterial({
        color: CONFIG.swordColor,
        emissive: 0x0000ff,
        emissiveIntensity: 2,
        roughness: 0.2,
        metalness: 0.8
    });

    for (let i = 0; i < CONFIG.swordCount; i++) {
        const mesh = new THREE.Mesh(bladeGeom, material);
        scene.add(mesh);
        swords.push(new Sword(mesh, i));
    }
}

// --- Logika MediaPipe (Deteksi Tangan) ---
function onResults(results) {
    handResults = results;
    determineState(results);
}

function determineState(results) {
    const statusEl = document.getElementById('status');
    
    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
        currentState = 'IDLE';
        statusEl.innerHTML = "System: <span style='color:gray'>Waiting for Qi...</span>";
        return;
    }

    const hands = results.multiHandLandmarks;
    const handCount = hands.length;
    
    // Pembantu: Cek apakah tangan mengepal (ujung jari dekat dengan pangkal telapak)
    const isFist = (landmarks) => {
        const tips = [8, 12, 16, 20]; // Ujung jari: Telunjuk, Tengah, Manis, Kelingking
        const wrist = landmarks[0];
        let closeCount = 0;
        tips.forEach(idx => {
            const tip = landmarks[idx];
            const dist = Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
            if (dist < 0.3) closeCount++; // Ambang batas tergantung koordinat
        });
        return closeCount >= 3;
    };
    
    // Pembantu: Cek Menunjuk (Telunjuk naik, yang lain turun)
    const isPointing = (landmarks) => {
        const indexTip = landmarks[8];
        const wrist = landmarks[0];
        const indexDist = Math.hypot(indexTip.x - wrist.x, indexTip.y - wrist.y);
        // Cek apakah jari lain tertutup
        const pinkyTip = landmarks[20];
        const pinkyDist = Math.hypot(pinkyTip.x - wrist.x, pinkyTip.y - wrist.y);
        return (indexDist > 0.3 && pinkyDist < 0.25);
    };

    // Pohon Logika (Logic Tree)
    if (handCount === 2) {
        const left = hands[0];
        const right = hands[1];
        
        // ... di dalam function determineState(results) ...

        // 1. Kedua Tangan Mengepal -> GATHER
        if (isFist(left) && isFist(right)) {
            currentState = 'GATHER';
            statusEl.innerHTML = "Technique: <span style='color:#f00'>GATHERING QI</span>";
            if(Math.random() < 0.1) playSound('hum');
        }
        // 2. Keduanya Terbuka -> Cek Jarak
        else if (!isFist(left) && !isFist(right) && !isPointing(left)) {
              // Cek jarak antara kedua tangan (titik tengah telapak/buku jari)
              const lx = left[9].x, rx = right[9].x; 
              const dist = Math.abs(lx - rx);
              
              // LOGIKA BARU:
              if (dist < 0.08) { 
                  // Jarak SANGAT DEKAT (< 0.08) = MERGE (Menempel/Berdoa)
                  currentState = 'MERGE';
                  statusEl.innerHTML = "Technique: <span style='color:#fff; text-shadow:0 0 10px gold'>HEAVENLY SWORD MERGE</span>";
              } else if (dist < 0.25) {
                  // Jarak DEKAT (0.08 - 0.25) = VORTEX (Memutar)
                  currentState = 'VORTEX';
                  statusEl.innerHTML = "Technique: <span style='color:#ff0'>VOID VORTEX</span>";
              } else {
                  // Jarak JAUH = DISPERSE (Menyebar)
                  currentState = 'DISPERSE';
                  statusEl.innerHTML = "Technique: <span style='color:#0ff'>SWORD SHIELD</span>";
              }
        }
    } else if (handCount === 1) {
        const hand = hands[0];
        if (isPointing(hand)) {
            currentState = 'ATTACK_BEAM';
            statusEl.innerHTML = "Technique: <span style='color:#f0f'>KILLING INTENT</span>";
            
            // Petakan ujung jari ke koordinat layar untuk target
            // Koordinat MediaPipe x adalah 0-1 (kiri-kanan), y adalah 0-1 (atas-bawah)
            // Koordinat Three.js perlu konversi
            // Balik X karena webcam dicerminkan (mirrored)
            const x = (1 - hand[8].x) * 2 - 1; 
            const y = -(hand[8].y * 2 - 1);
            
            targetPoint.set(x * 15, y * 10, -20); // Bidik jauh ke dalam layar
            
            if(Math.random() < 0.1) playSound('whoosh');
        } else if (isFist(hand)) {
            currentState = 'GATHER';
            statusEl.innerHTML = "Technique: <span style='color:#f00'>GATHERING QI</span>";
        } else {
            currentState = 'IDLE';
            statusEl.innerHTML = "System: <span style='color:#0f0'>Hovering</span>";
        }
    }
}

// --- Loop Utama (Animasi) ---
function animate() {
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta();
    const time = clock.getElapsedTime();

    // Update Pedang
    swords.forEach(sword => {
        sword.update(time, currentState, handResults);
    });

    // Update rotasi partikel/bintang secara perlahan
    scene.children.forEach(child => {
        if (child instanceof THREE.Points) {
            child.rotation.y += 0.0005;
        }
    });

    // Render (Tampilkan)
    composer.render();
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
}

// --- Urutan Inisialisasi ---
async function startApp() {
    document.getElementById('loading').style.display = 'none';
    initAudio();
    initScene();
    
    const videoElement = document.getElementById('video-debug');
    const hands = new Hands({locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }});
    
    hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.5
    });
    
    hands.onResults(onResults);
    
    const cameraUtils = new Camera(videoElement, {
        onFrame: async () => {
            await hands.send({image: videoElement});
        },
        width: 640,
        height: 480
    });
    
    cameraUtils.start();
    animate();
}

// Tunggu interaksi pengguna untuk menangani AudioContext dan izin Kamera
const startBtn = document.getElementById('start-btn');
startBtn.style.display = 'block';
document.querySelector('.spinner').style.display = 'none'; // Hentikan spinner saat siap diklik

startBtn.addEventListener('click', () => {
    startBtn.innerText = "OPENING MERIDIANS...";
    startApp();
});
