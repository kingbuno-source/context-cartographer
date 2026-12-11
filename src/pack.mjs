import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const SKIP_DIRS = new Set(['.git','node_modules','dist','build','vendor','.next','coverage','__pycache__']);
const TEXT_EXT = new Set(['.js','.mjs','.cjs','.ts','.tsx','.jsx','.py','.rb','.go','.rs','.java','.c','.cpp','.h','.cs','.php','.swift','.kt','.md','.txt','.json','.yml','.yaml','.toml','.html','.css','.sql','.sh']);
const SECRET_RE = /(api[_-]?key|secret|password|private[_-]?key)\s*[:=]\s*['"][^'"]{8,}['"]/gi;

export function estimateTokens(text){ return Math.ceil(text.length/4); }
export function redactSecrets(text){ return text.replace(SECRET_RE,'$1="[REDACTED]"'); }

export async function packRepo(root, {maxBytes=12_000_000}={}){
  const files=[]; let total=0;
  async function walk(dir){
    for(const e of await readdir(dir,{withFileTypes:true})){
      if(e.name.startsWith('.') && e.name!=='.github') continue;
      const p=path.join(dir,e.name);
      if(e.isDirectory()){ if(!SKIP_DIRS.has(e.name)) await walk(p); continue; }
      if(!TEXT_EXT.has(path.extname(e.name).toLowerCase())) continue;
      const s=await stat(p); if(s.size>400_000) continue;
      if(total+s.size>maxBytes) continue;
      const body=redactSecrets(await readFile(p,'utf8'));
      total+=s.size;
      files.push({path:path.relative(root,p),bytes:s.size,tokens:estimateTokens(body),body});
    }
  }
  await walk(root);
  files.sort((a,b)=>a.path.localeCompare(b.path));
  const corpus=files.map(f=>`\n===== FILE: ${f.path} (${f.bytes} bytes) =====\n${f.body}`).join('\n');
  return {files:files.map(({body,...m})=>m), corpus, totalBytes:total, estTokens:estimateTokens(corpus)};
}