/* Two 3D views that draw only when something changes, so they stay light on Chromebooks. */
const can3D=()=>{if(!window.THREE)return false;try{const c=document.createElement('canvas');return !!(c.getContext('webgl')||c.getContext('experimental-webgl'))}catch(e){return false}};
/* Shared camera: turn, tilt, zoom, and a picture sized to its host */
const makeView=(o)=>{
 const T=THREE,el=document.createElement('div');el.className='view';
 const r=new T.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(1.5,devicePixelRatio||1));r.outputEncoding=T.sRGBEncoding;r.shadowMap.enabled=true;el.append(r.domElement);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,300);
 sc.add(new T.HemisphereLight(0xffffff,0x9a8a6a,.68));const sun=new T.DirectionalLight(0xfff1d8,.78);sun.position.set(-13,16,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,far:60});sun.shadow.bias=-.002;sc.add(sun);
 const V={el,sc,cam,r,cv:r.domElement,th:o.th||0,ph:o.ph,ds:1,w:0,h:0,at:new T.Vector3(),after(){},mat:new T.MeshLambertMaterial({vertexColors:true})};
 let due=0;
 V.now=()=>{due=0;if(!V.w||!el.isConnected)return;const a=V.w/V.h,d=Math.max(o.dist,o.dist*o.wide/a)*V.ds;cam.aspect=a;cam.position.set(V.at.x+Math.sin(V.th)*Math.cos(V.ph)*d,V.at.y+Math.sin(V.ph)*d,V.at.z+Math.cos(V.th)*Math.cos(V.ph)*d);cam.lookAt(V.at);cam.updateProjectionMatrix();cam.updateMatrixWorld();r.render(sc,cam);V.after()};
 V.paint=()=>{if(!due)due=requestAnimationFrame(V.now)};
 V.turn=(a,b)=>{V.th+=a;V.ph=Math.min(1.55,Math.max(.25,V.ph+b));V.paint()};
 V.zoom=f=>{V.ds=Math.min(1.4,Math.max(o.near,V.ds*f));V.paint()};
 const size=new ResizeObserver(()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;V.w=w;V.h=h;r.setSize(w,h);V.now()});size.observe(el);
 V.ray=(e,objs)=>{const b=V.cv.getBoundingClientRect(),q=new T.Raycaster();q.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam);return objs?q.intersectObjects(objs,false)[0]:q.ray};
 V.cv.addEventListener('wheel',e=>{e.preventDefault();V.zoom(e.deltaY>0?1.08:.93)},{passive:false});
 const bar=document.createElement('div');bar.className='cam';
 [['Turn left','↺',()=>V.turn(-.35,0)],['Turn right','↻',()=>V.turn(.35,0)],['Zoom in','+',()=>V.zoom(.8)],['Zoom out','−',()=>V.zoom(1.25)],['Look from above','⊙',()=>{V.ph=V.ph>1.4?o.ph:1.55;V.paint()}]].forEach(([l,t,f])=>{const b=document.createElement('button');b.type='button';b.title=l;b.setAttribute('aria-label',l);b.textContent=t;b.onclick=f;bar.append(b)});
 if(!o.plain)el.append(bar);
 return V};

