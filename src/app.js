/* The student screens. All text from students goes through esc() before it joins any HTML. */
const $=i=>document.getElementById(i);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const S={id:'',look:false,unit:'westafrica',site:1,cls:'',data:{},peers:{},real:null,tab:'site',sel:null,tool:null,pick:1,undo:[],plan:'a'};
const TABS=()=>[['site',U().named?'Our city':'Our site'],['card',U().word==='town'?'Town card':'City card'],['design','Design'],['build','Build'],...(U().named?[]:[['trade','Trade']]),['map','Class map']].map(([k,t],i)=>[k,(i+1)+'. '+t]);
const U=()=>UNITS[S.unit],here=()=>siteOf(S.unit,S.site),get=k=>S.data[k]||'';
const three=can3D();

/* ---------- Talking to the server ---------- */
const real=()=>typeof google!=='undefined'&&google.script&&google.script.run;
const BUSY=/^BUSY|simultaneous|too many|invoked/i;
/* Google allows about 30 requests at once for a whole school day of classes, so each browser sends one at a time,
   shares a request that is already waiting, and waits longer after each busy answer. */
let line=Promise.resolve();const waits={},ahead={};
const callsWaiting=m=>ahead[m]||0;
const raw=(m,a)=>real()?new Promise((ok,no)=>google.script.run.withSuccessHandler(ok).withFailureHandler(no).api(m,a)):window.DEMO(m,a);
const attempt=async(m,a,n)=>{let e;try{const r=JSON.parse(await raw(m,a));if(r.ok)return r.data;e=new Error(r.error)}catch(x){e=new Error(x&&x.message||'OFFLINE')}
 if(!BUSY.test(e.message))throw e;if(n>=5)throw new Error('BUSY');status('Busy, trying again',true);await new Promise(ok=>setTimeout(ok,(1200*Math.pow(1.8,n)+Math.random()*1500)*(window.HURRY||1)));return attempt(m,a,n+1)};
const api=(m,args)=>{const a=JSON.stringify(args||{}),k=m+a;if(waits[k])return waits[k];ahead[m]=callsWaiting(m)+1;const p=line.then(()=>{delete waits[k];return attempt(m,a,0)});waits[k]=p;const end=()=>{ahead[m]--};p.then(end,end);line=p.then(()=>{},()=>{});return p};
/* What went wrong, in words for the person using the app */
const plainly=e=>{const m=String(e&&e.message||'');return/^BUSY/.test(m)?'The app is very busy. Your saved work is safe. Try again in a minute.':/^SIGNIN/.test(m)?'Sign in with your school Google account, then reload this page.':/^NOTREADY/.test(m)?'City State is not set up yet. The teacher who installed it needs to open it first.':/^(OFFLINE|NetworkError|net)/i.test(m)||!m?'The app could not connect. Check the internet and try again.':m.replace(/^(SHEET|DAMAGED): /,'')};
let waiting={},sending=false,timer=0;
const status=(t,bad)=>{$('saved').textContent=t;$('saved').classList.toggle('bad',!!bad)};
const queue=()=>{if(S.look){waiting={};return}clearTimeout(timer);status('Saving');timer=setTimeout(send,900)};
/* o: field -> value; null or '' removes. Only changed fields are sent, so partners can work at once. */
const change=(o,keepUndo=true)=>{if(keepUndo){const old={};Object.keys(o).forEach(k=>old[k]=k in S.data?S.data[k]:null);S.undo.push(old);if(S.undo.length>60)S.undo.shift()}
 Object.keys(o).forEach(k=>{const v=o[k]===''||o[k]==null?null:o[k];if(v===null)delete S.data[k];else S.data[k]=v;waiting[k]=v});queue()};
const send=async()=>{if(sending||!Object.keys(waiting).length)return;const now=waiting,id=S.id,site=S.site;waiting={};sending=true;
 try{const r=await api('save',{cls:id,site,patch:now});S.data={...r.data};Object.keys(waiting).forEach(k=>{if(waiting[k]===null)delete S.data[k];else S.data[k]=waiting[k]});if(!Object.keys(waiting).length)status('Saved');refresh()}
 catch(e){if(/FULL/.test(e&&e.message)){toast('Your city is full. Remove a piece before you add another.');try{S.data=(await api('load',{cls:S.id,site:S.site})).data;S.undo=[];status('Saved');refresh()}catch(x){status('Not saved',true)}}
  else if(/^MOVED/.test(e.message)){sending=false;waiting={};moved();return}else if(/^(DAMAGED|SHEET)/.test(e.message)){waiting={...now,...waiting};status('Not saved',true);toast(plainly(e));clearTimeout(timer);timer=setTimeout(send,60000)}
  else{waiting={...now,...waiting};status('Not saved yet, trying again',true);clearTimeout(timer);timer=setTimeout(send,4000)}}
 sending=false;if(Object.keys(waiting).length&&!$('saved').classList.contains('bad'))queue()};
const idle=()=>!sending&&!Object.keys(waiting).length&&!(tile&&tile.busy())&&!(shop&&shop.busy());
const getPeers=async()=>{try{const r=await api('peers',{cls:S.id,site:S.site});S.peers={};r.cities.forEach(c=>S.peers[c.site]=c.data);S.real=r.real;if(S.tab==='trade'||S.tab==='map')refresh()}catch(e){}};
const poll=async()=>{if(!S.id||S.look||document.hidden)return;if(S.tab==='trade'||S.tab==='map')getPeers();
 if(idle())try{const id=S.id,r=await api('load',{cls:id,site:S.site});if(S.id===id&&idle()&&JSON.stringify(r.data)!==JSON.stringify(S.data)){S.data=r.data;refresh()}}catch(e){if(/^MOVED/.test(e.message))moved()}};
setInterval(poll,15000);
/* The teacher put this student in another group. Unsaved words must not go into the new group's work. */
const moved=()=>{S.id='';toast('Your teacher changed your group.');start()};
addEventListener('beforeunload',e=>{if(S.id&&!S.look&&!idle()){send();e.preventDefault();e.returnValue=''}});
let tt=0;const toast=t=>{$('toast').textContent=t;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,4500)};

