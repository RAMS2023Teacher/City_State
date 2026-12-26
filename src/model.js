/* 3D shapes. Every shape becomes one plain triangle list with colors, which is used to
   draw it, to put it on the class map, and to write the 3D print file. */
const R=10,SIZES=[.8,1,1.3],TURN=Math.PI/12;
const C={brick:'#e0b980',roof:'#f0d8a8',dark:'#b98a52',plate:'#cfa566',grass:'#a3ad63',gold:'#e2bd45',green:'#7f9a45',water:'#2f7fa6',wood:'#6e4a2c',palm:'#4f7a3a',lapis:'#2747ad',wall:'#f6efe0',tile:'#c4512a',stone:'#d8cbb0',rock:'#b9a888',olive:'#5f7a45',wool:'#fbf7ee',sand:'#dcc08a',mud:'#cf9c66',thatch:'#c9a24a',lime:'#ece4d0',adobe:'#d8ab74'};
const box=(w,h,d,c,x=0,y=0,z=0,ry=0)=>({g:'b',a:[w,h,d],c,x,y:y+h/2,z,ry});
const cyl=(a,b,h,c,x=0,y=0,z=0,n=12)=>({g:'c',a:[a,b,h,n],c,x,y:y+h/2,z,ry:0});
const gable=(w,h,d,c,x=0,y=0,z=0,ry=0)=>({g:'g',a:[w,h,d],c,x,y,z,ry});
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).flat();
const hull=(l,c)=>[box(l,.35,.6,C.wood,0,-.02),box(.3,.65,.45,C.wood,l/2,0),box(.3,.65,.45,C.wood,-l/2,0),...(c?[box(.16,1.9,.16,C.wood),box(.12,1.45,1.1,C.wall,.1,.3)]:[])];
const uni=(t,w,h,d,c,x,y,z,ry)=>({g:'u',a:[t],s:[w,h,d],c,x,y,z,ry});
const camel=(x,z,a)=>[box(.6,.3,.26,C.sand,0,.32),box(.24,.2,.2,C.sand,0,.6),box(.16,.36,.2,C.sand,-.2,0),box(.16,.36,.2,C.sand,.2,0),box(.14,.5,.16,C.sand,.33,.4),box(.28,.15,.16,C.sand,.42,.82)].map(p=>({...p,x:x+p.x*Math.cos(a)+p.z*Math.sin(a),z:z-p.x*Math.sin(a)+p.z*Math.cos(a),ry:p.ry+a}));
const SHAPES={
wall:()=>[box(2.6,1.3,.6,C.mud),...rep(4,i=>box(.4,.28,.6,C.dark,-1.05+i*.7,1.3))],
gate:()=>[box(.8,2,.9,C.dark,-.95),box(.8,2,.9,C.dark,.95),box(1.2,.6,.6,C.mud,0,1.2)],
caravan:()=>[box(3.6,.7,.3,C.mud,0,0,-1.6),box(.3,.7,3.4,C.mud,-1.65),box(.3,.7,3.4,C.mud,1.65),box(1.2,.7,.3,C.mud,-1.2,0,1.6),box(1.2,.7,.3,C.mud,1.2,0,1.6),...rep(3,i=>[box(.95,.95,.85,C.brick,-1+i,0,-1.1),box(.3,.55,.1,C.wood,-1+i,0,-.67)]),cyl(.32,.32,.3,C.stone,.9,0,.7,10),...camel(-.6,.2,.4),...camel(-.5,1,-.2)],
market:()=>[box(2.4,.12,2,C.roof),...[[-.7,-.5,C.lapis],[.7,-.4,C.tile],[0,.55,C.gold]].flatMap(([x,z,c])=>[box(.75,.5,.5,C.wood,x,.1,z),box(.95,.12,.75,c,x,.95,z),box(.14,.9,.14,C.wood,x-.33,.1,z),box(.14,.9,.14,C.wood,x+.33,.1,z)])],
mosque:()=>[box(3,1,1.3,C.mud,0,0,-.85),box(2.7,.12,1,C.roof,0,1,-.85),box(.85,2.3,.85,C.brick,0,0,-.2),box(.6,.45,.6,C.mud,0,2.3,-.2),box(.25,.55,2,C.mud,-1.38,0,.75),box(.25,.55,2,C.mud,1.38,0,.75),box(1.05,.55,.25,C.mud,-.95,0,1.65),box(1.05,.55,.25,C.mud,.95,0,1.65)],
court:()=>[box(2.2,.8,.7,C.mud,0,0,-.75),box(2.2,.8,.5,C.mud,0,0,.85),box(.6,.8,1.2,C.mud,-.8,0,.1),box(.6,.8,1.2,C.mud,.8,0,.1),box(1.9,.1,.45,C.roof,0,.8,-.75),box(1.9,.1,.28,C.roof,0,.8,.85),box(.35,.55,.1,C.wood,0,0,1.1)],
round:()=>[cyl(.6,.64,.7,C.mud,0,0,0,14),cyl(.06,.85,.75,C.thatch,0,.68,0,14),box(.32,.5,.12,C.wood,0,0,.62)],
workshop:()=>[box(1.4,.85,.9,C.mud,-.2,0,-.5),box(1.2,.1,.7,C.roof,-.2,.85,-.5),cyl(.22,.42,1,C.dark,.75,0,.5,9),...rep(3,i=>cyl(.14,.17,.34,C.tile,-.7+i*.42,0,.6,7))],
compound:()=>[box(3.4,.75,.3,C.brick,0,0,-1.5),box(.3,.75,3.1,C.brick,-1.55),box(.3,.75,3.1,C.brick,1.55),box(1.1,.75,.3,C.brick,-1.15,0,1.5),box(1.1,.75,.3,C.brick,1.15,0,1.5),box(1.7,1.3,1,C.mud,0,0,-.75),box(1.4,.12,.75,C.roof,0,1.3,-.75),...[[-.9,.5],[.9,.5]].flatMap(([x,z])=>[cyl(.42,.45,.6,C.mud,x,0,z,12),cyl(.05,.58,.5,C.thatch,x,.58,z,12)])],
landing:()=>[box(2.4,.24,.65,C.wood,0,.12),...[-1,0,1].flatMap(x=>[box(.18,.75,.18,C.dark,x,-.35,.32),box(.18,.75,.18,C.dark,x,-.35,-.32)]),box(.4,.35,.36,C.brick,.6,.34),...[-.6,.5].flatMap(x=>[cyl(.42,.36,.65,C.mud,x,0,-1.05,12),cyl(.05,.5,.45,C.thatch,x,.63,-1.05,12)])],
canoe:()=>hull(1.6),
camels:()=>[...camel(-.45,-.35,.3),...camel(.3,.45,-.2)],
well:()=>[cyl(.55,.6,.35,C.stone,0,0,0,14),cyl(.36,.36,.38,C.water,0,0,0,14)],
field:()=>rep(4,i=>box(.55,.22,2.3,i%2?C.green:C.gold,-.93+i*.62)),
palms:()=>[[-.5,-.4],[.5,-.2],[0,.6]].flatMap(([x,z])=>[cyl(.12,.17,1.5,C.wood,x,0,z,6),...rep(5,i=>box(.85,.14,.24,C.palm,x+Math.cos(i*1.257)*.36,1.42,z-Math.sin(i*1.257)*.36,i*1.257))]),
pyramid:()=>[...rep(5,i=>box(4-i*.7,.62,3.8-i*.7,i%2?C.stone:C.lime,0,i*.6)),box(.9,.6,.8,C.tile,0,3),box(1.1,.16,1,C.stone,0,3.6),...rep(10,i=>box(.9,(i+1)*.3,.24,C.dark,0,0,2.3-i*.16))],
mound:()=>[box(3.8,.6,2.9,C.adobe),box(3.1,.55,2.2,C.roof,0,.6),box(1.2,.6,.8,C.adobe,-.7,1.15,-.4),...rep(5,i=>box(.7,(i+1)*.22,.24,C.dark,.6,0,1.9-i*.2))],
plaza:()=>[box(3.2,.14,2.8,C.lime),box(3.2,.28,.25,C.stone,0,0,-1.3),box(3.2,.28,.25,C.stone,0,0,1.3),box(.25,.28,2.6,C.stone,-1.5),box(.25,.28,2.6,C.stone,1.5),box(.6,.35,.6,C.stone,0,.1)],
circle:()=>[cyl(1.3,1.3,.1,C.lime,0,0,0,28),...rep(20,i=>{const a=i/20*Math.PI*2;return Math.abs(Math.sin(a))>.96?[]:[box(.5,.6,.46,C.stone,Math.cos(a)*1.45,0,Math.sin(a)*1.45,-a-Math.PI/2)]}),...[1,-1].flatMap(q=>rep(3,i=>box(.7,.15*(i+1),.2,C.dark,0,0,q*(1.15+i*.2))))],
ball:()=>[box(4,.12,1.5,C.lime),box(.8,.12,2.6,C.lime,-1.65),box(.8,.12,2.6,C.lime,1.65),uni('ramp',2.5,.7,.6,C.stone,0,.05,-.9,0),uni('ramp',2.5,.7,.6,C.stone,0,.05,.9,Math.PI),box(2.5,.75,.4,C.stone,0,0,-1.35),box(2.5,.75,.4,C.stone,0,0,1.35)],
apartment:()=>[box(3,.75,.25,C.lime,0,0,-1.4),box(3,.75,.25,C.lime,0,0,1.4),box(.25,.75,3,C.lime,-1.4),box(.25,.75,3,C.lime,1.4),box(.9,.7,.9,C.tile,-.9,0,-.9),box(.9,.7,.9,C.lime,.9,0,-.9),box(.9,.7,.9,C.lime,-.9,0,.9),box(.9,.7,.9,C.tile,.9,0,.9),box(.75,.7,.6,C.lime,0,0,-1.05),box(.6,.7,.75,C.lime,-1.05),box(.45,.3,.45,C.stone)],
thatch:()=>[box(1.4,.7,1,C.adobe),gable(1.6,.75,1.25,C.thatch,0,.7),box(.32,.5,.1,C.wood,.2,0,.5)],
adobe:()=>[box(1,.75,.9,C.adobe,-.45,0,-.3),box(.9,.95,.9,C.mud,.45,0,-.3),box(.9,.6,.7,C.adobe,.1,0,.45),box(.28,.42,.1,C.wood,.1,0,.8)],
reservoir:()=>[cyl(1.2,1.2,.14,C.water,0,0,0,20),...rep(18,i=>{const a=i/18*Math.PI*2;return box(.52,.42,.4,C.rock,Math.cos(a)*1.32,0,Math.sin(a)*1.32,-a-Math.PI/2)})],
channel:()=>[box(3.2,.12,.8,C.water),box(3.2,.32,.3,C.stone,0,0,-.5),box(3.2,.32,.3,C.stone,0,0,.5)],
spiral:()=>[...[[1.25,.6,18],[.85,.4,13]].flatMap(([q,h,n])=>rep(n,i=>{const a=i/n*Math.PI*2;return box(.5,h*(.75+.25*i/n),.36,h>.5?C.rock:C.stone,Math.cos(a)*q,0,Math.sin(a)*q,-a-Math.PI/2)})),cyl(.6,.6,.12,C.water,0,0,0,18)],
terrace:()=>rep(4,i=>[box(3.2,(i+1)*.4,.75,C.rock,0,0,.95-i*.65),box(3,.1,.42,C.green,0,(i+1)*.4,1.02-i*.65)]),
crops:()=>[box(2.4,.12,2.3,C.dark),...rep(5,i=>rep(5,k=>cyl(.08,.2,.5,C.green,-.95+i*.47,.1,-.9+k*.45,6)))],
avenue:()=>[box(3.4,.2,1.1,C.lime),box(3.4,.32,.2,C.stone,0,0,-.62),box(3.4,.32,.2,C.stone,0,0,.62)],
stela:()=>[box(1.1,.2,.8,C.stone),box(.7,1.7,.35,C.stone,0,.2),box(.45,.35,.12,C.rock,0,1.35,.2),box(.45,.5,.12,C.rock,0,.65,.2),cyl(.3,.35,.35,C.stone,0,0,.75,12)],
/* Our own spiral and zigzag, not a copy of a real Nazca drawing */
drawing:()=>{const P=[];for(let i=0;i<=26;i++){const a=i*.42,q=.12+i*.045;P.push([-.7+Math.cos(a)*q,Math.sin(a)*q])}P.push([.9,-1.1],[1.1,1.2],[1.5,-1.1],[1.9,1.2]);return P.slice(1).map((b,i)=>{const a=P[i],dx=b[0]-a[0],dz=b[1]-a[1];return box(Math.hypot(dx,dz)+.08,.14,.13,C.lime,(a[0]+b[0])/2,0,(a[1]+b[1])/2,-Math.atan2(dz,dx))})},
trees:()=>[[-.6,-.4,1],[.55,-.5,.8],[-.1,.5,1.15],[.75,.55,.9]].flatMap(([x,z,s])=>[cyl(.13,.16,.6*s,C.wood,x,0,z,6),cyl(.12,.5,.95*s,C.palm,x,.5*s,z,8)]),
temple:()=>[box(3.6,.28,2.4,C.stone),box(3.3,.24,2.1,C.stone,0,.28),box(2.1,1.35,1.05,C.wall,0,.5),...rep(5,i=>[-1,1].map(q=>cyl(.15,.18,1.4,C.wall,-1.4+i*.7,.5,q*.85,8))),...[-1.4,1.4].map(x=>cyl(.15,.18,1.4,C.wall,x,.5,0,8)),box(3.3,.2,2.1,C.stone,0,1.9),gable(3.4,.75,2.2,C.tile,0,2.1)],
theater:()=>[cyl(.75,.75,.14,C.stone,0,0,.5,20),box(2.2,.95,.4,C.wall,0,0,1.55),...rep(3,k=>rep(9,i=>{const a=Math.PI+(i+.5)/9*Math.PI,q=1.05+k*.42;return box(q*.42,.35+k*.35,.44,k%2?C.stone:C.wall,Math.cos(a)*q,0,.5+Math.sin(a)*q,-a-Math.PI/2)}))],
council:()=>[box(2.8,.22,2.2,C.stone),box(2.4,1.2,1.7,C.wall,0,.22,-.15),...rep(4,i=>cyl(.13,.15,1.2,C.stone,-1+i*.67,.22,.9,8)),gable(2.7,.65,2.2,C.tile,0,1.42)],
stadium:()=>[box(4.2,.12,1.5,C.gold),box(4.2,.35,.35,C.stone,0,0,-.95),box(4.2,.35,.35,C.stone,0,0,.95),box(4.2,.62,.3,C.wall,0,0,-1.25),box(4.2,.62,.3,C.wall,0,0,1.25)],
gym:()=>[box(2.9,.14,2.6,C.gold),box(2.9,.85,.5,C.wall,0,0,-1.1),box(2.9,.14,.75,C.tile,0,.85,-1.05),...[-1,1].flatMap(q=>[...rep(4,i=>cyl(.12,.14,.85,C.wall,q*1.25,0,-.6+i*.55,8)),box(.55,.14,2.2,C.tile,q*1.2,.85,.3)])],
altar:()=>[box(1.5,.25,1.2,C.stone),box(1.05,.6,.7,C.wall,0,.25),box(1.25,.16,.85,C.stone,0,.85)],
agora:()=>[box(3,.12,2.5,C.stone),box(2.9,.95,.35,C.wall,0,.1,-1.05),...rep(6,i=>cyl(.11,.13,.95,C.wall,-1.3+i*.52,.1,-.45,8)),box(3.1,.18,1.05,C.tile,0,1.05,-.75),box(.55,.42,.4,C.wood,-.7,.1,.5),box(.55,.42,.4,C.wood,.5,.1,.7)],
house:()=>[box(1.4,.85,1.1,C.wall),gable(1.6,.5,1.3,C.tile,0,.85),box(.32,.55,.1,C.wood,.25,0,.55)],
hill:()=>[cyl(2.05,2.5,.8,C.rock,0,0,0,9),cyl(1.8,2.1,.8,C.stone,0,.8,0,9)],
harbor:()=>[box(2.7,.35,.5,C.stone,0,-.05,-.9),box(.45,.35,2.1,C.stone,-1.15,-.05,.2),box(.45,.35,2.1,C.stone,1.15,-.05,.2),box(.7,.7,.45,C.wall,-.4,.3,-.9),...hull(1.1,1).map(p=>({...p,z:p.z+.25}))],
ship:()=>hull(1.7,1),
farm:()=>rep(3,i=>box(.75,.2,2.3,i%2?C.green:C.gold,-.82+i*.82)),
olives:()=>[[-.6,-.4],[.55,-.5],[-.1,.5],[.75,.55]].flatMap(([x,z])=>[cyl(.12,.15,.5,C.wood,x,0,z,6),cyl(.24,.46,.66,C.olive,x,.45,z,7)])
};
const siteOf=(unit,site)=>UNITS[unit].sites[site-1];
/* The path across a tile: a road or river students can bend, or a fixed river. Null if there is none. */
const waterPath=(unit,site,d)=>{
 const s=siteOf(unit,site),v=UNITS[unit].canal?[0,1,2].map(i=>d['canal.'+i]||0):s.river?[1,-1,.5].map(q=>q+5.4):null;
 if(!v)return null;
 const P=UNITS[unit].canal?[[-10,0],[-5,v[0]],[0,v[1]],[5,v[2]],[10,0]]:[[-8,6],[-5,v[0]],[0,v[1]],[5,v[2]],[8.4,5.4]];
 const at=i=>UNITS[unit].canal&&(i<0||i>4)?[i<0?-15:15,0]:P[Math.max(0,Math.min(4,i))],out=[];
 for(let i=0;i<4;i++)for(let k=0;k<8;k++){const t=k/8,[a,b,c,e]=[at(i-1),at(i),at(i+1),at(i+2)];
  out.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-e[j])*t*t+(3*b[j]-a[j]-3*c[j]+e[j])*t*t*t)))}
 out.push(P[4]);return out};
