/** Dominios típicos de SMS gateway / correo desechable usados por bots. */
const BLOCKED_EMAIL_DOMAINS = new Set([
  'tmomail.net',
  'vtext.com',
  'vzwpix.com',
  'mypixmessages.com',
  'txt.att.net',
  'mms.att.net',
  'messaging.sprintpcs.com',
  'pm.sprint.com',
  'msg.fi.google.com',
  'mailinator.com',
  'guerrillamail.com',
  'guerrillamail.org',
  'sharklasers.com',
  'grr.la',
  'tempmail.com',
  'temp-mail.org',
  '10minutemail.com',
  'throwaway.email',
  'yopmail.com',
  'trashmail.com',
  'discard.email',
  'getnada.com',
  'moakt.com',
  'emailondeck.com',
]);

/**
 * Nombre con pinta humana: letras/acentos, vocales, y no un blob aleatorio
 * tipo "LzqHnUbfjPVqghKB".
 */
export function isLikelyHumanName(nombre: unknown): boolean {
  const n = String(nombre || '')
    .trim()
    .replace(/\s+/g, ' ');
  if (n.length < 2 || n.length > 100) return false;
  if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .\-]+$/u.test(n)) return false;
  if (/\d/.test(n)) return false;

  const vowels = (n.match(/[aeiouáéíóúüAEIOUÁÉÍÓÚÜ]/gu) || []).length;
  if (vowels < 2) return false;

  const hasSpace = n.includes(' ');
  // Blobs largos sin apellido
  if (!hasSpace && n.length >= 14) return false;
  // CamelCase / mezcla típica de generadores
  if (!hasSpace && /[a-z][A-Z]/.test(n) && n.length >= 10) return false;
  // Muchas consonantes seguidas (anti-random)
  if (/[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]{5,}/.test(n)) return false;

  return true;
}

export function isBlockedEmailDomain(email: string): boolean {
  const trimmed = String(email || '').trim().toLowerCase();
  const at = trimmed.lastIndexOf('@');
  if (at <= 0) return false;
  const domain = trimmed.slice(at + 1);
  return BLOCKED_EMAIL_DOMAINS.has(domain);
}

/** Canon para unicidad (Gmail/Googlemail: sin puntos ni +alias). */
export function canonicalizeRegistroEmail(email: string): string {
  const trimmed = String(email || '').trim().toLowerCase();
  const at = trimmed.lastIndexOf('@');
  if (at <= 0) return trimmed;
  let local = trimmed.slice(0, at);
  let domain = trimmed.slice(at + 1);
  if (domain === 'googlemail.com') domain = 'gmail.com';
  if (domain === 'gmail.com') {
    const plus = local.indexOf('+');
    if (plus >= 0) local = local.slice(0, plus);
    local = local.replace(/\./g, '');
  }
  return `${local}@${domain}`;
}
