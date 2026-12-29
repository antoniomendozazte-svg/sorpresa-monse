import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const sceneContainer = document.querySelector("#scene");
const entry = document.querySelector("#entry");
const openButton = document.querySelector("#openGift");
const audio = document.querySelector("#backgroundMusic");
const audioToggle = document.querySelector("#audioToggle");
const card = document.querySelector("#messageCard");
const closeCard = document.querySelector("#closeCard");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050006);
scene.fog = new THREE.FogExp2(0x050006, 0.022);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
sceneContainer.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.045;
controls.enablePan = false;
controls.minDistance = 8;
controls.maxDistance = 28;
controls.target.set(0, 0.6, 0);

function setCameraDistance() {
  camera.position.set(0, innerWidth < innerHeight ? 5.6 : 3.8, innerWidth < innerHeight ? 20 : 15);
  controls.update();
}

setCameraDistance();

const ambient = new THREE.AmbientLight(0xffffff, 0.16);
scene.add(ambient);

const pinkLight = new THREE.PointLight(0xff3c9d, 35, 18, 2);
pinkLight.position.set(3, 2, 3);
scene.add(pinkLight);

const magentaLight = new THREE.PointLight(0xb200ff, 30, 18, 2);
magentaLight.position.set(-3, -2, 2);
scene.add(magentaLight);

const coreSphere = new THREE.Mesh(
  new THREE.SphereGeometry(1.08, 48, 48),
  new THREE.MeshStandardMaterial({
    color: 0x090008,
    emissive: 0x180011,
    emissiveIntensity: 0.7,
    roughness: 0.72,
    metalness: 0.18
  })
);
coreSphere.position.z = -0.08;
scene.add(coreSphere);

function makeCanvasTexture(text, options = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = options.width || 1280;
  canvas.height = options.height || 320;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `800 ${options.fontSize || 150}px Arial, sans-serif`;
  context.shadowColor = options.glow || "#ff3c9d";
  context.shadowBlur = options.shadowBlur || 42;
  context.fillStyle = options.color || "#ffffff";
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  return texture;
}

