/**
 * Pantalla completa móvil (videollamada).
 *
 * `true` = mueve el contenedor de Daily a un overlay en `document.body`
 * (mejor escape de overflow en iOS, pero reparentiza el iframe y en móvil
 * suele reiniciar/romper la sesión WebRTC: negro + spinner).
 *
 * `false` = solo CSS (`video-pseudo-fullscreen` en html/body). No mueve el
 * DOM; la llamada no se corta. Preferido en producción.
 *
 * ## Si hace falta el portal otra vez
 * Pon en `true` solo tras un arreglo que NO use appendChild sobre el iframe.
 */
export const VIDEO_MOBILE_FS_USE_PORTAL = false;
