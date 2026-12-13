// Comprueba que no hay valores sueltos en el código de componentes (06 §9 y CLAUDE.md: "ningún
// estilo va suelto"): colores hexadecimales, medidas en px/rem y estilos en línea. Los valores solo
// viven en packages/brand/src/brand.css y packages/ui/src/styles/theme.css. Las clases arbitrarias
// de Tailwind ([...]) las bloquea ESLint (better-tailwindcss/no-restricted-classes).
import { readFileSync } from 'node:fs';
import { walk } from './lib.mjs';

const roots = ['apps/web/src', 'apps/panel/src', 'packages/ui/src/components'];
// Excepciones con motivo: el favicon y la imagen para compartir se generan sin CSS (next/og solo
// entiende estilos en línea; leen el color de @repo/brand).
const allow = [/apps\/web\/src\/app\/icon\.tsx$/, /apps\/web\/src\/app\/og\.png\/route\.tsx$/];
const rules = [
  { re: /#[0-9a-fA-F]{3,8}\b(?![\w-])/g, what: 'color hexadecimal' },
  { re: /(?<![\w-])\d*\.?\d+(px|rem)\b/g, what: 'medida en px/rem' },
  { re: /style=\{\{/g, what: 'estilo en línea (usar una variable CSS con su clase)' },
];

const problems = [];
for (const root of roots) {
  for (const file of walk(root, ['.tsx', '.ts'])) {
    if (allow.some((a) => a.test(file))) continue;
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => {
      // Fuera comentarios, el atributo `sizes` de next/image (pista de descarga, no estilo) y las
      // variables CSS con valor calculado en tiempo de ejecución (style={{ '--progress': … }}).
      const code = line
        .replace(/\/\/.*$/, '')
        .replace(/\/\*.*?\*\//g, '')
        .replace(/^\s*\*.*$/, '')
        .replace(/sizes="[^"]*"/g, '')
        .replace(/style=\{\{\s*'--[\w-]+':/g, '');
      for (const { re, what } of rules) {
        re.lastIndex = 0;
        if (re.test(code)) problems.push(`${file}:${i + 1}: ${what}: ${line.trim()}`);
      }
    });
  }
}
if (problems.length) {
  console.error(`check-tokens: ${problems.length} valor(es) suelto(s):\n${problems.join('\n')}`);
  process.exit(1);
}
console.log('check-tokens: sin valores sueltos.');
