// Villafosca - la mappa del taccuino: il perito la disegna a mano, stanza dopo stanza, man mano che le scopre.
// È una pianta schematica: corpo centrale, torretta a sinistra, ala bassa a destra, come la villa vista dal parco.
import {S} from './core.js';

// unità: 1 = circa un metro; y cresce verso la facciata (in basso nel disegno)
const PLAN={
  terra:{title:'Piano terreno',rooms:{
    cap:[0,6.5,4.5,5.5],lib:[4.5,5,5,7],atr:[9.5,5,6,7],bil:[15.5,7,6.5,5],stu:[11,1,5.5,4],sal:[16.5,1,5.5,6],
    cuc:[22,3,6,4.5],dis:[22,7.5,3,3.5],lav:[25,7.5,3,3.5]}},
  sopra:{title:'Piano superiore',rooms:{bal:[9.5,5,6,7],cam:[4.5,5,5,7]}},
  sotto:{title:'Sotterranei',rooms:{can:[11,1,5.5,5],gal:[12.75,6,2,5],san:[11.5,11,4.5,3]}}};
const DOORS=[['est','atr'],['atr','bal'],['atr','lib'],['atr','cap'],['atr','bil'],['atr','sal'],['atr','stu'],['stu','bil'],['stu','can'],['sal','cuc'],
  ['cuc','dis'],['cuc','lav'],['bal','cam'],['can','gal'],['gal','san']];
const NAMES={atr:'Atrio',lib:'Biblioteca',stu:'Studio',sal:'Sala da pranzo',cuc:'Cucina',dis:'Dispensa',lav:'Lavanderia',cap:'Cappella',bil:'Biliardo',
  bal:'Ballatoio',cam:'Camera del conte',can:'Cantine',gal:'Galleria',san:'Santuario'};
export const visited=id=>!!S.flags['v_'+id];
export function markVisited(id){if(id&&id!=='est')S.flags['v_'+id]=1;}

// tratto a mano: linee leggermente tremolanti, ripassate due volte
function seeded(n){let s=n*9301+49297;return()=>((s=(s*9301+49297)%233280)/233280);}
function inkLine(g,x1,y1,x2,y2,rnd,w=1.4){for(let p=0;p<2;p++){g.lineWidth=w*(p?.6:1);g.beginPath();const n=Math.max(2,Math.round(Math.hypot(x2-x1,y2-y1)/14));
  for(let i=0;i<=n;i++){const t=i/n,j=(i===0||i===n)?.8:1.6;const x=x1+(x2-x1)*t+(rnd()-.5)*j,y=y1+(y2-y1)*t+(rnd()-.5)*j;i?g.lineTo(x,y):g.moveTo(x+(rnd()-.5)*3,y+(rnd()-.5)*3);}g.stroke();}}
function inkRect(g,x,y,w,h,rnd,dash){g.setLineDash(dash?[5,5]:[]);inkLine(g,x,y,x+w,y,rnd);inkLine(g,x+w,y,x+w,y+h,rnd);inkLine(g,x+w,y+h,x,y+h,rnd);inkLine(g,x,y+h,x,y,rnd);g.setLineDash([]);}

export function drawMap(cont,cur){cont.innerHTML='';const known=id=>visited(id)||id===cur;
  for(const [fk,fl] of Object.entries(PLAN)){
    const ids=Object.keys(fl.rooms);if(!ids.some(known)&&fk!=='terra')continue;
    const h=document.createElement('div');h.className='mapT';h.textContent=fl.title;cont.append(h);
    const W=Math.min(500,cont.clientWidth||500),k=W/29,H=Math.round((fk==='sotto'?14.5:12.8)*k)+8,dpr=Math.min(2,devicePixelRatio||1);
    const c=document.createElement('canvas');c.width=W*dpr;c.height=H*dpr;c.style.width=W+'px';c.style.height=H+'px';cont.append(c);
    const g=c.getContext('2d');g.scale(dpr,dpr);
    // carta
    g.fillStyle='#d8c9a3';g.fillRect(0,0,W,H);const rnd=seeded(fk.length*7+3);
    for(let i=0;i<220;i++){g.fillStyle=`rgba(120,90,50,${rnd()*.08})`;g.beginPath();g.arc(rnd()*W,rnd()*H,rnd()*7,0,7);g.fill();}
    g.strokeStyle='rgba(60,40,20,.85)';g.lineCap='round';
    // il contorno della villa vista da fuori, a matita, sempre presente
    if(fk!=='sotto'){g.strokeStyle='rgba(70,60,50,.35)';const R2=seeded(11);inkRect(g,4.5*k,1*k,18*k,11*k,R2,true);inkRect(g,0,6.2*k,4.6*k,6*k,R2,true);if(fk==='terra')inkRect(g,22*k,3*k,6*k,8*k,R2,true);
      g.font=`italic ${Math.round(k*.75)}px 'Dancing Script',cursive`;g.fillStyle='rgba(70,60,50,.5)';if(fk==='terra'){g.fillText('facciata · ingresso',10.3*k,12.7*k);}}
    // stanze: tracciate a inchiostro se visitate, appena accennate se ne ho solo vista la porta
    const fs=Math.max(11,Math.round(k*.95));
    for(const id of ids){const [x,y,w,hh]=fl.rooms[id],R3=seeded(id.charCodeAt(0)*31+id.charCodeAt(1));
      const seen=!known(id)&&DOORS.some(([a,b])=>(a===id&&known(b))||(b===id&&known(a)));
      if(known(id)){g.strokeStyle='rgba(50,32,16,.9)';inkRect(g,x*k+2,y*k+2,w*k-4,hh*k-4,R3);
        g.fillStyle='rgba(40,26,12,.95)';g.font=`${fs}px 'Dancing Script',cursive`;const words=NAMES[id].split(' ');let ly=y*k+hh*k/2-(words.length-1)*fs*.45;
        for(const wd of(words.length>2?[words.slice(0,2).join(' '),words.slice(2).join(' ')]:[NAMES[id]])){const tw=g.measureText(wd).width;g.fillText(wd,x*k+w*k/2-tw/2,ly+fs*.3);ly+=fs*.95;}
        if(id===cur){g.fillStyle='rgba(140,30,20,.85)';g.beginPath();g.arc(x*k+w*k/2,y*k+hh*k-fs*.7,3.5,0,7);g.fill();}}
      else if(seen){g.strokeStyle='rgba(50,32,16,.45)';inkRect(g,x*k+2,y*k+2,w*k-4,hh*k-4,R3,true);g.fillStyle='rgba(50,32,16,.55)';g.font=`${fs}px 'Dancing Script',cursive`;g.fillText('?',x*k+w*k/2-3,y*k+hh*k/2+4);}}
    // l'ingresso dal parco
    if(fk==='terra'){g.strokeStyle='rgba(50,32,16,.8)';const R4=seeded(5);inkLine(g,12.5*k,12*k,12.5*k,12.9*k,R4,1.6);}
  }
  const n=document.createElement('p');n.className='mapN';n.textContent='Il punto rosso: dove mi trovo. Il tratteggio: porte viste, stanze ancora da esplorare.';cont.append(n);}
