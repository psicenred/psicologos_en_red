import { getBaseUrl } from '@/lib/config';
import { query } from '@/lib/db';
import { sendMail } from '@/lib/email';
import { enviarWhatsapp } from '@/lib/whatsapp';
import { ZONA_HORARIA_DEFECTO } from '@/lib/citas/availability';
import { SQL_CITA_INSTANT_C, sqlCitaInstant } from '@/lib/citas/cita-timing';
import {
  htmlRecordatorioPostCitaDia15,
  htmlRecordatorioPostCitaDia30,
  htmlRecordatorioPostCitaDia60,
} from '@/lib/citas/email-templates';
import {
  waRecordatorioPostCitaDia15,
  waRecordatorioPostCitaDia30,
  waRecordatorioPostCitaDia60,
} from '@/lib/citas/whatsapp-templates';
import { enviarCorreosRecordatorioCita } from '@/lib/citas/emails';

export async function ejecutarRecordatoriosCitas(): Promise<{
  enviados: number;
}> {
  const nowIso = new Date().toISOString();
  let enviados = 0;

  try {
    let res;
    let usoFechaHoraUtc = true;
    try {
      res = await query(`
        SELECT c.id, c.paciente_id, c.psicologo_id, c.fecha, c.hora,
               (${SQL_CITA_INSTANT_C})::timestamptz::text AS fecha_hora_utc
        FROM citas c
        WHERE c.estado IN ('pendiente', 'confirmada')
          AND c.recordatorio_enviado_at IS NULL
          AND (${SQL_CITA_INSTANT_C}) > NOW()
          AND (${SQL_CITA_INSTANT_C}) - NOW() <= INTERVAL '35 minutes'
          AND (${SQL_CITA_INSTANT_C}) - NOW() >= INTERVAL '25 minutes'
      `);
    } catch (qErr) {
      const msg = (qErr as Error).message || '';
      if (
        msg.includes('fecha_hora_utc') ||
        msg.includes('does not exist')
      ) {
        usoFechaHoraUtc = false;
        res = await query(
          `
          SELECT c.id, c.paciente_id, c.psicologo_id, c.fecha, c.hora, c.fecha_hora_utc
          FROM citas c
          WHERE c.estado IN ('pendiente', 'confirmada')
            AND c.recordatorio_enviado_at IS NULL
            AND ((c.fecha + c.hora) AT TIME ZONE COALESCE(NULLIF(TRIM(c.zona_horaria), ''), $1)) > NOW()
            AND ((c.fecha + c.hora) AT TIME ZONE COALESCE(NULLIF(TRIM(c.zona_horaria), ''), $1)) - NOW() <= INTERVAL '35 minutes'
            AND ((c.fecha + c.hora) AT TIME ZONE COALESCE(NULLIF(TRIM(c.zona_horaria), ''), $1)) - NOW() >= INTERVAL '25 minutes'
        `,
          [ZONA_HORARIA_DEFECTO],
        );
      } else {
        throw qErr;
      }
    }

    console.log(
      '[Recordatorios]',
      nowIso,
      'fecha_hora_utc=',
      usoFechaHoraUtc,
      '→ citas=',
      res.rows.length,
    );

    for (const row of res.rows) {
      const r = row as {
        id: number;
        paciente_id: number;
        psicologo_id: number;
        fecha: unknown;
        hora: unknown;
        fecha_hora_utc?: string | Date | null;
      };
      const fecha_hora_utc =
        r.fecha_hora_utc instanceof Date
          ? r.fecha_hora_utc.toISOString()
          : r.fecha_hora_utc
            ? String(r.fecha_hora_utc)
            : null;
      try {
        await enviarCorreosRecordatorioCita(
          r.paciente_id,
          r.psicologo_id,
          r.fecha,
          r.hora,
          fecha_hora_utc,
        );
        await query(
          'UPDATE citas SET recordatorio_enviado_at = NOW() WHERE id = $1',
          [r.id],
        );
        enviados++;
      } catch (e) {
        console.error('Error recordatorio cita', r.id, (e as Error).message);
      }
    }
  } catch (e) {
    console.error('Error en job recordatorios:', (e as Error).message);
  }

  return { enviados };
}

async function asegurarSecuenciaRecordatorioPostCita(): Promise<void> {
  try {
    await query('CREATE SEQUENCE IF NOT EXISTS recordatorio_post_cita_id_seq');
    await query(
      `ALTER TABLE recordatorio_post_cita ALTER COLUMN id SET DEFAULT nextval('recordatorio_post_cita_id_seq'::regclass)`,
    );
  } catch (e) {
    const msg = (e as Error).message || '';
    if (!msg.includes('does not exist')) {
      console.error('Recordatorio post-cita init:', msg);
    }
  }
}

/**
 * Recordatorios 15/30/60 días desde la última cita realizada.
 * - Última realizada por FECHA/HORA (no MAX(id)).
 * - No envía si hay cita futura pendiente/confirmada.
 * - Un solo correo/WhatsApp por ejecución (hito más alto pendiente).
 */
