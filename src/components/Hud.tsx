import { levelNames } from '../content';
import { Icon3D } from './Icon3D';

interface Props { level: number; percent: number; reducedMotion?: boolean; }

function levelLabel(level: number) {
  if (level === 0) return 'P1';
  if (level === levelNames.length - 1) return 'FIN';
  return `LVL 0${Math.min(level, 4)}`;
}

export function Hud({ level, percent, reducedMotion }: Props) {
  return (
    <header className="hud">
      <a href="#lvl-0" className="hud-logo"><Icon3D reducedMotion={reducedMotion} /><b>EPHRAIM<span>.EXE</span></b></a>
      <div className="hud-center">
        <span className="hud-lvl">{levelLabel(level)}</span>
        <div className="xp" role="progressbar" aria-label="Progression" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <div style={{ width: `${percent}%` }} />
        </div>
        <span className="hud-name">{levelNames[level]}</span>
      </div>
      <div className="hud-hearts" aria-hidden="true">♥ ♥ ♥</div>
    </header>
  );
}
