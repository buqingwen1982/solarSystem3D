import * as THREE from 'three';
import { buildSolarSystem } from './scene/solarSystem.js';
import { CameraRig } from './controls/cameraRig.js';
import { InfoCard } from './ui/infoCard.js';
import { Narrator, buildSpeechText } from './ui/speech.js';
import { BODIES_BY_ID } from './data/bodies.js';

const VFOV = 45;

/**
 * 全景相机位置：让整个海王星轨道落进画面。
 * 竖屏手机横向视野窄，相机要退得更远，才能一眼看全太阳系。
 */
function computeHomeCamera(aspect) {
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(VFOV / 2));
  const fitRadius = 216; // 海王星轨道 162 + 透视与贴边余量
  const dH = fitRadius / (tanHalf * aspect);
  const dV = 92 / tanHalf;
  const dist = Math.max(dH, dV, 170);
  const dir = new THREE.Vector3(0, 0.42, 0.9075).normalize();
  return {
    homePos: dir.multiplyScalar(dist),
    maxDistance: Math.max(700, dist * 1.9),
  };
}

// ---------- 渲染器 ----------
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03050d);

const aspect = window.innerWidth / window.innerHeight;
const camera = new THREE.PerspectiveCamera(VFOV, aspect, 0.5, 7000);

// ---------- 加载进度 ----------
const loaderEl = document.getElementById('loader');
const fillEl = document.getElementById('loader-fill');
const pctEl = document.getElementById('loader-pct');
let loaderDone = false;

function finishLoading() {
  if (loaderDone) return;
  loaderDone = true;
  fillEl.style.width = '100%';
  pctEl.textContent = '100%';
  loaderEl.classList.add('is-done');
  document.body.classList.add('is-ready');
  window.setTimeout(showHint, 900);
}

const manager = new THREE.LoadingManager();
manager.onProgress = (_url, loaded, total) => {
  const pct = Math.min(100, Math.round((loaded / total) * 100));
  fillEl.style.width = `${pct}%`;
  pctEl.textContent = `${pct}%`;
};
manager.onLoad = finishLoading;
window.setTimeout(finishLoading, 20000); // 兜底：任何异常都不让孩子卡在加载页

// ---------- 场景与相机 ----------
const system = buildSolarSystem(scene, renderer, manager);
const { homePos, maxDistance } = computeHomeCamera(aspect);
const rig = new CameraRig(camera, renderer.domElement, { homePos, maxDistance });

// ---------- 提示条 ----------
const hintEl = document.getElementById('hint');
let hintTimer = 0;
function showHint() {
  hintEl.classList.add('is-visible');
  hintTimer = window.setTimeout(dismissHint, 7000);
}
function dismissHint() {
  if (!hintEl.classList.contains('is-visible')) return;
  window.clearTimeout(hintTimer);
  hintEl.classList.remove('is-visible');
  hintEl.classList.add('is-gone');
}

// ---------- 语音朗读 ----------
const narrator = new Narrator();
const card = new InfoCard({
  onClose: goHome,
  onSpeakToggle: toggleSpeech,
});
if (!narrator.supported) card.disableSpeech();
narrator.onChange = (speaking) => card.setSpeaking(speaking);

// ---------- 选中逻辑 ----------
let selectedId = null;

function selectBody(body) {
  selectedId = body.id;
  card.show(body.data);
  dismissHint();
  rig.focus(body);
  if (narrator.supported) narrator.speak(buildSpeechText(body.data));
}

function goHome() {
  narrator.stop();
  card.hide();
  selectedId = null;
  rig.goHome();
}

function toggleSpeech() {
  if (!narrator.supported) return;
  if (narrator.speaking) {
    narrator.stop();
    return;
  }
  if (selectedId) narrator.speak(buildSpeechText(BODIES_BY_ID[selectedId]));
}

// ---------- 点击拾取 ----------
// 不做网格射线求交，而是「点到天体中心的角距离」判定：
// 远处的星球在屏幕上只有几个像素，用固定角度容差（约 1.5°）保证孩子点得中。
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const vToCenter = new THREE.Vector3();
const vClosest = new THREE.Vector3();
const PICK_ANGLE = 0.027;

function pickBody(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const ray = raycaster.ray;

  let best = null;
  let bestScore = Infinity;
  for (const b of system.bodies) {
    vToCenter.copy(b.position).sub(ray.origin);
    const along = vToCenter.dot(ray.direction);
    if (along <= 0) continue;
    vClosest.copy(ray.direction).multiplyScalar(along).add(ray.origin);
    const perp = vClosest.distanceTo(b.position);
    const eff = Math.max(b.visualRadius * 1.25, along * PICK_ANGLE);
    if (perp > eff) continue;
    const score = perp / eff;
    if (score < bestScore) {
      bestScore = score;
      best = b;
    }
  }
  return best;
}

const canvas = renderer.domElement;
canvas.style.cursor = 'grab';

let down = null;
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  down = { x: e.clientX, y: e.clientY, t: performance.now() };
  if (e.pointerType === 'mouse') canvas.style.cursor = 'grabbing';
});

canvas.addEventListener('pointerup', (e) => {
  if (!down) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
  const elapsed = performance.now() - down.t;
  down = null;
  if (e.pointerType === 'mouse') canvas.style.cursor = 'grab';
  if (moved > 8 || elapsed > 900) return; // 拖动 / 长按不算点击
  if (rig.flight) return; // 镜头飞行中不切换
  const body = pickBody(e.clientX, e.clientY);
  if (body) selectBody(body);
});

canvas.addEventListener('pointercancel', () => {
  down = null;
  canvas.style.cursor = 'grab';
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// 桌面鼠标悬停：可点击时换成小手
let hoverPending = false;
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || down || hoverPending) return;
  hoverPending = true;
  requestAnimationFrame(() => {
    hoverPending = false;
    canvas.style.cursor = !rig.flight && pickBody(e.clientX, e.clientY) ? 'pointer' : 'grab';
  });
});

// ---------- 速度控制 ----------
const speedButtons = Array.from(document.querySelectorAll('.speed button'));
for (const btn of speedButtons) {
  btn.addEventListener('click', () => {
    for (const b of speedButtons) b.classList.toggle('is-active', b === btn);
    const speed = Number(btn.dataset.speed);
    if (speed === 0) {
      system.setPaused(true);
    } else {
      system.setPaused(false);
      system.setOrbitSpeed(speed);
    }
  });
}

// ---------- 窗口变化 ----------
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h);
});

// ---------- 主循环 ----------
const timer = new THREE.Timer();
function tick(time) {
  requestAnimationFrame(tick);
  timer.update(time);
  const rawDt = timer.getDelta();
  // 公转/自转按钳制后的步长推进，避免切后台回来星球瞬移
  system.update(Math.min(rawDt, 0.1));
  // 镜头飞行/跟随用真实时间，低帧率设备上镜头切换也不会变慢
  rig.update(Math.min(rawDt, 0.25));
  renderer.render(scene, camera);
}
tick();


