import * as THREE from 'three';

type MatFactory = (color: number, o?: THREE.MeshStandardMaterialParameters) => THREE.MeshStandardMaterial;

export interface Character {
  root: THREE.Group;
  body: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  eyes: THREE.Group;
  thighs: THREE.Group[];
  knees: THREE.Group[];
  shoulders: THREE.Group[];
  elbows: THREE.Group[];
  shadowBlob: THREE.Mesh;
}

/**
 * Personnage voxel articulé (≈1.85 unités), d'après reference/character-model.html :
 * polo crème + logo rouge, jean, baskets blanches.
 */
export function buildCharacter(std: MatFactory): Character {
  const M = {
    skin: std(0x5a3626, { roughness: 0.6 }),
    hair: std(0x151112, { roughness: 0.95 }),
    polo: std(0xeee8d8),
    red: std(0xc8312b, { roughness: 0.6 }),
    denim: std(0x1d2638, { roughness: 0.9 }),
    shoe: std(0xe9e9e6, { roughness: 0.7 }),
    sole: std(0x2a2a2a, { roughness: 0.9 }),
    eye: std(0xf4efe6, { roughness: 0.4 }),
    pupil: std(0x0c0a0a, { roughness: 0.3 }),
  };
  const BOX = new THREE.BoxGeometry(1, 1, 1);
  const V = (parent: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const me = new THREE.Mesh(BOX, m);
    me.scale.set(w, h, d);
    me.position.set(x, y, z);
    me.castShadow = true;
    parent.add(me);
    return me;
  };

  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const thighs: THREE.Group[] = [], knees: THREE.Group[] = [], shoulders: THREE.Group[] = [], elbows: THREE.Group[] = [];

  // Jambes : hanche → genou
  for (const s of [-1, 1]) {
    const th = new THREE.Group();
    th.position.set(s * 0.1, 0.895, 0);
    body.add(th);
    thighs.push(th);
    V(th, M.denim, 0.15, 0.44, 0.17, 0, -0.21, 0);
    const kn = new THREE.Group();
    kn.position.y = -0.42;
    th.add(kn);
    knees.push(kn);
    V(kn, M.denim, 0.145, 0.4, 0.16, 0, -0.19, 0);
    V(kn, M.shoe, 0.14, 0.07, 0.27, 0, -0.44, 0.04);
    V(kn, M.sole, 0.15, 0.025, 0.29, 0, -0.4625, 0.04);
  }
  V(body, M.denim, 0.36, 0.14, 0.2, 0, 0.86, 0);

  // Torse (polo)
  const torso = new THREE.Group();
  torso.position.y = 0.92;
  body.add(torso);
  V(torso, M.polo, 0.42, 0.56, 0.24, 0, 0.28, 0);
  V(torso, M.polo, 0.43, 0.04, 0.25, 0, 0.02, 0);
  V(torso, M.polo, 0.05, 0.13, 0.012, 0, 0.48, 0.126);
  for (let i = 0; i < 2; i++) V(torso, M.eye, 0.018, 0.018, 0.01, 0, 0.51 - i * 0.06, 0.137);
  V(torso, M.red, 0.045, 0.022, 0.01, 0.085, 0.47, 0.125);
  V(torso, M.sole, 0.055, 0.03, 0.006, 0.14, 0.465, 0.122);
  V(torso, M.polo, 0.2, 0.06, 0.04, 0, 0.58, -0.07);
  V(torso, M.polo, 0.06, 0.05, 0.12, -0.08, 0.57, 0.03).rotation.z = 0.3;
  V(torso, M.polo, 0.06, 0.05, 0.12, 0.08, 0.57, 0.03).rotation.z = -0.3;

  // Bras : épaule → coude
  for (const s of [-1, 1]) {
    const sh = new THREE.Group();
    sh.position.set(s * 0.27, 0.52, 0);
    sh.rotation.z = s * 0.1;
    torso.add(sh);
    shoulders.push(sh);
    V(sh, M.polo, 0.15, 0.2, 0.18, 0, -0.08, 0);
    V(sh, M.polo, 0.155, 0.025, 0.185, 0, -0.18, 0);
    V(sh, M.skin, 0.09, 0.18, 0.1, 0, -0.27, 0);
    const eb = new THREE.Group();
    eb.position.y = -0.35;
    sh.add(eb);
    elbows.push(eb);
    V(eb, M.skin, 0.085, 0.27, 0.095, 0, -0.14, 0);
    V(eb, M.skin, 0.08, 0.11, 0.1, 0, -0.33, 0.005);
  }
  V(torso, M.skin, 0.1, 0.08, 0.1, 0, 0.61, 0);

  // Tête
  const head = new THREE.Group();
  head.position.y = 0.77;
  torso.add(head);
  V(head, M.skin, 0.22, 0.26, 0.24, 0, 0, 0);
  V(head, M.skin, 0.18, 0.04, 0.2, 0, -0.14, 0.005);
  V(head, M.hair, 0.234, 0.05, 0.254, 0, 0.142, -0.002);
  V(head, M.hair, 0.234, 0.14, 0.03, 0, 0.08, -0.115);
  V(head, M.hair, 0.012, 0.09, 0.2, -0.114, 0.095, -0.02);
  V(head, M.hair, 0.012, 0.09, 0.2, 0.114, 0.095, -0.02);
  V(head, M.hair, 0.22, 0.03, 0.012, 0, 0.115, 0.121);
  const eyes = new THREE.Group();
  eyes.position.y = 0.02;
  head.add(eyes);
  for (const s of [-1, 1]) {
    V(eyes, M.eye, 0.045, 0.022, 0.006, s * 0.05, 0, 0.122);
    V(eyes, M.pupil, 0.02, 0.022, 0.006, s * 0.05, 0, 0.126);
    V(head, M.hair, 0.05, 0.012, 0.006, s * 0.05, 0.05, 0.122);
    V(head, M.skin, 0.02, 0.06, 0.04, s * 0.12, 0, 0);
  }
  V(head, M.skin, 0.04, 0.05, 0.03, 0, -0.02, 0.13);
  V(head, M.sole, 0.06, 0.01, 0.006, 0, -0.075, 0.122);

  const shadowBlob = new THREE.Mesh(
    new THREE.CircleGeometry(0.4, 16),
    new THREE.MeshBasicMaterial({ color: 0x8b6cff, transparent: true, opacity: 0.18 }),
  );
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.02;
  root.add(shadowBlob);

  return { root, body, torso, head, eyes, thighs, knees, shoulders, elbows, shadowBlob };
}
