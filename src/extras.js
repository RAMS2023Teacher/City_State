/* Two teacher pages: the print queue, and the class map on the projector. */

/* ---------- Print queue ---------- */
const scaleOf=(d,a)=>[1,1.5,2].includes(+d['own.'+a+'.scale'])?+d['own.'+a+'.scale']:1;
const PRINT_STATE={'':'To print',printing:'Printing',done:'Printed'};
const QUEUE={rows:[],cls:''};
const shapesOf=q=>shapeList(q.shapes||{},q.what);
const placeName=q=>q.city||UNITS[q.unit].sites[q.site-1].real||'Site '+q.site;
const printName=q=>q.what==='tile'?'City tile':q.name||'Design '+('abcd'.indexOf(q.what)+1);
const sizeText=q=>{if(q.what==='tile')return'100 mm wide';const b=extent(shapesOf(q)),k=q.scale,mm=v=>Math.round(v*k);return mm(b[1]-b[0])+' × '+mm(b[3]-b[2])+' × '+mm(b[5])+' mm'};
const printsPage=()=>{T.view='prints';T.cls=null;document.documentElement.dataset.unit='westafrica';const y=$('main').querySelector('.desk')?$('main').firstChild.scrollTop:0;
 const names={};QUEUE.rows.forEach(q=>names[q.cls]=q.className);if(QUEUE.cls&&!names[QUEUE.cls])QUEUE.cls='';const L=QUEUE.rows.filter(q=>!QUEUE.cls||q.cls===QUEUE.cls),part=s=>L.filter(q=>q.state===s).sort((a,b)=>a.at<b.at?-1:1);
 const row=q=>{const bad=q.what==='tile'?[]:printChecks(shapesOf(q),q.scale).filter(c=>!c[1]),id=' data-cls="'+q.cls+'" data-site="'+q.site+'" data-what="'+q.what+'"',go=(s,t,c)=>'<button'+(c?' class="go"':'')+' data-t="printAs"'+id+' data-s="'+s+'">'+t+'</button>';
  return'<li><span><b>'+esc(printName(q))+'</b><small>'+esc(q.className+', '+placeName(q))+'</small>'+(q.changed?'<small class="warn">The group changed this after you marked it.</small>':'')+bad.map(c=>'<small class="warn">'+c[3]+'</small>').join('')+'</span><span>'+sizeText(q)+'</span><span class="row"><button data-t="printFile"'+id+'>Download</button>'+(q.state===''?go('printing','Mark printing',1):q.state==='printing'?go('done','Mark printed',1)+go('','Undo'):go('printing','Undo'))+'</span></li>'};
 desk('Print queue','<div class="pair"><h1>Print queue</h1><p class="soft">Designs show up here when you approve a group’s Design step, and city tiles when you approve Build. Download a file, open it in your printer’s software, and mark it so groups can see.</p></div>'+
 (Object.keys(names).length>1?'<div><label for="queueClass">Class</label><select id="queueClass" style="max-width:340px"><option value="">All classes</option>'+Object.keys(names).map(k=>'<option value="'+k+'"'+(k===QUEUE.cls?' selected':'')+'>'+esc(names[k])+'</option>').join('')+'</select></div>':'')+
 (L.length?['','printing','done'].map(s=>{const P=part(s);return P.length||s===''?'<section class="pair"><h2>'+PRINT_STATE[s]+' ('+P.length+')</h2>'+(P.length?'<ul class="queue">'+P.map(row).join('')+'</ul>':'<p class="soft">Nothing is waiting.</p>')+'</section>':''}).join(''):'<p>Nothing is approved for printing yet.</p>'));
 $('tabs').innerHTML='<button type="button" data-t="home">All classes</button>';$('main').firstChild.scrollTop=y};
const useQueue=r=>{QUEUE.rows=r;printsPage()};
const queued=d=>QUEUE.rows.find(q=>q.cls===d.cls&&q.site===+d.site&&q.what===d.what);
Object.assign(TEACH,{prints:()=>act('prints',{},useQueue),
 printAs:d=>act('setPrint',{cls:d.cls,site:+d.site,what:d.what,state:d.s},useQueue),
 async printFile(d,b){const q=queued(d);if(!q)return;const file=[q.className,placeName(q),printName(q)].join(' ');if(!three){toast('This browser cannot make print files. Try another computer.');return}
  if(q.what!=='tile'){saveFile(shapeSTL(shapesOf(q),q.scale),file,1);return}
  b.disabled=true;try{const r=await api('load',{cls:q.cls,site:q.site});saveFile(tileSTL(q.unit,q.site,r.data),file,1)}catch(e){toast(plainly(e))}b.disabled=false}});
document.addEventListener('change',e=>{if(e.target.id==='queueClass'){QUEUE.cls=e.target.value;printsPage()}});
/* What a group sees beside its print button */
const printNews=w=>{const r=S.data['print.'+w];return r&&PRINT_STATE[r[0]]?'<p class="yes">'+(r[0]==='done'?'This was printed.':'This is printing now.')+'</p>':''};

