// Villafosca - atmosfera: lampi dalle finestre, ombre dalla applique più vicina, polvere nell'aria, nebbia bassa, acqua viva.
import {THREE,R,Q,scene} from './core.js';
import {sfx} from './audio.js';

// una sola luce con ombre, sempre nella scena (così il numero di luci non cambia mai e i materiali non si ricompilano):
// prende il posto dell'applique più vicina al perito
const SH=new THREE.PointLight(0xffc072,0,12,1.4);SH.shadow.mapSize.set(512,512);SH.shadow.bias=-.004;SH.shadow.radius=4;SH.shadow.camera.near=.15;scene.add(SH);
let shOn=false;function shadows(l){const on=l>=2;if(on!==shOn){shOn=on;SH.castShadow=on;}}
Q.hooks.push(shadows);
// lampo: luce fredda che entra dalle finestre
const FL=new THREE.PointLight(0xc8d8ff,0,22,1.1);scene.add(FL);

function cloudTex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='rgba(0,0,0,0)';g.fillRect(0,0,256,256);
  for(let i=0;i<140;i++){const x=Math.random()*256,y=Math.random()*256,r=20+Math.random()*50,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(220,226,222,.07)');gr.addColorStop(1,'rgba(220,226,222,0)');g.fillStyle=gr;
    for(const dx of[-256,0,256])for(const dy of[-256,0,256]){g.save();g.translate(dx,dy);g.beginPath();g.arc(x,y,r,0,7);g.fill();g.restore();}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
let CLOUD=null;
function dustTex(){const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,240,210,1)');gr.addColorStop(1,'rgba(255,240,210,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);}
let DUST=null;const DUST_ON=false;

const FOGGY=new Set(['can','gal','ghi','poz','vil','pal','san','ser','ball','acq','est','val','ter','pom','cim','dar','sln','cas','far']);
const OUT=new Set(['est','val','ter','pom','cim','dar','sln','cas','far']);
const bounds=r=>{const q=r.rects&&r.rects[0];return q?[q[0],q[1],q[2],q[3],q[4]||4]:OUT.has(r.id)?[-16,16,-16,16,8]:[-5,5,-5,5,4];};

function build(r){if(r.amb3)return r.amb3;const A=r.amb3={fog:[],dust:null,rip:[],drops:[]};const [x0,x1,z0,z1,h]=bounds(r);
  // nebbia bassa: tre veli trasparenti che scorrono piano sul pavimento
  if(FOGGY.has(r.id)){CLOUD=CLOUD||cloudTex();const w=Math.min(60,x1-x0+2),d=Math.min(60,z1-z0+2),cx=(x0+x1)/2,cz=(z0+z1)/2;
    for(let i=0;i<3;i++){const t=CLOUD.clone();t.needsUpdate=true;t.repeat.set(w/9,d/9);const m=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:OUT.has(r.id)?.36:.26,toneMapped:false,color:r.fogC?new THREE.Color(r.fogC).lerp(new THREE.Color(0x9aa29a),.5):0x7a827a});
      const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);p.rotation.x=-Math.PI/2;p.position.set(cx,(r.water||0)+.12+i*.22,cz);p.renderOrder=2;p.userData.sp=[(R()-.5)*.012,(R()-.5)*.012];r.group.add(p);A.fog.push(p);}}
  // polvere che galleggia: tolta, sembrava neve (si riattiva con DUST_ON)
  if(DUST_ON&&!OUT.has(r.id)){DUST=DUST||dustTex();const n=Math.round(Math.min(260,(x1-x0)*(z1-z0)*2.2)),pos=new Float32Array(n*3);
    for(let i=0;i<n;i++){pos[i*3]=x0+R()*(x1-x0);pos[i*3+1]=.3+R()*Math.min(3.6,h-.4);pos[i*3+2]=z0+R()*(z1-z0);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const m=new THREE.PointsMaterial({map:DUST,size:.035,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,color:0xd8c8a0});
    A.dust=new THREE.Points(g,m);A.dust.userData.b=[x0,x1,z0,z1,h];r.group.add(A.dust);}
  return A;}

const ringGeo=new THREE.RingGeometry(.08,.11,24),ringMat=()=>new THREE.MeshBasicMaterial({color:0xcfe0d8,transparent:true,opacity:.5,depthWrite:false});
const dropGeo=new THREE.SphereGeometry(.018,6,4),dropMat=new THREE.MeshBasicMaterial({color:0xbfd4cc,transparent:true,opacity:.8});
function ripple(r,x,z,s=1){const A=r.amb3;if(!A)return;let m=A.rip.find(q=>!q.visible);if(!m){if(A.rip.length>24)return;m=new THREE.Mesh(ringGeo,ringMat());m.rotation.x=-Math.PI/2;m.renderOrder=3;r.group.add(m);A.rip.push(m);}
  m.visible=true;m.position.set(x,(r.water||r.tide||0)+.012,z);m.userData={t:0,s};m.scale.setScalar(.2);m.material.opacity=.5;}

