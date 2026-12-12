import type { Project } from '../content';

export function Chips({ items, filled = false }: { items: string[]; filled?: boolean }) {
  return (
    <div className="chips">
      {items.map((it) => <span key={it} className={filled ? 'chip filled' : 'chip'}>{it}</span>)}
    </div>
  );
}

export function ProjectCard({ p }: { p: Project }) {
  return (
    <article className="project">
      {p.badge ? (
        <div className="project-head"><b>{p.title}</b><span className="badge">{p.badge}</span></div>
      ) : (
        <b>{p.title}</b>
      )}
      <span className="project-desc">{p.description}</span>
      <span className="project-stack">{p.stack.join(' · ')}</span>
    </article>
  );
}

interface LevelProps {
  lvl: number;
  side: 'left' | 'right';
  minHeight?: string;
  className?: string;
  children: React.ReactNode;
}

/** Section de niveau : liée au checkpoint 3D `lvl` via data-lvl. */
export function Level({ lvl, side, minHeight, className = '', children }: LevelProps) {
  return (
    <section id={`lvl-${lvl}`} data-lvl={lvl} className={`lvl ${side} ${className}`} style={minHeight ? { minHeight } : undefined}>
      {children}
    </section>
  );
}