/* The group's own tile, with pieces you can pick up. on: {place,move,pick,canal} */
const makeTile=(on,plain)=>{
 const T=THREE,V=makeView({ph:.72,th:-.35,dist:33,wide:1.12,near:.35,plain});V.at.set(0,-.2,0);
 let unit,site,data={},L=[],ground,groundSig,meshes={},tool=null,sel=null,drag=null;
 const ring=new T.Mesh(new T.RingGeometry(.9,1,40),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,depthTest:false,transparent:true}));ring.rotation.x=-Math.PI/2;ring.renderOrder=5;V.sc.add(ring);
 const knobs=[0,1,2].map(i=>{const m=new T.Mesh(new T.SphereGeometry(.5,20,14),new T.MeshLambertMaterial({color:0xffffff}));m.userData.canal=i;m.castShadow=true;V.sc.add(m);return m});
 V.set=(u,s,d,o={})=>{unit=u;site=s;data=d;tool=o.tool||null;sel=o.sel||null;L=pieceList(d);
  const gs=[u,s,d['canal.0'],d['canal.1'],d['canal.2']].join();
  if(gs!==groundSig){groundSig=gs;if(ground){V.sc.remove(ground);ground.geometry.dispose()}ground=new T.Mesh(toGeometry(bakeGround(newMesh(),u,s,d)),V.mat);ground.receiveShadow=ground.castShadow=true;V.sc.add(ground)}
  const keep={};L.forEach(p=>{const y=groundY(u,s,L,p),sig=[p.t,p.size,p.rot,p.t==='ring'?gs+p.x+','+p.z:OWN[p.t]?JSON.stringify(shapeList(d,OWN[p.t])):''].join();let m=meshes[p.k];
   if(!m||m.userData.sig!==sig){if(m){V.sc.remove(m);m.geometry.dispose()}const q=p.t==='ring'?p:{...p,x:0,z:0};m=new T.Mesh(toGeometry(bakeParts(newMesh(),pieceParts(p,u,s,d),pieceMatrix({...q,x:0,z:0},0))),V.mat);m.castShadow=m.receiveShadow=true;m.userData={sig,k:p.k};V.sc.add(m)}
   m.position.set(p.x,y,p.z);keep[p.k]=m});
  Object.keys(meshes).forEach(k=>{if(!keep[k]){V.sc.remove(meshes[k]);meshes[k].geometry.dispose()}});meshes=keep;
  const c=L.find(p=>p.k===sel);ring.visible=!!c&&c.t!=='ring';if(ring.visible){const q=PIECES[c.t].r*SIZES[c.size]*1.15+.15;ring.scale.set(q,q,1);ring.position.set(c.x,groundY(u,s,L,c)+.08,c.z)}
  const W=!plain&&UNITS[u].canal;knobs.forEach((k,i)=>{k.visible=W;k.position.set(-5+i*5,.55,d['canal.'+i]||0)});
  V.cv.style.cursor=tool?'copy':'grab';V.paint()};
 const spot=e=>{const q=V.ray(e),y=-.1,t=(y-q.origin.y)/q.direction.y;return[q.origin.x+q.direction.x*t,q.origin.z+q.direction.z*t]};
 const snap=v=>Math.round(v*4)/4,fit=(x,z)=>{const q=Math.hypot(x,z),m=9;return q>m?[snap(x/q*m),snap(z/q*m)]:[snap(x),snap(z)]};
 V.fit=fit;
 V.free=t=>{const r=PIECES[t].r;for(let i=0;i<260;i++){const a=i*2.4,q=Math.sqrt(i)*.55;const[x,z]=fit(Math.cos(a)*q,Math.sin(a)*q);if(q<8.4&&!L.some(p=>p.t!=='ring'&&Math.hypot(p.x-x,p.z-z)<PIECES[p.t].r+r)&&inSea(unit,site,x,z)===(!!PIECES[t].wet&&!!siteOf(unit,site).sea)&&!(UNITS[unit].canal&&!PIECES[t].wet&&blocks({t,x,z,size:1},data)))return[x,z]}return[0,0]};
 if(!plain){
 V.cv.onpointerdown=e=>{V.cv.setPointerCapture(e.pointerId);const k=V.ray(e,knobs.filter(q=>q.visible)),m=V.ray(e,Object.values(meshes)),b=[e.clientX,e.clientY];
  if(k&&!tool)drag={m:'canal',i:k.object.userData.canal,b};
  else if(m&&!(tool&&(m.object.userData.sig.startsWith('ring')||m.object.userData.sig.startsWith('hill')))){const key=m.object.userData.k,p=L.find(q=>q.k===key),[x,z]=spot(e);on.pick(key);drag={m:'piece',k:key,dx:p.x-x,dz:p.z-z,b,fixed:p.t==='ring'}}
  else drag={m:'turn',b,go:!!tool};drag.far=0};
 V.cv.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.b[0],dy=e.clientY-drag.b[1];drag.far+=Math.abs(dx)+Math.abs(dy);drag.b=[e.clientX,e.clientY];if(drag.far<5)return;
  if(drag.m==='turn')V.turn(-dx*.007,dy*.006);
  else{const[x,z]=spot(e);if(drag.m==='canal')on.canal(drag.i,Math.max(-6,Math.min(6,snap(z))));else if(!drag.fixed)on.move(drag.k,...fit(x+drag.dx,z+drag.dz))}};
 V.cv.onpointerup=e=>{const g=drag;drag=null;if(!g)return;on.done();if(g.far<5&&g.m==='turn'){const[x,z]=spot(e);if(g.go&&Math.hypot(x,z)<10)on.place(...fit(x,z));else on.pick(null)}};
 V.cv.onpointercancel=()=>{drag=null;on.done()}}
 V.busy=()=>!!drag;
 return V};

