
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

scene.add(new THREE.AmbientLight(0xffffff, 0.7));

const sunlight = new THREE.PointLight(0xffc5e8, 180, 60);
scene.add(sunlight);

// =====================================
// 4. CENTRAL STAR
// =====================================

const sun = new THREE.Mesh(
  new THREE.SphereGeometry(1.5, 48, 48),
  new THREE.MeshBasicMaterial({ color: "#ffb9e8" })
);

scene.add(sun);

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

const sunGlow = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(glowCanvas),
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

const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: "#e8d6ff",
    size: 0.12,
    transparent: true,
    opacity: 0.85
  })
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

  const orbitPath = new THREE.Mesh(
    new THREE.TorusGeometry(chapter.distance, 0.012, 8, 160),
    new THREE.MeshBasicMaterial({
      color: "#a58acb",
      transparent: true,
      opacity: 0.3
    })
  );

  orbitPath.rotation.x = Math.PI / 2;
  scene.add(orbitPath);

  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(chapter.size, 32, 32),
    new THREE.MeshStandardMaterial({
      color: chapter.color,
      roughness: 0.65,
      metalness: 0.15
    })
  );

  planet.position.x = chapter.distance;
  planet.userData.chapter = chapter;
  orbit.add(planet);

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(chapter.size * 1.15, 24, 24),
    new THREE.MeshBasicMaterial({
      color: chapter.color,
      transparent: true,
      opacity: 0.12
    })
  );

  planet.add(atmosphere);

  planets.push({ orbit, planet, chapter });
}

chapters.forEach(createPlanet);

// =====================================
// 7. CINEMATIC TRANSITION INTERFACE
// =====================================

const cinematicStyle = document.createElement("style");

cinematicStyle.textContent = `

  /* WORMHOLE OVERLAY */

  #wormhole-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    pointer-events: none;
    opacity: 0;
    background:
      radial-gradient(circle, transparent 0%, #160c35 35%, #05030f 100%);
    transition: opacity 1.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  #wormhole-overlay.active {
    opacity: 1;
  }

  #wormhole-overlay.traveling {
    opacity: 1;
  }

  #wormhole-overlay.traveling #hyperspace-stars {
    opacity: 1;
  }

  #wormhole-overlay.traveling #wormhole-ring,
  #wormhole-overlay.traveling #wormhole-caption {
    opacity: 0;
  }

  #wormhole-ring {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 4px solid #e7b5ff;
    box-shadow:
      0 0 25px #c77dff,
      0 0 60px #a34dff,
      inset 0 0 25px #d7a1ff;
    transform: scale(0.1);
    transition: transform 1.8s cubic-bezier(.2,.8,.2,1);
  }

  #wormhole-overlay.active #wormhole-ring {
    transform: scale(90);
  }

  #wormhole-caption {
    position: absolute;
    color: #f1d9ff;
    font-family: Georgia, serif;
    font-size: 18px;
    letter-spacing: 3px;
    text-shadow: 0 0 20px #d7a1ff;
    text-align: center;
    transition: opacity 0.4s ease;
  }

  /* HYPERSPACE STARS */

  #hyperspace-stars {
    position: absolute;
    inset: 0;
    overflow: hidden;
    opacity: 0;
    --travel-speed: 1;
    transition: opacity 0.5s ease;
  }

  #wormhole-overlay.active #hyperspace-stars {
    opacity: 1;
  }

  .hyperspace-star {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 2px;
    height: var(--length);
    border-radius: 50%;
    background: linear-gradient(
      to bottom,
      rgba(255,255,255,0),
      var(--star-color),
      white
    );
    box-shadow: 0 0 8px var(--star-color);
    opacity: 0;
    transform: translate3d(0,0,0) scaleY(0.2);
    animation: starRush calc(var(--duration) / var(--travel-speed, 1)) linear infinite;
    animation-delay: var(--delay);
  }

  @keyframes starRush {
    0% {
      opacity: 0;
      transform: translate3d(0,0,0) scaleY(0.2);
    }

    15% {
      opacity: 1;
    }

    100% {
      opacity: 0;
      transform:
        translate3d(var(--move-x), var(--move-y), 0)
        scaleY(1.8);
    }
  }

  /* CHAPTER WORLD */

  #chapter-world {
    position: fixed;
    inset: 0;
    z-index: 1100;
    display: none;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 28px;
    box-sizing: border-box;
    color: white;
    overflow-y: auto;
    background:
      radial-gradient(ellipse at 50% 30%, var(--chapter-color), transparent 55%),
      linear-gradient(145deg, #090719, #17102c 60%, #05030f);
    opacity: 0;
    transition: opacity 1.2s ease;
  }

  #chapter-world.visible {
    display: flex;
    opacity: 1;
  }

  #chapter-world-content {
    max-width: 520px;
    width: 100%;
    animation: chapterReveal 1.2s ease both;
  }

  #chapter-world .world-label {
    color: #e7c9ff;
    letter-spacing: 4px;
    font-size: 11px;
    margin-bottom: 25px;
  }

  #chapter-world h1 {
    font-family: Georgia, serif;
    font-size: clamp(32px, 8vw, 58px);
    font-weight: normal;
    margin: 0 0 20px;
    text-shadow: 0 0 25px rgba(255,255,255,.35);
  }

  #chapter-world p {
    font-size: 15px;
    line-height: 1.8;
    color: #e3d9f1;
  }

  #chapter-world button {
    margin-top: 30px;
    padding: 13px 25px;
    border: 1px solid rgba(255,255,255,.55);
    border-radius: 30px;
    background: rgba(255,255,255,.1);
    color: white;
    font-size: 13px;
    cursor: pointer;
  }

  #chapter-world button:active {
    transform: scale(.96);
  }

  #return-universe {
    position: absolute;
    top: 25px;
    left: 22px;
    margin: 0 !important;
    padding: 10px 16px !important;
  }

  @keyframes chapterReveal {
    from {
      opacity: 0;
      transform: translateY(25px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

document.head.appendChild(cinematicStyle);


// =====================================
// WORMHOLE ELEMENT
// =====================================

const wormhole = document.createElement("div");
wormhole.id = "wormhole-overlay";

wormhole.innerHTML = `
  <div id="hyperspace-stars"></div>
  <div id="wormhole-ring"></div>
  <div id="wormhole-caption">TRAVELLING THROUGH TIME</div>
