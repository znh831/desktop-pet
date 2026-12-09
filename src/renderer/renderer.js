import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const canvas = document.querySelector('#petCanvas');
const container = document.querySelector('#sceneContainer');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(0, 0.3, 8);

scene.add(new THREE.HemisphereLight(0xfff7d6, 0xc58d45, 2.4));
const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
keyLight.position.set(-3, 5, 6);
keyLight.castShadow = true;
scene.add(keyLight);

const cat = new THREE.Group();
scene.add(cat);

const yellow = new THREE.MeshStandardMaterial({ color: 0xffc94a, roughness: 0.72 });
const cream = new THREE.MeshStandardMaterial({ color: 0xfff7df, roughness: 0.78 });
const pink = new THREE.MeshStandardMaterial({ color: 0xf4a0a4, roughness: 0.8 });
const brown = new THREE.MeshStandardMaterial({ color: 0x7a5734, roughness: 0.85 });
const dark = new THREE.MeshStandardMaterial({ color: 0x554129, roughness: 0.8 });

function ellipsoid(name, material, scale, position) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), material);
  mesh.name = name;
  mesh.scale.set(...scale);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  cat.add(mesh);
  return mesh;
}

const body = ellipsoid('body', yellow, [1.12, 1.28, 0.82], [0, -0.55, 0]);
ellipsoid('belly', cream, [0.72, 0.88, 0.86], [0, -0.58, 0.62]);
const head = ellipsoid('head', yellow, [1.18, 1.05, 1.02], [0, 1.08, 0.16]);
ellipsoid('muzzle', cream, [0.58, 0.45, 0.32], [0, 0.82, 1.05]);
ellipsoid('leftCheek', cream, [0.22, 0.22, 0.08], [-0.38, 0.83, 1.13]);
ellipsoid('rightCheek', cream, [0.22, 0.22, 0.08], [0.38, 0.83, 1.13]);

function ear(x) {
  const earMesh = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.78, 3), yellow);
  earMesh.position.set(x, 1.95, 0.02);
  earMesh.rotation.z = x > 0 ? -0.12 : 0.12;
  earMesh.castShadow = true;
  cat.add(earMesh);
  const inner = ellipsoid('earInner', pink, [0.24, 0.36, 0.08], [x, 1.93, 0.29]);
  inner.rotation.z = earMesh.rotation.z;
}
ear(-0.72);
ear(0.72);

function eye(x) {
  ellipsoid('eyeWhite', cream, [0.22, 0.27, 0.08], [x, 1.13, 1.02]);
  const pupil = ellipsoid('pupil', dark, [0.07, 0.14, 0.04], [x, 1.12, 1.11]);
  pupil.name = 'pupil';
  const shine = ellipsoid('shine', cream, [0.025, 0.025, 0.015], [x - 0.025, 1.17, 1.15]);
}
eye(-0.42);
eye(0.42);

const nose = ellipsoid('nose', pink, [0.09, 0.065, 0.045], [0, 0.93, 1.38]);
nose.scale.set(1.1, 0.7, 1);

for (const x of [-0.2, 0.2]) {
  const lip = ellipsoid('lip', brown, [0.025, 0.16, 0.025], [x, 0.72, 1.34]);
  lip.scale.y = 0.45;
}

function paw(x) {
  const foot = ellipsoid('paw', cream, [0.42, 0.28, 0.48], [x, -1.62, 0.48]);
  return foot;
}
paw(-0.62);
paw(0.62);

for (const x of [-1.02, 1.02]) {
  const arm = ellipsoid('arm', yellow, [0.32, 0.75, 0.34], [x, -0.72, 0.32]);
  arm.rotation.z = x < 0 ? -0.18 : 0.18;
}

const tailCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.95, -0.72, -0.18),
  new THREE.Vector3(1.48, -0.45, -0.18),
  new THREE.Vector3(1.55, 0.25, -0.28),
  new THREE.Vector3(1.28, 0.62, -0.38)
]);
const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 20, 0.19, 10, false), yellow);
tail.castShadow = true;
cat.add(tail);

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(1.8, 48),
  new THREE.ShadowMaterial({ opacity: 0.16 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1.95;
ground.receiveShadow = true;
scene.add(ground);

cat.position.y = 0.05;
cat.rotation.y = -0.08;

function resize() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

const clock = new THREE.Clock();
function animate() {
  const t = clock.getElapsedTime();
  cat.position.y = 0.05 + Math.sin(t * 2.2) * 0.035;
  cat.rotation.z = Math.sin(t * 1.15) * 0.018;
  cat.children.forEach((child) => {
    if (child.name === 'pupil') child.position.y = 1.12 + Math.sin(t * 1.8) * 0.015;
  });
  tail.rotation.z = Math.sin(t * 2.5) * 0.07;
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

let dragging = false;
container.addEventListener('pointerdown', () => { dragging = true; });
window.addEventListener('pointerup', () => { dragging = false; });
container.addEventListener('pointermove', (event) => {
  if (!dragging) return;
  const rect = container.getBoundingRect();
  const x = ((event.clientX - rect.left) / rect.width - 0.5) * 1.1;
  cat.rotation.y = THREE.MathUtils.lerp(cat.rotation.y, x, 0.12);
});

const settings = JSON.parse(localStorage.getItem('momoSettings') || '{}');
document.querySelector('#baseUrl').value = settings.baseUrl || 'http://127.0.0.1:11434';
document.querySelector('#modelName').value = settings.model || 'llama3.2:3b';

const bubble = document.querySelector('#speechBubble');
function say(text) {
  bubble.textContent = text;
  bubble.classList.remove('hidden');
  clearTimeout(say.timeout);
  say.timeout = setTimeout(() => bubble.classList.add('hidden'), 6000);
}

const messages = document.querySelector('#messages');
const form = document.querySelector('#chatForm');
const input = document.querySelector('#chatInput');
let history = [];

form.addEventListener('submit', async (event) => {
  event.preventEvent();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  input.value = '';
  const userMessage = document.createElement('div');
  userMessage.className = 'message user';
  userMessage.textContent = text;
  messages.append(userMessage);

  const loading = document.createElement('div');
  loading.className = 'message assistant loading';
  loading.textContent = 'Momo is thinking…';
  messages.append(loading);
  messages.scrollTop = messages.scrollHeight;

  history.push({ role: 'user', content: text });
  const system = {
    role: 'system',
    content: 'You are Momo, a cute yellow-and-white desktop cat. Reply warmly, briefly, and add a small paw or cat theme. Never claim to be human.'
  };

  try {
    const settingsNow = JSON.parse(localStorage.getItem('momoSettings') || '{}');
    const reply = await window.petAPI.chat({
      baseUrl: settingsNow.baseUrl || 'http://127.0.0.1:11434',
      model: settingsNow.model || 'llama3.2:3b',
      messages: [system, ...history.slice(-12)]
    });
    history.push({ role: 'assistant', content: reply });
    loading.remove();
    const replyElement = document.createElement('div');
    replyElement.className = 'message assistant';
    replyElement.textContent = reply;
    messages.append(replyElement);
    say(reply.length > 90 ? `${reply.slice(0, 87)}…` : reply);
  } catch (error) {
    loading.textContent = 'Mew… I can’t reach Ollama. Start it and check Settings.';
    loading.className = 'message assistant';
  }
  messages.scrollTop = messages.scrollHeight;
});

const settingsPanel = document.querySelector('#settingsPanel');
document.querySelector('#settingsButton').addEventListener('click', () => {
  settingsPanel.classList.toggle('hidden');
});
document.querySelector('#saveSettings').addEventListener('click', () => {
  const baseUrl = document.querySelector('#baseUrl').value.trim();
  const model = document.querySelector('#modelName').value.trim();
  localStorage.setItem('momoSettings', JSON.stringify({ baseUrl, model }));
  settingsPanel.classList.add('hidden');
  say('Settings saved!');
});
document.querySelector('#minimizeButton').addEventListener('click', () => window.petAPI.minimize());
document.querySelector('#closeButton').addEventListener('click', () => window.petAPI.close());