const tmp=new THREE.Vector3();let cur=null,nextFlash=0,flashT=-9,flashWin=null,stepAcc=0,lastP=new THREE.Vector3(),nextDrop=0;
export function ambEnter(r){if(cur&&cur!==r)cur._shS=null;cur=r;build(r);SH.intensity=0;FL.intensity=0;nextFlash=performance.now()/1000+6+R()*14;r._shS=null;}

export function ambUpdate(dt,t,P,hemi,paused){const r=cur;if(!r)return;const A=r.amb3;
  // ombre: l'applique più vicina passa la sua luce a quella che proietta ombre (la sua resta spenta, la fiamma tremola uguale)
  if(shOn&&r.sconces&&r.sconces.length){let best=null,bd=1e9;for(const s of r.sconces){const d=s.l.getWorldPosition(tmp).distanceToSquared(P);if(d<bd){bd=d;best=s;}}
    r._shS=best;best.l.getWorldPosition(SH.position);SH.color.copy(best.l.color);SH.distance=best.l.distance;SH.decay=best.l.decay;SH.intensity=best.b*(best.f||1);}
  else{SH.intensity=0;r._shS=null;}
  // lampi: solo dove si vede il cielo (finestre o all'aperto); il tuono arriva dopo, più o meno lontano
  const wins=r.wins||[],out=OUT.has(r.id);
  if(!paused&&(wins.length||out)&&t>nextFlash){nextFlash=t+16+R()*26;flashT=t;flashWin=out?null:wins[(R()*wins.length)|0];
    if(flashWin){const n=[Math.sin(flashWin.rot),Math.cos(flashWin.rot)];FL.position.set(flashWin.x+n[0]*1.2,flashWin.y+.6,flashWin.z+n[1]*1.2);}else FL.position.set(P.x+6,14,P.z-8);
    const far=.35+R()*.65;setTimeout(()=>sfx.thunder&&sfx.thunder(far),(500+R()*1800)*(1.4-far));}
  const ft=t-flashT,k=ft<0||ft>.75?0:(ft<.06?1:ft<.14?.25:ft<.22?.9:ft<.5?.35*(1-(ft-.22)/.28):0);
  FL.intensity=k*(out?2.2:16);FL.distance=out?60:22;
  for(const w of wins)w.gl.material.color.setHex(k>.2?0xc8d8ff:0x4a5a66);
  if(hemi&&k)hemi.userData.flash=k;
  if(!A)return;
  for(const f of A.fog){const m=f.material.map;m.offset.x+=f.userData.sp[0]*dt*10;m.offset.y+=f.userData.sp[1]*dt*10;}
  if(A.dust){const p=A.dust.geometry.attributes.position,[x0,x1,z0,z1,h]=A.dust.userData.b;for(let i=0;i<p.count;i++){let y=p.getY(i)+Math.sin(t*.3+i)*.0015;let x=p.getX(i)+Math.sin(t*.2+i*1.7)*.0012;if(y>h-.3)y=.3;p.setXY(i,x,y);}p.needsUpdate=true;A.dust.material.opacity=.45+k*.5;}
  // acqua: cerchi ai piedi del perito quando cammina, e gocce dal soffitto
  const wl=r.water||r.tide||0;if(wl>.04&&!paused){const mv=Math.hypot(P.x-lastP.x,P.z-lastP.z);stepAcc+=mv;if(stepAcc>.45){stepAcc=0;ripple(r,P.x+(R()-.5)*.2,P.z+(R()-.5)*.2,1.6);}
    if(t>nextDrop){nextDrop=t+.6+R()*1.6;const [x0,x1,z0,z1,h]=bounds(r);let d=A.drops.find(q=>!q.visible);if(!d&&A.drops.length<6){d=new THREE.Mesh(dropGeo,dropMat);d.scale.y=2.2;r.group.add(d);A.drops.push(d);}
      if(d){d.visible=true;d.position.set(P.x+(R()-.5)*7,Math.min(h,4)-.1,P.z+(R()-.5)*7);d.position.x=Math.max(x0+.3,Math.min(x1-.3,d.position.x));d.position.z=Math.max(z0+.3,Math.min(z1-.3,d.position.z));d.userData.v=0;}}}
  for(const d of A.drops)if(d.visible){d.userData.v+=9.8*dt;d.position.y-=d.userData.v*dt;if(d.position.y<=(r.water||r.tide||0)){d.visible=false;ripple(r,d.position.x,d.position.z,1);}}
  for(const m of A.rip)if(m.visible){m.userData.t+=dt;const q=m.userData.t/1.4;m.scale.setScalar(.2+q*3*m.userData.s);m.material.opacity=.5*(1-q);if(q>=1)m.visible=false;}
  lastP.copy(P);}
export function ambFlash(){nextFlash=0;}
export const flashInfo=()=>({t:flashT,win:flashWin});
