// اختياري: يحوّل الروابط لنسبية عشان الموقع يشتغل من أي مجلد أو استضافة (npm run build:portable)
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, dirname, sep } from 'node:path';

const root = 'dist';
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

for (const file of walk(root)) {
  if (file.endsWith('.html')) {
    const depth = relative(root, dirname(file)).split(sep).filter(Boolean).length;
    const up = depth ? '../'.repeat(depth) : './';
    let html = readFileSync(file, 'utf8');
    html = html.replace(/(href|src|data-src|srcset|content|poster|data-poster|data-full|data-src-lg|data-src-md|data-src-low|data-src-sm|data-motion)="\/(?!\/)([^"]*)"/g, (m, attr, rest) => {
      if (attr === 'content' && !rest.startsWith('build')) return m;
      let target = rest.split('#')[0];
      const hash = rest.includes('#') ? '#' + rest.split('#').slice(1).join('#') : '';
      if (attr === 'href' && (target === '' || target.endsWith('/'))) target += 'index.html';
      return `${attr}="${up}${target}${hash}"`;
    });
    html = html.replace(/(srcset="[^"]*")/g, (m) => m.replace(/(^|, ?)\/build\//g, `$1${up}build/`).replace(/srcset="\/build\//, `srcset="${up}build/`));
    html = html.replace(/url\(\/build\//g, `url(${up}build/`);
    writeFileSync(file, html);
  } else if (file.endsWith('.css')) {
    writeFileSync(file, readFileSync(file, 'utf8').replace(/url\(\/build\//g, 'url(./'));
  }
}
console.log('✓ links made relative');