/* ---------- Building blocks for forms ---------- */
const field=(k,label,help,area)=>'<div><label for="'+k+'">'+label+(help?'<small>'+help+'</small>':'')+'</label>'+(area?'<textarea id="'+k+'" data-k="'+k+'" maxlength="300">'+esc(get(k))+'</textarea>':'<input id="'+k+'" data-k="'+k+'" maxlength="'+(k==='card.name'?24:300)+'" value="'+esc(get(k))+'">')+'</div>';
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.k;if(k){change({[k]:e.target.value},false);live()}
 if(e.target.id==='note'&&S.sel&&S.data[S.sel]){const p=S.data[S.sel].slice();p[5]=e.target.value;change({[S.sel]:p},false);checks()}});
const cityName=(n,d)=>(d&&d['card.name'])||siteOf(S.unit,n).real||'Site '+n;
const mine=()=>({...S.peers,[S.site]:S.data});
let tile=null,shop=null,maps={},view=null;
const no3d='<div class="no3d"><p>This browser cannot draw 3D. Your writing still saves, so build on a partner’s Chromebook.</p></div>';
const getTile=()=>three?tile||(tile=makeTile({place,move,pick,canal,done})):null;
const getShop=()=>three?shop||(shop=makeShop({place:setShape,move,pick,done})):null;
const getMap=()=>three?maps[S.unit]||(maps[S.unit]=makeMap(S.unit,n=>{if(S.tab==='map'){S.pick=n;refresh()}else if(T.view==='map'){SHOW.tour=0;showCity(n)}})):null;

