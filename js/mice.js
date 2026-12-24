// Villafosca - i topi: corrono per le stanze, si fermano ad annusare, e scappano quando il perito si avvicina.
// Più numerosi nelle cantine. Si sentono le zampette sul pavimento.
import {THREE,R,blocked} from './core.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {clone as skClone} from 'three/addons/utils/SkeletonUtils.js';
import {sfx} from './audio.js';

let tpl=null,clips=[],BLOB='11a40b6c44a8106244d6eac587bbc152';
export function setMouseBlob(b){BLOB=b;}
export async function loadMice(){const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
  const g=await L.loadAsync('models/arredi/mouse.glb').catch(()=>L.loadAsync('/_blob/'+BLOB));
  // pelo grigio-bruno da topo di casa, non bianco da laboratorio
  g.scene.traverse(n=>{if(n.isMesh){n.castShadow=false;n.frustumCulled=false;const m=n.material.clone();m.color=new THREE.Color(n.name==='Object_9'?0x111111:0x4a3f36);m.roughness=.9;n.material=m;}});
  tpl=g.scene;clips=g.animations;}

const ACTIVE=[];
const MANY=new Set(['can','gal','ghi','poz','vil']),NONE=new Set(['est','val','ter','pom','cim','dar','sln','cas','far','san','pal']);
function freeSpot(room,cols){const rs=room.rects&&room.rects.length?room.rects:[[-4,4,-4,4]];
  for(let k=0;k<40;k++){const q=rs[(R()*rs.length)|0],x=q[0]+.3+R()*(q[1]-q[0]-.6),z=q[2]+.3+R()*(q[3]-q[2]-.6);if(!blocked(x,z,.12,cols))return [x,z];}return null;}
function make(){const root=new THREE.Group(),m=skClone(tpl);root.add(m);
  m.scale.setScalar(.07);m.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m);m.position.y=-b.min.y;
  const mx=new THREE.AnimationMixer(m),run=clips.find(c=>/run/i.test(c.name)),idle=clips.find(c=>/id/i.test(c.name));
  const A={run:run&&mx.clipAction(run),idle:idle&&mx.clipAction(idle)};if(A.idle)A.idle.play();
  return {root,mx,A,cur:'idle'};}
function anim(m,k,ts){if(m.cur!==k&&m.A[k]){m.A[k].reset().play();if(m.A[m.cur])m.A[m.cur].crossFadeTo(m.A[k],.12,false);m.cur=k;}if(m.A[k])m.A[k].timeScale=ts||1;}

// all'ingresso in una stanza: qualche topo, scelto a caso; nelle cantine di più
export function miceEnter(room,id){for(const m of ACTIVE)m.root.removeFromParent();ACTIVE.length=0;if(!tpl||NONE.has(id)||room.outdoor)return;
  const n=MANY.has(id)?3+((R()*3)|0):(R()<.5?1+((R()*2)|0):0);const cols=room.colsFor?room.colsFor(0):room.cols;
  for(let i=0;i<n;i++){const p=freeSpot(room,cols);if(!p)continue;const m=make();m.root.position.set(p[0],0,p[1]);m.root.rotation.y=R()*6.3;room.group.add(m.root);
    Object.assign(m,{state:'idle',until:R()*3,tx:p[0],tz:p[1],spd:0,patT:0,room});ACTIVE.push(m);}}

export function miceUpdate(dt,t,P,room,paused){if(paused)return;const cols=room.colsFor?room.colsFor(0):room.cols;
  for(const m of ACTIVE){m.mx.update(dt);const C=m.root.position,dP=Math.hypot(C.x-P.x,C.z-P.z);
    // il perito è vicino: scappa, lontano da lui e mai verso di lui
    if(dP<2.4&&m.state!=='flee'){m.state='flee';m.until=t+1.2+R()*.8;const a=Math.atan2(C.x-P.x,C.z-P.z)+(R()-.5)*1.2;m.tx=C.x+Math.sin(a)*4;m.tz=C.z+Math.cos(a)*4;if(R()<.6)sfx.squeak(.03*(1-dP/3));}
    if(m.state==='idle'){anim(m,'idle',1);if(t>m.until){const p=freeSpot(room,cols);if(p){m.tx=p[0];m.tz=p[1];m.state='run';m.until=t+6;}else m.until=t+1;}continue;}
    const sp=m.state==='flee'?3.4:1.5+R()*.2,dx=m.tx-C.x,dz=m.tz-C.z,d=Math.hypot(dx,dz);
    if(d<.15||t>m.until){m.state='idle';m.until=t+.8+R()*3.5;continue;}
    let ux=dx/d,uz=dz/d;
    // scappando, non attraversa il cammino del perito
    if(m.state==='flee'){const ax=C.x-P.x,az=C.z-P.z,al=Math.hypot(ax,az)||1;if(ux*ax/al+uz*az/al<.2){ux=ux*.3+ax/al*.7;uz=uz*.3+az/al*.7;const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;}}
    const nx=C.x+ux*sp*dt,nz=C.z+uz*sp*dt;
    if(blocked(nx,nz,.1,cols)){// aggira l'ostacolo: prova di lato, altrimenti cambia meta
      const sx=C.x-uz*sp*dt,sz=C.z+ux*sp*dt;if(!blocked(sx,sz,.1,cols)){C.x=sx;C.z=sz;}else{const p=freeSpot(room,cols);if(p){m.tx=p[0];m.tz=p[1];}}}
    else{C.x=nx;C.z=nz;}
    const want=Math.atan2(ux,uz);let da=want-m.root.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));m.root.rotation.y+=da*Math.min(1,dt*14);
    anim(m,'run',sp/1.5);
    if(t>m.patT&&dP<10){m.patT=t+.32+R()*.2;sfx.patter(.06*(1-dP/10)*(m.state==='flee'?1.4:1));}}}
export {ACTIVE};