const nearPath=(P,x,z)=>{let m=99;for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));m=Math.min(m,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t))}return m};
const SEA=6;
const inSea=(unit,site,x,z)=>(siteOf(unit,site).sea||[]).some(q=>(q==='s'?z:-z)>SEA+.35*Math.sin(x*1.1));
const blocks=(p,d)=>{if(p.t==='ring'||PIECES[p.t].wet)return false;const P=waterPath('westafrica',1,d);return nearPath(P,p.x,p.z)<.7+PIECES[p.t].r*SIZES[p.size]*.6};
const hills=L=>L.filter(p=>p.t==='hill');
const groundY=(unit,site,L,p)=>{
 if(inSea(unit,site,p.x,p.z))return -.4;
 if(p.t==='hill')return 0;
 for(const h of hills(L))if(Math.hypot(p.x-h.x,p.z-h.z)<1.7*SIZES[h.size])return 1.6*SIZES[h.size];
 return 0};
/* A design made in mm becomes part of the tile at this scale: a full 60 mm plate is 3.6 tile units */
const OWNK=.06;
const shapePart=(q,k,x=0,z=0)=>({g:'u',a:[q.t],s:[q.w*k,q.h*k,q.d*k],c:PAINT[q.col][1],x:(q.x-x)*k,y:q.y*k,z:(q.z-z)*k,ry:-q.rot*TURN});
const reach=q=>{const a=q.rot*TURN,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));return[(q.w*c+q.d*s)/2,(q.w*s+q.d*c)/2]};
const extent=L=>{const b=[1e9,-1e9,1e9,-1e9,1e9,-1e9];L.forEach(q=>{const[a,c]=reach(q);b[0]=Math.min(b[0],q.x-a);b[1]=Math.max(b[1],q.x+a);b[2]=Math.min(b[2],q.z-c);b[3]=Math.max(b[3],q.z+c);b[4]=Math.min(b[4],q.y);b[5]=Math.max(b[5],q.y+q.h)});return b};
/* For printing: thicken thin parts to about 1.2 mm (posts 1.6 mm), which a common 0.4 mm nozzle can print */
const thick=(L,S)=>L.map(p=>{const m=.24/S,r=.16/S;if(p.g==='b')return{...p,a:[Math.max(m,p.a[0]),p.a[1],Math.max(m,p.a[2])]};
 if(p.g==='c'&&Math.max(p.a[0],p.a[1])<r)return{...p,a:[r,r,p.a[2],p.a[3]]};if(p.g==='u')return{...p,s:[Math.max(2*r,p.s[0]),p.s[1],Math.max(2*r,p.s[2])]};return p});
