import { permanentRedirect } from 'next/navigation';

/** /academia → /formacion-continua (301). Redirección también en next.config. */
export default function AcademiaRedirectPage() {
  permanentRedirect('/formacion-continua');
}
