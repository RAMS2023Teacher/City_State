/* Runs the real page against the real Code.gs with a stand-in for Google Sheets.
   node test/run.js [folder for screenshots] [app|demo] ; needs playwright and THREE_JS=path to three.min.js r128 */
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert'),{chromium}=require('playwright');
const root=path.join(__dirname,'..'),out=process.argv[2]||'/tmp/shots';fs.mkdirSync(out,{recursive:true});
const sheet=()=>{const g=[],at=(r,c)=>(g[r-1]||[])[c-1];const S={g,getLastRow(){let n=0;g.forEach((r,i)=>{if(r&&r.some(v=>v!==''&&v!==undefined&&v!==false))n=i+1});return n},setFrozenRows(){},setFrozenColumns(){},hideColumns(){},autoResizeColumns(){},
 getRange(r,c,h=1,w=1){const R={getValues:()=>Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>{const v=at(r+i,c+j);return v===undefined?'':v})),setValues(v){assert(v.length===h&&v.every(q=>q.length===w),'size of setValues');v.forEach((row,i)=>row.forEach((x,j)=>{(g[r-1+i]=g[r-1+i]||[])[c-1+j]=typeof x==='string'&&x[0]==="'"?x.slice(1):typeof x==='string'&&x[0]==='='?'#FORMULA':x}));return R},setFontWeight:()=>R,setNumberFormat:()=>R,insertCheckboxes(){for(let i=0;i<h;i++)(g[r-1+i]=g[r-1+i]||[])[c-1]=false;return R}};return R}};return S};
