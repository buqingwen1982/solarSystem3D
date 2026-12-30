import * as THREE from 'three';
import {
  SUN,
  PLANETS,
  MOON,
  ORBIT_SECONDS_PER_YEAR,
  initialAngleRad,
  spinSecondsFromDays,
} from '../data/bodies.js';

const TWO_PI = Math.PI * 2;

/** 可复现的伪随机数（小行星带每次刷新分布一致） */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 太阳光晕贴图（程序化径向渐变，免去一张素材） */
function makeGlowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(255, 244, 214, 1)');
  g.addColorStop(0.22, 'rgba(255, 214, 128, 0.72)');
  g.addColorStop(0.46, 'rgba(255, 164, 64, 0.22)');
  g.addColorStop(1.0, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 白色柔光贴图（行星光晕用，颜色由 SpriteMaterial.color 着色） */
function makeSoftGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(255, 255, 255, 0.9)');
  g.addColorStop(0.28, 'rgba(255, 255, 255, 0.42)');
  g.addColorStop(0.6, 'rgba(255, 255, 255, 0.1)');
  g.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 土星环：默认 UV 是平面投影，改成按半径从内到外采样的条带 UV */
function remapRingUV(geometry, inner, outer) {
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const span = outer - inner;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.hypot(x, y);
    uv.setXY(i, (r - inner) / span, 0.5);
  }
  uv.needsUpdate = true;
}

/**
 * 构建整个太阳系场景。
 * @param {THREE.Scene} scene
 * @param {THREE.WebGLRenderer} renderer
 * @param {THREE.LoadingManager} manager
 */
