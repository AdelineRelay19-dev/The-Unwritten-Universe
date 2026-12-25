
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

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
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

// Disable universe interaction until the guide is dismissed
controls.enabled = false;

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

for (let i = 0; i < 1200; i++) {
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
    description: "Every universe has a beginning. This is where everything starts.",
    color: "#c69bff",
    distance: 4,
    size: 0.48,
    speed: 0.35,
    secretNumber: "6"
  },
  {
    title: "Unexpected Moments",
    description: "Some of life's most interesting moments happen unexpectedly.",
    color: "#ff9fce",
    distance: 6,
    size: 0.65,
    speed: 0.22,
    secretNumber: "0"
  },
  {
    title: "The First Encounter",
    description: "A random meeting that became a story I like remembering.",
    color: "#8edbff",
    distance: 8,
    size: 0.58,
    speed: 0.16,
    secretNumber: "3"
  },
  {
    title: "Little Memories",
    description: "The little things that slowly became meaningful to me.",
    color: "#ffd58a",
    distance: 10,
    size: 0.72,
    speed: 0.12,
    secretNumber: "7"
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
// 7. CINEMATIC VISUAL EFFECTS
// =====================================

const cinematicStyle = document.createElement("style");

cinematicStyle.textContent = `

  /* WORMHOLE */

  #wormhole-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    pointer-events: none;
    opacity: 0;
    overflow: hidden;
    background:
      radial-gradient(circle, transparent 0%, #160c35 35%, #05030f 100%);
    transition: opacity 0.8s ease;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  #wormhole-overlay.active,
  #wormhole-overlay.traveling {
    opacity: 1;
  }

  #wormhole-ring {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 4px solid #e7b5ff;
    box-shadow:
      0 0 25px #c77dff,
      0 0 60px #a34dff,
      0 0 100px #8b55ff,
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
    font-size: 17px;
    letter-spacing: 3px;
    text-shadow: 0 0 20px #d7a1ff;
    text-align: center;
    transition: opacity 0.4s ease;
  }

  #wormhole-overlay.traveling #wormhole-ring,
  #wormhole-overlay.traveling #wormhole-caption {
    opacity: 0;
  }

  /* HYPERSPACE STARS */

  #hyperspace-stars {
    position: absolute;
    inset: 0;
    overflow: hidden;
    opacity: 0;
    transition: opacity 0.4s ease;
  }

  #wormhole-overlay.active #hyperspace-stars,
  #wormhole-overlay.traveling #hyperspace-stars {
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
      transparent,
      var(--star-color),
      white
    );
    box-shadow: 0 0 8px var(--star-color);
    opacity: 0;
    animation: starRush var(--duration) linear infinite;
    animation-delay: var(--delay);
    will-change: transform, opacity;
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
        scaleY(2);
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
    overflow: hidden;
    background:
      radial-gradient(
        ellipse at 50% 30%,
        var(--chapter-color),
        transparent 55%
      ),
      linear-gradient(
        145deg,
        #090719,
        #17102c 60%,
        #05030f
      );
    opacity: 0;
    transition: opacity 1.2s ease;
  }

  #chapter-world.visible {
    display: flex;
    opacity: 1;
  }

  /* PERMANENT CHAPTER STARS */

  #chapter-stars {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
  }

  .chapter-star {
    position: absolute;
    width: var(--star-size);
    height: var(--star-size);
    left: var(--star-x);
    top: var(--star-y);
    border-radius: 50%;
    background: var(--star-color);
    box-shadow:
      0 0 5px var(--star-color),
      0 0 12px var(--star-color);
    opacity: 0.2;
    animation:
      chapterTwinkle var(--twinkle-speed) ease-in-out infinite alternate;
    animation-delay: var(--twinkle-delay);
  }

  @keyframes chapterTwinkle {
    from {
      opacity: 0.15;
      transform: scale(0.6);
    }

    to {
      opacity: 1;
      transform: scale(1.5);
    }
  }

  /* FLOATING GLOWING PARTICLES */

  .chapter-glow {
    position: absolute;
    width: var(--glow-size);
    height: var(--glow-size);
    left: var(--glow-x);
    top: var(--glow-y);
    border-radius: 50%;
    background: var(--glow-color);
    filter: blur(2px);
    box-shadow: 0 0 15px var(--glow-color);
    opacity: 0.5;
    animation: glowFloat var(--glow-speed) ease-in-out infinite alternate;
  }

  @keyframes glowFloat {
    from {
      transform: translateY(15px);
      opacity: 0.2;
    }

    to {
      transform: translateY(-20px);
      opacity: 0.8;
    }
  }

  /* CHAPTER CONTENT */

  #chapter-world-content {
    position: relative;
    z-index: 2;
    max-width: 520px;
    width: 100%;
    animation: chapterReveal 1.2s ease both;
  }

  #chapter-world .world-label {
    color: #e7c9ff;
    letter-spacing: 4px;
    font-size: 11px;
    margin-bottom: 25px;
    text-shadow: 0 0 12px #d7a1ff;
  }

  #chapter-world h1 {
    font-family: Georgia, serif;
    font-size: clamp(32px, 8vw, 58px);
    font-weight: normal;
    margin: 0 0 20px;
    text-shadow:
      0 0 15px rgba(255,255,255,.5),
      0 0 35px var(--chapter-color);
  }

  #chapter-world p {
    font-size: 15px;
    line-height: 1.8;
    color: #e3d9f1;
    text-shadow: 0 0 10px rgba(255,255,255,.2);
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
    backdrop-filter: blur(8px);
  }

  #chapter-world button:active {
    transform: scale(.96);
  }

  #return-universe {
    position: absolute;
    top: 25px;
    left: 22px;
    z-index: 3;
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

  @media (max-width: 600px) {
    #wormhole-caption {
      font-size: 13px;
      letter-spacing: 2px;
    }

    #chapter-world {
      padding: 22px;
    }

    #return-universe {
      top: 18px;
      left: 14px;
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

for (let i = 0; i < 65; i++) {
  const star = document.createElement("div");

  star.className = "hyperspace-star";

  const angle = Math.random() * Math.PI * 2;
  const distance = 600 + Math.random() * 500;

  star.style.setProperty(
    "--move-x",
    `${Math.cos(angle) * distance}px`
  );

  star.style.setProperty(
    "--move-y",
    `${Math.sin(angle) * distance}px`
  );

  star.style.setProperty(
    "--length",
    `${55 + Math.random() * 85}px`
  );

  const duration = 0.8 + Math.random() * 0.6;

  star.dataset.baseDuration = duration;
  star.style.animationDuration = `${duration}s`;
  star.style.animationDelay = `${Math.random() * 0.25}s`;

  star.style.setProperty(
    "--star-color",
    starColors[Math.floor(Math.random() * starColors.length)]
  );

  hyperspaceStars.appendChild(star);
}

function setHyperspaceSpeed(speed) {
  document.querySelectorAll(".hyperspace-star").forEach(star => {
    const base = Number(star.dataset.baseDuration);
    star.style.animationDuration = `${base / speed}s`;
  });
}

// =====================================
// CREATE CHAPTER WORLD
// =====================================

const chapterWorld = document.createElement("div");
chapterWorld.id = "chapter-world";

chapterWorld.innerHTML = `
  <div id="chapter-stars"></div>

  <button id="return-universe">
    ← Return to Universe
  </button>

  <div id="world-number">
    <span id="world-number-value">6</span>
  </div>

  <div id="chapter-world-content">

    <div class="world-label">A NEW WORLD AWAITS</div>

    <h1 id="world-title"></h1>

    <p id="world-description"></p>

    <button id="world-explore">
      Explore this memory
    </button>

    <div id="world-extra" style="display:none;">
      <div id="story-scroll-area">
        <div id="story-scroll-content"></div>
      </div>
    </div>

  </div>
`;

document.body.appendChild(chapterWorld);

// =====================================
// BEFORE YOU BEGIN - GUIDED EXPLORATION
// =====================================

const introScreen = document.createElement("div");
introScreen.id = "universe-intro-screen";

introScreen.innerHTML = `
  <div id="universe-intro-card">

    <div class="intro-label">Dorang Little Universe</div>

    <h1>Before You Begin</h1>

    <p class="intro-subtitle">
      Every journey has its own order. Yours begins here.
    </p>

    <div class="intro-instructions">

      <h3>01. Follow the sequence.</h3>
      <p>
        Begin with the smallest planet, Purple, and continue
        until you reach the biggest, Yellow.
      </p>

      <h3>02. Don't skip a planet.</h3>
      <p>
        Each destination has its own purpose. Some contain
        stories, while others hold important details.
      </p>

      <h3>03. Explore each planet.</h3>
      <p>
        Tap a planet to enter its world. Read the chapter
        or information presented before moving on.
      </p>

      <h3>04. Return to the Universe.</h3>
      <p>
        When you're finished, press Return to Universe
        to continue your journey.
      </p>

      <h3>05. Take your time.</h3>
      <p>
        There's no need to rush. Every detail is part
        of the experience.
      </p>

    </div>

    <div class="intro-sequence">
      PURPLE → PINK → BLUE → YELLOW
      <p>Smallest to biggest. First to last.</p>
    </div>

    <button id="begin-universe">
      LET'S BEGIN ✦
    </button>

    <p class="intro-footer">Don't rush, okay?.</p>

  </div>
`;

document.body.appendChild(introScreen);

// Show the instructions after 2 seconds
setTimeout(() => {
  introScreen.classList.add("visible");
}, 2000);

// Enable universe controls after pressing the button
document.getElementById("begin-universe").addEventListener("click", () => {

  controls.enabled = true;
  controls.update();

  introScreen.classList.add("closing");

  setTimeout(() => {
    introScreen.remove();
  }, 400);

});

// =====================================
// SECRET FINAL ACCESS PORTAL
// =====================================

const finalPortal = document.createElement("button");

finalPortal.id = "final-access-portal";
finalPortal.type = "button";
finalPortal.textContent = "✦";
finalPortal.setAttribute(
  "aria-label",
  "Open Final Access"
);

finalPortal.hidden = true;

document.body.appendChild(finalPortal);

// =====================================
// FINAL PROCEED BUTTON
// =====================================

const proceedButton = document.createElement("button");

proceedButton.id = "proceed-to-christmas";
proceedButton.type = "button";
proceedButton.textContent = "✦ PROCEED ✦";

proceedButton.hidden = true;

document.body.appendChild(proceedButton);

 // =====================================
 // CHRISTMAS FINAL ANIMATION
 // =====================================

const christmasFinal = document.createElement("div");
christmasFinal.id = "christmas-final";

christmasFinal.innerHTML = `
  <div class="christmas-lights"></div>

  <div class="christmas-snow">
    ${Array.from({ length: 25 }, () => 
      '<span class="snowflake">✦</span>'
    ).join("")}
  </div>

  <div class="christmas-content">

    <div class="christmas-small-title">
      Dorang Little Universe
    </div>

    <div class="christmas-star">✧</div>

    <h1>MERRY CHRISTMAS, CHANNY!</h1>

    <p class="christmas-message">
      Among all the stars in this universe,
      this little world was made just for you.
    </p>

    <div class="christmas-divider">✦ ───────── ✦</div>

    <p class="christmas-closing">
      May this Christmas bring you countless
      reasons to smile, dream, and keep going.
    </p>

    <div class="christmas-signature">
      With warmth, from GWEN AKA Wenzy ✦
    </div>

  </div>
`;

document.body.appendChild(christmasFinal);

// Reveal the Christmas finale when PROCEED is clicked
proceedButton.addEventListener("click", () => {

  proceedButton.hidden = true;

  christmasFinal.classList.add("show");

});

// =====================================
// FINAL ACCESS SCREEN
// =====================================

const finalAccessScreen = document.createElement("div");
finalAccessScreen.id = "final-access-screen";

finalAccessScreen.innerHTML = `
  <div class="access-content">

    <div class="access-label">THE FINAL GATE</div>

    <h1>Final Access</h1>

    <p>
      Every journey leads to one last secret.
    </p>

    <div class="access-code-display">
      <span id="code-display">_ _ _ _</span>
    </div>

    <div class="access-keypad">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(number =>
        `<button class="key-button" data-number="${number}">${number}</button>`
      ).join("")}

      <button class="key-button clear-button" data-action="clear">C</button>
      <button class="key-button" data-number="0">0</button>
      <button class="key-button" data-action="delete">⌫</button>
    </div>

    
