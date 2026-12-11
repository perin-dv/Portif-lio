import { prepareMedia } from './prepare-media.mjs';
prepareMedia();
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../dist/', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const normalized = html.toLocaleLowerCase('pt-BR');

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
if (new Set(ids).size !== ids.length) throw new Error('IDs duplicados.');

for (const match of html.matchAll(/href="#([^"]+)"/g)) {
  if (!ids.includes(match[1])) throw new Error(`Âncora ausente: ${match[1]}`);
}

for (const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
  if (/^(https?:|mailto:|tel:|data:)/.test(match[1])) continue;
  if (!existsSync(fileURLToPath(new URL(match[1], root)))) throw new Error(`Arquivo ausente: ${match[1]}`);
}

const required = [
  'takedream',
  'temnaloja',
  'stella',
  'amazonclip',
  'perinjobs',
  'transformando ideias em',
  'desenvolvimento • ia • cloud • automação',
  'histórias que merecem ser revividas.',
  'tem uma ideia?'
];

for (const text of required) {
  if (!normalized.includes(text)) throw new Error(`Texto ausente: ${text}`);
}

if (/R\$\s*4|Projetos a partir de/i.test(html)) {
  throw new Error('Valor comercial antigo ainda presente.');
}

console.log('Conteúdo, CTA, navegação, cases e referências locais verificados.');

for (const filename of ['weddings.html','ai-cinema.html','technology.html']) {
  const page = readFileSync(new URL(filename, root), 'utf8');
  const pageIds = [...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  if(new Set(pageIds).size!==pageIds.length) throw new Error('IDs duplicados: '+filename);
  for(const m of page.matchAll(/href="#([^"]+)"/g)) if(!pageIds.includes(m[1])) throw new Error('Âncora ausente: '+filename+' '+m[1]);
  for(const m of page.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)){
    if(/^(https?:|mailto:|tel:|data:)/.test(m[1]))continue;
    if(!existsSync(fileURLToPath(new URL(m[1],root))))throw new Error('Arquivo ausente: '+filename+' '+m[1]);
  }
  if(!page.includes('media-player-dialog')||!page.includes('languages.js')||!page.includes('mailto:'))throw new Error('Página comercial incompleta: '+filename);
}
console.log('Páginas comerciais e referências verificadas.');

const expectedNav = ['index.html','weddings.html','ai-cinema.html','technology.html','index.html#curriculos','index.html#contato'];
for(const filename of ['index.html','weddings.html','ai-cinema.html','technology.html']){
  const page=readFileSync(new URL(filename,root),'utf8');
  const nav=page.match(/<nav aria-label="Navegação principal">([\s\S]*?)<\/nav>/)?.[1]||'';
  const links=[...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
  if(JSON.stringify(links)!==JSON.stringify(expectedNav)) throw new Error('Menu inconsistente: '+filename);
  if(/drive\.google\.com\/thumbnail/.test(page)) throw new Error('Thumbnail externo: '+filename);
  for(const m of page.matchAll(/href="([^"#]+\.html)#([^"]+)"/g)){
    const dest=readFileSync(new URL(m[1],root),'utf8');
    if(!dest.includes('id="'+m[2]+'"'))throw new Error('Âncora inválida: '+m[0]);
  }
}
console.log('Menu unificado e imagens locais validados.');
