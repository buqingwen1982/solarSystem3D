import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const HOME_MIN_DISTANCE = 3;

/**
 * 相机控制：OrbitControls 自由浏览 + 飞到某颗星球并持续跟随它公转。
 *
 * body 结构：{ id, position: Vector3, visualRadius }
 */
export class CameraRig {
  /**
   * @param {THREE.PerspectiveCamera} camera
   * @param {HTMLElement} domElement
   * @param {{ homePos: THREE.Vector3, maxDistance: number }} opts
   */
  constructor(camera, domElement, { homePos, maxDistance }) {
    this.camera = camera;
    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = false; // 孩子随意拖，不给平移，免得迷路
    this.controls.rotateSpeed = 0.55;
    this.controls.zoomSpeed = 0.85;
    this.controls.minDistance = HOME_MIN_DISTANCE;
    this.controls.maxDistance = maxDistance;

    this.homePos = homePos.clone();
    this.homeTarget = new THREE.Vector3(0, 0, 0);
    camera.position.copy(this.homePos);
    this.controls.target.copy(this.homeTarget);

    this.followBody = null;
    this.lastFollowPos = new THREE.Vector3();
    this.flight = null;
    this._offset = new THREE.Vector3();
  }

  /** 飞到某颗星球的受光侧上方，抵达后持续跟随 */
  focus(body) {
    this.followBody = null;
    const dist = this.camera.position.distanceTo(body.position);
    this.flight = {
      body,
      fromPos: this.camera.position.clone(),
      fromTarget: this.controls.target.clone(),
      t: 0,
      dur: THREE.MathUtils.clamp(dist / 150, 0.9, 1.8),
    };
    this.controls.enabled = false;
  }

  /** 回到全景视角 */
  goHome() {
    this.followBody = null;
    this.flight = {
      body: null,
      fromPos: this.camera.position.clone(),
      fromTarget: this.controls.target.clone(),
      t: 0,
      dur: 1.3,
    };
    this.controls.enabled = false;
  }

  /** 一行判断：正在飞行或正在跟随 */
  isBusy() {
    return Boolean(this.flight || this.followBody);
  }

  _desiredPos(body, out) {
    this._offset.set(0, 0, 0);
    if (body.id === 'sun') {
      this._offset.set(0, 0.34, 1);
    } else {
      // 行星背离太阳的方向是夜面，切换到朝太阳一侧偏上，看到亮面 + 俯视
      this._offset.copy(body.position).normalize().multiplyScalar(-0.82);
      this._offset.y += 0.58;
    }
    this._offset.normalize();
    const dist = body.id === 'sun' ? body.visualRadius * 5.2 : Math.max(body.visualRadius * 8.5, 6.2);
    return out.copy(body.position).addScaledVector(this._offset, dist);
  }

  update(dt) {
    if (this.flight) {
      const f = this.flight;
      f.t = Math.min(1, f.t + dt / f.dur);
      const k = easeInOutCubic(f.t);
      if (f.body) {
        const targetPos = this._desiredPos(f.body, new THREE.Vector3());
        this.camera.position.lerpVectors(f.fromPos, targetPos, k);
        this.controls.target.lerpVectors(f.fromTarget, f.body.position, k);
      } else {
        this.camera.position.lerpVectors(f.fromPos, this.homePos, k);
        this.controls.target.lerpVectors(f.fromTarget, this.homeTarget, k);
      }
      if (f.t >= 1) {
        const arrived = f.body;
        this.flight = null;
        this.controls.enabled = true;
        if (arrived) {
          this.followBody = arrived;
          this.lastFollowPos.copy(arrived.position);
          // 贴近太阳等大天体时不要把镜头缩进球里
          this.controls.minDistance = arrived.visualRadius * 2 + 1.4;
        } else {
          this.controls.minDistance = HOME_MIN_DISTANCE;
        }
      }
    }

    if (this.followBody) {
      // 行星在公转：镜头整体平移跟上，用户仍可绕着它旋转、缩放
      const p = this.followBody.position;
      this.camera.position.x += p.x - this.lastFollowPos.x;
      this.camera.position.y += p.y - this.lastFollowPos.y;
      this.camera.position.z += p.z - this.lastFollowPos.z;
      this.controls.target.copy(p);
      this.lastFollowPos.copy(p);
    }

    this.controls.update();
  }
}
