/* Draws every 3D view with the full look, saves pictures, and fails on a drawing error or if screen detail leaks into a print file.
   node test/look.js [folder] ; needs playwright. */
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('assert'),out=process.argv[2]||'/tmp/look';fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}),errs=[];
 for(const[id,n]of[['dw','westafrica'],['da','americas'],['d7','greece']]){const p=await b.newPage({viewport:{width:1366,height:680}});p.setDefaultTimeout(60000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_/.test(m.text()))errs.push(m.text())});
  await p.route('**/fonts.*/**',r=>r.abort());await p.addInitScript(()=>{window.FULL_LOOK=1});await p.goto('file://'+path.join(__dirname,'../demo/index.html'));await p.waitForSelector('.desk');await p.click('#'+id);await p.waitForFunction(()=>S.id&&!S.look);
  assert.equal(await p.evaluate(()=>FX.plain),false);
  for(const t of['build','design','map']){await p.click('#tabs [data-tab='+t+']');await p.waitForTimeout(1500);await(await p.$('#pic')).screenshot({path:out+'/'+n+'-'+t+'.png'})}
  /* Every piece draws, and a print holds only the plain shapes */
  const bad=await p.evaluate(()=>U().pieces.filter(t=>{const q={t,x:0,z:0,rot:6,size:1},plain=pieceParts(q,S.unit,2,{},true).length,g=toGeometry(bakeParts(fineMesh(),drawParts(q,S.unit,2,{}),new THREE.Matrix4())),a=g.attributes;return!plain||![...a.position.array,...a.normal.array].every(Number.isFinite)||!a.fx||a.fx.count!==a.position.count||'fx' in bakeCity(S.unit,2,{'p.a':[t,0,0,0,1,'']})}));assert.deepEqual(bad,[]);await p.close()}
 await b.close();assert.deepEqual(errs,[]);console.log('look ok')})().catch(e=>{console.error(e);process.exit(1)});
