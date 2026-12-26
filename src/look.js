/* How the 3D views look: materials, light, water and the fine detail on each piece.
   Nothing here goes into a print file. Those are made only from the plain shapes in model.js. */
/* time moves the water. level drops from 2 to 0 on a computer that cannot keep up: 1 has fewer pixels, 0 also keeps the water still.
   A computer with no working graphics chip starts at 0 and gets plain surfaces. */
const FX={time:{value:0},level:2,calm:!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)};
const noChip=()=>{if(window.FULL_LOOK)return false;try{const g=document.createElement('canvas').getContext('webgl'),x=g.getExtension('WEBGL_debug_renderer_info'),n=x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'';const k=g.getExtension('WEBGL_lose_context');if(k)k.loseContext();return /swiftshader|llvmpipe|software|basic render/i.test(n)}catch(e){return false}};
if(noChip())FX.level=0;
FX.plain=FX.level===0;
/* What each color is made of. The numbers are read by the drawing code below. */
const KIND={[C.brick]:1,[C.roof]:1,[C.dark]:1,[C.mud]:1,[C.wall]:1,[C.lime]:1,[C.adobe]:1,[C.stone]:2,[C.rock]:2,[C.thatch]:3,[C.tile]:4,[C.wood]:5,[C.palm]:6,[C.olive]:6,[C.green]:6,[C.water]:7,[C.plate]:9};
const NOISE=`
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float waves(vec2 p,float t){return n3(vec3(p*1.7+vec2(t*.4,t*.25),t*.3))+.5*n3(vec3(p*4.3-vec2(t*.4,-t*.5),t*.5));}
`;
/* One material for everything. o.map: a picture to start from. o.fixed: one kind for the whole mesh, sized by o.size. */
const lookMat=(o={})=>{
 if(FX.plain)return new THREE.MeshLambertMaterial({vertexColors:!o.map,map:o.map||null});
 const T=THREE,m=new T.MeshStandardMaterial({vertexColors:!o.map,map:o.map||null,roughness:o.fixed===7?.2:.92,metalness:0});
 m.extensions={derivatives:true};if(o.fixed){m.defines.FIXED=o.fixed.toFixed(1);m.defines.SIZE=(o.size||1).toFixed(2)}
 m.onBeforeCompile=s=>{s.uniforms.time=FX.time;
  s.vertexShader='#ifndef FIXED\nattribute vec2 fx;attribute vec3 lp;attribute vec3 ln;\n#endif\nvarying vec3 vP;varying vec3 vL;varying vec2 vK;varying float vY;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef FIXED
vP=position*SIZE;vL=normal;vK=vec2(FIXED,0.);vY=1.;
#else
vP=lp;vL=ln;vK=fx;vY=position.y;
#endif`);
  s.fragmentShader='uniform float time;varying vec3 vP;varying vec3 vL;varying vec2 vK;varying float vY;\n'+NOISE+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
float kind=floor(vK.x+.5);vec3 p=vP,a=abs(vL);vec2 uv=a.y>.6?p.xz:a.x>a.z?p.zy:p.xy;
float wide=length(fwidth(p)),fine=1.-smoothstep(.03,.16,wide),mid=1.-smoothstep(.15,.7,wide),k=1.;vec3 col=diffuseColor.rgb;
if(kind==1.){k=.86+.22*n3(p*2.3)+fine*(.16*n3(p*11.)-.08)+fine*.05*sin(p.y*26.+n3(p*4.)*5.);}
else if(kind==2.){vec2 q=uv/(a.y>.6?vec2(.52,.5):vec2(.5,.25));q.x+=.5*mod(floor(q.y),2.);vec2 e=min(fract(q),1.-fract(q))*(a.y>.6?vec2(.52,.5):vec2(.5,.25));float g=smoothstep(.008,.03,min(e.x,e.y));k=mix(1.,(.88+.2*h3(vec3(floor(q),3.)))*mix(.66,1.,g),fine)*(.92+.14*n3(p*5.));}
else if(kind==3.){k=mix(.95,.62+.62*n3(vec3(p.x*17.,p.y*2.2,p.z*17.)),fine)*mix(1.,.86+.14*fract(p.y*4.2),mid);}
else if(kind==4.){if(a.y>.12&&a.y<.985){float u=p.x*7.5,v=p.z*5.;k=mix(.97,(.7+.36*abs(sin(u*3.1416)))*(.74+.32*fract(sign(p.z)*-v))*(.9+.2*h3(vec3(floor(u),floor(v),1.))),fine);}else k=.93+.12*n3(p*4.);}
else if(kind==5.){k=mix(1.,.7+.55*n3(p*vec3(5.,5.,5.)+n3(p*vec3(2.,16.,16.))*3.),fine);}
else if(kind==6.){float n=n3(p*7.);k=mix(1.,.66+.62*n,mid);col.r*=1.+.18*n;}
else if(kind==8.){float b=n3(vec3(p.x*.42,1.,p.z*.42)),d=n3(vec3(p.x*1.7,4.,p.z*1.7));col=mix(col,col*vec3(1.1,1.02,.8),smoothstep(.45,.8,b));k=.86+.14*b+.1*d+fine*(.2*n3(vec3(p.x*15.,2.,p.z*15.))-.1);}
else if(kind==9.){float y=p.y*7.+.5*n3(p*1.3);k=.74+.2*h3(vec3(floor(y),7.,1.))+.16*n3(p*6.);}
else if(kind==7.){float w=waves(p.xz,time);col=mix(col*vec3(.75,.86,.8),col*1.12+vec3(.02,.05,.045),smoothstep(.3,1.2,w));}
else k=.95+.08*n3(p*6.);
col*=k;if(vK.y>.5&&a.y<.75&&kind!=7.)col*=mix(.62,1.,smoothstep(-.05,.5,vY));
diffuseColor.rgb=col;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=kind==7.?.16:kind==4.?.7:roughness;')
  .replace('#include <normal_fragment_maps>',`if(kind==7.){float e=.09,w0=waves(p.xz,time);vec2 g=vec2(waves(p.xz+vec2(e,0.),time)-w0,waves(p.xz+vec2(0.,e),time)-w0)/e*.13*mid;normal=normalize(normal+(viewMatrix*vec4(-g.x,0.,-g.y,0.)).xyz);}`)
  .replace('#include <aomap_fragment>',`#include <aomap_fragment>
if(kind==7.){float f=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),4.);reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,vec3(.72,.86,.95),f*.6);}`)};
 return m};
