import type { Unidad, Catalogo } from './tipos';
import { construirCatalogo } from './agrupar';
import { parsearPlanilla } from './planilla';
import semilla from '@/data/productos.json';

/**
 * Fuente de datos del catalogo.
 *
 * Si esta SHEET_ID lee de la planilla en vivo; si no, cae al JSON local
 * (data/productos.json) para que el sitio ande sin depender de nada externo.
 *
 * El formato de la planilla lo maneja `lib/planilla.ts`.
 */

const SHEET_ID = process.env.SHEET_ID;
const SHEET_GID = process.env.SHEET_GID ?? '0';

async function leerPlanilla(): Promise<{ unidades: Unidad[]; mes: string }> {
  const url =
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export` +
    `?format=csv&gid=${SHEET_GID}`;

  const res = await fetch(url, { next: { revalidate: 30 } });
  if (!res.ok) {
    throw new Error(
      `La planilla respondio ${res.status}. Revisa que este compartida por enlace.`,
    );
  }

  return parsearPlanilla(await res.text());
}

export async function obtenerCatalogo(): Promise<Catalogo> {
  if (SHEET_ID) {
    try {
      const { unidades, mes } = await leerPlanilla();
      return construirCatalogo(unidades, { mes, esSemilla: false });
    } catch (err) {
      // Si la planilla falla, mostramos la semilla en vez de romper el sitio.
      console.error('[catalogo] fallo la lectura de la planilla:', err);
    }
  }

  return construirCatalogo(semilla.productos as unknown as Unidad[], {
    mes: semilla.mes,
    esSemilla: true,
  });
}