/* The design table: a 60 mm print plate. Five mm is one unit on screen. */
const makeShop=on=>{
 const T=THREE,V=makeView({ph:.5,th:-.5,dist:30,wide:1.05,near:.3});V.at.set(0,2.6,0);const K=.2;
 let L=[],meshes={},tool=null,drag=null;
 const plate=new T.Mesh(new T.BoxGeometry(12.6,.3,12.6),new T.MeshLambertMaterial({color:0x8d8577}));plate.position.y=-.16;plate.receiveShadow=true;V.sc.add(plate);
 const grid=new T.GridHelper(12,12,0xffffff,0xb9b2a4);grid.position.y=.005;V.sc.add(grid);
 const edge=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffffff,depthTest:false,transparent:true}));edge.renderOrder=5;V.sc.add(edge);
 V.set=(list,o)=>{L=list;tool=o.tool;const keep={};L.forEach(q=>{const sig=[q.t,q.w,q.d,q.h,q.rot,q.col].join();let m=meshes[q.k];if(!m||m.userData.sig!==sig){if(m){V.sc.remove(m);m.geometry.dispose()}m=new T.Mesh(toGeometry(bakeParts(newMesh(),[shapePart({...q,x:0,y:0,z:0},K)])),V.mat);m.castShadow=m.receiveShadow=true;m.userData={sig,k:q.k};V.sc.add(m)}m.position.set(q.x*K,q.y*K,q.z*K);keep[q.k]=m});
  Object.keys(meshes).forEach(k=>{if(!keep[k]){V.sc.remove(meshes[k]);meshes[k].geometry.dispose()}});meshes=keep;
  const m=meshes[o.sel];edge.visible=!!m;if(m){edge.geometry.dispose();edge.geometry=new T.EdgesGeometry(m.geometry,25);edge.position.copy(m.position)}V.cv.style.cursor=tool?'copy':'grab';V.paint()};
 const flat=(e,y)=>{const q=V.ray(e),t=(y*K-q.origin.y)/q.direction.y;return[(q.origin.x+q.direction.x*t)/K,(q.origin.z+q.direction.z*t)/K]},lim=v=>Math.round(Math.max(-30,Math.min(30,v)));
 V.busy=()=>!!drag;
 V.cv.onpointerdown=e=>{V.cv.setPointerCapture(e.pointerId);const m=V.ray(e,Object.values(meshes)),b=[e.clientX,e.clientY];
  if(m&&!tool){const q=L.find(p=>p.k===m.object.userData.k),[x,z]=flat(e,q.y);on.pick(q.k);drag={m:'shape',k:q.k,dx:q.x-x,dz:q.z-z,y:q.y,b}}else drag={m:'turn',b,hit:m};drag.far=0};
 V.cv.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.b[0],dy=e.clientY-drag.b[1];drag.far+=Math.abs(dx)+Math.abs(dy);drag.b=[e.clientX,e.clientY];if(drag.far<5)return;
  if(drag.m==='turn')V.turn(-dx*.007,dy*.006);else{const[x,z]=flat(e,drag.y);on.move(drag.k,lim(x+drag.dx),lim(z+drag.dz))}};
 /* Click the plate or the top of another shape to put a new one there */
 V.cv.onpointerup=e=>{const g=drag;drag=null;if(!g)return;on.done();if(g.far>=5||g.m!=='turn')return;if(!tool){on.pick(null);return}
  if(g.hit){const p=g.hit.point;on.place(lim(p.x/K),lim(p.z/K),L.find(q=>q.k===g.hit.object.userData.k))}else{const[x,z]=flat(e,0);if(Math.abs(x)<=32&&Math.abs(z)<=32)on.place(lim(x),lim(z),null)}};
 V.cv.onpointercancel=()=>{drag=null;on.done()};
 return V};

/* The class map: real terrain with every group's tile on it. A unit can have one or two boards.
   Rivers and roads are simplified. Points are longitude, latitude. */
