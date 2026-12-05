import { NextResponse } from 'next/server';
import { databaseUnavailableJson } from '@/lib/auth/api';
import { isDatabaseConfigured, query } from '@/lib/db';
import {
  isFormacionAreaSlug,
  isFormacionTipo,
} from '@/lib/formacion/areas';

const SELECT_COLS = `
  id, area, area_slug, tipo, slug, titulo, fecha_inicio,
  descripcion_corta, descripcion_larga, url_imagen, mensaje_whatsapp,
  modalidad, duracion, constancia, inversion_mxn, estado_inscripcion,
  dirigido_a, temario, docentes, faqs, orden
`;

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) return databaseUnavailableJson();

  try {
    const { searchParams } = new URL(request.url);
    const area = (searchParams.get('area') || '').trim();
    const tipo = (searchParams.get('tipo') || '').trim().toLowerCase();
    const modalidad = (searchParams.get('modalidad') || '').trim();
    const slug = (searchParams.get('slug') || '').trim();

    const clauses = ['activo = true'];
    const params: unknown[] = [];

    if (slug) {
      params.push(slug);
      clauses.push(`slug = $${params.length}`);
    }

    if (area && isFormacionAreaSlug(area)) {
      params.push(area);
      clauses.push(`area_slug = $${params.length}`);
    }

    if (tipo && isFormacionTipo(tipo)) {
      params.push(tipo);
      clauses.push(`tipo = $${params.length}`);
    }

    if (modalidad) {
      params.push(modalidad);
      clauses.push(`LOWER(TRIM(modalidad)) = LOWER(TRIM($${params.length}))`);
    }

    const result = await query(
      `SELECT ${SELECT_COLS}
       FROM diplomados
       WHERE ${clauses.join(' AND ')}
       ORDER BY orden ASC, id ASC`,
      params,
    );

    // Si faltan columnas nuevas (migración pendiente), fallback legacy
    return NextResponse.json(result.rows);
  } catch (error) {
    const msg = (error as Error).message || '';
    if (
      msg.includes('area_slug') ||
      msg.includes('tipo') ||
      msg.includes('slug') ||
      msg.includes('does not exist')
    ) {
      try {
        const result = await query(
          `SELECT id, area, titulo, fecha_inicio, descripcion_corta, descripcion_larga,
                  url_imagen, mensaje_whatsapp, orden
           FROM diplomados
           WHERE activo = true
           ORDER BY orden ASC, id ASC`,
        );
        return NextResponse.json(result.rows);
      } catch (e2) {
        console.error('GET /api/diplomados fallback:', e2);
      }
    }
    console.error('GET /api/diplomados:', error);
    return NextResponse.json(
      { error: 'Error al cargar diplomados' },
      { status: 500 },
    );
  }
}
