import { crearSlug } from '@/lib/blog/helpers';
import { query } from '@/lib/db';

export { crearSlug };

export async function slugUnicoDiplomado(
  baseSlug: string,
  excluirId: number | null,
): Promise<string> {
  const base = (baseSlug && String(baseSlug).trim()) || 'programa';
  let intento = base;
  let i = 1;
  while (i < 200) {
    const q = excluirId
      ? await query(
          'SELECT 1 FROM diplomados WHERE slug = $1 AND id <> $2 LIMIT 1',
          [intento, excluirId],
        )
      : await query(
          'SELECT 1 FROM diplomados WHERE slug = $1 LIMIT 1',
          [intento],
        );
    if (q.rows.length === 0) return intento;
    i += 1;
    intento = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}
