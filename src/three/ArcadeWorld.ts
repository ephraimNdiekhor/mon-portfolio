import * as THREE from 'three';
import { checkpointLabels } from '../content';
import { buildCharacter, type Character } from './character';

export type CameraMode = 'Suivi' | 'Isométrique';

export interface WorldOptions {
  /** Progression cible (0–7) calculée depuis le scroll. */
  getTarget: () => number;
  /** Appelé uniquement quand le niveau ou le % change. */
  onProgress: (level: number, percent: number) => void;
  getZoom: () => number;
  getCameraMode: () => CameraMode;
  reducedMotion: boolean;
}

interface Checkpoint {
  ringM: THREE.MeshStandardMaterial;
  coin: THREE.Mesh;
  coinM: THREE.MeshStandardMaterial;
  spr: THREE.Sprite;
  light: THREE.PointLight;
  by: number;
  ph: number;
}

const PATH: [number, number][] = [[0, 0], [-6, -9], [5, -17], [-6, -26], [5, -35], [-5, -44], [5, -52], [0, -61]];

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export class ArcadeWorld {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private raf = 0;
  private disposed = false;
  private opts: WorldOptions;
  private el: HTMLElement;

  constructor(el: HTMLElement, opts: WorldOptions) {
    this.el = el;
    this.opts = opts;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    el.appendChild(renderer.domElement);
    this.renderer = renderer;
    this.camera = new THREE.PerspectiveCamera(40, el.clientWidth / el.clientHeight, 0.1, 200);
    this.scene.background = new THREE.Color(0x07060d);
    this.scene.fog = new THREE.Fog(0x07060d, 16, 52);
    window.addEventListener('resize', this.onResize);
    this.start();
  }

  /**
   * Position horizontale voulue du personnage (fraction de largeur) selon la progression.
   * Niveau 0 : texte à gauche → perso à droite. Impairs : carte à droite → perso à gauche.
   * Pairs : carte à gauche → perso à droite. Interpolé en douceur entre deux niveaux.
   */
  static screenSlot(cur: number, narrow: boolean): number {
    if (narrow) return 0.5;
    const slot = (i: number) => (i === 0 ? 0.72 : i % 2 ? 0.24 : 0.76);
    const a = Math.max(0, Math.floor(cur)), t = cur - a;
    const e = t * t * (3 - 2 * t);
    return slot(a) + (slot(a + 1) - slot(a)) * e;
  }

  private onResize = () => {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private start() {
    const { scene, camera, renderer, opts } = this;

    scene.add(new THREE.HemisphereLight(0x9a8cff, 0x1a1020, 0.9));
    const moon = new THREE.DirectionalLight(0xd6d0ff, 1.6);
    moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024);
    Object.assign(moon.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 });
    moon.shadow.bias = -0.0005;
    scene.add(moon, moon.target);

    const std = (color: number, o: THREE.MeshStandardMaterialParameters = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...o });

    const P = PATH.map(([x, z]) => new THREE.Vector3(x, 0, z));
    const curve = new THREE.CatmullRomCurve3(P, false, 'catmullrom', 0.5);
    const N = P.length;
    const L = curve.getLength();

    // --- Îles (voxels instanciés)
    const grass: [number, number][] = [], dirt: [number, number, number][] = [], stone: [number, number][] = [];
    const key = new Set<string>();
    P.forEach((p, i) => {
      const r = i === 0 || i === N - 1 ? 3 : 2.6;
      for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) {
        const d0 = Math.hypot(dx, dz);
        if (d0 > r) continue;
        const x = Math.round(p.x) + dx, z = Math.round(p.z) + dz;
        key.add(`${x},${z}`);
        grass.push([x, z]);
        const depth = 1 + Math.max(0, Math.round((r - d0) * 1.2));
        for (let d = 0; d < depth; d++) dirt.push([x, -0.8 - d, z]);
      }
    });
    for (let s = 0; s <= 600; s++) {
      const v = curve.getPoint(s / 600);
      const x = Math.round(v.x), z = Math.round(v.z), k = `${x},${z}`;
      if (key.has(k)) continue;
      key.add(k);
      stone.push([x, z]);
    }
    const m4 = new THREE.Matrix4();
    const inst = <T>(geo: THREE.BufferGeometry, mat: THREE.Material, arr: T[], f: (a: T) => [number, number, number]) => {
      const im = new THREE.InstancedMesh(geo, mat, arr.length);
      arr.forEach((a, i) => { m4.makeTranslation(...f(a)); im.setMatrixAt(i, m4); });
      im.castShadow = im.receiveShadow = true;
      scene.add(im);
      return im;
    };
    inst(new THREE.BoxGeometry(1, 0.3, 1), std(0x2f6b5a), grass, ([x, z]) => [x, -0.15, z]);
    inst(new THREE.BoxGeometry(1, 1, 1), std(0x3a2a33), dirt, (a) => a);
    const stoneIm = inst(new THREE.BoxGeometry(0.92, 0.22, 0.92), std(0x6f6a92, { roughness: 0.7 }), stone, ([x, z]) => [x, -0.11, z]);
    const col = new THREE.Color();
    stone.forEach((_, i) => stoneIm.setColorAt(i, col.setHSL(0.68, 0.12, 0.33 + Math.random() * 0.08)));

    // --- Arbres
    const trunkM = std(0x4a2f2a), leafA = std(0x1f4f47), leafB = std(0x2a6457);
    const treeBox = new THREE.BoxGeometry(1, 1, 1);
    const tree = (x: number, z: number, h: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const b = (w: number, hh: number, y: number, m: THREE.Material) => {
        const me = new THREE.Mesh(treeBox, m);
        me.scale.set(w, hh, w);
        me.position.y = y;
        me.castShadow = me.receiveShadow = true;
        g.add(me);
      };
      b(0.3, h, h / 2, trunkM); b(1.3, 0.7, h + 0.2, leafA); b(0.95, 0.6, h + 0.8, leafB); b(0.5, 0.4, h + 1.25, leafA);
      scene.add(g);
    };
    P.forEach((p, i) => {
      const s = i % 2 ? 1 : -1;
      tree(p.x + s * 2, p.z + 1, 1 + (i % 3) * 0.3);
      if (i % 2 === 0) tree(p.x - s * 2, p.z - 2, 0.8);
    });

    // --- Checkpoints
    const cps: Checkpoint[] = P.map((p, i) => {
      const ringM = new THREE.MeshStandardMaterial({ color: 0x2a2450, emissive: 0x8b6cff, emissiveIntensity: 0.2 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.07, 6, 32), ringM);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(p.x, 0.04, p.z);
      scene.add(ring);
      const side = i % 2 ? -1 : 1;
      const px = p.x + side * 1.9, pz = p.z - 1.4;
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1, 0.6), std(0x2c2748));
      ped.position.set(px, 0.5, pz);
      ped.castShadow = true;
      scene.add(ped);
      const coinM = new THREE.MeshStandardMaterial({
        color: 0x5b4aa8, emissive: 0x8b6cff, emissiveIntensity: 0.3, metalness: 0.4, roughness: 0.3, flatShading: true,
      });
      const coin = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), coinM);
      coin.position.set(px, 1.6, pz);
      coin.castShadow = true;
      scene.add(coin);
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 64;
      const cx = cv.getContext('2d')!;
      cx.fillStyle = '#f3f0ff';
      cx.font = '22px "Press Start 2P"';
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.fillText(checkpointLabels[i], 128, 34);
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.4, depthWrite: false }));
      spr.scale.set(2.4, 0.6, 1);
      spr.position.set(px, 2.45, pz);
      scene.add(spr);
      const light = new THREE.PointLight(0x8b6cff, 0, 7, 1.6);
      light.position.set(px, 1.8, pz);
      scene.add(light);
      return { ringM, coin, coinM, spr, light, by: 1.6, ph: i };
    });

    // --- Étoiles + poussière
    const sg = new THREE.BufferGeometry(), sp: number[] = [];
    for (let i = 0; i < 900; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(70 + Math.random() * 30);
      v.y = Math.abs(v.y) * 0.8 + 4;
      sp.push(v.x, v.y, v.z - 30);
    }
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfc6ff, size: 0.35, fog: false })));
    const dg = new THREE.BufferGeometry(), dp: number[] = [];
    for (let i = 0; i < 260; i++) dp.push((Math.random() - 0.5) * 30, Math.random() * 6, -Math.random() * 70);
    dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xa48bff, size: 0.07, transparent: true, opacity: 0.8 }));
    scene.add(dust);

    // --- Personnage
    const hero: Character = buildCharacter(std);
    scene.add(hero.root);
    const { body, torso, head, eyes, thighs, knees, shoulders, elbows, shadowBlob } = hero;

    // --- Boucle
    let cur = opts.getTarget(), v = 0, phase = 0, yaw = 0.5, yawV = 0, last = performance.now(), first = true;
    let celebT = 9, celebLvl = Math.round(cur), blinkT = 2, zoomS = 1;
    let lastLvl = -1, lastPct = -1, viewOff = 0, viewOffY = 0, first2 = true;
    const heroHead = new THREE.Vector3();
    const camPos = new THREE.Vector3(), look = new THREE.Vector3(), off = new THREE.Vector3();
    const desired = new THREE.Vector3(), lk = new THREE.Vector3(), pos = new THREE.Vector3(), tan = new THREE.Vector3();
    const reduced = opts.reducedMotion;

    const loop = () => {
      if (this.disposed) return;
      this.raf = requestAnimationFrame(loop);
      if (document.hidden) { last = performance.now(); return; }
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t0 = now / 1000;

      // Ressort amorti critique sur la progression
      const tgt = opts.getTarget(), K = 26;
      const prev = cur;
      if (reduced) { cur = tgt; v = 0; }
      else {
        v += ((tgt - cur) * K - v * 2 * Math.sqrt(K)) * dt;
        v = Math.max(-1.8, Math.min(1.8, v));
        cur += v * dt;
      }
      const u = Math.min(1, Math.max(0, cur / (N - 1)));
      curve.getPoint(u, pos);
      curve.getTangent(Math.min(0.999, Math.max(0.001, u)), tan);
      const dist = reduced ? 0 : (Math.abs(cur - prev) / (N - 1)) * L;
      const speed = dist / Math.max(dt, 1e-3);
      const walk = smooth(0.08, 1.2, speed), run = smooth(3.5, 7.5, speed);
      phase += (dist / (1.25 + run)) * Math.PI * 2;
      hero.root.position.copy(pos);

      // Orientation
      const dir = Math.sign(v) || 1;
      const want = speed > 0.25
        ? Math.atan2(tan.x * dir, tan.z * dir)
        : Math.atan2(camPos.x - pos.x, camPos.z - pos.z) * 0.85;
      let dy = want - yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      yawV += (dy * 40 - yawV * 2 * Math.sqrt(40)) * dt;
      yaw += yawV * dt;
      hero.root.rotation.y = yaw;

      // Célébration au checkpoint
      const near = Math.round(cur);
      if (Math.abs(cur - near) > 0.35) celebLvl = -1;
      if (!reduced && speed < 0.15 && Math.abs(cur - near) < 0.06 && celebLvl !== near) { celebLvl = near; celebT = 0; }
      celebT += dt;
      const ck = celebT < 1.2 ? Math.sin((Math.PI * celebT) / 1.2) : 0;
      const jump = celebT < 0.6 ? Math.sin((Math.PI * celebT) / 0.6) * 0.35 : 0;

      // Animation des membres
      const AL = walk * (0.55 + 0.35 * run), AA = walk * (0.5 + 0.4 * run);
      for (let i = 0; i < 2; i++) {
        const ph = phase + i * Math.PI, s = i ? 1 : -1, spn = Math.sin(ph);
        thighs[i].rotation.x = -spn * AL - jump * 0.6;
        knees[i].rotation.x = walk * (0.1 + (0.7 + 0.6 * run) * Math.max(0, Math.cos(ph))) + jump * 1.1;
        shoulders[i].rotation.x = spn * AA * (1 - ck) - ck * 2.7 + (1 - walk) * Math.sin(t0 * 1.3 + i) * 0.03;
        shoulders[i].rotation.z = s * (0.1 + ck * 0.35);
        elbows[i].rotation.x = -(0.12 + walk * 0.25 + run * 0.9) - Math.max(0, -spn) * 0.35 * walk - ck * 0.2;
      }
      const s0 = Math.sin(phase);
      torso.rotation.x = walk * 0.06 + run * 0.22 - ck * 0.1;
      torso.rotation.y = -s0 * 0.12 * walk;
      torso.scale.y = 1 + (1 - walk) * Math.sin(t0 * 2.2) * 0.012;
      body.rotation.y = s0 * 0.08 * walk;
      body.rotation.z = s0 * 0.035 * walk - Math.max(-0.15, Math.min(0.15, yawV * 0.04)) * walk;
      body.position.y = walk * (0.03 + 0.05 * run) * Math.abs(Math.cos(phase)) - run * 0.05 + jump;
      head.rotation.x = -torso.rotation.x * 0.6 + (1 - walk) * Math.sin(t0 * 0.9) * 0.04 - ck * 0.15;
      head.rotation.y = (1 - walk) * Math.sin(t0 * 0.55) * 0.35;
      blinkT -= dt;
      eyes.scale.y = blinkT < 0.12 ? 0.15 : 1;
      if (blinkT < 0) blinkT = 2.5 + Math.random() * 2.5;
      shadowBlob.scale.setScalar(1 - jump * 0.6);

      // Checkpoints
      for (let i = 0; i < cps.length; i++) {
        const c = cps[i];
        const on = cur >= i - 0.35;
        c.ringM.emissiveIntensity += ((on ? 2.2 : 0.15) - c.ringM.emissiveIntensity) * 0.08;
        c.coinM.emissiveIntensity += ((on ? 1.6 : 0.2) - c.coinM.emissiveIntensity) * 0.08;
        c.light.intensity += ((on ? 6 : 0) - c.light.intensity) * 0.08;
        c.spr.material.opacity += ((on ? 1 : 0.35) - c.spr.material.opacity) * 0.08;
        c.coin.rotation.y = t0 * 1.5 + c.ph;
        c.coin.position.y = c.by + Math.sin(t0 * 2 + c.ph) * 0.12;
      }
      dust.rotation.y = Math.sin(t0 * 0.05) * 0.05;
      dust.position.y = Math.sin(t0 * 0.3) * 0.3;

      // Caméra
      const iso = opts.getCameraMode() === 'Isométrique';
      const vw = this.el.clientWidth, vh = this.el.clientHeight;
      const narrow = vw < 760;
      if (iso) off.set(13, 13, 13); else off.set(5.5, 4.2, 8.5);
      if (narrow) off.multiplyScalar(1.7);
      zoomS += (opts.getZoom() - zoomS) * Math.min(1, dt * 6);
      off.multiplyScalar(1 / zoomS);
      const fov = iso ? 26 : 40;
      desired.copy(pos).add(off);
      lk.copy(pos).addScaledVector(tan, dir * 1.4 * walk);
      if (first || reduced) { camPos.copy(desired); look.copy(lk); first = false; }
      camPos.lerp(desired, Math.min(1, dt * 2.6));
      look.lerp(lk, Math.min(1, dt * 3.2));
      camera.position.copy(camPos);
      camera.lookAt(look.x, look.y + 1, look.z);
      // Cadrage : placer le personnage dans la moitié d'écran libre (opposée à la carte).
      camera.fov = fov;
      camera.updateMatrixWorld();
      heroHead.set(pos.x, pos.y + 1, pos.z).applyMatrix4(camera.matrixWorldInverse);
      const f = 1 / Math.tan((fov * Math.PI) / 360);
      const ndcX = (heroHead.x * f) / camera.aspect / Math.max(0.01, -heroHead.z);
      const charX = ((ndcX + 1) / 2) * vw;
      const wantX = ArcadeWorld.screenSlot(cur, narrow) * vw;
      const targetOff = charX - wantX;
      // Sur mobile : remonter le personnage dans la bande libre en haut (≈ 22 % de la hauteur).
      let targetOffY = 0;
      if (narrow) {
        const ndcY = (heroHead.y * f) / Math.max(0.01, -heroHead.z);
        targetOffY = ((1 - ndcY) / 2) * vh - 0.22 * vh;
      }
      viewOff = first2 ? targetOff : viewOff + (targetOff - viewOff) * Math.min(1, dt * 8);
      viewOffY = first2 ? targetOffY : viewOffY + (targetOffY - viewOffY) * Math.min(1, dt * 8);
      first2 = false;
      camera.setViewOffset(vw, vh, Math.round(viewOff), Math.round(viewOffY), vw, vh);
      moon.position.set(pos.x + 8, 14, pos.z + 6);
      moon.target.position.copy(pos);
      renderer.render(scene, camera);

      const lvl = Math.round(cur), pct = Math.round((cur / (N - 1)) * 100);
      if (lvl !== lastLvl || pct !== lastPct) {
        lastLvl = lvl;
        lastPct = pct;
        opts.onProgress(lvl, pct);
      }
    };
    loop();
  }
}

export function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}
