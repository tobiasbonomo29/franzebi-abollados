import type { Unidad, Grupo, Catalogo } from './tipos';

/**
 * Colapsa unidades identicas en un solo grupo.
 *
 * Agrupamos por nombre + falla + ambos precios, no solo por nombre: el mismo
 * perfume aparece con distintas fallas y distinto precio (LATTAFA ASAD esta
 * como Falla 2 a $45.000 y como Falla 1 a $51.000), y son ofertas distintas.
 */
export function agrupar(unidades: Unidad[]): Grupo[] {
  const mapa = new Map<string, Grupo>();

  for (const u of unidades) {
    const clave = [u.nombre, u.falla, u.minorista, u.mayorista].join('|');
    let grupo = mapa.get(clave);

    if (!grupo) {
      grupo = {
        clave,
        nombre: u.nombre,
        falla: u.falla,
        minorista: u.minorista,
        mayorista: u.mayorista,
        total: 0,
        disponibles: 0,
      };
      mapa.set(clave, grupo);
    }

    grupo.total += 1;
    if (u.estado === 'Disponible') grupo.disponibles += 1;
  }

  return [...mapa.values()];
}

export function construirCatalogo(
  unidades: Unidad[],
  opciones: { mes: string; esSemilla: boolean },
): Catalogo {
  const disponibles = unidades.filter((u) => u.estado === 'Disponible').length;

  return {
    grupos: agrupar(unidades),
    totales: {
      unidades: unidades.length,
      disponibles,
      reservadas: unidades.length - disponibles,
    },
    mes: opciones.mes,
    actualizado: new Date().toISOString(),
    esSemilla: opciones.esSemilla,
  };
}