<p id="access-feedback"></p>

<div id="voice-message" hidden>

  <div class="access-label">A MESSAGE FOR YOU</div>

  <h2>A Little Something I Wanted You to Hear</h2>

  <p>
    Take your time. This message is meant for you.
  </p>

  <a
    id="voice-link"
    href="https://github.com/AdelineRelay19-dev/The-Unwritten-Universe/raw/04d94c1108298aa3fbf3d133bc7702a74cbd6855/audio/Voice%20001.m4a"
    target="_blank"
    rel="noopener noreferrer"
    class="voice-button"
  >
    ✦ Listen to the Voice Message
  </a>

  <p id="voice-status">
    Open your message whenever you're ready.
  </p>

  <button id="continue-to-finale">
  I've listened · Continue ✦
</button>

</div>

</div>
`;

document.body.appendChild(finalAccessScreen);

finalPortal.addEventListener("click", () => {
  finalPortal.hidden = true;
  finalAccessScreen.classList.add("visible");
});

// =====================================
// RETURN TO UNIVERSE AFTER VOICE MESSAGE
// =====================================

document.getElementById("continue-to-finale").addEventListener("click", () => {

  finalAccessScreen.classList.remove("visible");

  finalPortal.hidden = true;

  proceedButton.hidden = false;

});

// =====================================
// FINAL ACCESS CODE
// =====================================

let enteredCode = "";

const codeDisplay = document.getElementById("code-display");
const accessFeedback = document.getElementById("access-feedback");

function updateCodeDisplay() {
  codeDisplay.textContent =
    enteredCode.padEnd(4, "_").split("").join(" ");
}

document.querySelectorAll(".key-button").forEach(button => {
  button.addEventListener("click", () => {

    const number = button.dataset.number;
    const action = button.dataset.action;

    if (action === "clear") {
      enteredCode = "";
    } 
    else if (action === "delete") {
      enteredCode = enteredCode.slice(0, -1);
    } 
    else if (number !== undefined && enteredCode.length < 4) {
      enteredCode += number;
    }

    updateCodeDisplay();
    accessFeedback.textContent = "";

    if (enteredCode.length === 4) {

  if (enteredCode === "6037") {

    accessFeedback.textContent = "ACCESS GRANTED ✦";

    document.querySelector(".access-keypad").style.display = "none";
    document.querySelector(".access-code-display").style.display = "none";

    document.getElementById("voice-message").hidden = false;

  } else {

    accessFeedback.textContent = "INCORRECT CODE. TRY AGAIN.";

    enteredCode = "";
    updateCodeDisplay();

  }

    }
  });
});

// =====================================
// CREATE PERMANENT CHAPTER LIGHTS
// =====================================

const chapterStars = document.getElementById("chapter-stars");

const chapterStarColors = [
  "#ffffff",
  "#e7c9ff",
  "#ffb9e8",
  "#a8dcff",
  "#d6a6ff"
];

for (let i = 0; i < 65; i++) {
  const star = document.createElement("div");

  star.className = "chapter-star";

  star.style.setProperty("--star-x", `${Math.random() * 100}%`);
  star.style.setProperty("--star-y", `${Math.random() * 100}%`);

  star.style.setProperty(
    "--star-size",
    `${1.5 + Math.random() * 2.5}px`
  );

  star.style.setProperty(
    "--star-color",
    chapterStarColors[
      Math.floor(Math.random() * chapterStarColors.length)
    ]
  );

  star.style.setProperty(
    "--twinkle-speed",
    `${1.2 + Math.random() * 3}s`
  );

  star.style.setProperty(
    "--twinkle-delay",
    `${Math.random() * 3}s`
  );

  chapterStars.appendChild(star);
}

// Floating glow particles

for (let i = 0; i < 12; i++) {
  const glow = document.createElement("div");

  glow.className = "chapter-glow";

  glow.style.setProperty("--glow-x", `${Math.random() * 100}%`);
  glow.style.setProperty("--glow-y", `${Math.random() * 100}%`);

  glow.style.setProperty(
    "--glow-size",
    `${3 + Math.random() * 5}px`
  );

  glow.style.setProperty(
    "--glow-speed",
    `${2 + Math.random() * 4}s`
  );

  glow.style.setProperty(
    "--glow-color",
    chapterStarColors[
      Math.floor(Math.random() * chapterStarColors.length)
    ]
  );

  chapterStars.appendChild(glow);
}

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
  selectedChapter = chapter;

  document.getElementById("world-title").textContent =
    chapter.title;

  document.getElementById("world-description").textContent =
    chapter.description;

  document.getElementById("world-extra").style.display = "none";

  document.getElementById("world-number-value").textContent =
    chapter.secretNumber;

  chapterWorld.style.setProperty(
    "--chapter-color",
    chapter.color
  );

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

  const direction = camera.position
    .clone()
    .sub(planetPosition)
    .normalize();

  destinationPosition.copy(
    planetPosition.clone().add(
      direction.multiplyScalar(chapter.size * 2.8 + 1.5)
    )
  );

  destinationTarget.copy(planetPosition);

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

document.getElementById("return-universe").addEventListener(
  "click",
  returnToUniverse
);

// =====================================
// EXPLORE CHAPTER STORIES
// =====================================

const chapterStories = {

  "The Beginning": `
    <div class="chapter-story">

      <p class="story-opening">
        Before you, there was simply me.
      </p>

      <p>
        Just an ordinary girl, living her ordinary days,
        without knowing that someone unexpected would
        eventually become part of her story.
      </p>

      <p>
        I was quite naive back then. I didn't really
        understand why some people disliked me, and I
        often found myself overthinking things after
        school.
      </p>

      <p>
        My days were usually filled with responsibilities.
        Cleaning bedrooms, washing dishes, fixing the
        living room, folding clothes, and doing laundry.
        The usual routine.
      </p>

      <p>
        Sometimes, I would play sad music while doing
        all those things. Dramatic? Perhaps. But that
        was just how I was.
      </p>

      <div class="story-divider">✦ ✧ ✦</div>

      <h2>The Unexpected Idea</h2>

      <p>
        One day, while lying on my bed, I started
        wondering about something.
      </p>

      <p class="story-highlight">
        "What if something unexpected happens?"
      </p>

      <p>
        My phone was playing a song called "Enough."
        I was scrolling through TikTok when I came
        across a video about online friends.
      </p>

      <p>
        Somehow, that made me curious. I searched for
        Litmatch on the Play Store, but instead,
        I stumbled upon an application called Pop Up.
      </p>

      <p>
        Its appearance caught my attention. It looked
        cute, like me. So, I decided to download it.
      </p>

      <p>
        There was just one problem: my phone storage
        was almost full.
      </p>

      <p>
        The download percentage moved so slowly.
        Ten percent. Twelve percent. And then...
        nothing seemed to happen.
      </p>

      <p>
        I eventually fell asleep while waiting.
        The next morning, I remembered the application
        and finally opened it close to evening.
      </p>

      <div class="story-divider">✦ ✧ ✦</div>

      <h2>One Last Try</h2>

      <p>
        I signed in, chose my little avatar, and
        explored the available games.
      </p>

      <p>
        Then I noticed an option called
        <span class="story-highlight">"Find Your Match."</span>
      </p>

      <p>
        I tried it.
      </p>

      <p>
        The first few conversations were rather boring.
        Some were awkward, and some ended in silence.
        It felt like I was the only one trying to keep
        the conversation alive.
      </p>

      <p>
        I was almost ready to give up. Maybe this
        application wasn't for me after all.
      </p>

      <p>
        But I decided to give it one last try.
      </p>

      <p>
        And then, there was you, 86.
      </p>

      <div class="story-divider">✦ ✧ ✦</div>

      <h2>The First Encounter</h2>

      <p>
        What I remember most is that we both had
        those box-shaped avatars. No actual profile
        pictures, just our little characters.
      </p>

      <p>
        Somehow, our humor matched. The conversation
        kept moving from one topic to another.
        We laughed, shared random thoughts, and
        continued talking without noticing how much
        time had passed.
      </p>

      <p>
        There wasn't a moment when I had to force
        the conversation. It simply flowed.
      </p>

      <p>
        If I had to describe my first impression
        of you in just one word, it would be:
      </p>

      <h2 class="story-final-word">
        Ineffable.
      </h2>

      <p>
        Something that was difficult to explain
        or put into words.
      </p>

      <div class="story-divider">✦ ✧ ✦</div>

      <p class="story-ending">
        Funny how I almost gave up on the very thing
        that led me to you.
      </p>

      <p class="story-chapter-end">
        END OF CHAPTER 01
      </p>

    </div>
  `

};

chapterStories["Unforgettable Moments"] = `
  <div class="chapter-story">

    <p class="story-opening">
      Not every unexpected moment is magical.
      Some are confusing, embarrassing, or almost
      enough to make someone lose their mind.
    </p>

    <div class="story-divider">✦ ✦ ✦</div>

    <h2>01. The Day I Almost Cried 🙄</h2>

    <p>
      There was one time when Christian's older
      brother had his phone while Christian was
      doing the laundry. Apparently, his brother
      had asked him to do it, and Christian was
      simply minding his own business.
    </p>

    <p>
      Meanwhile, I was messaging Christian,
      completely unaware that someone else was
      using his phone.
    </p>

    <p>
      Then came a rather unexpected question:
      <span class="story-highlight">
        "Close ba kayo ni Christian?"
      </span>
    </p>

    <p>
      At first, I didn't think much of it.
      But the conversation slowly turned into
      something alarming. The person behind the
      phone started making it sound as though
      something terrible had happened to him.
    </p>

    <p>
      And I believed it.
    </p>

    <p>
      I was genuinely worried. I almost cried.
      It was strange because I usually tried
      to handle things on my own, but the thought
      that something might have happened to him
      caught me completely off guard.
    </p>

    <p>
      Meanwhile, the actual Christian?
      He was just doing laundry.
    </p>

    <p>
      Yes. Laundry.
      While I was practically experiencing
      an emotional emergency, he was probably
      dealing with clothes and detergent.
    </p>

    <p class="story-ending">
      I don't think I've ever been so relieved
      and so annoyed at the same time.
    </p>

    <div class="story-divider">✦ ✦ ✦</div>

    <h2>02. The Unfortunate Barney Recording</h2>

    <p>
      Then there was Jam, Christian's cousin.
      Somehow, the three of us ended up in a
      group chat where conversations could go
      from normal to ridiculous in seconds.
    </p>

    <p>
      One time, Jam teased Christian about not
      having a girlfriend. His response was
      something along the lines of:
      <span class="story-highlight">
        "What would I even do with a girl?"
      </span>
    </p>

    <p>
      Naturally, I always laughed.
    </p>

    <p>
      Then came the challenge. I sing the
      Barbey song, and somehow...felt kinda embarrassed.
    </p>

    <p>
      I recorded myself singing the Barney song
      with background music, almost like a
      little karaoke performance.
    </p>

    <p>
      There was just one problem.
      My voice wasn't exactly in its best condition.
      I had been shouting that time and had a cold,
      so my voice sounded rather hoarse.
    </p>

    <p>
      I didn't pay much attention to their
      reactions. I appreciated the compliments,
      but I thought that was the end of it.
    </p>

    <p>
      Until Christian decided to preserve
      my performance.
    </p>

    <p>
      He is thinking of recording my voice using 
      one of his little cassette recorder devices.
      An actual recording. Like I was some
      kind of official radio broadcast.
    </p>

    <p>
      I was embarrassed. Genuinely annoyed.
      I agreed to sing.
      I did NOT agree to become a permanent
      radio broadcast.
    </p>

    <p class="story-ending">
      And somehow, that recording still exists.
      Apparently, some things are harder to erase
      than expected. 
    </p>

    <div class="story-divider">✦ ✦ ✦</div>

    <h2>03. A Gift Made of Code</h2>

    <p>
      But not every unexpected moment came
      with a prank or an embarrassing recording.
      Some arrived as something genuinely
      thoughtful.
    </p>

    <p>
      For my sixteenth birthday, Christian
      made me something I never expected:
      a little digital archive.
    </p>

    <p>
      It wasn't just a random birthday greeting.
      He turned our friendship into a collection
      of details, inside jokes, ridiculous
      incidents, and memories.
    </p>

    <p>
      There were things about me, things about
      him, and all those little pieces of our
      conversations that somehow became part
      of the archive.
    </p>

    <p>
      The TikTok streak. The stairs.
      The missing cat named Blueny.
      The MLBB incidents. The Barney song.
      Even the questionable decisions.
    </p>

    <p>
      It was funny, personal, and surprisingly
      meaningful.
    </p>

    <p>
      What made it even more special was that
      he didn't have experience with coding,
      yet he still tried to make something
      of his own.
    </p>

    <p>
      I was genuinely surprised.
      And proud of him, too.
    </p>

    <p>
      I didn't expect a birthday gift to become
      something that would inspire me months later.
    </p>

    <p>
      Because now, here I am, creating my own
      little digital world for him.
    </p>

    <p>
      His gift was an archive.
      Mine became a universe.
    </p>

    <p class="story-highlight">
      He once turned our collection of memories
      into an archive. Now, I'm turning mine
      into a universe.
    </p>

    <div class="story-divider">✦ ✦ ✦</div>

    <p class="story-ending">
      Maybe that's what makes these moments
      unexpected.
      You never really know which ordinary
      conversation, silly prank, or little
      act of kindness will become something
      worth keeping.
    </p>

    <p class="story-final-word">
      Unexpected.
    </p>

    <p class="story-chapter-end">
      END OF MEMORY COLLECTION · 02
    </p>

  </div>
