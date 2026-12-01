import console from 'node:console';
import process from 'node:process';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
// Verifica el contraste WCAG 2.x de los pares texto/fondo de src/estilos.css (AA: 4.5 texto, 3 UI).
const lum = (hex) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const css = readFileSync(new URL('../src/estilos.css', import.meta.url), 'utf8');
const colores = new Map(
  [...css.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6});/gi)].map(([, token, hex]) => [token, hex]),
);
const pares = [
  ['tinta', 'papel', 4.5],
  ['tinta', 'superficie', 4.5],
  ['tinta-suave', 'papel', 4.5],
  ['tinta-suave', 'superficie', 4.5],
  ['sello', 'superficie', 4.5],
  ['sello', 'papel', 4.5],
  ['superficie', 'sello', 4.5],
  ['texto-lateral', 'noche', 4.5],
  ['menta', 'noche-profunda', 4.5],
  ['ok', 'ok-fondo', 4.5],
  ['falla', 'falla-fondo', 4.5],
  ['no-aplica', 'no-aplica-fondo', 4.5],
  ['ok', 'superficie', 4.5],
  ['falla', 'superficie', 4.5],
  ['aviso', 'aviso-fondo', 4.5],
  ['borde-control', 'superficie', 3],
  ['sello', 'papel', 3],
];
let mal = 0;
for (const [frente, fondo, min] of pares) {
  const f = colores.get(frente);
  const b = colores.get(fondo);
  if (!f || !b) throw new Error(`Falta definir ${frente} o ${fondo}`);
  const r = ratio(f, b);
  const ok = r >= min;
  if (!ok) mal++;
  console.log(
    `${ok ? 'OK ' : 'MAL'} ${r.toFixed(2).padStart(5)}:1 (mín ${min})  ${frente} / ${fondo}`,
  );
}
process.exit(mal ? 1 : 0);
