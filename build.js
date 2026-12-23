/* Joins src/ into one page.
   node build.js  ->  apps-script/Index.html (paste into Apps Script) and demo/index.html (sample data) */
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/src/'+f,'utf8');
const js=f=>'<script>\n'+rd(f)+'</script>\n',lib='<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n';
const head=t=>'<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>'+t+'</title>\n';
const font='<meta name="viewport" content="width=device-width,initial-scale=1">\n<link href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;700;800&display=swap" rel="stylesheet">\n<style>\n'+rd('app.css')+'</style></head><body>\n';
const body=rd('page.html')+lib+['terrain.js','units.js','model.js','views.js','app.js'].map(js).join('');
/* Apps Script can strip text after two slashes inside a template literal, so refuse to build one */
['units.js','model.js','views.js','app.js','terrain.js'].forEach(f=>{if(/`/.test(rd(f)))throw new Error(f+' uses a template literal')});
fs.writeFileSync(__dirname+'/apps-script/Index.html',head('City State')+font+body+'</body></html>\n');
const box={};vm.runInNewContext(fs.readFileSync(__dirname+'/apps-script/Code.gs','utf8')+';this.REAL=REAL',box);
const demo='<script>\n'+rd('demo.js').replace('/*REAL*/null',()=>JSON.stringify(box.REAL))+'</script>\n';
fs.mkdirSync(__dirname+'/demo',{recursive:true});
fs.writeFileSync(__dirname+'/demo/index.html',head('City-state student app')+'<meta name="claude:search" content="A clickable demo of a student web app where middle school groups build an ancient city-state. Students read clues about a site, write a city card, place 3D buildings on a round tile, trade with other groups and see every city on a 3D class map. Three versions: West African trading towns, ancient cities of Mexico, Guatemala and Peru, and Greek city-states. Also a city builder or relief map project.">\n'+font+body+demo+'</body></html>\n');
console.log('built');