export async function ejecutarRecordatoriosPostCita(): Promise<{
  enviados: number;
}> {
  await asegurarSecuenciaRecordatorioPostCita();
  const enlaceLogin = getBaseUrl() + '/perfil';
  let enviados = 0;

  try {
    const res = await query(`
      SELECT c.paciente_id, c.id AS cita_id, c.fecha,
             (CURRENT_DATE - c.fecha)::int AS dias_desde
      FROM citas c
      INNER JOIN (
        SELECT DISTINCT ON (paciente_id) id
        FROM citas
        WHERE estado = 'realizada' AND paciente_id IS NOT NULL
        ORDER BY paciente_id, fecha DESC, hora DESC NULLS LAST, id DESC
      ) u ON c.id = u.id
      WHERE c.estado = 'realizada'
        AND (CURRENT_DATE - c.fecha) >= 15
        AND NOT EXISTS (
          SELECT 1 FROM citas c2
          WHERE c2.paciente_id = c.paciente_id
            AND c2.estado IN ('pendiente', 'confirmada')
            AND (
              c2.fecha >= CURRENT_DATE
              OR ${sqlCitaInstant('c2')} > NOW()
            )
        )
    `);

    for (const row of res.rows) {
      const r = row as {
        paciente_id: number;
        cita_id: number;
        fecha: Date | string;
        dias_desde: number | string;
      };
      const diasDesde = parseInt(String(r.dias_desde), 10);
      if (!Number.isFinite(diasDesde) || diasDesde < 15) continue;

      const userRow = await query(
        'SELECT nombre, email, telefono FROM usuarios WHERE id = $1',
        [r.paciente_id],
      );
      const usuario = userRow.rows[0] as
        | { nombre?: string; email?: string; telefono?: string | null }
        | undefined;
      if (!usuario?.email && !usuario?.telefono) continue;

      const nombre = (usuario.nombre || '').trim() || 'querido paciente';
      const primerNombre = nombre.split(' ')[0] || nombre;

      let rec = await query(
        'SELECT enviado_dia_15_at, enviado_dia_30_at, enviado_dia_60_at FROM recordatorio_post_cita WHERE paciente_id = $1 AND cita_id = $2',
        [r.paciente_id, r.cita_id],
      );
      if (rec.rows.length === 0) {
        await query(
          `INSERT INTO recordatorio_post_cita (paciente_id, cita_id)
           SELECT $1, $2 WHERE NOT EXISTS (
             SELECT 1 FROM recordatorio_post_cita WHERE paciente_id = $1 AND cita_id = $2
           )`,
          [r.paciente_id, r.cita_id],
        );
        rec = await query(
          'SELECT enviado_dia_15_at, enviado_dia_30_at, enviado_dia_60_at FROM recordatorio_post_cita WHERE paciente_id = $1 AND cita_id = $2',
          [r.paciente_id, r.cita_id],
        );
      }

      const flags = rec.rows[0] as
        | {
            enviado_dia_15_at?: Date | null;
            enviado_dia_30_at?: Date | null;
            enviado_dia_60_at?: Date | null;
          }
        | undefined;
      if (!flags) continue;

      try {
        if (diasDesde >= 60 && !flags.enviado_dia_60_at) {
          if (usuario.email) {
            await sendMail({
              to: usuario.email,
              bcc: 'contacto@psicologosenred.com',
              subject: `${primerNombre}, queremos apoyarte a retomar tu bienestar`,
              html: htmlRecordatorioPostCitaDia60({
                nombre,
                primerNombre,
                enlaceLogin,
              }),
            });
          }
          await enviarWhatsapp(
            usuario.telefono,
            waRecordatorioPostCitaDia60({ primerNombre, enlaceLogin }),
          );
          await query(
            `UPDATE recordatorio_post_cita
             SET enviado_dia_60_at = NOW(),
                 enviado_dia_30_at = COALESCE(enviado_dia_30_at, NOW()),
                 enviado_dia_15_at = COALESCE(enviado_dia_15_at, NOW())
             WHERE paciente_id = $1 AND cita_id = $2`,
            [r.paciente_id, r.cita_id],
          );
          enviados++;
        } else if (diasDesde >= 30 && !flags.enviado_dia_30_at) {
          if (usuario.email) {
            await sendMail({
              to: usuario.email,
              bcc: 'contacto@psicologosenred.com',
              subject: 'Un mes de tu última sesión: Reconecta con tus metas',
              html: htmlRecordatorioPostCitaDia30({ nombre, enlaceLogin }),
            });
          }
          await enviarWhatsapp(
            usuario.telefono,
            waRecordatorioPostCitaDia30({ primerNombre, enlaceLogin }),
          );
          await query(
            `UPDATE recordatorio_post_cita
             SET enviado_dia_30_at = NOW(),
                 enviado_dia_15_at = COALESCE(enviado_dia_15_at, NOW())
             WHERE paciente_id = $1 AND cita_id = $2`,
            [r.paciente_id, r.cita_id],
          );
          enviados++;
        } else if (diasDesde >= 15 && !flags.enviado_dia_15_at) {
          if (usuario.email) {
            await sendMail({
              to: usuario.email,
              bcc: 'contacto@psicologosenred.com',
              subject: `¿Cómo te has sentido estos últimos días, ${primerNombre}?`,
              html: htmlRecordatorioPostCitaDia15({
                nombre,
                primerNombre,
                enlaceLogin,
              }),
            });
          }
          await enviarWhatsapp(
            usuario.telefono,
            waRecordatorioPostCitaDia15({ primerNombre, enlaceLogin }),
          );
          await query(
            'UPDATE recordatorio_post_cita SET enviado_dia_15_at = NOW() WHERE paciente_id = $1 AND cita_id = $2',
            [r.paciente_id, r.cita_id],
          );
          enviados++;
        }
      } catch (e) {
        console.error(
          'Error recordatorio post-cita',
          r.paciente_id,
          'cita',
          r.cita_id,
          (e as Error).message,
        );
      }
    }
  } catch (e) {
    console.error('Error recordatorios post-cita:', (e as Error).message);
  }

  return { enviados };
}