const pieceParts=(p,unit,site,d,print)=>{if(print&&PRINT[p.t])return PRINT[p.t]();const L=pieceShape(p,unit,site,d);return print?thick(L,SIZES[p.size]):L};
/* Print versions of pieces that would otherwise hang in the air */
const PRINT={palms:()=>[[-.5,-.4],[.5,-.2],[0,.6]].flatMap(([x,z])=>[cyl(.2,.26,1.2,C.wood,x,0,z,8),cyl(.62,.2,.45,C.palm,x,1.15,z,10)]),
 trees:()=>[[-.6,-.4,1],[.55,-.5,.8],[-.1,.5,1.15],[.75,.55,.9]].flatMap(([x,z,s])=>[cyl(.2,.26,.3*s,C.wood,x,0,z,8),cyl(.44,.2,.32*s,C.palm,x,.25*s,z,8),cyl(.14,.44,.9*s,C.palm,x,.57*s,z,8)]),
 olives:()=>[[-.6,-.4],[.55,-.5],[-.1,.5],[.75,.55]].flatMap(([x,z])=>[cyl(.18,.22,.4,C.wood,x,0,z,7),cyl(.46,.18,.35,C.olive,x,.35,z,8),cyl(.22,.46,.45,C.olive,x,.7,z,8)]),
 market:()=>SHAPES.market().map((q,i)=>i&&(i-1)%4===0?{...q,a:[.8,.9,.6],y:.5}:q)};