export function buildSolarSystem(scene, renderer, manager) {
  const loader = new THREE.TextureLoader(manager);
  const softGlow = makeSoftGlowTexture();
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  function loadTexture(url) {
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  }

  // ---------- 灯光 ----------
  // 点亮面是太阳的平行光感：点光源 decay = 0，远近行星受光一致
  scene.add(new THREE.AmbientLight(0x8fa4d4, 0.42));
  scene.add(new THREE.PointLight(0xfff2dc, 4.0, 0, 0));

  // ---------- 星空背景 ----------
  // 程序化点云星空：比放大 2K 贴图更细腻，也不占下载体积
  const starGroup = new THREE.Group();
  starGroup.rotation.z = 0.32;
  scene.add(starGroup);

  function makeStarLayer(count, size, radius, seedOffset) {
    const rand = mulberry32(19820704 + seedOffset);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // 球面均匀分布
      const u = rand() * 2 - 1;
      const t = rand() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const r = radius * (0.9 + rand() * 0.12);
      pos[i * 3] = Math.cos(t) * s * r;
      pos[i * 3 + 1] = u * r;
      pos[i * 3 + 2] = Math.sin(t) * s * r;

      // 色温：蓝白 / 纯白 / 暖黄
      const tone = rand();
      let cr = 1, cg = 1, cb = 1;
      if (tone < 0.55) {
        cr = 0.82; cg = 0.89; cb = 1;
      } else if (tone > 0.82) {
        cr = 1; cg = 0.9; cb = 0.74;
      }
      const b = 0.5 + rand() * 0.5;
      col[i * 3] = cr * b;
      col[i * 3 + 1] = cg * b;
      col[i * 3 + 2] = cb * b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      toneMapped: false,
    });
    const points = new THREE.Points(geo, mat);
    points.renderOrder = -10;
    points.frustumCulled = false;
    starGroup.add(points);
  }
  makeStarLayer(5200, 1.7, 2300, 1);
  makeStarLayer(1300, 2.6, 2200, 2);
  makeStarLayer(220, 3.8, 2100, 3);

  // ---------- 太阳 ----------
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SUN.radius, 64, 48),
    new THREE.MeshBasicMaterial({ map: loadTexture(SUN.texture), toneMapped: false })
  );
  scene.add(sunMesh);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture(),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      opacity: 0.95,
    })
  );
  glow.scale.setScalar(SUN.radius * 5.4);
  scene.add(glow);

  // 可拾取 / 可跟随的天体清单（sun + 8 行星 + 月球）
  const bodies = [
    { id: SUN.id, data: SUN, position: sunMesh.position, visualRadius: SUN.radius },
  ];

  // ---------- 行星 + 轨道 ----------
  const planetEntries = [];

  for (const p of PLANETS) {
    const group = new THREE.Group();
    const tilt = new THREE.Group();
    tilt.rotation.z = THREE.MathUtils.degToRad(p.tiltDeg);
    group.add(tilt);

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 56, 36),
      new THREE.MeshStandardMaterial({
        map: loadTexture(p.texture),
        roughness: 0.92,
        metalness: 0.0,
      })
    );
    mesh.scale.setScalar(p.visualRadius);
    tilt.add(mesh);

    // 低透明度光晕：全景时让小星球在星海里更容易被找到
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: softGlow,
        color: new THREE.Color(p.accent),
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        opacity: 0.34,
        toneMapped: false,
      })
    );
    halo.scale.setScalar(p.visualRadius * 3.6);
    group.add(halo);

    if (p.ring) {
      const inner = p.visualRadius * p.ring.innerScale;
      const outer = p.visualRadius * p.ring.outerScale;
      const ringGeo = new THREE.RingGeometry(inner, outer, 160, 1);
      remapRingUV(ringGeo, inner, outer);
      ringGeo.rotateX(-Math.PI / 2);
      const ring = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({
          map: loadTexture(p.ring.texture),
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
          opacity: 0.96,
        })
      );
      tilt.add(ring);
    }

    scene.add(group);

    // 轨道线（按行星强调色，低透明度）
    const segments = 192;
    const pts = [];
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * TWO_PI;
      pts.push(new THREE.Vector3(Math.cos(a) * p.orbitRadius, 0, -Math.sin(a) * p.orbitRadius));
    }
    const orbit = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({
        color: new THREE.Color(p.accent),
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );
    scene.add(orbit);

    const position = new THREE.Vector3();
    const entry = {
      data: p,
      group,
      mesh,
      position,
      theta0: initialAngleRad(p),
      spinOmega: (TWO_PI / spinSecondsFromDays(p.spinDays)) * Math.sign(p.spinDays),
    };
    planetEntries.push(entry);
    bodies.push({
      id: p.id,
      data: p,
      position,
      visualRadius: p.visualRadius,
    });
  }

  // ---------- 月球（挂在地球组下） ----------
  const earthEntry = planetEntries.find((e) => e.data.id === 'earth');
  const moonPivot = new THREE.Group();
  earthEntry.group.add(moonPivot);

  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 40, 28),
    new THREE.MeshStandardMaterial({
      map: loadTexture(MOON.texture),
      roughness: 0.95,
      metalness: 0.0,
    })
  );
  moonMesh.scale.setScalar(MOON.visualRadius);
  moonMesh.position.set(MOON.orbitRadius, 0, 0);
  moonPivot.add(moonMesh);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: softGlow,
      color: new THREE.Color(MOON.accent),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      opacity: 0.3,
      toneMapped: false,
    })
  );
  moonHalo.scale.setScalar(MOON.visualRadius * 3.6);
  moonHalo.position.copy(moonMesh.position);
  moonPivot.add(moonHalo);

  const moonPosition = new THREE.Vector3();
  bodies.push({
    id: MOON.id,
    data: MOON,
    position: moonPosition,
    visualRadius: MOON.visualRadius,
  });

  // ---------- 小行星带（火星与木星之间） ----------
  const BELT_COUNT = 1400;
  const belt = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({ color: 0x9c907d, roughness: 1, metalness: 0 }),
    BELT_COUNT
  );
  const dummy = new THREE.Object3D();
  const rand = mulberry32(20261230);
  for (let i = 0; i < BELT_COUNT; i++) {
    const a = rand() * TWO_PI;
    const r = 54 + rand() * 11; // 54 ~ 65：火星轨道 48、木星轨道 72 之间
    const s = 0.045 + Math.pow(rand(), 3) * 0.16;
    dummy.position.set(Math.cos(a) * r, (rand() - 0.5) * 2.6, -Math.sin(a) * r);
    dummy.rotation.set(rand() * TWO_PI, rand() * TWO_PI, rand() * TWO_PI);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    belt.setMatrixAt(i, dummy.matrix);
  }
  belt.instanceMatrix.needsUpdate = true;
  scene.add(belt);

  // ---------- 运行状态 ----------
  // elapsedSpin：自转与月球公转的“展示时间”（秒），不随公转加速，保证自转始终看得清
  // elapsedOrbit：公转累计时间（已乘速度倍率）
  let elapsedSpin = 0;
  let elapsedOrbit = 0;
  let orbitSpeed = 1;
  let paused = false;

  function update(dt) {
    if (!paused) {
      elapsedSpin += dt;
      elapsedOrbit += dt * orbitSpeed;
    }

    sunMesh.rotation.y = elapsedSpin * (TWO_PI / SUN.spinSeconds);
    starGroup.rotation.y = elapsedSpin * 0.0012;

    for (const e of planetEntries) {
      const p = e.data;
      const theta =
        e.theta0 + (TWO_PI * elapsedOrbit) / (p.periodYears * ORBIT_SECONDS_PER_YEAR);
      e.position.set(Math.cos(theta) * p.orbitRadius, 0, -Math.sin(theta) * p.orbitRadius);
      e.group.position.copy(e.position);
      e.mesh.rotation.y = elapsedSpin * e.spinOmega;
    }

    // 月球绕地球（展示速度：MOON.orbitSeconds 秒一圈）
    const ma = (TWO_PI * elapsedSpin) / MOON.orbitSeconds;
    moonPivot.rotation.y = ma;
    moonPosition.set(
      earthEntry.position.x + Math.cos(ma) * MOON.orbitRadius,
      earthEntry.position.y,
      earthEntry.position.z - Math.sin(ma) * MOON.orbitRadius
    );

    // 小行星带整体缓慢公转（约 2.8 年一圈）
    belt.rotation.y = (TWO_PI * elapsedOrbit) / (2.8 * ORBIT_SECONDS_PER_YEAR);
  }

  return {
    bodies,
    update,
    setOrbitSpeed(v) {
      orbitSpeed = v;
    },
    setPaused(v) {
      paused = v;
    },
  };
}
