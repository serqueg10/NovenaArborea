import {makeHandler} from '../server/handler.mjs';
import {supabaseDB} from '../server/db.mjs';
export default async function handler(req,res){
 try{return await makeHandler(supabaseDB())(req,res);}
 catch(e){console.error(e);res.statusCode=500;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify({error:'Configura Supabase en las variables de entorno de Vercel.'}));}
}
