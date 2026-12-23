/* Everything that differs between the two units: sites, words, choices and pieces. */
const UNITS={
sumer:{title:'Sumerian city-state',place:'ancient Sumer',grade:6,canal:true,
 names:['Tigris','Euphrates'],
 rules:[['King','One king makes the decisions'],['King who leads the temple','The ruler is also the head priest'],['Governor','A leader chosen from one powerful family'],['King and council','A king must listen to a group of elders'],['Priests','The temple of the main god is in charge']],
 fourth:['god','Main god of your city','Each Sumerian city had its own main god. What does yours watch over?'],
 law:['If a person','then'],lawHelp:'Write each law the way Mesopotamian law codes did: “If a person does this, then this happens.”',
 deal3:{title:'Water agreement',help:'All six cities share the same rivers. Agree with a neighbor upstream or downstream.',give:'We promise',get:'They promise'},
 sites:[
 {where:'Where the Euphrates meets the Gulf',at:[46.10,30.96],turn:-.5,clues:['Boats from the sea can stop here','Marsh reeds and fish are easy to find','There is no stone, metal or tall trees nearby']},
 {where:'The lower Euphrates',at:[45.64,31.32],turn:-.9,clues:['The river brings water all year','There is clay to dig, and date palms grow well','So many people live here that food can run short']},
 {where:'The end of a long canal, near the marshes',at:[46.41,31.41],turn:-.5,clues:['The fields are wide and flat','Fish and reeds come from the marshes','Your water passes site 4 before it reaches you']},
 {where:'Upstream on the same water as site 3',at:[45.89,31.67],turn:-1.1,clues:['You get the canal water first','The land is good for barley','Neighbors downstream are angry about water']},
 {where:'The middle of the plain',at:[45.23,32.13],turn:-.9,clues:['Everyone from north and south can reach you','You are right on the river','Many visitors come, and they all need food']},
 {where:'The north, where the two rivers run close together',at:[44.60,32.54],turn:-.6,clues:['Sheep and goats have room to graze','Boats going south must pass you','The land is flat, so enemies can come from any side']}],
 pieces:['ziggurat','home','ring','wall','gate','field','palms','market','palace','granary','workshop','pen','school','dock','boat']},
greece:{title:'Greek city-state',place:'ancient Greece',grade:7,canal:false,
 rules:[['Democracy','Citizens vote on decisions'],['Oligarchy','A small group rules, often the wealthy'],['Monarchy','One royal family rules'],['Tyranny','One person took power and rules alone']],
 fourth:['vote','Who can vote?','In real Greek cities, women and enslaved people could not vote. Say who can in yours, and why.'],
 law:['Law'],lawHelp:'These three laws are part of your constitution. Everyone must follow them, even the rulers.',
 deal3:null,
 sites:[
 {where:'Attica, near a rocky hill and the sea',at:[23.72,37.97],sea:['s'],clues:['The soil is thin, but olive trees like it','There is silver in the hills','A good harbor is a few miles away','There is not enough grain for everyone']},
 {where:'Laconia, a river valley between mountains',at:[22.42,37.08],river:true,clues:['The valley has good farmland','Mountains stand on both sides','The sea is a long way off']},
 {where:'The narrow isthmus between two seas',at:[22.88,37.91],sea:['s','n'],clues:['You can reach a harbor on each side','There is clay for pottery','A steep hill is easy to defend','Everyone wants to control this spot']},
 {where:'The coast of Asia Minor, by a river mouth',at:[27.28,37.53],sea:['s'],clues:['A river leads far inland','The harbors are sheltered from storms','Powerful empires are close by']},
 {where:'Thasos, an island in the north Aegean',at:[24.71,40.72],sea:['s'],clues:['There is gold in the mountain','You have marble and forests','Enemies can land on any side of an island']},
 {where:'Crete, the largest island',at:[25.16,35.28],sea:['n'],clues:['There is farmland close to the coast','Ships to Egypt and Phoenicia pass by','The mainland is a long sail away']}],
 pieces:['temple','theater','council','stadium','gym','altar','agora','house','hill','ring','wall','gate','harbor','ship','farm','olives']}
};
/* n: name, d: what it was, r: footprint radius, main: a main structure from the original activity, wet: may sit in water */
const PIECES={
ziggurat:{n:'Ziggurat',d:'A stepped temple for the city’s main god',r:2.4},
home:{n:'Home',d:'Mudbrick, with a flat roof where families could sleep in summer',r:.95},
ring:{n:'Full city wall',d:'A wall all the way around, with one gate',r:0},
wall:{n:'Wall piece',d:'Use a few to protect one side',r:1.3},
gate:{n:'Gate',d:'The way in and out of the wall',r:1.3},
field:{n:'Barley field',d:'Canals carried water to fields like these',r:1.5},
palms:{n:'Date palms',d:'They gave food, shade and fiber for rope',r:1.1},
market:{n:'Market',d:'An open place to trade goods',r:1.4},
palace:{n:'Palace',d:'Home and offices of the ruler',r:1.7},
granary:{n:'Grain store',d:'Keeps grain dry and safe for hard years',r:1.1},
workshop:{n:'Workshop',d:'Potters, weavers and metalworkers work here',r:1.1},
pen:{n:'Animal pen',d:'Sheep and goats gave wool, milk and meat',r:1.2},
school:{n:'Scribe school',d:'Where students learned to write on clay',r:1.1},
dock:{n:'Dock',d:'Boats load and unload here',r:1.2,wet:1},
boat:{n:'Boat',d:'River boats carried goods between cities',r:.7,wet:1},
temple:{n:'Temple',d:'Columns on all sides, home of the city’s god',r:2,main:1},
theater:{n:'Theater',d:'Curved rows of seats for plays',r:2,main:1},
council:{n:'Bouleuterion',d:'The council house, where leaders met',r:1.6,main:1},
stadium:{n:'Stadium',d:'A long track for foot races',r:2.3,main:1},
gym:{n:'Gymnasium',d:'A courtyard to train and learn',r:1.8,main:1},
altar:{n:'Altar',d:'Outdoor place for offerings to the gods',r:.9,main:1},
agora:{n:'Agora',d:'Public market and meeting place',r:1.8},
house:{n:'House',d:'Rooms around a small courtyard, with a tile roof',r:.95},
hill:{n:'Rocky hill',d:'High ground. Put a building on top to make an acropolis',r:2.4},
harbor:{n:'Harbor',d:'Docks where trading ships unload',r:1.5,wet:1},
ship:{n:'Ship',d:'Carried olive oil, pottery and grain by sea',r:.9,wet:1},
farm:{n:'Farm field',d:'Mostly wheat and barley',r:1.5},
olives:{n:'Olive trees',d:'Olive oil was used for food, lamps and trade',r:1.2}
};
/* Structures a group designs from basic shapes: four per group, so each partner can have one */
const OWN={owna:'a',ownb:'b',ownc:'c',ownd:'d'};
Object.keys(OWN).forEach((t,i)=>PIECES[t]={n:'Design '+(i+1),d:'Your group designed this',r:1.9});
/* Basic shapes. size: starting width, depth, height in mm */
const BASIC={box:{n:'Box',size:[20,20,10]},cylinder:{n:'Cylinder',size:[10,10,20]},column:{n:'Column',size:[6,6,24]},roof:{n:'Roof',size:[30,20,8]},stairs:{n:'Stairs',size:[10,14,10]},arch:{n:'Arch',size:[16,6,16]},ramp:{n:'Ramp',size:[10,16,8]},pyramid:{n:'Pyramid',size:[20,20,14]},cone:{n:'Cone',size:[12,12,10]},dome:{n:'Dome',size:[18,18,9]}};
const PAINT=[['Mudbrick','#e0b980'],['Sand','#f0d8a8'],['Dark brick','#b98a52'],['Marble','#f6efe0'],['Roof tile','#c4512a'],['Blue glaze','#2747ad'],['Wood','#6e4a2c'],['Green','#7f9a45']];
/* What the build needs. Each check gets the group's data and returns true when it is met. */
const has=(L,t,n=1)=>L.filter(p=>p.kind===t).length>=n;
const CHECKS={
sumer:[
 ['A ziggurat',L=>has(L,'ziggurat')],
 ['At least 4 homes',L=>has(L,'home',4)],
 ['A wall with a gate',L=>has(L,'ring')||has(L,'wall')&&has(L,'gate')],
 ['A structure your group designed',L=>L.some(p=>OWN[p.t])],
 ['A field',L=>has(L,'field')],
 ['Your canal has its own path',(L,d)=>[0,1,2].some(i=>d['canal.'+i])],
 ['Nothing blocks the canal',(L,d)=>L.length>0&&!L.some(p=>blocks(p,d))],
 ['“Why here?” written for 2 pieces',L=>L.filter(p=>p.note.trim().length>9).length>1]],
greece:[
 ['Two main structures',L=>L.filter(p=>PIECES[p.kind].main).length>1],
 ['A building that fits your government',(L,d)=>/^(Demo|Oli)/.test(d['card.rule']||'')?has(L,'council'):!!d['card.rule']&&L.some(p=>PIECES[p.kind].main&&p.note.trim().length>9)],
 ['A structure your group designed',L=>L.some(p=>OWN[p.t])],
 ['An agora',L=>has(L,'agora')],
 ['At least 4 houses',L=>has(L,'house',4)],
 ['“Why here?” written for 2 pieces',L=>L.filter(p=>p.note.trim().length>9).length>1]]
};
/* Shapes in one design, in mm. a: which design, from a to d */
const shapeList=(d,a)=>Object.keys(d).filter(k=>k.startsWith('s.'+a+'.')&&BASIC[d[k][0]]).sort().map(k=>{const v=d[k];return{k,t:v[0],x:v[1],z:v[2],y:v[3],w:v[4],d:v[5],h:v[6],rot:v[7],col:v[8]||0}});
/* kind: what a piece counts as. A group's own design counts as whatever they say it is. */
const pieceList=d=>Object.keys(d).filter(k=>k.startsWith('p.')&&PIECES[d[k][0]]&&(!OWN[d[k][0]]||shapeList(d,OWN[d[k][0]]).length)).sort().map(k=>{const t=d[k][0],w=OWN[t]&&d['own.'+OWN[t]+'.kind'];return{k,t,kind:PIECES[w]?w:t,x:d[k][1],z:d[k][2],rot:d[k][3],size:d[k][4],note:d[k][5]||''}});
const pieceName=(t,d)=>OWN[t]&&d['own.'+OWN[t]+'.name']||PIECES[t].n;
