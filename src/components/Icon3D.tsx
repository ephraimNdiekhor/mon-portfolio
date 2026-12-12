import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildIconModel } from '../three/iconModel';
import { webglAvailable } from '../three/ArcadeWorld';

interface Props { size?: number; reducedMotion?: boolean; }

/** Icône 3D voxel qui pivote doucement (logo du HUD). Repli : favicon PNG. */
export function Icon3D({ size = 34, reducedMotion = false }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const ok = useRef(webglAvailable());

  useEffect(() => {
    const el = ref.current;
    if (!el || !ok.current) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.setSize(size, size);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
    camera.position.set(0, 0, 4.2);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2450, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(2, 3, 4);
    scene.add(key);
    const model = buildIconModel();
    scene.add(model);

    let raf = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      const s = t / 1000;
      model.rotation.y = reducedMotion ? -0.35 : Math.sin(s * 0.9) * 0.6;
      model.rotation.x = reducedMotion ? 0.12 : Math.sin(s * 0.6) * 0.12;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (m.material as THREE.Material | undefined)?.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [size, reducedMotion]);

  if (!ok.current) return <img src="./favicon-32x32.png" width={size} height={size} alt="" style={{ imageRendering: 'pixelated' }} />;
  return <span ref={ref} className="icon3d" style={{ width: size, height: size }} aria-hidden="true" />;
}