const lightUp=(sc,o={})=>{const T=THREE,q=o.shadow||2048;sc.add(new T.HemisphereLight(0xdcecff,0xa98f62,.62));const sun=new T.DirectionalLight(0xffecc9,.86);sun.position.set(-13,14,8);sc.add(sun);
 if(!o.flat){sun.castShadow=true;sun.shadow.mapSize.set(q,q);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:46});sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.radius=2.5}
 return sun};
/* A soft dark spot, laid under things so they sit on the ground */
let softTex;const soft=()=>{if(softTex)return softTex;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(30,18,4,1)');g.addColorStop(.55,'rgba(30,18,4,.62)');g.addColorStop(1,'rgba(30,18,4,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return softTex=new THREE.CanvasTexture(c)};
const softMat=o=>new THREE.MeshBasicMaterial({map:soft(),transparent:true,opacity:o,depthWrite:false});
const flatPlane=()=>new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);

/* ---------- Fine shapes ---------- */
const boxGeo=(w,h,d)=>{ /* a box with softened edges, because mud and stone are never razor sharp */
 const T=THREE,r=Math.min(.055,Math.min(w,h,d)*.22),H=[w/2,h/2,d/2],pos=[],nor=[];
 const at=(s,ax)=>[0,1,2].map(i=>s[i]*(H[i]-(i===ax?0:r))),tri=(P,N)=>{const[a,b,c]=P,u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],out=n.reduce((m,q,i)=>m+q*(a[i]+b[i]+c[i]),0)>0;(out?[0,1,2]:[0,2,1]).forEach(i=>{pos.push(...P[i]);nor.push(...N[i])})};
 const ax=(s,i)=>[0,1,2].map(j=>j===i?s[i]:0),quad=(P,N)=>{tri([P[0],P[1],P[2]],[N[0],N[1],N[2]]);tri([P[0],P[2],P[3]],[N[0],N[2],N[3]])};
 for(let i=0;i<3;i++){const j=(i+1)%3,k=(i+2)%3,mk=(a,b,c)=>{const s=[0,0,0];s[i]=a;s[j]=b;s[k]=c;return s};
  for(const a of[-1,1]){const S=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([b,c])=>mk(a,b,c));quad(S.map(s=>at(s,i)),S.map(s=>ax(s,i)));
   for(const b of[-1,1]){const p=mk(a,b,-1),q=mk(a,b,1);quad([at(p,i),at(q,i),at(q,j),at(p,j)],[ax(p,i),ax(q,i),ax(q,j),ax(p,j)])}}}
 for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1]){const s=[a,b,c];tri([0,1,2].map(i=>at(s,i)),[0,1,2].map(i=>ax(s,i)))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return g};
const puff=(T,n0)=>{const g=new T.IcosahedronGeometry(.5,n0),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);n.setXYZ(i,...v.clone().normalize().toArray());const k=1+.13*Math.sin(v.x*13+v.z*5)*Math.cos(v.y*11+v.z*9);p.setXYZ(i,v.x*k,v.y*k+.5,v.z*k)}return g};
Object.assign(UNIT,{
 ball:T=>new T.SphereGeometry(.5,12,8).translate(0,.5,0),bead:T=>new T.SphereGeometry(.5,6,5).translate(0,.5,0),
 clump:T=>puff(T,2),bush:T=>puff(T,1),
 boulder:T=>{const g=new T.IcosahedronGeometry(.5,1),p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=.86+.2*Math.sin(v.x*17+v.y*29+v.z*11);p.setXYZ(i,v.x*k,v.y*k+.45,v.z*k)}g.computeVertexNormals();return g},
 leaf:T=>{ /* one bent palm leaf, from the middle out along x */
  const pos=[],W=[.03,.13,.15,.1,.0],Y=[0,.16,.17,.02,-.26];for(let i=0;i<4;i++){const a=i/4,b=(i+1)/4;for(const q of[-1,1]){const A=[a,Y[i],0],B=[b,Y[i+1],0],D=[b,Y[i+1]-.06,W[i+1]*q],E2=[a,Y[i]-.06,W[i]*q],t=q>0?[A,E2,D,A,D,B]:[A,D,E2,A,B,D];[t,[...t].reverse()].forEach(l=>l.forEach(p=>pos.push(...p)))}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g},
 boat:T=>{const pos=[],n=10,R2=i=>{const t=i/n*2-1,w=.5*Math.pow(1-t*t*.985,.6),y=1-.35*(1-t*t);return[[t/2,y,-w],[t/2,.34*t*t,-w*.35],[t/2,.34*t*t,w*.35],[t/2,y,w],[t/2,y-.02,w*.72],[t/2,.3+.3*t*t,w*.3],[t/2,.3+.3*t*t,-w*.3],[t/2,y-.02,-w*.72]]};
  for(let i=0;i<n;i++){const A=R2(i),B=R2(i+1);for(let j=0;j<8;j++){const k=(j+1)%8;pos.push(...A[j],...B[j],...B[k],...A[j],...B[k],...A[k])}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g},
 sail:T=>{const pos=[],n=6,P=(i,j)=>{const u=i/n-.5,v=j/n;return[.32*Math.cos(u*3)*Math.sin(v*Math.PI*.9+.15),v,u*(1-.12*v)]};for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1),t=[a,b,c,a,c,d];[t,[...t].reverse()].forEach(l=>l.forEach(p=>pos.push(...p)))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g}});