`;

chapterStories["The First Encounter 😈"] = `
  <div class="chapter-story">

    <p class="story-opening">
      Every person has something unexpected about them.
      And apparently, Christian came with several
      undisclosed features.
    </p>

    <div class="story-divider">✦ ✦ ✦</div>

    <h2>01. An Unexpected Character Feature</h2>

    <p>
      At first, I thought Christian was just
      a normal guy who happened to not have
      a girlfriend at that age.
    </p>

    <p>
      Nothing unusual about that.
      People have different priorities,
      different experiences, and different
      timelines. Nobody owes anyone a
      relationship just because the world
      seems obsessed with asking about one.
    </p>

    <p>
      But as time passed, I discovered something
      rather unexpected about him.
    </p>

    <p>
      Apparently, he had the ability to be gay.
    </p>

    <p class="story-highlight">
      Yes. That was one of the plot twists.
    </p>

    <p>
      I wasn't exactly expecting that feature
      to be included in the character package.
      Nobody sent me the updated specifications.
    </p>

    <p>
      But honestly, people are people.
      It's their life, their identity,
      and their own story to understand.
      I'm not here to decide that for anyone.
    </p>

    <p class="story-ending">
      Anyway, Christian's character development
      clearly came with downloadable surprises.
    </p>

    <div class="story-divider">✦ ✦ ✦</div>

    <h2>02. The Daily Crime of Missing a Streak</h2>

    <p>
      Now, one thing about us:
      we talked almost every day.
    </p>

    <p>
      Not necessarily because we had something
      important to discuss. Sometimes there
      was absolutely nothing going on.
      But the TikTok streak had to survive.
    </p>

    <p>
      Because apparently, letting that little
      flame disappear is a crime punishable
      by the internet itself.
    </p>

    <p>
      We were basically keeping a fire alive
      through daily messages.
      Not firefighters, just two people
      with questionable priorities.
    </p>

    <p>
      And somewhere between the random topics,
      endless conversations, and daily streak
      maintenance, I started noticing more
      things about him.
    </p>

    <div class="story-divider">✦ ✦ ✦</div>

    <h2>03. The Boy Who Doesn't Judge</h2>

    <p>
      One thing I genuinely didn't expect
      was how little Christian seemed to judge.
    </p>

    <p>
      You could tell him something, share
      a thought, or bring up something
      completely random, and he wouldn't
      immediately make you feel like you
      had to defend yourself.
    </p>

    <p>
      He had this attitude that made everything
      feel less complicated.
      Almost like, whatever happens, happens.
      We'll deal with it when we get there.
    </p>

    <p>
      Sometimes, he seemed so unbothered
      that I wondered if he had ever received
      the instruction manual for worrying.
    </p>

    <p>
      He was the kind of person who could
      make you think:
      <span class="story-highlight">
        "Does this guy even care?"
      </span>
    </p>

    <p>
      But I know better than to assume
      that he doesn't care about anything.
      Maybe there's more going on beneath
      that carefree attitude.
      Maybe he simply doesn't show it
      or isn't used to admitting it.
    </p>

    <p>
      And that's something I learned
      to appreciate about him.
    </p>

    <p class="story-ending">
      He didn't make every little thing
      feel like a problem.
      Sometimes, that was enough.
    </p>

    <div class="story-divider">✦ ✦ ✦</div>

    <h2>04. A Rather Lucky Discovery</h2>

    <p>
      Looking back, I didn't exactly know
      what kind of person I was going to meet
      when I first opened that app.
    </p>

    <p>
      I certainly didn't expect someone
      with that much chaos, that many
      unexpected character features,
      and such an impressive ability
      to act unbothered.
    </p>

    <p>
      But somewhere along the way,
      I found someone I could talk to,
      laugh with, and be completely ridiculous
      around without having to pretend
      to be someone else.
    </p>

    <p>
      And if there's one conclusion
      I can make from all this...
    </p>

    <p class="story-final-word">
      I'm a lucky bastard.
    </p>

    <p class="story-ending">
      Don't let that get to your head, though.
      This investigation is not an official
      certificate of superiority.
    </p>

    <p class="story-chapter-end">
      CASE FILE CLOSED · 03
    </p>

  </div>
