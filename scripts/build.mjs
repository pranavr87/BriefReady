import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
const root=process.cwd(),client=path.join(root,'dist/client');
const assets={};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
function walk(dir){for(const file of fs.readdirSync(dir)){const p=path.join(dir,file);if(fs.statSync(p).isDirectory())walk(p);else{const url='/'+path.relative(client,p).replace(/\\/g,'/');assets[url]={type:types[path.extname(p)]||'text/plain',content:fs.readFileSync(p,'utf8')}}}}
walk(client);
fs.mkdirSync('.sites-runtime',{recursive:true});
fs.writeFileSync('.sites-runtime/assets.mjs','export default '+JSON.stringify(assets));
fs.writeFileSync('.sites-runtime/entry.mjs',`import assets from './assets.mjs';import {handleAPI} from '../src/server.js';export default {async fetch(request,env){const url=new URL(request.url);if(url.pathname.startsWith('/api/'))return handleAPI(request,env);const data=assets[url.pathname==='/'?'/index.html':url.pathname];if(!data)return new Response('Not found',{status:404});return new Response(data.content,{headers:{'Content-Type':data.type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':url.pathname.startsWith('/assets/')?'public,max-age=31536000,immutable':'no-store','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'"}})}};`);
await build({entryPoints:['.sites-runtime/entry.mjs'],bundle:true,minify:true,format:'esm',target:'es2022',outfile:'dist/server/index.js',platform:'browser'});
console.log('Worker bundle created with embedded frontend assets.');