/* ---------- Screens ---------- */
const SCREENS={
site:{draw(){const s=here();$('main').innerHTML='<div class="split"><div class="stage" id="pic"></div><div class="side"><div class="pair" id="place"><h1>'+(s.real||'Site '+S.site)+'</h1><p>'+s.where+(s.real?'. '+s.who+' people, '+s.when+', in '+s.today+' today.':' in '+U().place+'. No one has built here yet.')+'</p></div>'+(s.read?'<details open><summary>Read about '+s.real+'</summary><p id="reading">'+s.read+'</p><div class="row">'+listen('#reading')+'</div></details>':'')+'<div class="pair" id="clues"><h3>Clues about your land</h3><ul>'+s.clues.map(c=>'<li>'+c+'</li>').join('')+'</ul><div class="row">'+listen('#place,#clues')+'</div></div>'+
  [['s1','Strength 1','Something here that will help a city grow.'],['s2','Strength 2','Pick a different kind of help, such as food, water, trade or safety.'],['p',s.read?'Their biggest problem':'Our biggest problem',s.read?'Something people here had to solve.':'Something your '+(U().word||'city')+' will have to solve.']].map(([k,t,h])=>'<fieldset><legend>'+t+'</legend>'+field('report.'+k,'What is it?',h)+field('report.'+k+'e','How do you know?',s.read?'Use the reading, another source or the map.':'Use a clue or something you see on the map.',1)+'</fieldset>').join('')+'<div><button class="go" data-tab="card">Next: '+(U().word==='town'?'town':'city')+' card</button></div></div></div>';
  const m=getMap();if(m){$('pic').append(m.el);m.goTo(S.site)}else $('pic').innerHTML=no3d},
 live(){const m=getMap();if(m)m.set({cities:{},plain:true,sel:S.site,mine:S.site})}},
card:{draw(){if(U().named){research();return}const u=U(),[fk,fl,fh]=u.fourth,two=u.law.length>1;$('main').innerHTML='<div class="split"><div class="side"><div class="pair"><h1>'+(u.word==='town'?'Town':'City')+' card</h1><p class="soft">This is what the class reads when they visit you on the map.</p></div>'+
  field('card.name',u.word==='town'?'Town name':'City name','Make up your own. Do not use a real place.')+
  '<div><label for="card.rule">Who rules?<small id="ruleHelp"></small></label><select id="card.rule" data-k="card.rule"><option value="">Choose one</option>'+u.rules.map(r=>'<option value="'+r[0]+'">'+r[0]+'</option>').join('')+'</select></div>'+field('card.why','Why does that fit your '+(u.word||'city')+'?','',1)+field('card.'+fk,fl,fh,true)+
  '<fieldset><legend>'+(u.lawTitle||'Three laws')+'</legend><p class="soft">'+u.lawHelp+'</p>'+[1,2,3].map(i=>two?'<div class="two">'+field('card.l'+i+'a',u.law[0])+field('card.l'+i+'b',u.law[1])+'</div>':field('card.l'+i+'a',u.law[0]+' '+i)).join('')+'</fieldset>'+
  '<fieldset><legend>How the land shaped your '+(u.word||'city')+'</legend><p class="soft">Name two choices you made because of your land.</p>'+[1,2].map(i=>'<div class="two">'+field('card.b'+i+'a','Because our land')+field('card.b'+i+'b','we')+'</div>').join('')+'</fieldset>'+
  field('card.quote','One sentence for visitors','What should they notice first?',1)+'<div><button class="go" data-tab="design">Next: design in 3D</button></div></div><div class="card" id="paper"></div></div>'},
 live(){if(!U().named){const r=U().rules.find(q=>q[0]===get('card.rule'));$('ruleHelp').textContent=r?r[1]:'Pick the kind of ruler or rulers your city has.';$('card.rule').value=get('card.rule')}$('paper').innerHTML='<div class="paper">'+paper(S.site,S.data,true)+'</div>'}},
design:{draw(){$('main').innerHTML='<div class="build"><div id="shelf" role="toolbar" aria-label="Shapes" aria-orientation="vertical"></div><div class="stage" id="pic"><div id="tip"></div></div><div id="panel"></div></div>';
  const t=getShop();if(!t){$('pic').innerHTML=no3d;return}$('pic').prepend(t.el);t.cv.tabIndex=0;t.cv.setAttribute('aria-label','Your design. Arrow keys move the shape you picked. Page up and page down lift and lower it.');t.cv.onkeydown=keys;
  const im=pictures('basic',Object.keys(BASIC),s=>[shapePart({t:s,x:0,y:0,z:0,rot:0,col:3,w:BASIC[s].size[0],d:BASIC[s].size[1],h:BASIC[s].size[2]},.1)]);$('shelf').innerHTML=Object.keys(BASIC).map(s=>'<button type="button" data-tool="'+s+'"><img alt="" src="'+im[s]+'">'+BASIC[s].n+'</button>').join('')},
 live(){show();const a=document.activeElement;if(a&&$('panel').contains(a)&&/INPUT|SELECT/.test(a.tagName))prints();else panel()}},
build:{draw(){$('main').innerHTML='<div class="build"><div id="shelf" role="toolbar" aria-label="Pieces" aria-orientation="vertical"></div><div class="stage" id="pic"><div id="tip"></div></div><div id="panel"></div></div>';
  const t=getTile();if(!t){$('pic').innerHTML=no3d;return}$('pic').prepend(t.el);t.cv.tabIndex=0;t.cv.setAttribute('aria-label','Your city tile. Arrow keys move the piece you picked.');t.cv.onkeydown=keys;
  const set=shelfFor(S.unit,S.site),im=pictures(S.unit+S.site,set,t=>t==='ring'?pieceShape({t,x:0,z:0,rot:6,size:1},'greece',2,{}):SHAPES[t]()),ours=Object.keys(OWN).filter(t=>shapeList(S.data,OWN[t]).length);if(ours.length)Object.assign(im,pictures('',ours,t=>pieceShape({t},S.unit,S.site,S.data)));$('shelf').innerHTML=ours.concat(set).map(p=>'<button type="button" data-tool="'+p+'"><img alt="" src="'+im[p]+'">'+esc(pieceName(p,S.data))+'</button>').join('')+(ours.length?'':'<p class="soft">Structures you make in Design show up here too.</p>')},
 live(){show();if(!(document.activeElement&&document.activeElement.id==='note'))panel();else checks()}},
trade:{draw(){const n=U().deal3?3:2;$('main').innerHTML='<div class="board"><div class="col"><div class="pair"><h1>Trade</h1><p>No place has everything. Find a neighbor who needs what you have.</p></div>'+field('trade.have','What we have extra')+field('trade.need','What we need')+
  Array.from({length:n},(_,i)=>{const w=i===2?U().deal3:{title:'Deal '+(i+1),help:'Both cities should gain something.',give:'We give',get:'We get'},k='deal.'+i;return '<fieldset><legend>'+w.title+'</legend><p class="soft">'+w.help+'</p><div><label for="'+k+'.to">With</label><select id="'+k+'.to" data-k="'+k+'.to"></select></div><div class="two">'+field(k+'.give',w.give)+field(k+'.get',w.get)+'</div><p id="st'+i+'"></p></fieldset>'}).join('')+
  '</div><div class="col"><div class="pair" id="asks"></div><div id="stands" class="pair"></div></div></div>'},
 live(){const all=mine(),n=U().deal3?3:2;
  for(let i=0;i<n;i++){const s=$('deal.'+i+'.to');if(document.activeElement!==s){s.innerHTML='<option value="">Choose a city</option>'+[1,2,3,4,5,6].filter(q=>q!==S.site).map(q=>'<option value="'+q+'">'+esc(cityName(q,all[q]))+'</option>').join('');s.value=get('deal.'+i+'.to')}
   const d=dealOf(S.data,i),e=$('st'+i),ok=d&&agreed(S.site,i,d);e.className=ok?'yes':'soft';e.textContent=!d?'':ok?cityName(d.to,all[d.to])+' agreed.':'Waiting for '+cityName(d.to,all[d.to])+' to agree. Go talk to them.'}
  const asks=[];Object.keys(S.peers).forEach(q=>{if(+q!==S.site)[0,1,2].forEach(i=>{const d=dealOf(S.peers[q],i);if(d&&+d.to===S.site)asks.push([+q,i,d])})});
  $('asks').innerHTML='<h2>Offers for you</h2>'+(asks.length?asks.map(([q,i,d])=>{const ok=agreed(q,i,d);return '<div class="offer"><h3>'+esc(cityName(q,all[q]))+(i===2?': '+U().deal3.title.toLowerCase():'')+'</h3><p>'+(i===2?'They promise: ':'You get: ')+esc(d.give)+'</p><p>'+(i===2?'You promise: ':'You give: ')+esc(d.get)+'</p><div class="row">'+(ok?'<span class="yes">You agreed</span><button data-no="'+q+'.'+i+'">Take it back</button>':'<button class="go" data-yes="'+q+'.'+i+'">Agree</button>')+'</div></div>'}).join(''):'<p class="soft">No offers yet. They show up here when another group picks your city.</p>');
  $('stands').innerHTML='<h2>What other cities have</h2>'+[1,2,3,4,5,6].filter(q=>q!==S.site).map(q=>{const d=all[q]||{};return '<div class="stand"><h3>'+esc(cityName(q,d))+'</h3><p><b>Has</b> '+(esc(d['trade.have'])||'<span class="blank">nothing listed yet</span>')+'</p><p><b>Needs</b> '+(esc(d['trade.need'])||'<span class="blank">nothing listed yet</span>')+'</p></div>'}).join('')}},
map:{draw(){$('main').innerHTML='<div class="split" style="grid-template-columns:minmax(0,1fr) 370px"><div class="stage" id="pic"></div><div class="side"><div id="rateBox"></div><div id="visit" aria-live="polite"></div></div></div>';if(innerWidth<=760)$('main').firstChild.style.gridTemplateColumns='minmax(0,1fr)';const m=getMap();if(m){$('pic').append(m.el);m.goTo(0)}else $('pic').innerHTML=no3d},
 live(){const all=mine(),deals=[];[1,2,3,4,5,6].forEach(a=>[0,1,2].forEach(i=>{const d=dealOf(all[a]||{},i);if(d&&agreed(a,i,d))deals.push([a,+d.to])}));const m=getMap();if(m)m.set({cities:all,sel:S.pick,mine:S.site,deals});
  const n=S.pick,d=all[n]||{},L=pieceList(d).filter(p=>p.note.trim()),D=deals.filter(q=>q.includes(n)).map(q=>cityName(q[0]===n?q[1]:q[0],all[q[0]===n?q[1]:q[0]]));
  drawRate();$('visit').innerHTML='<div class="row">'+listen('#visit')+'</div>'+paper(n,d)+(L.length?'<div class="pair"><h3>Why they built it here</h3>'+L.map(p=>'<p><b>'+esc(pieceName(p.t,d))+'.</b> '+esc(p.note)+'</p>').join('')+'</div>':'')+(D.length?'<p><b>Trades with</b> '+esc([...new Set(D)].join(', '))+'</p>':'')+
   (U().named?timeline(n):'')+(U().named?'':S.real?'<div class="offer" style="background:var(--tint)"><h3>The real '+(U().word||'city')+' that grew here</h3><p>'+esc(S.real[n-1])+'</p><p><b>Compare.</b> What did this group choose that the real place also had? What does the model leave out?</p></div>':'<p class="soft">A real '+(U().word||'city')+' once stood on this site. Your teacher will show you which one at the end.</p>')}}
};
/* The Americas unit: students report on a real society, so the card is about evidence, not choices */
const research=()=>{const s=here();$('main').innerHTML='<div class="split"><div class="side"><div class="pair"><h1>City card</h1><p class="soft">This is what the class reads when they visit '+s.real+' on the map. Write it from your research.</p></div>'+
 field('card.values','What did people here care about?','What does the city itself show? Think about what they built biggest, and who it was for.',1)+field('card.know','How do we know?','Name a building, an object or a source that shows it.',1)+
 '<fieldset><legend>How the land shaped the city</legend>'+[1,2].map(i=>'<div class="two">'+field('card.b'+i+'a','Because the land')+field('card.b'+i+'b','people')+'</div>').join('')+'</fieldset>'+
 field('card.modern','What does this society give the world today?','An idea, a food, a building method, or people who still carry it on.',1)+field('card.quote','One sentence for visitors','What should they notice first on your tile?',1)+'<div><button class="go" data-tab="design">Next: design in 3D</button></div></div><div class="card" id="paper"></div></div>'};