const lean=(p,rx,rz)=>({...p,q:[rx,rz]}),of=(p,m)=>({...p,m}),any=n=>{const v=Math.sin(n*127.1+3.7)*43758.5;return v-Math.floor(v)};
const roll=(L,x,z,a,s=1)=>L.map(p=>({...p,a:p.g==='u'?p.a:p.a.map((v,i)=>p.g==='c'&&i===3?v:v*s),s:p.s&&p.s.map(v=>v*s),x:x+(p.x*Math.cos(a)+p.z*Math.sin(a))*s,y:p.y*s,z:z+(-p.x*Math.sin(a)+p.z*Math.cos(a))*s,ry:p.ry+a}));
const DARK='#3b2716',CLOTH='#e9dcc0';
const window2=(x,y,z,ry=0)=>box(.14,.2,.05,DARK,x,y,z,ry);
/* Wooden beams that stick out of mud walls. Builders stand on them to repair the mud. */
const beams=(n,x0,x1,y,z)=>rep(n,i=>box(.05,.05,.26,C.wood,x0+(x1-x0)*(n>1?i/(n-1):.5),y,z));
const spike=(x,y,z,c=C.mud,s=1)=>cyl(.015,.1*s,.3*s,c,x,y,z,8);
const thatchCone=(r,h,x,y,z)=>[cyl(.04,r,h,C.thatch,x,y,z,20),cyl(r*.62,r*1.05,h*.36,C.thatch,x,y-.05,z,20),cyl(.05,.07,.14,C.wood,x,y+h-.04,z,6)];
const hut=(r,h,x,z,a=0)=>[cyl(r,r*1.07,h,C.mud,x,0,z,20),...thatchCone(r*1.36,h*1.05,x,h-.03,z),...roll([box(r*.52,h*.72,.08,DARK,0,0,r*1.03),box(r*.66,.05,.1,C.wood,0,h*.72,r*1.02)],x,z,a)];
const pot=(x,z,s=1)=>[uni('ball',.3*s,.28*s,.3*s,C.tile,x,0,z,0),cyl(.09*s,.07*s,.1*s,C.tile,x,.25*s,z,10)];
const basket=(x,y,z,c)=>[cyl(.12,.09,.1,C.dark,x,y,z,10),uni('bead',.2,.12,.2,c,x,y+.05,z,0)];
const palmTree=(x,z,h,k)=>[...rep(4,i=>lean(cyl(.075-.008*i,.09-.008*i,h/4+.03,C.wood,x+.035*i*i*.5,h/4*i,z,8),0,-.05*i)),...rep(9,i=>uni('leaf',.95,.8,1,C.palm,x+.17,h-.03+(i%2)*.05,z,i*.698+k)),uni('bead',.13,.12,.13,'#8a4f22',x+.24,h-.14,z+.05,0),uni('bead',.13,.12,.13,'#8a4f22',x+.1,h-.15,z-.04,0)];
const roundTree=(x,z,s,k,c=C.palm)=>[cyl(.06*s,.12*s,.62*s,C.wood,x,0,z,8),uni('clump',.9*s,.72*s,.86*s,c,x,.48*s,z,k),uni('clump',.62*s,.5*s,.6*s,c,x+.26*s,.4*s,z+.14*s,k+1),uni('clump',.58*s,.48*s,.6*s,c,x-.24*s,.8*s,z-.1*s,k+2)];
const camel2=(x,z,a,load)=>roll([uni('ball',.78,.42,.36,C.sand,0,.38,0,0),uni('clump',.32,.36,.28,C.sand,-.03,.62,0,0),...[[-.24,-.1],[-.22,.1],[.24,-.1],[.22,.1]].map(([u,v])=>cyl(.045,.035,.48,C.sand,u,0,v,6)),lean(cyl(.055,.09,.5,C.sand,.33,.5,0,8),0,-.45),uni('ball',.27,.15,.14,C.sand,.62,.88,0,0),box(.03,.07,.03,C.sand,.55,1,.04),box(.03,.07,.03,C.sand,.55,1,-.04),lean(box(.03,.26,.03,C.dark,-.39,.36,0),0,.2),...(load?[box(.36,.07,.42,load,-.03,.76,0),box(.3,.26,.13,C.wall,-.03,.46,.24),box(.3,.26,.13,C.wall,-.03,.46,-.24)]:[])],x,z,a);
const boat2=(l,sail,w=.52)=>[uni('boat',l*1.12,.46,w,C.wood,0,-.04,0,0),box(.07,.04,w*.7,C.dark,l*.22,.25),box(.07,.04,w*.7,C.dark,-l*.22,.25),...(sail?[cyl(.035,.05,1.75,C.wood,0,.05,0,8),of(uni('sail',.6,1.05,1.05,C.wall,.03,.5,0,0),0),box(.05,.05,1.12,C.wood,.08,.5),box(.05,.05,1,C.wood,.08,1.53),...rep(3,i=>[-1,1].map(q=>lean(box(.035,.62,.035,C.dark,-.45+i*.4,-.15,q*.5),q*-1.05,0)))]:[lean(box(.03,.95,.04,C.dark,.15,.02,.2),.55,.2)])];
const tufts=(x0,x1,z0,z1,nx,nz,c,h,m=6)=>rep(nx,i=>rep(nz,j=>{const s=.8+.4*any(i*7+j*3);return[of(lean(cyl(.01,.085,h*s,c,x0+(x1-x0)*(nx>1?i/(nx-1):.5),.1,z0+(z1-z0)*j/(nz-1),5),(any(i+j*5)-.5)*.3,(any(i*3+j)-.5)*.3),m)]}));
const door=(x,z,w=.32,h=.5,ry=0,y=0)=>[box(w,h,.08,DARK,x,y,z,ry),box(w+.12,.07,.12,C.wood,x,y+h,z,ry)];
const steps=(n,w,h,d,c,z0,dz,x=0)=>rep(n,i=>box(w,(i+1)*h,d,c,x,0,z0+i*dz));
/* Each entry gets the plain parts and gives back the parts to draw */
const FINE={
wall:L=>[...L,...beams(4,-.95,.95,.85,.32),...beams(4,-.95,.95,.85,-.32)],
gate:L=>[...L,...[-.95,.95].flatMap(x=>[...beams(2,x-.2,x+.2,1.5,.48),spike(x-.25,2,-.25,C.dark,1.2),spike(x+.25,2,.25,C.dark,1.2),spike(x-.25,2,.25,C.dark,1.2),spike(x+.25,2,-.25,C.dark,1.2)]),lean(box(.5,1.15,.07,C.wood,-.42,0,.3,.7),0,0),box(.5,1.15,.07,C.wood,.42,0,.3,-.7),...beams(3,-.4,.4,1.55,.32)],
caravan:L=>[...L.filter(p=>p.c!==C.sand),...camel2(-.75,.35,.5,C.tile),...camel2(-.35,1.15,-.25),cyl(.24,.24,.32,C.water,.9,0,.7,12),...rep(3,i=>window2(-1+i,.68,-.66)),...basket(1.3,0,1.2,C.gold),...basket(1.05,0,1.3,C.wall)],
market:()=>[box(2.4,.1,2,C.roof),...[[-.7,-.5,C.lapis,C.gold],[.7,-.4,C.tile,C.wall],[0,.55,C.gold,C.tile]].flatMap(([x,z,c,q])=>[box(.72,.34,.42,C.wood,x,.1,z+.02),of(lean(box(.98,.05,.86,c,x,.96,z),.22,0),0),of(lean(box(.12,.055,.87,CLOTH,x-.2,.962,z),.22,0),0),of(lean(box(.12,.055,.87,CLOTH,x+.2,.962,z),.22,0),0),...[-.4,.4].flatMap(u=>[cyl(.03,.035,.98,C.wood,x+u,.08,z-.34,6),cyl(.03,.035,.8,C.wood,x+u,.08,z+.34,6)]),...basket(x-.2,.44,z,q),...basket(x+.08,.44,z+.04,C.green),...basket(x+.28,.44,z-.04,C.brick)]),...pot(-.95,.55,.8),...pot(-.7,.8,.7),...basket(.9,.1,.7,C.gold)],
mosque:L=>[...L,...beams(6,-1.3,1.3,.72,-.2),...rep(3,j=>beams(3,-.26,.26,.75+j*.55,.26)),...rep(3,j=>rep(2,i=>box(.26,.05,.05,C.wood,.47*(i?1:-1),.75+j*.55,-.2))),...rep(7,i=>spike(-1.35+i*.45,1.02,-1.42)),...rep(3,i=>spike(-1.38,.53,0+i*.6)),...rep(3,i=>spike(1.38,.53,0+i*.6)),...[[-.22,-.42],[.22,-.42],[-.22,.02],[.22,.02]].map(([x,z])=>spike(x,2.73,z,C.mud,1.1)),cyl(.03,.24,.55,C.mud,0,2.72,-.2,12),uni('ball',.12,.14,.12,C.wall,0,3.24,-.2,0),...door(0,.24,.3,.5),...rep(3,i=>[box(.12,.55,.1,C.brick,-1.2+i*.32,0,-.16),box(.12,.55,.1,C.brick,1.2-i*.32,0,-.16)])],
court:L=>[...L.slice(0,-1),...door(0,1.11,.35,.52),...beams(5,-.9,.9,.62,1.1),window2(-.7,.35,1.11),window2(.7,.35,1.11),window2(0,.4,-.39),...pot(0,.2,.7),spike(-1,.8,1),spike(1,.8,1),spike(-1,.8,-1),spike(1,.8,-1)],
round:()=>[...hut(.6,.68,0,0),...pot(.72,.42,.7)],
workshop:L=>[...L.slice(0,3),...door(-.45,-.04,.3,.5),window2(.15,.42,-.04),...beams(4,-.75,.35,.68,-.03),box(.3,.26,.12,'#e8782a',.75,0,.9),cyl(.16,.2,.08,DARK,.75,.97,.5,12),...rep(3,i=>pot(-.75+i*.38,.5+(i%2)*.15,.95)),...pot(-.5,.85,.8)],
compound:L=>[...L.slice(0,7),...door(.2,-.24,.32,.6),window2(-.4,.6,-.24),...beams(5,-.7,.7,1.08,-.22),...hut(.42,.6,-.9,.5,.6),...hut(.42,.6,.9,.5,-.6),...pot(0,.6,.7),...roundTree(.1,1.0,.55,1)],
landing:L=>[...L.filter(p=>p.g!=='c'),...rep(8,i=>box(.27,.05,.7,i%2?C.wood:C.dark,-1.05+i*.3,.35)),...hut(.42,.62,-.6,-1.05,0),...hut(.42,.62,.5,-1.05,0),...basket(-.6,.4,.05,C.gold),...basket(-.35,.4,-.1,C.wall)],
canoe:()=>boat2(1.7,false,.4),
camels:()=>[...camel2(-.45,-.4,.3,C.lapis),...camel2(.3,.5,-.2,C.tile)],
well:()=>[...rep(12,i=>{const a=i/12*Math.PI*2;return box(.27,.36,.2,C.stone,Math.cos(a)*.5,0,Math.sin(a)*.5,-a-Math.PI/2)}),cyl(.42,.42,.24,C.water,0,0,0,18),...[-.58,.58].map(x=>cyl(.045,.06,1.1,C.wood,x,0,0,8)),lean(cyl(.04,.04,1.3,C.wood,0,.4,0,8),0,-Math.PI/2),cyl(.012,.012,.55,CLOTH,0,.52,0,5),cyl(.1,.08,.15,C.dark,0,.4,0,10)],
field:L=>[...L.map(p=>({...p,c:C.dark,m:8,a:[p.a[0],.12,p.a[2]],y:.06})),...rep(4,i=>tufts(-1.06+i*.62,-.8+i*.62,-1.05,1.05,2,11,i%2?C.green:C.gold,i%2?.3:.38))],
farm:L=>[...L.map(p=>({...p,c:C.dark,m:8,a:[p.a[0],.12,p.a[2]],y:.06})),...rep(3,i=>tufts(-1.06+i*.82,-.58+i*.82,-1.05,1.05,3,11,i%2?C.green:C.gold,i%2?.26:.36))],
palms:()=>[...palmTree(-.55,-.4,1.65,0),...palmTree(.45,-.25,1.35,.4),...palmTree(-.05,.6,1.5,.9),uni('clump',.4,.26,.36,C.green,.5,0,.5,0)],
crops:()=>[of(box(2.4,.12,2.3,C.dark),8),...rep(5,i=>rep(5,k=>{const x=-.95+i*.47,z=-.9+k*.45,h=.55+.2*any(i*5+k);return[cyl(.018,.03,h,C.green,x,.1,z,5),uni('leaf',.26,.3,.5,C.green,x,.1+h*.45,z,any(i+k*7)*6),uni('leaf',.26,.3,.5,C.green,x,.1+h*.6,z,any(i+k*7)*6+2.4),uni('leaf',.22,.3,.5,C.green,x,.1+h*.8,z,any(i+k*7)*6+4.4),cyl(.012,.035,.15,C.gold,x+.04,.1+h*.55,z,4)]}))],
trees:()=>[[-.6,-.4,1.35],[.55,-.5,1.1],[-.1,.5,1.5],[.75,.55,1.15]].flatMap(([x,z,s],i)=>roundTree(x,z,s,i*1.3,i%2?'#43703a':C.palm)),
olives:()=>[[-.6,-.4],[.55,-.5],[-.1,.5],[.75,.55]].flatMap(([x,z],i)=>[lean(cyl(.05,.1,.46,C.wood,x,0,z,7),0,.12),uni('clump',.66,.5,.62,'#7d9463',x-.04,.34,z,i),uni('clump',.4,.36,.42,'#8da273',x+.2,.42,z+.1,i+2)]),
pyramid:L=>[...rep(5,i=>[box(4-i*.7,.5,3.8-i*.7,C.lime,0,i*.6),box(4.08-i*.7,.12,3.88-i*.7,C.stone,0,i*.6+.49)]),box(.9,.6,.8,C.tile,0,3.1),box(1.1,.14,1,C.stone,0,3.68),box(.86,.42,.2,C.lime,0,3.8,-.1),...rep(4,i=>window2(-.3+i*.2,3.88,.01)),box(.26,.42,.06,DARK,0,3.1,.4),...rep(20,i=>box(.8,(i+1)*.15,.13,C.stone,0,0,2.34-i*.083)),...[-1,1].flatMap(q=>rep(10,i=>box(.14,(i+1)*.3+.08,.22,C.lime,q*.48,0,2.3-i*.166)))],
mound:L=>[...L.slice(0,3),box(3.9,.1,3,C.roof,0,.55),box(3.2,.1,2.3,C.adobe,0,1.1),...rep(9,i=>of(box(.2,.2,.06,i%2?C.tile:C.gold,-1.6+i*.4,.2,1.46),1)),...door(-.7,.02,.28,.4,0,1.15),...steps(10,.7,.11,.13,C.dark,1.95,-.1,.6)],
plaza:L=>[...L.map(p=>p.c===C.lime?of(p,2):p),box(.4,.35,.4,C.lime,0,.45),...[-1.2,1.2].map(x=>cyl(.1,.13,.5,C.stone,x,.12,0,10))],
apartment:L=>[...L,...[[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]].flatMap(([x,z])=>[box(.98,.08,.98,C.stone,x,.68,z),box(.24,.42,.05,DARK,x,0,z-Math.sign(z)*.46)])],
thatch:L=>[...L.slice(0,1),gable(1.62,.72,1.3,C.thatch,0,.68),gable(1.7,.34,.62,C.thatch,0,1.1),lean(cyl(.035,.035,1.76,C.wood,0,.55,0,7),0,-Math.PI/2),...door(.2,.51,.3,.46),window2(-.35,.3,.51)],
adobe:L=>[...L.slice(0,3),...door(.1,.81,.26,.4),window2(-.6,.4,.16),window2(.62,.6,.16),box(1.04,.07,.94,C.roof,-.45,.72,-.3),box(.94,.07,.94,C.roof,.45,.92,-.3),...beams(3,.2,.7,.75,.17),...pot(.72,.62,.6)],
reservoir:L=>[...L,...rep(7,i=>uni('clump',.3,.2,.3,C.palm,Math.cos(i*.9+.2)*1.62,0,Math.sin(i*.9+.2)*1.62,i))],
terrace:L=>[...L.filter(p=>p.c!==C.green),...rep(4,i=>[of(box(3,.08,.42,C.dark,0,(i+1)*.4,1.02-i*.65),8),...rep(12,k=>of(cyl(.02,.1,.2+.08*any(i*9+k),C.green,-1.4+k*.255,(i+1)*.4+.06,1.02-i*.65,6),6))])],
stela:L=>[...L,...rep(5,i=>box(.5,.03,.05,C.lime,0,.4+i*.28,.19)),cyl(.24,.28,.08,C.lime,0,.33,.75,14)],
temple:L=>[box(3.7,.16,2.5,C.stone),box(3.5,.18,2.3,C.stone,0,.15),box(3.3,.2,2.1,C.stone,0,.32),box(2.1,1.35,1.05,C.wall,0,.5),box(.42,.95,.08,DARK,0,.5,.53),...[...rep(6,i=>[-1,1].map(q=>[-1.45+i*.58,q*.88])),...rep(2,i=>[-1,1].map(q=>[q*1.45,-.3+i*.6]))].flatMap(([x,z])=>[cyl(.17,.17,.06,C.wall,x,.5,z,14),cyl(.105,.14,1.22,C.wall,x,.55,z,14),cyl(.17,.11,.08,C.wall,x,1.75,z,14),box(.34,.06,.34,C.wall,x,1.82,z)]),box(3.3,.14,2.1,C.wall,0,1.88),...rep(14,i=>[-1,1].map(q=>box(.09,.1,.05,C.lapis,-1.5+i*.23,1.9,q*1.05))),box(3.44,.07,2.24,C.stone,0,2.02),gable(3.3,.7,2.1,C.wall,0,2.09),gable(3.12,.76,2.3,C.tile,0,2.1),cyl(.03,.1,.2,C.gold,1.62,2.75,0,8),cyl(.03,.1,.2,C.gold,-1.62,2.75,0,8)],
council:L=>[box(3,.12,2.4,C.stone),box(2.8,.12,2.2,C.stone,0,.11),...L.slice(1,2),...rep(4,i=>[cyl(.1,.13,1.1,C.wall,-1+i*.67,.24,.9,14),box(.3,.08,.3,C.wall,-1+i*.67,1.33,.9)]),box(2.74,.1,2.1,C.stone,0,1.4),gable(2.62,.6,2,C.wall,0,1.49),gable(2.46,.66,2.2,C.tile,0,1.5),...door(0,.7,.4,.8,0,.22)],
house:L=>[L[0],gable(1.4,.46,1.12,C.wall,0,.85),gable(1.52,.5,1.36,C.tile,0,.86),...door(.25,.56,.28,.5),window2(-.3,.42,.56),window2(-.3,.42,-.56),window2(.25,.42,-.56),box(.42,.07,.22,C.stone,.25,0,.64),...pot(-.52,.7,.55)],
agora:L=>[...L.slice(0,2),...rep(8,i=>[cyl(.075,.1,.88,C.wall,-1.33+i*.38,.1,-.4,12),box(.22,.06,.22,C.wall,-1.33+i*.38,.98,-.4)]),box(3.1,.09,1.08,C.stone,0,1.04,-.75),gable(3.16,.32,1.2,C.tile,0,1.12,-.75),...[[-.7,.5,C.tile],[.5,.7,C.lapis]].flatMap(([x,z,c])=>[box(.6,.32,.36,C.wood,x,.1,z),of(lean(box(.8,.05,.7,c,x,.86,z),.2,0),0),...[-.33,.33].map(u=>cyl(.025,.03,.8,C.wood,x+u,.08,z-.28,6)),...[-.33,.33].map(u=>cyl(.025,.03,.66,C.wood,x+u,.08,z+.28,6)),...basket(x-.15,.42,z,C.gold),...basket(x+.15,.42,z,C.olive)]),...pot(1.1,.2,.8),...pot(1.25,.5,.7)],
hill:L=>[of(cyl(2.05,2.5,.8,C.rock,0,0,0,26),1),of(cyl(1.8,2.1,.8,C.stone,0,.8,0,26),1),...rep(16,i=>{const a=i*.3927+any(i)*.3,q=2.35-.12*any(i+4),s=.45+.5*any(i*3);return of(uni('boulder',s*1.2,s,s,i%2?C.rock:C.stone,Math.cos(a)*q,0,Math.sin(a)*q,a),1)}),...rep(13,i=>{const a=i*.483+.2,s=.4+.35*any(i*5);return of(uni('boulder',s*1.2,s*1.1,s,C.stone,Math.cos(a)*1.93,.55,Math.sin(a)*1.93,a),1)}),of(cyl(1.74,1.8,.03,'#c3bd86',0,1.59,0,26),8),...rep(6,i=>uni('clump',.36,.26,.34,C.olive,Math.cos(i*1.05+.4)*2.3,.42,Math.sin(i*1.05+.4)*2.3,i))],
harbor:L=>[...L.slice(0,4),gable(.82,.22,.6,C.tile,-.4,1,-.9),...door(-.4,-.67,.2,.4,0,.3),...boat2(1.2,1,.42).map(p=>({...p,z:p.z+.25})),...pot(.5,-.9,.6).map(p=>({...p,y:p.y+.3})),box(.24,.2,.22,C.wood,.85,.3,-.9),...rep(2,i=>[-1.15,1.15].map(x=>cyl(.05,.06,.22,C.wood,x,.3,.1+i*.8,8)))],
ship:()=>boat2(1.8,1,.56),
theater:L=>[...L,cyl(.16,.18,.22,C.stone,0,.14,.5,14),...rep(5,i=>[cyl(.06,.08,.8,C.stone,-.9+i*.45,.0,1.3,12)]),box(2.1,.1,.32,C.stone,0,.8,1.33),...door(0,1.36,.24,.5)],
altar:L=>[...L,cyl(.24,.17,.12,C.dark,0,1,0,12),cyl(.02,.13,.3,'#ee8a2c',0,1.08,0,8),cyl(.01,.07,.2,'#ffd25a',.02,1.1,.03,8)],
gym:L=>[...L,...rep(5,i=>box(.2,.5,.05,DARK,-1.1+i*.55,.14,-.83))],
stadium:L=>[...L,...[-1.8,1.8].map(x=>cyl(.06,.08,.6,C.wall,x,.1,0,10)),...[-1,1].map(q=>box(3.6,.02,.03,C.wall,0,.12,q*.35))]
};
/* Parts as drawn on screen. A student's own design stays exactly as they made it. */
const drawParts=(p,unit,site,d)=>{const L=pieceParts(p,unit,site,d);
 if(p.t==='ring')return L.flatMap((q,i)=>q.a[1]===1.8?[q,...rep(4,j=>({...spike(0,1.8,0,q.c,1),x:q.x+(j%2?.28:-.28),z:q.z+(j>1?.28:-.28)}))]:[q]);
 return FINE[p.t]?FINE[p.t](L):L};
