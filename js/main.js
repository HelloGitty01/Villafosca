// Villafosca - logica di gioco: stanze, porte, inventario, combattimento, salvataggi, ciclo principale
import {THREE,S,G,R,renderer,scene,cam,composer,film,begin,move,PICKS,drawClock,Q,setQuality,sconce,cabOpen} from './core.js';
import {startAudio,resume,hold,sfx,setGrowl,setDeep,setMusic,musicUpdate,risVoice,ghost,themePlay,themeStop,setVolume,audioStream,vigMusic,zoneMusic,zoneTick,zoneBed,bedLevel} from './audio.js';
import {H,CR,loadModels,bloodTick} from './actors.js';
import {ROOMS,DOCS,DEDUZ} from './rooms.js';
import {loadVeg} from './veg.js';
import {actsTick} from './atti.js';
import {drawMap,markVisited} from './mappa.js';
import {loadProps} from './props.js';
import {loadMice,miceEnter,miceUpdate} from './mice.js';
import {ambEnter,ambUpdate} from './ambient.js';
import {scareTick} from './scare.js';
import {pushTick} from './push.js';
import {planetario,leve,spinetta,examine,puzzleOpen} from './puzzle.js';
import {playVignette,hasVignette,vignetteOpen} from './vignette.js';
import {burn,fxUpdate,fxClear,scorch} from './fx.js';
{
const $=id=>document.getElementById(id),KEY='villafoscaSave';
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
addEventListener('touchstart',()=>document.body.classList.add('touch'),{once:true});
Object.defineProperty(G,'touch',{get:()=>document.body.classList.contains('touch')});

// ---------- costruzione di tutte le stanze (una sola visibile alla volta) ----------
// stanze della villa con le applique: la luce fioca viene da lì
const OUTR=new Set(['est','val','ter','pom','cim','dar','sln','cas','far']);
const ZONE=id=>OUTR.has(id)?'valli':/^(aut|spi|tea|cmr|ball|acq|ser)$/.test(id)?'ovest':/^(can|ghi|gal|poz|vil|pal)$/.test(id)?'sotto':id==='san'?'grotta':'casa';
let nextFar=60,nextTide=30,nextBreath=0;
// la marea entra in casa: dopo aver visto le valli, il piano terreno ha un velo d'acqua salmastra sul pavimento
const TIDE=new Set(['atr','lib','stu','sal','cuc','dis','lav','cap','bil']);
function tideIn(r,id){if(r.tideM||!S.flags.v_val||!TIDE.has(id))return;const q=(r.rects&&r.rects[0])||[-6,6,-6,6];
  const m=new THREE.Mesh(new THREE.PlaneGeometry(q[1]-q[0],q[3]-q[2]),new THREE.MeshStandardMaterial({color:0x6a7a70,roughness:.12,metalness:.35,transparent:true,opacity:.55,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.set((q[0]+q[1])/2,.05,(q[2]+q[3])/2);m.renderOrder=1;r.group.add(m);r.tideM=m;r.tide=.05;}
const DECO=new Set(['atr','lib','stu','sal','cuc','dis','lav','cap','bil','bal','cam','nin','spe','leo','bag','gua','tor','aut','spi','tea','cmr','sof','ball','acq']);
const BOX={atr:[-6,6,-6,6,8,3.4],bal:[-6.15,6.15,-2.0,2.0,5]};
function sconces(r){const b=(r.rects&&r.rects[0])||BOX[r.id];if(!b)return;const [x0,x1,z0,z1,h,yy]=b,y=yy||Math.min(2.35,h-.45),W=x1-x0,D=z1-z0;
  const inCol=(x,z)=>r.cols.some(c=>Array.isArray(c)?x>c[0]-.15&&x<c[1]+.15&&z>c[2]-.15&&z<c[3]+.15:Math.hypot(x-c.o[0],z-c.o[1])<c.o[2]+.2);
  const free=(x,z)=>!r.doors.some(d=>Math.hypot(d.x-x,d.z-z)<1.25)&&!(r.wallObjs||[]).some(o=>Math.hypot(o[0]-x,o[1]-z)<(o[2]||1.05))&&!r.H.some(hh=>hh.door&&Math.hypot(hh.x-x,hh.z-z)<1.1);
  const walls=[[W,(f)=>[x0+W*f,z0+.02,0,0,1]],[W,(f)=>[x0+W*f,z1-.02,Math.PI,0,-1]],[D,(f)=>[x0+.02,z0+D*f,Math.PI/2,1,0]],[D,(f)=>[x1-.02,z0+D*f,-Math.PI/2,-1,0]]].sort((a,b)=>b[0]-a[0]);
  const max=W*D>60?4:W*D>24?3:2;let n=0;r.sconces=[];
  for(const [len,at] of walls){if(n>=max)break;const fs=len>7?[.3,.7,.5,.15,.85,.4,.6]:[.5,.3,.7,.2,.8];
    for(const f of fs){const [x,z,rot,nx,nz]=at(f);if(!free(x,z)||inCol(x+nx*.35,z+nz*.35))continue;r.sconces.push(sconce(x,y,z,rot,W*D>60?8:6.5));n++;break;}}}
for(const [id,r] of Object.entries(ROOMS)){r.id=id;r.group=new THREE.Group();r.group.visible=false;r.cols=[];r.flick=[];r.doors=[];scene.add(r.group);begin(r);r.build(r);r.H=r.hs;
  // ballatoio: le porte delle due estremità (sala degli specchi e guardaroba) finivano dentro il muro, invisibili
  if(id==='bal')for(const d of r.doors)if(Math.abs(d.x)>6.05){let g=d.pivot;while(g.parent&&g.parent!==r.group)g=g.parent;const sx=Math.sign(d.x);g.position.x=sx*5.98;d.x=sx*5.98;}
  if(DECO.has(id)){begin(r);sconces(r);}
  r.camMeshes=[];r.group.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.material.blending!==THREE.AdditiveBlending&&o.material.depthWrite!==false)r.camMeshes.push(o);});}
ROOMS.atr.stepK='marble';ROOMS.bal.stepK='wood';ROOMS.spe.stepK='marble';
const ITEMS={busta:'Busta del notaio',poker:'Spada',brocca:"Brocca d'acqua",grim:'Grimaldello',kCamera:'Chiave della camera',kStudio:'Chiave dello studio',kBotola:'Chiave del lucchetto',crank:'Manovella',kNursery:'Chiave della nursery',kBaule:'Chiave del baule',carillon:'Carillon',marsina:'Marsina di velluto',scafandro:'Scafandro',fiocina:'Fiocina'};
const fireM=new THREE.Mesh(new THREE.ConeGeometry(.35,1,10,1,true),new THREE.MeshBasicMaterial({color:0xff8a30,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
fireM.visible=false;scene.add(fireM);const fireL=new THREE.PointLight(0xff7a2a,0,7,2);scene.add(fireL);
const projM=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:0xffb060}));projM.visible=false;scene.add(projM);

let busy=false,cur='est',room=ROOMS.est,paused=true,alive=true,heading=.35,inv=0,t=0,onClose=null,near=null,fadeTo=0;
let held=null,rollT=-9,rollDur=.8,rollDir=0,shoveT=-9,atkT=-9,atkDur=.6,combo=0,mv=null,swDone=true,hitDone=true,proj=null,fire=null,scareEnd=0,deadT=0,lastSnap=null,phase=0,lastStep=0,nextTick=0,tickN=0,nextBeat=0,nextDrip=0,nextHowl=20,threat=false,lastShot=null,zoom=1,lookYaw=0,lookPitch=0,dragId=null,dragX=0,dragY=0,lookEnd=0;
room.group.visible=true;H.g.position.set(0,0,35.4);heading=0;scene.fog.density=room.fog||.026;if(room.fogC){scene.fog.color.setHex(room.fogC);scene.background.setHex(room.fogC);}

// ---------- interfaccia ----------
const msg=$('msg'),hitB=$('hit'),hintEl=$('hint'),dodgeB=$('dodge');
G.hint=s=>{hintEl.textContent=s;hintEl.style.opacity=s?1:0;};
const msgOpen=()=>msg.style.display==='block';
function updHud(){$('inv').textContent=Object.keys(ITEMS).filter(k=>S.items[k]).map(k=>ITEMS[k]).join(' · ');
  hitB.classList.add('have');hitB.textContent=S.items.poker?'Colpisci':'Spingi';H.poker.visible=!!S.items.poker;}
function refreshPicks(){for(const id in PICKS)PICKS[id].visible=!S.flags[id];}
let choices=null,chSel=0,msgArmed=false,userPause=false,prePause=false;
function say(text,cb,ch){msgArmed=false;msg.className='';msg.innerHTML='';msg.append(text);choices=ch||null;
  if(choices){const row=document.createElement('div');row.className='ch';choices.forEach((c,i)=>{const b=document.createElement('button');b.textContent=(G.touch?'':(i+1)+'. ')+c.l;
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();pickChoice(i);});row.append(b);});msg.append(row);chSel=0;markSel();}
  else{const s=document.createElement('small');s.textContent=G.touch?'Muoviti o tocca per continuare':'Muoviti, o premi Spazio, per continuare';msg.append(s);}
  msg.style.display='block';paused=true;onClose=cb||null;}
// documenti: un foglio con la sua grafia, poi conservato nel taccuino
function sayDoc(id,cb){const d=DOCS[id];if(!d)return;if(!S.docs.includes(id))S.docs.push(id);msgArmed=false;choices=null;msg.innerHTML='';msg.className='paper '+d.f;
  const h=document.createElement('div');h.className='dt';h.textContent=d.t;const b=document.createElement('div');b.className='db';b.textContent=d.x;
  const s=document.createElement('small');s.textContent=G.touch?'Muoviti o tocca per chiudere':'Muoviti, o premi E, per chiudere';msg.append(h,b,s);msg.style.display='block';paused=true;onClose=cb||null;sfx.pick();}
