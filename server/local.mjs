import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
import {memoryDB} from './db.mjs';
import {makeHandler} from './handler.mjs';
const env={...process.env,ADMIN_PIN:process.env.ADMIN_PIN||'demo2026',SUPABASE_URL:'',SUPABASE_ANON_KEY:''};
const api=makeHandler(memoryDB(),env);const root=resolve('dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};
createServer(async(req,res)=>{const path=new URL(req.url,'http://local').pathname;if(path==='/api/room')return api(req,res);try{const name=['/','/participar','/pantalla','/moderador'].includes(path)?'index.html':path.slice(1);const file=resolve(root,name);if(!file.startsWith(root+'/'))throw Error();res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(await readFile(file));}catch{res.statusCode=404;res.end('No encontrado');}}).listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('Demo local http://localhost:3000 · PIN '+env.ADMIN_PIN+' · memoria volátil'));