`;

chapterStories["Little Memories"] = `
  <div class="chapter-story">

    <p class="story-opening">
      A little archive of facts, habits,
      questionable decisions, and details
      that someone should probably remember.
    </p>

    <div class="story-divider">✦ ✦ ✦</div>

    <h2>01. The Subject: WENZY</h2>

    <p>
      Before we proceed, let's establish
      some important information about
      the person behind this entire archive.
    </p>

    <p>
      <span class="story-highlight">Name:</span> Wenzy
      <br>
      <span class="story-highlight">Origin:</span> Pop Up
      <br>
      <span class="story-highlight">Birthday:</span> September 16
      <br>
      <span class="story-highlight">Zodiac:</span> Virgo
      <br>
      <span class="story-highlight">Status:</span> Online... mostly
    </p>

    <p>
      A relatively ordinary person, except
      for the unreasonable amount of nonsense
      stored in one very questionable brain.
    </p>

    <div class="story-divider">✦ ✦ ✦</div>

    <h2>02. A Few Important Preferences</h2>

    <p>
      Now, these are the little details
      that may seem unimportant until
      someone suddenly asks about them.
    </p>

    <p>
      Favorite drink? Milk.
      Apparently, it was supposed to make
      everything better. Whether it still
      works is another investigation.
    </p>

    <p>
      Favorite colors? Pink and Red.
      Because choosing just one would
      apparently be too easy.
    </p>

    <p>
      Favorite artist? Taylor Swift.
      And the song that deserves its own
      little corner in this archive?
      <span class="story-highlight">
        You Belong With Me.
      </span>
    </p>

    <p>
      Also, never underestimate the importance
      of food. It is a rather serious subject
      in this household.
    </p>

    <div class="story-divider">✦ ✦ ✦</div>

    <h2>03. Known Enemies and Other Threats</h2>

    <p>
      Every person has their struggles.
      Some fight difficult situations.
      Others fight their own responsibilities.
    </p>

    <p>
      Wenzy, however, has a very specific
      list of enemies.
    </p>

    <p>
      <span class="story-highlight">
        PRIMARY ENEMY: STAIRS
      </span>
      <br>
      <span class="story-highlight">
        SECONDARY ENEMY: YOU, APPARENTLY
      </span>
      <br>
      <span class="story-highlight">
        THREAT LEVEL: CRAZY
      </span>
    </p>

    <p>
      There is also a missing cat named
      BLUENNY, an unreasonable amount of
      TikTok activity, and a memory system
      that occasionally behaves like a goldfish.
    </p>

    <p>
      Speaking of TikTok, the streak once
      reached 140 days.
      One hundred and forty days.
      Now almost 240.
      That's not just consistency anymore.
      That's a contractual obligation.
    </p>

    <div class="story-divider">✦ ✦ ✦</div>

    <h2>04. Things Worth Keeping</h2>

    <p>
      But jokes aside, there's something
      about collecting little details
      that makes an ordinary friendship
      feel a little more special.
    </p>

    <p>
      It's remembering the random things
      someone likes, the stories they repeat,
      the songs they mention, and the jokes
      that would make absolutely no sense
      to anyone else.
    </p>

    <p>
      It's knowing that a simple message
      can turn into a long conversation,
      that a random video can become
      an inside joke, and that even the
      most ridiculous moments can become
      memories worth keeping.
    </p>

    <p>
      I don't expect anyone to remember
      every single detail. Human memory
      is already unreliable enough.
      Mine included.
    </p>

    <p>
      But I think it's nice when someone
      remembers the little things.
      Not because they're required to,
      but because they actually paid attention.
    </p>

    <p class="story-ending">
      And if you've made it this far,
      congratulations. You've survived
      four planets, several questionable
      stories, and an unreasonable amount
      of Wenzy-related information.
    </p>

    <div class="story-divider">✦ ✦ ✦</div>

    <h2>05. One Last Thing...</h2>

    <p>
      This little universe was made from
      memories, random conversations,
      unexpected moments, and details
      I didn't want to leave behind.
    </p>

    <p>
      Some are funny. Some are embarrassing.
      Some are surprisingly meaningful.
      But all of them found their way here
      for a reason.
    </p>

    <p>
      So before you leave this final planet,
      I have one last thing to find out.
    </p>

    <p class="story-highlight">
      Have you actually been paying attention
      to the little things?
    </p>

    <p class="story-final-word">
      Remember?
    </p>

    <p class="story-ending">
      Your journey isn't quite over yet.
    </p>

    <p class="story-chapter-end">
      END OF THE FOURTH PLANET · 04
    </p>

  </div>
