import { NextResponse } from 'next/server';
import {
  DIPLOMADO_ADMIN_SELECT,
  parseDiplomadoAdminBody,
} from '@/lib/formacion/admin-payload';
import { slugUnicoDiplomado } from '@/lib/formacion/slug';
import {
  databaseUnavailableJson,
  parseJsonBody,
  requireAdmin,
} from '@/lib/auth/api';
import { isDatabaseConfigured, query } from '@/lib/db';

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) return databaseUnavailableJson();
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const result = await query(
      `SELECT ${DIPLOMADO_ADMIN_SELECT}
       FROM diplomados
       ORDER BY orden ASC, id ASC`,
    );
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('GET /api/admin/diplomados:', error);
    return NextResponse.json(
      { error: 'Error al listar programas' },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) return databaseUnavailableJson();
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await parseJsonBody<Record<string, unknown>>(request);
    const parsed = parseDiplomadoAdminBody(body);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const d = parsed.data;
    const slug = await slugUnicoDiplomado(d.slug, null);

    const result = await query(
      `INSERT INTO diplomados (
         area, area_slug, tipo, slug, titulo, fecha_inicio,
         descripcion_corta, descripcion_larga, url_imagen, mensaje_whatsapp,
         modalidad, duracion, constancia, inversion_mxn, dirigido_a,
         temario, docentes, faqs, estado_inscripcion, orden, activo
       ) VALUES (
         $1,$2,$3,$4,$5,$6,
         $7,$8,$9,$10,
         $11,$12,$13,$14,$15,
         $16::jsonb,$17::jsonb,$18::jsonb,$19,$20,$21
       )
       RETURNING ${DIPLOMADO_ADMIN_SELECT}`,
      [
        d.area,
        d.area_slug,
        d.tipo,
        slug,
        d.titulo,
        d.fecha_inicio,
        d.descripcion_corta,
        d.descripcion_larga,
        d.url_imagen,
        d.mensaje_whatsapp,
        d.modalidad,
        d.duracion,
        d.constancia,
        d.inversion_mxn,
        d.dirigido_a,
        JSON.stringify(d.temario),
        JSON.stringify(d.docentes),
        JSON.stringify(d.faqs),
        d.estado_inscripcion,
        d.orden,
        d.activo,
      ],
    );
    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/diplomados:', error);
    return NextResponse.json(
      { error: 'Error al crear el programa' },
      { status: 500 },
    );
  }
}
