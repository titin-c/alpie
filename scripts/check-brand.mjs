// La marca solo se escribe en packages/brand (CLAUDE.md: nombre, dominio y logo cambiables desde una
// única configuración). Este script falla si el nombre o el dominio aparecen en el código o en los
// textos de las apps. Los datos de ejemplo y la documentación quedan fuera.
import { readFileSync } from 'node:fs';
import { walk } from './lib.mjs';

const needles = [/cortita y al pie/i, /cortitayalpie/i, /\balpie\b/i];
const roots = [
  'apps/web/src',
  'apps/web/messages',
  'apps/panel/src',
  'apps/panel/messages',
  'packages/ui/src',
  'packages/core/src',
  'packages/db/src',
];
const problems = [];
for (const root of roots) {
  for (const file of walk(root, ['.ts', '.tsx', '.json', '.css', '.mjs'])) {
    readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, i) => {
        if (needles.some((n) => n.test(line))) problems.push(`${file}:${i + 1}: ${line.trim()}`);
      });
  }
}
if (problems.length) {
  console.error(`check-brand: la marca aparece fuera de packages/brand:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log('check-brand: la marca solo está en packages/brand.');
