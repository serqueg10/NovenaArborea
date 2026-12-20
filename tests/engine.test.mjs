import test from 'node:test';import assert from 'node:assert/strict';
import {initial,mutate,snapshot,totals,hashToken} from '../server/engine.mjs';
import {MUSIC,MEMORY,RIDDLES} from '../server/content.mjs';
import {memoryDB} from '../server/db.mjs';
import {makeHandler} from '../server/handler.mjs';
import {createServer} from 'node:http';
const admin={admin:true};
const actor=i=>({id:hashToken('test-device-token-long-'+i)});
const doIt=(s,a,b,c)=>mutate(s,a,b,c).state;
test('100 asistentes: familias enteras, equipos equilibrados, 6 retos y mensaje final',()=>{
 let s=initial();for(let i=0;i<40;i++)s=doIt(s,'register',{adults:1,children:i<20?2:1},actor(i));
 assert.equal(totals(s).people,100);s=doIt(s,'form',{},admin);assert.equal(s.teams.length,10);
 const teamSizes=snapshot(s,admin).teams.map(t=>t.people);assert(teamSizes.every(x=>x>=7&&x<=13),teamSizes.join(','));
 assert(s.teams.every(t=>Object.values(s.participants).filter(p=>p.team===t.id).some(p=>p.children)));
 let reps=()=>s.teams.map(t=>{const id=Object.keys(s.participants).find(id=>s.participants[id].team===t.id);return {id}});
 s=doIt(s,'next',{},admin);
 for(let step=0;step<3;step++){for(const c of reps())s=doIt(s,'answer',{key:'0:'+step,choice:MUSIC[step].correct},c);assert(snapshot(s,admin).ready);s=doIt(s,'next',{},admin);}
 assert.equal(s.lights,1);assert.equal(s.round,1);assert(snapshot(s,{}).memory.length===9);s=doIt(s,'next',{},admin);
 for(const c of reps())s=doIt(s,'answer',{key:'1:1',choice:MEMORY[s.participants[c.id].slot%MEMORY.length].correct},c);
 s=doIt(s,'next',{},admin);assert.equal(s.lights,2);
 for(const c of reps())s=doIt(s,'answer',{key:'2:0',choice:RIDDLES[s.participants[c.id].slot%RIDDLES.length].correct},c);
 s=doIt(s,'next',{},admin);assert.equal(s.round,3);assert.equal(s.lights,3);
 for(const [id,p] of Object.entries(s.pieces)){const c=reps().find(c=>s.participants[c.id].team===p.team);s=doIt(s,'answer',{key:'3:0',piece:Number(id),position:Number(id)},c);}
 assert(snapshot(s,admin).ready);s=doIt(s,'next',{},admin);assert.equal(s.lights,5);
 const path=[[0,0],[1,0],[2,0],[3,0],[3,1],[3,2],[4,2],[4,3],[4,4]];
 for(const c of reps())s=doIt(s,'answer',{key:'4:0',path},c);
 s=doIt(s,'next',{},admin);assert.equal(s.lights,6);assert(snapshot(s,{}).codeOrder.every(c=>c.digit===null));
 for(const c of reps()){const v=snapshot(s,c);s=doIt(s,'answer',{key:'5:0',digit:v.myDigit},c);}
 assert(snapshot(s,admin).ready);s=doIt(s,'next',{},admin);
 assert.equal(s.phase,'finale');assert.equal(s.lights,8);assert.match(snapshot(s,{}).fragments.join(' '),/brillamos juntos/);
});
test('40 asistentes, no se separan familias; controles, privacidad, registros tardíos y reset',()=>{
 let s=initial();for(let i=0;i<16;i++)s=doIt(s,'register',{adults:1,children:i<8?2:1},actor(i));assert.equal(totals(s).people,40);s=doIt(s,'form',{},admin);assert.equal(s.teams.length,5);
 assert(!snapshot(s,{}).admin);assert.equal(snapshot(s,{}).me,null);
 const old=totals(s).devices;s=doIt(s,'register',{adults:1,children:1},actor(1));assert.equal(totals(s).devices,old);
 s=doIt(s,'register',{adults:1,children:1},actor(99));assert.equal(totals(s).devices,old+1);assert.notEqual(s.participants[actor(99).id].team,null);
 s=doIt(s,'next',{},admin);assert.throws(()=>mutate(s,'next',{},admin),/faltan/);assert.throws(()=>mutate(s,'answer',{key:'9:5',choice:0},actor(0)),/cambiado/);
 const wrong=mutate(s,'answer',{key:'0:0',choice:2},actor(0));assert.equal(wrong.result.correct,false);assert.equal(wrong.unchanged,true);
 assert(!Object.hasOwn(snapshot(s,actor(0)).question,'correct'));assert.throws(()=>mutate(s,'reset',{confirm:'REINICIAR'},actor(0)));
 s=doIt(s,'reset',{confirm:'REINICIAR'},admin);assert.equal(totals(s).people,0);assert.equal(s.lights,0);
});
test('API HTTP: permisos, registros concurrentes y persistencia de estado compartido',async()=>{
 const db=memoryDB(),handler=makeHandler(db,{ADMIN_PIN:'secret-long-test'});const server=createServer(handler);await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/api/room';
 try{const adminHeaders={'x-admin-pin':'secret-long-test','content-type':'application/json'};
 const unauth=await fetch(url+'?role=admin');assert.equal(unauth.status,401);
 const bad=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'form'})});assert.equal(bad.status,401);
 const jobs=Array.from({length:35},(_,i)=>fetch(url,{method:'POST',headers:{'content-type':'application/json','x-room-token':'test-device-token-long-'+i},body:JSON.stringify({action:'register',adults:1,children:1})}));const rs=await Promise.all(jobs);assert(rs.every(r=>r.ok),rs.map(r=>r.status).join(','));
 const pub=await (await fetch(url)).json();assert.equal(pub.state.totals.people,70);assert.equal(pub.state.me,null);
 const formed=await fetch(url+'?role=admin',{method:'POST',headers:adminHeaders,body:JSON.stringify({action:'form'})});assert(formed.ok);const view=await formed.json();assert.equal(view.state.teams.length,8);
 const phone=await (await fetch(url,{headers:{'x-room-token':'test-device-token-long-1'}})).json();assert.notEqual(phone.state.me.team,null);assert(!phone.state.admin);
 }finally{server.closeAllConnections();server.close();}
});
