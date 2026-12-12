interface Props { pct: number; onIn: () => void; onOut: () => void; onReset: () => void; }

export function ZoomControl({ pct, onIn, onOut, onReset }: Props) {
  return (
    <div className="zoom" role="group" aria-label="Zoom caméra">
      <button type="button" className="step" title="Dézoomer (−)" aria-label="Dézoomer" onClick={onOut}>−</button>
      <button type="button" className="pct" title="Réinitialiser (0)" aria-label={`Zoom ${pct} %, réinitialiser`} onClick={onReset}>{pct}%</button>
      <button type="button" className="step" title="Zoomer (+)" aria-label="Zoomer" onClick={onIn}>+</button>
    </div>
  );
}
