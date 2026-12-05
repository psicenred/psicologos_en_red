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

type RouteCtx = { params: Promise<{ id: string }> };

function parseId(idParam: string) {
  const id = parseInt(idParam, 10);
  return Number.isNaN(id) ? null : id;
}

export async function GET(request: Request, { params }: RouteCtx) {
  if (!isDatabaseConfigured()) return databaseUnavailableJson();
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const id = parseId((await params).id);
  if (id == null) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
  }

  try {
    const result = await query(
      `SELECT ${DIPLOMADO_ADMIN_SELECT} FROM diplomados WHERE id = $1`,
      [id],
    );
    if (!result.rows.length) {
      return NextResponse.json({ error: 'Programa no encontrado' }, { status: 404 });
    }
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('GET /api/admin/diplomados/[id]:', error);
    return NextResponse.json(
      { error: 'Error al obtener el programa' },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, { params }: RouteCtx) {
  if (!isDatabaseConfigured()) return databaseUnavailableJson();
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const id = parseId((await params).id);
  if (id == null) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
  }

  try {
    const body = await parseJsonBody<Record<string, unknown>>(request);
    const parsed = parseDiplomadoAdminBody(body);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const d = parsed.data;
    const slug = await slugUnicoDiplomado(d.slug, id);

    const result = await query(
      `UPDATE diplomados SET
         area = $1, area_slug = $2, tipo = $3, slug = $4, titulo = $5,
         fecha_inicio = $6, descripcion_corta = $7, descripcion_larga = $8,
         url_imagen = $9, mensaje_whatsapp = $10, modalidad = $11,
         duracion = $12, constancia = $13, inversion_mxn = $14,
         dirigido_a = $15, temario = $16::jsonb, docentes = $17::jsonb,
         faqs = $18::jsonb, estado_inscripcion = $19, orden = $20, activo = $21
       WHERE id = $22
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
        id,
      ],
    );
    if (!result.rows.length) {
      return NextResponse.json({ error: 'Programa no encontrado' }, { status: 404 });
    }
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('PUT /api/admin/diplomados/[id]:', error);
    return NextResponse.json(
      { error: 'Error al actualizar el programa' },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request, { params }: RouteCtx) {
  if (!isDatabaseConfigured()) return databaseUnavailableJson();
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const id = parseId((await params).id);
  if (id == null) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
  }

  try {
    // Soft-delete: ocultar del sitio público
    const result = await query(
      `UPDATE diplomados SET activo = false WHERE id = $1 RETURNING id`,
      [id],
    );
    if (!result.rows.length) {
      return NextResponse.json({ error: 'Programa no encontrado' }, { status: 404 });
    }
    return NextResponse.json({ success: true, id, activo: false });
  } catch (error) {
    console.error('DELETE /api/admin/diplomados/[id]:', error);
    return NextResponse.json(
      { error: 'Error al desactivar el programa' },
      { status: 500 },
    );
  }
}
