/* Joins src/ into one page.
   node build.js  ->  apps-script/Index.html (paste into Apps Script) and demo/index.html (sample data) */
const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),at=f=>__dirname+'/'+f,rd=f=>fs.readFileSync(at('src/'+f),'utf8');
const three=fs.readFileSync(at('vendor/three.min.js'),'utf8'),parts=['terrain.js','units.js','plan.js','model.js','look.js','views.js','app.js','teacher.js','screen.js','review.js','easy.js','extras.js','pt.js'];
parts.concat('start.js').forEach(f=>new vm.Script(rd(f),{filename:f}));
new vm.Script(parts.map(rd).join('\n;\n'),{filename:'all parts together'}); /* a name used twice stops here */
const head=t=>'<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>'+t+'</title>\n';
const font='<meta name="viewport" content="width=device-width,initial-scale=1">\n<link href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;700;800&display=swap" rel="stylesheet">\n<style>\n'+rd('app.css')+'</style></head><body>\n';

/* Apps Script rewrites code inside a page and once cut a long paste short. So the 3D library and the app travel as
   compressed text, in short lines, with a length check that says so on screen. The loader avoids two slashes in a row,
   which Apps Script can treat as a comment. */
const code=[three].concat(parts.map(rd),rd('start.js')).join('\n;\n'),pack=zlib.gzipSync(Buffer.from(code,'utf8'),{level:9}).toString('base64url');
const loader=`<script>(function(){
var text=document.getElementById("city-code").textContent.replace(/\\s+/g,""),want=${pack.length},say=function(h,p){document.getElementById("say").innerHTML="<h1>"+h+"</h1><p>"+p+"</p>"};
if(text.length!==want){say("The Index file was not pasted completely","It has "+text.length+" of "+want+" characters. In Apps Script, open Index, delete everything, paste the whole Index.html file again and make a new version. Students: this is not your fault. Tell your teacher.");return}
if(!window.DecompressionStream){say("This browser is too old","Update it, or use Chrome on a school Chromebook.");return}
var bin=atob(text.split("-").join("+").split("_").join(String.fromCharCode(47))),bytes=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text().then(function(c){var s=document.createElement("script");s.textContent=c;document.body.appendChild(s)}).catch(function(){say("City State did not load","Reload the page. If this keeps happening, tell your teacher.")});
})();</script>
`;
if(/\/\//.test(loader))throw new Error('two slashes in the loader');
fs.writeFileSync(at('apps-script/Index.html'),head('City State')+font+rd('page.html')+'<script type="text/plain" id="city-code">\n'+pack.replace(/(.{2000})/g,'$1\n')+'\n</script>\n'+loader+'</body></html>\n');

/* The demo runs the real Code.gs on a stand-in for Google Sheets, inside the page */
const gs=fs.readFileSync(at('apps-script/Code.gs'),'utf8'),names=['SpreadsheetApp','PropertiesService','CacheService','LockService','Session','Utilities','ScriptApp','HtmlService','Classroom','console'];
const server='const makeServer=G=>(function('+names.join(',')+'){\n'+gs+'\nreturn api})('+names.map(n=>'G.'+n).join(',')+');\n';
const js=t=>'<script>\n'+t.replace(/<\/script/gi,'<\\/script')+'</script>\n';
fs.mkdirSync(at('demo'),{recursive:true});
fs.writeFileSync(at('demo/index.html'),head('City-state student app')+'<meta name="claude:search" content="A clickable demo of a classroom web app where middle school groups build an ancient city-state. Students read clues about a site, write a city card, place 3D buildings on a round tile, trade with other groups and see every city on a 3D class map. Teachers add classes and put students in groups. Three versions: West African trading towns, ancient cities of Mexico, Guatemala and Peru, and Greek city-states. Also a city builder or relief map project.">\n'+font+rd('page.html')+js(three)+parts.map(f=>js(rd(f))).join('')+js(rd('fake.js')+server+rd('demo.js'))+js(rd('start.js'))+'</body></html>\n');
console.log('built: Index.html is '+Math.round(fs.statSync(at('apps-script/Index.html')).size/1024)+' KB');
