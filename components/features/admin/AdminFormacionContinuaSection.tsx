'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiErrorMessage } from '@/lib/fetch-api';
import { FORMACION_AREA_SLUGS, FORMACION_TIPOS } from '@/lib/formacion/areas';
import { crearSlug } from '@/lib/blog/helpers';

const SERVER_BACKED_QUERY = {
  staleTime: Infinity,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
} as const;

type TemarioRow = { titulo: string; itemsText: string };
type DocenteRow = { nombre: string; rol: string; bio: string };
type FaqRow = { pregunta: string; respuesta: string };

type ProgramaListItem = {
  id: number;
  titulo: string;
  slug: string | null;
  area_slug: string | null;
  tipo: string | null;
  activo: boolean;
  orden: number;
};

type ProgramaForm = {
  titulo: string;
  slug: string;
  area_slug: string;
  tipo: string;
  fecha_inicio: string;
  descripcion_corta: string;
  descripcion_larga: string;
  dirigido_a: string;
  url_imagen: string;
  mensaje_whatsapp: string;
  modalidad: string;
  duracion: string;
  constancia: string;
  inversion_mxn: string;
  estado_inscripcion: string;
  orden: string;
  activo: boolean;
  temario: TemarioRow[];
  docentes: DocenteRow[];
  faqs: FaqRow[];
};

const AREA_LABELS: Record<string, string> = {
  psicologia: 'Psicología',
  educacion: 'Educación',
  empresas: 'Empresas',
  'maternidad-y-crianza': 'Maternidad y Crianza',
};

function emptyForm(): ProgramaForm {
  return {
    titulo: '',
    slug: '',
    area_slug: 'psicologia',
    tipo: 'curso',
    fecha_inicio: '',
    descripcion_corta: '',
    descripcion_larga: '',
    dirigido_a: '',
    url_imagen: '',
    mensaje_whatsapp: '',
    modalidad: 'En línea',
    duracion: '',
    constancia: 'Con valor curricular',
    inversion_mxn: '',
    estado_inscripcion: 'abierto',
    orden: '0',
    activo: true,
    temario: [],
    docentes: [],
    faqs: [],
  };
}

function temarioFromApi(raw: unknown): TemarioRow[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === 'string') {
        return { titulo: item, itemsText: '' };
      }
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const titulo = String(o.titulo ?? o.title ?? o.modulo ?? '').trim();
      if (!titulo) return null;
      const items = Array.isArray(o.items)
        ? o.items.map((x) => String(x)).join('\n')
        : '';
      return { titulo, itemsText: items };
    })
    .filter((x): x is TemarioRow => Boolean(x));
}

function docentesFromApi(raw: unknown): DocenteRow[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === 'string') {
        return { nombre: item, rol: '', bio: '' };
      }
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const nombre = String(o.nombre ?? o.name ?? '').trim();
      if (!nombre) return null;
      return {
        nombre,
        rol: String(o.rol ?? o.role ?? ''),
        bio: String(o.bio ?? ''),
      };
    })
    .filter((x): x is DocenteRow => Boolean(x));
}

function faqsFromApi(raw: unknown): FaqRow[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const pregunta = String(o.pregunta ?? o.question ?? '').trim();
      const respuesta = String(o.respuesta ?? o.answer ?? '').trim();
      if (!pregunta) return null;
      return { pregunta, respuesta };
    })
    .filter((x): x is FaqRow => Boolean(x));
}

function formFromApi(data: Record<string, unknown>): ProgramaForm {
  return {
    titulo: String(data.titulo || ''),
    slug: String(data.slug || ''),
    area_slug: String(data.area_slug || 'psicologia'),
    tipo: String(data.tipo || 'curso'),
    fecha_inicio: String(data.fecha_inicio || ''),
    descripcion_corta: String(data.descripcion_corta || ''),
    descripcion_larga: String(data.descripcion_larga || ''),
    dirigido_a: String(data.dirigido_a || ''),
    url_imagen: String(data.url_imagen || ''),
    mensaje_whatsapp: String(data.mensaje_whatsapp || ''),
    modalidad: String(data.modalidad || ''),
    duracion: String(data.duracion || ''),
    constancia: String(data.constancia || ''),
    inversion_mxn:
      data.inversion_mxn == null || data.inversion_mxn === ''
        ? ''
        : String(data.inversion_mxn),
    estado_inscripcion: String(data.estado_inscripcion || 'abierto'),
    orden: String(data.orden ?? '0'),
    activo: data.activo !== false,
    temario: temarioFromApi(data.temario),
    docentes: docentesFromApi(data.docentes),
    faqs: faqsFromApi(data.faqs),
  };
}

