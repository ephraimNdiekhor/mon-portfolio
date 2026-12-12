import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildIconModel } from '../three/iconModel';
import { webglAvailable } from '../three/ArcadeWorld';

interface Props { size?: number; reducedMotion?: boolean; }

const FRAMES = 48;

/**
 * Pré-calcule l'icône 3D en une série d'images (une oscillation complète),
 * puis libère immédiatement le contexte WebGL. L'animation tourne ensuite en 2D :
 * aucun second contexte WebGL permanent, donc pas de perte de contexte au scroll.
 */
function renderFrames(px: number): HTMLCanvasElement[] {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(px, px, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.set(0, 0, 4.2);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2450, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(2, 3, 4);
  scene.add(key);
  const model = buildIconModel();
  scene.add(model);

  const frames: HTMLCanvasElement[] = [];
  for (let i = 0; i < FRAMES; i++) {
    const a = (i / FRAMES) * Math.PI * 2;
    model.rotation.y = Math.sin(a) * 0.6;
    model.rotation.x = Math.sin(a * 2) * 0.08;
    renderer.render(scene, camera);
    const c = document.createElement('canvas');
    c.width = c.height = px;
    c.getContext('2d')!.drawImage(renderer.domElement, 0, 0);
    frames.push(c);
  }

  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    (m.material as THREE.Material | undefined)?.dispose?.();
  });
  renderer.dispose();
  renderer.forceContextLoss();
  return frames;
}

/** Logo du HUD : icône voxel qui pivote doucement. Repli : favicon PNG. */
export function Icon3D({ size = 34, reducedMotion = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(() => !webglAvailable());

  useEffect(() => {
    const cv = ref.current;
    if (!cv || failed) return;
    const px = Math.round(size * Math.min(2, window.devicePixelRatio || 1));
    let frames: HTMLCanvasElement[];
    try {
      frames = renderFrames(px);
    } catch {
      setFailed(true);
      return;
    }
    cv.width = cv.height = px;
    const ctx = cv.getContext('2d')!;
    const draw = (i: number) => { ctx.clearRect(0, 0, px, px); ctx.drawImage(frames[i], 0, 0); };

    if (reducedMotion) { draw(Math.round(FRAMES * 0.75)); return; }
    let raf = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      draw(Math.floor((((t / 1000) * 0.9) / (Math.PI * 2)) * FRAMES) % FRAMES);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [size, reducedMotion, failed]);

  if (failed) {
    return <img src="./favicon-32x32.png" width={size} height={size} alt="" style={{ imageRendering: 'pixelated' }} />;
  }
  return <canvas ref={ref} className="icon3d" style={{ width: size, height: size }} aria-hidden="true" />;
}
