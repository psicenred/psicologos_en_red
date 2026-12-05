import type { ReactNode } from 'react';

export type SortDir = 'asc' | 'desc';
export type SortState = { key: string; dir: SortDir };

function compareSortValues(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0;
  if (a == null || a === '') return 1;
  if (b == null || b === '') return -1;

  if (typeof a === 'boolean' && typeof b === 'boolean') {
    return Number(a) - Number(b);
  }

  const na = typeof a === 'number' ? a : Number(a);
  const nb = typeof b === 'number' ? b : Number(b);
  if (!Number.isNaN(na) && !Number.isNaN(nb) && String(a).trim() !== '' && String(b).trim() !== '') {
    // Evitar tratar teléfonos/ids con formato raro: solo si ambos son numéricos "puros"
    const aNumLike = /^-?\d+(\.\d+)?$/.test(String(a).trim());
    const bNumLike = /^-?\d+(\.\d+)?$/.test(String(b).trim());
    if (aNumLike && bNumLike) return na - nb;
  }

  return String(a).localeCompare(String(b), 'es', {
    sensitivity: 'base',
    numeric: true,
  });
}

export function sortAdminRows<T>(
  rows: T[],
  sort: SortState | null,
  getValue: (row: T, key: string) => unknown,
): T[] {
  if (!sort) return rows;
  const { key, dir } = sort;
  return [...rows].sort((ra, rb) => {
    const cmp = compareSortValues(getValue(ra, key), getValue(rb, key));
    return dir === 'asc' ? cmp : -cmp;
  });
}

export function nextAdminSort(current: SortState | null, key: string): SortState {
  if (current?.key === key) {
    return { key, dir: current.dir === 'asc' ? 'desc' : 'asc' };
  }
  return { key, dir: 'asc' };
}

export function SortableTh({
  label,
  columnKey,
  sort,
  onSort,
  title,
}: {
  label: ReactNode;
  columnKey: string;
  sort: SortState | null;
  onSort: (key: string) => void;
  title?: string;
}) {
  const active = sort?.key === columnKey;
  const arrow = !active ? '↕' : sort.dir === 'asc' ? '↑' : '↓';
  return (
    <th title={title}>
      <button
        type="button"
        className={`admin-sort-th${active ? ' is-active' : ''}`}
        onClick={() => onSort(columnKey)}
        aria-label={`Ordenar por ${typeof label === 'string' ? label : columnKey}`}
      >
        <span>{label}</span>
        <span className="admin-sort-arrow" aria-hidden="true">
          {arrow}
        </span>
      </button>
    </th>
  );
}

export function estadoBadgeClass(estado: string): string {
  const e = (estado || '').toLowerCase();
  if (e === 'confirmada') return 'badge-confirmada';
  if (e === 'pendiente') return 'badge-pendiente';
  if (e === 'cancelada') return 'badge-cancelada';
  if (e === 'realizada') return 'badge-realizada';
  if (e === 'no realizada') return 'badge-no-realizada';
  return 'badge-pendiente';
}

export function formatFecha(fecha: string | Date | null | undefined): string {
  if (fecha == null || fecha === '') return '—';

  if (fecha instanceof Date) {
    if (Number.isNaN(fecha.getTime())) return '—';
    const y = fecha.getUTCFullYear();
    const m = String(fecha.getUTCMonth() + 1).padStart(2, '0');
    const d = String(fecha.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  const s = String(fecha).trim();
  const isoDate = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoDate) return isoDate[1];

  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getUTCFullYear();
    const m = String(parsed.getUTCMonth() + 1).padStart(2, '0');
    const d = String(parsed.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  return s.slice(0, 10);
}

export function formatHora(hora: string | null | undefined): string {
  if (!hora) return '—';
  return String(hora).slice(0, 5);
}

/** Extrae YYYY-MM-DD de Date, ISO o string de fecha (evita String(Date) → "Tue Feb 17"). */
function toYmd(value: string | Date | null | undefined): string | null {
  if (value == null || value === '') return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    const y = value.getUTCFullYear();
    const m = String(value.getUTCMonth() + 1).padStart(2, '0');
    const d = String(value.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const s = String(value).trim();
  const iso = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  return null;
}

export function diasSinCita(
  ultimaCita: string | Date | null | undefined,
  citasFuturas: number | string | null | undefined,
): string {
  const futuras = parseInt(String(citasFuturas ?? 0), 10) || 0;
  if (futuras > 0) return '0';
  const ymd = toYmd(ultimaCita);
  if (!ymd) return '—';

  const [y, m, d] = ymd.split('-').map((n) => parseInt(n, 10));
  if (!y || !m || !d) return '—';

  const ultimaUtc = Date.UTC(y, m - 1, d);
  const now = new Date();
  const hoyUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.floor((hoyUtc - ultimaUtc) / (1000 * 60 * 60 * 24));
  return String(Math.max(0, diff));
}

export type CarteraItem = {
  id: number;
  nombre: string;
  con_cita: number;
  en_seguimiento: number;
  en_riesgo: number;
};

export function CarteraChart({ items }: { items: CarteraItem[] }) {
  if (!items.length) {
    return <p style={{ textAlign: 'center', color: '#888' }}>No hay datos disponibles</p>;
  }

  return (
    <div className="cartera-chart">
      {items.map((psi) => {
        const conCita = psi.con_cita || 0;
        const enSeguimiento = psi.en_seguimiento || 0;
        const enRiesgo = psi.en_riesgo || 0;
        const total = conCita + enSeguimiento + enRiesgo;

        if (total === 0) {
          return (
            <div key={psi.id} className="cartera-row">
              <div className="cartera-nombre" title={psi.nombre}>
                {psi.nombre}
              </div>
              <div className="cartera-bar-empty">Sin pacientes</div>
              <div className="cartera-total">0</div>
            </div>
          );
        }

        const pctConCita = (conCita / total) * 100;
        const pctSeguimiento = (enSeguimiento / total) * 100;
        const pctRiesgo = (enRiesgo / total) * 100;

        return (
          <div key={psi.id} className="cartera-row">
            <div className="cartera-nombre" title={psi.nombre}>
              {psi.nombre}
            </div>
            <div className="cartera-bar-wrap">
              {conCita > 0 ? (
                <div
                  style={{
                    width: `${pctConCita}%`,
                    background: '#27ae60',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}
                  title={`Con cita: ${conCita}`}
                >
                  {pctConCita > 10 ? conCita : ''}
                </div>
              ) : null}
              {enSeguimiento > 0 ? (
                <div
                  style={{
                    width: `${pctSeguimiento}%`,
                    background: '#f1c40f',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#333',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}
                  title={`En seguimiento: ${enSeguimiento}`}
                >
                  {pctSeguimiento > 10 ? enSeguimiento : ''}
                </div>
              ) : null}
              {enRiesgo > 0 ? (
                <div
                  style={{
                    width: `${pctRiesgo}%`,
                    background: '#e74c3c',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}
                  title={`En riesgo: ${enRiesgo}`}
                >
                  {pctRiesgo > 10 ? enRiesgo : ''}
                </div>
              ) : null}
            </div>
            <div className="cartera-total">{total} pac.</div>
          </div>
        );
      })}
    </div>
  );
}