function openNote(){if(paused&&!msgOpen())return;if(msgOpen())closeMsg();const n=$('note'),l=$('nlist');l.innerHTML='';paused=true;n.style.display='flex';
  const sec=(t)=>{const h=document.createElement('h2');h.textContent=t;l.append(h);};
  sec('Mappa');const mc=document.createElement('div');mc.className='map';l.append(mc);const dm=()=>drawMap(mc,cur);requestAnimationFrame(dm);
  if(document.fonts)document.fonts.load("16px 'Dancing Script'").then(()=>{if($('note').style.display!=='none')dm();}).catch(()=>{});
  sec('Deduzioni');const dd=DEDUZ.filter(d=>d.when());if(!dd.length){const p=document.createElement('p');p.textContent='Ancora nessuna.';l.append(p);}
  dd.forEach((d,i)=>{const p=document.createElement('p');p.className='ded'+(S.flags['n_'+d.id]?'':' new');p.textContent=d.t;if(hasVignette(d.id)){const b=document.createElement('button');b.className='rv';b.textContent='▶ Rivedi';b.onclick=()=>{closeNote();showVig(d.id,true);};p.append(' ',b);}l.append(p);S.flags['n_'+d.id]=1;});
  sec('Oggetti');const it=Object.keys(ITEMS).filter(k=>S.items[k]);if(!it.length){const p=document.createElement('p');p.textContent='Niente.';l.append(p);}
  for(const k of it){const p=document.createElement('p');p.textContent=ITEMS[k];if(PICKS[k]){const e=document.createElement('button');e.textContent='Esamina';e.onclick=()=>examineItem(k);p.append(' ',e);}if(k==='busta'&&!S.flags.bustaAperta){const b=document.createElement('button');b.textContent='Apri la busta';
    b.onclick=()=>{closeNote();say("Il notaio ha detto di aprirla solo a inventario concluso. La ceralacca porta lo stemma dei Fosca.",null,[{l:'Aprila',f:()=>{S.flags.bustaAperta=1;sayDoc('busta',()=>say("Rileggi la lettera due volte. L'ospite sei tu."));}},{l:'Non ancora'}]);};p.append(' ',b);}l.append(p);}
  sec('Documenti');if(!S.docs.length){const p=document.createElement('p');p.textContent='Nessuno, per ora.';l.append(p);}
  for(const id of S.docs){const b=document.createElement('button');b.className='doc';b.textContent=DOCS[id].t;b.onclick=()=>{closeNote();sayDoc(id);};l.append(b);}}
function closeNote(){$('note').style.display='none';if(!msgOpen())paused=false;}
function closeMsg(){if(choices)return;msg.className='';msg.style.display='none';paused=false;const cb=onClose;onClose=null;if(cb)cb();}
function pickChoice(i){const c=choices&&choices[i];if(!c)return;choices=null;msg.style.display='none';paused=false;onClose=null;if(c.f)c.f();}
G.ask=(text,ch)=>say(text,null,ch);

// ---------- funzioni usate dalle stanze ----------
Object.assign(G,{say,read:sayDoc,hud:()=>{refreshPicks();updHud();},
  give(id){S.items[id]=1;S.flags[id]=1;sfx.pick();refreshPicks();updHud();},
  takeOil(id,cb){S.flags[id]=1;if(cb)cb();},
  damage(n){if(!alive)return;S.hp-=n;film.uniforms.uHurt.value=1;sfx.hurt();if(S.hp<=0){alive=false;deadT=t;}},
  hurt(c,dist){if(t<inv||!alive)return;inv=t+1.5;risVoice('attack',0,0);if(H.play&&S.hp>1)H.play('hit',.8);const C=c.g.position,P=H.g.position,d=dist||1;move(P,(P.x-C.x)/d*1.1,(P.z-C.z)/d*1.1,.3,colsAt(P.y));G.damage(1);},
  heal(){S.hp=3;},
  scare(d){scareEnd=t+d;},
  card(a,b){const c=$('card');c.innerHTML='';const s=document.createElement('small');s.textContent=a;const h=document.createElement('div');h.textContent=b;c.append(s,h);
    c.classList.add('show');setTimeout(()=>c.classList.remove('show'),3800);},
  go(d){go(d);},
  ending(k){paused=true;try{localStorage.removeItem(KEY);}catch(e){}
    const E={nomi:["I nomi","I Risaliti si fermano e si sciolgono uno a uno, Ines per ultima. La Fonte si richiude nella roccia e non si riapre più. Settimane dopo, al Demanio arriva un inventario esatto di Villafosca, sedia per sedia. In fondo, fuori posto, una pagina sola: un elenco di nomi."],
      alba:["L'alba","All'alba la nebbia si alza sulle valli. Della villa resta un rudere fumante. La Fonte dorme, ma non è chiusa; dall'acqua, Ettore ti saluta con una mano. Per ora, la palude tace."],
      ospite:["L'ospite","L'acqua sale fino al petto, poi oltre. La Fonte è sazia per un altro anno. In primavera il Demanio manda un nuovo perito; il primo che incontra, nell'atrio, ha la tua faccia."]}[k]||["L'acqua","L'acqua sale fino al petto, poi oltre."];
    $('endT').textContent=E[0];$('endP').textContent=E[1];
    $('end').style.display='flex';themePlay();}});

// ---------- porte e cambi di stanza ----------
const colsAt=y=>room.colsFor?room.colsFor(y):room.cols;
const doorOf=h=>{let b=null,bd=2.2;for(const d of room.doors){const dd=Math.hypot(d.x-h.x,d.z-h.z)+Math.abs(d.y-(h.lvl?3:0));if(dd<bd){bd=dd;b=d;}}return b;};
function useDoor(h){if((h.need&&!S.items[h.need])||(h.req&&!h.req())){const d=doorOf(h);if(d)d.anim={t0:t,shake:1};sfx.rattle();return say(h.lock);}
  const k='o_'+cur+'_'+h.x+'_'+h.z,pass=()=>swingThen(h,()=>go(h.door));if(h.ask)return say(h.open||h.ask,null,[{l:h.label||'Entra',f:()=>{S.flags[k]=1;pass();}},{l:'Non ancora'}]);
  if(h.open&&!S.flags[k]){S.flags[k]=1;return say(h.open,pass);}pass();}
function swingThen(h,fn){const d=doorOf(h);if(!d)return fn();paused=true;busy=true;d.anim={t0:t};sfx.creak();setTimeout(fn,700);}
function go(d){paused=true;busy=true;fadeTo=1;
  setTimeout(()=>{enter(d.to,d.x,d.z,d.h,true,d.y);fadeTo=0;setTimeout(()=>{busy=false;if(!msgOpen())paused=false;},250);},450);}
const hemi=scene.children.find(o=>o.isHemisphereLight);
// i Risaliti escono dalle porte della stanza in cui si svegliano
G.roomInfo=id=>{const r=ROOMS[id];return r?{doors:r.doors,cabs:r.cabs||[],water:r.water||0,out:!!(r.outdoor||id==='est'||/^(val|ter|pom|cim|dar|sln|cas)$/.test(id))}:{};};
G.openDoor=d=>{d.anim={t0:t};if(d.cab)d.opened=1;};
// la prima volta che la spada colpisce Leopoldo, il perito capisce che non lo potrà abbattere
G.leoHit=()=>{if(S.flags.leoHitMsg)return;S.flags.leoHitMsg=1;setTimeout(()=>G.say("Leopoldo crolla in ginocchio, poi a terra. Dalle ferite non esce una goccia di sangue: la Fonte lo tiene insieme. Si rialzerà. Adesso è il momento di scappare."),900);};
// penombra delle stanze: senza lanterna il buio non è più nero, ma una luce fioca che lascia vedere gli ambienti
function show(id){autoOn=false;hidT=seeT=0;autoPick=null;fadeClear();room.group.visible=false;cur=id;markVisited(id);room=ROOMS[id];room.group.visible=true;if(hemi)hemi.intensity=id==='est'?2.6:(room.hemi||(room.sconces&&room.sconces.length>1?6:13));renderer.toneMappingExposure=id==='est'?2.3:2.6;for(const d of room.doors){d.anim=null;d.pivot.rotation.y=0;if(d.pivot2)d.pivot2.rotation.y=0;}for(const c of room.cabs||[]){c.anim=null;cabOpen(c,c.opened?1:0);}proj=null;fire=null;fireM.visible=false;fireL.intensity=0;projM.visible=false;fxClear();tideIn(room,id);miceEnter(room,id);ambEnter(room);zoneMusic(ZONE(id));zoneBed({casa:'amb_house',ovest:'amb_west',sotto:'amb_under',grotta:'amb_sing'}[ZONE(id)]||'',{casa:.22,ovest:.26,sotto:.3,grotta:.28}[ZONE(id)]||.2);scene.fog.density=room.fog||.026;scene.fog.color.setHex(room.fogC||0x141a16);scene.background.setHex(room.fogC||0x141a16);setDeep(room.amb&&room.amb.deep?.6:0);lastShot=null;camYaw=null;roomName();}
function enter(id,x,z,h,viaDoor,y=0){const old=cur,P=H.g.position,ox=P.x,oz=P.z,first=!S.flags['v_'+id];show(id);P.set(x,y,z);heading=h;
  if(viaDoor)for(const c of CR){if(c.room===old&&c.active&&!room.safe&&!c.noFollow&&c.state!=='down'&&c.state!=='getup'&&Math.hypot(c.g.position.x-ox,c.g.position.z-oz)<14)
    c.follow={room:id,x:x+(R()-.5)*.4,z:z+(R()-.5)*.4,at:t+3.5};}
  armAll();S.flags['v_'+id]=1;if(room.enter)room.enter(room,first,t);if(OPT.df!=='i'||room.safe)snapshot();}