const pieceShape=(p,unit,site,d)=>{
 if(OWN[p.t]){const L=shapeList(d,OWN[p.t]);if(!L.length)return[];const b=extent(L);return L.map(q=>shapePart(q,OWNK,(b[0]+b[1])/2,(b[2]+b[3])/2))}
 if(p.t!=='ring')return SHAPES[p.t]();
 const P=waterPath(unit,site,d),q=[6.4,7.7,9][p.size]/SIZES[p.size],n=36,out=[],gate=p.rot*TURN,S=SIZES[p.size],c=unit==='westafrica'?C.mud:C.stone;
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.cos(a)*q,z=Math.sin(a)*q,off=Math.abs(Math.atan2(Math.sin(a-gate),Math.cos(a-gate)));
  if(Math.hypot(x*S+p.x,z*S+p.z)>9.7||inSea(unit,site,x*S+p.x,z*S+p.z)||P&&nearPath(P,x*S+p.x,z*S+p.z)<1.5)continue;
  if(off<.05)out.push(box(.6,.5,q*.28,C.wood,x,1.5,z,-a));
  else if(off<.2)out.push(box(.95,2.2,q*.12,C.dark,x,0,z,-a));
  else{out.push(box(.55,1.3,q*.185,c,x,0,z,-a));if(i%4===0)out.push(box(.9,1.8,.9,C.dark,x,0,z,-a))}}
 return out};
