// Villafosca - mobili leggeri: sedie e cesti si spostano quando il perito ci va contro. Scivolano nella direzione della spinta,
// ruotano se presi di lato, si fermano per l'attrito, sbattono contro muri e altri mobili; urtati di corsa, le sedie a volte si rovesciano.
import {blocked} from './core.js';
import {burst,boom} from './audio.js';

let scrT=0;
function scrape(v,m){if(scrT>0)return;scrT=.12;burst(m<.8?1400:420,m<.8?.8:1.4,Math.min(.18,.05+v*.06)*(m<.8?.6:1),.14,'lowpass');}
function bump(m){boom(m<.8?120:95,45,.12,.25);burst(800,1,.06,.08);}
const others=(r,col)=>r.cols.filter(c=>c!==col);

export function pushTick(dt,t,P,dir,spd,r){scrT-=dt;const L=r.movs;if(!L||!L.length)return;
  for(const m of L){const g=m.g,dx=g.position.x-P.x,dz=g.position.z-P.z,d=Math.hypot(dx,dz)||1;
    // contatto: il perito è a ridosso del mobile e cammina verso di lui
    if(spd>.15&&!m.fall&&d<m.rad+.56){const nx=dx/d,nz=dz/d,dot=dir[0]*nx+dir[1]*nz;
      if(dot>.25){const k=Math.min(1.6,spd)*dot/m.m;m.vx+=(dir[0]*.6+nx*.4)*k*dt*9;m.vz+=(dir[1]*.6+nz*.4)*k*dt*9;
        // presa di lato, la sedia gira su se stessa
        m.w+=(dir[0]*nz-dir[1]*nx)*k*dt*6;
        if(spd>2.6&&!m.noFall&&Math.random()<dt*2.5){m.fall=t;m.fdir=Math.atan2(dir[0],dir[1]);bump(m.m);}}}
    const v=Math.hypot(m.vx,m.vz);
    if(v>.01){const cap=1.6;if(v>cap){m.vx*=cap/v;m.vz*=cap/v;}
      const ox=g.position.x,oz=g.position.z,nx2=ox+m.vx*dt,nz2=oz+m.vz*dt,cols=others(r,m.col),pr=m.rad*.85;
      let hit=false;const inRoom=(x,z)=>!r.rects||!r.rects.length||r.rects.some(q=>x>q[0]+pr&&x<q[1]-pr&&z>q[2]+pr&&z<q[3]-pr);
      // non attraversa il perito, i muri o gli altri ingombri: si ferma e rimbalza appena
      const block=(x,z)=>blocked(x,z,pr,cols)||!inRoom(x,z)||Math.hypot(x-P.x,z-P.z)<pr+.28&&Math.hypot(ox-P.x,oz-P.z)>Math.hypot(x-P.x,z-P.z);
      if(!block(nx2,oz))g.position.x=nx2;else{m.vx*=-.25;hit=true;}
      if(!block(g.position.x,nz2))g.position.z=nz2;else{m.vz*=-.25;hit=true;}
      if(hit&&v>.6)bump(m.m);else if(v>.12)scrape(v,m.m);
      const f=Math.exp(-(m.m<.8?5:7)*dt);m.vx*=f;m.vz*=f;
      const ddx=g.position.x-ox,ddz=g.position.z-oz;
      if(Array.isArray(m.col)){m.col[0]+=ddx;m.col[1]+=ddx;m.col[2]+=ddz;m.col[3]+=ddz;}else if(m.col&&m.col.o){m.col.o[0]+=ddx;m.col.o[1]+=ddz;}}
    if(Math.abs(m.w)>.01){g.rotation.y+=m.w*dt;m.w*=Math.exp(-6*dt);}
    // la sedia rovesciata: si inclina e cade di lato in un terzo di secondo, poi resta a terra
    if(m.fall){const k=Math.min(1,(t-m.fall)/.35),e=k*k;g.rotation.order='YXZ';g.rotation.x=-1.45*e;g.position.y=.05*e;if(k>=1&&!m.fell){m.fell=1;boom(90,40,.25,.4);}}}}
