import { isDatabaseConfigured, query } from '@/lib/db';
import type { FormacionAreaSlug } from '@/lib/formacion/areas';
import type { DiplomadoPrograma } from '@/lib/formacion/types';

const SELECT_COLS = `
  id, area, area_slug, tipo, slug, titulo, fecha_inicio,
  descripcion_corta, descripcion_larga, url_imagen, mensaje_whatsapp,
  modalidad, duracion, constancia, inversion_mxn, estado_inscripcion,
  dirigido_a, temario, docentes, faqs, orden
`;

export async function getProgramaBySlug(
  area: FormacionAreaSlug,
  slug: string,
): Promise<DiplomadoPrograma | null> {
  if (!isDatabaseConfigured()) return null;
  const cleanSlug = slug.trim();
  if (!cleanSlug) return null;

  try {
    const result = await query(
      `SELECT ${SELECT_COLS}
       FROM diplomados
       WHERE activo = true
         AND slug = $1
         AND area_slug = $2
       LIMIT 1`,
      [cleanSlug, area],
    );
    return (result.rows[0] as DiplomadoPrograma) || null;
  } catch (error) {
    const msg = (error as Error).message || '';
    if (
      msg.includes('area_slug') ||
      msg.includes('slug') ||
      msg.includes('does not exist')
    ) {
      return null;
    }
    console.error('getProgramaBySlug:', error);
    return null;
  }
}
