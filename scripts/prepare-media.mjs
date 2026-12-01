import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {inflateRawSync} from 'node:zlib';

const directory=new URL('../dist/assets/media/',import.meta.url);
const archive=new URL('Videos_Portfolio_Perin.zip',directory);
const names=['ishida-siena-jp','guam-tourism-jp','outdoor-ugc-en'].flatMap(name=>[name+'.mp4',name+'.webp']);
export function prepareMedia(){
  if(!existsSync(archive)){
    if(names.every(name=>existsSync(new URL(name,directory))))return;
    throw new Error('Arquivo ZIP de mídia não encontrado.');
  }
  const bytes=readFileSync(archive);
  // Read the central directory (supports standard ZIP, stored and deflate).
  let end=-1;
  for(let offset=bytes.length-22;offset>=Math.max(0,bytes.length-65557);offset--){
    if(bytes.readUInt32LE(offset)===0x06054b50 && offset+22+bytes.readUInt16LE(offset+20)===bytes.length){end=offset;break;}
  }
  if(end<0)throw new Error('ZIP de mídia inválido.');
  const count=bytes.readUInt16LE(end+10);
  let offset=bytes.readUInt32LE(end+16);
  const extracted=new Map();
  for(let i=0;i<count;i++){
    if(offset+46>bytes.length||bytes.readUInt32LE(offset)!==0x02014b50)throw new Error('Diretório ZIP inválido.');
    const flags=bytes.readUInt16LE(offset+8),method=bytes.readUInt16LE(offset+10);
    const packed=bytes.readUInt32LE(offset+20),size=bytes.readUInt32LE(offset+24);
    const nameLength=bytes.readUInt16LE(offset+28),extraLength=bytes.readUInt16LE(offset+30),commentLength=bytes.readUInt16LE(offset+32);
    const local=bytes.readUInt32LE(offset+42);
    const name=bytes.toString('utf8',offset+46,offset+46+nameLength);
    offset+=46+nameLength+extraLength+commentLength;
    if(!names.includes(name))continue;
    if(extracted.has(name)||flags&1||size===0||size>25*1024*1024||local+30>bytes.length||bytes.readUInt32LE(local)!==0x04034b50)throw new Error('Entrada de mídia inválida: '+name);
    const start=local+30+bytes.readUInt16LE(local+26)+bytes.readUInt16LE(local+28);
    if(start+packed>bytes.length)throw new Error('Entrada ZIP incompleta: '+name);
    const compressed=bytes.subarray(start,start+packed);
    const data=method===0?compressed:method===8?inflateRawSync(compressed,{maxOutputLength:size}):null;
    if(!data||data.length!==size)throw new Error('Tamanho de mídia inválido: '+name);
    if(name.endsWith('.webp')&&(data.toString('ascii',0,4)!=='RIFF'||data.toString('ascii',8,12)!=='WEBP'))throw new Error('Capa WebP inválida: '+name);
    if(name.endsWith('.mp4')&&data.toString('ascii',4,8)!=='ftyp')throw new Error('Vídeo MP4 inválido: '+name);
    extracted.set(name,data);
  }
  for(const name of names)if(!extracted.has(name))throw new Error('Mídia ausente no ZIP: '+name);
  for(const [name,data] of extracted)writeFileSync(new URL(name,directory),data);
  console.log('Mídia preparada: 3 vídeos MP4 e 3 capas WebP.');
}
