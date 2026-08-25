/**
 * Trae la planilla en vivo y la pasa por el parser real.
 *   npm run probar:vivo
 */
import { parsearPlanilla } from '../lib/planilla.ts';
import { agrupar } from '../lib/agrupar.ts';

const SHEET_ID = process.env.SHEET_ID ?? '1i4ICPX2G_L2lNq-UbQc03g1KOsinDV6813cqbc61Vns';
const GID = process.env.SHEET_GID ?? '0';
const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${GID}`;

const res = await fetch(url);
console.log(`HTTP ${res.status} · ${res.headers.get('content-type')}`);
if (!res.ok) process.exit(1);

const { unidades, mes } = parsearPlanilla(await res.text());
const grupos = agrupar(unidades);

const porFalla = unidades.reduce((a, u) => ({ ...a, [u.falla]: (a[u.falla] ?? 0) + 1 }), {});
const disp = unidades.filter((u) => u.estado === 'Disponible').length;

console.log(`\nmes:        ${mes}`);
console.log(`unidades:   ${unidades.length}`);
for (const f of ['Falla 1', 'Falla 2', 'Falla 3']) {
  console.log(`  ${f}:   ${porFalla[f] ?? 0}`);
}
console.log(`grupos:     ${grupos.length}`);
console.log(`disponibles:${disp}  ·  reservadas: ${unidades.length - disp}`);

const raros = unidades.filter(
  (u) => !u.minorista || !u.mayorista || u.nombre.length < 4 || /precio|total|pedido/i.test(u.nombre),
);
console.log(`filas sospechosas: ${raros.length}`);
for (const u of raros.slice(0, 5)) console.log('   ', JSON.stringify(u));

if (unidades.some((u) => u.estado === 'Reservado')) {
  console.log('\nreservados ahora:');
  for (const u of unidades.filter((u) => u.estado === 'Reservado')) {
    console.log(`   ${u.nombre} (${u.falla})`);
  }
}

process.exit(raros.length ? 1 : 0);
