/* Reading and language settings, read aloud, and what students say about the project. */

/* ---------- Settings ----------
   Kept in this browser only. They change a student's screens, never the teacher pages or the class screen. */
const PREF_CHOICES={lang:['en','pt'],size:['m','l','xl'],font:['regular','lexend','atkinson'],space:['normal','wide'],speak:['off','on'],speed:['normal','slow']};
const PREF=(()=>{let p={};try{p=JSON.parse(localStorage.getItem('citystate'))||{}}catch(e){}if(!p.lang&&/^pt/i.test(navigator.language||''))p.lang='pt';const out={};Object.keys(PREF_CHOICES).forEach(k=>out[k]=PREF_CHOICES[k].includes(p[k])?p[k]:PREF_CHOICES[k][0]);return out})();
const studentView=()=>!!S.id||!T.me;
const FONT_FILES={lexend:'Lexend:wght@400;500;700;800',atkinson:'Atkinson+Hyperlegible:wght@400;700'};
/* Puts the settings on the page. Called whenever the page switches between student and teacher screens. */
const dress=()=>{const on=studentView(),h=document.documentElement;['size','font','space','speak'].forEach(k=>{if(on&&PREF[k]!==PREF_CHOICES[k][0])h.dataset[k]=PREF[k];else delete h.dataset[k]});
 if(on)['lexend','atkinson'].forEach(f=>{if(PREF.font===f&&!$('font-'+f)){const l=document.createElement('link');l.id='font-'+f;l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+FONT_FILES[f]+'&display=swap';document.head.append(l)}});
 speakBar();useLanguage(on?PREF.lang:'en')};
const setPref=(k,v)=>{PREF[k]=v;try{localStorage.setItem('citystate',JSON.stringify(PREF))}catch(e){}if(k==='speak'||k==='lang')hush();dress();drawBox(true)};
const settingsBox=()=>[['lang','Language',['English','Português']],['speak','Read aloud',['Off','On']],['speed','Voice speed',['Normal','Slow']],['size','Text size',['Normal','Large','Largest']],['font','Letters',['Regular','Wide','Clear']],['space','Space between letters and lines',['Normal','Extra']]].map(([k,t,w])=>'<div role="group" aria-label="'+t+'"><span class="lab">'+t+(k==='speak'?'<small>Tap any words to hear them.</small>':'')+'</span><div class="row pick">'+w.map((x,i)=>'<button data-act="pref" data-p="'+k+'" data-v="'+PREF_CHOICES[k][i]+'" aria-pressed="'+(PREF[k]===PREF_CHOICES[k][i])+'">'+x+'</button>').join('')+'</div></div>').join('')+'<div class="row"><button class="go" data-act="aa">Done</button></div>';