function snapshot(){const P=H.g.position;
  lastSnap=JSON.stringify({S:{flags:S.flags,items:S.items,docs:S.docs,oil:S.oil,hp:Math.max(S.hp,1),clockH:S.clockH},cur,x:P.x,y:P.y,z:P.z,h:heading,cr:CR.map(c=>c.save())});
  try{localStorage.setItem(KEY,lastSnap);}catch(e){}}
function restore(js){const d=JSON.parse(js);Object.assign(S,{flags:{...d.S.flags},items:{...d.S.items},docs:[...(d.S.docs||[])],oil:d.S.oil,hp:d.S.hp,clockH:d.S.clockH});
  drawClock(S.clockH);CR.forEach((c,i)=>c.load(d.cr[i]));show(d.cur);H.g.position.set(d.x,d.y||0,d.z);heading=d.h;
  alive=true;H.g.rotation.z=0;if(H.dead){H.dead=0;H.revive&&H.revive();}inv=t+1.5;film.uniforms.uHurt.value=0;refreshPicks();updHud();$('dead').style.display='none';paused=false;armAll();}

// ---------- azioni ----------
const fwdV=()=>[-Math.sin(heading),-Math.cos(heading)];
function target(maxD,minDot){const P=H.g.position,[fx,fz]=fwdV();let best=null,bd=maxD;
  for(const c of CR){if(c.room!==cur||!c.active)continue;const C=c.g.position,dx=C.x-P.x,dz=C.z-P.z,d=Math.hypot(dx,dz)||.01;if(d<bd&&(dx*fx+dz*fz)/d>minDot){best=c;bd=d;}}return best;}
const fired=new Set();
function armAll(){fired.clear();const P=H.g.position;for(const h of room.H)if(Math.hypot(P.x-h.x,P.z-h.z)<h.r+.4)fired.add(h);}
function trigger(h){if(h.door)useDoor(h);else if(h.fn)h.fn();else say(h.t);}
function markSel(){const bs=msg.querySelectorAll('.ch button');bs.forEach((b,i)=>b.classList.toggle('sel',!G.touch&&i===chSel));}
// Spazio: chiude i messaggi o sceglie; altrimenti, se hai la spada, colpisce
function action(){if(msgOpen()){if(choices)pickChoice(chSel);else closeMsg();return;}
  if(held){struggle();return;}
  if(paused||!alive||!inGame())return;if(S.items.poker)strike();else shove();}
// presa: un Risalito ti afferra. Premi Spazio (o Colpisci) ripetutamente per liberarti, prima che ti morda
G.grab=c=>{if(held||t<inv||!alive||t-rollT<rollDur)return false;held={c,n:0,until:t+2.6,need:S.items.poker?5:7};c.state='grab';inv=t+99;risVoice('attack',0,0);sfx.thud();
  G.hint(G.touch?'Ti ha afferrato! Tocca «Liberati» più volte':'Ti ha afferrato! Premi Spazio più volte per liberarti');hitB.textContent='Liberati!';return true;};
function struggle(){if(!held)return;held.n++;sfx.slash&&sfx.thud();H.g.rotation.z=(held.n%2?.06:-.06);if(held.n>=held.need)release(true);}
function release(free){const g=held;held=null;H.g.rotation.z=0;hitB.textContent=S.items.poker?'Colpisci':'Spingi';G.hint('');const c=g.c,C=c.g.position,P=H.g.position,dx=C.x-P.x,dz=C.z-P.z,d=Math.hypot(dx,dz)||1;
  if(free){c.state='hunt';c.stun(t,1.8);move(C,dx/d*1.3,dz/d*1.3,.35,colsAt(C.y));inv=t+1;sfx.slash();}
  else{c.state='hunt';c.atkT=t+.4;inv=t+1.6;if(H.play&&S.hp>1)H.play('hit',.8);move(P,-dx/d*1,-dz/d*1,.3,colsAt(P.y));G.damage(1);}}
// a mani nude: una spinta (un gancio) che lo allontana e lo fa barcollare, senza ferirlo
function shove(){if(t-shoveT<1.1||t-atkT<atkDur)return;shoveT=t;mv={k:'hook',ts:1.3,hit:.42,dmg:0,kb:1.4,p:.7,shove:1};atkT=t;hitDone=false;swDone=false;combo=0;atkDur=(H.attack&&H.attack('hook',1.3))||.6;}
// schivata: una capriola in avanti (o all'indietro, se arretri); per un attimo non ti prendono
function dodge(){if(paused||!alive||!inGame()||held||t-rollT<rollDur+.35)return;rollT=t;rollDur=(H.attack&&H.attack('roll',1.35))||.7;rollDir=(keys.has('ArrowDown')||keys.has('KeyS'))?-1:1;inv=Math.max(inv,t+rollDur*.8);sfx.swish(.6);}
// la spada: tre mosse in sequenza se si colpisce a tempo (fendente, rovescio, colpo pesante dall'alto)
const MOVES=[{k:'swA',ts:1,hit:.5,dmg:1,kb:.3,p:1.1},{k:'swB',ts:1,hit:.5,dmg:1,kb:.45,p:.9},{k:'swC',ts:1.45,hit:.6,dmg:1.5,kb:.8,p:.75,heavy:1}];
// affondo: partendo di corsa, la lama arriva lontano e spinge indietro
const LUNGE={k:'swD',ts:1.15,hit:.42,dmg:1.5,kb:1.1,p:.95,reach:2.9,lunge:1.5,heavy:1};let lastSpd=0;
function strike(){if(paused||!alive||!S.items.poker)return;const e=t-atkT;if(e<atkDur*.7)return;
  if(lastSpd>2&&!(e<atkDur+.5)){combo=-1;mv=LUNGE;}else{combo=e<atkDur+.5&&combo<2&&combo>=0?combo+1:0;mv=MOVES[combo];}atkT=t;hitDone=false;swDone=false;atkDur=(H.attack&&H.attack(mv.k,mv.ts))||.45;}
// un Risalito muore al massimo con tre colpi; ne bastano meno se lo prendi alla giusta distanza, alle spalle, mentre barcolla o con il colpo dall'alto
function swordHit(){const P=H.g.position,c=target(mv.reach||(mv.shove?1.7:2.3),.3);if(!c)return;
  if(mv.shove){const C=c.g.position,dx=C.x-P.x,dz=C.z-P.z,d=Math.hypot(dx,dz)||1;sfx.thud();c.stun(t,c.leo?.7:1.3);move(C,dx/d*mv.kb,dz/d*mv.kb,.35,colsAt(C.y));return;}const C=c.g.position,dx=C.x-P.x,dz=C.z-P.z,d=Math.hypot(dx,dz)||1;
  let dmg=mv.dmg;dmg+=d>=.75&&d<=1.6?.5:-.25;
  const ry=c.g.rotation.y;if((-Math.sin(ry))*(-dx/d)+(-Math.cos(ry))*(-dz/d)<-.2)dmg+=.75;
  if(c.state==='stun')dmg+=.25;dmg=Math.max(1,dmg);
  const dead=c.wound(t,dmg,mv.heavy);sfx.slash();if(!c.leo&&d<1.5&&(dead||R()<.35)&&H.stain)H.stain();if(!dead)move(C,dx/d*mv.kb,dz/d*mv.kb,.35,colsAt(C.y));}

// ---------- input ----------
const inGame=()=>$('intro').style.display==='none'&&$('dead').style.display!=='flex'&&$('end').style.display!=='flex';
// Esc: torna al menu salvando la partita; dal menu Esc riprende
function toMenu(){const intro=$('intro');
  if(intro.style.display==='none'&&alive){if(userPause)togglePause();$('note').style.display='none';snapshot();saved=lastSnap;$('cont').style.display='inline-block';paused=true;hold(true);intro.style.display='flex';keys.clear();themePlay();}
  else if(intro.style.display!=='none'&&lastSnap&&inMenu){intro.style.display='none';hold(false);themeStop();restore(lastSnap);}}
let inMenu=false,nextGhost=0,stickF=null,turnV=0,camYaw=null;
// ---------- opzioni: visuale, volume, nome della stanza ----------
const OPT={cam:'cine',vol:60,rn:1,cm:0,q:'auto',df:'n',ded:0};try{Object.assign(OPT,JSON.parse(localStorage.getItem('vfOpt')||'{}'));}catch(e){}
const saveOpt=()=>{try{localStorage.setItem('vfOpt',JSON.stringify(OPT));}catch(e){}};
function syncOpt(){document.querySelectorAll('#opt [data-cam]').forEach(b=>b.classList.toggle('sel',b.dataset.cam===OPT.cam));
  document.querySelectorAll('#opt [data-rn]').forEach(b=>b.classList.toggle('sel',+b.dataset.rn===OPT.rn));document.querySelectorAll('#opt [data-cm]').forEach(b=>b.classList.toggle('sel',+b.dataset.cm===OPT.cm));document.querySelectorAll('#opt [data-df]').forEach(b=>b.classList.toggle('sel',b.dataset.df===OPT.df));document.querySelectorAll('#opt [data-dd]').forEach(b=>b.classList.toggle('sel',+b.dataset.dd===OPT.ded));for(const c of CR){if(c.baseSpeed===undefined)c.baseSpeed=c.speed;c.speed=c.baseSpeed*(OPT.df==='i'?1.2:1);}document.querySelectorAll('#opt [data-q]').forEach(b=>b.classList.toggle('sel',b.dataset.q===OPT.q));$('vol').value=OPT.vol;setVolume(OPT.vol/100);}