function makeSprite(text, options = {}) {
  const material = new THREE.SpriteMaterial({
    map: makeCanvasTexture(text, options),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(options.scaleX || 7, options.scaleY || 1.75, 1);
  return sprite;
}

const monseSprite = makeSprite("MONSE", {
  width: 1280,
  height: 320,
  fontSize: 180,
  scaleX: 7.2,
  scaleY: 1.8,
  glow: "#ff57bd",
  shadowBlur: 48
});
monseSprite.position.set(0, -1.35, 0);
scene.add(monseSprite);

const coreGeometry = new THREE.BufferGeometry();
const coreCount = 520;
const corePositions = new Float32Array(coreCount * 3);
const coreColors = new Float32Array(coreCount * 3);
for (let i = 0; i < coreCount; i++) {
  const radius = Math.pow(Math.random(), 0.45) * 1.15;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  corePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
  corePositions[i * 3 + 1] = radius * Math.cos(phi);
  corePositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  const color = new THREE.Color().setHSL(0.88 + Math.random() * 0.08, 0.9, 0.16 + Math.random() * 0.25);
  coreColors.set(color.toArray(), i * 3);
}
coreGeometry.setAttribute("position", new THREE.BufferAttribute(corePositions, 3));
coreGeometry.setAttribute("color", new THREE.BufferAttribute(coreColors, 3));
const core = new THREE.Points(coreGeometry, new THREE.PointsMaterial({
  size: 0.06,
  vertexColors: true,
  transparent: true,
  opacity: 0.95,
  blending: THREE.AdditiveBlending,
  depthWrite: false
}));
scene.add(core);

const galaxyGeometry = new THREE.BufferGeometry();
const galaxyCount = 7600;
const galaxyPositions = new Float32Array(galaxyCount * 3);
const galaxyColors = new Float32Array(galaxyCount * 3);
const galaxyArmCount = 4;
const galaxyColor = new THREE.Color();

for (let i = 0; i < galaxyCount; i++) {
  const arm = i % galaxyArmCount;
  const armAngle = (arm / galaxyArmCount) * Math.PI * 2;
  const radius = Math.pow(Math.random(), 0.72) * 5.4;
  const spread = (Math.random() - 0.5) * (0.28 + radius * 0.12);
  const angle = armAngle + radius * 1.55 + spread;
  const x = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.18;
  const z = Math.sin(angle) * radius + (Math.random() - 0.5) * 0.18;
  const y = (Math.random() - 0.5) * (0.12 + radius * 0.025);

  galaxyPositions.set([x, y - 0.28, z], i * 3);

  const mix = Math.min(1, radius / 5.4);
  galaxyColor.setRGB(
    1 - mix * 0.12,
    0.45 + mix * 0.35,
    1 - mix * 0.08
  );
  if (i % 4 === 0) galaxyColor.set(0xd000ff);
  else if (i % 3 === 0) galaxyColor.set(0xff3c9d);
  galaxyColors.set(galaxyColor.toArray(), i * 3);
}

galaxyGeometry.setAttribute("position", new THREE.BufferAttribute(galaxyPositions, 3));
galaxyGeometry.setAttribute("color", new THREE.BufferAttribute(galaxyColors, 3));
const galaxy = new THREE.Points(galaxyGeometry, new THREE.PointsMaterial({
  size: 0.046,
  vertexColors: true,
  transparent: true,
  opacity: 0.88,
  blending: THREE.AdditiveBlending,
  depthWrite: false
}));
scene.add(galaxy);

function heartPoint(t) {
  return new THREE.Vector3(
    16 * Math.pow(Math.sin(t), 3),
    13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t),
    (Math.random() - 0.5) * 0.7
  ).multiplyScalar(0.055);
}

const heartGeometry = new THREE.BufferGeometry();
const heartCount = 1800;
const heartPositions = new Float32Array(heartCount * 3);
const heartColors = new Float32Array(heartCount * 3);
for (let i = 0; i < heartCount; i++) {
  const point = heartPoint(Math.random() * Math.PI * 2);
  const spread = 0.2 + Math.random() * 0.55;
  point.x *= spread;
  point.y *= spread;
  heartPositions.set(point.toArray(), i * 3);
  const color = new THREE.Color(i % 3 === 0 ? 0xfff0f8 : i % 2 === 0 ? 0xff3c9d : 0xc900ff);
  heartColors.set(color.toArray(), i * 3);
}
heartGeometry.setAttribute("position", new THREE.BufferAttribute(heartPositions, 3));
heartGeometry.setAttribute("color", new THREE.BufferAttribute(heartColors, 3));
const heart = new THREE.Points(heartGeometry, new THREE.PointsMaterial({
  size: 0.095,
  vertexColors: true,
  transparent: true,
  opacity: 1,
  blending: THREE.AdditiveBlending,
  depthWrite: false
}));
heart.scale.setScalar(1.45);
heart.position.set(0, 3.35, 0);
scene.add(heart);

const orbitGroup = new THREE.Group();
scene.add(orbitGroup);

const orbitTexts = [
  "La niña más hermosa",
  "La que siempre me regaña"
];

orbitTexts.forEach((text, index) => {
  const sprite = makeSprite(text, {
    width: 1280,
    height: 320,
    fontSize: 82,
    scaleX: index === 1 ? 6.5 : 5.4,
    scaleY: index === 1 ? 1.62 : 1.35,
    glow: index === 1 ? "#ff3c9d" : "#f4a5ff",
    shadowBlur: 28
  });
  const angle = (Math.PI * 2 * index) / orbitTexts.length + 0.35;
  sprite.position.set(Math.cos(angle) * 4.1, 0.4 + Math.sin(angle * 2) * 0.7, Math.sin(angle) * 4.1);
  sprite.userData.baseAngle = angle;
  sprite.userData.speed = 0.12 + index * 0.018;
  sprite.userData.distance = 4.1;
  orbitGroup.add(sprite);
});

const raycaster = new THREE.Raycaster();
raycaster.params.Points.threshold = 0.42;
const pointer = new THREE.Vector2();
let pointerDown = null;

function showCard() {
  document.querySelector("#messageText").textContent = romanticPhrases[Math.floor(Math.random() * romanticPhrases.length)];
  card.hidden = false;
}

function hideCard() {
  card.hidden = true;
}

closeCard.addEventListener("click", hideCard);

renderer.domElement.addEventListener("pointerdown", (event) => {
  pointerDown = { x: event.clientX, y: event.clientY };
});

renderer.domElement.addEventListener("pointerup", (event) => {
  if (!pointerDown) return;
  const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
  pointerDown = null;
  if (moved > 8) return;

  const bounds = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
  pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  if (raycaster.intersectObjects([heart, core, coreSphere]).length) showCard();
});

openButton.addEventListener("click", () => {
  entry.classList.add("opening");
  setTimeout(() => entry.remove(), 700);
  audioToggle.hidden = false;
  audio.play().then(() => {
    audioToggle.classList.remove("muted");
    audioToggle.setAttribute("aria-label", "Silenciar música");
  }).catch(() => {
    audioToggle.classList.add("muted");
    audioToggle.setAttribute("aria-label", "Activar música");
  });
});

audioToggle.addEventListener("click", () => {
  if (audio.paused) {
    audio.play().then(() => {
      audioToggle.classList.remove("muted");
      audioToggle.setAttribute("aria-label", "Silenciar música");
    }).catch(() => {});
  } else {
    audio.pause();
    audioToggle.classList.add("muted");
    audioToggle.setAttribute("aria-label", "Activar música");
  }
});

window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  setCameraDistance();
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  controls.update();

  galaxy.rotation.y = elapsed * 0.022;
  core.rotation.y = -elapsed * 0.04;
  heart.position.y = 3.35 + Math.sin(elapsed * 1.7) * 0.11;
  heart.rotation.z = Math.sin(elapsed * 0.55) * 0.08;
  heart.scale.setScalar(1.45 + Math.sin(elapsed * 2.1) * 0.045);
  monseSprite.material.opacity = 0.88 + Math.sin(elapsed * 1.4) * 0.12;

  orbitGroup.children.forEach((sprite) => {
    const angle = sprite.userData.baseAngle + elapsed * sprite.userData.speed;
    sprite.position.set(
      Math.cos(angle) * sprite.userData.distance,
      0.45 + Math.sin(angle * 2.2) * 0.65,
      Math.sin(angle) * sprite.userData.distance
    );
  });

  renderer.render(scene, camera);
}

