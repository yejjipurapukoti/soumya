
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js";

// ======================================
// 1. THREE.JS SCENE
// ======================================

const container = document.getElementById("three-container");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#241126");

const camera = new THREE.PerspectiveCamera(
  45,
  container.clientWidth / container.clientHeight,
  0.1,
  100
);

camera.position.set(0, 0, 7);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);

// ======================================
// 2. LIGHTING
// ======================================

const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
scene.add(ambientLight);

const pinkLight = new THREE.PointLight(0xff80ac, 35, 20);
pinkLight.position.set(-3, 3, 5);
scene.add(pinkLight);

const whiteLight = new THREE.PointLight(0xffffff, 20, 20);
whiteLight.position.set(3, -2, 5);
scene.add(whiteLight);

// ======================================
// 3. SKETCH FRAME
// ======================================

const artwork = new THREE.Group();
scene.add(artwork);

const frameGeometry = new THREE.BoxGeometry(3.4, 4.2, 0.18);

const frameMaterial = new THREE.MeshStandardMaterial({
  color: "#c68d70",
  metalness: 0.45,
  roughness: 0.35
});

const frame = new THREE.Mesh(frameGeometry, frameMaterial);
artwork.add(frame);

// Image plane
const imageGeometry = new THREE.PlaneGeometry(3.15, 3.95);

const placeholder = document.createElement("canvas");
placeholder.width = 500;
placeholder.height = 650;

const ctx = placeholder.getContext("2d");

ctx.fillStyle = "#eee5d9";
ctx.fillRect(0, 0, 500, 650);

ctx.fillStyle = "#634c50";
ctx.textAlign = "center";
ctx.font = "bold 35px Georgia";
ctx.fillText("Rupa's Sketch", 250, 300);
ctx.font = "22px Georgia";
ctx.fillText("Upload your artwork", 250, 350);

const initialTexture = new THREE.CanvasTexture(placeholder);

const imageMaterial = new THREE.MeshBasicMaterial({
  map: initialTexture
});

const imagePlane = new THREE.Mesh(imageGeometry, imageMaterial);
imagePlane.position.z = 0.105;
artwork.add(imagePlane);

// ======================================
// 4. LOAD SKETCH
// ======================================

const textureLoader = new THREE.TextureLoader();

function loadSketch(url) {
  textureLoader.load(url, (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;

    imageMaterial.map = texture;
    imageMaterial.needsUpdate = true;
  });
}

// Load default sketch if available
loadSketch("assets/rupa-sketch.jpg");

document.getElementById("imageUpload").addEventListener("change", (e) => {
  const file = e.target.files[0];

  if (!file) return;

  const url = URL.createObjectURL(file);

  loadSketch(url);
});

// ======================================
// 5. 360 DEGREE ROTATION
// ======================================

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enableZoom = true;
controls.minDistance = 4;
controls.maxDistance = 11;

controls.target.set(0, 0, 0);

let autoRotate = true;

document.getElementById("rotateBtn").onclick = function () {
  autoRotate = !autoRotate;

  controls.autoRotate = autoRotate;

  this.textContent = autoRotate
    ? "Auto Rotate: ON"
    : "Auto Rotate: OFF";
};

document.getElementById("resetBtn").onclick = () => {
  camera.position.set(0, 0, 7);
  controls.target.set(0, 0, 0);
  controls.update();
};

controls.autoRotate = true;
controls.autoRotateSpeed = 1.2;

// ======================================
// 6. FLOATING ROSE PETALS
// ======================================

const petals = [];

const petalGeometry = new THREE.SphereGeometry(0.07, 8, 8);

const petalMaterial = new THREE.MeshStandardMaterial({
  color: "#ff80ac",
  roughness: 0.5
});

for (let i = 0; i < 70; i++) {
  const petal = new THREE.Mesh(
    petalGeometry,
    petalMaterial.clone()
  );

  petal.scale.set(1.4, 0.55, 0.3);

  petal.position.set(
    (Math.random() - 0.5) * 13,
    (Math.random() - 0.5) * 12,
    (Math.random() - 0.5) * 5
  );

  petal.rotation.set(
    Math.random() * 3,
    Math.random() * 3,
    Math.random() * 3
  );

  petal.userData.speed = 0.005 + Math.random() * 0.012;
  petal.userData.swing = Math.random() * 0.02;

  scene.add(petal);
  petals.push(petal);
}

