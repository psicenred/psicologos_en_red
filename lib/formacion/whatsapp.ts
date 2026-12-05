/** Número de WhatsApp para Formación Continua. */
export const FORMACION_WHATSAPP_NUM = '525530776194';

export function formacionWhatsAppHref(message: string): string {
  return `https://wa.me/${FORMACION_WHATSAPP_NUM}?text=${encodeURIComponent(message)}`;
}
