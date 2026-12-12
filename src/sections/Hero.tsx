import { profile } from '../content';
import { goToLevel } from '../hooks/scrollProgress';

export function Hero() {
  return (
    <section id="lvl-0" data-lvl={0} className="lvl hero">
      <div className="hero-inner">
        <span className="eyebrow">{profile.eyebrow}</span>
        <h1>{profile.firstName}<br />{profile.lastName}</h1>
        <p className="hero-sub">{profile.subtitle}</p>
        <p className="hero-text">{profile.summary}</p>
        <div className="ctas">
          <a href="#lvl-1" className="btn-primary" onClick={(e) => { e.preventDefault(); goToLevel(1); }}>▶ PRESS START</a>
          <a href={profile.cv} className="btn-ghost" download="CV-Ephraim-Borseta.pdf">CV PDF ↓</a>
          <a href={profile.github} className="btn-ghost" target="_blank" rel="noreferrer">GitHub ↗</a>
        </div>
        <span className="scroll-hint">SCROLL ↓ POUR AVANCER</span>
      </div>
    </section>
  );
}