const MAPS={
greece:{dist:27.5,rise:1.25,sea:1,boards:[{w:20,x:0,z:0}],names:[['Aegean Sea',25.3,38.6],['Mediterranean Sea',23.2,35.6],['Asia Minor',28.1,38.6]],
 paint:(h)=>blend([[0,220,217,171],[.35,201,173,124],[1,247,241,230]],h)},
westafrica:{dist:23,rise:1.5,boards:[{w:20,x:0,z:0}],names:[['Sahara',-6.2,19.6],['Niger River',-1.55,17.35],['Savanna grasslands',-7.6,12.7],['Gold country',-11.1,13.1],['Salt from the desert',-2.6,20],['Senegal River',-10.6,15.25]],
 paint:(h,lo,la)=>{const g=blend([[12,132,158,84],[14,176,176,104],[15.8,214,192,126],[17.5,232,204,146],[20.6,238,212,158]],la);return g.map(v=>v*(1.06-h*.42))},
 rivers:[[[-9.3,11.8],[-8,12.6],[-6.3,13.45],[-5.3,13.95],[-4.2,14.5],[-4.15,15.2],[-3.9,15.95],[-3.4,16.35],[-3.01,16.77],[-1.9,16.95],[-.6,17],[-.25,16.7],[-.04,16.27],[.5,15.6],[.9,14.9],[1.5,14.1],[2.1,13.5],[2.9,12.5],[3.5,11.9]],[[-6,11.8],[-5.3,12.7],[-4.9,13.3],[-4.54,13.89],[-4.2,14.5]],[[-10.4,11.8],[-10.8,13.8],[-11.5,14.5],[-12.5,15.2]]],
 roads:[[[-9.6,20.6],[-10.2,19],[-10.41,17.42],[-9.4,16.4],[-7.969,15.766],[-6.3,14.9],[-4.54,13.89]],[[-7.969,15.766],[-5.4,16.2],[-3.01,16.77],[-3.4,18.6],[-3.9,20.6]],[[-.04,16.27],[.5,17.5],[1.175,18.75],[1.9,20.6]],[[-10.8,13.6],[-9.4,14.6],[-7.969,15.766]]]},
americas:{dist:23,rise:1.7,sea:1,lift:.6,boards:[{w:11.4,x:-4.5,z:0},{w:8,x:5.9,z:0}],names:[['Gulf of Mexico',-94.6,20.2],['Pacific Ocean',-98.3,15],['Mesoamerica',-91.6,15.3],['Pacific Ocean',-79.4,-13.4,1],['Andes Mountains',-73.6,-15.2,1],['Amazon rainforest',-74,-7.2,1]],
 paint:(h,lo,la,b)=>{if(!b)return blend([[0,122,158,86],[.18,164,176,104],[.45,204,180,126],[1,246,240,228]],h);const west=lo<-79+(-5-la)*.55;return blend(west?[[0,228,200,144],[.3,206,172,118],[.6,190,166,132],[1,248,244,236]]:[[0,104,146,78],[.25,140,160,90],[.5,190,168,126],[1,248,244,236]],h)}}};