const tabs={},alerts=[],ss={getSheetByName:n=>tabs[n]||null,insertSheet:n=>tabs[n]=sheet()};
const box={SpreadsheetApp:{getActiveSpreadsheet:()=>ss,getUi:()=>({alert:t=>alerts.push(t)}),flush(){}},LockService:{getScriptLock:()=>({tryLock:()=>true,waitLock(){},releaseLock(){}})}};
vm.runInNewContext(fs.readFileSync(root+'/apps-script/Code.gs','utf8'),box);
const plain=v=>JSON.parse(JSON.stringify(v)),G=()=>tabs.Groups.g,codeOf=(c,s)=>G().find(r=>r&&r[1]===c&&r[3]===s)[0];
(async()=>{
 box.setUp();tabs.Classes.g[2]=['7B','Greece',false];tabs.Classes.g[3]=['Typo','Rome',false];box.makeCodes();box.makeCodes();
 assert.equal(G().length,13);assert(/Skipped.*Typo/.test(alerts[0])&&/No new/.test(alerts[1]));
 const c3=codeOf('Test class',3),c4=codeOf('Test class',4),g3=codeOf('7B',3);
 assert.throws(()=>box.load('ZZZZZ'),/NOCODE/);assert.throws(()=>box.load(''),/NOCODE/);
 box.save(c3,{'card.name':'=IMPORTXML("x")','evil.key':'x','p.a':['ziggurat',99,0,0,1,''],'report.s1':'secret'});
 let d=plain(box.load(c3.toLowerCase()+' ').data);assert.deepEqual(Object.keys(d).sort(),['card.name','p.a','report.s1']);assert.equal(d['p.a'][1],10);assert(!G().flat().includes('#FORMULA'),'formula got through');
 box.save(c3,{'card.name':'A'});box.save(c3,{'trade.have':'fish'});d=plain(box.load(c3).data);assert(d['card.name']==='A'&&d['trade.have']==='fish','partners overwrite each other');
 assert(!('report.s1' in plain(box.peers(c4)).cities.find(c=>c.site===3).data),'report leaked');assert('report.s1' in plain(box.peers(c3)).cities.find(c=>c.site===3).data);
 assert.equal(box.peers(c4).real,null);tabs.Classes.g[1][2]=true;assert(/Ur/.test(box.peers(c4).real[0]));tabs.Classes.g[1][2]=false;
 const r3=G().find(r=>r[0]===c3);r3[4]=true;assert.deepEqual(plain(box.peers(c4)).cities.find(c=>c.site===3).data,{});r3[4]=false;assert.equal(plain(box.peers(g3)).cities.length,6);
 assert.throws(()=>{const p={};for(let i=0;i<100;i++)p['p.x'+i]=['home',0,0,0,1,''];box.save(c4,p)},/FULL/);
 box.save(c3,{'s.a.x1':['box',0,0,-5,999,2,3,1,0],'s.z.x1':['box',0,0,0,1,1,1,0,0],'own.a.kind':'ziggurat'});d=plain(box.load(c3).data);assert(d['s.a.x1'][3]===0&&d['s.a.x1'][4]===60&&!d['s.z.x1']&&d['own.a.kind']==='ziggurat');box.save(c3,{'s.a.x1':null,'own.a.kind':null});
 box.save(c3,{'card.name':null,'trade.have':null,'p.a':null,'report.s1':null});console.log('server ok');

 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}),errs=[];
 const open=async(file,size,scheme='light')=>{const p=await(await b.newContext({viewport:size,colorScheme:scheme,acceptDownloads:true})).newPage();p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(m.text())});
  await p.route('**/three.min.js',r=>r.fulfill({path:process.env.THREE_JS,contentType:'text/javascript'}));await p.route('**/fonts.googleapis.com/**',r=>process.env.FONT_CSS?r.fulfill({path:process.env.FONT_CSS,contentType:'text/css'}):r.abort());
  if(/apps-script/.test(file)){await p.exposeFunction('gs',(f,a)=>{try{return{v:plain(box[f](...a))}}catch(e){return{e:e.message}}});await p.addInitScript(()=>{const mk=(ok,no)=>new Proxy({},{get:(_,k)=>k==='withSuccessHandler'?f=>mk(f,no):k==='withFailureHandler'?f=>mk(ok,f):(...a)=>{gs(k,a).then(r=>window.OFF||r.e?no(new Error(window.OFF?'net':r.e)):ok(r.v))}});window.google={script:{run:mk(()=>{},()=>{})}}})}
  await p.goto('file://'+path.join(root,file));return p};
 const only=process.argv[3];const cb={width:1366,height:640},shot=(p,n)=>p.screenshot({path:out+'/'+n+'.png'}),tab=(p,t)=>p.click('#tabs [data-tab='+t+']');
 if(only!=='demo'){const p=await open('apps-script/Index.html',cb);
 await p.fill('#code','nope');await p.click('#enter');await p.waitForFunction(()=>/did not match/.test(joinMsg.textContent));
 await p.fill('#code',c3);await p.click('#enter');await p.waitForSelector('#tabs button');
 await p.fill('[id="report.s1"]','Flat <b>fields</b>');await tab(p,'card');await p.fill('[id="card.name"]','Idgal <img src=x onerror=alert(1)>'.slice(0,24));await p.selectOption('[id="card.rule"]','Governor');
 await p.waitForFunction(()=>saved.textContent==='Saved');assert.equal(box.load(c3).data['report.s1'],'Flat <b>fields</b>');assert.equal(await p.$$eval('#paper img',x=>x.length),0);

 /* design a small temple: base, two columns with a copied spacing, and a roof on top */
 await tab(p,'design');await p.waitForTimeout(400);const on=(x,y,z)=>p.evaluate(([x,y,z])=>{const v=new THREE.Vector3(x*.2,y*.2,z*.2).project(shop.cam),r=shop.cv.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},[x,y,z]);
 const add=async(t,...q)=>{await p.click('[data-tool='+t+']');await p.mouse.click(...await on(...q))},set=async o=>{for(const k in o)await p.fill('#n'+k,String(o[k]))},P=()=>p.evaluate(()=>parts());
 await add('box',0,0,0);await set({4:40,5:24,6:6});await add('column',-14,6,0);let L=await P();const c1=L.find(q=>q.t==='column');assert.equal(c1.y,6,'stacks on the box');await p.click('[data-act=copy]');await p.click('[data-act=copy]');L=await P();const xs=L.filter(q=>q.t==='column').map(q=>q.x).sort((a,b)=>a-b);assert(xs.length===3&&xs[1]-xs[0]===xs[2]-xs[1],'even spacing '+xs);
 await add('roof',0,0,28);await p.click('[data-act=top]').catch(()=>{});await set({1:0}).catch(()=>{});L=await P();const rf=L.find(q=>q.t==='roof');await p.evaluate(k=>{const v=S.data[k].slice();v[1]=S.data[parts().filter(q=>q.t==='column')[1].k][1];v[2]=0;change({[k]:v});S.sel=k;show();panel()},rf.k);assert(/floating|sticks/.test(await p.textContent('#prints'))||rf.y===0);await p.click('[data-act=top]');L=await P();assert.equal(L.find(q=>q.t==='roof').y,30,'roof rests on columns');
 await set({3:50});assert(/floating/.test(await p.textContent('#prints')),'floating roof is caught');await p.click('[data-act=drop]');assert(!/floating/.test(await p.textContent('#prints')));
 await p.mouse.click(...await on(29,0,29));await p.fill('[id="own.a.name"]','Moon temple');await p.selectOption('[id="own.a.kind"]','ziggurat');await shot(p,'gs-design');const[d1]=await Promise.all([p.waitForEvent('download'),p.click('[data-act=print]')]);await d1.saveAs(out+'/design.stl');assert.equal(d1.suggestedFilename(),'Moon-temple.stl');
 /* every basic shape is a closed solid facing outward, with the size it says */
 const solids=await p.evaluate(()=>Object.keys(BASIC).map(t=>{const b=new DataView(shapeSTL([{t,x:3,z:-2,y:0,w:20,d:30,h:10,rot:0,col:0}],1)),n=b.getUint32(80,true),e={};let v=0,lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];for(let i=0;i<n;i++){const p=[0,1,2].map(c=>[0,1,2].map(a=>b.getFloat32(84+i*50+12+c*12+a*4,true))),[q,r,s]=p;v+=(q[0]*(r[1]*s[2]-r[2]*s[1])-q[1]*(r[0]*s[2]-r[2]*s[0])+q[2]*(r[0]*s[1]-r[1]*s[0]))/6;p.forEach((c,j)=>{c.forEach((x,a)=>{lo[a]=Math.min(lo[a],x);hi[a]=Math.max(hi[a],x)});const k=c.map(x=>x.toFixed(2))+'',m=p[(j+1)%3].map(x=>x.toFixed(2))+'';e[k+'|'+m]=(e[k+'|'+m]||0)+1})}return{t,v,open:Object.keys(e).filter(k=>e[k]!==e[k.split('|').reverse().join('|')]).length,size:hi.map((h,a)=>Math.round((h-lo[a])*10)/10)}}));
 solids.forEach(q=>{assert(q.v>500&&q.v<6001&&q.open===0,JSON.stringify(q));assert(Math.abs(q.size[2]-10)<.1&&Math.abs(q.size[0]-20)<.5&&Math.abs(q.size[1]-30)<.5,JSON.stringify(q))});
 await p.click('[data-act=use]');assert.equal(await p.evaluate(()=>S.tab+S.tool),'buildowna');
 await tab(p,'build');const at=async(x,z)=>p.evaluate(([x,z])=>{const v=new THREE.Vector3(x,-.1,z).project(tile.cam),r=tile.cv.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},[x,z]);
 await p.waitForTimeout(400);
 const put=async(t,l)=>{await p.click('[data-tool='+t+']');for(const q of l){await p.mouse.click(...await at(...q))}if(await p.$('[data-act=stop]'))await p.click('[data-act=stop]')};
 await put('owna',[[-2,-4]]);await put('home',[[2,-3],[4,-4],[5,-2],[-5,-2]]);await put('field',[[-3,4]]);await put('ring',[[0,0]]);
 assert.equal(await p.evaluate(()=>pieceList(S.data).length),7);
 const drag=async(a,b)=>{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move((a[0]+b[0])/2,(a[1]+b[1])/2);await p.mouse.move(...b,{steps:4});await p.mouse.up()};
 const knob=await p.evaluate(()=>{const v=new THREE.Vector3(5,.55,0).project(tile.cam),r=tile.cv.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]});await drag(knob,await at(5,3));assert(await p.evaluate(()=>S.data['canal.2'])>1.5,'canal drag');
 await drag(await at(-3,4),await at(1,5.5));const f=await p.evaluate(()=>pieceList(S.data).find(q=>q.t==='field'));assert(Math.abs(f.x-1)<.6&&Math.abs(f.z-5.5)<.6,'move '+JSON.stringify(f));
 await p.fill('#note','Close to the canal so water reaches it');await p.click('[data-act=more]');assert.equal(await p.evaluate(()=>S.data[S.sel][4]),2);await p.click('[data-act=undo]');assert.equal(await p.evaluate(()=>S.data[S.sel][4]),1);
 await p.mouse.click(...await at(2,-3));await p.keyboard.press('Delete').catch(()=>{});await p.focus('.build canvas');await p.keyboard.press('Delete');assert.equal(await p.evaluate(()=>pieceList(S.data).length),6);await p.click('[data-act=undo]');assert.equal(await p.evaluate(()=>pieceList(S.data).length),7);
 await p.evaluate(()=>window.OFF=1);await p.click('[data-tool=palms]');await p.mouse.click(...await at(-5,4));await p.waitForFunction(()=>/Not saved/.test(saved.textContent));await p.evaluate(()=>window.OFF=0);await p.waitForFunction(()=>saved.textContent==='Saved',null,{timeout:9000});assert.equal(Object.keys(box.load(c3).data).filter(k=>/^p\./.test(k)).length,8);
 await p.click('[data-act=stop]');await shot(p,'gs-build');const[dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-act=stl]')]);await dl.saveAs(out+'/city.stl');
 /* a second student in the same group, and a neighbor who agrees to a deal */
 box.save(c3,{'card.why':'from a partner'});await tab(p,'card');await p.evaluate(()=>poll());await p.waitForFunction(()=>document.getElementById('card.why').value==='from a partner');
 await tab(p,'trade');await p.selectOption('[id="deal.0.to"]','4');await p.fill('[id="deal.0.give"]','Fish');await p.fill('[id="deal.0.get"]','Barley');await p.waitForFunction(()=>saved.textContent==='Saved');
 const q=await open('apps-script/Index.html',cb);await q.fill('#code',c4);await q.click('#enter');await q.waitForSelector('#tabs button');await tab(q,'trade');await q.click('[data-yes]');await q.waitForFunction(()=>saved.textContent==='Saved');
 await p.evaluate(()=>getPeers());await p.waitForFunction(()=>/agreed/.test(st0.textContent));await p.fill('[id="deal.0.get"]','Barley and gold');assert(/Waiting/.test(await p.textContent('#st0')),'edited deal needs a new yes');
 assert.equal(await p.evaluate(()=>CHECKS.sumer.filter(c=>c[1](pieceList(S.data),S.data)).length),7,'checks');console.log('page and server ok')}
 if(only!=='app'){
 for(const[u,btn]of[['g6','#d6'],['g7','#d7']]){const w=await open('demo/index.html',cb);await w.waitForTimeout(500);if(u==='g6')await shot(w,'join');await w.click(btn);await w.waitForSelector('#tabs button');for(const t of['site','card','design','build','trade','map']){await tab(w,t);await w.waitForTimeout(700);await shot(w,u+'-'+t);const o=await w.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(o<=0,t+' wide by '+o)}
  if(u==='g6'){await w.click('#dr');await w.waitForTimeout(500);await shot(w,'g6-real')}}
 for(const[n,s,sch]of[['phone',{width:390,height:800},'light'],['pane',{width:740,height:800},'dark'],['dark',cb,'dark']]){const w=await open('demo/index.html',s,sch);await w.click('#d7');await w.waitForSelector('#tabs button');for(const t of['site','card','design','build','trade','map']){await tab(w,t);await w.waitForTimeout(400);const o=await w.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(o<=0,n+' '+t+' wide by '+o);if(/design|build|map/.test(t))await shot(w,n+'-'+t)}}

 /* files for a slicer: every ready-made piece on one tile per unit, and the demo designs */
 {const w=await open('demo/index.html',cb);for(const[u,b]of[['sumer','#d6'],['greece','#d7']]){await w.click(b);await w.waitForFunction(u=>S.code&&S.unit===u,u);const f=await w.evaluate(()=>{const h=b=>btoa(Array.from(new Uint8Array(b),c=>String.fromCharCode(c)).join('')),d={...S.data};Object.keys(d).forEach(k=>{if(/^p\./.test(k))delete d[k]});let i=0;U().pieces.forEach(t=>{if(t==='hill')return;const a=i*2.4,r=t==='ring'?0:Math.sqrt(i+.5)*2;d['p.z'+i]=[t,Math.cos(a)*r,Math.sin(a)*r,t==='ring'?6:i,t==='ring'?2:1,''];i++});const bad=printChecks(shapeList(S.data,'a')).filter(c=>!c[1]).map(c=>c[0]+c[2].map(q=>q.k));return{tile:h(tileSTL(S.unit,S.site,S.data)),all:h(tileSTL(S.unit,2,d)),one:h(shapeSTL(shapeList(S.data,'a'),1)),each:U().pieces.map(t=>[t,h(toSTL(bakeParts(newMesh(),pieceParts({t,x:0,z:0,rot:6,size:1},S.unit,2,{},true)),5,PIECES[t].wet?-.05:0))]),bad}});assert.deepEqual(f.bad,[]);f.each.forEach(([t,v])=>fs.writeFileSync(out+'/piece-'+u+'-'+t+'.stl',Buffer.from(v,'base64')));for(const k of['tile','all','one'])fs.writeFileSync(out+'/'+u+'-'+k+'.stl',Buffer.from(f[k],'base64'))}}}
 assert.deepEqual(errs,[]);console.log('all ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