/* parts -> {pos:[],nor:[],col:[]}; T is three.js */
const geoCache={};
/* Basic shapes, one unit wide, deep and high, standing on zero */
const UNIT={box:T=>new T.BoxGeometry(1,1,1).translate(0,.5,0),cylinder:T=>new T.CylinderGeometry(.5,.5,1,28).translate(0,.5,0),cone:T=>new T.CylinderGeometry(0,.5,1,28).translate(0,.5,0),
 pyramid:T=>{const g=new T.CylinderGeometry(0,Math.SQRT1_2,1,4).rotateY(Math.PI/4).translate(0,.5,0).toNonIndexed();g.computeVertexNormals();return g},
 dome:T=>spin(T,[[0,0],[.5,0],...rep(9,i=>[[Math.cos((i+1)/10*Math.PI/2)*.5,Math.sin((i+1)/10*Math.PI/2)]]),[0,1]]),
 column:T=>spin(T,[[0,0],[.5,0],[.5,.08],[.36,.11],[.32,.86],[.5,.91],[.5,1],[0,1]]),
 roof:T=>side(T,[[-.5,0],[.5,0],[0,1]]).rotateY(Math.PI/2),ramp:T=>side(T,[[-.5,0],[.5,0],[-.5,1]]).rotateY(-Math.PI/2),
 stairs:T=>side(T,[[-.5,0],[.5,0],...rep(5,i=>[[.5-i*.2,(i+1)*.2],[.3-i*.2,(i+1)*.2]])]).rotateY(-Math.PI/2),
 arch:T=>side(T,[[-.5,0],[-.3,0],[-.3,.4],...rep(9,i=>[[-Math.cos((i+1)/10*Math.PI)*.3,.4+Math.sin((i+1)/10*Math.PI)*.3]]),[.3,.4],[.3,0],[.5,0],[.5,1],[-.5,1]])};