const year=y=>y<0?-y+' BCE':y+' CE';
/* All six societies on one scale, from 1500 BCE to 900 CE */
const timeline=n=>'<div class="pair"><h3>When people lived here</h3><div class="time">'+U().sites.map((s,i)=>'<div class="'+(i+1===n?'on':'')+'"><span>'+s.real+'</span><i><b style="left:'+(s.start+1500)/24+'%;width:'+(s.end-s.start)/24+'%"></b></i></div>').join('')+'<div class="scale"><span></span><i><em style="left:0">1500 BCE</em><em style="left:62.5%">1 CE</em></i></div></div></div>';
const realPaper=(n,d,own)=>{const s=siteOf(S.unit,n),v=k=>esc(d['card.'+k]||''),stop=t=>t.replace(/([^.!?…])$/,'$1.'),row=(t,x)=>x||own?'<div><dt>'+t+'</dt><dd>'+(x||'<span class="blank">Not written yet</span>')+'</dd></div>':'',land=[1,2].filter(i=>v('b'+i+'a')).map(i=>'<p>'+stop('Because the land '+v('b'+i+'a')+', people '+(v('b'+i+'b')||'…'))+'</p>').join('');
 return '<div class="pair"><h2>'+s.real+'</h2><p class="soft">'+s.who+', '+s.when+'. '+s.where+', in '+s.today+' today.</p></div>'+(v('quote')?'<blockquote>“'+v('quote')+'”</blockquote>':'')+'<dl>'+row('What people cared about',v('values'))+row('How we know',v('know'))+row('How the land shaped it',land)+row('What it gives the world today',v('modern'))+'</dl>'+(own||v('values')||pieceList(d).length?'':'<p class="soft">This group has not shared its city yet.</p>')};
const paper=(n,d,own)=>{if(U().named)return realPaper(n,d,own);const u=U(),v=k=>d['card.'+k]||'',blank=t=>own?'<span class="blank">'+t+'</span>':'',row=(t,x)=>x?'<div><dt>'+t+'</dt><dd>'+x+'</dd></div>':'',two=u.law.length>1,
 laws=[1,2,3].filter(i=>v('l'+i+'a')).map(i=>'<p>'+(two?'If a person '+esc(v('l'+i+'a'))+', then '+esc(v('l'+i+'b')||'…'):esc(v('l'+i+'a'))).replace(/([^.!?…])$/,'$1.')+'</p>').join(''),
 land=[1,2].filter(i=>v('b'+i+'a')).map(i=>'<p>'+('Because our land '+esc(v('b'+i+'a'))+', we '+esc(v('b'+i+'b')||'…')).replace(/([^.!?…])$/,'$1.')+'</p>').join(''),[fk]=u.fourth;
 return '<div class="pair"><h2>'+(esc(v('name'))||(own?blank('Your '+(u.word||'city')+' name'):'Site '+n))+'</h2><p class="soft">Site '+n+'. '+siteOf(S.unit,n).where+'</p></div>'+(v('quote')?'<blockquote>“'+esc(v('quote'))+'”</blockquote>':'')+
 '<dl>'+row('Who rules',v('rule')?esc(v('rule'))+(v('why')?'. '+esc(v('why')):''):blank('Not chosen yet'))+row(fk==='people'?'Who lives and visits here':'Who can vote',esc(v(fk))||blank('Not written yet'))+row('How the land shaped it',land||blank('Not written yet'))+row(u.law[0]+'s',laws||blank('Not written yet'))+row('Has extra',esc(d['trade.have']))+row('Needs',esc(d['trade.need']))+'</dl>'+(!own&&!v('name')&&!pieceList(d).length?'<p class="soft">This group has not shared its city yet.</p>':'')};
const dealOf=(d,i)=>d&&d['deal.'+i+'.to']&&d['deal.'+i+'.give']&&d['deal.'+i+'.get']?{to:d['deal.'+i+'.to'],give:d['deal.'+i+'.give'],get:d['deal.'+i+'.get']}:null;
/* An agreement only counts for the exact words that were agreed to */
const agreed=(from,i,d)=>((mine()[d.to]||{})['ok.'+from+'.'+i])===d.give+'|'+d.get;