/* ---------- Read aloud ---------- */
const SAY_THESE='p,li,h1,h2,h3,dt,dd,label,legend,blockquote,summary,.lab';
let turnSaid=0;const canSpeak=()=>'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
const hush=()=>{turnSaid++;if(canSpeak())speechSynthesis.cancel();document.querySelectorAll('.saying').forEach(e=>e.classList.remove('saying'));speakBar()};
/* Students may type in either language */
const guessLang=t=>PREF.lang==='pt'&&/[ãõçáéíóúâêô]|(^|\s)(e|de|do|da|um|uma|que|para|com|os|as|nossa|nosso)\s/i.test(t)?'pt':'en';
/* The words in an element, in order, each with its language: the app's own words may be in Portuguese while a student's are in English */
const wordsIn=el=>{const out=[],w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,n=>n.nodeType===1&&(n.hidden||n.matches('button,select,svg,.view,canvas'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT);
 let n;while(n=w.nextNode()){if(n.nodeType===1){if(n.matches('textarea,input:not([type=number])')&&n.value.trim())out.push([n.value,guessLang(n.value)]);continue}if(n.parentNode.nodeName==='TEXTAREA')continue;const t=n.data.replace(/\s+/g,' ').trim();if(/[\p{L}\d]/u.test(t))out.push([t,n.inPt?'pt':guessLang(t)])}
 return out};
const voiceFor=l=>{const v=speechSynthesis.getVoices()||[],best=l==='pt'?/BR/i:/US/i;return v.filter(x=>new RegExp('^'+l,'i').test(x.lang)).sort((a,b)=>best.test(b.lang)-best.test(a.lang)||/Google|Natural|Samantha|Luciana/i.test(b.name)-/Google|Natural|Samantha|Luciana/i.test(a.name))[0]||null};
const readOut=els=>{if(!canSpeak()){toast('This browser cannot read aloud. Try Chrome.');return}hush();const me=turnSaid,list=[];
 /* Short pieces, because Chrome stops partway through long ones */
 els.forEach(el=>wordsIn(el).forEach(([t,l])=>(t.match(/[^.!?]+[.!?”"]*\s*/g)||[t]).forEach(s=>list.push([s.trim(),l,el]))));if(!list.length)return;
 if(list.some(q=>q[1]==='pt')&&speechSynthesis.getVoices().length&&!voiceFor('pt'))toast('This device has no Portuguese voice, so it may sound wrong.');
 const next=i=>{if(me!==turnSaid)return;document.querySelectorAll('.saying').forEach(e=>e.classList.remove('saying'));if(i>=list.length){hush();return}const[t,l,el]=list[i],u=new SpeechSynthesisUtterance(t),v=voiceFor(l);u.lang=l==='pt'?'pt-BR':'en-US';if(v)u.voice=v;u.rate=PREF.speed==='slow'?.7:.95;u.onend=()=>next(i+1);u.onerror=()=>{if(me===turnSaid)hush()};if(el.isConnected)el.classList.add('saying');speechSynthesis.speak(u)};
 speakBar(true);next(0)};
const pageWords=()=>[...document.querySelectorAll('#main .side,#main .col,#main .card,#main #panel')].flatMap(box=>[...box.querySelectorAll(SAY_THESE+',textarea,input:not([type=number])')].filter(e=>e.offsetParent&&!e.parentNode.closest(SAY_THESE))).map(e=>e.matches('textarea,input')?fieldWrap(e):e);
/* An input has no text inside it, so read it through a stand-in that holds what the student typed */
const fieldWrap=e=>{const s=document.createElement('span');s.textContent=e.value;return s};
const speakBar=talking=>{S.talking=!!talking;if(S.id)desktop()};
const listen=what=>'<button class="listen" data-act="listen" data-say="'+what+'"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8v4h3l4 3.5v-11L6 8zM13 7.5a3.5 3.5 0 010 5M15 5a7 7 0 010 10"/></svg>Listen</button>';
document.addEventListener('click',e=>{if(PREF.speak!=='on'||!S.id||e.target.closest('button,input,textarea,select'))return;const el=e.target.closest(SAY_THESE);if(el&&el.closest('#main,#feedback,#askBox'))readOut([el])});

/* ---------- The box under the top bar: help, "Confusing?" and settings share it ---------- */
const FLAGS=[['directions','The directions'],['words','The reading or the words'],['tools','How the app works'],['idea','The idea itself']];
const stuckBox=()=>S.data.help?'<p><b>Your teacher knows you need help.</b> Keep trying something while you wait.</p><div class="row"><button class="go" data-act="unstuck">We figured it out</button><button data-act="stuck">Close</button></div>':'<label for="askNote">What are you stuck on?<small>Your teacher sees this. The class does not.</small></label><input id="askNote" maxlength="140" placeholder="You can leave this empty"><div class="row"><button class="go" data-act="ask">Ask for help</button><button data-act="stuck">Cancel</button></div>';
const flagBox=()=>{const now=(S.rated||{})[S.tab];return '<p><b>What is confusing about this step?</b></p><p class="soft">This helps us fix it. Your name is not shown. If you need help now, use “I’m stuck”.</p><div class="list">'+FLAGS.map(([k,t])=>'<button data-act="flagAs" data-v="'+k+'" aria-pressed="'+(now===k)+'">'+t+'</button>').join('')+'</div><div class="row">'+(now?'<button data-act="flagAs" data-v="">It makes sense now</button>':'')+'<button data-act="flag">Close</button></div>'};
const BOXES={stuck:stuckBox,flag:flagBox,aa:settingsBox};
const drawBox=again=>{const box=$('askBox'),k=S.asking;if(!k||S.look&&k!=='aa'){box.hidden=true;box.dataset.k='';return}if(!again&&box.dataset.k===k&&!box.hidden)return;const y=box.scrollTop;box.style.setProperty('--t',Math.max(0,$('top').getBoundingClientRect().bottom)+'px');box.hidden=false;box.dataset.k=k;box.innerHTML=BOXES[k]();box.scrollTop=y;const i=$('askNote');if(i&&!again)i.focus()};
const openBox=k=>{S.asking=S.asking===k?'':k;$('askBox').dataset.k='';desktop()};

/* ---------- Ratings ---------- */
const rate=async(step,answer,note)=>{try{S.rated=await api('rate',{cls:S.id,site:S.site,step,answer,note:note||''});return true}catch(e){toast(plainly(e));return false}};
/* The last question comes once the project is nearly over */
const nearEnd=()=>S.day>=PLAN[S.unit].length-1||!!S.real||STEPS(S.unit).every(([k])=>get('turn.'+k));
const FACES=[['5','Great'],['4','Good'],['3','OK'],['2','Not great'],['1','Bad']];
const drawRate=()=>{const e=$('rateBox');if(!e)return;const now=(S.rated||{}).end,key=S.look||!nearEnd()?'none':now?'done'+now:'ask';if(e.dataset.k===key)return;e.dataset.k=key;
 e.innerHTML=key==='none'?'':now?'<div class="offer tinted"><p><b>Thank you for rating City State.</b></p><div class="row"><button data-act="again">Change my answer</button></div></div>':'<div class="offer tinted"><h3>How was this project?</h3><p class="soft">Your name is not shown.</p><div class="row pick">'+FACES.map(([v,t])=>'<button data-act="face" data-v="'+v+'" aria-pressed="false">'+t+'</button>').join('')+'</div><label for="rateNote">What should we change?<small>Do not write names.</small></label><input id="rateNote" maxlength="200" placeholder="You can leave this empty"><div class="row"><button class="go" data-act="sendRate">Send</button></div></div>'};
Object.assign(ASKS,{aa(){openBox('aa')},flag(){openBox('flag')},stuck(){openBox('stuck')},pref(d){setPref(d.p,d.v)},sayPage(){readOut(pageWords())},hush(){hush()},
 listen(d){readOut([...document.querySelectorAll(d.say)])},
 async flagAs(d){const k=S.tab;S.asking='';desktop();if(await rate(k,d.v)){desktop();toast(d.v?'Thank you. We will look at this step.':'Good. Your flag is gone.')}},
 face(d){S.face=d.v;document.querySelectorAll('[data-act=face]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===d.v))},
 async sendRate(d,b){if(!S.face){toast('Pick one of the five answers first.');return}b.disabled=true;if(await rate('end',S.face,$('rateNote').value))drawRate();else b.disabled=false},
 again(){S.face='';S.rated={...S.rated,end:''};drawRate()}});

/* What teachers see: counts, never names */
const ratingsPage=async()=>{const c=T.cls;T.scope=T.scope||'this';document.documentElement.dataset.unit=c.unit;
 desk(c.name,'<div class="pair"><h1>What students say</h1><p class="soft">Students can mark any step as confusing, and they rate the project at the end. No names are shown.</p></div><div id="said"><p class="soft">Loading</p></div>',true);
 try{const r=await api('ratings',{cls:c.id});if(T.view!=='ratings'||!T.cls||T.cls.id!==c.id||!$('said'))return;T.said=r;drawSaid()}catch(e){if($('said'))$('said').innerHTML='<p class="warn">'+esc(plainly(e))+'</p>'}};
const drawSaid=()=>{const c=T.cls,r=T.said[T.scope],steps=STEPS(c.unit).concat([['map','Class map']]),sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0),n=sum(r.end);
 $('said').innerHTML='<div class="pair" style="gap:22px"><div class="row pick" role="group" aria-label="Which classes">'+[['this','This class'],['all','All classes in this unit']].map(([k,t])=>'<button data-t="scope" data-v="'+k+'" aria-pressed="'+(T.scope===k)+'">'+t+'</button>').join('')+'</div>'+
 '<div class="wide"><table class="marks"><thead><tr><th scope="col">Step</th><th scope="col">Marked confusing</th>'+FLAGS.map(f=>'<th scope="col">'+f[1]+'</th>').join('')+'</tr></thead><tbody>'+steps.map(([k,t])=>{const o=r.steps[k]||{},s=sum(o);return '<tr><th scope="row">'+t+'</th><td>'+(s?'<b>'+s+'</b>':0)+' of '+r.students+'</td>'+FLAGS.map(f=>'<td>'+(o[f[0]]||'')+'</td>').join('')+'</tr>'}).join('')+'</tbody></table></div>'+
 '<div class="pair"><h2>Ratings at the end</h2>'+(n?'<p>'+many(n,'student')+' answered.'+(r.few?' <span class="soft">Results show once 5 have, so no one can be picked out.</span>':'')+'</p>':'<p class="soft">Students are asked on the class map in the last days of the unit. No one has answered yet.</p>')+(n&&!r.few?'<ul class="bars">'+FACES.map(([v,t])=>'<li><span>'+t+'</span><i><b style="width:'+Math.round((r.end[v]||0)/n*100)+'%"></b></i><span>'+(r.end[v]||0)+'</span></li>').join('')+'</ul>':'')+'</div>'+
 (r.notes.length?'<div class="pair"><h2>What they would change</h2><ul>'+r.notes.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>':'')+'</div>'};
TEACH.scope=d=>{T.scope=d.v;drawSaid()};
