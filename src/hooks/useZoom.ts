import { useCallback, useEffect, useRef, useState } from 'react';

const MIN = 0.5, MAX = 2.5;
const clamp = (z: number) => Math.min(MAX, Math.max(MIN, z));

/**
 * Zoom caméra 50 %–250 % : boutons, clavier (+ − 0), Ctrl/⌘ + molette (et pinch trackpad),
 * pinch 2 doigts sur mobile. La molette seule continue de scroller la page.
 * `zoomRef` est lu à chaque frame par la scène, sans re-render React.
 */
export function useZoom() {
  const zoomRef = useRef(1);
  const [pct, setPct] = useState(100);

  const setZoom = useCallback((z: number) => {
    zoomRef.current = clamp(z);
    setPct(Math.round(zoomRef.current * 100));
  }, []);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        setZoom(zoomRef.current * Math.exp(-e.deltaY * 0.01));
      }
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.('input,textarea,[contenteditable]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '+' || e.key === '=') setZoom(zoomRef.current * 1.2);
      else if (e.key === '-' || e.key === '_') setZoom(zoomRef.current / 1.2);
      else if (e.key === '0') setZoom(1);
    };
    let pd = 0, pz = 1;
    const d2 = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const onTS = (e: TouchEvent) => { if (e.touches.length === 2) { pd = d2(e.touches); pz = zoomRef.current; } };
    const onTM = (e: TouchEvent) => {
      if (e.touches.length === 2 && pd) { e.preventDefault(); setZoom((pz * d2(e.touches)) / pd); }
    };
    const onTE = (e: TouchEvent) => { if (e.touches.length < 2) pd = 0; };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onTS, { passive: true });
    window.addEventListener('touchmove', onTM, { passive: false });
    window.addEventListener('touchend', onTE);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', onTS);
      window.removeEventListener('touchmove', onTM);
      window.removeEventListener('touchend', onTE);
    };
  }, [setZoom]);

  return {
    zoomRef,
    pct,
    zoomIn: () => setZoom(zoomRef.current * 1.2),
    zoomOut: () => setZoom(zoomRef.current / 1.2),
    reset: () => setZoom(1),
  };
}