/* ---------- Building ---------- */
const show=()=>{if(S.tab==='design'){showShop();return}const t=getTile();if(!t)return;if(S.sel&&!S.data[S.sel])S.sel=null;t.set(S.unit,S.site,S.data,{tool:S.tool,sel:S.sel});
 document.querySelectorAll('#shelf button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===S.tool));
 $('tip').innerHTML=S.tool?'<p><b>'+esc(pieceName(S.tool,S.data))+'.</b> '+PIECES[S.tool].d+'. Click the tile to place it.</p><button data-act="stop">Done placing</button>':'<button data-act="undo"'+(S.undo.length?'':' disabled')+'>Undo</button>'+(pieceList(S.data).length?'':'<p>Pick a piece, then click your tile.'+(U().canal?' Drag the white balls to bend the '+here().way+'.':'')+'</p>')};
const checks=()=>{const L=pieceList(S.data),e=$('checks');if(!e)return;e.innerHTML=CHECKS[S.unit].map(([t,f])=>{const ok=f(L,S.data);return '<li class="'+(ok?'ok':'')+'">'+mark(ok)+'<span>'+t+'</span></li>'}).join('')};
const panel=()=>{if(S.tab==='design'){shopPanel();return}const p=S.sel&&pieceList(S.data).find(q=>q.k===S.sel);
 $('panel').innerHTML=(p?'<div class="pair"><h2>'+esc(pieceName(p.t,S.data))+'</h2><p class="soft">'+PIECES[p.t].d+'.</p></div><div class="tools"><button data-act="left">Turn left</button><button data-act="right">Turn right</button><button data-act="copy">Copy</button><button data-act="less"'+(p.size?'':' disabled')+'>Smaller</button><button data-act="more"'+(p.size<2?'':' disabled')+'>Bigger</button><button data-act="del">Remove</button></div><div><label for="note">Why here?<small>How does this fit your land?</small></label><textarea id="note" maxlength="200">'+esc(p.note)+'</textarea></div>':'<p class="soft">Click a piece on your tile to turn it, resize it or explain it. Drag to move it.</p>')+
 '<div class="pair"><h3>Your tile needs</h3><ul class="checks" id="checks"></ul></div><div class="pair"><h3>3D print</h3><p class="soft">Your whole tile, 100 mm (about 4 inches) wide.</p>'+printNews('tile')+'<div><button class="go" data-act="stl">Save print file</button></div></div>';checks()};
const newKey=()=>'p.'+Math.random().toString(36).slice(2,8);
const place=(x,z)=>{const t=S.tool;if(!t)return;if(pieceList(S.data).length>=80){toast('That is 80 pieces, the most a tile can hold.');return}
 if(t==='ring'){const old=pieceList(S.data).find(p=>p.t==='ring');if(old){S.sel=old.k;S.tool=null;refresh();toast('You already have a full wall.');return}x=z=0}
 /* Walls and gates turn to face the middle on their own */
 const rot=t==='wall'||t==='gate'?((Math.round((Math.atan2(z,x)+Math.PI/2)/TURN)%24)+24)%24:t==='ring'?6:0,k=newKey();change({[k]:[t,x,z,rot,t==='ring'?2:1,'']});S.sel=k;if(t==='ring')S.tool=null;S.tab==='build'&&SCREENS.build.live()};
let before=null;
const move=(k,x,z)=>{if(!S.data[k])return;if(!before)before={[k]:S.data[k]};const p=S.data[k].slice();p[1]=x;p[2]=z;S.data[k]=p;show()};
const canal=(i,z)=>{const k='canal.'+i;if(!before)before={[k]:k in S.data?S.data[k]:null};S.data[k]=z;show()};
const done=()=>{if(!before)return;const k=Object.keys(before)[0],v=S.data[k];if(before[k]===null)delete S.data[k];else S.data[k]=before[k];before=null;if(k.startsWith('canal')&&!v){change({[k]:.01})}else change({[k]:v});refresh()};
const pick=k=>{S.sel=k;if(k)S.tool=null;if(document.activeElement)document.activeElement.blur();show();panel()};
const edit=f=>{if(!S.sel||!S.data[S.sel])return;const p=S.data[S.sel].slice();f(p);change({[S.sel]:p});show();panel()};
const ACT={left:()=>edit(p=>p[3]=(p[3]+23)%24),right:()=>edit(p=>p[3]=(p[3]+1)%24),less:()=>edit(p=>p[4]=Math.max(0,p[4]-1)),more:()=>edit(p=>p[4]=Math.min(2,p[4]+1)),
 del(){if(S.sel){change({[S.sel]:null});S.sel=null;show();panel()}},
 copy(){const p=S.data[S.sel];if(!p||p[0]==='ring')return;if(pieceList(S.data).length>=80){toast('That is 80 pieces, the most a tile can hold.');return}const[x,z]=tile.free(p[0]),k=newKey();change({[k]:[p[0],x,z,p[3],p[4],'']});S.sel=k;show();panel()},
 undo(){const o=S.undo.pop();if(o){change(o,false);show();panel()}},stop(){S.tool=null;show()},
 stl(){saveFile(tileSTL(S.unit,S.site,S.data),(cityName(S.site,S.data)||'city')+'-site-'+S.site)}};
const keys=e=>{if(S.tab==='design'){shopKeys(e);return}const step={ArrowLeft:[-.5,0],ArrowRight:[.5,0],ArrowUp:[0,-.5],ArrowDown:[0,.5]}[e.key];
 if(step&&S.sel)edit(p=>{if(p[0]!=='ring')[p[1],p[2]]=tile.fit(p[1]+step[0],p[2]+step[1])});else if(e.key==='Delete'||e.key==='Backspace')ACT.del();else if(e.key==='r'||e.key==='R')ACT.right();
 else if(e.key==='Enter'&&S.tool)place(...(S.tool==='ring'?[0,0]:tile.free(S.tool)));else if(e.key==='Escape'){S.tool=S.sel=null;show();panel()}else if(e.key==='z'&&(e.ctrlKey||e.metaKey))ACT.undo();else return;e.preventDefault()};
/* Small pictures for the shelf. Pass a name to keep them, or '' to draw fresh ones each time. */
const shots={};const pictures=(name,list,make)=>{if(name&&shots[name])return{...shots[name]};const T=THREE,out={},r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(104,88);r.outputEncoding=T.sRGBEncoding;const sc=new T.Scene(),cam=new T.PerspectiveCamera(28,104/88,.1,99),mat=new T.MeshLambertMaterial({vertexColors:true});sc.add(new T.HemisphereLight(0xffffff,0x9a8a6a,.7));const sun=new T.DirectionalLight(0xffffff,.8);sun.position.set(-4,7,5);sc.add(sun);
 list.forEach(t=>{const g=toGeometry(bakeParts(newMesh(),make(t))),m=new T.Mesh(g,mat);g.computeBoundingSphere();const b=g.boundingSphere,d=b.radius*4.3;sc.add(m);cam.position.set(b.center.x-d*.35,b.center.y+d*.5,b.center.z+d*.8);cam.lookAt(b.center);r.render(sc,cam);out[t]=r.domElement.toDataURL();sc.remove(m);g.dispose()});
 r.dispose();if(r.forceContextLoss)r.forceContextLoss();if(name)shots[name]=out;return{...out}};

/* ---------- Designing from basic shapes ---------- */
const plans=['a','b','c','d'],parts=()=>shapeList(S.data,S.plan),picked=()=>parts().find(q=>q.k===S.sel);
const showShop=()=>{const t=getShop();if(!t)return;if(S.sel&&!S.data[S.sel])S.sel=null;t.set(parts(),{tool:S.tool,sel:S.sel});
 document.querySelectorAll('#shelf button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===S.tool));
 $('tip').innerHTML=S.tool?'<p><b>'+BASIC[S.tool].n+'.</b> Click the plate, or click on top of another shape.</p><button data-act="stop">Cancel</button>':'<button data-act="undo"'+(S.undo.length?'':' disabled')+'>Undo</button>'+(parts().length?'':'<p>Pick a shape, then click the plate. Stack shapes to make a building. Each square is 5 mm.</p>')};
const num=(i,t,lo,hi)=>'<div><label for="n'+i+'">'+t+'</label><input type="number" inputmode="numeric" id="n'+i+'" data-n="'+i+'" min="'+lo+'" max="'+hi+'" step="1" value="'+S.data[S.sel][i]+'"></div>';
const shopPanel=()=>{const q=picked(),a=S.plan,o='own.'+a,mains=shelfFor(S.unit,S.site).filter(p=>!/^(ring|field|farm|palms|olives|canoe|ship|hill|camels|crops|trees|drawing)$/.test(p));
 $('panel').innerHTML='<div class="row plans" role="group" aria-label="Which design">'+plans.map((p,i)=>'<button data-act="plan" data-plan="'+p+'" aria-pressed="'+(p===a)+'" aria-label="Design '+(i+1)+'">'+(i+1)+'</button>').join('')+'</div>'+
 (q?'<div class="pair"><h2>'+BASIC[q.t].n+'</h2><p class="soft">Sizes are in millimeters.</p></div><div class="nums">'+num(4,'Width',1,60)+num(5,'Depth',1,60)+num(6,'Height',1,80)+num(3,'Lift',0,80)+'</div><div class="tools"><button data-act="left">Turn left</button><button data-act="right">Turn right</button><button data-act="copy">Copy</button><button data-act="drop">Drop down</button><button data-act="top">Lift on top</button><button data-act="del">Remove</button></div><div class="paint" role="group" aria-label="Color">'+PAINT.map(([n,c],i)=>'<button data-act="paint" data-c="'+i+'" style="background:'+c+'" title="'+n+'" aria-label="'+n+'" aria-pressed="'+(i===q.col)+'"></button>').join('')+'</div>':
 '<div><label for="'+o+'.name">Name of this structure</label><input id="'+o+'.name" data-k="'+o+'.name" maxlength="40" value="'+esc(get(o+'.name'))+'"></div><div><label for="'+o+'.kind">What is it?</label><select id="'+o+'.kind" data-k="'+o+'.kind"><option value="">Something else</option>'+mains.map(p=>'<option value="'+p+'"'+(get(o+'.kind')===p?' selected':'')+'>'+PIECES[p].n+'</option>').join('')+'</select></div>')+
 '<div class="pair" id="prints"></div>';prints()};
const prints=()=>{const L=parts(),e=$('prints');if(!e)return;if(!L.length){e.innerHTML='<p class="soft">Pairs can work at the same time. Each pair picks its own number above.</p>';return}
 const b=extent(L),k=scaleOf(S.data,S.plan),mm=v=>Math.round(v*k),C=printChecks(L,k),good=C.every(c=>c[1]);
 e.innerHTML='<h3>Ready to print?</h3><ul class="checks">'+C.map(([t,ok,bad,help])=>'<li class="'+(ok?'ok':'')+'">'+mark(ok)+'<span>'+t+(ok?'':'<br><b>'+help+'</b>'+(bad.length?' <button class="find" data-act="find" data-find="'+bad[0].k+'">Show me</button>':''))+'</span></li>').join('')+'</ul><div class="row" role="group" aria-label="Print size">'+[1,1.5,2].map(v=>'<button data-act="scale" data-s="'+v+'" aria-pressed="'+(v===k)+'">'+v*100+'%</button>').join('')+'</div><p class="soft">Prints '+mm(b[1]-b[0])+' × '+mm(b[3]-b[2])+' × '+mm(b[5])+' mm.</p>'+printNews(S.plan)+'<div class="row"><button class="go" data-act="print">Save print file</button><button data-act="use">Put it in our city</button></div>'+(good?'':'<p class="soft">You can still save, but fix the open checks first.</p>')};
const mark=ok=>'<svg viewBox="0 0 20 20" role="img" aria-label="'+(ok?'Done':'To do')+'">'+(ok?'<path d="M3 11l5 5L17 5"/>':'<circle cx="10" cy="10" r="7.5"/>')+'</svg>';
const shapeKey=()=>'s.'+S.plan+'.'+Math.random().toString(36).slice(2,8);
const roomy=()=>parts().length<40||(toast('That is 40 shapes, the most one design can hold.'),false);
const setShape=(x,z,on)=>{const t=S.tool;if(!t||!roomy())return;const[w,d,h]=BASIC[t].size,k=shapeKey(),q={k,t,x,z,w,d,h,rot:0},y=on?restAt(q,parts(),on.y+on.h):0;change({[k]:[t,x,z,y,w,d,h,0,S.unit==='greece'?(t==='roof'?4:3):0]});S.sel=k;S.tool=null;show();panel()};
let lastCopy=null;
const SHOP={plan(d){S.plan=d.plan;S.sel=S.tool=null;show();panel()},left:()=>edit(p=>p[7]=(p[7]+23)%24),right:()=>edit(p=>p[7]=(p[7]+1)%24),paint:d=>edit(p=>p[8]=+d.c),
 drop:()=>{const q=picked();if(q)edit(p=>p[3]=restAt(q,parts(),q.y))},top:()=>{const q=picked();if(q)edit(p=>p[3]=restAt(q,parts(),999))},
 /* The second copy in a row repeats the spacing of the first, which makes a row of columns quick */
 copy(){const q=picked();if(!q||!roomy())return;const p=S.data[q.k].slice(),c=lastCopy&&lastCopy.to===q.k&&S.data[lastCopy.from],dx=c?p[1]-c[1]:reach(q)[0]*2+4,dz=c?p[2]-c[2]:0,k=shapeKey();p[1]=Math.max(-30,Math.min(30,Math.round(p[1]+dx)));p[2]=Math.max(-30,Math.min(30,Math.round(p[2]+dz)));change({[k]:p});lastCopy={from:q.k,to:k};S.sel=k;show();panel()},
 scale(d){change({['own.'+S.plan+'.scale']:+d.s===1?null:String(+d.s)});prints()},find(d){S.sel=d.find;show();panel()},print(){saveFile(shapeSTL(parts(),scaleOf(S.data,S.plan)),get('own.'+S.plan+'.name')||'design')},
 use(){const t=Object.keys(OWN).find(k=>OWN[k]===S.plan);go('build');S.tool=t;show()}};
const shopKeys=e=>{const s={ArrowLeft:[-1,0,0],ArrowRight:[1,0,0],ArrowUp:[0,-1,0],ArrowDown:[0,1,0],PageUp:[0,0,1],PageDown:[0,0,-1]}[e.key],c=v=>Math.max(-30,Math.min(30,v));
 if(s&&S.sel)edit(p=>{p[1]=c(p[1]+s[0]);p[2]=c(p[2]+s[1]);p[3]=Math.max(0,Math.min(80,p[3]+s[2]))});else if(e.key==='Delete'||e.key==='Backspace')ACT.del();else if(e.key==='r'||e.key==='R')SHOP.right();else if(e.key==='Enter'&&S.tool)setShape(0,0,parts().length?{y:0,h:999}:null);
 else if(e.key==='Escape'){S.tool=S.sel=null;show();panel()}else if(e.key==='z'&&(e.ctrlKey||e.metaKey))ACT.undo();else return;e.preventDefault()};
document.addEventListener('input',e=>{const i=e.target.dataset&&+e.target.dataset.n;if(!i||!S.sel||!S.data[S.sel]||e.target.value==='')return;const lo=+e.target.min,hi=+e.target.max,p=S.data[S.sel].slice();p[i]=Math.max(lo,Math.min(hi,Math.round(+e.target.value)||lo));change({[S.sel]:p});show();prints()});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.n&&S.sel&&S.data[S.sel])e.target.value=S.data[S.sel][+e.target.dataset.n]});
/* Hands the student a file for the 3D printer */
const saveFile=async(buf,name,mine)=>{if(!three)return;const file=name.replace(/[^\w-]+/g,'-').slice(0,mine?90:40)+'.stl';
 giveFile(new Blob([buf],{type:'model/stl'}),file,mine?'Saved '+file+'.':'Saved '+file+'. Give it to your teacher to print.')};