document.querySelectorAll('#opt [data-cam]').forEach(b=>b.onclick=()=>{OPT.cam=b.dataset.cam;lastShot=null;saveOpt();syncOpt();});
document.querySelectorAll('#opt [data-q]').forEach(b=>b.onclick=()=>{OPT.q=b.dataset.q;saveOpt();syncOpt();applyQ();});
// qualità automatica: si parte media sul telefono e alta sul computer, poi si scende se il gioco va a scatti e si risale se è fluido
const QSTART=matchMedia('(pointer:coarse)').matches?1:2;let qAcc=0,qN=0,qGood=0,qWait=0;
function applyQ(){setQuality(OPT.q==='auto'?(Q.set?Q.level:QSTART):+OPT.q);qAcc=qN=qGood=0;qWait=3;}
function autoQ(dt){if(OPT.q!=='auto')return;if(qWait>0){qWait-=dt;return;}qAcc+=dt;qN++;if(qAcc<2.5)return;const fps=qN/qAcc;qAcc=qN=0;
  if(fps<36&&Q.level>0){setQuality(Q.level-1);qGood=0;qWait=3;}else if(fps>57&&Q.level<QSTART){if(++qGood>=3){setQuality(Q.level+1);qGood=0;qWait=3;}}else qGood=0;}
document.querySelectorAll('#opt [data-cm]').forEach(b=>b.onclick=()=>{OPT.cm=+b.dataset.cm;saveOpt();syncOpt();});
document.querySelectorAll('#opt [data-df]').forEach(b=>b.onclick=()=>{OPT.df=b.dataset.df;saveOpt();syncOpt();});
document.querySelectorAll('#opt [data-dd]').forEach(b=>b.onclick=()=>{OPT.ded=+b.dataset.dd;saveOpt();syncOpt();});
document.querySelectorAll('#opt [data-rn]').forEach(b=>b.onclick=()=>{OPT.rn=+b.dataset.rn;saveOpt();syncOpt();});
$('vol').oninput=()=>{OPT.vol=+$('vol').value;saveOpt();setVolume(OPT.vol/100);};
// Esci (telefono): salva, ferma l'audio e chiude, come in Guido
function bye(){if(inMenu&&alive&&lastSnap){try{if($('intro').style.display==='none')snapshot();}catch(e){}}hold(true);themeStop();$('bye').style.display='flex';try{window.close();}catch(e){}}
$('exitB').onclick=$('exitP').onclick=bye;$('byeBack').onclick=()=>{$('bye').style.display='none';if(userPause||$('intro').style.display!=='none'){if($('intro').style.display!=='none')themePlay();}else hold(false);};
$('optB').onclick=$('optP').onclick=()=>{syncOpt();$('opt').style.display='flex';};$('optX').onclick=()=>{$('opt').style.display='none';};
syncOpt();applyQ();
// quando il perito arriva a una nuova deduzione, un avviso discreto rimanda al taccuino
const vigQ=[];
// il fumetto della deduzione: ferma il gioco, poi si riprende (o si torna al taccuino se lo si stava rivedendo)
function showVig(id,back,after){if(!hasVignette(id))return after&&after();paused=true;keys.clear();if(G.touch){jx=jy=0;}
  playVignette(id,sfx,vigMusic).then(()=>{paused=msgOpen();if(back)openNote();if(after)after();});}
// filmati: partono subito (per il prologo, appena il gioco è davvero cominciato)
// enigmi da manipolare e oggetti da esaminare: fermano il gioco finché sono aperti
G.puzzle=k=>{paused=true;keys.clear();if(G.touch){jx=jy=0;}const f={planetario:()=>planetario(S,sfx,S.docs.includes('manoscritto')),leve:()=>leve(S,sfx),spinetta:()=>spinetta(S,sfx)}[k];
  return f().then(r=>{paused=msgOpen();return r;});};
const ITEXT={poker:["Una spada da ufficiale, la lama oliata di fresco.","Sul tallone della lama, inciso piccolo: «Salsa Mater». Lo stesso nome della stele."],
  brocca:["Una brocca di smalto incrinata.","Sul fondo, a pennello: «acqua del pozzo di Ottavio, non berla»."],
  grim:["Un grimaldello da fabbro, consumato dall'uso.","Sul manico, incise col coltello, due lettere: L. F."],
  kCamera:["Una chiave d'ottone con l'etichetta: «Camera padronale».","Sul retro dell'etichetta, a matita: «Ettore non deve sapere»."],
  kStudio:["La chiave dello studio, ancora bagnata.","L'anello è incrostato di sale, come se fosse stata a lungo nell'acqua."],
  kNursery:["Una chiave piccola con un nastro azzurro sbiadito.","Sul nastro, ricamato: «per il bambino che non è nato»."],
  kBaule:["Una chiave di ferro con un cartellino.","Sul retro del cartellino: «baule di O. — 1790. Non aprire»."],
  carillon:["Un carillon di legno scuro. Suona un minuetto.","Sotto la base, inciso: «a Ines, sposa, 14 novembre 1742»."],
  crank:["Una manovella di ferro.","Sul manico, a punzone: «paratoia della galleria»."],
  kBotola:["La chiave del lucchetto della botola.","È nuova, ma ha già il sale nelle scanalature."]};
function examineItem(k){const o=PICKS[k];if(!o)return;closeNote();paused=true;const tx=ITEXT[k]||[ITEMS[k],null];
  examine(ITEMS[k],o,tx[0],tx[1],()=>{S.flags['x_'+k]=1;if(k==='carillon'&&S.docs.includes('lapide')&&!S.flags.nomeInes){S.flags.nomeInes=1;setTimeout(()=>G.say("Ines. La Sposa della lapide cancellata aveva un nome, e adesso lo sai."),300);}})
    .then(()=>{paused=msgOpen();});}
G.film=(id,after)=>{if(S.flags['f_'+id])return after&&after();S.flags['f_'+id]=1;const go=()=>{if(!inGame()||msgOpen()||vignetteOpen())return setTimeout(go,500);showVig(id,false,after);};go();};
function vigTick(){if(!OPT.ded){vigQ.length=0;return;}if(!vigQ.length||vignetteOpen()||!inGame()||paused||msgOpen()||threat||!alive)return;showVig(vigQ.shift());}
let dedT=0,dedTick=0;function checkDed(){const nw=DEDUZ.filter(d=>d.when()&&!S.flags['s_'+d.id]);if(!nw.length)return;nw.forEach(d=>{S.flags['s_'+d.id]=1;vigQ.push(d.id);});
  const e=$('dedI');e.textContent=G.touch?'Nuova deduzione nel taccuino':'Nuova deduzione nel taccuino (T)';e.classList.add('show');clearTimeout(dedT);dedT=setTimeout(()=>e.classList.remove('show'),3800);sfx.pick();}
let rnT=0;function roomName(){if(!OPT.rn||!room.name)return;const e=$('rname');e.textContent=room.name;e.classList.add('show');clearTimeout(rnT);rnT=setTimeout(()=>e.classList.remove('show'),2600);}
function togglePause(){const ov=['intro','dead','end'].some(id=>$(id).style.display&&$(id).style.display!=='none');if(ov&&!userPause)return;
  if($('intro').style.display!=='none'&&!userPause)return;
  userPause=!userPause;if(userPause){prePause=paused;paused=true;}else paused=prePause;$('pause').style.display=userPause?'flex':'none';hold(userPause);keys.clear();}
$('pbtn').addEventListener('pointerdown',e=>{e.preventDefault();togglePause();});$('resume').addEventListener('click',()=>{if(userPause)togglePause();});
addEventListener('blur',()=>{if(!userPause&&$('intro').style.display==='none'&&alive)togglePause();});
const keys=new Set();let jx=0,jy=0,sid=null;
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
  if(vignetteOpen()){if(!e.repeat&&['Space','Enter','Escape','KeyE'].includes(e.code))document.getElementById('vskip').click();return;}
  if(puzzleOpen())return;
  if(e.code==='KeyP'&&!e.repeat){togglePause();return;}
  if(e.code==='KeyC'&&!e.repeat&&!userPause){photo();return;}
  if(e.code==='KeyG'&&!e.repeat&&!userPause){video();return;}
  if(e.code==='KeyV'&&!e.repeat&&inGame()){OPT.cam=OPT.cam==='cine'?'spalle':OPT.cam==='spalle'?'pov':'cine';lastShot=null;saveOpt();syncOpt();return;}
  if(e.code==='Escape'&&!e.repeat){toMenu();return;}
  if(e.code==='KeyT'&&!e.repeat&&!userPause){if($('note').style.display==='flex')closeNote();else if(inGame())openNote();return;}
  if(userPause)return;
  if(choices&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD'].includes(e.code)){if(!e.repeat){const n=choices.length,up=['ArrowUp','ArrowLeft','KeyW','KeyA'].includes(e.code);chSel=(chSel+(up?n-1:1))%n;markSel();}return;}
  if(!e.repeat){if(['KeyE','Space','Enter'].includes(e.code))action();if(choices&&/^Digit[1-4]$/.test(e.code))pickChoice(+e.code.slice(5)-1);if(e.code==='KeyF')(held?struggle():S.items.poker?strike():shove());if(e.code==='KeyQ'||e.code==='KeyR')dodge();}keys.add(e.code);});
