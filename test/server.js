/* Runs the real Code.gs on the stand-in for Google Sheets in src/fake.js.   node test/server.js */
const fs=require('fs'),path=require('path'),assert=require('assert'),root=path.join(__dirname,'..'),ADMIN='admin@s.org';
const make=()=>{const makeFake=new Function(fs.readFileSync(root+'/src/fake.js','utf8')+'\nreturn makeFake')(),F=makeFake({owner:ADMIN,courses:[{id:'g1',name:'Period 5',section:'SS',students:[['Zed@s.org','Zed','Quill']]}]}),names=['SpreadsheetApp','PropertiesService','CacheService','LockService','Session','Utilities','ScriptApp','HtmlService','Classroom','console'];
 const run=new Function(...names,fs.readFileSync(root+'/apps-script/Code.gs','utf8')+'\nreturn api')(...names.map(n=>F.G[n]));
 const ask=(user,m,a)=>{F.user=user;const r=JSON.parse(run(m,JSON.stringify(a||{})));if(!r.ok)throw new Error(r.error);return r.data};
 const book=()=>F.books[F.props.DB_ID],dataOf=(c,s)=>{const r=book().tabs.Groups.g.find(r=>r&&r[0]===c+'-'+s);return JSON.parse(r[r.length-1]&&r.length>20?r[r.length-1]:'{}')};
 return{F,run,ask,book,dataOf,ADMIN}};
