/**
 * Convertit la position de scroll en progression (0 → nombre de niveaux − 1).
 * Les centres des sections sont mis en cache et recalculés au resize
 * et toutes les 90 lectures (le contenu peut changer de hauteur avec les polices).
 */
let centers: number[] = [];
let frames = 0;

export function measureSections() {
  const secs = Array.from(document.querySelectorAll<HTMLElement>('[data-lvl]'));
  centers = secs.map((s) => s.offsetTop + s.offsetHeight / 2);
  if (centers.length) centers[0] = Math.min(centers[0], window.innerHeight / 2);
}

export function scrollTarget(): number {
  if (!centers.length || ++frames % 90 === 0) measureSections();
  const c = centers;
  if (!c.length) return 0;
  const y = window.scrollY + window.innerHeight / 2;
  if (y <= c[0]) return 0;
  for (let i = 0; i < c.length - 1; i++) if (y < c[i + 1]) return i + (y - c[i]) / (c[i + 1] - c[i]);
  return c.length - 1;
}

/** Scroll fluide pour centrer la section `i` dans le viewport. */
export function goToLevel(i: number) {
  const s = document.querySelector<HTMLElement>(`[data-lvl="${i}"]`);
  if (!s) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({
    top: i === 0 ? 0 : s.offsetTop + s.offsetHeight / 2 - window.innerHeight / 2,
    behavior: reduced ? 'auto' : 'smooth',
  });
}

if (typeof window !== 'undefined') window.addEventListener('resize', measureSections);
