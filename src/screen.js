/* The class screen: the page a teacher puts on the projector. No student names, emails or help notes appear on it. */
const WALL={data:null,shown:{},seen:null,gone:{},timer:0,said:'',sound:true};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const clockTime=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
/* What the clock shows. An end time from more than 3 hours ago is forgotten. */
const clockState=(b,now)=>{const left=(b.ends||0)-now;return!b.ends||left<-3*36e5?'none':left<=0?'over':left<=3e5?'warn':'counting'};
const countdown=ms=>{const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s/60)%60,p=n=>String(n).padStart(2,'0');return h?h+':'+p(m)+':'+p(s%60):m+':'+p(s%60)};
/* A day counts as taught once its timer has run. The first visit on a later date moves to the next day. */
const nextDay=(b,unit,date)=>b.ran&&b.ran<date?{day:Math.min(PLAN[unit].length,(b.day||1)+1),ran:'',mission:'',question:'',ends:0,start:0}:null;
const dayOf=b=>Math.max(1,Math.min(PLAN[WALL.data.unit].length,b.day||1));

let audio=null;
const tone=(f,at,len,vol)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+at;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+len)};
const ring=kind=>{if(!WALL.sound)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();audio.resume();(kind==='help'?[[659,0],[523,.35],[659,1],[523,1.35]]:[[784,0],[1047,.25]]).forEach(([f,t])=>tone(f,t,.9,.25));WALL.rang=kind}catch(e){}};

/* Fills a part only when its words changed, so a time someone is typing stays put */
const put=(id,html)=>{if(WALL.shown[id]!==html&&$(id)){WALL.shown[id]=html;$(id).innerHTML=html}};
const drawClock=()=>{const d=WALL.data;if(!d||T.view!=='screen'||!$('sclock'))return;const b=d.board,now=Date.now(),s=clockState(b,now),mins=[10,15,20,30,45].map(n=>'<button data-t="timer" data-min="'+n+'">'+n+' min</button>').join('');
 const form='<form id="endsForm" class="row"><label for="endsAt">Class ends at</label><input type="time" id="endsAt" required><button class="go">Start</button></form><div class="row">'+mins+'</div>';
 $('sclock').className='box '+(s==='over'?'ended':s);put('sclock',s==='none'?'<h2>Time now</h2><div class="big" id="ticks"></div>'+form:s==='over'?'<h2>Class is over</h2><p>Check that your screen says Saved.</p>'+form:
  '<h2>Time left in class</h2><div class="big" id="ticks"></div><p>Class ends at '+clockTime(b.ends)+'</p>'+(s==='warn'?'<p><b>Finish up. Check that your screen says Saved.</b></p>':'')+'<div class="row"><button data-t="moreTime">Add 5 min</button><button data-t="clearTime">Clear</button></div>');
 const e=$('ticks');if(e){const v=s==='none'?clockTime(now):countdown(b.ends-now);if(e.textContent!==v)e.textContent=v}
 if(WALL.said&&WALL.said!==s&&(s==='warn'||s==='over')){ring('time');$('sayState').textContent=s==='warn'?'5 minutes left':'Class is over'}WALL.said=s};