const spin=(T,P)=>{const g=new T.LatheGeometry(P.map(p=>new T.Vector2(...p)),28).toNonIndexed();g.computeVertexNormals();return g};
const side=(T,P)=>new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(...p))),{depth:1,bevelEnabled:false}).translate(0,0,-.5);
const partGeo=(p,soft)=>{const fine=soft&&p.g==='b'&&Math.min(...p.a)>=.1,id=(fine?'f':'')+p.g+p.a.map(v=>p.g==='u'?v:v.toFixed(3));if(geoCache[id])return geoCache[id];const T=THREE;let g;
 if(p.g==='u')g=UNIT[p.a[0]](T);
 else if(p.g==='b')g=fine?boxGeo(...p.a):new T.BoxGeometry(...p.a);
 else if(p.g==='c')g=new T.CylinderGeometry(...p.a);
 else{const[w,h,d]=p.a,s=new T.Shape();s.moveTo(-d/2,0);s.lineTo(d/2,0);s.lineTo(0,h);s.closePath();g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);g.rotateY(Math.PI/2)}
 return geoCache[id]=g.index?g.toNonIndexed():g};
const newMesh=()=>({pos:[],nor:[],col:[]});
/* Meshes for the screen also carry what each part is made of (fx) and where a point is on its own part (lp, ln). See look.js. */
const bakeGeo=(out,g,m,color,o)=>{const T=THREE,n=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3(),c=new T.Color(color).convertSRGBToLinear(),p=g.attributes.position,q=g.attributes.normal;
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);out.pos.push(v.x,v.y,v.z);v.fromBufferAttribute(q,i).applyMatrix3(n).normalize();out.nor.push(v.x,v.y,v.z);out.col.push(c.r,c.g,c.b);if(out.fx){const s=o.s||[1,1,1],j=o.off||0;out.fx.push(o.kind||0,o.piece?1:0);out.lp.push(p.getX(i)*s[0]+j,p.getY(i)*s[1]+j,p.getZ(i)*s[2]);out.ln.push(q.getX(i),q.getY(i),q.getZ(i))}}};
const bakeParts=(out,parts,M)=>{const T=THREE,m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1);
 parts.forEach(p=>{m.compose(new T.Vector3(p.x,p.y,p.z),p.q?q.setFromAxisAngle(up,p.ry||0).multiply(new T.Quaternion().setFromEuler(new T.Euler(p.q[0],0,p.q[1]))):q.setFromAxisAngle(up,p.ry||0),p.s?new T.Vector3(...p.s):one);if(M)m.premultiply(M);bakeGeo(out,partGeo(p,out.fine),m,p.c,out.fx&&{s:p.s,off:(p.x*3.7+p.z*5.3)%7,kind:p.m!=null?p.m:KIND[p.c]||0,piece:!!M})});return out};
