/**
 * Pantalla completa móvil (videollamada).
 *
 * El portal que movía el iframe a `document.body` se eliminó: en iOS/Android
 * reparentizar el iframe de Daily reinicia WebRTC (negro + spinner).
 *
 * Ahora el fullscreen es solo CSS (`video-pseudo-fullscreen`) sobre el mismo
 * nodo, sin `appendChild`. Esta constante queda en `false` por compatibilidad
 * con imports antiguos; no volver a activar un portal que mueva el iframe.
 */
export const VIDEO_MOBILE_FS_USE_PORTAL = false;
