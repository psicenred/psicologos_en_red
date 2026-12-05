/** Iconos lineales blancos (un solo trazo) para tarjetas de área. */

type IconProps = { className?: string };

/** Cerebro: dos hemisferios con tallo central. */
export function IconCerebro({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M32 12c-3.2 0-5.8 1.4-7.4 3.6C22.8 13.8 20.2 12.5 17 13.2 13.2 14 10.5 17.2 10.5 21.2c0 2.2.9 4.1 2.3 5.5C10.8 28.2 9 31.2 9 34.8c0 5.4 3.6 9.6 9.2 11.2.4 2.2 1.6 4 3.4 5.1V54h5.2v-2.2c1.1.3 2.3.5 3.6.5.8 0 1.5-.1 2.2-.2V54H38v-2.1c1.8-1.1 3-2.9 3.4-5.1C47.2 44.8 51 40.5 51 34.8c0-3.6-1.8-6.6-3.8-8.1 1.4-1.4 2.3-3.3 2.3-5.5 0-4-2.7-7.2-6.5-8-3.2-.7-5.8.6-7.6 2.4C37.8 13.4 35.2 12 32 12Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M32 16.5V52M20 24.5c3.5 1.5 7.5 1.5 12 0M20 33c3.5 1.5 7.5 1.5 12 0M44 24.5c-3.5 1.5-7.5 1.5-12 0M44 33c-3.5 1.5-7.5 1.5-12 0"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Libro abierto. */
export function IconLibro({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M32 16c-5.5-3-12-4-20-3.5V46c8-.5 14.5.5 20 3.5 5.5-3 12-4 20-3.5V12.5C44 12 37.5 13 32 16Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M32 16v33.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M18 24h8M18 31h8M38 24h8M38 31h8"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Portafolio / maletín con cierre central. */
export function IconPortafolio({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="10"
        y="22"
        width="44"
        height="28"
        rx="3.5"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M24 22V18.5a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5V22"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M10 34h44"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M29 34v4.5a3 3 0 0 0 6 0V34"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Corazón sobre curva de apoyo / sonrisa. */
export function IconCorazon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M32 36.5S21 30 21 22.5a6.5 6.5 0 0 1 11-4.5 6.5 6.5 0 0 1 11 4.5C43 30 32 36.5 32 36.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M14 42c5.5 7 12.5 10.5 18 10.5S44.5 49 50 42"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}
