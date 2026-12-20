import {hashToken,secureEqual,mutate,snapshot} from './engine.mjs';
export function makeHandler(db,env=process.env){return async function handler(req,res){
 res.setHeader('Cache-Control','no-store, max-age=0');res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff');
 const send=(status,data)=>{res.statusCode=status;res.end(JSON.stringify(data));};
 try{
 const url=new URL(req.url,'http://local');const pin=req.headers['x-admin-pin'];const actor={admin:secureEqual(pin,env.ADMIN_PIN),id:hashToken(req.headers['x-room-token'])};
 if(url.searchParams.get('role')==='admin'&&!actor.admin)return send(401,{error:'PIN incorrecto.'});
 if(req.method==='GET'){const {version,data}=await db.read();return send(200,{version,state:snapshot(data,actor),realtime:{url:env.SUPABASE_URL||'',key:env.SUPABASE_ANON_KEY||''}});}
 if(req.method!=='POST')return send(405,{error:'Método no permitido.'});
 const body=typeof req.body==='string'?JSON.parse(req.body):req.body??await readBody(req);if(!body||typeof body!=='object')return send(400,{error:'Formato no válido.'});
 if(['reset','form','next','hint','assist','move'].includes(body.action)&&!actor.admin)return send(401,{error:'PIN requerido.'});
 for(let i=0;i<12;i++){const {data,version}=await db.read();let out;try{out=mutate(data,body.action,body,actor);}catch(e){return send(400,{error:e.message});}
 if(out.unchanged)return send(200,{...out.result,version,state:snapshot(out.state,actor)});
 if(await db.write(version,out.state))return send(200,{...out.result,version:Number(version)+1,state:snapshot(out.state,actor)});
 await new Promise(r=>setTimeout(r,20+i*15+Math.random()*30));}
 return send(409,{error:'Muchos aportes simultáneos. Intenta nuevamente.'});
 }catch(e){console.error(e);return send(500,{error:'No se pudo conectar con la sala. Revisa la configuración o intenta de nuevo.'});}
}}
async function readBody(req){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>20000)throw Error('Solicitud demasiado grande');}return JSON.parse(raw||'{}');}
