'use client';

import { useMemo, useState } from 'react';
import type { Grupo, Falla } from '@/lib/tipos';
import { FALLAS, DESCUENTOS } from '@/lib/tipos';
import { whatsappPara } from '@/lib/config';

type Orden = 'nombre' | 'minoristaAsc' | 'minoristaDesc' | 'mayoristaAsc' | 'mayoristaDesc';
type FiltroFalla = Falla | 'Todos';

const fmtARS = new Intl.NumberFormat('es-AR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const fmtUSD = new Intl.NumberFormat('es-AR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function claseFalla(falla: Falla): string {
  return falla === 'Falla 1' ? 'f1' : falla === 'Falla 2' ? 'f2' : 'f3';
}

function normalizar(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function Estado({ grupo }: { grupo: Grupo }) {
  if (grupo.disponibles === 0) {
    return (
      <span className="estado no-hay">
        <span className="punto" />
        Reservado
      </span>
    );
  }

  return (
    <>
      <span className="estado hay">
        <span className="punto" />
        Disponible
      </span>
      {grupo.total > 1 && (
        <span className="stock-detalle">
          quedan {grupo.disponibles} de {grupo.total}
        </span>
      )}
    </>
  );
}

export default function Catalogo({ grupos }: { grupos: Grupo[] }) {
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState<Orden>('nombre');
  const [falla, setFalla] = useState<FiltroFalla>('Todos');
  const [soloDisponibles, setSoloDisponibles] = useState(false);

  // Los contadores de los filtros se calculan sobre el catalogo entero,
  // no sobre lo que quedo filtrado. Si no, cambian al tocarlos.
  const conteos = useMemo(() => {
    const c: Record<FiltroFalla, number> = {
      Todos: grupos.length,
      'Falla 1': 0,
      'Falla 2': 0,
      'Falla 3': 0,
    };
    for (const g of grupos) c[g.falla] += 1;
    return c;
  }, [grupos]);

  const visibles = useMemo(() => {
    const q = normalizar(busqueda.trim());

    const filtrados = grupos.filter((g) => {
      if (falla !== 'Todos' && g.falla !== falla) return false;
      if (soloDisponibles && g.disponibles === 0) return false;
      if (q && !normalizar(g.nombre).includes(q)) return false;
      return true;
    });

    const orden_fn: Record<Orden, (a: Grupo, b: Grupo) => number> = {
      nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
      minoristaAsc: (a, b) => a.minorista - b.minorista,
      minoristaDesc: (a, b) => b.minorista - a.minorista,
      mayoristaAsc: (a, b) => a.mayorista - b.mayorista,
      mayoristaDesc: (a, b) => b.mayorista - a.mayorista,
    };

    return [...filtrados].sort(orden_fn[orden]);
  }, [grupos, busqueda, orden, falla, soloDisponibles]);

  const unidadesVisibles = visibles.reduce((n, g) => n + g.total, 0);

  return (
    <>
      <div className="controls">
        <div className="search-row">
          <div className="search-wrapper">
            <div className="search-icon">⌕</div>
            <input
              className="search"
              type="search"
              placeholder="Buscar perfume..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar perfume"
            />
          </div>

          <select
            className="sort"
            value={orden}
            onChange={(e) => setOrden(e.target.value as Orden)}
            aria-label="Ordenar"
          >
            <option value="nombre">Ordenar: A → Z</option>
            <option value="minoristaAsc">Minorista: menor precio</option>
            <option value="minoristaDesc">Minorista: mayor precio</option>
            <option value="mayoristaAsc">Mayorista: menor precio</option>
            <option value="mayoristaDesc">Mayorista: mayor precio</option>
          </select>
        </div>

        <div className="filters">
          {(['Todos', ...FALLAS] as FiltroFalla[]).map((f) => (
            <button
              key={f}
              type="button"
              className={`filter-button${falla === f ? ' active' : ''}`}
              onClick={() => setFalla(f)}
            >
              {f === 'Todos' ? 'Todos' : `${f} · ${DESCUENTOS[f]}%`} ({conteos[f]})
            </button>
          ))}

          <div className="divider" />

          <button
            type="button"
            className={`availability-toggle${soloDisponibles ? ' active' : ''}`}
            onClick={() => setSoloDisponibles((v) => !v)}
            aria-pressed={soloDisponibles}
          >
            ✓ Solo disponibles
          </button>
        </div>
      </div>

      <div className="results-bar">
        <div className="stats">
          {visibles.length} {visibles.length === 1 ? 'perfume' : 'perfumes'}
          {unidadesVisibles !== visibles.length && ` · ${unidadesVisibles} unidades`}
        </div>
      </div>

      {visibles.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⌕</div>
          <div className="empty-title">No encontramos productos</div>
          <div className="empty-text">Probá con otro nombre o cambiá los filtros.</div>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Perfume</th>
                  <th>Falla</th>
                  <th>Minorista</th>
                  <th>Mayorista</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visibles.map((g) => (
                  <tr key={g.clave}>
                    <td className="nombre">{g.nombre}</td>
                    <td>
                      <span className={`badge ${claseFalla(g.falla)}`}>
                        {g.falla} · {DESCUENTOS[g.falla]}%
                      </span>
                    </td>
                    <td className="precio">${fmtARS.format(g.minorista)}</td>
                    <td className="precio-usd">{fmtUSD.format(g.mayorista)} USD</td>
                    <td>
                      <Estado grupo={g} />
                    </td>
                    <td>
                      {g.disponibles > 0 && (
                        <a
                          href={whatsappPara(g.nombre, g.falla)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="filter-button"
                        >
                          Reservar
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mobile-list">
            {visibles.map((g) => (
              <article className="card" key={g.clave}>
                <div className="card-top">
                  <div className="nombre">{g.nombre}</div>
                  <span className={`badge ${claseFalla(g.falla)}`}>
                    {DESCUENTOS[g.falla]}%
                  </span>
                </div>

                <div className="card-precios">
                  <span className="precio">${fmtARS.format(g.minorista)}</span>
                  <span className="precio-usd">{fmtUSD.format(g.mayorista)} USD mayorista</span>
                </div>

                <div className="card-meta">
                  <div>
                    <Estado grupo={g} />
                  </div>
                  {g.disponibles > 0 && (
                    <a
                      href={whatsappPara(g.nombre, g.falla)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="filter-button"
                    >
                      Reservar
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  );
}
