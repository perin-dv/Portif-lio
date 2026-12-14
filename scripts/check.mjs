import { prepareMedia } from './prepare-media.mjs';
prepareMedia();
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../dist/', import.meta.url);
const html = readFileSync(new URL('classic.html', root), 'utf8');
const normalized = html.toLocaleLowerCase('pt-BR');

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
if (new Set(ids).size !== ids.length) throw new Error('IDs duplicados.');

for (const match of html.matchAll(/href="#([^"]+)"/g)) {
  if (!ids.includes(match[1])) throw new Error(`Âncora ausente: ${match[1]}`);
}

for (const match of html.matchAll(/(?:href|src|data-poster|data-video)="([^"#]+)"/g)) {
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
  for(const m of page.matchAll(/(?:href|src|data-poster|data-video)="([^"#]+)(?:#[^"]*)?"/g)){
    if(/^(https?:|mailto:|tel:|data:)/.test(m[1]))continue;
    if(!existsSync(fileURLToPath(new URL(m[1],root))))throw new Error('Arquivo ausente: '+filename+' '+m[1]);
  }
  if(!page.includes('media-player-dialog')||!page.includes('languages.js')||!page.includes('mailto:'))throw new Error('Página comercial incompleta: '+filename);
}
console.log('Páginas comerciais e referências verificadas.');

const expectedNav = ['classic.html','weddings.html','ai-cinema.html','technology.html','classic.html#curriculos','classic.html#contato'];
for(const filename of ['classic.html','weddings.html','ai-cinema.html','technology.html']){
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

const chooser=readFileSync(new URL('index.html',root),'utf8');
if(!chooser.includes('enterRetro()')||!chooser.includes('classic.html')||!chooser.includes('PIXEL FM')||!chooser.includes('weddingFilms'))throw new Error('Seletor ou aplicativos ausentes.');
for(const m of chooser.matchAll(/<script>([\s\S]*?)<\/script>/g)){new Function(m[1]);}
for(const filename of ['classic.html','weddings.html','ai-cinema.html','technology.html']){
  const page=readFileSync(new URL(filename,root),'utf8');
  for(const m of page.matchAll(/(?:src|data-poster)="(assets\/[^"#]+)"/g)){
    const bytes=readFileSync(new URL(m[1],root));
    if(bytes.length<12)throw new Error('Imagem vazia: '+m[1]);
    if(m[1].endsWith('.webp')&&(bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP'))throw new Error('WebP inválido: '+m[1]);
    if(m[1].endsWith('.png')&&bytes.toString('hex',0,8)!=='89504e470d0a1a0a')throw new Error('PNG inválido: '+m[1]);
    if(/\.jpe?g$/i.test(m[1])&&bytes.toString('hex',0,2)!=='ffd8')throw new Error('JPEG inválido: '+m[1]);
  }
}
console.log('Entrada PERIN, scripts e assinaturas dos arquivos de mídia verificados.');

const hdCovers=['julia-mayke','julia-ayalla','vanessa-pablo','nainara-nicole'];
for(const name of hdCovers){const path='assets/'+name+'-hd.webp';const bytes=readFileSync(new URL(path,root));if(bytes.length<20000||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP')throw new Error('Capa HD inválida: '+path);if(!chooser.includes(path.replace('assets/',''))||!readFileSync(new URL('weddings.html',root),'utf8').includes(path))throw new Error('Capa HD não integrada: '+path);}
for(const key of ['takedream','temnaloja','stella','amazonclip','perinjobs'])if(!chooser.includes('"'+key+'":'))throw new Error('Case ausente no PERIN: '+key);
console.log('Capas HD e cinco casos originais integrados ao PERIN.');
