import type { Unidad, Falla } from './tipos';

/**
 * Parser del export CSV de la planilla. Sin dependencias de runtime a
 * proposito: se puede correr suelto con `node --experimental-strip-types`.
 *
 * La planilla NO es una tabla comun: son tres tablas puestas una al lado de
 * la otra, un bloque de 5 columnas por falla.
 *
 *     fila 0:  ;AGOSTO;...                          <- el mes
 *     fila 1:  ;FALLA 1 - 15%;;;;;FALLA 2 - 25%;...
 *     fila 2:  ID;PERFUME;PRECIO MIN;PRECIO MAY;RESERVADO;  (x3)
 *     fila 3+: los datos
 *
 * Los bloques tienen distinto largo (37 / 38 / 1), asi que cada fila puede
 * traer entre uno y tres productos, con celdas vacias a la derecha.
 */

/** Offset de columna donde arranca cada bloque, y su falla. */
const BLOQUES: Array<{ base: number; falla: Falla }> = [
  { base: 0, falla: 'Falla 1' },
  { base: 5, falla: 'Falla 2' },
  { base: 10, falla: 'Falla 3' },
];

const COL = { id: 0, perfume: 1, min: 2, may: 3, reservado: 4 };
const FILA_DATOS = 3;

/** "$45.000,00" -> 45000 | "$18,00" -> 18 */
export function parseNumero(valor: string): number {
  const limpio = valor
    .replace(/[^\d.,-]/g, '')
    .replace(/\.(?=\d{3}\b)/g, '')
    .replace(',', '.');
  const n = Number.parseFloat(limpio);
  return Number.isFinite(n) ? n : 0;
}

/** Parser de CSV con delimitador configurable, respetando comillas. */
function parseCSV(texto: string, delim: string): string[][] {
  const filas: string[][] = [];
  let fila: string[] = [];
  let celda = '';
  let enComillas = false;

  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];

    if (enComillas) {
      if (c === '"') {
        if (texto[i + 1] === '"') {
          celda += '"';
          i++;
        } else {
          enComillas = false;
        }
      } else {
        celda += c;
      }
      continue;
    }

    if (c === '"') enComillas = true;
    else if (c === delim) {
      fila.push(celda);
      celda = '';
    } else if (c === '\n') {
      fila.push(celda);
      filas.push(fila);
      fila = [];
      celda = '';
    } else if (c !== '\r') {
      celda += c;
    }
  }

  if (celda || fila.length) {
    fila.push(celda);
    filas.push(fila);
  }

  return filas;
}

/** El export de Google usa coma; el de Excel en español, punto y coma. */
function detectarDelimitador(texto: string): string {
  const muestra = texto.split('\n').slice(0, 5).join('\n');
  const comas = (muestra.match(/,/g) ?? []).length;
  const puntoYComa = (muestra.match(/;/g) ?? []).length;
  return puntoYComa > comas ? ';' : ',';
}

/** Extrae las unidades de las tres tablas en paralelo. */
export function parsearPlanilla(texto: string): { unidades: Unidad[]; mes: string } {
  const limpio = texto.replace(/^﻿/, '');
  const filas = parseCSV(limpio, detectarDelimitador(limpio));

  if (filas.length <= FILA_DATOS) {
    throw new Error('La planilla no tiene filas de datos.');
  }

  const mes = (filas[0]?.[1] ?? '').trim() || 'ABOLLADOS';
  const unidades: Unidad[] = [];

  for (const fila of filas.slice(FILA_DATOS)) {
    for (const { base, falla } of BLOQUES) {
      const nombre = (fila[base + COL.perfume] ?? '').trim();
      if (!nombre) continue;

      const id = Number.parseInt((fila[base + COL.id] ?? '').trim(), 10);

      unidades.push({
        id: Number.isFinite(id) ? id : null,
        nombre,
        falla,
        minorista: parseNumero(fila[base + COL.min] ?? ''),
        mayorista: parseNumero(fila[base + COL.may] ?? ''),
        // La columna se llama RESERVADO: si trae cualquier cosa, esta reservado.
        estado: (fila[base + COL.reservado] ?? '').trim() ? 'Reservado' : 'Disponible',
      });
    }
  }

  if (unidades.length === 0) {
    throw new Error('No encontre ningun producto. Cambio el formato de la planilla?');
  }

  return { unidades, mes };
}
