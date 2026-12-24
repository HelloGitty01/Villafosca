// Villafosca - enigmi da toccare con mano (planetario, leve delle pompe, spinetta) ed esame degli oggetti in 3D.
// Ogni pannello ferma il gioco; si chiude con «Lascia stare» o risolvendo.
import {THREE} from './core.js';

const NS='http://www.w3.org/2000/svg';
let box=null;
function shell(title){if(!box){box=document.createElement('div');box.id='pz';document.body.append(box);
    const st=document.createElement('style');st.textContent=`#pz{position:fixed;inset:0;background:rgba(6,6,4,.9);display:none;flex-direction:column;align-items:center;justify-content:center;z-index:60;color:#ddd0ad;font:16px Georgia,serif;text-align:center;padding:16px;box-sizing:border-box}
#pz h3{font-weight:normal;letter-spacing:.08em;margin:0 0 10px}#pz .txt{max-width:520px;margin:10px auto;line-height:1.5;min-height:3em}#pz .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px}
#pz button{font:15px Georgia,serif;color:#ddd0ad;background:rgba(40,32,20,.8);border:1px solid rgba(207,195,162,.4);border-radius:6px;padding:10px 16px;min-width:56px}#pz button:active{background:rgba(120,96,50,.8)}
#pz svg{width:min(360px,80vw);height:auto;touch-action:none}#pz canvas{width:min(340px,80vw);height:min(340px,80vw);touch-action:none;border-radius:8px}`;document.head.append(st);}
  box.innerHTML='';box.style.display='flex';const h=document.createElement('h3');h.textContent=title;box.append(h);return box;}
const el=(tag,attrs={},txt)=>{const e=document.createElement(tag);Object.assign(e,attrs);if(txt!==undefined)e.textContent=txt;return e;};
const sv=(tag,a={})=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);return e;};
function close(){if(box){box.style.display='none';box.innerHTML='';}}

// ---------- il planetario delle maree: due cerchi da girare, mesi fuori e giorni dentro; la luna d'ottone segna la marea ----------
const MESI=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
export function planetario(S,sfx,known){return new Promise(res=>{const b=shell('Il planetario delle maree');let m=0,d=0;
  const s=sv('svg',{viewBox:'-160 -160 320 320'});b.append(s);
  const ring=(r,n,lab)=>{const g=sv('g');g.append(sv('circle',{r,fill:'none',stroke:'#b0904a','stroke-width':2}));
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2-Math.PI/2,t=sv('text',{x:Math.cos(a)*(r-14),y:Math.sin(a)*(r-14)+5,'text-anchor':'middle','font-size':n>20?9:13,fill:'#ddd0ad'});t.textContent=lab(i);g.append(t);}s.append(g);return g;};
  const gm=ring(150,12,i=>MESI[i]),gd=ring(110,31,i=>i+1);
  s.append(sv('circle',{r:70,fill:'#1a2a2a',stroke:'#b0904a'}));const tide=sv('path',{fill:'#3a6a6a',d:''});s.append(tide);const moon=sv('circle',{r:16,fill:'#d8c080',cx:0,cy:-50});s.append(moon);
  s.append(sv('path',{d:'M0 -160 L-8 -142 L8 -142 Z',fill:'#e0c070'}));
  const tx=el('div',{className:'txt'});b.append(tx);
  const draw=()=>{gm.setAttribute('transform',`rotate(${-m*30})`);gd.setAttribute('transform',`rotate(${-d/31*360})`);
    // la marea sale quanto più mese e giorno si avvicinano alla grande marea di novembre
    const dm=Math.min(Math.abs(m-10),12-Math.abs(m-10)),dd=Math.abs(d-13),k=Math.max(0,1-dm*.3-dd*.045),h=-10-k*55;
    tide.setAttribute('d',`M-70 0 Q-35 ${h-8} 0 ${h} Q35 ${h+8} 70 0 A70 70 0 0 1 -70 0 Z`);moon.setAttribute('cy',-55+ (1-k)*30);
    tx.textContent=`${d+1} ${MESI[m]} · `+(k>.95?'la luna e la marea sono allineate':k>.6?"l'acqua sale":'acqua bassa');};
  const r=el('div',{className:'row'});
  const bt=(l,f)=>{const x=el('button',{},l);x.onclick=()=>{f();sfx.clank&&sfx.clank();draw();};r.append(x);};
  bt('◀ mese',()=>m=(m+11)%12);bt('mese ▶',()=>m=(m+1)%12);bt('◀ giorno',()=>d=(d+30)%31);bt('giorno ▶',()=>d=(d+1)%31);b.append(r);
  const r2=el('div',{className:'row'});const ok=el('button',{},'Fissa la data');ok.onclick=()=>{if(m===10&&d===13){close();res(true);}else{tx.textContent='I cerchi girano a vuoto, poi tornano dove erano.'+(known?'':' Forse il manoscritto dice quale giorno cercare.');}};
  const no=el('button',{},'Lascia stare');no.onclick=()=>{close();res(false);};r2.append(ok,no);b.append(r2);draw();});}