animate();
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const sceneContainer = document.querySelector("#scene");
const entry = document.querySelector("#entry");
const openButton = document.querySelector("#openGift");
const audio = document.querySelector("#backgroundMusic");
const audioToggle = document.querySelector("#audioToggle");
const card = document.querySelector("#messageCard");
const closeCard = document.querySelector("#closeCard");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050006);
scene.fog = new THREE.FogExp2(0x050006, 0.022);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
sceneContainer.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.045;
controls.enablePan = false;
controls.minDistance = 8;
controls.maxDistance = 28;
controls.target.set(0, 0.6, 0);

function setCameraDistance() {
  camera.position.set(0, innerWidth < innerHeight ? 5.6 : 3.8, innerWidth < innerHeight ? 20 : 15);
  controls.update();
}

setCameraDistance();

const ambient = new THREE.AmbientLight(0xffffff, 0.16);
scene.add(ambient);

const pinkLight = new THREE.PointLight(0xff3c9d, 35, 18, 2);
pinkLight.position.set(3, 2, 3);
scene.add(pinkLight);

const magentaLight = new THREE.PointLight(0xb200ff, 30, 18, 2);
magentaLight.position.set(-3, -2, 2);
scene.add(magentaLight);

const coreSphere = new THREE.Mesh(
  new THREE.SphereGeometry(1.08, 48, 48),
  new THREE.MeshStandardMaterial({
    color: 0x090008,
    emissive: 0x180011,
    emissiveIntensity: 0.7,
    roughness: 0.72,
    metalness: 0.18
  })
);
coreSphere.position.z = -0.08;
scene.add(coreSphere);

function makeCanvasTexture(text, options = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = options.width || 1280;
  canvas.height = options.height || 320;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `800 ${options.fontSize || 150}px Arial, sans-serif`;
  context.shadowColor = options.glow || "#ff3c9d";
  context.shadowBlur = options.shadowBlur || 42;
  context.fillStyle = options.color || "#ffffff";
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  return texture;
}

