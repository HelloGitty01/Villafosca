// Villafosca - lo spavento imprevisto. Ogni tanto, a caso, la casa fa qualcosa: passi che si avvicinano e si fermano, una sedia che si sposta,
// un fischio alle spalle, il pianoforte scordato da un'altra stanza, una porta che trema, una figura in fondo alla stanza che sparisce,
// una sagoma controluce durante un lampo. Gli eventi sono legati tra loro (ai passi può seguire una porta) e si diradano nei rifugi.
import {THREE,R,PROPQ,cam} from './core.js';
import {sfx,playS,hasS} from './audio.js';
import {flashInfo} from './ambient.js';

let next=40,last='',lastFlash=-1,jig=null,figs=[];
const fr=new THREE.Frustum(),pm=new THREE.Matrix4();
const panOf=(x,z,P)=>{cam.updateMatrixWorld();const e=cam.matrixWorld.elements,rl=Math.hypot(e[0],e[2])||1,dx=x-P.x,dz=z-P.z,l=Math.hypot(dx,dz)||1;return Math.max(-1,Math.min(1,(dx*e[0]+dz*e[2])/rl/l));};
const rndPan=()=>(R()<.5?-1:1)*(.45+R()*.5);

// due figure: un'ombra nera (controluce) e un'apparizione pallida
function figure(r,kind){const key='fig_'+kind;if(r[key])return r[key];const m=kind==='pale'?new THREE.MeshBasicMaterial({color:0xb8c8c0,transparent:true,opacity:.42,depthWrite:false,fog:false}):new THREE.MeshBasicMaterial({color:0x020202,fog:false});
  const g=new THREE.Group();g.visible=false;const b=new THREE.Mesh(new THREE.CylinderGeometry(.14,.3,1.85,10),m);b.position.y=.93;g.add(b);const h=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),m);h.scale.set(.85,1.25,.9);h.position.y=1.98;g.add(h);
  if(kind==='pale'){const v=new THREE.Mesh(new THREE.ConeGeometry(.3,1.2,12,1,true),m);v.position.y=1.5;g.add(v);}r.group.add(g);r[key]=g;return g;}
function show(g,x,z,P,dur,t){g.position.set(x,0,z);g.rotation.y=Math.atan2(P.x-x,P.z-z);g.visible=true;figs.push([g,t+dur]);}
const inside=(r,x,z)=>(r.rects||[]).some(q=>x>q[0]+.4&&x<q[1]-.4&&z>q[2]+.4&&z<q[3]-.4);
function farPoint(r,P){const q=r.rects&&r.rects[0];if(!q)return null;cam.updateMatrixWorld();pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);
  let best=null,bd=0;for(let i=0;i<24;i++){const x=q[0]+.6+R()*(q[1]-q[0]-1.2),z=q[2]+.6+R()*(q[3]-q[2]-1.2),d=Math.hypot(x-P.x,z-P.z);if(d<3.5||!inside(r,x,z))continue;
    if(!fr.containsPoint(new THREE.Vector3(x,1.2,z)))continue;if(d>bd){bd=d;best=[x,z];}}return best;}

