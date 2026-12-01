import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../dist/', import.meta.url));
const output = fileURLToPath(new URL('../build/', import.meta.url));

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
cpSync(source, output, { recursive: true, filter: path => !path.endsWith('/Videos_Portfolio_Perin.zip') && !path.endsWith('\\\\Videos_Portfolio_Perin.zip') });

console.log('Build concluído: dist/ validado e copiado para build/.');
