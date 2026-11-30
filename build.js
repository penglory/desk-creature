import { readFile, writeFile } from 'node:fs/promises';

const read = filename => readFile(new URL(filename, import.meta.url));
const [template, style, hero, favicon, ...scripts] = await Promise.all([
  'src/page.html', 'src/style.css', 'src/hero.webp', 'src/favicon.png',
  'src/data.js', 'src/scenes.js', 'src/quiz.js', 'src/score.js', 'src/app.js',
].map(read));

const bundledScript = scripts
  .map(script => script.toString().replace(/^import .*?;\r?\n/gm, '').replace(/^export /gm, ''))
  .join('\n');

const page = template.toString()
  .replace('/* INLINE_CSS */', () => style.toString())
  .replace('/* INLINE_JS */', () => bundledScript)
  .replace('HERO_IMAGE', () => 'data:image/webp;base64,' + hero.toString('base64'))
  .replace('FAVICON_IMAGE', () => 'data:image/png;base64,' + favicon.toString('base64'));

await writeFile(new URL('index.html', import.meta.url), page);