`;

document.body.appendChild(wormhole);


// =====================================
// CREATE HYPERSPACE STARS
// =====================================

const hyperspaceStars = document.getElementById("hyperspace-stars");

const starColors = [
  "#ffffff",
  "#d9a6ff",
  "#ffb9e8",
  "#8edbff",
  "#c69bff"
];

for (let i = 0; i < 75; i++) {
  const star = document.createElement("div");

  star.className = "hyperspace-star";

  const angle = Math.random() * Math.PI * 2;
  const distance = 600 + Math.random() * 500;

  const moveX = Math.cos(angle) * distance;
  const moveY = Math.sin(angle) * distance;

  star.style.setProperty("--move-x", `${moveX}px`);
  star.style.setProperty("--move-y", `${moveY}px`);

  star.style.setProperty(
    "--length",
    `${55 + Math.random() * 85}px`
  );

  star.style.setProperty(
    "--duration",
    `${0.9 + Math.random() * 0.5}s`
  );

  star.style.setProperty(
    "--delay",
    `${Math.random() * 0.25}s`
  );

  star.style.setProperty(
    "--star-color",
    starColors[Math.floor(Math.random() * starColors.length)]
  );

  hyperspaceStars.appendChild(star);
}


// =====================================
// CHAPTER WORLD ELEMENT
// =====================================

const chapterWorld = document.createElement("div");
chapterWorld.id = "chapter-world";

chapterWorld.innerHTML = `
  <button id="return-universe">← Return to Universe</button>

  <div id="chapter-world-content">
    <div class="world-label">A NEW WORLD AWAITS</div>
    <h1 id="world-title"></h1>
    <p id="world-description"></p>
    <button id="world-explore">Explore this memory</button>
    <p id="world-extra" style="display:none;"></p>
  </div>