/* ---------- The class map on the projector ---------- */
const SHOW={n:0,tour:0,real:false,next:0};
const TOUR_SECONDS=30;
const openMap=async()=>{const c=T.cls;T.view='map';clearInterval(WALL.timer);Object.assign(SHOW,{n:0,tour:0,real:false});Object.assign(S,{unit:c.unit,site:0,data:{},peers:{},real:null,tab:''});$('top').hidden=true;
 $('main').innerHTML='<div class="show"><header><h1>'+esc(c.name)+'</h1><b id="showClock"></b><div class="row"><button data-t="showStep" data-d="-1" aria-label="City before">‹</button><button data-t="showStep" data-d="1" aria-label="Next city">›</button><button data-t="showAll">Whole map</button><button data-t="showTour" id="tourBtn" aria-pressed="false">Start tour</button><button data-t="showReal" id="realBtn" hidden></button><button data-t="full">Full screen</button><button data-t="screen">Class screen</button></div></header><div class="stage" id="showPic"></div><aside id="showCard" hidden></aside></div>';
 const m=getMap();if(m){$('showPic').append(m.el);m.always=true;m.goTo(0)}else $('showPic').innerHTML='<div class="no3d"><p>This browser cannot draw 3D.</p></div>';drawShow();WALL.timer=setInterval(tickShow,1000);getShow();
 if(!WALL.data||WALL.data.id!==c.id)api('screen',{cls:c.id}).then(r=>{if(T.view==='map'&&T.cls&&T.cls.id===r.id)WALL.data=r},()=>{})};
const getShow=async()=>{const id=T.cls&&T.cls.id;try{const r=await api('peers',{cls:id,site:1});if(T.view!=='map'||!T.cls||T.cls.id!==id)return;S.peers={};
  /* A group hidden from the class stays hidden on the projector */
  r.cities.forEach(c=>S.peers[c.site]=c.hide?{}:c.data);S.real=r.real;drawShow()}catch(e){if(T.view==='map')toast(plainly(e))}};
const drawShow=()=>{if(T.view!=='map'||!$('showCard'))return;const all=S.peers,deals=[],n=SHOW.n,m=getMap();for(let a=1;a<7;a++)[0,1,2].forEach(i=>{const d=dealOf(all[a],i);if(d&&agreed(a,i,d))deals.push([a,+d.to])});if(m)m.set({cities:all,sel:n,mine:0,deals});
 const rb=$('realBtn');rb.hidden=!S.real||!n;rb.textContent=SHOW.real?'The group’s city':'The real place';$('tourBtn').textContent=SHOW.tour?'Stop tour':'Start tour';$('tourBtn').setAttribute('aria-pressed',!!SHOW.tour);
 const e=$('showCard'),d=all[n]||{},notes=pieceList(d).filter(p=>p.note.trim()).sort((a,b)=>!!OWN[b.t]-!!OWN[a.t]).slice(0,1);e.hidden=!n;const h=!n?'':SHOW.real&&S.real?'<div class="paper"><h2>'+esc(S.real[n-1].split(/[,.]/)[0])+'</h2><p>'+esc(S.real[n-1])+'</p></div>':paper(n,d).replace('</dl>',(notes.length?'<div><dt>Why they built it here</dt><dd>'+notes.map(p=>'<p><b>'+esc(pieceName(p.t,d))+'.</b> '+esc(p.note)+'</p>').join('')+'</dd></div>':'')+'</dl>');
 if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML='<div>'+h+'</div>';e.querySelectorAll('dl>div').forEach(r=>{if(SKIP_ROWS.test(r.firstChild.textContent))r.remove()})}fitCard()};
/* Left off the projector so the rest can be large. Students read these on their own screens. */
const SKIP_ROWS=/^(Who lives and visits here|Rules|Laws|Has extra|Needs|How we know)$/;
/* The biggest type that still fits, so the card can be read from the back of the room */
const fitCard=()=>{const e=$('showCard');if(!e||e.hidden)return;const box=e.firstChild;for(let z=2.4;z>=.6;z-=.05){box.style.zoom=z;if(e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1)break}};
const showCity=n=>{SHOW.n=n;SHOW.real=false;SHOW.next=Date.now()+TOUR_SECONDS*1000;const m=getMap();drawShow();if(m)m.goTo(n)};
let showTicks=0;
const tickShow=()=>{if(T.view!=='map')return;const b=WALL.data&&WALL.data.id===T.cls.id?WALL.data.board:{},s=clockState(b,Date.now()),t=s==='none'?'':s==='over'?'Class is over':countdown(b.ends-Date.now());if($('showClock').textContent!==t)$('showClock').textContent=t;
 if(SHOW.tour&&Date.now()>=SHOW.next){if(S.real&&SHOW.n&&!SHOW.real){SHOW.real=true;SHOW.next=Date.now()+TOUR_SECONDS*1000;drawShow()}else showCity(SHOW.n%6+1)}if(++showTicks%30===0&&!document.hidden)getShow()};
addEventListener('resize',()=>{if(T.view==='map')requestAnimationFrame(fitCard)});
Object.assign(TEACH,{wallMap:openMap,showStep(d){SHOW.tour=0;showCity((SHOW.n+ +d.d+6+(SHOW.n?0:+d.d>0?0:1))%6||6)},showAll(){SHOW.tour=0;showCity(0)},showTour(){SHOW.tour=SHOW.tour?0:1;if(SHOW.tour)showCity(SHOW.n||1);else drawShow()},showReal(){SHOW.real=!SHOW.real;SHOW.next=Date.now()+TOUR_SECONDS*1000;drawShow()}});