addEventListener('keyup',e=>keys.delete(e.code));
const stick=$('stick'),knob=$('knob');
function stickMove(e){const r=stick.getBoundingClientRect();let dx=(e.clientX-r.left-r.width/2)/50,dy=(e.clientY-r.top-r.height/2)/50;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}
  jx=dx;jy=dy;knob.style.transform=`translate(${dx*44}px,${dy*44}px)`;}
stick.addEventListener('pointerdown',e=>{sid=e.pointerId;stick.setPointerCapture(sid);stickMove(e);});
stick.addEventListener('pointermove',e=>{if(e.pointerId===sid)stickMove(e);});
const stickEnd=e=>{if(e.pointerId!==sid)return;sid=null;jx=jy=0;knob.style.transform='';};
stick.addEventListener('pointerup',stickEnd);stick.addEventListener('pointercancel',stickEnd);
for(const [b,f] of[[hitB,action],[dodgeB,()=>dodge()]])b.addEventListener('pointerdown',e=>{e.preventDefault();resume();f();});
msg.addEventListener('pointerdown',e=>{e.preventDefault();closeMsg();});
const cv=renderer.domElement;
const ptrs=new Map();let pinch=0;
const zoomBy=f=>{zoom=Math.max(.4,Math.min(1.7,zoom*f));lookEnd=t+2.5;};
cv.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(e.deltaY*.0012));},{passive:false});
cv.addEventListener('pointerdown',e=>{ptrs.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);
  if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);dragId=null;}
  else if(dragId===null){dragId=e.pointerId;dragX=e.clientX;dragY=e.clientY;}});
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptrs.size===2){const [a,b]=[...ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoomBy(pinch/d);pinch=d;}});
const ptrEnd=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=0;};cv.addEventListener('pointerup',ptrEnd);cv.addEventListener('pointercancel',ptrEnd);
cv.addEventListener('pointermove',e=>{if(e.pointerId!==dragId)return;lookYaw-=(e.clientX-dragX)*.005;lookPitch+=(e.clientY-dragY)*.004;dragX=e.clientX;dragY=e.clientY;});
const dragEnd=e=>{if(e.pointerId===dragId){dragId=null;lookEnd=t+2.5;}};cv.addEventListener('pointerup',dragEnd);cv.addEventListener('pointercancel',dragEnd);
let saved=null;try{saved=localStorage.getItem(KEY);}catch(e){}
// tema del menu: parte subito se il browser lo consente, altrimenti al primo tocco o tasto
const menuUp=()=>$('intro').style.display!=='none';
themePlay().then(ok=>{if(ok)return;const kick=e=>{if(e.target&&e.target.id==='go')return;if(menuUp())themePlay();removeEventListener('pointerdown',kick,true);removeEventListener('keydown',kick,true);};
  addEventListener('pointerdown',kick,true);addEventListener('keydown',kick,true);});
// ---------- foto e video ----------
const stamp=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return`${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`;};
async function deliver(blob,name){const f=new File([blob],name,{type:blob.type});
  if(G.touch&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Villafosca'});return;}catch(e){if(e.name==='AbortError')return;}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
let wantShot=false,rec=null,recT0=0,recTick=0;
function photo(){if(!inGame())return;wantShot=true;sfx.pick();const fl=$('flash');fl.classList.add('on');setTimeout(()=>fl.classList.remove('on'),60);}
function grabShot(){wantShot=false;renderer.domElement.toBlob(b=>{if(b)deliver(b,'villafosca-'+stamp()+'.png');},'image/png');}
function video(){if(rec){rec.stop();return;}if(!inGame()||!window.MediaRecorder)return say('Questo browser non permette di registrare video.');
  const st=renderer.domElement.captureStream(30),as=audioStream();if(as)as.getAudioTracks().forEach(tr=>st.addTrack(tr));
  const mt=['video/mp4;codecs=avc1,mp4a.40.2','video/mp4;codecs=avc1','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(m=>MediaRecorder.isTypeSupported(m))||'';
  const ch=[];try{rec=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:6e6}:{});}catch(e){rec=null;return say('Non riesco ad avviare la registrazione.');}
  rec.ondataavailable=e=>{if(e.data.size)ch.push(e.data);};
  rec.onstop=()=>{const type=rec.mimeType||mt||'video/webm',b=new Blob(ch,{type});rec=null;$('recB').classList.remove('on');$('recI').textContent='';clearInterval(recTick);st.getTracks().forEach(tr=>{if(tr.kind==='video')tr.stop();});
    deliver(b,'villafosca-'+stamp()+(type.includes('mp4')?'.mp4':'.webm'));};
  rec.start(1000);recT0=performance.now();$('recB').classList.add('on');
  recTick=setInterval(()=>{const s=Math.floor((performance.now()-recT0)/1000);$('recI').textContent='● REC '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s>=120&&rec)rec.stop();},250);}
$('shotB').addEventListener('click',e=>{e.stopPropagation();photo();});$('recB').addEventListener('click',e=>{e.stopPropagation();video();});
$('nbtn').addEventListener('click',()=>{if(inGame()&&!userPause)openNote();});$('nclose').addEventListener('click',closeNote);
$('go').disabled=true;$('ld').textContent='Caricamento dei modelli… 0%';
Promise.all([loadModels(p=>{$('ld').textContent='Caricamento dei modelli… '+Math.round(p*100)+'%';}).catch(e=>console.warn('Modelli non caricati, uso le figure semplici',e)),
  loadVeg().then(()=>ROOMS.est.plantTrees(ROOMS.est))])
  .finally(()=>{$('ld').textContent='';$('go').disabled=false;if(saved)$('cont').style.display='inline-block';
    // gli arredi arrivano dopo, mentre si gioca: fino ad allora restano i pezzi disegnati
    loadProps().catch(e=>console.warn('Arredi non caricati',e)).then(()=>loadMice()).then(()=>miceEnter(room,cur)).catch(e=>console.warn('Topi non caricati',e));});
$('go').addEventListener('click',()=>{if(inMenu){try{localStorage.removeItem(KEY);sessionStorage.setItem('vfNew','1');}catch(e){}location.reload();return;}inMenu=true;startAudio();themeStop();nextGhost=t+40+R()*40;S.docs=['incarico'];updHud();$('intro').style.display='none';paused=false;S.flags.v_est=1;armAll();snapshot();
  say("Valli di Malacqua, 14 novembre 1924. Il Demanio mi ha mandato a fare l'inventario di Villafosca, la villa dei conti Fosca, disabitata da ventisette anni: da quando i due fratelli sparirono nella palude. Il vetturino mi ha lasciato al cancello ed è ripartito senza aspettare la mancia. È notte, e la nebbia sale dalle valli.",()=>{room.enter(room,true,t);roomName();});});
$('cont').addEventListener('click',()=>{startAudio();themeStop();hold(false);inMenu=true;$('intro').style.display='none';restore(saved);});
try{if(sessionStorage.getItem('vfNew')){sessionStorage.removeItem('vfNew');const w=setInterval(()=>{if(!$('go').disabled){clearInterval(w);$('go').click();}},200);}}catch(e){}
$('retry').addEventListener('click',()=>{resume();if(lastSnap)restore(lastSnap);else location.reload();});
$('again').addEventListener('click',()=>location.reload());

// ---------- ciclo principale ----------
const lastIn={x:0,z:0,r:null};const AUTO={};let visChk=0,hidT=0,seeT=0,autoOn=false;
// il perito si vede dall'inquadratura? niente muri in mezzo e dentro il campo visivo
function seen(s){const P=H.g.position,p=s.p;tv.set(P.x-p[0],P.y+1.2-p[1],P.z-p[2]);const d=tv.length();if(d<.5)return true;tv.divideScalar(d);
  const lx=s.t[0]-p[0],ly=s.t[1]-p[1],lz=s.t[2]-p[2],ll=Math.hypot(lx,ly,lz)||1;if((tv.x*lx+tv.y*ly+tv.z*lz)/ll<Math.cos(.62))return false;
  ray.set(camT.clone().set(p[0],p[1],p[2]),tv);ray.far=d-.4;return !ray.intersectObjects(room.camMeshes,false).length;}
// ---------- camera: candidati per le inquadrature automatiche, punteggio, muri trasparenti, soggettiva ----------
let autoPick=null,autoHold=0,shElev=0,povYaw=null;const tvA=new THREE.Vector3(),tvB=new THREE.Vector3();
function camCands(r){if(r._cc)return r._cc;const out=[];
  for(const q of r.rects){const [x0,x1,z0,z1,h=4.5]=q,sm=(x1-x0)*(z1-z0)<30,y=Math.min(h-.25,sm?h-.25:3.9),m=.32;
    for(const [x,z] of[[x0+m,z0+m],[x1-m,z0+m],[x0+m,z1-m],[x1-m,z1-m],[(x0+x1)/2,z0+m],[(x0+x1)/2,z1-m],[x0+m,(z0+z1)/2],[x1-m,(z0+z1)/2]])out.push({p:[x,y,z]});}
  for(const s of r.shots||[])if(Array.isArray(s.p)&&Array.isArray(s.t))out.push({p:s.p,auth:s});return r._cc=out;}
