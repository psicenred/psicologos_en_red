export type TemarioModulo = {
  titulo: string;
  items?: string[];
};

export type DocenteItem = {
  nombre: string;
  rol?: string;
  bio?: string;
};

export type FaqItem = {
  pregunta: string;
  respuesta: string;
};

export type DiplomadoPrograma = {
  id: number;
  area: string;
  area_slug: string | null;
  tipo: string | null;
  slug: string | null;
  titulo: string;
  fecha_inicio: string;
  descripcion_corta: string;
  descripcion_larga: string;
  url_imagen: string;
  mensaje_whatsapp: string | null;
  modalidad: string | null;
  duracion: string | null;
  constancia: string | null;
  inversion_mxn: number | null;
  dirigido_a: string | null;
  temario: unknown;
  docentes: unknown;
  faqs: unknown;
  estado_inscripcion: string | null;
  orden: number;
};
