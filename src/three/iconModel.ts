import * as THREE from 'three';

/** Grille 16×16 du visage (d'après « Favicon 3D.html »). Chaque lettre = un matériau. */
const GRID = [
  '................', '....HHHHHHHH....', '...HHHHHHHHHH...', '...HHHHHHHHHH...',
  '...HSSSSSSSSH...', '...SHHSSSSHHS...', '..sSWPSSSSPWSs..', '..sSSSSSSSSSSs..',
  '...SSSSssSSSS...', '...SSSSSSSSSS...', '...SSSMMMMSSS...', '....SSSSSSSS....',
  '......SSSS......', '.CCCCCSSSSCCCCC.', 'CCCCCCCSSCCCCCCC', 'CCCCCCCCCCCCRRCC',
];

/** couleur, profondeur relative du relief */
const PALETTE: Record<string, [number, number]> = {
  H: [0x151112, 1.3], S: [0x6b4230, 0.9], s: [0x4a2c1f, 0.7], W: [0xf4efe6, 1.0],
  P: [0x0c0a0a, 1.0], M: [0x2a1712, 0.95], C: [0xeee8d8, 0.7], R: [0xc8312b, 0.85],
};

/** Construit le modèle 3D de l'icône : tuile arrondie + pixels en relief (instanciés). */
export function buildIconModel(): THREE.Group {
  const U = 0.1;
  const group = new THREE.Group();

  // Tuile bleu marine arrondie
  const w = 16 * U + 0.24, r = 0.3, h = w / 2;
  const s = new THREE.Shape();
  s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r); s.quadraticCurveTo(h, h, h - r, h); s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r); s.lineTo(-h, -h + r); s.quadraticCurveTo(-h, -h, -h + r, -h);
  const tile = new THREE.Mesh(
    new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 10 }),
    new THREE.MeshStandardMaterial({ color: 0x1d2638, roughness: 0.45 }),
  );
  tile.position.z = -0.28;
  group.add(tile);

  // Pixels : un InstancedMesh par couleur
  const box = new THREE.BoxGeometry(U, U, U);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  for (const [ch, [color, depth]] of Object.entries(PALETTE)) {
    const cells: [number, number][] = [];
    GRID.forEach((row, j) => [...row].forEach((c, i) => { if (c === ch) cells.push([i, j]); }));
    if (!cells.length) continue;
    const im = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ color, roughness: 0.55 }), cells.length);
    const d = depth * U;
    cells.forEach(([i, j], k) => {
      p.set((i - 7.5) * U, (7.5 - j) * U, d / 2);
      sc.set(1, 1, depth);
      im.setMatrixAt(k, m4.compose(p, q, sc));
    });
    group.add(im);
  }
  return group;
}