function payloadFromForm(form: ProgramaForm) {
  return {
    ...form,
    orden: parseInt(form.orden, 10) || 0,
    inversion_mxn: form.inversion_mxn.trim() === '' ? null : form.inversion_mxn,
    temario: form.temario
      .filter((m) => m.titulo.trim())
      .map((m) => ({
        titulo: m.titulo.trim(),
        items: m.itemsText
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean),
      })),
    docentes: form.docentes
      .filter((d) => d.nombre.trim())
      .map((d) => ({
        nombre: d.nombre.trim(),
        rol: d.rol.trim(),
        bio: d.bio.trim(),
      })),
    faqs: form.faqs
      .filter((f) => f.pregunta.trim() && f.respuesta.trim())
      .map((f) => ({
        pregunta: f.pregunta.trim(),
        respuesta: f.respuesta.trim(),
      })),
  };
}

async function fetchAdminList(url: string) {
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<ProgramaListItem[]>;
}

export function AdminFormacionContinuaSection() {
  const qc = useQueryClient();
  const [editId, setEditId] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState<ProgramaForm>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [slugManual, setSlugManual] = useState(false);

  const {
    data: programas = [],
    isLoading,
    isError,
    error: loadError,
  } = useQuery({
    queryKey: ['admin-diplomados'],
    queryFn: () => fetchAdminList('/api/admin/diplomados'),
    ...SERVER_BACKED_QUERY,
  });

  useEffect(() => {
    if (editId && editId !== 'new') {
      fetch(`/api/admin/diplomados/${editId}`, { credentials: 'include' })
        .then(async (r) => {
          const data = await r.json();
          if (!r.ok) throw new Error(data.error || 'Error al cargar');
          setForm(formFromApi(data));
          setSlugManual(true);
          setError('');
        })
        .catch((e) => setError(apiErrorMessage(e)));
    }
  }, [editId]);

  function patch(fields: Partial<ProgramaForm>) {
    setForm((f) => ({ ...f, ...fields }));
  }

  function onTituloChange(titulo: string) {
    setForm((f) => ({
      ...f,
      titulo,
      slug: slugManual ? f.slug : crearSlug(titulo),
    }));
  }

  async function guardar() {
    setSaving(true);
    setError('');
    try {
      const payload = payloadFromForm(form);
      const isNew = editId === 'new' || editId == null;
      const url = isNew ? '/api/admin/diplomados' : `/api/admin/diplomados/${editId}`;
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Error al guardar');
        return;
      }
      qc.invalidateQueries({ queryKey: ['admin-diplomados'] });
      setEditId(data.id);
      setForm(formFromApi(data));
      setSlugManual(true);
    } finally {
      setSaving(false);
    }
  }

  async function desactivar(id: number) {
    if (!confirm('¿Desactivar este programa? Dejará de verse en el sitio público.')) {
      return;
    }
    await fetch(`/api/admin/diplomados/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    qc.invalidateQueries({ queryKey: ['admin-diplomados'] });
    if (editId === id) {
      setEditId(null);
      setForm(emptyForm());
      setSlugManual(false);
    }
  }

  const editing = editId !== null;

  return (
    <section id="formacion-continua" className="admin-section active">
      <div className="admin-table-container">
        <div className="admin-table-header">
          <h2>🎓 Formación Continua</h2>
        </div>
        <p style={{ margin: '0 0 14px', color: '#666', fontSize: '0.9rem' }}>
          Crea y edita programas (cursos, diplomados y talleres). Los cambios se reflejan en la
          página pública de Formación Continua.
        </p>

        <div className="blog-admin-actions" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className="blog-admin-btn secondary"
            onClick={() => {
              setEditId('new');
              setForm(emptyForm());
              setSlugManual(false);
              setError('');
            }}
          >
            + Nuevo programa
          </button>
          {editing ? (
            <button
              type="button"
              className="blog-admin-btn secondary"
              onClick={() => {
                setEditId(null);
                setForm(emptyForm());
                setSlugManual(false);
                setError('');
              }}
            >
              Cerrar formulario
            </button>
          ) : null}
        </div>

        {editing ? (
          <>
            <div className="blog-admin-form-grid">
              <div className="full">
                <label style={labelStyle}>Título *</label>
                <input
                  className="blog-admin-input"
                  value={form.titulo}
                  onChange={(e) => onTituloChange(e.target.value)}
                  placeholder="Ej. Trauma en la infancia"
                />
              </div>
              <div>
                <label style={labelStyle}>Slug (URL)</label>
                <input
                  className="blog-admin-input"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugManual(true);
                    patch({ slug: e.target.value });
                  }}
                  placeholder="trauma-en-la-infancia"
                />
              </div>
              <div>
                <label style={labelStyle}>Área *</label>
                <select
                  className="blog-admin-input"
                  value={form.area_slug}
                  onChange={(e) => patch({ area_slug: e.target.value })}
                >
                  {FORMACION_AREA_SLUGS.map((s) => (
                    <option key={s} value={s}>
                      {AREA_LABELS[s] || s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Tipo *</label>
                <select
                  className="blog-admin-input"
                  value={form.tipo}
                  onChange={(e) => patch({ tipo: e.target.value })}
                >
                  {FORMACION_TIPOS.map((t) => (
                    <option key={t} value={t}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Inicio</label>
                <input
                  className="blog-admin-input"
                  value={form.fecha_inicio}
                  onChange={(e) => patch({ fecha_inicio: e.target.value })}
                  placeholder="15/03/2026 o texto libre"
                />
              </div>
              <div>
                <label style={labelStyle}>Estado inscripción</label>
                <select
                  className="blog-admin-input"
                  value={form.estado_inscripcion}
                  onChange={(e) => patch({ estado_inscripcion: e.target.value })}
                >
                  <option value="abierto">Inscripciones abiertas</option>
                  <option value="proximo_inicio">Próximo inicio</option>
                  <option value="cerrado">Cerrado</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Modalidad</label>
                <input
                  className="blog-admin-input"
                  value={form.modalidad}
                  onChange={(e) => patch({ modalidad: e.target.value })}
                />
              </div>
              <div>
                <label style={labelStyle}>Duración</label>
                <input
                  className="blog-admin-input"
                  value={form.duracion}
                  onChange={(e) => patch({ duracion: e.target.value })}
                  placeholder="8 semanas"
                />
              </div>
              <div>
                <label style={labelStyle}>Constancia</label>
                <input
                  className="blog-admin-input"
                  value={form.constancia}
                  onChange={(e) => patch({ constancia: e.target.value })}
                />
              </div>
              <div>
                <label style={labelStyle}>Inversión (MXN)</label>
                <input
                  className="blog-admin-input"
                  type="number"
                  min={0}
                  step={1}
                  value={form.inversion_mxn}
                  onChange={(e) => patch({ inversion_mxn: e.target.value })}
                  placeholder="4500"
                />
              </div>
              <div>
                <label style={labelStyle}>Orden</label>
                <input
                  className="blog-admin-input"
                  type="number"
                  value={form.orden}
                  onChange={(e) => patch({ orden: e.target.value })}
                />
              </div>
              <div>
                <label style={labelStyle}>Activo en el sitio</label>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    minHeight: 42,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.activo}
                    onChange={(e) => patch({ activo: e.target.checked })}
                  />
                  Visible públicamente
                </label>
              </div>
              <div className="full">
                <label style={labelStyle}>Descripción corta</label>
                <textarea
                  className="blog-admin-textarea"
                  rows={3}
                  value={form.descripcion_corta}
                  onChange={(e) => patch({ descripcion_corta: e.target.value })}
                />
              </div>
              <div className="full">
                <label style={labelStyle}>Descripción larga</label>
                <textarea
                  className="blog-admin-textarea"
                  rows={6}
                  value={form.descripcion_larga}
                  onChange={(e) => patch({ descripcion_larga: e.target.value })}
                />
              </div>
              <div className="full">
                <label style={labelStyle}>¿A quién va dirigido?</label>
                <textarea
                  className="blog-admin-textarea"
                  rows={3}
                  value={form.dirigido_a}
                  onChange={(e) => patch({ dirigido_a: e.target.value })}
                />
              </div>
              <div className="full">
                <label style={labelStyle}>URL de imagen</label>
                <input
                  className="blog-admin-input"
                  value={form.url_imagen}
                  onChange={(e) => patch({ url_imagen: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div className="full">
                <label style={labelStyle}>Mensaje WhatsApp (Inscribirme)</label>
                <input
                  className="blog-admin-input"
                  value={form.mensaje_whatsapp}
                  onChange={(e) => patch({ mensaje_whatsapp: e.target.value })}
                  placeholder="Hola! Deseo inscribirme al programa: ..."
                />
              </div>
            </div>

            <RepeatableBlock
              title="Temario"
              emptyLabel="Sin módulos aún"
              onAdd={() =>
                patch({
                  temario: [...form.temario, { titulo: '', itemsText: '' }],
                })
              }
            >
              {form.temario.map((mod, idx) => (
                <div key={idx} style={cardStyle}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <input
                      className="blog-admin-input"
                      style={{ flex: 1 }}
                      value={mod.titulo}
                      placeholder={`Módulo ${idx + 1}`}
                      onChange={(e) => {
                        const next = [...form.temario];
                        next[idx] = { ...mod, titulo: e.target.value };
                        patch({ temario: next });
                      }}
                    />
                    <button
                      type="button"
                      className="blog-admin-btn danger"
                      style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                      onClick={() =>
                        patch({
                          temario: form.temario.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      Quitar
                    </button>
                  </div>
                  <textarea
                    className="blog-admin-textarea"
                    rows={3}
                    value={mod.itemsText}
                    placeholder="Un tema por línea (opcional)"
                    onChange={(e) => {
                      const next = [...form.temario];
                      next[idx] = { ...mod, itemsText: e.target.value };
                      patch({ temario: next });
                    }}
                  />
                </div>
              ))}
            </RepeatableBlock>

            <RepeatableBlock
              title="Docentes"
              emptyLabel="Sin docentes aún"
              onAdd={() =>
                patch({
                  docentes: [
                    ...form.docentes,
                    { nombre: '', rol: '', bio: '' },
                  ],
                })
              }
            >
              {form.docentes.map((doc, idx) => (
                <div key={idx} style={cardStyle}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <input
                      className="blog-admin-input"
                      style={{ flex: 1 }}
                      value={doc.nombre}
                      placeholder="Nombre"
                      onChange={(e) => {
                        const next = [...form.docentes];
                        next[idx] = { ...doc, nombre: e.target.value };
                        patch({ docentes: next });
                      }}
                    />
                    <button
                      type="button"
                      className="blog-admin-btn danger"
                      style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                      onClick={() =>
                        patch({
                          docentes: form.docentes.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      Quitar
                    </button>
                  </div>
                  <input
                    className="blog-admin-input"
                    style={{ marginBottom: 8 }}
                    value={doc.rol}
                    placeholder="Rol / cargo"
                    onChange={(e) => {
                      const next = [...form.docentes];
                      next[idx] = { ...doc, rol: e.target.value };
                      patch({ docentes: next });
                    }}
                  />
                  <textarea
                    className="blog-admin-textarea"
                    rows={2}
                    value={doc.bio}
                    placeholder="Bio breve (opcional)"
                    onChange={(e) => {
                      const next = [...form.docentes];
                      next[idx] = { ...doc, bio: e.target.value };
                      patch({ docentes: next });
                    }}
                  />
                </div>
              ))}
            </RepeatableBlock>

            <RepeatableBlock
              title="Preguntas frecuentes"
              emptyLabel="Sin FAQs aún"
              onAdd={() =>
                patch({
                  faqs: [...form.faqs, { pregunta: '', respuesta: '' }],
                })
              }
            >
              {form.faqs.map((faq, idx) => (
                <div key={idx} style={cardStyle}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <input
                      className="blog-admin-input"
                      style={{ flex: 1 }}
                      value={faq.pregunta}
                      placeholder="Pregunta"
                      onChange={(e) => {
                        const next = [...form.faqs];
                        next[idx] = { ...faq, pregunta: e.target.value };
                        patch({ faqs: next });
                      }}
                    />
                    <button
                      type="button"
                      className="blog-admin-btn danger"
                      style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                      onClick={() =>
                        patch({ faqs: form.faqs.filter((_, i) => i !== idx) })
                      }
                    >
                      Quitar
                    </button>
                  </div>
                  <textarea
                    className="blog-admin-textarea"
                    rows={3}
                    value={faq.respuesta}
                    placeholder="Respuesta"
                    onChange={(e) => {
                      const next = [...form.faqs];
                      next[idx] = { ...faq, respuesta: e.target.value };
                      patch({ faqs: next });
                    }}
                  />
                </div>
              ))}
            </RepeatableBlock>

            {error ? (
              <p style={{ color: '#c0392b', fontSize: '0.9rem' }}>{error}</p>
            ) : null}

            <div className="blog-admin-actions">
              <button
                type="button"
                className="blog-admin-btn primary"
                disabled={saving}
                onClick={guardar}
              >
                {saving ? 'Guardando…' : '💾 Guardar programa'}
              </button>
            </div>
          </>
        ) : null}
      </div>

      <div className="admin-table-container">
        <div className="admin-table-header">
          <h2>Programas guardados</h2>
        </div>
        {isLoading ? (
          <p style={{ color: '#888' }}>Cargando programas…</p>
        ) : isError ? (
          <p style={{ color: '#c0392b' }}>{apiErrorMessage(loadError)}</p>
        ) : null}
        <table>
          <thead>
            <tr>
              <th>Título</th>
              <th>Área</th>
              <th>Tipo</th>
              <th>Estado</th>
              <th>Orden</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {programas.map((p) => (
              <tr key={p.id}>
                <td>
                  <button
                    type="button"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--primario-rosa)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      padding: 0,
                    }}
                    onClick={() => setEditId(p.id)}
                  >
                    {p.titulo}
                  </button>
                </td>
                <td>
                  {AREA_LABELS[p.area_slug || ''] || p.area_slug || '—'}
                </td>
                <td>{p.tipo || '—'}</td>
                <td>{p.activo ? '✅ Activo' : '⏸ Inactivo'}</td>
                <td>{p.orden}</td>
                <td>
                  <button
                    type="button"
                    className="blog-admin-btn secondary"
                    style={{ padding: '6px 10px', fontSize: '0.8rem', marginRight: 6 }}
                    onClick={() => setEditId(p.id)}
                  >
                    Editar
                  </button>
                  {p.activo ? (
                    <button
                      type="button"
                      className="blog-admin-btn danger"
                      style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                      onClick={() => desactivar(p.id)}
                    >
                      Desactivar
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
            {programas.length === 0 && !isLoading && !isError ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center' }}>
                  Sin programas
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const labelStyle: CSSProperties = {
  display: 'block',
  marginBottom: 6,
  fontWeight: 600,
};

const cardStyle: CSSProperties = {
  border: '1px solid #e8d5c4',
  borderRadius: 10,
  padding: 12,
  marginBottom: 10,
  background: '#fff',
};

function RepeatableBlock({
  title,
  emptyLabel,
  onAdd,
  children,
}: {
  title: string;
  emptyLabel: string;
  onAdd: () => void;
  children: ReactNode;
}) {
  const childArray = Array.isArray(children) ? children : [children];
  const hasItems = childArray.filter(Boolean).length > 0;

  return (
    <div style={{ marginTop: 22 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 10,
        }}
      >
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{title}</h3>
        <button
          type="button"
          className="blog-admin-btn secondary"
          style={{ padding: '6px 12px', fontSize: '0.85rem' }}
          onClick={onAdd}
        >
          + Agregar
        </button>
      </div>
      {!hasItems ? (
        <p style={{ color: '#888', fontSize: '0.9rem', margin: '0 0 8px' }}>
          {emptyLabel}
        </p>
      ) : null}
      {children}
    </div>
  );
}
