import { levelNames } from '../content';

interface Props { level: number; percent: number; }

function levelLabel(level: number) {
  if (level === 0) return 'P1';
  if (level === levelNames.length - 1) return 'FIN';
  return `LVL 0${Math.min(level, 4)}`;
}

export function Hud({ level, percent }: Props) {
  return (
    <header className="hud">
      <a href="#lvl-0" className="hud-logo">EPHRAIM<span>.EXE</span></a>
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