// ---------- le leve delle pompe: tre leve da tirare nell'ordine giusto, scritto sulla targa ----------
export function leve(S,sfx){return new Promise(res=>{const b=shell('Le leve delle pompe');const seq=[];
  b.append(el('div',{className:'txt'},"Sulla targa di ottone, quasi illeggibile: «Prima l'acqua, poi il fuoco, per ultima la ruota»."));
  const s=sv('svg',{viewBox:'0 0 300 180'});b.append(s);const L=[['azzurra','#4a7a9a','acqua'],['gialla','#c0a040','vapore'],['rossa','#9a3a2a','ruota']],arms=[];
  L.forEach(([n,c,lab],i)=>{const x=60+i*90;s.append(sv('rect',{x:x-18,y:140,width:36,height:20,fill:'#3a3228'}));const a=sv('g',{transform:`translate(${x} 150) rotate(-25)`});
    a.append(sv('rect',{x:-4,y:-100,width:8,height:100,fill:'#5a5048'}));a.append(sv('circle',{cy:-104,r:14,fill:c}));s.append(a);arms.push(a);const t=sv('text',{x,y:176,'text-anchor':'middle','font-size':12,fill:'#ddd0ad'});t.textContent=lab;s.append(t);});
  const tx=el('div',{className:'txt'},'Le pompe sono ferme da trent\'anni.');b.append(tx);const r=el('div',{className:'row'});
  L.forEach(([n],i)=>{const x=el('button',{},'Tira la '+n);x.onclick=()=>{if(seq.includes(i))return;seq.push(i);arms[i].setAttribute('transform',`translate(${60+i*90} 150) rotate(25)`);sfx.clank&&sfx.clank();
    if(seq.length===3){const good=seq.join()==='0,1,2';setTimeout(()=>{close();res(good?'ok':'bad');},500);}else tx.textContent='Un tonfo nelle condotte. '+(3-seq.length)+(seq.length===2?' leva ancora.':' leve ancora.');};r.append(x);});
  b.append(r);const r2=el('div',{className:'row'});const no=el('button',{},'Lascia stare');no.onclick=()=>{close();res(false);};r2.append(no);b.append(r2);});}

// ---------- la spinetta: il rullo forato mostra quattro buchi; suonando quei tasti, sotto ogni nota compare una lettera ----------
export function spinetta(S,sfx){return new Promise(res=>{const b=shell('La spinetta');const SEQ=[2,6,4,0],LET='INES';let got=0;
  b.append(el('div',{className:'txt'},'Sul rullo di carta forato ci sono solo quattro buchi, in fila. Ogni buco cade sopra un tasto.'));
  const s=sv('svg',{viewBox:'0 0 320 200'});b.append(s);s.append(sv('rect',{x:10,y:6,width:300,height:70,fill:'#d8c8a0',rx:6}));
  const holes=SEQ.map((k,i)=>{const c=sv('ellipse',{cx:30+k*37,cy:22+i*14,rx:9,ry:5,fill:'#201810'});s.append(c);return c;});
  const lab=sv('text',{x:160,y:100,'text-anchor':'middle','font-size':26,fill:'#e0c070','letter-spacing':'10'});s.append(lab);
  const keys=[];for(let k=0;k<8;k++){const r=sv('rect',{x:12+k*37,y:112,width:35,height:84,fill:'#efe6cc',stroke:'#3a3228',rx:3});r.style.cursor='pointer';s.append(r);keys.push(r);
    r.addEventListener('pointerdown',e=>{e.preventDefault();sfx.note?sfx.note(k):sfx.piano();r.setAttribute('fill','#c8b88a');setTimeout(()=>r.setAttribute('fill','#efe6cc'),180);
      if(k===SEQ[got]){holes[got].setAttribute('fill','#e0c070');got++;lab.textContent=LET.slice(0,got).split('').join(' ');if(got===4)setTimeout(()=>{close();res(true);},900);}
      else{got=0;lab.textContent='';holes.forEach(h=>h.setAttribute('fill','#201810'));}});}
  const r2=el('div',{className:'row'});const no=el('button',{},'Lascia stare');no.onclick=()=>{close();res(false);};r2.append(no);b.append(r2);});}

// ---------- esame di un oggetto: lo giri col dito; sul retro, a volte, c'è qualcosa ----------
export function examine(name,obj,front,back,onBack){return new Promise(res=>{const b=shell(name);
  const W=Math.round(Math.min(340,innerWidth*.8)),cv=el('canvas');cv.width=W*Math.min(2,devicePixelRatio||1);cv.height=cv.width;b.append(cv);
  const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(1);r.setSize(cv.width,cv.height,false);r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.4;
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xfff0d8,0x302820,2.2));const dl=new THREE.DirectionalLight(0xffe0b0,2.2);dl.position.set(2,3,4);sc.add(dl);
  const o=obj.clone(true);o.traverse(n=>{n.visible=true;});o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);const piv=new THREE.Group();piv.add(o);sc.add(piv);
  const bb=new THREE.Box3().setFromObject(o),c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3()).length()||.3;o.position.sub(c);
  const cam=new THREE.PerspectiveCamera(35,1,sz*.05,sz*20);cam.position.set(0,0,sz*1.9);
  const tx=el('div',{className:'txt'},front);b.append(tx);let ry=0,rx=.25,drag=null,seen=false,raf=0;
  cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{if(!drag)return;ry+=(e.clientX-drag[0])*.012;rx+=(e.clientY-drag[1])*.012;rx=Math.max(-1.4,Math.min(1.4,rx));drag=[e.clientX,e.clientY];});
  cv.addEventListener('pointerup',()=>drag=null);
  const loop=()=>{raf=requestAnimationFrame(loop);if(!drag)ry+=.004;piv.rotation.set(rx,ry,0);r.render(sc,cam);
    const a=((ry%(Math.PI*2))+Math.PI*2)%(Math.PI*2);if(!seen&&back&&Math.abs(a-Math.PI)<.5){seen=true;tx.textContent=back;onBack&&onBack();}};loop();
  const r2=el('div',{className:'row'});const no=el('button',{},'Rimetti via');no.onclick=()=>{cancelAnimationFrame(raf);r.dispose();close();res(seen);};r2.append(no);b.append(r2);});}
export const puzzleOpen=()=>!!box&&box.style.display==='flex';