`;

document.getElementById("world-explore").addEventListener("click", () => {

  if (!selectedChapter) return;

  const extra = document.getElementById("world-extra");
  const scrollArea = document.getElementById("story-scroll-area");
  const storyContent = document.getElementById("story-scroll-content");

  const story = chapterStories[selectedChapter.title];

  if (!story) {
    storyContent.innerHTML = `
      <p>This chapter is still being written...</p>
    `;
  } else {
    storyContent.innerHTML = story;
  }

  extra.style.display = "block";

  // Always begin reading from the top
  scrollArea.scrollTop = 0;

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

  const rect = renderer.domElement.getBoundingClientRect();

  if (!rect.width || !rect.height) return;

  pointer.x =
    ((event.clientX - rect.left) / rect.width) * 2 - 1;

  pointer.y =
    -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const objects = planets.map(item => item.planet);
  const intersections = raycaster.intersectObjects(objects, true);

  if (intersections.length > 0) {
    let selectedObject = intersections[0].object;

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
});

// =====================================
// 10. ANIMATION
// =====================================

const clock = new THREE.Clock();

function updateTransition(delta) {
  if (transitionState === "idle") return;

  transitionTime += delta;

  // APPROACHING THE PLANET

  if (transitionState === "approach") {
    setHyperspaceSpeed(2.5);

    const duration = 1.8;

    const progress = Math.min(
      transitionTime / duration,
      1
    );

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

  // WORMHOLE JOURNEY

  else if (transitionState === "wormhole") {
    setHyperspaceSpeed(3.5);

    if (transitionTime >= 2.5) {
      wormhole.classList.remove("active");

      setHyperspaceSpeed(1);

      showChapterWorld(selectedChapter);

      transitionState = "chapter";
      transitionTime = 0;
    }
  }

  // RETURN JOURNEY
  
  else if (transitionState === "returning") {
    setHyperspaceSpeed(2.5);

    const duration = 1.8;

    const progress = Math.min(
      transitionTime / duration,
      1
    );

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

      setHyperspaceSpeed(1);

      chapterWorld.classList.remove("visible");

      // Reveal Final Access after the last planet
if (selectedChapter && selectedChapter.title === "Little Memories") {
  finalPortal.hidden = false;
}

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

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
  );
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

    setTimeout(() => {
      loadingScreen.remove();
    }, 850);
  }, 700);
});

/* =========================================
   13. THE CONSTELLATION QUIZ
========================================= */

const quizQuestions = [
  {
    title: "What's my favorite drink?",
    clue: "Something simple that I enjoy drinking.",
    answers: ["milk"]
  },
  {
    title: "What do I like the most?",
    clue: "Four letters. I can't concentrate without it.",
    answers: ["food"]
  },
  {
    title: "What did I burn when I was a kid?",
    clue: "A little kitchen incident I almost got kicked out for.",
    answers: ["cookie", "cookies"]
  },
  {
    title: "What's my favorite color?",
    clue: "One of two colors I love.",
    answers: ["pink", "red"]
  },
  {
    title: "Who's my favorite artist or singer?",
    clue: "A singer known for telling stories through songs.",
    answers: ["taylor swift"]
  },
  {
    title: "Which song do I like most?",
    clue: "A song about someone hoping to be noticed.",
    answers: ["you belong with me"]
  }
];

let activeQuestion = null;
const completedQuestions = new Set();

const journeyScreen = document.getElementById("journey-screen");
const questionPanel = document.getElementById("question-panel");
const questionNumber = document.getElementById("question-number");
const questionTitle = document.getElementById("question-title");
const questionClue = document.getElementById("question-clue");
const answerInput = document.getElementById("answer-input");
const answerFeedback = document.getElementById("answer-feedback");
const submitAnswer = document.getElementById("submit-answer");
const closeQuestion = document.getElementById("close-question");
const starProgress = document.getElementById("star-progress");
const cosmicKey = document.getElementById("cosmic-key");
const keyStatus = document.getElementById("key-status");
const unlockMessage = document.getElementById("unlock-message");
const enterUniverse = document.getElementById("enter-universe");

// OPEN QUESTION
document.querySelectorAll(".question-star").forEach(star => {
  star.addEventListener("click", () => {
    const questionIndex = Number(star.dataset.star) - 1;

    if (completedQuestions.has(questionIndex)) return;

    activeQuestion = questionIndex;

    questionNumber.textContent =
      `STAR ${questionIndex + 1} OF 6`;

    questionTitle.textContent =
      quizQuestions[questionIndex].title;

    questionClue.textContent =
      quizQuestions[questionIndex].clue;

    answerInput.value = "";
    answerFeedback.textContent = "";

    questionPanel.hidden = false;
    answerInput.focus();
  });
});

// CLOSE QUESTION
closeQuestion.addEventListener("click", () => {
  questionPanel.hidden = true;
  activeQuestion = null;
});

// CHECK ANSWER
function checkQuizAnswer() {
  if (activeQuestion === null) return;

  const userAnswer = answerInput.value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

  if (!userAnswer) {
    answerFeedback.textContent = "Your answer is still missing.";
    return;
  }

  const correctAnswers =
    quizQuestions[activeQuestion].answers;

  if (correctAnswers.includes(userAnswer)) {
    completedQuestions.add(activeQuestion);

    const currentStar = document.querySelector(
      `.question-star[data-star="${activeQuestion + 1}"]`
    );

    currentStar.classList.add("completed");

    answerFeedback.textContent = "A star has awakened! ✨";

    updateConstellation();

    setTimeout(() => {
      questionPanel.hidden = true;
      activeQuestion = null;
    }, 900);

  } else {
    answerFeedback.textContent =
      "Not quite. Think about it again. ✨";
  }
}

submitAnswer.addEventListener("click", checkQuizAnswer);

answerInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    checkQuizAnswer();
  }
});

// UPDATE CONSTELLATION
function updateConstellation() {
  const total = completedQuestions.size;

  starProgress.textContent =
    `${total} / 6 STARS AWAKENED`;

  const paths = document.querySelectorAll(
    "#constellation-lines path"
  );

  const connections = [
    [0, 2],
    [1, 2],
    [2, 3],
    [2, 4],
    [3, 5],
    [4, 5]
  ];

  paths.forEach((path, index) => {
    const [first, second] = connections[index];

    if (
      completedQuestions.has(first) &&
      completedQuestions.has(second)
    ) {
      path.classList.add("connected");
    }
  });

  if (total === 6) {
    unlockCosmicKey();
  }
}

// UNLOCK COSMIC KEY
function unlockCosmicKey() {
  cosmicKey.disabled = false;
  cosmicKey.classList.add("unlocked");

  keyStatus.textContent =
    "THE COSMIC KEY HAS AWAKENED";

  cosmicKey.setAttribute(
    "aria-label",
    "Unlock the universe"
  );
}

// COSMIC KEY CLICK
cosmicKey.addEventListener("click", () => {
  if (completedQuestions.size !== 6) {
    return;
  }

  unlockMessage.hidden = false;
});

// ENTER THE UNIVERSE
enterUniverse.addEventListener("click", () => {
  unlockMessage.hidden = true;
  journeyScreen.hidden = true;

  const universeContainer = document.getElementById(
    "universe-container"
  );

  universeContainer.style.display = "block";
});


/* =========================================
   15. CHRISTMAS MYSTERY LOADING
========================================= */

const mysteryScreen = document.getElementById(
  "christmas-loading-screen"
);

const mysteryButton = document.getElementById(
  "start-christmas-loading"
);

const mysteryProgress = document.getElementById(
  "christmas-progress"
);

const mysteryFill = document.getElementById(
  "christmas-progress-fill"
);

const mysteryStatus = document.getElementById(
  "christmas-loading-status"
);

const mysteryJourney = document.getElementById(
  "journey-screen"
);

const mysteryMessages = [
  { progress: 1, message: "Hey, you!" },
  { progress: 10, message: "Finally it's done" },
  { progress: 19, message: "Did you know how many nights I've been up for this" },
  { progress: 28, message: "My back hurts 🙄" },
  { progress: 37, message: "But, I did it because you've been a...." },
  { progress: 46, message: "Good boy" },
  { progress: 55, message: "Just..wait." },
  { progress: 64, message: "Almost done.." },
  { progress: 73, message: "I'm sure my gift is much better!" },
  { progress: 82, message: "I hope you like it." },
  { progress: 91, message: "You have to be smart this time." },
  { progress: 100, message: "Good luck, Channy!" }
];

let mysteryStarted = false;

function runChristmasMystery() {

  if (mysteryStarted) return;

  if (
    !mysteryScreen ||
    !mysteryProgress ||
    !mysteryFill ||
    !mysteryStatus ||
    !mysteryJourney
  ) {
    console.error("Christmas loading elements are missing.");
    return;
  }

  mysteryStarted = true;

  mysteryScreen.classList.add("loading-started");

  mysteryButton.disabled = true;

  const duration = 36000;
  let startTime = null;

  function animate(timestamp) {

    if (startTime === null) {
      startTime = timestamp;
    }

    const elapsed = timestamp - startTime;

    const percentage = Math.min(
      100,
      Math.floor((elapsed / duration) * 100) + 1
    );

    mysteryProgress.textContent = percentage;

    mysteryFill.style.width = percentage + "%";

    let currentMessage = mysteryMessages[0].message;

    for (const item of mysteryMessages) {
      if (percentage >= item.progress) {
        currentMessage = item.message;
      }
    }

    mysteryStatus.textContent = currentMessage;

    if (percentage < 100) {

      requestAnimationFrame(animate);

    } else {

      setTimeout(() => {

        mysteryScreen.classList.add(
          "christmas-loading-exit"
        );

        setTimeout(() => {

          mysteryScreen.hidden = true;

          mysteryJourney.hidden = false;

          mysteryJourney.classList.add("journey-enter");

        }, 900);

      }, 1800);

    }
  }

  requestAnimationFrame(animate);
}

if (mysteryButton) {

  mysteryButton.addEventListener(
    "click",
    runChristmasMystery
  );

} else {

  console.error("Christmas start button not found.");

}

