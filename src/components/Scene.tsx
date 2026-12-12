import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { ArcadeWorld, webglAvailable, type CameraMode } from '../three/ArcadeWorld';
import { scrollTarget } from '../hooks/scrollProgress';

interface Props {
  zoomRef: MutableRefObject<number>;
  cameraMode: CameraMode;
  reducedMotion: boolean;
  onProgress: (level: number, percent: number) => void;
}

/** Monte le monde three.js en fond plein écran (z-index 0). */
export function Scene({ zoomRef, cameraMode, reducedMotion, onProgress }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef(cameraMode);
  const cbRef = useRef(onProgress);
  modeRef.current = cameraMode;
  cbRef.current = onProgress;
  const [supported] = useState(webglAvailable);

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !supported) return;
    let world: ArcadeWorld | null = null;
    let cancelled = false;
    // Attendre la police pixel pour les libellés des checkpoints (canvas).
    document.fonts.load('16px "Press Start 2P"').catch(() => undefined).finally(() => {
      if (cancelled) return;
      world = new ArcadeWorld(el, {
        getTarget: scrollTarget,
        onProgress: (l, p) => cbRef.current(l, p),
        getZoom: () => zoomRef.current,
        getCameraMode: () => modeRef.current,
        reducedMotion,
      });
    });
    return () => {
      cancelled = true;
      world?.dispose();
    };
  }, [supported, reducedMotion, zoomRef]);

  if (!supported) return <div className="scene-fallback" aria-hidden="true" />;
  return <div ref={mountRef} className="scene" aria-hidden="true" />;
}
