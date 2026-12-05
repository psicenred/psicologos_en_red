import {
  FORMACION_AREA_SLUGS,
  FORMACION_TIPOS,
  isFormacionAreaSlug,
  isFormacionTipo,
} from '@/lib/formacion/areas';
import { crearSlug } from '@/lib/formacion/slug';

const TIPO_AREA_LABEL: Record<string, string> = {
  diplomado: 'Diplomado',
  curso: 'Curso Virtual',
  taller: 'Taller',
};

function asArray(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    const t = raw.trim();
    if (!t) return [];
    try {
      const parsed = JSON.parse(t);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function normalizeTemario(raw: unknown): unknown[] {
  return asArray(raw)
    .map((item) => {
      if (typeof item === 'string') {
        const titulo = item.trim();
        return titulo ? { titulo } : null;
      }
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const titulo = String(o.titulo ?? o.title ?? o.modulo ?? '').trim();
      if (!titulo) return null;
      const itemsRaw = o.items ?? o.temas;
      const items = Array.isArray(itemsRaw)
        ? itemsRaw.map((x) => String(x).trim()).filter(Boolean)
        : typeof itemsRaw === 'string'
          ? String(itemsRaw)
              .split('\n')
              .map((x) => x.trim())
              .filter(Boolean)
          : [];
      return items.length ? { titulo, items } : { titulo };
    })
    .filter(Boolean);
}

function normalizeDocentes(raw: unknown): unknown[] {
  return asArray(raw)
    .map((item) => {
      if (typeof item === 'string') {
        const nombre = item.trim();
        return nombre ? { nombre } : null;
      }
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const nombre = String(o.nombre ?? o.name ?? '').trim();
      if (!nombre) return null;
      const rol = String(o.rol ?? o.role ?? '').trim();
      const bio = String(o.bio ?? '').trim();
      return {
        nombre,
        ...(rol ? { rol } : {}),
        ...(bio ? { bio } : {}),
      };
    })
    .filter(Boolean);
}

function normalizeFaqs(raw: unknown): unknown[] {
  return asArray(raw)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const pregunta = String(o.pregunta ?? o.question ?? o.q ?? '').trim();
      const respuesta = String(o.respuesta ?? o.answer ?? o.a ?? '').trim();
      if (!pregunta || !respuesta) return null;
      return { pregunta, respuesta };
    })
    .filter(Boolean);
}

export type DiplomadoAdminPayload = {
  titulo: string;
  slug: string;
  area_slug: string;
  tipo: string;
  area: string;
  fecha_inicio: string;
  descripcion_corta: string;
  descripcion_larga: string;
  url_imagen: string;
  mensaje_whatsapp: string | null;
  modalidad: string | null;
  duracion: string | null;
  constancia: string | null;
  inversion_mxn: number | null;
  dirigido_a: string | null;
  temario: unknown[];
  docentes: unknown[];
  faqs: unknown[];
  estado_inscripcion: string | null;
  orden: number;
  activo: boolean;
};

export function parseDiplomadoAdminBody(
  body: Record<string, unknown>,
): { ok: true; data: DiplomadoAdminPayload } | { ok: false; error: string } {
  const titulo = String(body.titulo || '').trim();
  if (!titulo) return { ok: false, error: 'El título es obligatorio' };

  const slugInput = crearSlug(body.slug || titulo);
  if (!slugInput) return { ok: false, error: 'El slug es obligatorio' };

  const area_slug = String(body.area_slug || '').trim();
  if (!isFormacionAreaSlug(area_slug)) {
    return {
      ok: false,
      error: `Área inválida. Usa: ${FORMACION_AREA_SLUGS.join(', ')}`,
    };
  }

  const tipo = String(body.tipo || 'curso').trim().toLowerCase();
  if (!isFormacionTipo(tipo)) {
    return {
      ok: false,
      error: `Tipo inválido. Usa: ${FORMACION_TIPOS.join(', ')}`,
    };
  }

  let inversion_mxn: number | null = null;
  if (body.inversion_mxn !== null && body.inversion_mxn !== undefined && body.inversion_mxn !== '') {
    const n = Number(body.inversion_mxn);
    if (Number.isNaN(n) || n < 0) {
      return { ok: false, error: 'Inversión inválida' };
    }
    inversion_mxn = n;
  }

  const orden = Math.max(0, parseInt(String(body.orden ?? '0'), 10) || 0);
  const activo =
    body.activo !== false && body.activo !== 'false' && body.activo !== 0;

  const estadoRaw = String(body.estado_inscripcion || '').trim().toLowerCase();
  const estado_inscripcion = estadoRaw
    ? ['abierto', 'proximo_inicio', 'cerrado'].includes(estadoRaw)
      ? estadoRaw
      : null
    : null;

  if (estadoRaw && !estado_inscripcion) {
    return {
      ok: false,
      error: 'Estado de inscripción inválido (abierto | proximo_inicio | cerrado)',
    };
  }

  return {
    ok: true,
    data: {
      titulo,
      slug: slugInput,
      area_slug,
      tipo,
      area: TIPO_AREA_LABEL[tipo] || tipo,
      fecha_inicio: String(body.fecha_inicio || '').trim(),
      descripcion_corta: String(body.descripcion_corta || '').trim(),
      descripcion_larga: String(body.descripcion_larga || '').trim(),
      url_imagen: String(body.url_imagen || '').trim(),
      mensaje_whatsapp: String(body.mensaje_whatsapp || '').trim() || null,
      modalidad: String(body.modalidad || '').trim() || null,
      duracion: String(body.duracion || '').trim() || null,
      constancia: String(body.constancia || '').trim() || null,
      inversion_mxn,
      dirigido_a: String(body.dirigido_a || '').trim() || null,
      temario: normalizeTemario(body.temario),
      docentes: normalizeDocentes(body.docentes),
      faqs: normalizeFaqs(body.faqs),
      estado_inscripcion,
      orden,
      activo,
    },
  };
}

export const DIPLOMADO_ADMIN_SELECT = `
  id, area, area_slug, tipo, slug, titulo, fecha_inicio,
  descripcion_corta, descripcion_larga, url_imagen, mensaje_whatsapp,
  modalidad, duracion, constancia, inversion_mxn, dirigido_a,
  temario, docentes, faqs, estado_inscripcion, orden, activo
`;
