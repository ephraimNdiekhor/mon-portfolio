import { useCallback, useState } from 'react';
import { Scene } from './components/Scene';
import { Hud } from './components/Hud';
import { DotNav } from './components/DotNav';
import { ZoomControl } from './components/ZoomControl';
import { CrtOverlay } from './components/CrtOverlay';
import { Hero } from './sections/Hero';
import { Internship, Licence, Master1, Master2, SideQuests, Skills } from './sections/Levels';
import { Contact } from './sections/Contact';
import { useZoom } from './hooks/useZoom';
import { useReducedMotion } from './hooks/useReducedMotion';
import type { CameraMode } from './three/ArcadeWorld';

/** Préférences : ?camera=iso et ?crt=1 dans l'URL. */
const params = new URLSearchParams(window.location.search);
const cameraMode: CameraMode = params.get('camera') === 'iso' ? 'Isométrique' : 'Suivi';
const crt = params.get('crt') === '1';

export default function App() {
  const [hud, setHud] = useState({ level: 0, percent: 0 });
  const zoom = useZoom();
  const reducedMotion = useReducedMotion();
  const onProgress = useCallback((level: number, percent: number) => setHud({ level, percent }), []);

  return (
    <>
      <Scene zoomRef={zoom.zoomRef} cameraMode={cameraMode} reducedMotion={reducedMotion} onProgress={onProgress} />
      {crt && <CrtOverlay />}
      <Hud level={hud.level} percent={hud.percent} reducedMotion={reducedMotion} />
      <DotNav level={hud.level} />
      <ZoomControl pct={zoom.pct} onIn={zoom.zoomIn} onOut={zoom.zoomOut} onReset={zoom.reset} />
      <main>
        <Hero />
        <Licence />
        <Internship />
        <Master1 />
        <Master2 />
        <Skills />
        <SideQuests />
        <Contact />
      </main>
    </>
  );
}
