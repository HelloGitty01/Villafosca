// Villafosca - le deduzioni del perito come fumetto animato: vignette a china che si disegnano da sole, linee che «respirano»,
// figure che si muovono, didascalia a macchina. Partono da sole quando il perito arriva a una deduzione e si rivedono dal taccuino.
import rough from './lib/rough.esm.js';

const NS='http://www.w3.org/2000/svg',INK='#20170e',PAPER='#e3d6b4',DARK='#22190f',PI=Math.PI;
let rc=null,sv=null;
const O=(seed,o={})=>Object.assign({stroke:INK,strokeWidth:1.6,roughness:1.4,bowing:1.2,seed},o);
const ap=(g,n)=>{g.appendChild(n);return n;};
const grp=g=>ap(g,document.createElementNS(NS,'g'));

// ---------- primitive disegnate a mano ----------
const K={
  // fondi
  night(g,s,moon=1){ap(g,rc.rectangle(0,0,600,380,O(s,{stroke:'none',fill:'#2b2418',fillStyle:'hachure',hachureGap:7,hachureAngle:-35,fillWeight:1})));if(moon)ap(g,rc.circle(500,70,52,O(s+1,{fill:PAPER,fillStyle:'solid',strokeWidth:1.4})));},
  dusk(g,s){ap(g,rc.rectangle(0,0,600,380,O(s,{stroke:'none',fill:'#8a7550',fillStyle:'hachure',hachureGap:10,hachureAngle:0,fillWeight:.8})));},
  dawn(g,s){ap(g,rc.circle(300,250,190,O(s,{fill:'#e8c98a',fillStyle:'hachure',hachureGap:5,hachureAngle:0,stroke:'#8a6a3a'})));
    for(let i=0;i<9;i++){const a=PI*(.08+i*.105);ap(g,rc.line(300-Math.cos(a)*120,250-Math.sin(a)*120,300-Math.cos(a)*190,250-Math.sin(a)*190,O(s+5+i,{stroke:'#8a6a3a',strokeWidth:1})));}},
  cave(g,s){ap(g,rc.rectangle(0,0,600,380,O(s,{stroke:'none',fill:'#2a2217',fillStyle:'cross-hatch',hachureGap:8,fillWeight:1})));
    ap(g,rc.path('M0 60 Q120 20 210 50 Q300 10 390 45 Q500 15 600 55',O(s+1,{strokeWidth:2.2})));},
  room(g,s,win=1){ap(g,rc.rectangle(0,0,600,380,O(s,{stroke:'none',fill:'#9c8763',fillStyle:'hachure',hachureGap:9,hachureAngle:90,fillWeight:.7})));
    ap(g,rc.line(0,290,600,290,O(s+1,{strokeWidth:2})));for(let i=0;i<7;i++)ap(g,rc.line(i*100-40,380,i*100+30,290,O(s+2+i,{strokeWidth:1,stroke:'#5a4528'})));
    if(win){ap(g,rc.rectangle(420,60,90,130,O(s+20,{fill:'#2b2418',fillStyle:'solid'})));ap(g,rc.line(465,60,465,190,O(s+21)));ap(g,rc.line(420,125,510,125,O(s+22)));}},
  paper(g,s){ap(g,rc.rectangle(0,0,600,380,O(s,{stroke:'none',fill:'#d9c8a0',fillStyle:'hachure',hachureGap:14,hachureAngle:30,fillWeight:.5})));},
  ground(g,s,y=300,fill='#4a3f2c'){ap(g,rc.rectangle(0,y,600,380-y,O(s,{fill,fillStyle:'hachure',hachureGap:4,hachureAngle:-20})));ap(g,rc.line(0,y,600,y+2,O(s+1,{strokeWidth:2.2})));},
  fog(g,s,y=320){for(let i=0;i<4;i++)ap(g,rc.line(20+i*140,y+10+i%2*14,110+i*140,y+8+i%2*14,O(s+20+i,{stroke:'#b8a882',strokeWidth:1})));},
  // luoghi
  villa(g,s,x=110,y=300,k=1){const W=190*k,H=150*k;ap(g,rc.polygon([[x,y],[x,y-H],[x+W,y-H],[x+W,y]],O(s,{fill:'#4a3d2a',fillStyle:'cross-hatch',hachureGap:6})));
    ap(g,rc.polygon([[x-14*k,y-H+2],[x+W/2,y-H-54*k],[x+W+14*k,y-H+2]],O(s+1,{fill:'#1e180f',fillStyle:'solid'})));
    ap(g,rc.rectangle(x-50*k,y-190*k,52*k,190*k,O(s+2,{fill:'#3e3222',fillStyle:'hachure',hachureGap:4})));ap(g,rc.polygon([[x-56*k,y-188*k],[x-24*k,y-220*k],[x+8*k,y-188*k]],O(s+3,{fill:'#1e180f',fillStyle:'solid'})));
    for(const [dx,dy] of[[30,-120],[80,-120],[130,-120],[30,-60],[130,-60]])ap(g,rc.rectangle(x+dx*k,y+dy*k,22*k,34*k,O(s+dx+dy,{fill:'#0e0b07',fillStyle:'solid'})));
    ap(g,rc.rectangle(x+80*k,y-48*k,26*k,48*k,O(s+9,{fill:'#0e0b07',fillStyle:'solid'})));},
  lit(g,s,x,y,w=22,h=34){ap(g,rc.rectangle(x,y,w,h,O(s,{fill:'#e0a840',fillStyle:'solid'})));},
  cellar(g,s,x=500,y=303){ap(g,rc.rectangle(x,y-48,46,48,O(s,{fill:'#0e0b07',fillStyle:'solid'})));ap(g,rc.line(x-3,y-50,x+49,y-50,O(s+1,{strokeWidth:2.4})));},
  stairs(g,s){ap(g,rc.path('M120 380 L120 120 Q300 10 480 120 L480 380',O(s+1,{strokeWidth:2.4})));ap(g,rc.path('M150 380 L150 135 Q300 40 450 135 L450 380',O(s+2,{strokeWidth:1.4})));
    for(let i=0;i<9;i++){const y=140+i*22,w=230-i*16;ap(g,rc.line(300-w/2+i*10,y,300+w/2+i*10,y,O(s+10+i,{strokeWidth:1.5})));}
    ap(g,rc.rectangle(152,318,296,62,O(s+30,{stroke:'none',fill:'#13100a',fillStyle:'solid'})));},
  waves(g,s,x0,x1,y,n=3,c=INK){for(let i=0;i<n;i++){let d=`M${x0} ${y+i*9}`;for(let x=x0;x<x1;x+=24)d+=' q 6 -5 12 0 t 12 0';ap(g,rc.path(d,O(s+i,{roughness:1,strokeWidth:1.2,stroke:c})));}},
  water(g,s,y=300){ap(g,rc.rectangle(0,y,600,380-y,O(s,{stroke:'none',fill:'#13100a',fillStyle:'solid'})));K.waves(g,s+3,0,600,y+12,4,'#8a7a5a');ap(g,rc.line(0,y,600,y+2,O(s+1,{strokeWidth:2})));},
  pool(g,s,cx=300,cy=300,rx=200,ry=46){ap(g,rc.ellipse(cx,cy,rx*2,ry*2,O(s,{fill:'#13100a',fillStyle:'solid',strokeWidth:2.2})));for(let i=1;i<4;i++)ap(g,rc.ellipse(cx,cy,rx*2*i/4,ry*2*i/4,O(s+i,{stroke:'#8a7a5a',strokeWidth:1,roughness:1.8})));},
  peschiera(g,s,x=170,y=280,w=260,h=60){ap(g,rc.polygon([[x,y],[x+w,y],[x+w+40,y+h],[x-40,y+h]],O(s,{fill:'#13100a',fillStyle:'solid',strokeWidth:2.4})));K.waves(g,s+5,x,x+w,y+20,3,'#8a7a5a');},
  tree(g,s,x,y,h=170){ap(g,rc.path(`M${x} ${y} L${x+4} ${y-h} M${x+3} ${y-h*.6} L${x-40} ${y-h*.85} M${x+3} ${y-h*.75} L${x+46} ${y-h} M${x+4} ${y-h*.4} L${x+36} ${y-h*.55}`,O(s,{strokeWidth:3})));},
  reeds(g,s,x0,x1,y){for(let x=x0;x<x1;x+=11)ap(g,rc.line(x,y,x+(Math.sin(x)*8),y-26-(x*7%20),O(s+x,{strokeWidth:1.2})));},
  bed(g,s,x,y,w=230){ap(g,rc.rectangle(x,y-46,w,30,O(s,{fill:'#d9cba6',fillStyle:'solid'})));ap(g,rc.rectangle(x-10,y-110,16,110,O(s+1,{fill:DARK,fillStyle:'solid'})));ap(g,rc.rectangle(x+w-6,y-70,14,70,O(s+2,{fill:DARK,fillStyle:'solid'})));
    ap(g,rc.line(x,y-16,x+w,y-16,O(s+3,{strokeWidth:2})));},
  lying(g,s,x,y,len=150){ap(g,rc.ellipse(x+16,y-56,30,26,O(s,{fill:'#d9cba6',fillStyle:'solid'})));ap(g,rc.path(`M${x+32} ${y-50} Q${x+len/2} ${y-70} ${x+len} ${y-52}`,O(s+1,{strokeWidth:2})));},
  clock(g,s,x,y,k=1,h=7){ap(g,rc.rectangle(x-26*k,y-200*k,52*k,200*k,O(s,{fill:'#5a3a22',fillStyle:'hachure',hachureGap:4})));ap(g,rc.circle(x,y-165*k,40*k,O(s+1,{fill:PAPER,fillStyle:'solid'})));
    const a=(h/12)*2*PI-PI/2;ap(g,rc.line(x,y-165*k,x+Math.cos(a)*12*k,y-165*k+Math.sin(a)*12*k,O(s+2,{strokeWidth:2.4})));ap(g,rc.line(x,y-165*k,x,y-181*k,O(s+3,{strokeWidth:1.6})));
    ap(g,rc.rectangle(x-12*k,y-130*k,24*k,70*k,O(s+4,{fill:'#0e0b07',fillStyle:'solid'})));},
  key(g,s,x,y,k=1){ap(g,rc.circle(x,y,16*k,O(s,{strokeWidth:2.2})));ap(g,rc.line(x+8*k,y,x+40*k,y,O(s+1,{strokeWidth:2.2})));ap(g,rc.line(x+32*k,y,x+32*k,y+9*k,O(s+2,{strokeWidth:2})));ap(g,rc.line(x+38*k,y,x+38*k,y+7*k,O(s+3,{strokeWidth:2})));},
  book(g,s,x,y,lines){ap(g,rc.polygon([[x,y],[x+190,y-14],[x+190,y+190],[x,y+204]],O(s,{fill:'#efe4c6',fillStyle:'solid'})));ap(g,rc.polygon([[x+190,y-14],[x+380,y],[x+380,y+204],[x+190,y+190]],O(s+1,{fill:'#efe4c6',fillStyle:'solid'})));
    (lines||[]).forEach((t,i)=>K.label(g,x+(i<6?14:204),y+22+(i%6)*28,t,i===0||i===6?15:13));
    for(let i=0;i<6;i++){if(!(lines||[])[i])ap(g,rc.line(x+16,y+30+i*28,x+170,y+28+i*28,O(s+10+i,{strokeWidth:.8,stroke:'#7a6a4a'})));if(!(lines||[])[i+6])ap(g,rc.line(x+206,y+28+i*28,x+362,y+30+i*28,O(s+20+i,{strokeWidth:.8,stroke:'#7a6a4a'})));}},
  page(g,s,x,y,rot,lab){const q=grp(g);q.setAttribute('transform',`translate(${x} ${y}) rotate(${rot})`);ap(q,rc.polygon([[-40,-52],[40,-50],[44,52],[-38,54],[-30,40],[-42,30]],O(s,{fill:'#efe4c6',fillStyle:'solid'})));
    for(let i=0;i<4;i++)ap(q,rc.line(-28,-18+i*14,28,-16+i*14,O(s+i+1,{strokeWidth:.8,stroke:'#7a6a4a'})));K.label(q,-22,-30,lab,16);},
  terme(g,s,x=150,y=300){ap(g,rc.rectangle(x,y-120,300,120,O(s,{fill:'#7a6848',fillStyle:'hachure',hachureGap:5})));ap(g,rc.polygon([[x-16,y-120],[x+150,y-180],[x+316,y-120]],O(s+1,{fill:'#4a3d2a',fillStyle:'solid'})));
    for(let i=0;i<6;i++)ap(g,rc.rectangle(x+18+i*48,y-110,16,110,O(s+2+i,{fill:'#d9cba6',fillStyle:'solid'})));
    for(const d of[-1,1])ap(g,rc.line(x+60,y-70+d*20,x+240,y-50-d*20,O(s+20+d,{strokeWidth:5,stroke:'#3a2a18'})));},
  lapide(g,s,x,y,name){ap(g,rc.path(`M${x-50} ${y} L${x-50} ${y-110} Q${x} ${y-160} ${x+50} ${y-110} L${x+50} ${y} Z`,O(s,{fill:'#9a9280',fillStyle:'hachure',hachureGap:5,strokeWidth:2})));
    if(name)K.label(g,x-30,y-80,name,18);else for(let i=0;i<5;i++)ap(g,rc.line(x-34+i*14,y-92,x-24+i*14,y-70,O(s+i+1,{strokeWidth:1.6})));},
  keyboard(g,s,x,y,marks){for(let i=0;i<12;i++)ap(g,rc.rectangle(x+i*34,y,34,110,O(s+i,{fill:PAPER,fillStyle:'solid'})));for(const i of[0,1,3,4,5,7,8,10])ap(g,rc.rectangle(x+i*34+22,y,22,66,O(s+20+i,{fill:DARK,fillStyle:'solid'})));
    (marks||[]).forEach(([i,l])=>{K.label(g,x+i*34+8,y+100,l,20);});},
  note(g,s,x,y){ap(g,rc.ellipse(x,y,16,11,O(s,{fill:DARK,fillStyle:'solid'})));ap(g,rc.line(x+7,y,x+7,y-34,O(s+1,{strokeWidth:2})));ap(g,rc.line(x+7,y-34,x+20,y-24,O(s+2,{strokeWidth:2})));},
  botola(g,s,x,y,open=1){ap(g,rc.polygon([[x,y],[x+160,y],[x+190,y+60],[x-30,y+60]],O(s,{fill:'#0e0b07',fillStyle:'solid',strokeWidth:2.4})));
    if(open)ap(g,rc.polygon([[x,y],[x+160,y],[x+150,y-120],[x+10,y-120]],O(s+1,{fill:'#6a5034',fillStyle:'hachure',hachureGap:6})));for(let i=0;i<4;i++)ap(g,rc.line(x+40,y+12+i*12,x+120,y+12+i*12,O(s+2+i,{stroke:'#8a7a5a',strokeWidth:1.6})));},
  boat(g,s,x,y){ap(g,rc.path(`M${x} ${y} L${x+130} ${y} L${x+110} ${y+24} L${x+20} ${y+24} Z`,O(s,{fill:'#5a3a22',fillStyle:'hachure',hachureGap:4})));ap(g,rc.line(x-60,y+8,x+200,y+8,O(s+1,{strokeWidth:1})));},
  pier(g,s,x,y){ap(g,rc.rectangle(x,y-8,200,10,O(s,{fill:'#5a3a22',fillStyle:'solid'})));for(let i=0;i<5;i++)ap(g,rc.line(x+10+i*45,y,x+10+i*45,y+40,O(s+i+1,{strokeWidth:2})));},
  bigwave(g,s,y=210){ap(g,rc.path(`M0 380 L0 ${y+40} Q80 ${y-40} 160 ${y+10} Q240 ${y-70} 320 ${y} Q400 ${y-60} 470 ${y+5} Q540 ${y-30} 600 ${y+20} L600 380 Z`,O(s,{fill:'#13100a',fillStyle:'hachure',hachureGap:3.2,strokeWidth:2.4})));
    for(let i=0;i<5;i++)ap(g,rc.path(`M${40+i*110} ${y+30} q 20 -30 50 -10`,O(s+i+1,{stroke:'#b8a882',strokeWidth:1.4})));},
  question(g,x,y,sz=60){K.label(g,x,y,'?',sz);},
  arrow(g,s,x1,y1,x2,y2){ap(g,rc.line(x1,y1,x2,y2,O(s,{strokeWidth:2})));const a=Math.atan2(y2-y1,x2-x1);for(const d of[-.5,.5])ap(g,rc.line(x2,y2,x2-Math.cos(a+d)*14,y2-Math.sin(a+d)*14,O(s+1+d*2,{strokeWidth:2})));},
  label(g,x,y,t,sz=16,fill=INK){const e=document.createElementNS(NS,'text');e.setAttribute('x',x);e.setAttribute('y',y);e.setAttribute('font-size',sz);e.setAttribute('fill',fill);e.setAttribute('font-family',"'Dancing Script','Segoe Script',cursive");e.setAttribute('font-style','italic');e.textContent=t;g.appendChild(e);return e;},
  lantern(g,s,x,y){ap(g,rc.rectangle(x-5,y-8,10,14,O(s,{fill:'#c08a2a',fillStyle:'solid',strokeWidth:1.3})));ap(g,rc.line(x,y-8,x,y-14,O(s+1)));},
  glow(g,x,y,r){const c=document.createElementNS(NS,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',r);c.setAttribute('fill','url(#vglow)');c.classList.add('glow');g.appendChild(c);},
  // persone. hat: top (Leopoldo), cap (Ettore), bowler (il perito), wig (Ottavio); solid: cappotto pieno; drip: gocciola; bent: curvo (Risalito); veil: velo da sposa
  fig(g,s,x,y,k,o={}){const h=70*k,dark=o.solid?DARK:(o.light?'#b8a882':'#6b5636'),bend=o.bent?h*.12:0;
    if(o.veil){ap(g,rc.path(`M${x-h*.12} ${y-h*.98} Q${x-h*.4} ${y-h*.4} ${x-h*.3} ${y} L${x+h*.3} ${y} Q${x+h*.4} ${y-h*.4} ${x+h*.12} ${y-h*.98}`,O(s+40,{fill:'#efe4c6',fillStyle:'hachure',hachureGap:5,strokeWidth:1.2})));}
    const top=[[x-h*.1+bend,y-h*.8+bend*.4],[x+h*.1+bend,y-h*.8+bend*.4]],skirt=o.skirt||o.veil;
    ap(g,rc.polygon([top[0],top[1],[x+h*(skirt?.26:.17),y-h*(skirt?.05:.28)],[x-h*(skirt?.26:.17),y-h*(skirt?.05:.28)]],O(s,{fill:o.veil?'#efe4c6':dark,fillStyle:o.solid?'solid':'hachure',hachureGap:2.6,strokeWidth:1.5})));
    if(!skirt){ap(g,rc.line(x-h*.07,y-h*.3,x-h*.1,y,O(s+1,{strokeWidth:2.2})));ap(g,rc.line(x+h*.07,y-h*.3,x+h*.1,y,O(s+2,{strokeWidth:2.2})));}
    const sh=[x+bend,y-h*.76+bend*.4],arm=o.arm||'down';
    const A={down:[[-.2,-.42],[.2,-.42]],fwd:[[-.2,-.42],[.32,-.6]],up:[[-.2,-.42],[.25,-1.05]],both:[[-.3,-.62],[.32,-.62]],point:[[-.2,-.42],[.42,-.72]]}[arm];
    for(const [i,[dx,dy]] of A.entries())ap(g,rc.line(sh[0]+(i?h*.1:-h*.1),sh[1],x+h*dx+bend,y+h*dy+(o.bent?h*.12:0),O(s+3+i,{strokeWidth:2})));
    const hx=x+bend*1.4,hy=y-h*.9+bend*.6;ap(g,rc.circle(hx,hy,h*.19,O(s+5,{fill:o.pale?'#c8c8b0':'#d9cba6',fillStyle:'solid',strokeWidth:1.5})));
    if(o.hat==='top'){ap(g,rc.line(hx-h*.15,hy-h*.08,hx+h*.15,hy-h*.08,O(s+6,{strokeWidth:2.2})));ap(g,rc.rectangle(hx-h*.08,hy-h*.23,h*.16,h*.15,O(s+7,{fill:DARK,fillStyle:'solid'})));}
    if(o.hat==='bowler'){ap(g,rc.line(hx-h*.14,hy-h*.07,hx+h*.14,hy-h*.07,O(s+6,{strokeWidth:2.2})));ap(g,rc.path(`M${hx-h*.09} ${hy-h*.07} Q${hx} ${hy-h*.26} ${hx+h*.09} ${hy-h*.07}`,O(s+7,{fill:DARK,fillStyle:'solid'})));}
    if(o.hat==='cap')ap(g,rc.path(`M${hx-h*.1} ${hy-h*.06} Q${hx} ${hy-h*.2} ${hx+h*.12} ${hy-h*.06} L${hx+h*.2} ${hy-h*.04}`,O(s+6,{fill:DARK,fillStyle:'solid',strokeWidth:2})));
    if(o.hat==='wig')ap(g,rc.ellipse(hx,hy-h*.04,h*.3,h*.22,O(s+6,{fill:'#efe4c6',fillStyle:'hachure',hachureGap:2.5})));
    if(o.lantern){K.lantern(g,s+8,x+h*.32,y-h*.5);K.glow(g,x+h*.32,y-h*.5,h*.8);}
    if(o.bag)ap(g,rc.rectangle(x+h*.2,y-h*.4,h*.24,h*.18,O(s+9,{fill:DARK,fillStyle:'solid'})));
    if(o.book)ap(g,rc.rectangle(x+h*.12,y-h*.62,h*.2,h*.14,O(s+9,{fill:'#efe4c6',fillStyle:'solid'})));
    if(o.shovel)ap(g,rc.path(`M${x+h*.2} ${y-h*.9} L${x+h*.24} ${y-h*.05} M${x+h*.16} ${y} L${x+h*.32} ${y}`,O(s+9,{strokeWidth:2.4})));
    if(o.basket)ap(g,rc.ellipse(x-h*.3,y-h*.42,h*.3,h*.16,O(s+9,{fill:'#a8946a',fillStyle:'hachure',hachureGap:3})));
    if(o.apron)ap(g,rc.rectangle(x-h*.1,y-h*.6,h*.2,h*.45,O(s+9,{fill:'#efe4c6',fillStyle:'solid',strokeWidth:1})));
    if(o.drip)for(let i=0;i<6;i++)ap(g,rc.line(x-h*.18+i*h*.07,y-h*.55+i*4,x-h*.18+i*h*.07,y-h*.4+i*4+(i%3)*5,O(s+70+i,{strokeWidth:1.1,stroke:'#3a5a6a'})));}};

// ---------- le deduzioni: vignette, figure in movimento, didascalie ----------
// a: [disegno della figura, da [x,y], a [x,y], inizio, durata (secondi), opacità da/a]
const F=(o,k=1)=>(g,s)=>K.fig(g,s,0,0,k,o);
const LEO={hat:'top',solid:1},ETT={hat:'cap',solid:1},PER={hat:'bowler',solid:1,book:1},TON={arm:'fwd',lantern:1};
const DED={
 // ---------- filmati brevi, nello stesso tratto delle deduzioni ----------
 c1:[{t:"Novembre 1924. Il vetturino mi lascia davanti al cancello e riparte senza aspettare la mancia.",
   d(g,s){K.night(g,s);K.villa(g,s+10,250,250,.55);K.ground(g,s+30,303,'#2b2418');for(let i=0;i<9;i++)ap(g,rc.line(330+i*22,303,330+i*22,190,O(s+50+i,{strokeWidth:2.4})));ap(g,rc.line(320,205,520,205,O(s+60,{strokeWidth:2})));K.fog(g,s+70);},
   a:[[(g,s)=>{ap(g,rc.rectangle(-60,-46,120,40,O(s,{fill:DARK,fillStyle:'solid'})));for(const x of[-38,38])ap(g,rc.circle(x,0,26,O(s+3+x,{strokeWidth:2})));},[200,330],[-80,330],.4,4,[1,1]],[F(PER,1.4),[290,350],[310,350],.6,3,[0,1]]]},
  {t:"In fondo al viale dei cipressi, la villa aspetta. Lassù, nella loggia della torretta, qualcosa di pallido si sporge.",
   d(g,s){K.night(g,s);K.villa(g,s+10,170,310,1.25);K.ground(g,s+30,310,'#2b2418');for(const x of[40,90,520,570])K.tree(g,s+x,x,330,200);K.fog(g,s+40,330);},
   a:[[F({pale:1,light:1,arm:'fwd'},.5),[128,80],[132,80],1.6,3,[0,1]]]}],
 c2:[{t:"Il manoscritto di Ottavio dice tutto: la Fonte, il rito, un annegato per ogni marea di novembre.",
   d(g,s){K.paper(g,s);K.book(g,s+10,110,90,['La Fonte','il rito','un annegato','ogni anno','','','14 novembre','la marea','Ottavio F.']);}},
  {t:"Due piani sotto di me, in una camera dove nessuno dorme da ventisette anni, qualcosa si alza dal letto.",
   d(g,s){K.room(g,s);K.bed(g,s+10,100,320);},
   a:[[(g,s)=>K.lying(g,s,0,0),[110,320],[110,320],0,9,[1,0]],[F(LEO,1.45),[200,330],[250,330],1.6,3.5,[0,1]]]},
  {t:"Leopoldo. Non barcolla come gli altri: cammina. Apre le porte. E cerca me.",
   d(g,s){K.cave(g,s);K.stairs(g,s+10);},
   a:[[F(LEO,1.3),[300,330],[320,170],.2,6,[1,1]]]}],
 c3:[{t:"Ettore e Leopoldo, di nuovo uno di fronte all'altro, sulla riva della Fonte dove si erano lasciati nel 1897.",
   d(g,s){K.cave(g,s);K.pool(g,s+10,300,320,230,44);},
   a:[[F(ETT,1.5),[70,345],[220,345],.3,4,[1,1]],[F(LEO,1.55),[540,345],[380,345],.3,4,[1,1]]]},
  {t:"Ettore prende per mano il fratello e scende con lui nell'acqua. Non si voltano.",
   d(g,s){K.cave(g,s);K.pool(g,s+10,300,320,230,44);},
   a:[[F(ETT,1.5),[260,345],[280,400],.5,5,[1,0]],[F(LEO,1.55),[330,345],[320,402],.5,5,[1,0]]]},
  {t:"La Fonte si richiude nella roccia. Sulla stele restano i nomi, uno dopo l'altro.",
   d(g,s){K.dawn(g,s);K.lapide(g,s+10,300,320,'i nomi');K.ground(g,s+20,320);}}],
 d1:[{t:"Villafosca è disabitata dal novembre 1897, da quando i fratelli Leopoldo ed Ettore Fosca sparirono nella stessa notte.",
   d(g,s){K.night(g,s);K.villa(g,s+10);K.ground(g,s+30,303,'#2b2418');K.fog(g,s+40);K.label(g,360,120,'novembre 1897',24);},
   a:[[F(LEO,1.3),[380,345],[560,330],.3,5,[1,0]],[F(ETT,1.3),[340,345],[520,332],.6,5,[1,0]]]},
  {t:"Il Demanio vuole sapere che cosa c'è dentro. Io comincio a chiedermi che cosa sia successo.",
   d(g,s){K.night(g,s,0);K.villa(g,s+10,300,300,1.1);K.ground(g,s+30,303,'#2b2418');for(let i=0;i<7;i++)ap(g,rc.line(40+i*22,300,40+i*22,210,O(s+50+i,{strokeWidth:2.4})));ap(g,rc.line(30,225,180,225,O(s+60,{strokeWidth:2})));K.question(g,230,150,70);},
   a:[[F(PER,1.6),[120,350],[200,350],.5,3,[1,1]]]}],
 d2:[{t:"Nel 1897 Leopoldo guarì all'improvviso, dopo anni di malattia.",
   d(g,s){K.room(g,s);K.bed(g,s+10,120,320);K.label(g,330,80,'1897',30);},
   a:[[(g,s)=>K.lying(g,s,0,0),[130,320],[130,320],0,9,[1,0]],[F(LEO,1.4),[200,325],[300,325],1.8,3,[0,1]]]},
  {t:"Ettore collegava la guarigione a «un'acqua» e alle discese notturne del fratello in cantina. Quando risaliva, odorava di sale.",
   d(g,s){K.night(g,s);K.ground(g,s+10,303,'#2b2418');K.cellar(g,s+20,380,303);ap(g,rc.rectangle(60,120,40,183,O(s+30,{fill:'#3e3222',fillStyle:'solid'})));K.label(g,420,200,'sale…',22);},
   a:[[F(LEO,1.3),[300,340],[400,345],.3,3,[1,0]],[F(ETT,1.2),[110,340],[120,340],.6,2,[0,1]]]}],
 d3:[{t:"Il medico dava a Leopoldo pochi mesi di vita: una malattia cronica, incurabile.",
   d(g,s){K.room(g,s);K.bed(g,s+10,80,320);K.lying(g,s+20,90,320);K.page(g,s+40,470,250,8,'pochi mesi');},
   a:[[F({hat:'bowler',solid:1,bag:1},1.4),[360,330],[330,330],.4,2,[0,1]]]},
  {t:"Un anno dopo andava a cavallo fino alla darsena.",
   d(g,s){K.dawn(g,s);K.water(g,s+10,290);K.pier(g,s+20,340,292);K.boat(g,s+30,380,300);K.label(g,40,90,'un anno dopo',24);},
   a:[[F(LEO,1.4),[60,292],[330,286],.3,4,[1,1]]]},
  {t:"Non l'ha guarito una medicina. L'ha guarito qualcosa che sta sotto questa casa.",
   d(g,s){K.night(g,s,0);K.villa(g,s+10,200,230,.8);ap(g,rc.rectangle(0,232,600,148,O(s+20,{fill:'#4a3f2c',fillStyle:'hachure',hachureGap:5})));K.pool(g,s+30,300,330,170,30);K.arrow(g,s+40,300,245,300,300);}}],
 d4:[{t:"Le figure che mi danno la caccia grondano acqua salmastra e hanno la pelle degli annegati.",
   d(g,s){K.room(g,s,0);},
   a:[[F({bent:1,drip:1,pale:1,arm:'both'},1.6),[90,340],[230,340],.3,5,[1,1]],[F({bent:1,drip:1,pale:1,arm:'fwd'},1.4),[420,330],[330,330],.6,5,[1,1]]]},
  {t:"Non sono vivi, eppure camminano. Li chiamo Risaliti: gente risalita dall'acqua.",
   d(g,s){K.night(g,s);K.water(g,s+10,260);},
   a:[[F({bent:1,drip:1,pale:1,arm:'up'},1.4),[160,400],[160,300],.3,4,[1,1]],[F({bent:1,drip:1,pale:1},1.3),[300,420],[300,300],.9,4,[1,1]],[F({bent:1,drip:1,pale:1,arm:'up'},1.4),[440,410],[440,300],1.5,4,[1,1]]]}],
 d5:[{t:"La notte del 14 novembre 1896, Leopoldo scende in cantina con il garzone, Tonino.",
   d(g,s){K.night(g,s);K.villa(g,s+10);K.ground(g,s+30,303,'#2b2418');K.cellar(g,s+40);K.fog(g,s+50);},
   a:[[F(LEO,1.5),[380,345],[480,345],.3,4],[F(TON,1),[340,345],[440,345],.4,4]]},
  {t:"Tonino gli regge la lanterna. Scendono, gradino dopo gradino, fino all'acqua.",
   d(g,s){K.cave(g,s);K.stairs(g,s+10);K.waves(g,s+40,160,440,330,4,'#8a7a5a');},
   a:[[F(LEO,1.25),[310,170],[340,320],.2,6],[F(TON,.85),[270,170],[300,320],.6,6]]},
  {t:"All'alba Leopoldo risale da solo, bagnato fino al collo. Cammina dritto, come non faceva da anni.",
   d(g,s){K.dawn(g,s);K.ground(g,s+20,250);for(let x=350;x<430;x+=12)ap(g,rc.line(x,262,x,300,O(s+x,{strokeWidth:2.2})));ap(g,rc.rectangle(344,260,92,42,O(s+30,{strokeWidth:2})));
     for(const [x,y] of[[240,320],[262,334],[226,350],[250,365]])ap(g,rc.ellipse(x,y,14,6,O(s+x,{fill:'#13100a',fillStyle:'solid'})));},
   a:[[F(Object.assign({drip:1},LEO),1.7),[390,300],[240,340],.3,3.5]]}],
 d6:[{t:"Il registro lo dice senza giri di parole: Tonino, sedici anni, fu «consegnato alla Fonte».",
   d(g,s){K.paper(g,s);K.book(g,s+10,110,90,['14 novembre 1896','Antonio Bellini','detto Tonino','anni 16','','','consegnato','alla Fonte']);}},
  {t:"Leopoldo l'ha annegato per guarire. Laggiù c'è una fonte, e la fonte vuole vite in cambio della salute.",
   d(g,s){K.cave(g,s);K.pool(g,s+10,300,300,220,50);},
   a:[[(g,s)=>{K.lantern(g,s,0,0);K.glow(g,0,0,40);},[330,300],[360,312],.5,6],[F(LEO,1.5),[120,300],[150,300],.2,3]]}],
 d7:[{t:"Un anno dopo Ettore rivide Tonino, risalito dalla vasca della peschiera.",
   d(g,s){K.night(g,s);K.ground(g,s+10,280,'#2b2418');K.peschiera(g,s+20,200,290,240,60);K.tree(g,s+30,80,300);},
   a:[[F({drip:1,pale:1,arm:'down'},1),[320,360],[320,300],.5,3],[F(ETT,1.3),[95,300],[105,300],.2,2,[0,1]]]},
  {t:"Chi muore nella Fonte non resta morto: torna, e le appartiene. I Risaliti sono le sue vittime.",
   d(g,s){K.cave(g,s);K.water(g,s+10,320);},
   a:[[F({drip:1,pale:1,bent:1},1.1),[300,330],[300,330],.3,2],[F({drip:1,pale:1,bent:1},1.3),[200,335],[210,335],.5,4],[F({drip:1,pale:1,bent:1},1.3),[400,335],[390,335],.7,4],[F({drip:1,pale:1,bent:1,arm:'up'},1.4),[110,340],[120,340],.9,4],[F({drip:1,pale:1,bent:1},1.4),[490,340],[480,340],1.1,4]]}],
 d8:[{t:"La servitù lasciò la villa il 13 novembre 1897, il giorno prima della grande marea.",
   d(g,s){K.dusk(g,s);K.villa(g,s+10,60,280,.8);K.ground(g,s+20,283);K.label(g,330,90,'13 novembre 1897',26);},
   a:[[F({apron:1,skirt:1,basket:1},1.2),[260,330],[560,320],.3,6],[F({hat:'cap',bag:1},1.3),[220,332],[520,322],.6,6],[F({hat:'cap',bag:1},1.1),[180,332],[480,322],.9,6]]},
  {t:"Avevano paura di qualcosa che doveva accadere quella notte.",
   d(g,s){K.night(g,s);K.villa(g,s+10,200,260,.9);},
   a:[[(g,s)=>K.bigwave(g,s,0),[0,180],[0,60],.4,5]]}],
 d9:[{t:"Ettore aveva capito tutto. Fermò la pendola e nascose la chiave dello studio.",
   d(g,s){K.room(g,s,0);K.clock(g,s+10,300,300,1.2,7);},
   a:[[F(Object.assign({arm:'fwd'},ETT),1.5),[200,330],[230,330],.3,2],[(g,s)=>K.key(g,s,0,0,1.2),[300,140],[300,200],2.4,1.5,[0,1]]]},
  {t:"Poi seguì il fratello giù, la notte del 14 novembre 1897. Da quella notte nessuno dei due è più tornato.",
   d(g,s){K.cave(g,s);K.stairs(g,s+10);},
   a:[[F(Object.assign({lantern:1},LEO),1.2),[330,190],[360,320],.2,6,[1,.2]],[F(ETT,1.2),[280,150],[310,300],1.2,6,[1,.2]]]}],
 d10:[{t:"Se la Fonte guarisce solo chi le paga un tributo ogni anno, che ne è stato di Leopoldo quando non ha più potuto pagarlo? E di Ettore, che voleva fermarlo?",
   d(g,s){K.paper(g,s);for(const [i,y] of[1896,1897,1898,1899,1900].entries())K.label(g,60+i*110,80,String(y),22);K.question(g,140,260,90);K.question(g,420,260,90);},
   a:[[F(LEO,1.6),[230,320],[230,320],0,2,[0,1]],[F(ETT,1.6),[360,320],[360,320],.4,2,[0,1]]]},
  {t:"La risposta è nelle loro stanze, al piano di sopra: Ettore sapeva qualcosa, e Leopoldo ancora di più.",
   d(g,s){K.night(g,s);K.villa(g,s+10,170,310,1.2);K.lit(g,s+20,206,166,26,40);K.lit(g,s+21,326,166,26,40);K.arrow(g,s+30,120,120,200,170);K.arrow(g,s+31,470,120,360,170);}}],
 d11:[{t:"Leopoldo si bagnava nella Fonte una volta all'anno, il 14 novembre.",
   d(g,s){K.cave(g,s);K.pool(g,s+10,300,300,220,50);K.label(g,420,120,'14 novembre',26);},
   a:[[F(LEO,1.4),[300,300],[300,360],.6,3,[1,.3]]]},
  {t:"Il primo bagno coincide con la notte in cui Tonino scomparve. Il patto è semplice e orribile: un bagno e un annegato all'anno.",
   d(g,s){K.paper(g,s);ap(g,rc.line(100,120,500,120,O(s+1,{strokeWidth:3})));ap(g,rc.line(300,120,300,330,O(s+2,{strokeWidth:3})));ap(g,rc.polygon([[260,330],[340,330],[300,300]],O(s+3,{fill:DARK,fillStyle:'solid'})));
     for(const x of[100,500]){ap(g,rc.line(x,120,x-50,220,O(s+x)));ap(g,rc.line(x,120,x+50,220,O(s+x+1)));ap(g,rc.path(`M${x-60} 220 Q${x} 260 ${x+60} 220`,O(s+x+2,{strokeWidth:2})));}
     K.label(g,70,300,'un bagno',22);K.label(g,430,300,'un annegato',22);},
   a:[[F({hat:'top',solid:1},.6),[100,215],[100,215],.3,2,[0,1]],[F({pale:1,drip:1,bent:1},.6),[500,215],[500,215],.6,2,[0,1]]]}],
 d12:[{t:"Ottavio Fosca chiuse le Terme nel 1790, perché aveva capito il prezzo.",
   d(g,s){K.dusk(g,s);K.ground(g,s+10,300);K.terme(g,s+20);K.label(g,250,60,'chiuso · 1790',26);},
   a:[[F({hat:'wig',solid:1,arm:'fwd'},1.4),[520,340],[490,340],.3,2]]},
  {t:"Lasciò scritto come chiudere la Fonte per sempre: dirle i nomi di tutti quelli che le sono stati dati. Devo ritrovarli, tutti.",
   d(g,s){K.paper(g,s);K.book(g,s+10,40,80,['Per chiudere','la Fonte:','dille i nomi.','','','','Tonino','· · ·','· · ·','· · ·']);},
   a:[[F(PER,1.6),[520,330],[520,330],.4,2,[0,1]]]}],
 d13:[{t:"Leopoldo non è un Risalito come gli altri. Cammina dritto, apre le porte, mi cerca di stanza in stanza.",
   d(g,s){K.room(g,s,0);for(const x of[60,250,440])ap(g,rc.rectangle(x,130,90,160,O(s+x,{fill:'#0e0b07',fillStyle:'solid'})));},
   a:[[F(LEO,1.6),[105,330],[495,330],.6,6]]},
  {t:"È passato un anno anche per lui: vuole il suo annegato del 1924. E sono io.",
   d(g,s){K.room(g,s);ap(g,rc.rectangle(260,200,200,100,O(s+10,{fill:'#5a3a22',fillStyle:'hachure',hachureGap:4})));K.label(g,60,90,'1924',34);},
   a:[[F(PER,1.2),[400,300],[400,300],0,2],[F(LEO,1.7),[620,330],[540,330],1,3]]}],
 d14:[{t:"Le pagine strappate del Registro sono sparse per la casa, una per ogni gran marea.",
   d(g,s){K.room(g,s,0);for(const [x,y,r,l] of[[100,240,-12,'1750'],[210,300,8,'1766'],[320,230,-5,'1773'],[430,305,10,'1781'],[520,235,-8,'1896']])K.page(g,s+x,x,y,r,l);}},
  {t:"Ogni gruppo di Risaliti è un anno: gli invitati del Ballo, i comici, le salinaie, gli sterratori, Tonino.",
   d(g,s){K.cave(g,s);K.water(g,s+10,330);},
   a:[[F({veil:0,skirt:1,pale:1},1.2),[70,340],[80,340],.2,2,[0,1]],[F({hat:'top',pale:1},1.2),[150,340],[150,340],.4,2,[0,1]],[F({hat:'wig',pale:1,arm:'up'},1.2),[240,340],[240,340],.6,2,[0,1]],[F({skirt:1,basket:1,pale:1},1.2),[330,340],[330,340],.8,2,[0,1]],[F({shovel:1,hat:'cap',pale:1},1.2),[420,340],[420,340],1,2,[0,1]],[F({arm:'fwd',lantern:1,pale:1},.9),[510,340],[510,340],1.2,2,[0,1]]]},
  {t:"Gli annegati non sono mostri: sono gente rimasta incastrata nella propria ultima notte.",
   d(g,s){K.night(g,s);K.water(g,s+10,300);},
   a:[[F({pale:1,drip:1},1.4),[300,330],[300,330],.2,6,[0,1]]]}],
 d15:[{t:"La Sposa, la prima guarita e la prima annegata, si chiamava Ines.",
   d(g,s){K.night(g,s);K.water(g,s+10,310);},
   a:[[F({veil:1,pale:1},1.8),[300,400],[300,320],.4,4]]},
  {t:"Qualcuno le ha tolto il nome dalla lapide, ma la spinetta l'ha conservato in quattro note.",
   d(g,s){K.paper(g,s);K.lapide(g,s+10,110,330);K.keyboard(g,s+20,200,220,[[0,'I'],[3,'N'],[6,'E'],[9,'S']]);},
   a:[[(g,s)=>K.note(g,s,0,0),[230,200],[230,120],.5,3,[0,1]],[(g,s)=>K.note(g,s,0,0),[330,200],[330,110],1.1,3,[0,1]],[(g,s)=>K.note(g,s,0,0),[430,200],[430,120],1.7,3,[0,1]],[(g,s)=>K.note(g,s,0,0),[530,200],[530,110],2.3,3,[0,1]]]}],
 d16:[{t:"Ettore diede a Rosa la chiave della botola dello studio, prima di scendere.",
   d(g,s){K.night(g,s,0);K.room(g,s+5,0);},
   a:[[F(Object.assign({arm:'fwd'},ETT),1.5),[200,330],[230,330],.3,2],[F({apron:1,skirt:1,arm:'fwd'},1.3),[380,330],[350,330],.3,2],[(g,s)=>K.key(g,s,0,0,.8),[262,262],[292,262],1.5,2,[0,1]]]},
  {t:"Ora ce l'ho io. La strada per la Fonte passa da lì, sotto lo studio.",
   d(g,s){K.room(g,s,0);K.botola(g,s+10,220,290,1);},
   a:[[F(PER,1.5),[120,330],[180,330],.3,2],[(g,s)=>K.key(g,s,0,0,.8),[160,262],[200,262],.3,2]]}],
 d17:[{t:"Nel 1897 nessuno cercò i fratelli sotto la villa: si pensò alla palude.",
   d(g,s){K.night(g,s);K.water(g,s+10,300);K.reeds(g,s+20,0,600,305);},
   a:[[F({hat:'cap',lantern:1},1.2),[80,300],[220,300],.2,6],[F({hat:'cap',lantern:1},1.2),[480,300],[360,300],.5,6]]},
  {t:"La notte del 14 la marea fu la più alta che si ricordasse.",
   d(g,s){K.night(g,s);K.villa(g,s+10,200,250,.9);K.label(g,40,90,'14 novembre 1897',24);},
   a:[[(g,s)=>K.bigwave(g,s,0),[0,200],[0,40],.3,5]]}],
 d18:[{t:"Ettore è risalito, ma non come gli altri: non è stato guarito né offerto. È stato ucciso.",
   d(g,s){K.cave(g,s);K.water(g,s+10,300);},
   a:[[F(Object.assign({drip:1,pale:1},ETT),1.6),[300,420],[300,320],.4,4]]},
  {t:"Conserva una volontà, e vuole quello che voleva nel 1897: chiudere la Fonte.",
   d(g,s){K.cave(g,s);K.pool(g,s+10,420,320,150,36);},
   a:[[F(Object.assign({drip:1,pale:1,arm:'point'},ETT),1.6),[160,330],[200,330],.3,2],[F(PER,1.4),[90,335],[110,335],.5,2]]}],
 d19:[{t:"L'ultimo nome deve essere di qualcuno che si consegna da sé. Ettore ha deciso: sarà lui.",
   d(g,s){K.cave(g,s);K.lapide(g,s+10,470,300,'· · ·');K.pool(g,s+20,260,320,200,40);},
   a:[[F(Object.assign({drip:1,pale:1,arm:'fwd'},ETT),1.6),[150,320],[210,322],.3,3]]},
  {t:"E chiede che, accanto al suo, ci sia anche il nome del fratello.",
   d(g,s){K.night(g,s,0);K.pool(g,s+10,300,300,260,60);},
   a:[[(g,s)=>K.label(g,0,0,'Ettore',34,PAPER),[150,300],[150,290],.5,3,[0,1]],[(g,s)=>K.label(g,0,0,'Leopoldo',34,PAPER),[330,310],[330,300],1.6,3,[0,1]]]}]};

export const hasVignette=id=>!!DED[id];

// ---------- regia ----------
let run=0,ov=null,onEnd=null,snd={};
function ui(){if(ov)return;ov=document.createElement('div');ov.id='vig';ov.innerHTML=`<div class="vsheet"><div class="vhead"><span>Deduzione del perito</span><span id="vpn"></span></div>
  <svg id="vsv" viewBox="0 0 600 380"></svg><div class="vcap" id="vcap"></div><div class="vbar"><span class="vdots" id="vdots"></span><button id="vskip">Avanti</button></div></div>`;
  document.body.appendChild(ov);sv=ov.querySelector('#vsv');rc=rough.svg(sv);
  const st=document.createElement('style');st.textContent=`#vig{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(5,4,3,.86);padding:12px;box-sizing:border-box}
  #vig .vsheet{width:min(94vw,820px,calc((100vh - 150px)*1.58));background:#d9cba6;border-radius:3px;box-shadow:0 10px 40px rgba(0,0,0,.6),inset 0 0 70px rgba(90,60,20,.45);padding:14px 14px 12px;box-sizing:border-box}
  #vig .vhead{display:flex;justify-content:space-between;font:12px Georgia,serif;letter-spacing:.12em;text-transform:uppercase;color:#6b5636;margin:0 2px 8px}
  #vig svg{display:block;width:100%;height:auto;background:${PAPER};border:1.5px solid #5a4528;box-sizing:border-box}
  #vig .vcap{min-height:3.2em;margin-top:10px;font:italic clamp(14px,2.4vw,19px)/1.42 Georgia,serif;color:#2a1d10}
  #vig .vcap i{display:inline-block;width:.5em;border-bottom:1.5px solid #2a1d10;animation:vb 1s steps(2) infinite}@keyframes vb{50%{opacity:0}}
  #vig .vbar{display:flex;justify-content:space-between;align-items:center;margin-top:6px}#vig .vdots i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#a8966f;margin-right:6px}#vig .vdots i.on{background:#3a2a18}
  #vig button{font:14px Georgia,serif;background:#2a231b;color:#e9dcc0;border:1px solid #6b5a40;padding:7px 14px;border-radius:3px;cursor:pointer;min-height:36px}`;
  document.head.appendChild(st);
  ov.querySelector('#vskip').onclick=e=>{e.stopPropagation();skip=true;};ov.onclick=()=>{skip=true;};}
let skip=false;
const defs=()=>{const d=document.createElementNS(NS,'defs');d.innerHTML='<radialGradient id="vglow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset=".5" stop-color="#e0a040" stop-opacity=".35"/><stop offset="1" stop-color="#e0a040" stop-opacity="0"/></radialGradient>';return d;};

// sfx: oggetto con scratch() e type(); mus(on) accende e spegne la musica di fondo
export async function playVignette(id,sfx,mus){const P=DED[id];if(!P)return;ui();const my=++run;ov.style.display='flex';skip=false;mus&&mus(true);
  const dots=ov.querySelector('#vdots');dots.innerHTML=P.map(()=>'<i></i>').join('');
  for(let pi=0;pi<P.length;pi++){if(my!==run)break;const p=P[pi];skip=false;
    ov.querySelector('#vpn').textContent=(pi+1)+' / '+P.length;dots.querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i===pi));ov.querySelector('#vskip').textContent=pi<P.length-1?'Avanti':'Chiudi';
    sv.innerHTML='';sv.appendChild(defs());const cap=ov.querySelector('#vcap');cap.innerHTML='';
    const V=[0,1,2].map(v=>{const g=grp(sv);p.d(g,100+v*1000);(p.a||[]).forEach((a,ai)=>{const q=grp(g);q.classList.add('mv');q.dataset.ai=ai;a[0](q,100+v*1000+ai*50);});g.style.display=v?'none':'';return g;});
    const paths=[...V[0].querySelectorAll('path')];paths.forEach(x=>{const L=x.getTotalLength?x.getTotalLength():400;x.style.strokeDasharray=L;x.style.strokeDashoffset=L;});
    const txt=[...V[0].querySelectorAll('text,.glow')];txt.forEach(x=>x.style.opacity=0);
    const t0=performance.now(),drawDur=2400,typeMs=34,total=drawDur*.7+p.t.length*typeMs+2400;let typed=0,frame=0,lastSwap=0,lastScr=0;
    let T0=t0;
    await new Promise(res=>{function tick(now){if(my!==run)return res();let t=now-T0;
      if(skip){skip=false;if(t<total-600){T0=now-(total-600);t=total-600;}else return res();}
const k=Math.min(1,t/drawDur),n=paths.length;
      if(k<1){paths.forEach((x,i)=>{const a=Math.min(1,Math.max(0,(k*1.25-i/n*.95)*3.2));x.style.strokeDashoffset=(1-a)*parseFloat(x.style.strokeDasharray);});if(now-lastScr>140){lastScr=now;sfx&&sfx.scratch();}}
      else if(paths[0]&&paths[0].style.strokeDashoffset!=='0'){paths.forEach(x=>x.style.strokeDashoffset=0);}
      txt.forEach(x=>x.style.opacity=Math.min(1,Math.max(0,k*1.4-.3)));
      if(k>=1&&now-lastSwap>160){lastSwap=now;frame=(frame+1)%3;V.forEach((g,i)=>g.style.display=i===frame?'':'none');}
      const st=Math.max(0,(t-drawDur*.55)/1000);
      sv.querySelectorAll('.mv').forEach(m=>{const a=(p.a||[])[+m.dataset.ai];if(!a)return;const [,fr,to,d0,du,op]=a;const q=Math.min(1,Math.max(0,(st-d0)/du)),e=q*q*(3-2*q);
        m.setAttribute('transform',`translate(${fr[0]+(to[0]-fr[0])*e} ${fr[1]+(to[1]-fr[1])*e})`);m.style.opacity=op?op[0]+(op[1]-op[0])*e:1;});
      sv.querySelectorAll('.glow').forEach((c,i)=>{if(k>=1)c.style.opacity=.75+.25*Math.sin(now/90+i*2)*Math.sin(now/37);});
      const want=Math.floor(Math.max(0,t-drawDur*.7)/typeMs);if(want>typed){if(sfx&&want%2)sfx.type();typed=Math.min(p.t.length,want);cap.innerHTML=p.t.slice(0,typed)+(typed<p.t.length?'<i></i>':'');}
      if(t<total)requestAnimationFrame(tick);else res();}
      requestAnimationFrame(tick);});}
  if(my===run){ov.style.display='none';mus&&mus(false);}}
export const vignetteOpen=()=>ov&&ov.style.display==='flex';
// prova: disegna subito una vignetta finita, con le figure al loro arrivo (serve solo ai controlli)
export function debugPanel(id,pi){ui();ov.style.display='flex';const p=DED[id][pi];sv.innerHTML='';sv.appendChild(defs());const g=grp(sv);p.d(g,100);
  (p.a||[]).forEach((a,ai)=>{const q=grp(g);a[0](q,100+ai*50);const [,fr,to,,,op]=a;q.setAttribute('transform',`translate(${to[0]} ${to[1]})`);q.style.opacity=op?Math.max(.35,op[1]):1;});
  ov.querySelector('#vcap').textContent=p.t;ov.querySelector('#vpn').textContent=id+' '+(pi+1)+'/'+DED[id].length;return DED[id].length;}
export const DEDIDS=()=>Object.keys(DED);
