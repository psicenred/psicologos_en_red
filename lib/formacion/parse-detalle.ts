import type { DocenteItem, FaqItem, TemarioModulo } from '@/lib/formacion/types';

function asRecord(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : null;
}

export function parseTemario(raw: unknown): TemarioModulo[] {
  if (!raw) return [];
  if (typeof raw === 'string') {
    const t = raw.trim();
    return t ? [{ titulo: t }] : [];
  }
  if (!Array.isArray(raw)) return [];

  return raw
    .map((item): TemarioModulo | null => {
      if (typeof item === 'string') {
        const t = item.trim();
        return t ? { titulo: t } : null;
      }
      const o = asRecord(item);
      if (!o) return null;
      const titulo = String(
        o.titulo ?? o.title ?? o.modulo ?? o.nombre ?? '',
      ).trim();
      if (!titulo) return null;
      const itemsRaw = o.items ?? o.temas ?? o.topics;
      const items = Array.isArray(itemsRaw)
        ? itemsRaw.map((x) => String(x).trim()).filter(Boolean)
        : undefined;
      return { titulo, items };
    })
    .filter((x): x is TemarioModulo => Boolean(x));
}

export function parseDocentes(raw: unknown): DocenteItem[] {
  if (!raw) return [];
  if (!Array.isArray(raw)) return [];

  return raw
    .map((item): DocenteItem | null => {
      if (typeof item === 'string') {
        const nombre = item.trim();
        return nombre ? { nombre } : null;
      }
      const o = asRecord(item);
      if (!o) return null;
      const nombre = String(o.nombre ?? o.name ?? '').trim();
      if (!nombre) return null;
      const rol = String(o.rol ?? o.role ?? o.cargo ?? '').trim() || undefined;
      const bio = String(o.bio ?? o.descripcion ?? '').trim() || undefined;
      return { nombre, rol, bio };
    })
    .filter((x): x is DocenteItem => Boolean(x));
}

export function parseFaqs(raw: unknown): FaqItem[] {
  if (!raw) return [];
  if (!Array.isArray(raw)) return [];

  return raw
    .map((item): FaqItem | null => {
      const o = asRecord(item);
      if (!o) return null;
      const pregunta = String(
        o.pregunta ?? o.question ?? o.q ?? '',
      ).trim();
      const respuesta = String(
        o.respuesta ?? o.answer ?? o.a ?? '',
      ).trim();
      if (!pregunta || !respuesta) return null;
      return { pregunta, respuesta };
    })
    .filter((x): x is FaqItem => Boolean(x));
}
