import {randomUUID,randomInt,createHash,timingSafeEqual} from 'node:crypto';
import {TEAMS,MSG,ROUNDS,MUSIC,MEMORY,MEMORY_OBJECTS,RIDDLES,MAZE,ORNAMENTS,UNLOCK} from './content.mjs';
export const initial=()=>({eventId:randomUUID(),phase:'lobby',round:0,step:0,lights:0,participants:{},teams:[],solved:{},answers:{},pieces:{},code:{},hint:'',openedAt:Date.now()});
export const hashToken=t=>typeof t==='string'&&/^[a-zA-Z0-9_-]{20,120}$/.test(t)?createHash('sha256').update(t).digest('hex'):null;
export function secureEqual(a,b){if(typeof a!=='string'||typeof b!=='string'||!b)return false;const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)}
export function totals(state){return Object.values(state.participants).reduce((a,p)=>({adults:a.adults+p.adults,children:a.children+p.children,devices:a.devices+1,people:a.people+p.adults+p.children}),{adults:0,children:0,devices:0,people:0})}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const teamMembers=(s,id)=>Object.values(s.participants).filter(p=>p.team===id);
function teamStats(s,t){return teamMembers(s,t.id).reduce((a,p)=>({people:a.people+p.adults+p.children,children:a.children+p.children,devices:a.devices+1}),{people:0,children:0,devices:0})}
function allocate(s,entries){const target=s.teams.length?Math.ceil(totals(s).people/s.teams.length):10;for(const [,p] of shuffle(entries).sort((a,b)=>(b[1].adults+b[1].children)-(a[1].adults+a[1].children)||b[1].children-a[1].children)){const candidates=shuffle(s.teams).map(t=>({t,...teamStats(s,t)}));candidates.sort((a,b)=>{const cost=x=>x.people+Math.max(0,x.people+p.adults+p.children-target)*2+(p.children?x.children*.8:0)+(x.devices?0:-100);return cost(a)-cost(b)});p.team=candidates[0].t.id}}
export function formTeams(s,requested){const counts=totals(s);if(!counts.devices)throw Error('Todavía no hay registros.');const suggested=Math.min(10,Math.max(1,Math.ceil(counts.people/9)),counts.devices);const n=requested?Number(requested):suggested;if(!Number.isInteger(n)||n<1||n>10||n>counts.devices)throw Error('El número de equipos no puede superar 10 ni los dispositivos registrados.');s.teams=TEAMS.slice(0,n).map(([name,icon],i)=>({id:i,name,icon}));for(const p of Object.values(s.participants))p.team=null;allocate(s,Object.entries(s.participants));s.phase='teams';s.round=0;s.step=0;s.lights=0;s.solved={};s.answers={};s.pieces={};s.code={};s.hint='';}
function key(s){return s.round+':'+s.step}
const activeTeams=s=>s.teams.filter(t=>teamStats(s,t).devices);
function teamDone(s,id){if(s.round===3)return Object.entries(s.pieces).filter(([,p])=>p.team===id).every(([,p])=>p.done);return !!s.solved[key(s)]?.[id];}
function ready(s){if(s.phase!=='play')return false;if(s.round===1&&s.step===0)return true;return activeTeams(s).length>0&&activeTeams(s).every(t=>teamDone(s,t.id));}
function enterRound(s,round){s.phase='play';s.round=round;s.step=0;s.hint='';
 if(round===3){s.pieces={};const teams=shuffle(activeTeams(s));shuffle(Array.from({length:12},(_,i)=>i)).forEach((piece,index)=>{s.pieces[piece]={team:teams[index%teams.length].id,done:false}})}
 if(round===5){s.code={};for(const t of activeTeams(s))s.code[t.id]={digit:randomInt(1,10),done:false};s.codeOrder=shuffle(activeTeams(s).map(t=>t.id));}
}
function advance(s,force=false){if(s.phase==='teams'){enterRound(s,0);return;}if(s.phase!=='play')throw Error('No hay un reto activo.');if(!ready(s)&&!force)throw Error('Aún faltan equipos. Puedes esperar, ayudarlos o usar el avance asistido.');
 if(s.round===0&&s.step<2){s.step++;s.hint='';return;}if(s.round===1&&s.step===0){s.step=1;s.hint='';return;}
 if(force&&s.round===3)for(const p of Object.values(s.pieces))p.done=true;
 if(force&&s.round===5)for(const p of Object.values(s.code))p.done=true;
 s.lights=UNLOCK[s.round];
 if(s.round===5){s.phase='finale';s.hint='';return;}enterRound(s,s.round+1);
}
function question(s,p){if(s.round===0)return MUSIC[s.step];if(s.round===1&&s.step===1)return MEMORY[p.slot%MEMORY.length];if(s.round===2)return RIDDLES[p.slot%RIDDLES.length];return null;}
function checkPath(path){if(!Array.isArray(path)||path.length<2||path.length>100)return false;let prev=MAZE.start;for(let i=0;i<path.length;i++){const p=path[i];if(!Array.isArray(p)||p.length!==2||!p.every(n=>Number.isInteger(n)&&n>=0&&n<MAZE.size)||MAZE.walls.includes(p.join(',')))return false;if(i===0){if(p.join(',')!==prev.join(','))return false;}else if(Math.abs(p[0]-prev[0])+Math.abs(p[1]-prev[1])!==1)return false;prev=p;}return prev.join(',')===MAZE.goal.join(',');}
export function mutate(s,action,body,actor){let result={};if(action==='reset'){if(!actor.admin||body.confirm!=='REINICIAR')throw Error('Escribe REINICIAR para confirmar.');return {state:initial(),result};}
 if(actor.admin){switch(action){case 'form':if(!['lobby','teams'].includes(s.phase))throw Error('Los retos ya comenzaron.');formTeams(s,body.count);break;case 'next':advance(s,body.force===true);break;case 'hint':s.hint=String(body.hint||'').trim().slice(0,140);break;case 'assist':if(s.phase!=='play')throw Error('No hay reto.');{const id=Number(body.team);if(!activeTeams(s).some(t=>t.id===id))throw Error('Equipo no válido.');if(s.round===3)for(const p of Object.values(s.pieces)){if(p.team===id)p.done=true;}else if(s.round===5){s.code[id].done=true;(s.solved[key(s)]??={})[id]=true;}else (s.solved[key(s)]??={})[id]=true;}break;case 'move':if(!['lobby','teams'].includes(s.phase))throw Error('Solo antes de comenzar.');{const p=s.participants[body.id],id=Number(body.team);if(!p||!s.teams.some(t=>t.id===id))throw Error('Familia o equipo no válido.');if(id!==p.team&&teamStats(s,s.teams.find(t=>t.id===p.team)).devices<=1)throw Error('No puedes dejar un equipo vacío.');p.team=id;}break;default:throw Error('Acción administrativa desconocida.');}return {state:s,result};}
 const id=actor.id;if(!id)throw Error('Identificador de dispositivo no válido.');
 if(action==='register'){const adults=Number(body.adults),children=Number(body.children);if(!Number.isInteger(adults)||adults<1||adults>15||!Number.isInteger(children)||children<0||children>15||adults+children>20)throw Error('Registra al menos un adulto y máximo 20 personas por dispositivo.');const old=s.participants[id];if(old&&s.phase!=='lobby')return {state:s,result:{message:'Ya estás registrado.'},unchanged:true};if(s.phase==='finale')throw Error('La aventura ha terminado.');if(totals(s).people-(old?old.adults+old.children:0)+adults+children>160)throw Error('La sala llegó a su capacidad.');s.participants[id]={adults,children,team:old?.team??null,slot:old?.slot??Object.keys(s.participants).length};if(s.phase!=='lobby'){allocate(s,[[id,s.participants[id]]]);}return {state:s,result:{message:'¡Registro confirmado!'}}}
 const p=s.participants[id];if(!p||p.team===null)throw Error('Primero registra a tu familia y espera un equipo.');if(action!=='answer'||s.phase!=='play'||body.key!==key(s))throw Error('El reto ha cambiado. Vuelve a intentarlo.');
 if(s.round===1&&s.step===0)throw Error('Primero observen la imagen.');
 const q=question(s,p);let correct=false;
 if(q){if(s.answers[key(s)]?.[id])return {state:s,result:{message:'¡Ya aportaste!',correct:true},unchanged:true};correct=Number.isInteger(body.choice)&&body.choice===q.correct;}
 else if(s.round===3){const piece=Number(body.piece),position=Number(body.position),data=s.pieces[piece];if(!data||data.team!==p.team)throw Error('Esta pieza pertenece a otro equipo.');if(data.done)return {state:s,result:{message:'¡Esta pieza ya está colocada!',correct:true},unchanged:true};correct=position===piece;if(correct)data.done=true;}
 else if(s.round===4){if(s.answers[key(s)]?.[id])return {state:s,result:{message:'¡Ya llegaste a Belén!',correct:true},unchanged:true};correct=checkPath(body.path);}
 else if(s.round===5){if(s.code[p.team]?.done)return {state:s,result:{message:'¡Tu equipo ya compartió su pista!',correct:true},unchanged:true};correct=Number(body.digit)===s.code[p.team]?.digit;if(correct)s.code[p.team].done=true;}
 if(!correct)return {state:s,result:{message:'Casi. Conversen y prueben otra vez.',correct:false},unchanged:true};
 (s.answers[key(s)]??={})[id]=true;if(s.round!==3)(s.solved[key(s)]??={})[p.team]=true;result={message:'¡Excelente! Su aporte cuenta.',correct:true};return {state:s,result};
}
export function snapshot(s,actor){const p=actor.id?s.participants[actor.id]:null;const phase=s.phase,round=s.round,step=s.step,play=phase==='play';const teams=s.teams.map(t=>({...t,...teamStats(s,t),done:play?teamDone(s,t.id):false}));const data={eventId:s.eventId,phase,round,step,key:key(s),lights:s.lights,fragments:MSG.slice(0,s.lights),ornaments:ORNAMENTS,title:play?ROUNDS[round].title:'',icon:play?ROUNDS[round].icon:'',description:play?ROUNDS[round].desc:'',hint:s.hint,totals:totals(s),teams,ready:ready(s),me:p?{adults:p.adults,children:p.children,team:p.team,answered:!!s.answers[key(s)]?.[actor.id]}:null};
 if(play&&round===0)data.publicPrompt=MUSIC[step].prompt;
 if(play&&round===1&&step===0)data.memory=MEMORY_OBJECTS;
 if(play&&round===3)data.puzzle=Object.entries(s.pieces).map(([i,x])=>({id:Number(i),done:x.done,...(p&&x.team===p.team?{mine:true}:{})}));
 if(play&&round===4)data.maze=MAZE;
 if(play&&round===5)data.codeOrder=s.codeOrder.map(i=>s.teams.find(t=>t.id===i)).map(t=>({id:t.id,icon:t.icon,name:t.name,digit:s.code[t.id].done?s.code[t.id].digit:null}));
 if(play&&p){const q=question(s,p);if(q)data.question={prompt:q.prompt,options:q.options};if(round===5)data.myDigit=s.code[p.team]?.digit;}
 if(actor.admin){data.admin={registrations:Object.entries(s.participants).map(([id,p])=>({id,adults:p.adults,children:p.children,team:p.team,slot:p.slot})),host:play&&round===0?MUSIC[step].host:play&&round===1&&step===0?'Muestra los objetos 15–20 segundos y luego pulsa Siguiente.':play&&round===3?'Cada dispositivo del equipo puede colocar sus piezas.':play&&round===5?'Invita a los niños a anunciar su número en voz alta, luego a enviarlo.':'Da tiempo para conversar y elegir una respuesta.',answered:Object.keys(s.answers[key(s)]??{}).length};}
 return data;
}
