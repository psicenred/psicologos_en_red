'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { fetchJsonArray } from '@/lib/fetch-api';
import type { FormacionAreaSlug } from '@/lib/formacion/areas';
import type { DiplomadoPrograma } from '@/lib/formacion/types';

type TipoFilter = 'todos' | 'diplomado' | 'curso' | 'taller';

function tipoBadge(tipo: string | null | undefined, t: (k: string) => string) {
  const key = (tipo || '').toLowerCase();
  if (key === 'diplomado') return t('tipoDiplomado');
  if (key === 'taller') return t('tipoTaller');
  return t('tipoCurso');
}

function statusLabel(p: DiplomadoPrograma, t: (k: string, v?: { date: string }) => string) {
  if (p.estado_inscripcion === 'abierto') return t('statusOpen');
  const fecha = (p.fecha_inicio || '').trim();
  if (fecha) return t('statusUpcoming', { date: fecha });
  return t('statusOpen');
}

export function AreaProgramasClient({ area }: { area: FormacionAreaSlug }) {
  const t = useTranslations('formacionContinua');
  const [items, setItems] = useState<DiplomadoPrograma[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [tipo, setTipo] = useState<TipoFilter>('todos');
  const [modalidad, setModalidad] = useState('todas');

  useEffect(() => {
    setLoading(true);
    fetchJsonArray<DiplomadoPrograma>(
      `/api/diplomados?area=${encodeURIComponent(area)}`,
    ).then(({ data, error }) => {
      setItems(data);
      setLoadError(error);
      setLoading(false);
    });
  }, [area]);

  const modalidades = useMemo(() => {
    const set = new Set<string>();
    items.forEach((p) => {
      const m = (p.modalidad || '').trim();
      if (m) set.add(m);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((p) => {
      if (tipo !== 'todos' && (p.tipo || '').toLowerCase() !== tipo) return false;
      if (modalidad !== 'todas') {
        if ((p.modalidad || '').trim().toLowerCase() !== modalidad.toLowerCase()) {
          return false;
        }
      }
      return true;
    });
  }, [items, tipo, modalidad]);

  const tipoFilters: { id: TipoFilter; label: string }[] = [
    { id: 'todos', label: t('filterAll') },
    { id: 'diplomado', label: t('filterDiplomados') },
    { id: 'curso', label: t('filterCursos') },
    { id: 'taller', label: t('filterTalleres') },
  ];

  return (
    <div className="fc-area-programs">
      <div className="fc-filters">
        <div className="fc-filter-pills" role="tablist" aria-label={t('filterTypeLabel')}>
          {tipoFilters.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={tipo === f.id}
              className={`fc-filter-pill${tipo === f.id ? ' is-active' : ''}`}
              onClick={() => setTipo(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <label className="fc-filter-select-wrap">
          <span className="fc-filter-select-label">{t('filterModalidad')}</span>
          <select
            className="fc-filter-select"
            value={modalidad}
            onChange={(e) => setModalidad(e.target.value)}
          >
            <option value="todas">{t('filterModalidadAll')}</option>
            {modalidades.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loadError ? (
        <p className="fc-area-empty">{t('programsError')}</p>
      ) : null}

      {loading ? (
        <p className="fc-area-loading">{t('programsLoading')}</p>
      ) : filtered.length === 0 ? (
        <div className="fc-area-empty-block">
          <p className="fc-area-empty">{t('programsEmpty')}</p>
          <Link href="/contacto" className="fc-btn fc-btn-primary">
            {t('contactCta')}
          </Link>
        </div>
      ) : (
        <div className="fc-program-grid">
          {filtered.map((p) => {
            const slug = (p.slug || String(p.id)).trim();
            const href = `/formacion-continua/${area}/${slug}`;
            return (
              <article key={p.id} className="fc-program-card">
                <div
                  className="fc-program-card-banner"
                  style={
                    p.url_imagen
                      ? { backgroundImage: `url('${p.url_imagen}')` }
                      : undefined
                  }
                  aria-hidden="true"
                />
                <div className="fc-program-card-body">
                  <span className="fc-program-badge">{tipoBadge(p.tipo, t)}</span>
                  <h3 className="fc-program-title">{p.titulo}</h3>
                  <ul className="fc-program-meta">
                    <li>
                      <span>{t('metaDuracion')}</span>
                      <strong>{p.duracion?.trim() || '—'}</strong>
                    </li>
                    <li>
                      <span>{t('metaModalidad')}</span>
                      <strong>{p.modalidad?.trim() || '—'}</strong>
                    </li>
                    <li>
                      <span>{t('metaConstancia')}</span>
                      <strong>{p.constancia?.trim() || t('metaConstanciaDefault')}</strong>
                    </li>
                  </ul>
                  <p className="fc-program-status">{statusLabel(p, t)}</p>
                  <Link href={href} className="fc-program-link">
                    {t('viewDetail')}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