const giveFile=async(data,file,said)=>{if(!real()&&window.claude&&window.claude.use){const d=await window.claude.use('downloads');if(!d){toast('This demo cannot save files here. The real app can.');return}try{await d.save({filename:file,data})}catch(e){toast('The file was not saved.')}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast(said)};

/* ---------- Moving around ---------- */
const live=()=>{SCREENS[S.tab].live();desktop();drawFeedback();drawReview()};
/* Turning in a step and asking for help. Both are saved with the group's work, so everyone in the group sees them. */
const DONE_KEYS={site:/^report\./,card:/^card\./,design:/^(s|own)\./,build:/^(p|canal)\./,trade:/^(trade|deal)\./};
const desktop=()=>{const k=S.tab,t=get('turn.'+k),rv=get('rev.'+k),turn=!DONE_KEYS[k]||S.look?'':rv&&rv[0]==='ok'?'<span class="yes">Approved</span>':'<button data-act="turn" class="'+(t?'':'go')+'">'+(t?'Undo turn in':'Turn in')+'</button>',h=turn+(S.look?'':'<button data-act="stuck" aria-expanded="'+(S.asking==='stuck')+'"'+(S.data.help?' class="waits"':'')+'>'+(S.data.help?'Help is coming':'I’m stuck')+'</button><button data-act="flag" aria-expanded="'+(S.asking==='flag')+'" class="flag'+((S.rated||{})[k]?' on':'')+'">'+((S.rated||{})[k]?'Marked confusing':'Confusing?')+'</button>')+(S.talking?'<button class="go" data-act="hush">Stop</button>':PREF.speak==='on'?'<button data-act="sayPage">Read page</button>':'')+'<button data-act="aa" aria-expanded="'+(S.asking==='aa')+'" aria-label="Reading and language" title="Reading and language">Aa</button>';
 if($('acts').dataset.h!==h){$('acts').dataset.h=h;$('acts').innerHTML=h}document.querySelectorAll('#tabs [data-tab]').forEach(b=>{const k=b.dataset.tab,r=get('rev.'+k);b.classList.toggle('in',!!get('turn.'+k));b.classList.toggle('fix',!S.look&&!!r&&r[0]==='back'&&!get('turn.'+k))});
 drawBox()};
const ASKS={turn(){const k=S.tab,on=get('turn.'+k);if(!on&&!Object.keys(S.data).some(q=>DONE_KEYS[k].test(q))){toast('There is nothing to turn in yet.');return}change({['turn.'+k]:on?null:new Date().toISOString()},false);desktop();drawFeedback();if(!on)toast('Turned in. You can still make changes.')},
 ask(){change({help:[S.tab,$('askNote').value.trim(),new Date().toISOString()]},false);S.asking='';desktop()},unstuck(){change({help:null},false);S.asking='';desktop()}};
const head=()=>{const more=!S.look&&S.classes&&S.classes.length>1,mates=esc(S.mates.join(', '));$('who').innerHTML='<b>'+esc(cityName(S.site,S.data))+'</b>'+(more?'<select id="myClass" aria-label="Class">'+S.classes.map(c=>'<option value="'+c.id+'"'+(c.id===S.id?' selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select>':esc(S.cls)+(S.look||!mates?'':': '+mates));$('tabs').innerHTML=TABS().map(([k,t])=>'<button type="button" data-tab="'+k+'"'+(k===S.tab?' aria-current="page"':'')+'>'+t+'</button>').join('')};
/* After new data arrives: update boxes nobody is typing in, then the rest of the screen */
const refresh=()=>{if(!S.id)return;const a=document.activeElement;document.querySelectorAll('[data-k]').forEach(e=>{if(e!==a&&e.value!==get(e.dataset.k))e.value=get(e.dataset.k)});$('who').firstChild.textContent=cityName(S.site,S.data);live()};
const go=t=>{hush();S.tab=t;S.asking='';S.tool=S.sel=null;head();SCREENS[t].draw();live();scrollTo(0,0);if(t==='trade'||t==='map'){if(t==='map')S.pick=S.site;live();getPeers()}};
const openGroup=(r,looking,tab)=>{clearTimeout(timer);waiting={};Object.assign(S,{id:r.id,look:!!looking,unit:r.unit,site:r.site,cls:r.cls,data:r.data,mates:r.mates||[],classes:r.classes||[],pick:r.site,peers:{},real:null,undo:[],plan:'a',asking:'',rated:r.rated||{},day:r.day||0});dress();document.documentElement.dataset.unit=r.unit;$('join').hidden=true;$('top').hidden=$('main').hidden=false;banner();status(looking?'Not saving':'Saved');go(tab||'site')};
/* Teachers see a group's screens exactly as students do, but nothing they change is kept */
const banner=()=>{let b=$('looking');if(!S.look||!S.id){if(b)b.remove();return}if(!b){b=document.createElement('div');b.id='looking';$('top').before(b)}b.innerHTML='<button data-t="backToClass">Back to '+esc(S.cls)+'</button><label for="lookAt" style="margin:0">Looking at</label><select id="lookAt">'+[1,2,3,4,5,6].map(n=>'<option value="'+n+'"'+(n===S.site?' selected':'')+'>'+esc(siteOf(S.unit,n).real||'Site '+n)+'</option>').join('')+'</select><span>'+(S.mates.length?'Group: '+esc(S.mates.join(', '))+' ':'')+'</span><span>Changes you make to their work are not saved.</span>'};
document.addEventListener('change',e=>{if(e.target.id==='lookAt')look(+e.target.value,S.tab);if(e.target.id==='myClass'){const id=e.target.value;if(idle())start(id);else{send();setTimeout(()=>start(id),1500)}}});
const say=(h,p,again)=>{S.id='';dress();banner();document.documentElement.dataset.unit='westafrica';$('join').hidden=false;$('feedback').hidden=$('review').hidden=$('askBox').hidden=$('top').hidden=$('main').hidden=true;$('say').innerHTML='<h1>'+h+'</h1>'+p.map(t=>'<p>'+t+'</p>').join('')+(again?'<div class="row"><button class="go" id="again">'+again+'</button></div>':'')};
const start=async cls=>{try{const r=await api('boot',{cls});
  if(r.role==='teacher'){T.me=r;home();banner();status('');setTimeout(()=>api('backupTick').catch(()=>{}),4000)}
  else if(r.role==='student'){const p=PLAN[r.unit][r.day-1];openGroup(r,false,p&&p[0])}
  else if(r.role==='waiting')say('You are in '+esc(r.cls),['Your teacher has not put you in a group yet.'],'Check again');
  else say('You are not on a class list yet',['Show this screen to your teacher. They need to add this account:','<b>'+esc(r.email)+'</b>'],'Check again')}
 catch(e){say('City State did not open',[esc(plainly(e))],'Try again')}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(b.id==='again'){b.disabled=true;b.textContent='Checking';start();return}
 if(d.tab)go(d.tab);else if(d.tool){S.tool=S.tool===d.tool?null:d.tool;S.sel=null;show();panel();if(S.tool&&e.detail===0)(S.tab==='design'?shop:tile).cv.focus()}else if(d.act)(ASKS[d.act]||S.tab==='design'&&SHOP[d.act]||ACT[d.act])(d,b);
 else if(d.yes||d.no){const[q,i]=(d.yes||d.no).split('.'),o=dealOf(S.peers[q],i);if(o){change({['ok.'+q+'.'+i]:d.yes?o.give+'|'+o.get:null},false);live()}}});
/* A finished sample tile on the first screen */
const SAMPLE={'canal.0':-1,'canal.1':1.5,'canal.2':2.5,'p.a':['ring',0,0,6,2,''],'p.b':['mosque',-3,-4.4,0,2,''],'p.c':['market',2.4,-2.2,2,1,''],'p.d':['caravan',-2.6,4.4,0,2,''],'p.f':['palms',3.6,5.8,0,1,''],'p.g':['camels',1.4,5,2,1,''],'p.i':['well',2.2,3.6,0,1,'']};
[['court',-6.4,-1.6],['round',5.6,-4.2],['round',3.8,-5.8],['court',1,-5.8],['round',6.6,-1.8],['round',-6.6,3],['court',5.8,4.6]].forEach(([t,x,z],i)=>SAMPLE['p.h'+i]=[t,x,z,0,1,'']);
if(three)try{const t=makeTile({},true);$('joinPic').append(t.el);t.set('westafrica',1,SAMPLE)}catch(e){console.error(e)}