function camScore(c,P,cur){const head=P.y+1.25,dx=P.x-c.p[0],dz=P.z-c.p[2],dy=head-c.p[1],d=Math.hypot(dx,dz)||.01;let s=0;
  s-=d<1.8?6+(1.8-d)*4:Math.abs(d-4.6)*.45;
  if(Math.atan2(-dy,d)>1.05)s-=3;
  // meglio alle spalle o di tre quarti: si vede dove va
  s+=((dx*-Math.sin(heading)+dz*-Math.cos(heading))/d)*1.3;
  if(c.auth&&c.auth.in(P.x,P.z))s+=2.5;
  tvA.set(dx,dy,dz);const L=tvA.length();tvA.divideScalar(L);ray.set(tvB.set(c.p[0],c.p[1],c.p[2]),tvA);ray.far=L-.35;if(ray.intersectObjects(room.camMeshes,false).length)s-=20;
  // anche i piedi: se un mobile copre metà del perito si preferisce un'altra camera
  tvA.set(dx,P.y+.3-c.p[1],dz);const L2=tvA.length();tvA.divideScalar(L2);ray.set(tvB,tvA);ray.far=L2-.35;if(ray.intersectObjects(room.camMeshes,false).length)s-=3;
  return s;}
// muri e mobili che si mettono tra la camera e il perito diventano semitrasparenti, e tornano pieni quando non coprono più
const FADED=new Map();let fadeNext=0;const rayF=new THREE.Raycaster();
function fadeClear(){for(const [o,f] of FADED){o.material=f.m0;}FADED.clear();}
function fadeTick(dt,t,P){if(room.cobs)for(const w of room.cobs){const v=w.position.distanceTo(cam.position)>1.1;if(w.visible!==v)w.visible=v;}if(t>fadeNext){fadeNext=t+.1;const now=new Set();
    for(const hy of[1.25,.5]){tvA.set(P.x,P.y+hy,P.z).sub(cam.position);const L=tvA.length();if(L<.6)continue;tvA.divideScalar(L);rayF.set(cam.position,tvA);rayF.far=L-.35;
      for(const h of rayF.intersectObject(room.group,true)){const o=h.object;if(!o.isMesh||o.isSkinnedMesh||o.isReflector||o.userData.noFade)continue;const mt=o.material;if(!mt||Array.isArray(mt)||mt.depthWrite===false||(mt.transparent&&!FADED.has(o)))continue;now.add(o);}}
    for(const o of now){let f=FADED.get(o);if(!f){const m=o.material.clone();m.transparent=true;m.depthWrite=false;f={m0:o.material,m,k:1};o.material=m;FADED.set(o,f);}f.want=.25;}
    for(const [o,f] of FADED)if(!now.has(o))f.want=1;}
  for(const [o,f] of FADED){f.k+=(f.want-f.k)*Math.min(1,dt*7);f.m.opacity=f.k*(f.m0.opacity??1);if(f.want===1&&f.k>.97){o.material=f.m0;f.m.dispose();FADED.delete(o);}}}
// soggettiva: gli occhi del perito. Per evitare la nausea: niente ondeggiare della testa, rotazione addolcita, campo ampio,
// un puntino fermo al centro e i bordi dello schermo che si scuriscono mentre si gira
const povDot=document.createElement('div');povDot.id='povdot';document.body.append(povDot);const povV=document.createElement('div');povV.id='povv';document.body.append(povV);
function povCam(dt,P){if(povYaw===null||lastShot!=='pov'){povYaw=heading;lastShot='pov';G.cuts=(G.cuts||0)+1;}let dy=heading-povYaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));
  const turnRate=Math.abs(dy)/Math.max(dt,.001);povYaw+=dy*Math.min(1,dt*(OPT.cm?5:8));
  const fx=-Math.sin(povYaw),fz=-Math.cos(povYaw);cam.position.set(P.x+fx*.2,P.y+1.6,P.z+fz*.2);
  const pit=lookPitch*.9-.06;cam.lookAt(P.x+fx*4,P.y+1.6+Math.tan(pit)*4,P.z+fz*4);if(lookYaw)cam.rotateY(lookYaw*.8);
  const fv=OPT.cm?78:72;if(Math.abs(cam.fov-fv)>.05||cam.near!==.28){cam.fov+=(fv-cam.fov)*Math.min(1,dt*4);cam.near=.28;cam.updateProjectionMatrix();}
  povV.style.opacity=Math.min(.75,turnRate*.18).toFixed(2);}