`;

document.body.appendChild(chapterWorld);

// =====================================
// 8. CHAPTER AND CAMERA TRANSITIONS
// =====================================

let transitionState = "idle";
let transitionTime = 0;
let selectedChapter = null;

const savedCameraPosition = new THREE.Vector3();
const savedCameraTarget = new THREE.Vector3();

const destinationPosition = new THREE.Vector3();
const destinationTarget = new THREE.Vector3();

const startCameraPosition = new THREE.Vector3();
const startCameraTarget = new THREE.Vector3();

function showChapterWorld(chapter) {
  selectedChapter = chapter;chapter-color", chapter.color);
  chapterWorld.classList.add("visible");
}

function beginPlanetTravel(chapter, planet) {
  if (transitionState !== "idle") return;

  selectedChapter = chapter;

  savedCameraPosition.copy(camera.position);
  savedCameraTarget.copy(controls.target);

  startCameraPosition.copy(camera.position);
  startCameraTarget.copy(controls.target);

  const planetPosition = new THREE.Vector3();
  planet.getWorldPosition(planetPosition);

  const direction = camera.position.clone().sub(planetPosition).normalize();

  destinationPosition.copy(
    planetPosition.clone().add(
      direction.multiplyScalar(chapter.size * 2.8 + 1.5)
    )
  );

  destinationTarget.copy(planetPosition);

  // Start hyperspace stars immediately
  wormhole.classList.add("traveling");

  controls.enabled = false;
  transitionTime = 0;
  transitionState = "approach";
}

function returnToUniverse() {
  if (transitionState !== "chapter") return;

  chapterWorld.classList.remove("visible");
  wormhole.classList.add("active");

  transitionTime = 0;
  transitionState = "returning";
}

document.getElementById("return-universe").addEventListener("click", returnToUniverse);

document.getElementById("world-explore").addEventListener("click", () => {
  if (!selectedChapter) return;

  const extra = document.getElementById("world-extra");
  extra.textContent =
    "This memory is waiting to be written. Its full story will be revealed soon.";
  extra.style.display = "block";
});

// =====================================
// 9. PLANET TOUCH AND CLICK DETECTION
// =====================================

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let startX = 0;
let startY = 0;
let pointerStarted = false;

renderer.domElement.addEventListener("pointerdown", event => {
  startX = event.clientX;
  startY = event.clientY;
  pointerStarted = true;
});

renderer.domElement.addEventListener("pointercancel", () => {
  pointerStarted = false;
});

renderer.domElement.addEventListener("pointerup", event => {

  if (!pointerStarted) return;
  pointerStarted = false;

  if (transitionState !== "idle") return;

  const moved = Math.hypot(
    event.clientX - startX,
    event.clientY - startY
  );

  if (moved > 12) return;

  // Get the actual canvas position and dimensions
  const rect = renderer.domElement.getBoundingClientRect();

  if (!rect.width || !rect.height) return;

  // Calculate tap position relative to the canvas
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  // Check the planets and their atmosphere meshes
  const objects = planets.map(item => item.planet);

  const intersections = raycaster.intersectObjects(objects, true);

  if (intersections.length > 0) {

    let selectedObject = intersections[0].object;

    // Find the actual planet if the atmosphere was touched
    while (
      selectedObject &&
      !selectedObject.userData.chapter
    ) {
      selectedObject = selectedObject.parent;
    }

    if (selectedObject && selectedObject.userData.chapter) {
      beginPlanetTravel(
        selectedObject.userData.chapter,
        selectedObject
      );
    }
  }

}, true);

// =====================================
// 10. ANIMATION
// =====================================

const clock = new THREE.Clock();

function updateTransition(delta) {
  if (transitionState === "idle") return;

  transitionTime += delta;

  const hyperspace = document.getElementById("hyperspace-stars");

  // CAMERA APPROACH + HYPERSPACE
  if (transitionState === "approach") {

    hyperspace.style.setProperty("--travel-speed", "2.5");

    const duration = 1.8;
    const progress = Math.min(transitionTime / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

    camera.position.lerpVectors(
      startCameraPosition,
      destinationPosition,
      eased
    );

    controls.target.lerpVectors(
      startCameraTarget,
      destinationTarget,
      eased
    );

    if (progress >= 1) {
      wormhole.classList.remove("traveling");

      transitionState = "wormhole";
      transitionTime = 0;

      wormhole.classList.add("active");
    }
  }

  // ENTERING THE WORMHOLE
  else if (transitionState === "wormhole") {

    hyperspace.style.setProperty("--travel-speed", "3.5");

    if (transitionTime >= 2.5) {
      wormhole.classList.remove("active");

      hyperspace.style.setProperty("--travel-speed", "1");

      showChapterWorld(selectedChapter);

      transitionState = "chapter";
    }
  }

  // RETURNING TO THE UNIVERSE
  else if (transitionState === "returning") {

    hyperspace.style.setProperty("--travel-speed", "2.5");

    const duration = 1.8;
    const progress = Math.min(transitionTime / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

    camera.position.lerpVectors(
      destinationPosition,
      savedCameraPosition,
      eased
    );

    controls.target.lerpVectors(
      destinationTarget,
      savedCameraTarget,
      eased
    );

    if (progress >= 1) {
      wormhole.classList.remove("active");
      wormhole.classList.remove("traveling");

      hyperspace.style.setProperty("--travel-speed", "1");

      chapterWorld.classList.remove("visible");

      controls.enabled = true;
      controls.update();

      transitionState = "idle";
      transitionTime = 0;
    }
  }
}

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  const elapsed = clock.elapsedTime;

  sun.rotation.y += 0.002;

  sunGlow.material.opacity =
    0.75 + Math.sin(elapsed * 2) * 0.15;

  stars.rotation.y += 0.00015;

  if (transitionState === "idle") {
    planets.forEach(({ orbit, planet, chapter }) => {
      orbit.rotation.y += chapter.speed * delta * 0.1;
      planet.rotation.y += 0.006;
    });

    controls.update();
  }

  updateTransition(delta);

  renderer.render(scene, camera);
}

animate();

// =====================================
// 11. MOBILE SCREEN RESIZING
// =====================================

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
});

// =====================================
// 12. FINISH LOADING SCREEN
// =====================================

window.addEventListener("load", () => {
  const loadingScreen = document.getElementById("loading-screen");

  if (!loadingScreen) return;

  setTimeout(() => {
    loadingScreen.style.opacity = "0";
    loadingScreen.style.pointerEvents = "none";

    setTimeout(() => loadingScreen.remove(), 850);
  }, 700);
});
