/**
 * Convertit la position de scroll en progression (0 → nombre de niveaux − 1).
 * Les centres des sections sont mis en cache et recalculés au resize
 * et toutes les 90 lectures (le contenu peut changer de hauteur avec les polices).
 */
let centers: number[] = [];

/** Sur mobile, <main> est un conteneur de scroll sous la bande du personnage ; sinon la fenêtre. */
function scroller(): { top: number; height: number; el: HTMLElement | null } {
  const main = document.querySelector('main');
  if (main && getComputedStyle(main).overflowY === 'auto') {
    return { top: main.scrollTop, height: main.clientHeight, el: main };
  }
  return { top: window.scrollY, height: window.innerHeight, el: null };
}
let frames = 0;

export function measureSections() {
  const secs = Array.from(document.querySelectorAll<HTMLElement>('[data-lvl]'));
  centers = secs.map((s) => s.offsetTop + s.offsetHeight / 2);
  if (centers.length) centers[0] = Math.min(centers[0], scroller().height / 2);
}

export function scrollTarget(): number {
  if (!centers.length || ++frames % 90 === 0) measureSections();
  const c = centers;
  if (!c.length) return 0;
  const sc = scroller();
  const y = sc.top + sc.height / 2;
  if (y <= c[0]) return 0;
  for (let i = 0; i < c.length - 1; i++) if (y < c[i + 1]) return i + (y - c[i]) / (c[i + 1] - c[i]);
  return c.length - 1;
}

/** Scroll fluide pour centrer la section `i` dans le viewport. */
export function goToLevel(i: number) {
  const s = document.querySelector<HTMLElement>(`[data-lvl="${i}"]`);
  if (!s) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sc = scroller();
  const top = i === 0 ? 0 : s.offsetTop + s.offsetHeight / 2 - sc.height / 2;
  (sc.el ?? window).scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
}

if (typeof window !== 'undefined') window.addEventListener('resize', measureSections);