const pbtnEl=$('pbtn'),SHOULDER={},clock=new THREE.Clock(),tv=new THREE.Vector3(),camT=new THREE.Vector3(),ray=new THREE.Raycaster();
renderer.setAnimationLoop(()=>{const clockDt=clock.getDelta(),dt=Math.min(clockDt,.05);t+=dt;const P=H.g.position;
  // movimento "tank"
  let fwd=0,turn=0,run=keys.has('ShiftLeft')||keys.has('ShiftRight');
  if(keys.has('ArrowUp')||keys.has('KeyW'))fwd=1;if(keys.has('ArrowDown')||keys.has('KeyS'))fwd=-1;
  if(keys.has('ArrowLeft')||keys.has('KeyA'))turn=1;if(keys.has('ArrowRight')||keys.has('KeyD'))turn=-1;
  // joystick touch: spingi verso l'alto e il perito va avanti sullo schermo, a destra va a destra;
  // il riferimento della camera resta quello di quando hai toccato, così un cambio d'inquadratura non inverte la direzione
  const jm=Math.hypot(jx,jy);let jh=null;
  if(jm>.2){if(!stickF){const fx=camT.x-cam.position.x,fz=camT.z-cam.position.z,l=Math.hypot(fx,fz)||1;stickF=[fx/l,fz/l];}
    const [fx,fz]=stickF,dx=fx*-jy+-fz*jx,dz=fz*-jy+fx*jx;jh=Math.atan2(-dx,-dz);fwd=Math.min(1,jm);if(jm>.9)run=true;}
  else if(sid===null)stickF=null;
  if(msgOpen()&&!choices&&!userPause){const mv=fwd||turn;if(!mv)msgArmed=true;else if(msgArmed)closeMsg();}
  let spd=0;
  if(jh!==null&&!paused&&alive){let d=jh-heading;d=Math.atan2(Math.sin(d),Math.cos(d));heading+=Math.sign(d)*Math.min(Math.abs(d),9*dt);if(Math.abs(d)>1.2)fwd*=.15;}
  turnV+=((paused||!alive?0:turn*2.4)-turnV)*Math.min(1,dt*(turn?7:10));
  if(!paused&&alive){heading+=turnV*dt;spd=fwd>0?fwd*(run?3:1.6):fwd*.9;if(S.hp<2)spd*=.75;if(room.slow)spd*=room.slow();if(t-atkT<atkDur*.85)spd=0;if(held)spd=0,turnV=0;
    if(t-rollT<rollDur){const k=(t-rollT)/rollDur;spd=rollDir*(k<.75?3.4:1.2);}
    else if(mv===LUNGE&&t-atkT<atkDur*.45)spd=mv.lunge/(atkDur*.45);
    lastSpd=spd;
    move(P,-Math.sin(heading)*spd*dt,-Math.cos(heading)*spd*dt,.3,colsAt(P.y));if(room.ground)P.y=room.ground(P.x,P.z,P.y);}
  // rete di sicurezza: se per qualunque motivo il perito si trova fuori dalle pareti della stanza, torna all'ultimo punto valido
  if(room.rects&&room.rects.length&&!room.ground){const inside=room.rects.some(q=>P.x>q[0]-.05&&P.x<q[1]+.05&&P.z>q[2]-.05&&P.z<q[3]+.05);
    if(inside){lastIn.x=P.x;lastIn.z=P.z;lastIn.r=cur;}else if(lastIn.r===cur){P.x=lastIn.x;P.z=lastIn.z;}else{const q=room.rects[0];P.x=Math.min(q[1]-.6,Math.max(q[0]+.6,P.x));P.z=Math.min(q[3]-.6,Math.max(q[2]+.6,P.z));}}
  H.g.rotation.y=heading;
  if(!paused&&alive)pushTick(dt,t,P,spd>=0?[-Math.sin(heading),-Math.cos(heading)]:[Math.sin(heading),Math.cos(heading)],Math.abs(spd),room);
  phase+=Math.abs(spd)*dt*4.2;const sw=Math.min(Math.abs(spd),1)*.5;
  H.legL.rotation.x=Math.sin(phase)*sw;H.legR.rotation.x=-Math.sin(phase)*sw;H.body.position.y=H.rig?0:Math.abs(Math.cos(phase))*.06*sw;
  if(Math.abs(spd)>.1&&Math.floor(phase/Math.PI)!==lastStep){lastStep=Math.floor(phase/Math.PI);(room.water>.08||room.tide)?sfx.wade():sfx.stepK((cur==='atr'&&P.y>.05&&P.y<2.95)||cur==='tor'?'stairs':room.stepK||(OUTR.has(cur)?'grass':'stone'),Math.abs(spd)>2.2);}
  // spada
  const ap=(t-atkT)/atkDur;
  if(ap>=0&&ap<1&&mv){if(!H.model)H.armL.rotation.x=2.4*Math.sin(Math.PI*ap);
    if(!swDone&&ap>mv.hit-.14){swDone=true;sfx.swish(mv.p);}
    if(!hitDone&&ap>mv.hit){hitDone=true;swordHit();}}
  else H.armL.rotation.x=-Math.sin(phase)*sw*.8;
  if(H.rig)H.rig(dt,phase,spd/1.6,-1);
  // inquadratura fissa
  const lk=keys.has('KeyJ')-keys.has('KeyL'),lp=keys.has('KeyI')-keys.has('KeyK');
  if(lk||lp){lookYaw+=lk*1.2*dt;lookPitch+=lp*.8*dt;lookEnd=t+2.5;}
  if(dragId!==null)lookEnd=t+2.5;
  const zk=(keys.has('Equal')||keys.has('NumpadAdd')||keys.has('KeyU'))-(keys.has('Minus')||keys.has('NumpadSubtract')||keys.has('KeyO'));if(zk)zoomBy(Math.exp(-zk*dt*1.2));
  if(t>lookEnd){const k=1-Math.min(1,dt*1.5);lookYaw*=k;lookPitch*=k;zoom=1+(zoom-1)*k;}
  lookYaw=Math.max(-1,Math.min(1,lookYaw));lookPitch=Math.max(-.35,Math.min(.45,lookPitch));
  let s0=room.shots.find(q=>q.in(P.x,P.z)),s={p:s0.p.call?s0.p(P):s0.p,t:s0.t.call?s0.t(P):s0.t};
  // visuale dalle spalle: dietro al perito, un po' a destra; il bersaglio è scritto in modo che, mescolato col perito come nelle inquadrature fisse, cada poco davanti a lui
  // la camera non è agganciata rigidamente: il suo orientamento insegue quello del perito con una molla e una velocità massima
  // (meno scatti = meno nausea); con il movimento ridotto insegue più piano e la scena non "respira"
  const ceilY=(room.rects&&room.rects[0]&&room.rects[0][4]||9)-.18,small=!!(room.rects&&room.rects[0]&&(room.rects[0][1]-room.rects[0][0])*(room.rects[0][3]-room.rects[0][2])<30);
  if(OPT.cam==='spalle'){s0=SHOULDER;if(camYaw===null||lastShot!==SHOULDER)camYaw=heading;let dy=heading-camYaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));
    const mx=(OPT.cm?1.4:2.4)*dt;camYaw+=Math.max(-mx,Math.min(mx,dy*Math.min(1,dt*(OPT.cm?2.2:3.5))));
    const sx=-Math.sin(camYaw),sz=-Math.cos(camYaw),ty=1.55+P.y;
    // il punto guardato sta poco davanti al perito, ma mai oltre un muro
    let la=1.4;ray.set(tvB.set(P.x,ty,P.z),tvA.set(sx,0,sz));ray.far=1.7;{const h=ray.intersectObjects(room.camMeshes,false)[0];if(h)la=Math.max(.15,h.distance-.35);}
    const tx=P.x+sx*la,tz=P.z+sz*la;
    s={p:[P.x-sx*2.5-sz*.45,P.y+2.05,P.z-sz*2.5+sx*.45],t:[(tx-.4*P.x)/.6,(ty-.4*(1.2+P.y))/.6,(tz-.4*P.z)/.6]};}
  // inquadrature fisse scelte da sole: negli interni la camera sceglie, tra gli angoli alti, le metà delle pareti e le inquadrature scritte per la stanza,
  // quella che vede meglio il perito (niente in mezzo, distanza giusta, possibilmente alle sue spalle per vedere dove va); cambia solo quando conviene davvero
  else if(OPT.cam==='cine'&&room.rects&&room.rects.length){const cc=camCands(room);
    if(t>visChk||!autoPick){visChk=t+.25;let best=null,bs=-1e9,curS=-1e9;for(const c of cc){const sc=camScore(c,P,s0);if(sc>bs){bs=sc;best=c;}if(c===autoPick)curS=sc;}
      hidT=curS<-10?hidT+.25:0;if(!autoPick||(t>autoHold&&(bs>curS+1.6||hidT>=.3))){if(best!==autoPick){autoPick=best;autoHold=t+1.1;}}}
    const c=autoPick;s0=c.auth||c;s={p:c.p,t:c.auth&&c.auth.in(P.x,P.z)?(s0.t.call?s0.t(P):s0.t):[P.x,(P.y+1.15-.4*(1.2+P.y))/.6,P.z]};}
  else if(OPT.cam==='cine'){if(t>visChk){visChk=t+.15;const vis=seen(s);hidT=vis?0:hidT+.15;seeT=vis?seeT+.15:0;if(hidT>=.3)autoOn=true;else if(autoOn&&seeT>=.9)autoOn=false;}
    if(autoOn){s0=AUTO;let dx=-Math.sin(heading),dz=-Math.cos(heading);const tx=P.x,ty=P.y+1,tz=P.z;s={p:[P.x-dx*3.4,P.y+3.6,P.z-dz*3.4],t:[(tx-.4*P.x)/.6,(ty-.4*(1.2+P.y))/.6,(tz-.4*P.z)/.6]};}}
  if(OPT.cam==='pov'){povCam(dt,P);}else{
  if(H.g&&!H.g.visible)H.g.visible=true;
  if(s0!==lastShot){lastShot=s0;G.cuts=(G.cuts||0)+1;camT.set(s.t[0]*.6+P.x*.4,s.t[1]*.6+(1.2+P.y)*.4,s.t[2]*.6+P.z*.4);lookYaw=lookPitch=0;zoom=1;shElev=0;}
  // la camera resta al suo posto ma segue con calma il perito, con un lieve respiro
  camT.lerp(tv.set(s.t[0]*.6+P.x*.4,s.t[1]*.6+(1.2+P.y)*.4,s.t[2]*.6+P.z*.4),Math.min(1,dt*(s0===SHOULDER||s0===AUTO?4:1.8)));
  const ox=s.p[0]-camT.x,oy=s.p[1]-camT.y,oz=s.p[2]-camT.z,rad=Math.hypot(ox,oy,oz),az=Math.atan2(ox,oz)+lookYaw;let el=Math.asin(oy/rad)+lookPitch;
  let cd=rad*zoom;
  // dalle spalle: se dietro c'è un muro, la camera si accorcia; se finirebbe troppo vicina, sale e guarda dall'alto sopra la spalla
  if(s0===SHOULDER){let want=0,free=cd;for(const e of[0,.4,.75,1.1]){const ee=el+e;tv.set(Math.sin(az)*Math.cos(ee),Math.sin(ee),Math.cos(az)*Math.cos(ee));ray.set(camT,tv);ray.far=cd+.3;const h=ray.intersectObjects(room.camMeshes,false)[0];
      const fr=h?h.distance-.3:cd;if(e===0)free=fr;if(fr>=Math.min(cd,1.7)){want=e;free=fr;break;}want=e;free=Math.max(free,fr);}
    shElev+=(want-shElev)*Math.min(1,dt*3);el+=shElev;}
  const dir=tv.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
  if(s0===SHOULDER||s0===AUTO||Math.abs(lookYaw)>.01||Math.abs(lookPitch)>.01||Math.abs(zoom-1)>.01){ray.set(camT,dir);ray.far=cd+.3;const hit=ray.intersectObjects(room.camMeshes,false)[0];if(hit)cd=Math.max(.5,hit.distance-.3);}
  const br=(s0===SHOULDER||s0===AUTO||OPT.cm)?0:1;cam.position.set(camT.x+dir.x*cd+Math.sin(t*.21)*.12*cd/rad*br,Math.min(ceilY,Math.max(.3,camT.y+dir.y*cd+Math.sin(t*.17)*.06*br)),camT.z+dir.z*cd);
  // controllo finale: tra il perito e la camera non deve restare nulla (soffitto compreso); se c'è, la camera si avvicina
  if(s0===SHOULDER||s0===AUTO){tvA.subVectors(cam.position,camT);const L=tvA.length();if(L>.3){tvA.divideScalar(L);ray.set(camT,tvA);ray.far=L+.2;const h=ray.intersectObjects(room.camMeshes,false)[0];if(h)cam.position.copy(camT).addScaledVector(tvA,Math.max(.45,h.distance-.3));}
    if(room.rects&&room.rects.length&&!room.rects.some(q=>cam.position.x>q[0]+.1&&cam.position.x<q[1]-.1&&cam.position.z>q[2]+.1&&cam.position.z<q[3]-.1)){const q=room.rects.find(q=>camT.x>q[0]&&camT.x<q[1]&&camT.z>q[2]&&camT.z<q[3])||room.rects[0];
      cam.position.x=Math.max(q[0]+.15,Math.min(q[1]-.15,cam.position.x));cam.position.z=Math.max(q[2]+.15,Math.min(q[3]-.15,cam.position.z));}}
  // nelle stanze piccole la camera allarga il campo per vedere quasi tutta la stanza
  {const fv=s0===SHOULDER?(OPT.cm?62:56)+(small?8:0):small?64:50;if(cam.fov!==fv){cam.fov+=(fv-cam.fov)*Math.min(1,dt*4);if(Math.abs(cam.fov-fv)<.05)cam.fov=fv;cam.updateProjectionMatrix();}}cam.lookAt(camT);}
  fadeTick(dt,t,P);
  if(OPT.cam!=='pov'&&cam.near!==.1){cam.near=.1;cam.updateProjectionMatrix();}{const pv=OPT.cam==='pov'&&inGame()?'block':'none';if(povDot.style.display!==pv){povDot.style.display=pv;povV.style.display=pv;}}
  // luce: niente lanterna. Ogni stanza ha la sua penombra; attorno al perito resta solo il chiarore che serve a vedere dove si mette i piedi
  const scared=t<scareEnd;
  if(room.sconces)room.sconces.forEach((c,i)=>{const f=(.93+.04*Math.sin(t*9+i*2)+.03*Math.sin(t*23+i))*(R()<.004?.3:1)*(scared?.5+.5*R():1);c.f=f;c.l.intensity=c===room._shS?0:c.b*f;c.m.material.emissiveIntensity=1.6*f;});
  for(const c of room.cabs||[])if(c.anim){const k=Math.min(1,(t-c.anim.t0)/.55);cabOpen(c,k);if(k>=1)c.anim=null;}
  for(const d of room.doors)if(d.anim){const k=Math.min(1,(t-d.anim.t0)/.6),a=d.anim.shake?Math.sin(k*Math.PI*6)*.03*(1-k):-1.35*d.dir*(1-Math.pow(1-k,3));d.pivot.rotation.y=a;if(d.pivot2)d.pivot2.rotation.y=-a;if(d.anim.shake&&k>=1)d.anim=null;}
  for(const c of room.flick){c.l.intensity=c.b*(.8+.2*Math.sin(t*11+c.l.position.x)+.1*R());c.f.scale.x=1+.15*Math.sin(t*13);}
  if(room.update)room.update(room,dt,t,{paused,threat,P});
  miceUpdate(dt,t,P,room,paused);ambUpdate(dt,t,P,hemi,paused);
  // dove guarda il perito: il Risalito più vicino, altrimenti la cosa da esaminare più vicina davanti a lui
  {let L=null,bd=6;for(const c of CR){if(c.room!==cur||!c.active)continue;const C=c.g.position,d=Math.hypot(C.x-P.x,C.z-P.z);if(d<bd){bd=d;L=(H.look=H.look||new THREE.Vector3()).set(C.x,C.y+1.55,C.z);}}
    if(!L){const [fx,fz]=fwdV();let b2=3.2;for(const h of room.H||[]){if(h.door||(h.on&&!h.on()))continue;const dx=h.x-P.x,dz=h.z-P.z,d=Math.hypot(dx,dz);if(d<b2&&d>.3&&(dx*fx+dz*fz)/d>-.1){b2=d;L=(H.look=H.look||new THREE.Vector3()).set(h.x,.95,h.z);}}}
    if(!L&&H.look)H.look=null;}
  if(!paused&&alive&&inGame()&&S.hp<=1&&t>nextBreath){nextBreath=t+1.9+R()*.6;sfx.breath&&sfx.breath();}
  // la casa vive: porte lontane; e, una volta viste le valli, la marea che si sente salire sotto i pavimenti
  if(!paused&&inGame()&&t>nextFar){nextFar=t+45+R()*60;const z=ZONE(cur);if(z==='casa'||z==='ovest')sfx.farDoor();}
  if(!paused&&inGame()&&S.flags.v_val&&t>nextTide){nextTide=t+22+R()*20;const z=ZONE(cur);if(z!=='valli')sfx.tide();}
  // suoni d'ambiente
  if(t>nextTick){if(room.amb&&room.amb.tick)sfx.tick(tickN++%2);nextTick=Math.ceil(t);}
  if(room.amb&&room.amb.drip&&t>nextDrip){sfx.drip();nextDrip=t+1.2+R()*4;}
  if(room.amb&&room.amb.wolves&&t>nextHowl){sfx.howl();nextHowl=t+14+R()*16;}
  // olio lanciato e fiamme
  if(proj&&!paused){proj.k+=dt/.45;const k=Math.min(1,proj.k);
    projM.position.set(proj.sx+(proj.tx-proj.sx)*k,1.1+Math.sin(k*Math.PI)*.8-k,proj.sz+(proj.tz-proj.sz)*k);
    if(k>=1){projM.visible=false;fire={x:proj.tx,z:proj.tz,end:t+4};proj=null;sfx.fire();}}
  if(fire){const life=fire.end-t;
    if(life<=0){fire=null;fireL.intensity=0;}
    else{const k=Math.min(1,life),y0=(room.water||0)+(room.ground?room.ground(fire.x,fire.z,P.y):0);
      if(!fire.sc&&!room.water){fire.sc=scorch(1.8);fire.sc.position.set(fire.x,y0+.02,fire.z);room.group.add(fire.sc);fire.sc.material.opacity=0;}
      if(fire.sc)fire.sc.material.opacity=Math.min(.9,fire.sc.material.opacity+dt*.4);
      if(!paused)burn(fire.x,y0+.02,fire.z,.55*Math.min(1,k+.3),.35*k,k,dt);
      fireL.position.set(fire.x,y0+.7,fire.z);fireL.intensity=(4+Math.sin(t*23)+R()*.6)*k;
      for(const c of CR)if(c.room===cur&&c.active&&Math.hypot(c.g.position.x-fire.x,c.g.position.z-fire.z)<1.1)c.ignite();}}
  // Risaliti
  if(held&&!paused){if(t>held.until||!alive)release(false);else{const C=held.c.g.position;H.g.rotation.z=Math.sin(t*30)*.03;}}
  let dist=99;threat=false;
  for(const c of CR){const d=c.update(dt,t,{cur,P,moving:Math.abs(spd)>.1,running:Math.abs(spd)>2.2,colsFor:colsAt,ground:room.ground&&room.ground.bind(room),route:room.route&&room.route.bind(room),paused,alive});if(c.room===cur&&(c.active||c.state==='rise')){threat=true;dist=Math.min(dist,d);}}
  setGrowl(threat?Math.max(0,1-dist/9)*.3:0);
  zoneTick(threat&&alive?Math.max(0,Math.min(1,1.3-dist/8)):0);bedLevel(threat&&alive?.45:1);
  scareTick(dt,t,{room,cur,P,zone:ZONE(cur),threat:threat||!alive,paused,inGame:inGame(),busy:msgOpen()||vignetteOpen()||puzzleOpen()||!!held,S,G,alive:()=>inGame()&&!paused&&alive,hard:OPT.df==='i'});
  // versi dei Risaliti, posizionati a destra o a sinistra rispetto alla camera
  if(!paused&&alive)for(const c of CR){if(c.room!==cur||!(c.active||c.state==='rise'))continue;const C=c.g.position,d=Math.hypot(C.x-P.x,C.z-P.z);
    if(!c.nextV){c.nextV=t+.4+R()*1.5;continue;}
    if(t>c.nextV&&d<16){tv.set(C.x-cam.position.x,0,C.z-cam.position.z).normalize();const e=cam.matrixWorld.elements,rl=Math.hypot(e[0],e[2])||1,rx=e[0]/rl,rz=e[2]/rl;
      risVoice('idle',d,tv.x*rx+tv.z*rz);c.nextV=t+(d<4?1.6:2.6)+R()*(d<4?2:4.5);}}
  // presenze: quando il protagonista è solo, ogni tanto un respiro nel buio
  if(!threat&&!paused&&alive&&t>nextGhost){if(nextGhost)ghost();nextGhost=t+55+R()*70;}
  setMusic(threat&&alive?(dist<4?1:.7):0);musicUpdate();
  hitB.classList.toggle('ctx',(threat&&alive&&dist<4.5)||!!held);dodgeB.classList.toggle('ctx',threat&&alive&&dist<6&&!held);
  if(threat&&!paused&&dist<7&&t>nextBeat){sfx.beat();nextBeat=t+.45+dist*.09;}
  fxUpdate(paused?0:dt);if(!paused)bloodTick(dt,cur);if(!paused)actsTick(t,cur,room,P);if(t>dedTick&&inGame()&&!msgOpen()){dedTick=t+1;checkDed();vigTick();}if(!paused&&inGame())autoQ(Math.min(clockDt,.25));
  {const v=inGame()||userPause?'':'hidden',tb=$('tb');if(tb.style.visibility!==v)tb.style.visibility=v;}
  // morte, effetti
  if(!alive){if(H.die){if(!H.dead){H.dead=1;H.die();}}else H.g.rotation.z=Math.min(1.5,(t-deadT)*2);if(t-deadT>(H.die?2.2:1.2))$('dead').style.display='flex';}
  const u=film.uniforms;u.uHurt.value=Math.max(S.hp<2?.22:S.hp<3?.08:0,u.uHurt.value-dt*.8);u.uScare.value=scared?1:Math.max(0,u.uScare.value-.02);
  u.uFade.value+=(fadeTo-u.uFade.value)*Math.min(1,dt*10);
  // cosa si può esaminare
  if(!paused&&alive&&!busy){let hit=null,best=99;for(const h of room.H){const d=Math.hypot(P.x-h.x,P.z-h.z);if(d>h.r+.4){fired.delete(h);continue;}
      if(d<h.r&&d<best&&!fired.has(h)&&!(h.on&&!h.on())&&(h.lvl||0)===(P.y>1.5?1:0)){best=d;hit=h;}}
    if(hit){fired.add(hit);trigger(hit);}}
  // menu: la villa nella nebbia, ripresa da una camera che le gira attorno piano
  if(menuUp()&&!inMenu&&cur==='est'&&!$('go').disabled){if(!$('intro').classList.contains('live'))$('intro').classList.add('live');const a=t*.035;cam.position.set(-1+Math.sin(a)*34,7+Math.sin(t*.07)*1.5,-20+Math.cos(a)*34);cam.lookAt(-1,4,-20);}
  u.uTime.value=t;composer.render();if(wantShot)grabShot();});
// ---------- app installabile: icona sul telefono, schermo intero, funziona anche offline ----------
{const ib=$('inst');let dp=null;const standalone=matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
  // il pulsante si vede solo su telefono e tablet (schermo touch), non su computer
  const phone=matchMedia('(pointer:coarse)').matches&&/android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent+(navigator.maxTouchPoints>1&&navigator.platform==='MacIntel'?' ipad':''));
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;if(!standalone&&phone)ib.style.display='inline-block';});
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);if(ios&&!standalone&&!/claude/.test(location.hostname))ib.style.display='inline-block';
  ib.onclick=async()=>{if(dp){dp.prompt();try{await dp.userChoice;}catch(e){}dp=null;ib.style.display='none';}else if(ios)alert('Per installare Villafosca: tocca il pulsante Condividi di Safari (il quadrato con la freccia) e scegli «Aggiungi alla schermata Home».');};
  addEventListener('appinstalled',()=>{ib.style.display='none';});}
}
