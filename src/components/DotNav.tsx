import { levelNames } from '../content';
import { goToLevel } from '../hooks/scrollProgress';

export function DotNav({ level }: { level: number }) {
  return (
    <nav className="dots" aria-label="Niveaux">
      {levelNames.map((label, i) => (
        <button
          key={label}
          type="button"
          title={label}
          aria-label={`Aller au niveau ${label}`}
          aria-current={i === level ? 'step' : undefined}
          className={i <= level ? 'on' : undefined}
          onClick={() => goToLevel(i)}
        />
      ))}
    </nav>
  );
}
