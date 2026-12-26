/* A stand-in for the Google services Code.gs uses. The tests and the clickable demo run the real server code on it.
   It copies the parts of Google Sheets that have caused trouble: a new sheet is 1000 by 26, a range past the edge is
   an error, and text such as 6-1 or =A1 changes unless the cell is plain text. It is left out of the Apps Script build. */
const makeFake=o=>{
const F={user:o.owner,owner:o.owner,props:{},cache:{},books:{},made:0,locked:false,read:0,writes:0,sheetId:'',fail:null,courses:o.courses||[]};
const hit=op=>{if(F.fail)F.fail(op)};
const coerce=v=>typeof v!=='string'?v:v[0]==="'"?v.slice(1):v[0]==='='?'#FORMULA':/^-?\d+(\.\d+)?$/.test(v)?Number(v):/^\d{1,2}[-\/]\d{1,2}([-\/]\d{2,4})?$/.test(v)?new Date(2026,0,1):v;
const makeSheet=(name,from)=>{const s={name,g:from?from.g.map(r=>r&&r.slice()):[],text:from?{...from.text}:{},rows:from?from.rows:1000,cols:from?from.cols:26};
 const put=(r,c,v)=>{const plain=s.text[c]&&r<=s.text[c];(s.g[r-1]=s.g[r-1]||[])[c-1]=plain&&typeof v!=='boolean'?String(v):coerce(v)};
 const edge=(r,c,h,w)=>{if(!(r>0&&c>0&&h>0&&w>0)||r+h-1>s.rows||c+w-1>s.cols)throw new Error('The coordinates of the range are outside the dimensions of the sheet.')};
 Object.assign(s,{getName:()=>name,getMaxRows:()=>s.rows,getMaxColumns:()=>s.cols,setFrozenRows(){},setFrozenColumns(){},hideColumns(){},
  getLastRow(){let n=0;s.g.forEach((r,i)=>{if(r&&r.some(v=>v!==''&&v!==undefined&&v!==null))n=i+1});return n},
  insertColumnsAfter(a,n){s.cols+=n},insertRowsAfter(a,n){s.rows+=n},deleteRow(r){edge(r,1,1,1);F.writes++;s.g.splice(r-1,1);s.rows--},
  getRange(r,c,h=1,w=1){edge(r,c,h,w);const R={getRow:()=>r,
   getValues(){hit('read');F.read+=h*w;return Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>{const v=(s.g[r-1+i]||[])[c-1+j];return v===undefined?'':v}))},getValue:()=>R.getValues()[0][0],
   setValues(v){hit('write');if(v.length!==h||v.some(q=>q.length!==w))throw new Error('The number of rows or columns in the data does not match the range.');F.writes++;v.forEach((q,i)=>q.forEach((x,j)=>put(r+i,c+j,x)));return R},setValue:v=>R.setValues([[v]]),
   setNumberFormat(f){if(f==='@')for(let j=0;j<w;j++)s.text[c+j]=Math.max(s.text[c+j]||0,r+h-1);return R},setFontWeight:()=>R,
   createTextFinder(t){let whole=false;return{matchEntireCell(v){whole=v;return this},findAll(){hit('read');const out=[];for(let i=0;i<h;i++)for(let j=0;j<w;j++)if((a=>whole?a===String(t).toLowerCase():a.includes(String(t).toLowerCase()))(String((s.g[r-1+i]||[])[c-1+j]??'').toLowerCase()))out.push(s.getRange(r+i,c+j));return out}}}};return R}});return s};
const makeBook=(name,from)=>{const id='book'+(++F.made),b={name,id,tabs:{},getId:()=>id,getUrl:()=>'https://docs.google.com/spreadsheets/d/'+id,getSheetByName:n=>b.tabs[n]||null,insertSheet:n=>{if(b.tabs[n])throw new Error('A sheet with that name exists');return b.tabs[n]=makeSheet(n)},copy:n=>{hit('copy');return makeBook(n,b)}};if(from)Object.keys(from.tabs).forEach(n=>b.tabs[n]=makeSheet(n,from.tabs[n]));return F.books[id]=b};
F.G={SpreadsheetApp:{create:n=>makeBook(n),openById:id=>{hit('open');if(!F.books[id])throw new Error('Not found');return F.books[id]},flush(){}},
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>k in F.props?F.props[k]:null,setProperty(k,v){F.props[k]=String(v)}})},
 CacheService:{getScriptCache:()=>({get:k=>k in F.cache?F.cache[k]:null,put(k,v){if(v.length>100000)throw new Error('Argument too large');F.cache[k]=v},remove(k){delete F.cache[k]}})},
 LockService:{getScriptLock:()=>({tryLock(){hit('lock');if(F.locked)return false;return F.locked=true},releaseLock(){F.locked=false}})},
 Session:{getActiveUser:()=>({getEmail:()=>F.user}),getEffectiveUser:()=>({getEmail:()=>F.owner}),getScriptTimeZone:()=>'America/New_York'},
 Utilities:{sleep(){},getUuid:()=>'salt'+Math.random(),DigestAlgorithm:{SHA_256:1},computeDigest:(_,s)=>{const b=[];let h=7;for(let i=0;i<32;i++){for(const c of s+i)h=(h*31+c.charCodeAt(0))|0;b.push(h<<24>>24)}return b},formatDate:d=>d.toISOString().slice(0,10)},
 ScriptApp:{getService:()=>({getUrl:()=>'https://script.google.com/a/macros/your-school/s/sample/exec'})},
 HtmlService:{},console:{error(){},warn(){},log(){}},
 Classroom:{Courses:{list:()=>({courses:F.courses.map(c=>({id:c.id,name:c.name,section:c.section}))}),Students:{list:id=>({students:F.courses.find(c=>c.id===id).students.map(([e,f,l])=>({profile:{emailAddress:e,name:{givenName:f,familyName:l}}}))})}}}};
return F};
