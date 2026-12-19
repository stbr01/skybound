// Cloudflare Pages: node build.mjs, output directory: dist.
// Keep the source page playable as-is. The hosted page uses one versioned
// script so the browser can't combine modules from different releases.
import {mkdirSync,readFileSync,readdirSync,writeFileSync,unlinkSync} from 'node:fs';
import {Script} from 'node:vm';

const root=new URL('./',import.meta.url),out=new URL('dist/',root);
const read=file=>readFileSync(new URL(file,root),'utf8').replace(/\r\n/g,'\n');
const html=read('index.html');
const version=html.match(/<small id="version">(V\d+(?:\.\d+)+)<\/small>/)?.[1];
if(!version)throw Error('Missing version in index.html');
const scripts=[...html.matchAll(/<script src="([\w-]+\.js)"><\/script>/g)];
const files=scripts.map(m=>m[1]);
if(!files.length||new Set(files).size!==files.length||files.length!==(html.match(/<script\b/g)||[]).length)
 throw Error('Expected unique local scripts in index.html');
const bundle='skybound-'+version+'.js';
const code=files.map(file=>'// '+file+'\n'+read(file)).join('\n;\n');
new Script(code,{filename:bundle});
const page=html.replace(/<script src="[\w-]+\.js"><\/script>/g,(_,offset)=>
 offset===scripts[0].index?'<script src="'+bundle+'"></script>':'');
const outputs=new Map([['index.html',page],[bundle,code],['_headers',read('_headers')]]);
mkdirSync(out,{recursive:true});
const stale=readdirSync(out).filter(f=>!outputs.has(f));
for(const file of stale){
 if(!/^skybound-V\d+(?:\.\d+)+\.js$/.test(file))
  throw Error('Unexpected file in dist/: '+file+'. Move the old dist/ aside before rebuilding.');
}
for(const [file,data] of outputs)writeFileSync(new URL(file,out),data);
for(const file of stale)unlinkSync(new URL(file,out));
console.log('Skybound '+version+' → dist/ ('+files.length+' scripts → '+bundle+')');