/* Longer words get smaller type */
const lead=t=>'<p class="lead'+(t.length>110?' tiny':t.length>62?' mid':'')+'">'+esc(t)+'</p>';
const ago=t=>{const m=Math.floor((Date.now()-new Date(t))/60000);return m<1?'just now':m+' min'};
const drawScreen=()=>{const d=WALL.data;if(!d||T.view!=='screen')return;const b=d.board,day=dayOf(b),plan=PLAN[d.unit][day-1],steps=STEPS(d.unit),help=d.groups.filter(g=>g.help&&WALL.gone[g.site]!==g.help.at).sort((x,y)=>x.help.at<y.help.at?-1:1);
 put('sday','<button data-t="day" data-d="-1" aria-label="Day before"'+(day<2?' disabled':'')+'>‹</button><b>Day '+day+' of '+PLAN[d.unit].length+'</b><button data-t="day" data-d="1" aria-label="Next day"'+(day>=PLAN[d.unit].length?' disabled':'')+'>›</button>');
 put('smission','<h2>Today’s mission</h2>'+lead(b.mission||plan[1]));put('squestion','<h2>Talk about it</h2>'+lead(b.question||plan[2]));
 put('sgroups','<table class="grid"><thead><tr><th scope="col">Group</th>'+steps.map(([k,t])=>'<th scope="col"'+(k===plan[0]?' class="now"':'')+'>'+t+'</th>').join('')+'</tr></thead><tbody>'+d.groups.map(g=>'<tr><th scope="row">'+esc(g.name)+'</th>'+steps.map(([k])=>'<td class="s'+(g.steps[k]||0)+'"><i></i><span>'+STATE[g.steps[k]||0]+'</span></td>').join('')+'</tr>').join('')+'</tbody></table>');
 put('shelp',help.length?'<h2>Needs help</h2><ul>'+help.map(g=>'<li><span><b>'+esc(g.name)+'</b><br>'+stepName(d.unit,g.help.step)+', '+ago(g.help.at)+'</span><button class="go" data-t="helped" data-site="'+g.site+'" data-at="'+esc(g.help.at)+'">Helped</button></li>').join('')+'</ul>':'');$('shelp').hidden=!help.length;
 put('swins','<h2>Recent wins</h2>'+(d.wins.length?'<ul>'+d.wins.slice(0,help.length?Math.max(1,5-help.length):6).map(w=>'<li><span><b>'+esc(w.name)+'</b> '+stepName(d.unit,w.step).toLowerCase()+(w.ok?' approved':' turned in')+'</span></li>').join('')+'</ul>':'<p>The first one will show up here.</p>'));
 const keys=help.map(g=>g.site+g.help.at);if(WALL.seen&&keys.some(k=>!WALL.seen.includes(k))){ring('help');const e=$('shelp');e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash');$('sayState').textContent='A group needs help'}WALL.seen=keys;drawClock()};
const useScreen=r=>{if(T.view!=='screen'||!T.cls||r.id!==T.cls.id)return;WALL.data=r;$('offline').hidden=true;drawScreen()};
const openScreen=async()=>{T.view='screen';clearInterval(WALL.timer);Object.assign(WALL,{data:null,shown:{},seen:null,gone:{},said:''});const c=T.cls;$('top').hidden=true;$('main').innerHTML='<div class="screen"><div class="wall"><header><h1>'+esc(c.name)+'</h1><div id="sday" class="row"></div><div class="row tools2"><button data-t="sound" id="soundBtn">'+(WALL.sound?'Sound on':'Sound off')+'</button><button data-t="words">Change words</button><button data-t="wallMap">Map</button><button data-t="full">Full screen</button><button data-t="leave">Exit</button></div></header><p id="offline" hidden>The app cannot connect right now. Trying again.</p><div class="cols"><div class="left"><section id="sclock" class="box"></section><section id="smission" class="box"></section><section id="squestion" class="box"></section></div><section id="sgroups"></section><div class="right"><section id="shelp" class="box" hidden></section><section id="swins" class="box"></section></div></div><div id="sayState" class="hush" role="status"></div></div></div><dialog id="wordsBox"></dialog>';
 try{const r=await api('screen',{cls:c.id});if(T.view!=='screen')return;useScreen(r);const move=nextDay(r.board,r.unit,today());if(move)setBoard(move)}catch(e){if(T.view==='screen'){toast(plainly(e));$('offline').hidden=false}}
 WALL.timer=setInterval(drawClock,1000)};
/* Draws first and saves after, so the timer starts the moment the teacher taps */
const setBoard=o=>{if(!WALL.data)return;const id=WALL.data.id;WALL.data.board={...WALL.data.board,...o};drawScreen();api('setBoard',{cls:id,board:o}).then(useScreen,e=>{toast(plainly(e));api('screen',{cls:id}).then(useScreen,()=>{})})};
const startTimer=ends=>setBoard({ends,start:Date.now(),ran:today(),day:dayOf(WALL.data.board)});
const closeScreen=()=>{clearInterval(WALL.timer);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});T.view='progress';TEACH.open({id:T.cls.id})};
const pollTeacher=async()=>{if(document.hidden||!T.cls||S.id)return;const id=T.cls.id,v=T.view;try{if(v==='screen'){if(!callsWaiting('setBoard')&&!callsWaiting('helped'))useScreen(await api('screen',{cls:id}))}else if(v==='progress'||v==='grades'){const r=await api('classGet',{cls:id});if(T.view===v&&T.cls&&T.cls.id===id&&!S.id&&JSON.stringify(r)!==JSON.stringify(T.cls))useClass(r)}}catch(e){if(v==='screen'&&$('offline'))$('offline').hidden=false}};
setInterval(pollTeacher,10000);
document.addEventListener('submit',e=>{if(e.target.id==='endsForm'){e.preventDefault();const[h,m]=$('endsAt').value.split(':').map(Number),t=new Date();t.setHours(h,m,0,0);if(t<=Date.now()){toast('That time has passed. Pick a later time.');return}startTimer(+t)}
 if(e.target.id==='wordsForm'){e.preventDefault();setBoard({mission:$('wm').value.trim(),question:$('wq').value.trim()});$('wordsBox').close()}});
Object.assign(TEACH,{screen:openScreen,leave:closeScreen,timer:d=>startTimer(Date.now()+d.min*6e4),moreTime:()=>setBoard({ends:Math.max(WALL.data.board.ends,Date.now())+3e5}),clearTime:()=>setBoard({ends:0,start:0}),
 day:d=>setBoard({day:dayOf(WALL.data.board)+ +d.d,ran:'',mission:'',question:''}),
 helped(d){WALL.gone[d.site]=d.at;if(T.view==='screen')drawScreen();else{const g=T.cls.groups.find(g=>g.site===+d.site);g.help=null;classPage()}api('helped',{cls:T.cls.id,site:+d.site,at:d.at}).then(useScreen,e=>{delete WALL.gone[d.site];toast(plainly(e));if(T.view==='screen')drawScreen();else TEACH.open({id:T.cls.id})})},
 sound(d,b){WALL.sound=!WALL.sound;b.textContent=WALL.sound?'Sound on':'Sound off';if(WALL.sound)ring('help')},
 full(){const e=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else(e.requestFullscreen?e.requestFullscreen():Promise.reject()).catch(()=>toast('Press F11, or the full screen key on a Chromebook.'))},
 words(){if(!WALL.data)return;const b=WALL.data.board,p=PLAN[WALL.data.unit][dayOf(b)-1];$('wordsBox').innerHTML='<form id="wordsForm" class="form"><h2>Change today’s words</h2><div><label for="wm">Mission</label><textarea id="wm" maxlength="160" placeholder="'+esc(p[1])+'">'+esc(b.mission||'')+'</textarea></div><div><label for="wq">Question</label><textarea id="wq" maxlength="160" placeholder="'+esc(p[2])+'">'+esc(b.question||'')+'</textarea></div><p class="soft">Leave a box empty to use the unit plan. Your words last until the next day of the unit.</p><div class="row"><button class="go">Save</button><button type="button" data-t="closeWords">Cancel</button></div></form>';$('wordsBox').showModal()},closeWords:()=>$('wordsBox').close()});