const blend=(L,v)=>{if(v<=L[0][0])return L[0].slice(1);for(let i=1;i<L.length;i++)if(v<=L[i][0]){const t=(v-L[i-1][0])/(L[i][0]-L[i-1][0]);return[1,2,3].map(c=>L[i-1][c]+(L[i][c]-L[i-1][c])*t)}return L[L.length-1].slice(1)};
const makeMap=(unit,onPick)=>{
 const T=THREE,M=MAPS[unit],V=makeView({ph:.9,dist:M.dist,wide:1.2,near:.2}),my=l=>Math.asinh(Math.tan(l*Math.PI/180));V.el.classList.add('map');
 const boards=M.boards.map((o,n)=>{const B=TERRAIN[unit][n],{GW,GH}=B,S=o.w,SZ=S*GH/GW,raw=atob(B.D.replace(/-/g,'/')),H=new Float32Array(GW*GH),lift=M.lift||1;
  for(let i=0;i<H.length;i++){const v=raw.charCodeAt(i)/255;H[i]=M.sea?v?.06+v*v*M.rise*lift:-.15:v*v*M.rise}
  const uv=(lo,la)=>[(lo-B.W)/(B.E-B.W),(my(B.N)-my(la))/(my(B.N)-my(B.S))],pos=(lo,la)=>{const[a,b]=uv(lo,la);return[(a-.5)*S+o.x,(b-.5)*SZ+o.z]};
  const hAt=(x,z)=>{const i=Math.min(GW-1,Math.max(0,Math.round(((x-o.x)/S+.5)*(GW-1)))),j=Math.min(GH-1,Math.max(0,Math.round(((z-o.z)/SZ+.5)*(GH-1))));return Math.max(0,H[j*GW+i])};
  const tw=M.rivers?2048:1024,tk=Math.round(tw*GH/GW),paper=document.createElement('canvas');paper.width=tw;paper.height=tk;const x2=paper.getContext('2d'),small=document.createElement('canvas');small.width=GW;small.height=GH;const sx=small.getContext('2d'),im=sx.createImageData(GW,GH);
  for(let i=0;i<H.length;i++){const v=raw.charCodeAt(i)/255;im.data.set([...M.paint(v*v,B.W+(B.E-B.W)*(i%GW)/GW,B.N-(B.N-B.S)*Math.floor(i/GW)/GH,n),255],i*4)}
  sx.putImageData(im,0,0);x2.imageSmoothingQuality='high';x2.drawImage(small,0,0,tw,tk);
  const line=(P,w,c,dash)=>{x2.beginPath();new T.CatmullRomCurve3(P.map(p=>{const[a,b]=uv(...p);return new T.Vector3(a*tw,b*tk,0)})).getPoints(140).forEach((p,i)=>i?x2.lineTo(p.x,p.y):x2.moveTo(p.x,p.y));x2.lineWidth=w;x2.strokeStyle=c;x2.lineCap=x2.lineJoin='round';x2.setLineDash(dash||[]);x2.stroke()};
  (M.rivers||[]).forEach(q=>{[96,64,38].forEach(w=>line(q,w,'rgba(120,150,72,.26)'))});(M.roads||[]).forEach(q=>line(q,7,'#8a5a30',[16,14]));(M.rivers||[]).forEach(q=>{line(q,17,'#dccb96');line(q,12,C.water)});
  const tex=new T.CanvasTexture(paper);tex.encoding=T.sRGBEncoding;tex.anisotropy=8;
  const g=new T.PlaneGeometry(S,SZ,GW-1,GH-1);g.rotateX(-Math.PI/2);const gp=g.attributes.position;for(let i=0;i<gp.count;i++)gp.setY(i,H[i]);g.computeVertexNormals();
  const land=new T.Mesh(g,new T.MeshLambertMaterial({map:tex}));land.position.set(o.x,0,o.z);land.receiveShadow=land.castShadow=true;V.sc.add(land);
  const flat=(w,h,d,c,y)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:new T.Color(c).convertSRGBToLinear()}));m.position.set(o.x,y,o.z);m.receiveShadow=true;V.sc.add(m)};
  flat(S+.6,.5,SZ+.6,C.wood,M.sea?-.42:-.27);if(M.sea)flat(S,.6,SZ,'#2a86a8',-.3);
  return{pos,hAt}});
 const tags=document.createElement('div');V.el.append(tags);
 const K=.088,spots=UNITS[unit].sites.map((s,i)=>{const{pos,hAt}=boards[s.board||0],[x,z]=pos(...s.at);let y=0;for(let a=0;a<12;a++)for(const q of[0,.5,1])y=Math.max(y,hAt(x+Math.cos(a/6*Math.PI)*.85*q,z+Math.sin(a/6*Math.PI)*.85*q));y=Math.max(.12,y*(M.sea?.72:.9));
  const b=document.createElement('button');b.type='button';b.className='tag';b.onclick=()=>onPick(i+1);tags.append(b);
  const dot=new T.Mesh(new T.CylinderGeometry(.5,.5,.08,32),new T.MeshLambertMaterial({color:new T.Color(unit==='westafrica'?C.lapis:C.tile).convertSRGBToLinear()}));dot.position.set(x,y+.05,z);dot.castShadow=true;V.sc.add(dot);
  return{b,dot,p:new T.Vector3(x,y,z),turn:s.turn||0,sig:'',mesh:null}});
 const names=M.names.map(([t,lo,la,n])=>{const e=document.createElement('span');e.className='place';e.textContent=t;tags.prepend(e);const{pos,hAt}=boards[n||0],[x,z]=pos(lo,la);return{e,p:new T.Vector3(x,hAt(x,z)+.1,z)}});
 let lines=new T.Group();V.sc.add(lines);const white=new T.MeshBasicMaterial({color:0xffffff});
 /* o: {cities:{site:data}, sel, mine, plain, deals:[[a,b]]} */
 V.set=o=>{V.o=o;spots.forEach((s,i)=>{const n=i+1,d=o.cities[n]||{},built=!o.plain&&pieceList(d).length>0,sig=built?JSON.stringify(Object.keys(d).filter(k=>/^(p|canal|s)\./.test(k)).sort().map(k=>[k,d[k]])):'';
   if(sig!==s.sig){s.sig=sig;if(s.mesh){V.sc.remove(s.mesh);s.mesh.geometry.dispose();s.mesh=null}
    if(sig){s.mesh=new T.Mesh(toGeometry(bakeCity(unit,n,d)),V.mat);s.mesh.scale.setScalar(K);s.mesh.position.set(s.p.x,s.p.y+.12,s.p.z);s.mesh.rotation.y=s.turn;s.mesh.castShadow=s.mesh.receiveShadow=true;s.mesh.userData.n=n;V.sc.add(s.mesh);const c=new T.Mesh(new T.CylinderGeometry(.88,.88,1,48),new T.MeshLambertMaterial({color:new T.Color(C.plate).convertSRGBToLinear()}));c.scale.y=(s.p.y+.1)/K;c.scale.x=c.scale.z=1/K;c.position.y=-1.2-c.scale.y/2;s.mesh.add(c)}}
   s.dot.visible=!built;s.b.textContent=(!o.plain&&d['card.name'])||UNITS[unit].sites[i].real||'Site '+n;s.b.setAttribute('aria-pressed',o.sel===n);s.b.classList.toggle('mine',o.mine===n)});
  V.sc.remove(lines);lines.children.forEach(m=>m.geometry.dispose());lines=new T.Group();
  (o.deals||[]).forEach(([a,b])=>{const A=spots[a-1].p,Z=spots[b-1].p,m=A.clone().lerp(Z,.5);m.y+=.9+A.distanceTo(Z)*.16;const cv=new T.QuadraticBezierCurve3(A.clone().setY(A.y+.5),m,Z.clone().setY(Z.y+.5)),n=Math.max(4,Math.round(cv.getLength()/.32));for(let i=0;i<n;i++){const p=cv.getPointAt(i/n),q=cv.getPointAt((i+.55)/n),d=new T.Mesh(new T.BoxGeometry(.09,.05,p.distanceTo(q)),white);d.position.copy(p).lerp(q,.5);d.lookAt(q);lines.add(d)}});V.sc.add(lines);V.paint()};
 V.goTo=n=>{if(n){V.ds=.62;V.at.copy(spots[n-1].p).multiplyScalar(.75)}else{V.ds=1;V.at.set(0,0,.5)}V.paint()};V.at.set(0,0,.5);
 const side=unit==='greece'?{0:'-14%',2:'-86%'}:{};const put=(e,p,up,sx)=>{const v=p.clone();v.y+=up;v.project(V.cam);const x=(v.x+1)/2*V.w,y=(1-v.y)/2*V.h;e.style.transform='translate('+x+'px,'+y+'px) translate('+(sx||'-50%')+','+(up?'-100%':'-50%')+')';e.style.visibility=x<0||x>V.w||y<10||y>V.h?'hidden':'visible'};
 V.after=()=>{spots.forEach((s,i)=>put(s.b,s.p,s.mesh?.75:.2,side[i]));names.forEach(q=>put(q.e,q.p,0))};
 let dn=null,far=0;V.cv.onpointerdown=e=>{dn=[e.clientX,e.clientY];far=0;V.cv.setPointerCapture(e.pointerId)};
 V.cv.onpointermove=e=>{if(!dn)return;const x=e.clientX-dn[0],y=e.clientY-dn[1];far+=Math.abs(x)+Math.abs(y);dn=[e.clientX,e.clientY];V.turn(-x*.006,e.pointerType==='touch'?0:y*.005)};
 V.cv.onpointercancel=()=>dn=null;V.cv.onpointerup=e=>{dn=null;if(far<6){const h=V.ray(e,spots.flatMap(s=>s.mesh?[s.mesh]:[s.dot])),i=h?spots.findIndex(s=>s.mesh===h.object||s.dot===h.object):-1;if(i>=0)onPick(i+1)}};
 return V};