function makeSprite(text, options = {}) {
  const material = new THREE.SpriteMaterial({
    map: makeCanvasTexture(text, options),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(options.scaleX || 7, options.scaleY || 1.75, 1);
  return sprite;
}

const monseSprite = makeSprite("MONSE", {
  width: 1280,
  height: 320,
  fontSize: 180,
  scaleX: 7.2,
  scaleY: 1.8,
  glow: "#ff57bd",
  shadowBlur: 48
});
monseSprite.position.set(0, -1.35, 0);
scene.add(monseSprite);

const coreGeometry = new THREE.BufferGeometry();
const coreCount = 520;
const corePositions = new Float32Array(coreCount * 3);
const coreColors = new Float32Array(coreCount * 3);
for (let i = 0; i < coreCount; i++) {
  const radius = Math.pow(Math.random(), 0.45) * 1.15;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  corePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
  corePositions[i * 3 + 1] = radius * Math.cos(phi);
  corePositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  const color = new THREE.Color().setHSL(0.88 + Math.random() * 0.08, 0.9, 0.16 + Math.random() * 0.25);
  coreColors.set(color.toArray(), i * 3);
}
coreGeometry.setAttribute("position", new THREE.BufferAttribute(corePositions, 3));
coreGeometry.setAttribute("color", new THREE.BufferAttribute(coreColors, 3));
const core = new THREE.Points(coreGeometry, new THREE.PointsMaterial({
  size: 0.06,
  vertexColors: true,
  transparent: true,
  opacity: 0.95,
  blending: THREE.AdditiveBlending,
  depthWrite: false
}));
scene.add(core);

const galaxyGeometry = new THREE.BufferGeometry();
const galaxyCount = 7600;
const galaxyPositions = new Float32Array(galaxyCount * 3);
const galaxyColors = new Float32Array(galaxyCount * 3);
const galaxyArmCount = 4;
const galaxyColor = new THREE.Color();

for (let i = 0; i < galaxyCount; i++) {
  const arm = i % galaxyArmCount;
  const armAngle = (arm / galaxyArmCount) * Math.PI * 2;
  const radius = Math.pow(Math.random(), 0.72) * 5.4;
  const spread = (Math.random() - 0.5) * (0.28 + radius * 0.12);
  const angle = armAngle + radius * 1.55 + spread;
  const x = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.18;
  const z = Math.sin(angle) * radius + (Math.random() - 0.5) * 0.18;
  const y = (Math.random() - 0.5) * (0.12 + radius * 0.025);

  galaxyPositions.set([x, y - 0.28, z], i * 3);

  const mix = Math.min(1, radius / 5.4);
  galaxyColor.setRGB(
    1 - mix * 0.12,
    0.45 + mix * 0.35,
    1 - mix * 0.08
  );
  if (i % 4 === 0) galaxyColor.set(0xd000ff);
  else if (i % 3 === 0) galaxyColor.set(0xff3c9d);
  galaxyColors.set(galaxyColor.toArray(), i * 3);
}

galaxyGeometry.setAttribute("position", new THREE.BufferAttribute(galaxyPositions, 3));
galaxyGeometry.setAttribute("color", new THREE.BufferAttribute(galaxyColors, 3));
const galaxy = new THREE.Points(galaxyGeometry, new THREE.PointsMaterial({
  size: 0.046,
  vertexColors: true,
  transparent: true,
  opacity: 0.88,
  blending: THREE.AdditiveBlending,
  depthWrite: false
}));
scene.add(galaxy);

function heartPoint(t) {
  return new THREE.Vector3(
    16 * Math.pow(Math.sin(t), 3),
    13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t),
    (Math.random() - 0.5) * 0.7
  ).multiplyScalar(0.055);
}

const heartGeometry = new THREE.BufferGeometry();
const heartCount = 1800;
const heartPositions = new Float32Array(heartCount * 3);
const heartColors = new Float32Array(heartCount * 3);
for (let i = 0; i < heartCount; i++) {
  const point = heartPoint(Math.random() * Math.PI * 2);
  const spread = 0.2 + Math.random() * 0.55;
  point.x *= spread;
  point.y *= spread;
  heartPositions.set(point.toArray(), i * 3);
  const color = new THREE.Color(i % 3 === 0 ? 0xfff0f8 : i % 2 === 0 ? 0xff3c9d : 0xc900ff);
  heartColors.set(color.toArray(), i * 3);
}
heartGeometry.setAttribute("position", new THREE.BufferAttribute(heartPositions, 3));
heartGeometry.setAttribute("color", new THREE.BufferAttribute(heartColors, 3));
const heart = new THREE.Points(heartGeometry, new THREE.PointsMaterial({
  size: 0.095,
  vertexColors: true,
  transparent: true,
  opacity: 1,
  blending: THREE.AdditiveBlending,
  depthWrite: false
}));
heart.scale.setScalar(1.45);
heart.position.set(0, 3.35, 0);
scene.add(heart);

const orbitGroup = new THREE.Group();
scene.add(orbitGroup);

const orbitTexts = [
  "La niña más hermosa",
  "La que siempre me regaña"
];

orbitTexts.forEach((text, index) => {
  const sprite = makeSprite(text, {
    width: 1280,
    height: 320,
    fontSize: 82,
    scaleX: index === 1 ? 6.5 : 5.4,
    scaleY: index === 1 ? 1.62 : 1.35,
    glow: index === 1 ? "#ff3c9d" : "#f4a5ff",
    shadowBlur: 28
  });
  const angle = (Math.PI * 2 * index) / orbitTexts.length + 0.35;
  sprite.position.set(Math.cos(angle) * 4.1, 0.4 + Math.sin(angle * 2) * 0.7, Math.sin(angle) * 4.1);
  sprite.userData.baseAngle = angle;
  sprite.userData.speed = 0.12 + index * 0.018;
  sprite.userData.distance = 4.1;
  orbitGroup.add(sprite);
});


const romanticPhrases = [
  "Mi mundo es más bonito contigo.",
  "Contigo, cada instante se vuelve especial.",
  "Eres mi pensamiento favorito.",
  "A tu lado, todo tiene sentido.",
  "Me haces feliz simplemente siendo tú.",
  "Eres la luz más hermosa de mi vida.",
  "Mi corazón siempre busca el tuyo.",
  "Amarte es mi aventura favorita.",
  "Si miro las estrellas, pienso en ti.",
  "Contigo quiero vivir mil historias.",
  "Tu sonrisa ilumina mis días.",
  "Eres el sueño que quiero cuidar.",
  "Cada latido dice tu nombre.",
  "Quiero estar contigo en cada momento.",
  "Tu cariño hace mi vida mágica.",
  "Eres mi lugar favorito.",
  "Amarte es fácil y hermoso.",
  "Tú haces que todo sea mejor.",
  "Mi corazón encontró su hogar en ti.",
  "No hay cielo más bonito que tus ojos.",
  "Cada día quiero elegirte otra vez.",
  "Tú eres mi mejor casualidad.",
  "Me encanta tenerte en mi vida.",
  "Eres la razón de tantas sonrisas.",
  "Quiero abrazarte hasta que el mundo desaparezca.",
  "Tus besos son mi lugar seguro.",
  "Contigo quiero quedarme siempre.",
  "Eres más hermosa de lo que imaginas.",
  "A tu lado soy muy feliz.",
  "Mi amor por ti crece cada día.",
  "Eres la estrella que guía mi camino.",
  "Tu risa es mi canción favorita.",
  "Quiero recorrer el universo contigo.",
  "Me enamora tu forma de ser.",
  "Tú eres mi universo entero.",
  "Cada recuerdo contigo vale oro.",
  "La vida contigo es más bonita.",
  "Eres mi milagro cotidiano.",
  "Mi corazón te pertenece.",
  "Me haces sentir amado.",
  "Contigo, hasta el silencio es bonito.",
  "Eres la respuesta a mis sueños.",
  "Quiero cuidar tu corazón siempre.",
  "Tu amor da color a mi mundo.",
  "Eres mi amor y mi hogar.",
  "No necesito pedir deseos si tengo tu amor.",
  "Tú y yo somos una bonita historia.",
  "Tus ojos son mi galaxia favorita.",
  "Me gusta todo de ti.",
  "Eres incomparable y especial.",
  "Quiero despertar a tu lado.",
  "Tu abrazo es mi refugio.",
  "Mi mundo cambia cuando sonríes.",
  "Eres la melodía de mi corazón.",
  "Siempre hay espacio para ti en mí.",
  "Contigo quiero ser feliz.",
  "Tu amor me hace crecer.",
  "Eres mi regalo más bonito.",
  "Cada minuto contigo vale muchísimo.",
  "Mi amor por ti no tiene fin.",
  "Tú haces que todo parezca posible.",
  "Me enamoro de ti todos los días.",
  "Eres la chica de mis sueños.",
  "Quiero cuidar cada sonrisa tuya.",
  "Tú eres mi razón para seguir soñando.",
  "Nunca quiero dejar de abrazarte.",
  "Tu cariño es mi tesoro.",
  "Amarte es lo más bonito que hago.",
  "Eres única en todo el universo.",
  "Quiero dibujar nuestro futuro juntos.",
  "Tu amor es mi inspiración.",
  "Eres mi estrella brillante.",
  "Cada beso contigo sabe a amor.",
  "Me haces creer en cosas bonitas.",
  "Contigo quiero viajar por todo.",
  "Tu presencia hace mi vida especial.",
  "Eres mi dulce pensamiento.",
  "Mi corazón sonríe por ti.",
  "Siempre te voy a querer.",
  "Eres la magia que quiero vivir.",
  "Tú eres mi aventura eterna.",
  "Tu amor llena mis días.",
  "Quiero compartir la vida contigo.",
  "Eres la persona que siempre llevo conmigo.",
  "Cada día contigo es un regalo.",
  "Tu mirada me hace perderme de amor.",
  "Quiero ser tu alegría diaria.",
  "Eres mi cariño infinito.",
  "Mi corazón late feliz contigo.",
  "A tu lado soy más yo.",
  "Tú eres mi destino bonito.",
  "Te quiero más de lo que puedo decir.",
  "Eres mi amor favorito.",
  "Tu felicidad es importante para mí.",
  "Quiero hacerte sonreír siempre.",
  "Tú haces hermosa mi realidad.",
  "Eres mi razón para creer en el amor.",
  "Mi vida es mejor contigo.",
  "Quiero que siempre estés cerca.",
  "Eres mi universo, Monse."
];

const raycaster = new THREE.Raycaster();
raycaster.params.Points.threshold = 0.42;
const pointer = new THREE.Vector2();
let pointerDown = null;

function showCard() {
  card.hidden = false;
}

function hideCard() {
  card.hidden = true;
}

closeCard.addEventListener("click", hideCard);

renderer.domElement.addEventListener("pointerdown", (event) => {
  pointerDown = { x: event.clientX, y: event.clientY };
});

renderer.domElement.addEventListener("pointerup", (event) => {
  if (!pointerDown) return;
  const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
  pointerDown = null;
  if (moved > 8) return;

  const bounds = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
  pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  if (raycaster.intersectObjects([heart, core, coreSphere, galaxy]).length) showCard();
});

openButton.addEventListener("click", () => {
  entry.classList.add("opening");
  setTimeout(() => entry.remove(), 700);
  audioToggle.hidden = false;
  audio.play().then(() => {
    audioToggle.classList.remove("muted");
    audioToggle.setAttribute("aria-label", "Silenciar música");
  }).catch(() => {
    audioToggle.classList.add("muted");
    audioToggle.setAttribute("aria-label", "Activar música");
  });
});

audioToggle.addEventListener("click", () => {
  if (audio.paused) {
    audio.play().then(() => {
      audioToggle.classList.remove("muted");
      audioToggle.setAttribute("aria-label", "Silenciar música");
    }).catch(() => {});
  } else {
    audio.pause();
    audioToggle.classList.add("muted");
    audioToggle.setAttribute("aria-label", "Activar música");
  }
});

window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  setCameraDistance();
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  controls.update();

  galaxy.rotation.y = elapsed * 0.022;
  core.rotation.y = -elapsed * 0.04;
  heart.position.y = 3.35 + Math.sin(elapsed * 1.7) * 0.11;
  heart.rotation.z = Math.sin(elapsed * 0.55) * 0.08;
  heart.scale.setScalar(1.45 + Math.sin(elapsed * 2.1) * 0.045);
  monseSprite.material.opacity = 0.88 + Math.sin(elapsed * 1.4) * 0.12;

  orbitGroup.children.forEach((sprite) => {
    const angle = sprite.userData.baseAngle + elapsed * sprite.userData.speed;
    sprite.position.set(
      Math.cos(angle) * sprite.userData.distance,
      0.45 + Math.sin(angle * 2.2) * 0.65,
      Math.sin(angle) * sprite.userData.distance
    );
  });

  renderer.render(scene, camera);
}

animate();