const EV=[
  // una sedia, un tavolino, una pila di libri si spostano da soli, con il rumore delle cose che strisciano
  {k:'objects',w:3,ok:c=>c.zone==='casa'||c.zone==='ovest',run(c){const r=c.room,P=c.P;let cands=[];
      for(const q of PROPQ){if(!/chair|table|coffee|books|dresser|basket|cheese|pot/.test(q.kind))continue;let p=q.g;while(p&&p!==r.group)p=p.parent;if(!p)continue;const w=q.g.getWorldPosition(new THREE.Vector3());if(Math.hypot(w.x-P.x,w.z-P.z)>2.2)cands.push([q.g,w]);}
      const pick=cands[(R()*cands.length)|0];const pan=pick?panOf(pick[1].x,pick[1].z,P):rndPan();playS('ev_objects',.75,pan,.95+R()*.1);
      if(pick)jig={g:pick[0],t0:c.t,rz:pick[0].rotation.z,ry:pick[0].rotation.y,dy:(R()-.5)*.5};}},
  // passi che si avvicinano da un lato, sempre più forti, e poi si fermano di colpo
  {k:'steps',w:3,ok:c=>c.zone!=='valli',run(c){const s=c.room.stepK==='wood'||!c.room.stepK?'wood':'stone',n=5+((R()*4)|0),p0=rndPan(),heavy=c.S.flags.leoAwake;
      for(let i=0;i<n;i++)setTimeout(()=>{if(c.alive())sfx.stepK(s,false,{vol:.15+i/n*.55,pan:p0*(1-i/n*.6),rate:heavy?.86:1});},i*(heavy?560:470));
      if(R()<.45)setTimeout(()=>{if(c.alive()){sfx.creak();}},n*500+900);}},
  {k:'whistle',w:2,ok:()=>true,run(){playS('ev_whistle',.42,rndPan(),.95+R()*.1);}},
  // un lamento, e le applique tremano
  {k:'moan',w:2,ok:c=>!c.room.safe,run(c){c.G.scare(2.4);playS('ev_moan',.5,rndPan(),.88+R()*.15);}},
  // il pianoforte scordato suona da un'altra stanza
  {k:'piano',w:2,ok:c=>c.zone==='casa',run(c){playS('ev_piano',c.cur==='cap'?.55:.28,rndPan()*.7,1);}},
  {k:'sing',w:2,ok:c=>c.zone!=='casa'||c.S.flags.v_aut,run(){playS('ev_sing',.32,rndPan(),.9+R()*.12);}},
  // una porta della stanza trema nel telaio, come se qualcuno dall'altra parte provasse la maniglia
  {k:'door',w:2,ok:c=>(c.room.doors||[]).some(d=>Math.hypot(d.x-c.P.x,d.z-c.P.z)>2.5),run(c){const ds=c.room.doors.filter(d=>Math.hypot(d.x-c.P.x,d.z-c.P.z)>2.5),d=ds[(R()*ds.length)|0];
      d.anim={t0:c.t,shake:1};sfx.rattle&&sfx.rattle();setTimeout(()=>{if(c.alive()&&R()<.6)d.anim={t0:c.t+1.2,shake:1};},1200);}},
  // in fondo alla stanza, per un attimo, una figura pallida che guarda; poi non c'è più
  {k:'figure',w:2,ok:c=>!c.room.safe&&c.room.rects&&c.zone!=='valli',run(c){const p=farPoint(c.room,c.P);if(!p)return false;show(figure(c.room,'pale'),p[0],p[1],c.P,.55+R()*.4,c.t);
      setTimeout(()=>{c.G.scare(.8);sfx.thud();},80);}},
  // un ringhio nel buio, il cuore che accelera, e poi niente
  {k:'growl',w:2,ok:c=>!c.room.safe,run(){playS('ev_growl',.38,rndPan(),.82+R()*.2);setTimeout(()=>sfx.beat(),600);setTimeout(()=>sfx.beat(),1100);}},
  {k:'lurk',w:2,ok:c=>c.zone==='sotto'||c.zone==='grotta',run(){playS('amb_lurk',.4,rndPan(),.9+R()*.1);}},
  // tre colpi nel muro, lenti
  {k:'knock',w:1,ok:c=>c.zone==='casa'||c.zone==='ovest',run(){const p=rndPan();for(let i=0;i<3;i++)setTimeout(()=>sfx.knock&&sfx.knock(p),i*620);}}];

export function scareTick(dt,t,c){
  // animazioni in corso: l'oggetto che si sposta, le figure che spariscono
  if(jig){const k=(t-jig.t0)/.7;if(k>=1){jig.g.rotation.z=jig.rz;jig=null;}else{const a=Math.sin(k*Math.PI*5)*(1-k)*.12;jig.g.rotation.z=jig.rz+a;jig.g.rotation.y=jig.ry+jig.dy*Math.min(1,k*3);}}
  figs=figs.filter(([g,end])=>{if(t>end){g.visible=false;return false;}return true;});
  // durante un lampo, a volte, una sagoma nera controluce davanti alla finestra
  const fl=flashInfo();if(fl.t!==lastFlash){lastFlash=fl.t;if(fl.win&&!c.room.safe&&R()<.35&&!c.paused){const n=[Math.sin(fl.win.rot),Math.cos(fl.win.rot)],x=fl.win.x+n[0]*.45,z=fl.win.z+n[1]*.45;
      if(Math.hypot(x-c.P.x,z-c.P.z)>2.5)show(figure(c.room,'dark'),x,z,c.P,.5,t);}}
  if(c.paused||!c.inGame||c.threat||c.busy){next=Math.max(next,t+8);return;}
  if(t<next)return;
  const mult=(c.S.flags.leoAwake?.75:1)*(c.hard?.7:1)*(c.room.safe?2.2:1);next=t+(35+R()*55)*mult;
  const ok=EV.filter(e=>e.k!==last&&e.ok(c)&&(!c.room.safe||/piano|sing|whistle/.test(e.k)));if(!ok.length)return;
  let tot=ok.reduce((s,e)=>s+e.w,0),x=R()*tot,e=ok[0];for(const v of ok){x-=v.w;if(x<=0){e=v;break;}}
  if(e.run(c)===false){next=t+5;return;}last=e.k;}
