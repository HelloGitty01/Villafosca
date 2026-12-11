// Villafosca - la mappa del taccuino: il perito la disegna a mano, stanza dopo stanza, man mano che le scopre.
// È una pianta schematica: corpo centrale, torretta a sinistra, ala bassa a destra, come la villa vista dal parco.
import {S} from './core.js';

// unità: metri. X verso est (destra guardando la facciata), Y verso la facciata (in basso nel disegno): Y = z + 24 del parco.
// Le stesse misure delle stanze del gioco e della villa vista da fuori.
const OUT=[[-16,-6,30,20],[-20.5,9.75,4.5,4.5],[6,14,6,2],[14,-6,6.4,10.4],[-28,-4,12,13.75],[-28,-12,12,8]];
const PLAN={
  terra:{title:'Piano terreno',out:OUT,rooms:{lib:[-16,2,10,12],atr:[-6,2,12,12],stu:[6,2,8,7],bil:[6,9,6,7],cap:[-16,-6,10,8],sal:[-6,-6,10,8],
    cuc:[4,-6,10,8],dis:[14,-6,4,5],lav:[14,-1.6,6.4,6],ball:[-28,1,12,8.75],acq:[-28,-4,12,5],ser:[-28,-12,12,8]}},
  sopra:{title:'Piano superiore',out:OUT.slice(0,2).concat([OUT[4]]),rooms:{bal:[-6.3,2,12.6,4.6],cam:[-7,-6,8,8],nin:[1,-6,8,8],spe:[-16,2,10,12],leo:[-16,-6,9,8],
    bag:[9,-6,5,8],gua:[6,2,8,7],tor:[-20.5,9.75,4.5,4.5],aut:[-22,3,6,6.75],spi:[-28,3,6,6.75],tea:[-28,-4,8,7],cmr:[-20,-4,4,7]}},
  soffitta:{title:'Soffitta',out:[OUT[0]],rooms:{sof:[-8,0,14,8]}},
  sotto:{title:'Sotterranei',out:[],rooms:{can:[7,3.3,10,12],ghi:[17,6,5,6],gal:[9.5,15.3,5,12],poz:[10,27.3,4,4],vil:[2,31.3,20,10],pal:[7,41.3,10,8],san:[7.5,49.3,9,9]}},
  valli:{title:'Le valli, fuori dal muro del parco',out:[],rooms:{val:[-4,-4,8,8],ter:[-4,-14,8,6],pom:[-15,-12,7,6],cim:[8,-4,8,8],dar:[-16,-3,7,6],sln:[-27,-12,8,7],cas:[-27,-3,7,6],far:[-26,6,5,5]}}};
const DOORS=[['bal','spe'],['bal','gua'],['spe','leo'],['spe','tor'],['gua','bag'],['gua','sof'],['tor','aut'],['aut','spi'],['aut','tea'],['tea','cmr'],['cmr','ball'],['ball','acq'],['acq','ser'],['ser','val'],
  ['val','ter'],['val','pom'],['val','cim'],['val','dar'],['dar','sln'],['dar','cas'],['dar','far'],['can','ghi'],['gal','poz'],['poz','vil'],['vil','pal'],['pal','san'],['est','atr'],['atr','bal'],['atr','lib'],['lib','cap'],['bal','nin'],['atr','bil'],['atr','sal'],['atr','stu'],['stu','bil'],['stu','can'],['sal','cuc'],
  ['cuc','dis'],['cuc','lav'],['bal','cam'],['can','gal'],['gal','san']];
