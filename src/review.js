/* Reviewing a group's work, the feedback the group sees, and the grades page. */
const DRAFT={};
const draftKey=()=>S.id+S.site+S.tab;
const draft=()=>{const k=draftKey(),r=get('rev.'+S.tab);return DRAFT[k]=DRAFT[k]||{note:r?r[1]:'',score:'score.'+S.tab in S.data?S.data['score.'+S.tab]:''}};
/* Work waiting for this teacher, oldest first */
const toReview=c=>c.groups.flatMap(g=>STEPS(c.unit).filter(([k])=>g.steps[k]===2).map(([k])=>({site:g.site,step:k,at:g.turned[k]||''}))).sort((a,b)=>a.at<b.at?-1:1);
const drawReview=()=>{const p=$('review'),k=S.tab,on=S.look&&S.id&&!!DONE_KEYS[k];p.hidden=!on;if(!on){p.dataset.k='';return}const r=get('rev.'+k),t=get('turn.'+k),key=draftKey()+(r?r[0]+r[2]:'')+t;if(p.dataset.k===key)return;p.dataset.k=key;
 const d=draft(),g=GRADED[S.unit][k],[good,fix]=COMMENTS[k],chips=L=>'<div class="chips">'+L.map(c=>'<button data-t="say" data-c="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>';
 p.innerHTML='<h2>'+stepName(S.unit,k)+'</h2><p class="soft">'+(r&&r[0]==='ok'?'<b class="yes">Approved</b>':t?'Turned in, waiting for you':r?'<b class="warn">Sent back</b>, not turned in again yet':'Not turned in yet')+'</p>'+
 (g?'<fieldset><legend>Score</legend><p class="soft">Full credit: '+g[1].toLowerCase().replace('greek','Greek')+'.</p><div class="scores">'+[[1,'All of it'],[.8,'Most'],[.6,'Some'],[.4,'A little']].map(([f,w])=>'<button data-t="score" data-n="'+g[0]*f+'" aria-pressed="'+(d.score===g[0]*f)+'"><b>'+g[0]*f+'</b>'+w+'</button>').join('')+'</div><label class="mini" for="scoreBox">Points<input id="scoreBox" type="number" min="0" max="'+g[0]+'" step="0.5" value="'+d.score+'">out of '+g[0]+'</label></fieldset>':'')+
 '<fieldset><legend>Comment</legend>'+chips(good)+'<p class="soft">To fix</p>'+chips(fix)+'<textarea id="noteBox" maxlength="400" aria-label="Comment to the group">'+esc(d.note)+'</textarea><p class="soft">The group sees your comment but not the score.</p></fieldset>'+
 '<div class="row"><button class="go" data-t="approve">Approve</button><button data-t="sendBack">Send back</button>'+(r?'<button data-t="undoReview">Undo review</button>':'')+'</div>'};
const sendReview=async state=>{const d=draft(),k=S.tab,g=GRADED[S.unit][k],site=S.site,id=S.id,key=draftKey();if(state==='back'&&!d.note.trim()){toast('Say what to fix first.');$('noteBox').focus();return}
 const ok=await act('review',{cls:id,site,step:k,state,note:state?d.note:'',score:state&&g&&d.score!==''?+d.score:null},r=>{T.cls=r});if(!ok)return;delete DRAFT[key];
 if(!state){look(site,k);return}const next=toReview(T.cls)[0],said=state==='ok'?'Approved.':'Sent back.';if(next){await look(next.site,next.step);toast(said+' Here is the next one.')}else{T.view='progress';classPage();toast(said+' Nothing else is waiting.')}};
Object.assign(TEACH,{say(d){const e=$('noteBox'),v=e.value.trim();e.value=v.includes(d.c)?v.replace(d.c,'').replace(/ {2,}/g,' ').trim():(v?v+' ':'')+d.c;draft().note=e.value},
 score(d){const n=+d.n;draft().score=n;$('scoreBox').value=n;markScore()},approve:()=>sendReview('ok'),sendBack:()=>sendReview('back'),undoReview:()=>sendReview(''),
 nextReview(){const n=toReview(T.cls)[0];if(n)look(n.site,n.step)},
 gradeFile(){const c=T.cls,P=gradeParts(c),q=v=>'"'+String(v).replace(/"/g,'""')+'"',rows=[['Name','Email','Group'].concat(P.map(p=>p[1]+' ('+p[2]+')'),'Total ('+P.reduce((s,p)=>s+p[2],0)+')')].concat(gradeRows(c).map(r=>[r.name,r.email,r.group].concat(r.points,r.total)));giveFile(new Blob(['\uFEFF'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}),(c.name+' City State grades').replace(/[^\w-]+/g,'-')+'.csv','Grades saved.')}});
const markScore=()=>document.querySelectorAll('.scores button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===draft().score));
document.addEventListener('input',e=>{if(e.target.id==='noteBox')draft().note=e.target.value;if(e.target.id==='scoreBox'){const v=e.target.value;draft().score=v===''?'':Math.max(0,Math.min(+e.target.max,+v||0));markScore()}});

/* What the group sees: feedback on this step, or a pointer to a step that was sent back */
const drawFeedback=()=>{const e=$('feedback'),r=S.id&&!S.look&&get('rev.'+S.tab),again=r&&r[0]==='back'&&get('turn.'+S.tab),other=S.id&&!S.look&&!(r&&r[0]==='back')&&STEPS(S.unit).find(([k])=>{const q=get('rev.'+k);return q&&q[0]==='back'&&!get('turn.'+k)});
 const h=r&&!again?'<p><b>'+(r[0]==='ok'?'Approved.':'Your teacher sent this back. Fix it, then turn it in again.')+'</b> '+esc(r[1])+'</p>':other?'<p><b>Your '+other[1].toLowerCase()+' was sent back.</b></p><button data-tab="'+other[0]+'">See why</button>':'';
 e.hidden=!h;e.className=r&&!again&&r[0]==='ok'?'good':'';if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}};

/* ---------- Grades ---------- */
const gradeParts=c=>STEPS(c.unit).filter(([k])=>GRADED[c.unit][k]).map(([k,t])=>[k,k==='build'?(UNITS[c.unit].word==='town'?'Town model':'City model'):t,GRADED[c.unit][k][0]]);
const gradeRows=c=>c.students.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(s=>{const g=c.groups.find(g=>g.site===s.site),points=gradeParts(c).map(([k])=>g&&g.scores[k]!==undefined?g.scores[k]:'');return{name:s.name,email:s.email,group:g?groupName(c,g):'',points,total:points.some(p=>p!=='')?points.reduce((a,p)=>a+(+p||0),0):''}});
const groupName=(c,g)=>g.name||UNITS[c.unit].sites[g.site-1].real||'Site '+g.site;
const gradesPage=()=>{const c=T.cls,P=gradeParts(c),R=gradeRows(c),max=P.reduce((s,p)=>s+p[2],0),y=$('main').firstChild?$('main').firstChild.scrollTop:0;document.documentElement.dataset.unit=c.unit;
 desk(c.name,'<div class="pair"><h1>Grades</h1><p class="soft">Everyone in a group gets the group’s points. '+ALONE[c.unit]+'</p></div><div class="row"><button class="go" data-t="gradeFile"'+(R.length?'':' disabled')+'>Download as a spreadsheet</button></div><div class="wide"><table class="marks"><thead><tr><th scope="col">Student</th><th scope="col">Group</th>'+P.map(p=>'<th scope="col">'+p[1]+'<small>of '+p[2]+'</small></th>').join('')+'<th scope="col">Total<small>of '+max+'</small></th></tr></thead><tbody>'+R.map(r=>'<tr><th scope="row">'+esc(r.name)+'</th><td>'+esc(r.group)+'</td>'+r.points.map(p=>'<td>'+p+'</td>').join('')+'<td><b>'+r.total+'</b></td></tr>').join('')+'</tbody></table></div><p class="soft">A blank means no score yet. Scores come from the review panel beside each group’s work.</p>',true);$('main').firstChild.scrollTop=y};