const fineMesh=o=>({...newMesh(),fx:[],lp:[],ln:[],fine:true,...o});

/* The ground as drawn: a smooth river or road and a sandy shore. The print keeps the simple version. */
const strip=(out,P,prof,color,kind)=>{ /* sweeps a cross-section [[side,height]...] along a path */
 const c=new THREE.Color(color).convertSRGBToLinear(),N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});
 const at=(i,j)=>[P[i][0]+N[i][0]*prof[j][0],prof[j][1],P[i][1]+N[i][1]*prof[j][0]];
 for(let i=1;i<P.length;i++)for(let j=1;j<prof.length;j++){const dy=prof[j][1]-prof[j-1][1],dx=prof[j][0]-prof[j-1][0],l=Math.hypot(dx,dy),n=k=>[-dy/l*N[k][0],dx/l,-dy/l*N[k][1]];
  [[i-1,j-1],[i-1,j],[i,j],[i-1,j-1],[i,j],[i,j-1]].forEach(([k,q])=>{const v=at(k,q),m=n(k);out.pos.push(...v);out.nor.push(...m);out.col.push(c.r,c.g,c.b);out.fx.push(kind,0);out.lp.push(...v);out.ln.push(...m)})}};
const drawGround=(out,unit,site,d)=>{const T=THREE,s=siteOf(unit,site),P=waterPath(unit,site,d),I=new T.Matrix4(),n=160;
 bakeParts(out,[s.sea?of(cyl(R,R,.9,C.water,0,-1.3,0,96),7):cyl(R,R,.9,C.plate,0,-1.3,0,96)]);
 const land=(edge,depth,top,color,kind)=>{const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.cos(a)*(R-.12),w=.35*Math.sin(x*1.1);let z=Math.sin(a)*(R-.12);(s.sea||[]).forEach(q=>{z=q==='s'?Math.min(z,SEA+edge+w):Math.max(z,-SEA-edge+w)});pts.push(new T.Vector2(x,-z))}
  const g=new T.ExtrudeGeometry(new T.Shape(pts),{depth,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,top-depth,0);bakeGeo(out,g.index?g.toNonIndexed():g,I,color,{kind})};
 if(s.sea){land(.75,.2,-.36,'#8fc9c4',8);land(.32,.3,-.2,'#ecd9a6',8);land(.05,.3,-.07,'#d9c78e',8)}
 land(0,.42,0,s.ground||'#b9bd80',8);
 if(P){const Q=[];for(let i=1;i<P.length;i++)for(let k=0;k<3;k++)Q.push([0,1].map(j=>P[i-1][j]+(P[i][j]-P[i-1][j])*k/3));Q.push(P[P.length-1]);const W=Q.filter(q=>Math.hypot(...q)<9.93);
  if(s.way==='road'){strip(out,W,[[-1,.005],[-.8,.045],[.8,.045],[1,.005]],C.sand,8);strip(out,W,[[-.4,.055],[-.24,.055]],'#b8975c',8);strip(out,W,[[.24,.055],[.4,.055]],'#b8975c',8)}
  else{strip(out,W,[[-1.25,.0],[-.98,.13],[-.86,.13],[-.6,.03]],'#c2a468',8);strip(out,W,[[.6,.03],[.86,.13],[.98,.13],[1.25,.0]],'#c2a468',8);strip(out,W,[[-.72,.07],[.72,.07]],C.water,7)}}
 return out};
