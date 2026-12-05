/**
 * Red de nodos del hero (Formación Continua).
 * SVG decorativo, responsive, viewBox 585×568.
 */
export function NetworkIllustration({ className }: { className?: string }) {
  const rosa = 'var(--fc-rosa, #ed87af)';
  const rosaNodo = 'var(--fc-rosa-nodo, #e08ab0)';
  const guinda = 'var(--fc-guinda, #8b3a5c)';
  const linea = 'var(--fc-linea-red, #c9a5b8)';
  const anilloClaro = 'var(--fc-anillo-claro, #f0c4d6)';

  /* Satélites: [cx, cy, r, fill, animClass] */
  const satellites = [
    { cx: 141, cy: 108, r: 14, fill: rosaNodo, cls: 'fc-net-node-a' },
    { cx: 504, cy: 93, r: 17, fill: rosaNodo, cls: 'fc-net-node-b' },
    { cx: 66, cy: 267, r: 10, fill: rosaNodo, cls: 'fc-net-node-c' },
    { cx: 557, cy: 260, r: 13, fill: rosaNodo, cls: 'fc-net-node-d' },
    { cx: 126, cy: 457, r: 15, fill: guinda, cls: 'fc-net-node-e' },
    { cx: 285, cy: 373, r: 13, fill: rosaNodo, cls: 'fc-net-node-f' },
    { cx: 474, cy: 441, r: 14, fill: rosaNodo, cls: 'fc-net-node-g' },
  ] as const;

  /* Contorno poligonal en el orden indicado */
  const polygonOrder = [0, 1, 3, 6, 5, 4, 2, 0] as const;

  const center = { cx: 300, cy: 250 };

  return (
    <svg
      className={className}
      viewBox="0 0 585 568"
      width="100%"
      height="auto"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      role="presentation"
      focusable="false"
    >
      {/* Disco de fondo (halo) */}
      <circle
        className="fc-net-halo"
        cx="300"
        cy="280"
        r="255"
        fill="#ffffff"
        fillOpacity="0.65"
      />

      {/* Anillo medio */}
      <circle
        cx="300"
        cy="280"
        r="165"
        fill="none"
        stroke={anilloClaro}
        strokeWidth="1"
      />

      {/* Contorno poligonal + radios al centro */}
      <g stroke={linea} strokeWidth="1.5" strokeLinecap="round">
        {polygonOrder.slice(0, -1).map((fromIdx, i) => {
          const toIdx = polygonOrder[i + 1]!;
          const a = satellites[fromIdx]!;
          const b = satellites[toIdx]!;
          return (
            <line
              key={`poly-${i}`}
              x1={a.cx}
              y1={a.cy}
              x2={b.cx}
              y2={b.cy}
            />
          );
        })}
        {/* Centro → arriba derecha, derecha, centro abajo */}
        <line x1={center.cx} y1={center.cy} x2={504} y2={93} />
        <line x1={center.cx} y1={center.cy} x2={557} y2={260} />
        <line x1={center.cx} y1={center.cy} x2={285} y2={373} />
      </g>

      {/* Anillo fino alrededor del nodo central */}
      <circle
        cx={center.cx}
        cy={center.cy}
        r="50"
        fill="none"
        stroke={guinda}
        strokeOpacity="0.35"
        strokeWidth="1.25"
      />

      {/* Nodo central */}
      <circle
        className="fc-net-node fc-net-node-center"
        cx={center.cx}
        cy={center.cy}
        r="30"
        fill={guinda}
      />

      {satellites.map((n) => (
        <circle
          key={n.cls}
          className={`fc-net-node ${n.cls}`}
          cx={n.cx}
          cy={n.cy}
          r={n.r}
          fill={n.fill}
        />
      ))}
    </svg>
  );
}
