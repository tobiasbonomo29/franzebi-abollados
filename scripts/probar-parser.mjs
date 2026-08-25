/**
 * Corre el parser real contra el export de la planilla y verifica los conteos.
 *   npm run probar
 */
import { readFileSync } from 'node:fs';
import { parsearPlanilla } from '../lib/planilla.ts';
import { agrupar } from '../lib/agrupar.ts';

const csv = readFileSync(new URL('../referencia/ABOLLADOS.csv', import.meta.url), 'utf8');
const { unidades, mes } = parsearPlanilla(csv);

const porFalla = unidades.reduce((acc, u) => {
  acc[u.falla] = (acc[u.falla] ?? 0) + 1;
  return acc;
}, {});

const esperado = { 'Falla 1': 37, 'Falla 2': 38, 'Falla 3': 1 };
let fallo = false;

console.log(`mes:       ${mes}`);
console.log(`unidades:  ${unidades.length} / 76`);
if (unidades.length !== 76) fallo = true;

for (const [falla, n] of Object.entries(esperado)) {
  const ok = porFalla[falla] === n;
  if (!ok) fallo = true;
  console.log(`  ${falla}:  ${porFalla[falla] ?? 0} / ${n}  ${ok ? 'OK' : 'MAL'}`);
}

const grupos = agrupar(unidades);
console.log(`grupos:    ${grupos.length}`);
console.log(`dispon.:   ${unidades.filter((u) => u.estado === 'Disponible').length}`);

const sinPrecio = unidades.filter((u) => !u.minorista || !u.mayorista);
console.log(`sin precio: ${sinPrecio.length}`);
if (sinPrecio.length) {
  fallo = true;
  for (const u of sinPrecio.slice(0, 5)) {
    console.log('   ', u.nombre, u.minorista, u.mayorista);
  }
}

console.log('\nlos mas repetidos:');
for (const g of [...grupos].sort((a, b) => b.total - a.total).slice(0, 5)) {
  console.log(`  ${g.total}x  ${g.nombre} (${g.falla})  $${g.minorista} / ${g.mayorista} USD`);
}

console.log(fallo ? '\nHAY ERRORES' : '\nTodo OK');
process.exit(fallo ? 1 : 0);
