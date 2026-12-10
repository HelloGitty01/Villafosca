// Villafosca - fuoco a particelle (fiamme, faville, fumo) e macchie di bruciato per terra
import {THREE,scene,cam,renderer,Q} from './core.js';

function softTex(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  const t=new THREE.CanvasTexture(c);return t;}
const TEX=softTex(),U={uScale:{value:400},uTex:{value:TEX}};
const VS=`attribute float aSize;attribute vec4 aCol;varying vec4 vCol;uniform float uScale;
void main(){vCol=aCol;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*uScale/max(.1,-mv.z);gl_Position=projectionMatrix*mv;}`;
const FS=`uniform sampler2D uTex;varying vec4 vCol;void main(){float a=texture2D(uTex,gl_PointCoord).a*vCol.a;if(a<.004)discard;gl_FragColor=vec4(vCol.rgb,a);}`;

class System{constructor(max,additive){this.max=max;this.n=0;this.p=[];
    const g=this.geo=new THREE.BufferGeometry();this.pos=new Float32Array(max*3);this.col=new Float32Array(max*4);this.siz=new Float32Array(max);
    g.setAttribute('position',new THREE.BufferAttribute(this.pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aCol',new THREE.BufferAttribute(this.col,4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize',new THREE.BufferAttribute(this.siz,1).setUsage(THREE.DynamicDrawUsage));
    this.pts=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending}));
    this.pts.frustumCulled=false;this.pts.renderOrder=additive?3:2;scene.add(this.pts);}
  add(q){if(this.p.length<this.max)this.p.push(q);}
  step(dt,look){const P=this.p;let w=0;
    for(const q of P){q.t+=dt;if(q.t>=q.life)continue;q.vy+=q.ay*dt;q.vx+=(Math.random()-.5)*q.turb*dt;q.vz+=(Math.random()-.5)*q.turb*dt;
      q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const k=q.t/q.life,o=w*3,c=w*4;this.pos[o]=q.x;this.pos[o+1]=q.y;this.pos[o+2]=q.z;
      look(q,k,this.col,c);this.siz[w]=q.s0+(q.s1-q.s0)*k;P[w++]=q;}
    P.length=w;this.geo.setDrawRange(0,w);for(const a of['position','aCol','aSize'])this.geo.attributes[a].needsUpdate=true;}
  clear(){this.p.length=0;this.geo.setDrawRange(0,0);}}

const flames=new System(900,true),embers=new System(260,true),smoke=new System(420,false);
const rnd=(a,b)=>a+Math.random()*(b-a);
// colore delle fiamme: bianco-giallo alla base, poi arancio, poi rosso cupo che svanisce
function flameLook(q,k,C,c){const a=Math.sin(Math.PI*Math.min(1,k*1.15))**.8*q.a;
  if(k<.2){const u=k/.2;C[c]=1;C[c+1]=.62-.2*u;C[c+2]=.2-.14*u;}else{const u=(k-.2)/.8;C[c]=1-.55*u;C[c+1]=.42-.38*u;C[c+2]=.06-.05*u;}C[c+3]=a;}
function emberLook(q,k,C,c){const f=.6+.4*Math.sin(q.t*40+q.ph);C[c]=1;C[c+1]=.55*f;C[c+2]=.15*f;C[c+3]=(1-k)*f;}
function smokeLook(q,k,C,c){const g=q.g;C[c]=g;C[c+1]=g*.95;C[c+2]=g*.9;C[c+3]=Math.sin(Math.PI*k)*q.a;}

// fuoco in un punto: r raggio della base, h altezza del corpo che brucia, k intensità 0..1
export function burn(x,y,z,r,h,k,dt){
  const nf=Math.round(dt*130*k*Q.fx+Math.random()),ne=Math.random()<dt*14*k?1:0,ns=Math.random()<dt*16*k?1:0;
  for(let i=0;i<nf;i++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*r,yy=y+Math.random()*h;
    flames.add({x:x+Math.cos(a)*d,y:yy,z:z+Math.sin(a)*d,vx:rnd(-.1,.1),vy:rnd(.6,1.3),vz:rnd(-.1,.1),ay:1.6,turb:3.5,t:0,life:rnd(.35,.75),s0:rnd(.18,.32)*(.6+.4*k),s1:rnd(.03,.08),a:rnd(.35,.6)});}
  for(let i=0;i<ne;i++)embers.add({x:x+rnd(-r,r),y:y+Math.random()*h,z:z+rnd(-r,r),vx:rnd(-.4,.4),vy:rnd(1.2,2.6),vz:rnd(-.4,.4),ay:-.3,turb:6,t:0,life:rnd(1,2.2),s0:.045,s1:.02,ph:Math.random()*9});
  for(let i=0;i<ns;i++)smoke.add({x:x+rnd(-r,r)*.6,y:y+h*.8+.3,z:z+rnd(-r,r)*.6,vx:rnd(-.15,.15),vy:rnd(.5,.9),vz:rnd(-.15,.15),ay:.05,turb:.8,t:0,life:rnd(2.5,4),s0:.35,s1:1.7,g:rnd(.04,.09),a:rnd(.3,.5)});}
// filo di fumo e qualche brace che resta sui resti
export function smolder(x,y,z,k,dt){if(Math.random()<dt*5*k)smoke.add({x:x+rnd(-.3,.3),y,z:z+rnd(-.3,.3),vx:rnd(-.05,.05),vy:rnd(.25,.45),vz:rnd(-.05,.05),ay:.03,turb:.4,t:0,life:rnd(3,5),s0:.2,s1:1.1,g:.07,a:.28*k});
  if(Math.random()<dt*1.5*k)embers.add({x:x+rnd(-.4,.4),y:y-.1,z:z+rnd(-.4,.4),vx:rnd(-.1,.1),vy:rnd(.4,.9),vz:rnd(-.1,.1),ay:-.2,turb:2,t:0,life:rnd(.8,1.6),s0:.035,s1:.015,ph:Math.random()*9});}
export function fxUpdate(dt){U.uScale.value=renderer.domElement.height/(2*Math.tan(cam.fov*Math.PI/360));
  flames.step(dt,flameLook);embers.step(dt,emberLook);smoke.step(dt,smokeLook);}
export function fxClear(){flames.clear();embers.clear();smoke.clear();}

// macchia di bruciato: chiazza irregolare, nera al centro, con i bordi sfrangiati
function scorchTex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  for(let i=0;i<90;i++){const a=Math.random()*6.283,d=Math.random()**1.6*70,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,r=18+Math.random()*40,gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,'rgba(0,0,0,.45)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();}
  for(let i=0;i<260;i++){g.fillStyle=`rgba(${20+Math.random()*30|0},${14+Math.random()*16|0},8,${Math.random()*.5})`;const a=Math.random()*6.283,d=Math.random()*95;g.fillRect(128+Math.cos(a)*d,128+Math.sin(a)*d,1+Math.random()*3,1+Math.random()*3);}
  return new THREE.CanvasTexture(c);}
const SC=scorchTex();
export function scorch(size){const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map:SC,color:0x2a2620,transparent:true,opacity:.95,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  m.rotation.x=-Math.PI/2;m.rotation.z=Math.random()*6.28;m.renderOrder=1;return m;}