module.exports={make};
if(require.main===module){
 const{F,run,ask,book,dataOf}=make(),no=(re,...a)=>assert.throws(()=>ask(...a),e=>re.test(e.message)||assert.fail(JSON.stringify(a).slice(0,90)+' gave '+e.message)),T1='t1@s.org',T2='t2@s.org',A='caaaaaaaa',B='cbbbbbbbb';
 const kids=(p,n)=>[...Array(n)].map((_,i)=>({email:p+i+'@s.org',name:p.toUpperCase()+i+' X.'}));
 /* first visit */
 no(/^SIGNIN/,'','boot');no(/^NOTREADY/,'kid@s.org','boot');assert.equal(Object.keys(F.books).length,0);
 let r=ask(ADMIN,'boot');assert(r.owner&&r.classes.length===0);assert.equal(Object.keys(F.books).length,1);
 assert.deepEqual(ask('kid@s.org','boot'),{role:'none',email:'kid@s.org'});
 /* who may do what */
 ask(ADMIN,'addTeacher',{email:T1.toUpperCase(),name:'Rivera'});ask(ADMIN,'addTeacher',{email:T2,name:'=Okafor'});ask(ADMIN,'addTeacher',{email:T2,name:'Twice'});assert.equal(ask(ADMIN,'boot').teachers.length,2);assert(!ask(ADMIN,'boot').teachers.some(t=>/^=|FORMULA/.test(t.name)));
 ask(T1,'addClass',{cls:A,name:'6-1',unit:'westafrica',rows:kids('a',12).concat({email:'bad email',name:'x'},{email:'f@s.org',name:'=HYPERLINK("x")'})});ask(T1,'addClass',{cls:A,name:'6-1',unit:'westafrica',rows:kids('a',12)});
 r=ask(T1,'classGet',{cls:A});assert.equal(r.name,'6-1');assert.equal(r.students.length,13);assert.equal(r.groups.length,6);assert(!JSON.stringify(book().tabs).includes('#FORMULA'));assert.equal(ask(T1,'boot').classes.length,1);
 ask(T2,'addClass',{cls:B,name:'Period 2',unit:'greece',rows:kids('b',6)});no(/Reload/,T2,'addClass',{cls:A,name:'x',unit:'greece'});
 const TEACHER_ONLY={classGet:{cls:A},addClass:{cls:'czzzzzzzz',name:'x',unit:'greece'},addStudents:{cls:A,rows:[]},dropStudents:{cls:A,emails:['a1@s.org']},place:{cls:A,moves:{'a1@s.org':1}},setClass:{cls:A,name:'x'},setHide:{cls:A,site:1,hide:true},backupTick:{}},ADMIN_ONLY={addTeacher:{email:'x@s.org'},dropTeacher:{email:T1},courses:{},courseRows:{course:'g1'},data:{},backup:{}};
 for(const m in TEACHER_ONLY){no(/Only teachers/,'a1@s.org',m,TEACHER_ONLY[m]);if(!/addClass|backupTick/.test(m))no(/not found on your list/,T2,m,TEACHER_ONLY[m])}
 for(const m in ADMIN_ONLY){no(/Only the admin/,'a1@s.org',m,ADMIN_ONLY[m]);no(/Only the admin/,T1,m,ADMIN_ONLY[m])}
 no(/Only the admin/,T1,'setClass',{cls:A,teacher:T2});no(/not something/,ADMIN,'constructor');no(/not something/,ADMIN,'locked_');assert.equal(ask(ADMIN,'classGet',{cls:A}).id,A);no(/not found on your list/,T2,'load',{cls:A,site:1});
 /* groups */
 assert.equal(ask('a0@s.org','boot').role,'waiting');const mv={};kids('a',12).forEach((k,i)=>mv[k.email]=i%6+1);ask(T1,'place',{cls:A,moves:mv});r=ask('a0@s.org','boot');assert(r.role==='student'&&r.site===1&&r.cls==='6-1');assert.deepEqual(r.mates,['A0 X.','A6 X.']);assert(!/@|A1 X/.test(JSON.stringify(r).replace(/"email":"a0@s.org"/,'')),'only your own group, no emails');
 /* saving, and what other groups see */
 const s=(u,site,patch,c=A)=>ask(u,'save',{cls:c,site,patch});
 s('a0@s.org',1,{'card.name':'=IMPORTXML("x")','evil.key':'x','p.a':['ziggurat',99,0,0,1,''],'report.s1':'secret'});assert.deepEqual(Object.keys(dataOf(A,1)).sort(),['card.name','p.a','report.s1']);assert.equal(dataOf(A,1)['p.a'][1],10);assert(!JSON.stringify(book().tabs).includes('#FORMULA'));
 s('a6@s.org',1,{'trade.have':'fish'});assert(dataOf(A,1)['trade.have']==='fish'&&dataOf(A,1)['report.s1']==='secret','two students in one group keep each other’s work');
 const seen=(u,c,site)=>ask(u,'peers',{cls:c,site});assert(!('report.s1'in seen('a1@s.org',A,2).cities[0].data));assert('report.s1'in seen('a0@s.org',A,1).cities[0].data);assert(!/@|A\d X/.test(JSON.stringify(seen('a1@s.org',A,2))));
 no(/^MOVED/,'a0@s.org','save',{cls:A,site:2,patch:{'card.name':'x'}});no(/^MOVED/,'a0@s.org','load',{cls:B,site:1});no(/^MOVED/,'a0@s.org','peers',{cls:B,site:1});no(/Teachers can look/,T1,'save',{cls:A,site:1,patch:{'card.name':'x'}});
 assert.equal(seen('a1@s.org',A,2).real,null);ask(T1,'setClass',{cls:A,reveal:true});assert(/Koumbi/.test(seen('a1@s.org',A,2).real[0]));
 ask(T1,'setHide',{cls:A,site:1,hide:true});assert.deepEqual(seen('a1@s.org',A,2).cities[0].data,{});assert('card.name'in seen('a0@s.org',A,1).cities[0].data);ask(T1,'setHide',{cls:A,site:1,hide:false});
 no(/^FULL/,'a2@s.org','save',{cls:A,site:3,patch:Object.fromEntries([...Array(100)].map((_,i)=>['p.x'+i,['court',0,0,0,1,'']]))});
 s('a2@s.org',3,{'s.a.x1':['box',0,0,-5,999,2,3,1,0],'s.z.x1':['box',0,0,0,1,1,1,0,0],'own.a.kind':'mosque'});let d=dataOf(A,3);assert(d['s.a.x1'][3]===0&&d['s.a.x1'][4]===60&&!d['s.z.x1']&&d['own.a.kind']==='mosque');s('a2@s.org',3,{'s.a.x1':null});assert(!dataOf(A,3)['s.a.x1']);
 no(/already started/,T1,'setClass',{cls:A,unit:'greece'});
 /* turning in, asking for help and the class screen */
 s('a2@s.org',3,{'turn.design':'x','turn.map':'x','help':['design','Roof floats','2001-01-01'],'report.s1':'mine'});d=dataOf(A,3);assert(/^20\d\d-.*Z$/.test(d['turn.design'])&&!d['turn.map']&&d.help[2]>'2002');
 assert(!/turn|help|report/.test(JSON.stringify(seen('a1@s.org',A,2).cities[2].data)),'other groups do not see who turned in or needs help');
 s('a2@s.org',3,{'card.name':'Rude Name'});ask(T1,'setHide',{cls:A,site:3,hide:true});let w=ask(T1,'screen',{cls:A});assert.deepEqual(w.groups[2],{site:3,name:'Site 3',steps:{site:1,card:1,design:2,build:0,trade:0},help:{step:'design',at:d.help[2]}});assert(!/@|A\d+ X|Roof floats|Rude/.test(JSON.stringify(w)),'no names, emails or notes on the projector');assert.equal(w.wins[0].step,'design');assert.equal(ask(T1,'classGet',{cls:A}).groups[2].help.note,'Roof floats');
 ask(T1,'setBoard',{cls:A,board:{day:3,ends:5e12,ran:'2027-01-04',mission:'=SUM(1)',junk:1}});ask(T1,'setBoard',{cls:A,board:{question:'Why?'}});assert.deepEqual(ask(T1,'screen',{cls:A}).board,{day:3,ends:5e12,mission:'=SUM(1)',ran:'2027-01-04',question:'Why?'});assert.equal(ask('a2@s.org','boot').day,3);assert.equal(ask(T1,'screen',{cls:A}).unit,'westafrica');
 for(const m of['screen','setBoard','helped']){no(/Only teachers/,'a1@s.org',m,{cls:A,site:3});no(/not found on your list/,T2,m,{cls:A,site:3})}
 ask(T1,'helped',{cls:A,site:3,at:'older'});assert(dataOf(A,3).help,'a newer request stays');ask(T1,'helped',{cls:A,site:3,at:d.help[2]});assert(!dataOf(A,3).help&&dataOf(A,3)['report.s1']==='mine');ask(T1,'setHide',{cls:A,site:3,hide:false});
 /* reviews: students read the comment, never the score, and cannot write either */
 const rv=(step,state,note,score)=>ask(T1,'review',{cls:A,site:3,step,state,note,score});s('a2@s.org',3,{'turn.site':1,'rev.site':['ok','me',''],'score.site':10});assert(!dataOf(A,3)['rev.site']&&!dataOf(A,3)['score.site'],'students cannot approve themselves');
 w=rv('site','back','=Say why',6);assert.equal(w.groups[2].steps.site,4);assert.deepEqual(w.groups[2].scores,{site:6});assert(!dataOf(A,3)['turn.site']&&dataOf(A,3)['report.s1']==='mine');assert.equal(ask(T1,'screen',{cls:A}).groups[2].steps.site,1,'the class does not see work was sent back');
 for(const r of[ask('a2@s.org','boot'),ask('a2@s.org','load',{cls:A,site:3}),s('a2@s.org',3,{'report.s1':'mine'})]){assert.equal(r.data['rev.site'][1],'=Say why');assert(!JSON.stringify(r).includes('score.'))}assert(!/score\.|rev\.|Say why/.test(JSON.stringify(seen('a1@s.org',A,2)))&&!/score\./.test(JSON.stringify(seen('a2@s.org',A,3))));assert.equal(ask(T1,'load',{cls:A,site:3}).data['score.site'],6);
 s('a2@s.org',3,{'turn.site':1});assert.equal(ask(T1,'classGet',{cls:A}).groups[2].steps.site,2);w=rv('site','ok','Good',99);assert(w.groups[2].steps.site===3&&w.groups[2].scores.site===10);assert(ask(T1,'screen',{cls:A}).wins.some(q=>q.step==='site'&&q.ok));w=rv('site','');assert(w.groups[2].steps.site===2&&w.groups[2].scores.site===undefined);no(/Pick a step/,T1,'review',{cls:A,site:3,step:'constructor',state:'ok'});no(/Only teachers/,'a2@s.org','review',{cls:A,site:3,step:'site',state:'ok'});no(/not found on your list/,T2,'review',{cls:A,site:3,step:'site',state:'ok'});
 /* moving and removing */
 ask(T1,'place',{cls:A,moves:{'a0@s.org':2}});no(/^MOVED/,'a0@s.org','save',{cls:A,site:1,patch:{'card.name':'x'}});assert.equal(ask('a0@s.org','boot').site,2);ask(T1,'dropStudents',{cls:A,emails:['a0@s.org','b0@s.org']});assert.equal(ask('a0@s.org','boot').role,'none');assert.equal(ask(T2,'classGet',{cls:B}).students.length,6);
 ask(T1,'setClass',{cls:A,removed:true});assert.equal(ask('a1@s.org','boot').role,'none');no(/^MOVED/,'a1@s.org','save',{cls:A,site:2,patch:{}});ask(T1,'setClass',{cls:A,removed:false});assert.equal(ask('a1@s.org','boot').role,'student');
 ask(ADMIN,'dropTeacher',{email:T2});assert.equal(ask(T2,'boot').role,'none');assert.equal(ask(ADMIN,'classGet',{cls:B}).teacher,ADMIN);
 assert.deepEqual(ask(ADMIN,'courseRows',{course:'g1'}),[{email:'zed@s.org',name:'Zed Q.'}]);
 /* Google is busy: say so, never start an empty Sheet, never lose work */
 const before=JSON.stringify(dataOf(A,1)),n=Object.keys(F.books).length;for(const op of['open','read','write','lock']){F.cache={};F.fail=o=>{if(o===op)throw new Error('Service Spreadsheets timed out while accessing document')};no(/^BUSY/,'a6@s.org','save',{cls:A,site:1,patch:{'card.name':'late'}});F.fail=null}F.locked=true;no(/^BUSY/,'a6@s.org','save',{cls:A,site:1,patch:{'card.name':'late'}});F.locked=false;
 assert.equal(JSON.stringify(dataOf(A,1)),before);assert.equal(Object.keys(F.books).length,n);
 /* damaged work and moved columns stop the save */
 const g=book().tabs.Groups.g,row=g.find(q=>q&&q[0]===A+'-1'),last=row.length-1,good=row[last];row[last]=good.slice(0,-4);no(/^DAMAGED/,'a6@s.org','save',{cls:A,site:1,patch:{'card.name':'x'}});assert.equal(row[last],good.slice(0,-4));assert.equal(ask(T1,'classGet',{cls:A}).groups[0].name,'(work cannot be read)');row[last]=good;
 const h=g[0].slice();g[0].reverse();no(/^SHEET/,'a6@s.org','save',{cls:A,site:1,patch:{'card.name':'x'}});g[0]=h;
 /* a Sheet made by the first version gets the new tab, and nothing else changes */
 {const T=book().tabs,was=JSON.stringify(T.Groups.g);delete T.Screens;F.props.SCHEMA='1';F.cache={};ask(T1,'setBoard',{cls:A,board:{day:2}});assert.equal(ask(T1,'screen',{cls:A}).board.day,2);assert.equal(JSON.stringify(T.Groups.g),was)}
 /* rows sorted by hand still work */
 const body=g.splice(1);body.reverse().forEach(q=>g.push(q));assert.equal(seen('a6@s.org',A,1).cities.length,6);s('a6@s.org',1,{'trade.need':'salt'});assert.equal(dataOf(A,1)['trade.need'],'salt');
 /* a year of classes: past 1000 rows, and one click still reads little */
 for(let c=0;c<20;c++)ask(ADMIN,'addClass',{cls:'cbulk'+String(c).padStart(4,'0'),name:'Bulk '+c,unit:'greece',rows:kids('k'+c+'x',55)});assert(book().tabs.Students.g.length>1100);
 ask('a6@s.org','boot');F.read=0;s('a6@s.org',1,{'card.why':'river'});const reads=F.read;assert(reads<120,'cells read by one save: '+reads);
 no(/up to 60/,ADMIN,'addStudents',{cls:'cbulk0000',rows:kids('extra',10)});
 /* ratings: one answer each, no names in the Sheet, held back until five have answered */
 {const R='crateaaaa';ask(T1,'addClass',{cls:R,name:'Rate',unit:'greece',rows:kids('r',7)});const mv={};kids('r',7).forEach((k,i)=>mv[k.email]=i%6+1);ask(T1,'place',{cls:R,moves:mv});const rt=(i,step,answer,note)=>ask('r'+i+'@s.org','rate',{cls:R,site:i%6+1,step,answer,note});
 assert.deepEqual(rt(0,'design','tools'),{design:'tools'});assert.deepEqual(rt(0,'design','idea'),{design:'idea'});rt(1,'design','tools');assert.deepEqual(ask('r0@s.org','boot').rated,{design:'idea'});assert.deepEqual(ask('r2@s.org','boot').rated,{});assert.deepEqual(rt(1,'design',''),{});
 for(let i=0;i<4;i++)rt(i,'end','4','=Note '+i);let q=ask(T1,'ratings',{cls:R})['this'];assert.deepEqual([q.students,q.steps.design,q.few,q.end,q.notes],[7,{idea:1},true,{3:4},[]]);rt(4,'end',2);rt(4,'end',5,'More time');q=ask(ADMIN,'ratings',{cls:R}).all;assert.deepEqual([q.few,q.end,q.notes.length],[false,{4:4,5:1},5]);assert(!q.notes.some(n=>/^=|FORMULA/.test(n)));
 assert(!/@|r0/.test(JSON.stringify(book().tabs.Ratings.g)));no(/one of the answers/,'r0@s.org','rate',{cls:R,site:1,step:'end',answer:'9'});no(/one of the answers/,'r0@s.org','rate',{cls:R,site:1,step:'__proto__',answer:'tools'});no(/Only students/,T1,'rate',{cls:R,site:1,step:'end',answer:'5'});no(/MOVED/,'r0@s.org','rate',{cls:A,site:1,step:'end',answer:'5'});no(/Only teachers|not found/,T2,'ratings',{cls:R});no(/Only teachers/,'r0@s.org','ratings',{cls:R})}
 /* print queue: only approved files, marks survive, changes are noticed, students cannot mark */
 {const Q='cprintaaa';ask(T1,'addClass',{cls:Q,name:'Print',unit:'westafrica',rows:kids('q',2)});ask(T1,'place',{cls:Q,moves:{'q0@s.org':1,'q1@s.org':2}});const box=[ 'box',0,0,0,20,20,10,0,0],put=p=>ask('q0@s.org','save',{cls:Q,site:1,patch:p}),list=()=>ask(T1,'prints').filter(q=>q.cls===Q);
 put({'s.a.x':box,'own.a.name':'Hall','own.a.scale':'1.5','p.k':['well',1,1,0,1,''],'print.a':['done','x','y']});assert.equal(dataOf(Q,1)['print.a'],undefined);assert.deepEqual(list(),[]);
 ask(T1,'review',{cls:Q,site:1,step:'design',state:'ok'});let q=list();assert.deepEqual([q.length,q[0].what,q[0].name,q[0].scale,q[0].state],[1,'a','Hall',1.5,'']);ask(T1,'review',{cls:Q,site:1,step:'build',state:'ok',score:9});assert.deepEqual(list().map(x=>x.what),['a','tile']);
 q=ask(T1,'setPrint',{cls:Q,site:1,what:'a',state:'printing'}).filter(x=>x.cls===Q);assert.deepEqual([q[0].state,q[0].changed],['printing',false]);put({'own.a.name':'Big hall'});assert.equal(list()[0].changed,false);put({'s.a.y':box});assert.equal(list()[0].changed,true);assert(ask('q0@s.org','load',{cls:Q}).data['print.a']);assert(!seen('q1@s.org',Q,2).cities[0].data['print.a']);
 ask(T1,'setPrint',{cls:Q,site:1,what:'a',state:''});assert.equal(list()[0].state,'');no(/Pick a file/,T1,'setPrint',{cls:Q,site:1,what:'__proto__',state:'done'});no(/Only teachers/,'q0@s.org','prints');assert(ask(ADMIN,'prints').some(x=>x.cls===Q));assert.equal(typeof ask(T1,'peers',{cls:Q,site:1}).cities[0].hide,'boolean');assert(!('hide' in seen('q1@s.org',Q,2).cities[0]))}
 /* backups */
 const made=()=>Object.values(F.books).filter(b=>/backup/.test(b.name)).length;assert.equal(ask(T1,'backupTick').made,true);assert.equal(ask(ADMIN,'backupTick').made,false);assert.equal(made(),1);F.props.LAST_BACKUP=String(Date.now()-864e5);F.fail=o=>{if(o==='copy')throw new Error('x')};assert.equal(ask(T1,'backupTick').made,false);F.fail=null;assert.equal(ask(T1,'backupTick').made,true);assert.equal(ask(ADMIN,'backup').backups.length,3);
 console.log('server ok, '+reads+' cells read by one save')}
