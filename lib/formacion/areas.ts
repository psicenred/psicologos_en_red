export const FORMACION_AREA_SLUGS = [
  'psicologia',
  'educacion',
  'empresas',
  'maternidad-y-crianza',
] as const;

export type FormacionAreaSlug = (typeof FORMACION_AREA_SLUGS)[number];

export function isFormacionAreaSlug(value: string): value is FormacionAreaSlug {
  return (FORMACION_AREA_SLUGS as readonly string[]).includes(value);
}

/**
 * Degradados por área (claro → oscuro; brillo arriba-izquierda).
 * Psicología / Maternidad alineados a marca; Educación / Empresas vars nuevas.
 */
export const FORMACION_AREA_COLORS: Record<
  FormacionAreaSlug,
  { from: string; to: string; solid: string }
> = {
  psicologia: {
    from: '#C46C94',
    to: '#8A3A64',
    solid: '#8A3A64',
  },
  educacion: {
    from: '#5A8A8C',
    to: '#2F5A5E',
    solid: '#2F5A5E',
  },
  empresas: {
    from: '#4A5885',
    to: '#27355C',
    solid: '#27355C',
  },
  'maternidad-y-crianza': {
    from: '#E5A0A8',
    to: '#B85F70',
    solid: '#B85F70',
  },
};

export const FORMACION_TIPOS = ['diplomado', 'curso', 'taller'] as const;
export type FormacionTipo = (typeof FORMACION_TIPOS)[number];

export function isFormacionTipo(value: string): value is FormacionTipo {
  return (FORMACION_TIPOS as readonly string[]).includes(value);
}