// ======================================
// 7. FLOATING HEART PARTICLES
// ======================================

const hearts = [];

const heartGeometry = new THREE.SphereGeometry(0.06, 8, 8);

const heartMaterial = new THREE.MeshBasicMaterial({
  color: "#ff4f91"
});

for (let i = 0; i < 20; i++) {
  const heart = new THREE.Mesh(
    heartGeometry,
    heartMaterial
  );

  heart.position.set(
    (Math.random() - 0.5) * 12,
    Math.random() * 8 - 4,
    -2
  );

  heart.userData.speed = 0.01 + Math.random() * 0.015;

  scene.add(heart);
  hearts.push(heart);
}

// ======================================
// 8. ANIMATION LOOP
// ======================================

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  controls.autoRotate = autoRotate;

  artwork.position.y = Math.sin(time * 0.8) * 0.08;

  artwork.rotation.z = Math.sin(time * 0.5) * 0.015;

  petals.forEach((petal) => {
    petal.position.y -= petal.userData.speed;

    petal.position.x +=
      Math.sin(time + petal.position.y) * petal.userData.swing;

    petal.rotation.z += 0.01;

    if (petal.position.y < -6) {
      petal.position.y = 6;
    }
  });

  hearts.forEach((heart) => {
    heart.position.y += heart.userData.speed;

    heart.scale.setScalar(
      0.8 + Math.sin(time * 2 + heart.position.x) * 0.2
    );

    if (heart.position.y > 6) {
      heart.position.y = -6;
    }
  });

  controls.update();
  renderer.render(scene, camera);
}

animate();

// ======================================
// 9. RESPONSIVE RESIZE
// ======================================

window.addEventListener("resize", () => {
  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// ======================================
// 10. QUOTES ANIMATION
// ======================================

const quotes = [
  "Beauty is not just what the eyes see; it is what the heart feels.",
  "Some sketches are drawn with pencils, but some memories are drawn with love.",
  "Rupa, your beauty is a beautiful story that words can never completely describe.",
  "Every beautiful feeling deserves its own little universe.",
  "A beautiful soul makes the world around it more beautiful.",
  "Some moments become memories, and some memories become art."
];

let currentQuote = 0;

const quoteText = document.getElementById("quoteText");

function showQuote(index) {
  quoteText.style.opacity = 0;

  setTimeout(() => {
    quoteText.textContent = quotes[index];
    quoteText.style.opacity = 1;
  }, 350);
}

document.getElementById("nextQuote").onclick = () => {
  currentQuote = (currentQuote + 1) % quotes.length;
  showQuote(currentQuote);
};

document.getElementById("prevQuote").onclick = () => {
  currentQuote = (currentQuote - 1 + quotes.length) % quotes.length;
  showQuote(currentQuote);
};

// ======================================
// 11. BACKGROUND MUSIC
// ======================================

const music = document.getElementById("backgroundMusic");
const musicBtn = document.getElementById("musicBtn");
const audioUpload = document.getElementById("audioUpload");

let musicReady = false;

music.addEventListener("canplay", () => {
  musicReady = true;
});

music.addEventListener("error", () => {
  musicReady = false;
});

musicBtn.addEventListener("click", async () => {
  if (!musicReady) {
    audioUpload.click();
    return;
  }

  if (music.paused) {
    try {
      await music.play();
      musicBtn.textContent = "Ⅱ Pause Music";
    } catch {
      musicBtn.textContent = "♫ Play Music";
    }
  } else {
    music.pause();
    musicBtn.textContent = "♫ Play Music";
  }
});

audioUpload.addEventListener("change", (e) => {
  const file = e.target.files[0];

  if (!file) return;

  music.src = URL.createObjectURL(file);
  music.load();

  music.play().then(() => {
    musicBtn.textContent = "Ⅱ Pause Music";
  }).catch(() => {
    musicBtn.textContent = "♫ Play Music";
  });
});

music.volume = 0.45;

// ======================================
// 12. EXPLORE BUTTON
// ======================================

document.getElementById("exploreBtn").onclick = () => {
  document.getElementById("artSection").scrollIntoView({
    behavior: "smooth"
  });
};

console.log("Rupa 3D Experience Loaded ❤️");