const pieceMatrix=(p,y)=>{const T=THREE,s=SIZES[p.size];return new T.Matrix4().compose(new T.Vector3(p.x,y,p.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),p.t==='ring'?0:-p.rot*TURN),new T.Vector3(s,s,s))};
const bakePiece=(out,p,unit,site,d,L,sink=0)=>bakeParts(out,pieceParts(p,unit,site,d,sink>0),pieceMatrix(p,groundY(unit,site,L,p)-sink));
const bakeGround=(out,unit,site,d)=>{const T=THREE,s=siteOf(unit,site),I=new T.Matrix4(),P=waterPath(unit,site,d);
 bakeParts(out,[cyl(R,R,.9,s.sea?C.water:C.plate,0,-1.3,0,72)]);
 const pts=[],n=120;
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.cos(a)*(R-.12);let z=Math.sin(a)*(R-.12);
  (s.sea||[]).forEach(q=>{const w=.35*Math.sin(x*1.1);z=q==='s'?Math.min(z,SEA+w):Math.max(z,-SEA+w)});pts.push(new T.Vector2(x,-z))}
 const g=new T.ExtrudeGeometry(new T.Shape(pts),{depth:.42,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,-.42,0);
 bakeGeo(out,g.index?g.toNonIndexed():g,I,s.ground||'#b9bd80');
 if(P)for(let i=1;i<P.length;i++){/* stop at the rim so nothing hangs past the tile */
  const E=9.8,cut=(p,q)=>{const l=Math.hypot(...p),m=Math.hypot(...q);return m<=E?q:p.map((v,j)=>v+(q[j]-v)*(E-l)/(m-l))};if(Math.min(Math.hypot(...P[i-1]),Math.hypot(...P[i]))>=E)continue;
  const[a,b]=[cut(P[i],P[i-1]),cut(P[i-1],P[i])],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)+.2,x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,r=-Math.atan2(dz,dx),nx=-dz/(l-.2),nz=dx/(l-.2);
  bakeParts(out,[box(l,.1,1.3,s.way==='road'?C.sand:C.water,x,-.02+(i%2)*.004,z,r),box(l,s.way==='road'?.18:.3,.3,s.way==='road'?C.rock:C.dark,x+nx*.75,-.02,z+nz*.75,r),box(l,s.way==='road'?.18:.3,.3,s.way==='road'?C.rock:C.dark,x-nx*.75,-.02,z-nz*.75,r)])}
 return out};