/* The whole city in one piece, for the class map. Seen from far away, so edges are left plain. */
const drawCity=(unit,site,d)=>{const out=drawGround(fineMesh({fine:false}),unit,site,d),L=pieceList(d);L.forEach(p=>bakeParts(out,drawParts(p,unit,site,d),pieceMatrix(p,groundY(unit,site,L,p))));return out};

/* Grass and pebbles on the tile. They move out of the way of pieces, rivers and the sea. */
const makeLitter=sc=>{const T=THREE,N=230,mat=lookMat(),g1=fineMesh(),g2=fineMesh();
 bakeParts(g1,rep(6,i=>of(lean(cyl(.004,.035,.3+.1*any(i),'#ffffff',Math.cos(i*1.05)*.07,0,Math.sin(i*1.05)*.07,4),Math.sin(i*1.05)*.4,-Math.cos(i*1.05)*.4),6)));bakeParts(g2,[of(uni('boulder',.3,.2,.26,'#ffffff',0,-.03,0,0),1)]);
 const A=new T.InstancedMesh(toGeometry(g1),mat,N),B=new T.InstancedMesh(toGeometry(g2),mat,60);[A,B].forEach(m=>{m.receiveShadow=true;m.frustumCulled=false;sc.add(m)});B.castShadow=true;
 const S=rep(N+60,i=>{const a=i*2.39996,q=Math.sqrt((i+.5)/(N+60))*9.6;return[[Math.cos(a)*q+any(i)*.5-.25,Math.sin(a)*q+any(i+50)*.5-.25]]});
 const m=new T.Matrix4(),Q=new T.Quaternion(),up=new T.Vector3(0,1,0),col=new T.Color();let sig='';
 return(unit,site,d,L)=>{const now=[unit,site,...L.map(p=>[p.t,p.x,p.z,p.size]),d['canal.0'],d['canal.1'],d['canal.2']].join();if(now===sig)return;sig=now;const s=siteOf(unit,site),P=waterPath(unit,site,d),c=new T.Color(s.ground||'#b9bd80').convertSRGBToLinear(),lush=c.g>c.r?1:.55;
  S.forEach(([x,z],i)=>{const grass=i%5!==4,k=grass?Math.floor(i/5)*4+i%5:Math.floor(i/5),M=grass?A:B;if(k>=(grass?N:60))return;
   const ok=Math.hypot(x,z)<9.6&&!(s.sea||[]).some(q=>(q==='s'?z:-z)>SEA-.5)&&!(P&&nearPath(P,x,z)<1.35)&&!L.some(p=>p.t==='ring'?Math.abs(Math.hypot(x-p.x,z-p.z)-[6.4,7.7,9][p.size])<.7:Math.hypot(x-p.x,z-p.z)<(p.t==='hill'?2.7*SIZES[p.size]:PIECES[p.t].r*SIZES[p.size]*1.2+.1)),q=ok&&(!grass||any(i+9)<lush)?.75+.8*any(i+20):0;
   m.compose(new T.Vector3(x,0,z),Q.setFromAxisAngle(up,i*1.7),new T.Vector3(q,q,q));M.setMatrixAt(k,m);col.copy(c);if(grass)col.multiply(new T.Color(.72+.3*any(i),.9+.2*any(i),.55));else col.set(0xb8ab92).convertSRGBToLinear();M.setColorAt(k,col)});
  [A,B].forEach(M=>{M.instanceMatrix.needsUpdate=true;if(M.instanceColor)M.instanceColor.needsUpdate=true})}};
/* Soft dark spots under pieces */
const makeSpots=(sc,n=81)=>{const T=THREE,M=new T.InstancedMesh(flatPlane(),softMat(.5),n),m=new T.Matrix4(),Q=new T.Quaternion();M.frustumCulled=false;M.renderOrder=1;sc.add(M);
 return list=>{for(let i=0;i<n;i++){const s=list[i];m.compose(new T.Vector3(...(s?s.slice(0,3):[0,-50,0])),Q,new T.Vector3(...(s?[s[3],1,s[3]]:[0,0,0])));M.setMatrixAt(i,m)}M.instanceMatrix.needsUpdate=true}};
