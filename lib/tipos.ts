export type Falla = 'Falla 1' | 'Falla 2' | 'Falla 3';
export type Estado = 'Disponible' | 'Reservado';

/**
 * Una unidad fisica concreta. Es lo que hay en cada fila de la planilla.
 * Ojo: `id` es el SKU del perfume y se repite entre unidades iguales
 * (el 448 esta cinco veces, uno por cada ARMAF CLUB DE NUIT MALEKA).
 * No sirve como clave unica.
 */
export interface Unidad {
  id: number | null;
  nombre: string;
  falla: Falla;
  minorista: number;
  mayorista: number;
  estado: Estado;
}

/** Varias unidades del mismo perfume, misma falla y mismo precio, colapsadas. */
export interface Grupo {
  clave: string;
  nombre: string;
  falla: Falla;
  minorista: number;
  mayorista: number;
  total: number;
  disponibles: number;
}

export interface Catalogo {
  grupos: Grupo[];
  totales: {
    unidades: number;
    disponibles: number;
    reservadas: number;
  };
  /** Etiqueta que va en el subtitulo del header, ej "AGOSTO 2026". */
  mes: string;
  /** ISO de cuando se leyeron los datos. */
  actualizado: string;
  /** true si venimos del JSON local en vez de la planilla. */
  esSemilla: boolean;
}

export const DESCUENTOS: Record<Falla, number> = {
  'Falla 1': 15,
  'Falla 2': 25,
  'Falla 3': 30,
};

export const FALLAS: Falla[] = ['Falla 1', 'Falla 2', 'Falla 3'];