const bakeCity=(unit,site,d,sink=0)=>{const out=bakeGround(newMesh(),unit,site,d),L=pieceList(d);L.forEach(p=>bakePiece(out,p,unit,site,d,L,sink));return out};
const toGeometry=o=>{const T=THREE,g=new T.BufferGeometry();[['position',o.pos],['normal',o.nor],['color',o.col],...(o.fx?[['lp',o.lp],['ln',o.ln]]:[])].forEach(([k,a])=>g.setAttribute(k,new T.Float32BufferAttribute(a,3)));if(o.fx)g.setAttribute('fx',new T.Float32BufferAttribute(o.fx,2));return g};
/* Print file: k is mm per unit, base is the height that becomes zero. Leaves out zero-size triangles. */
const toSTL=(o,k,base)=>{const T=[],P=o.pos;for(let j=0;j<P.length;j+=9){const v=[0,3,6].map(c=>[P[j+c]*k,-P[j+c+2]*k,(P[j+c+1]-base)*k].map(n=>Math.round(n*1e4)/1e4)),[a,b,c]=v,same=(p,q)=>p.every((n,i)=>n===q[i]);if(!same(a,b)&&!same(b,c)&&!same(a,c))T.push(v)}
 const n=T.length,b=new ArrayBuffer(84+n*50),w=new DataView(b);w.setUint32(80,n,true);let q=84;T.forEach(t=>{q+=12;t.forEach(p=>p.forEach(c=>{w.setFloat32(q,c,true);q+=4}));q+=2});return b};
/* 100 mm wide tile */
const tileSTL=(unit,site,d)=>toSTL(bakeCity(unit,site,d,.1),5,-1.3);
/* One design at its real size in mm. Raised shapes reach down 0.1 mm into what holds them, so the print is one body. */
const shapeSTL=(L,k)=>toSTL(bakeParts(newMesh(),L.map(q=>shapePart(q.y>0?{...q,y:q.y-.1,h:q.h+.1}:q,1))),k,0);

/* ---------- Will it print? ---------- */
/* How far a point is from a shape's footprint, in mm */
const away=(q,x,z)=>{const a=q.rot*TURN,dx=x-q.x,dz=z-q.z,u=dx*Math.cos(a)+dz*Math.sin(a),v=-dx*Math.sin(a)+dz*Math.cos(a);return Math.hypot(Math.max(0,Math.abs(u)-q.w/2),Math.max(0,Math.abs(v)-q.d/2))};
const covers=(q,x,z)=>away(q,x,z)<=.01;
const spots=q=>{const a=q.rot*TURN,n=8;return rep(n+1,i=>rep(n+1,j=>{const u=(i/n-.5)*q.w,v=(j/n-.5)*q.d;return[[q.x+u*Math.cos(a)-v*Math.sin(a),q.z+u*Math.sin(a)+v*Math.cos(a)]]}))};
const meet=(a,b)=>a.y<=b.y+b.h+.01&&b.y<=a.y+a.h+.01&&(spots(a).some(p=>covers(b,...p))||spots(b).some(p=>covers(a,...p)));
/* Height a shape comes to rest at if it falls from just above y */
const restAt=(q,L,y)=>L.filter(o=>o.k!==q.k&&o.y+o.h<=y+.01&&(spots(q).some(p=>covers(o,...p))||spots(o).some(p=>covers(q,...p)))).reduce((m,o)=>Math.max(m,o.y+o.h),0);
const printChecks=(L,k=1)=>{const b=extent(L),held=L.filter(q=>q.y<=.01),left=L.filter(q=>q.y>.01);
 for(let more=true;more;){more=false;for(let i=left.length-1;i>=0;i--)if(held.some(h=>meet(left[i],h))){held.push(left.splice(i,1)[0]);more=true}}
 const hang=L.filter(q=>q.y>.01&&!left.includes(q)).filter(q=>{const under=L.filter(o=>o!==q&&o.y<q.y&&o.y+o.h>=q.y-.01&&meet(o,q));return spots(q).some(p=>!under.some(o=>away(o,...p)*k<=8))}),slim=L.filter(q=>Math.min(q.w*(q.t==='column'?.64:q.t==='arch'?.2:1),q.d*(q.t==='column'?.64:1),q.h)*k<1.99);
 return[['Every shape is held up',!left.length,left,'A shape is floating. Use “Drop down”.'],['No long overhangs',!hang.length,hang,'Part of a shape sticks out more than 8 mm over nothing. Add a column or wall under it.'],['Nothing thinner than 2 mm',!slim.length,slim,'Thin parts can snap. Make them thicker or print bigger.'],['Fits on the plate',b[0]>=-30.01&&b[1]<=30.01&&b[2]>=-30.01&&b[3]<=30.01,[],'Something hangs off the edge of the plate.']]};