const NAMES={spe:'Sala degli specchi',leo:'Camera di Leopoldo',nin:'Nursery',bag:'Bagno',gua:'Guardaroba',tor:'Torretta',sof:'Soffitta',aut:'Automi',spi:'Spinetta',tea:'Teatrino',cmr:'Camerini',
  ball:'Sala da ballo',acq:'Acquari',ser:'Serra',val:'Argini',ter:'Terme',pom:'Pompe',cim:'Cimitero',dar:'Darsena',sln:'Saline',cas:'Casone',far:'Faro',ghi:'Ghiacciaia',poz:'Pozzo',vil:'Villaggio',pal:'Casa grande',atr:'Atrio',lib:'Biblioteca',stu:'Studio',sal:'Sala da pranzo',cuc:'Cucina',dis:'Dispensa',lav:'Lavanderia',cap:'Sala della musica',bil:'Biliardo',nin:'',
  bal:'Ballatoio',cam:'Camera di Ettore',can:'Cantine',gal:'Galleria',san:'Grotta della Fonte'};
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
    const all=[...fl.out,...Object.values(fl.rooms)],x0=Math.min(...all.map(r=>r[0]))-.8,x1=Math.max(...all.map(r=>r[0]+r[2]))+.8,y0=Math.min(...all.map(r=>r[1]))-.8,y1=Math.max(...all.map(r=>r[1]+r[3]))+1.6;
    const W=Math.min(500,cont.clientWidth||500),k=W/(x1-x0),H=Math.round((y1-y0)*k),dpr=Math.min(2,devicePixelRatio||1);
    const c=document.createElement('canvas');c.width=W*dpr;c.height=H*dpr;c.style.width=W+'px';c.style.height=H+'px';cont.append(c);
    const g=c.getContext('2d');g.scale(dpr,dpr);g.translate(-x0*k,-y0*k);
    // carta
    g.fillStyle='#d8c9a3';g.fillRect(x0*k,y0*k,W,H);const rnd=seeded(fk.length*7+3);
    for(let i=0;i<220;i++){g.fillStyle=`rgba(120,90,50,${rnd()*.08})`;g.beginPath();g.arc(x0*k+rnd()*W,y0*k+rnd()*H,rnd()*7,0,7);g.fill();}
    g.strokeStyle='rgba(60,40,20,.85)';g.lineCap='round';
    // il contorno della villa vista da fuori, a matita
    g.strokeStyle='rgba(70,60,50,.35)';const R2=seeded(11);for(const [x,y,w,hh] of fl.out)inkRect(g,x*k,y*k,w*k,hh*k,R2,true);
    g.font=`italic ${Math.max(10,Math.round(k*.9))}px 'Dancing Script',cursive`;g.fillStyle='rgba(70,60,50,.55)';
    if(fk==='terra')g.fillText('facciata · ingresso',-3.5*k,15.4*k);
    // stanze: tracciate a inchiostro se visitate, appena accennate se ne ho solo vista la porta
    const fs=Math.max(11,Math.round(Math.min(k*1.05,15)));
    for(const id of ids){const [x,y,w,hh]=fl.rooms[id],R3=seeded(id.charCodeAt(0)*31+id.charCodeAt(1));
      const seen=!known(id)&&DOORS.some(([a,b])=>(a===id&&known(b))||(b===id&&known(a)));
      if(known(id)){g.strokeStyle='rgba(50,32,16,.9)';inkRect(g,x*k+2,y*k+2,w*k-4,hh*k-4,R3);
        g.fillStyle='rgba(40,26,12,.95)';g.font=`${fs}px 'Dancing Script',cursive`;const words=NAMES[id].split(' ');const lines=words.length>2?[words.slice(0,2).join(' '),words.slice(2).join(' ')]:[NAMES[id]];
        let ly=y*k+hh*k/2-(lines.length-1)*fs*.5;for(const wd of lines){const tw=g.measureText(wd).width;g.fillText(wd,x*k+w*k/2-tw/2,ly+fs*.3);ly+=fs;}
        if(id===cur){g.fillStyle='rgba(140,30,20,.85)';g.beginPath();g.arc(x*k+w*k/2,y*k+hh*k-fs*.7,3.5,0,7);g.fill();}}
      else if(seen){g.strokeStyle='rgba(50,32,16,.45)';inkRect(g,x*k+2,y*k+2,w*k-4,hh*k-4,R3,true);g.fillStyle='rgba(50,32,16,.55)';g.font=`${fs}px 'Dancing Script',cursive`;g.fillText('?',x*k+w*k/2-3,y*k+hh*k/2+4);}}
    // l'ingresso dal parco
    if(fk==='terra'){g.strokeStyle='rgba(50,32,16,.8)';const R4=seeded(5);inkLine(g,0,14*k,0,15*k,R4,1.6);}
  }
  const n=document.createElement('p');n.className='mapN';n.textContent='Il punto rosso: dove mi trovo. Il tratteggio: porte viste, stanze ancora da esplorare.';cont.append(n);}
