
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js";

// =====================================
// 1. BASIC SETUP
// =====================================

const container = document.getElementById("universe");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#080716");

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(0, 9, 19);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);

// =====================================
// 2. CAMERA CONTROLS
// =====================================

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

controls.enablePan = false;
controls.minDistance = 8;
controls.maxDistance = 35;

controls.minPolarAngle = 0.3;
controls.maxPolarAngle = Math.PI / 2;

// =====================================
// 3. LIGHTING
// =====================================

const ambientLight = new THREE.AmbientLight(
  0xffffff,
  0.7
);

scene.add(ambientLight);

const sunlight = new THREE.PointLight(
  0xffc5e8,
  180,
  60
);

scene.add(sunlight);

// =====================================
// 4. CENTRAL STAR
// =====================================

const sunGeometry = new THREE.SphereGeometry(1.5, 48, 48);

const sunMaterial = new THREE.MeshBasicMaterial({
  color: "#ffb9e8"
});

const sun = new THREE.Mesh(sunGeometry, sunMaterial);

scene.add(sun);

// Sun glow

const glowCanvas = document.createElement("canvas");
glowCanvas.width = 128;
glowCanvas.height = 128;

const glowContext = glowCanvas.getContext("2d");

const gradient = glowContext.createRadialGradient(
  64, 64, 5,
  64, 64, 64
);

gradient.addColorStop(0, "rgba(255,190,235,0.9)");
gradient.addColorStop(0.3, "rgba(220,120,255,0.3)");
gradient.addColorStop(1, "rgba(150,70,255,0)");

glowContext.fillStyle = gradient;
glowContext.fillRect(0, 0, 128, 128);

const glowTexture = new THREE.CanvasTexture(glowCanvas);

const sunGlow = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: glowTexture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);

sunGlow.scale.set(6, 6, 1);
scene.add(sunGlow);

// =====================================
// 5. STAR FIELD
// =====================================

const starGeometry = new THREE.BufferGeometry();

const starPositions = [];

for (let i = 0; i < 1600; i++) {
  starPositions.push(
    (Math.random() - 0.5) * 100,
    (Math.random() - 0.5) * 70,
    (Math.random() - 0.5) * 100
  );
}

starGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const starMaterial = new THREE.PointsMaterial({
  color: "#e8d6ff",
  size: 0.12,
  transparent: true,
  opacity: 0.85
});

const stars = new THREE.Points(
  starGeometry,
  starMaterial
);

scene.add(stars);

// =====================================
// 6. CHAPTER PLANETS
// =====================================

const chapters = [
  {
    title: "The Beginning",
    description: "Every universe has a beginning. This is where our story starts.",
    color: "#c69bff",
    distance: 4,
    size: 0.48,
    speed: 0.35
  },
  {
    title: "Unexpected Moments",
    description: "Some of life's most interesting moments happen unexpectedly.",
    color: "#ff9fce",
    distance: 6,
    size: 0.65,
    speed: 0.22
  },
  {
    title: "The First Encounter",
    description: "A random meeting that became a story worth remembering.",
    color: "#8edbff",
    distance: 8,
    size: 0.58,
    speed: 0.16
  },
  {
    title: "Little Memories",
    description: "The little things that slowly became meaningful.",
    color: "#ffd58a",
    distance: 10,
    size: 0.72,
    speed: 0.12
  }
];

const planets = [];

function createPlanet(chapter) {

  const orbit = new THREE.Group();

  scene.add(orbit);

  // Orbit path

  const orbitGeometry = new THREE.TorusGeometry(
    chapter.distance,
    0.012,
    8,
    160
  );

  const orbitMaterial = new THREE.MeshBasicMaterial({
    color: "#a58acb",
    transparent: true,
    opacity: 0.3
  });

  const orbitPath = new THREE.Mesh(
    orbitGeometry,
    orbitMaterial
  );

  orbitPath.rotation.x = Math.PI / 2;
  scene.add(orbitPath);

  // Planet

  const geometry = new THREE.SphereGeometry(
    chapter.size,
    32,
    32
  );

  const material = new THREE.MeshStandardMaterial({
    color: chapter.color,
    roughness: 0.65,
    metalness: 0.15
  });

  const planet = new THREE.Mesh(geometry, material);

  planet.position.x = chapter.distance;

  orbit.add(planet);

  planet.userData.chapter = chapter;

  // Planet atmosphere

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(chapter.size * 1.15, 24, 24),
    new THREE.MeshBasicMaterial({
      color: chapter.color,
      transparent: true,
      opacity: 0.12
    })
  );

  planet.add(atmosphere);

  planets.push({
    orbit,
    planet,
    chapter
  });

}

chapters.forEach(createPlanet);

// =====================================
// 7. INTERACTIVE CHAPTER PANEL
// =====================================

const chapterInfo = document.getElementById("chapter-info");

const chapterTitle = document.getElementById("chapter-title");

const chapterDescription = document.getElementById("chapter-description");

const chapterLabel = document.getElementById("chapter-label");

const closeButton = document.getElementById("close-chapter");

const exploreButton = document.getElementById("explore-chapter");

let selectedChapter = null;

function showChapter(chapter) {

  selectedChapter = chapter;

  chapterLabel.textContent = "A MEMORY HAS BEEN FOUND";

  chapterTitle.textContent = chapter.title;

  chapterDescription.textContent = chapter.description;

  chapterInfo.classList.add("active");

}

closeButton.addEventListener("click", () => {
  chapterInfo.classList.remove("active");
  selectedChapter = null;
});

exploreButton.addEventListener("click", () => {

  if (!selectedChapter) return;

  chapterDescription.textContent =
    "This memory is waiting to be written. Its full story will be revealed in a future chapter.";

});

// =====================================
// 8. PLANET TOUCH AND CLICK DETECTION
// =====================================

const raycaster = new THREE.Raycaster();

const pointer = new THREE.Vector2();

let startX = 0;
let startY = 0;

renderer.domElement.addEventListener("pointerdown", (event) => {

  startX = event.clientX;
  startY = event.clientY;

});

renderer.domElement.addEventListener("pointerup", (event) => {

  const moved = Math.hypot(
    event.clientX - startX,
    event.clientY - startY
  );

  if (moved > 8) return;

  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;

  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const objects = planets.map(item => item.planet);

  const intersections = raycaster.intersectObjects(objects);

  if (intersections.length > 0) {

    const chapter = intersections[0].object.userData.chapter;

    showChapter(chapter);

  }

});

// =====================================
// 9. ANIMATION
// =====================================

const clock = new THREE.Clock();

function animate() {

  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  sun.rotation.y += 0.002;

  sunGlow.material.opacity =
    0.75 + Math.sin(elapsed * 2) * 0.15;

  stars.rotation.y += 0.00015;

  planets.forEach(({ orbit, planet, chapter }) => {

    orbit.rotation.y += chapter.speed * 0.001;

    planet.rotation.y += 0.006;

  });

  controls.update();

  renderer.render(scene, camera);

}

animate();

// =====================================
// 10. MOBILE SCREEN RESIZING
// =====================================

window.addEventListener("resize", () => {

  camera.aspect = window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));

});

// =====================================
// 11. FINISH LOADING SCREEN
// =====================================

window.addEventListener("load", () => {

  const loadingScreen = document.getElementById("loading-screen");

  setTimeout(() => {

    loadingScreen.style.opacity = "0";
    loadingScreen.style.pointerEvents = "none";

    setTimeout(() => {
      loadingScreen.remove();
    }, 850);

  }, 700);

});
