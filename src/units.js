/* Everything that differs between the two units: sites, words, choices and pieces. */
const UNITS={
westafrica:{title:'West African trading town',place:'West Africa',word:'town',canal:true,
 rules:[['King','One king makes the decisions'],['King with advisers','A king listens to advisers from each part of town'],['Chief of the wells','Whoever controls the water leads the town'],['Council of trading families','Leaders of the main trading families decide together'],['Groups of workers','No single ruler. Each group of workers has its own leaders'],['Clan leaders','Leaders of desert families who guide the caravans']],
 fourth:['people','Who lives here, and who visits?','Farmers, herders, metalworkers and traders met in these towns. Muslim traders from North Africa brought their faith, and many West Africans took it up.'],
 law:['Rule'],lawTitle:'Three town rules',lawHelp:'Write rules that keep trade fair and keep travelers safe.',
 deal3:{title:'Road agreement',help:'Caravans and boats pass from town to town. Agree with a neighbor on how to keep the way safe.',give:'We promise',get:'They promise'},
 sites:[
 {where:'The dry grassland between the gold country and the desert',at:[-7.969,15.766],turn:-0.6,ground:'#cfb871',way:'road',clues:['Wells, grazing land, and roads that lead in every direction','Little farmland, and no gold or salt of its own','Taxes gold going north and salt coming south']},
 {where:'An oasis at the southern edge of the Sahara',at:[-10.41,17.42],turn:-0.6,ground:'#e2c78c',way:'road',clues:['Sweet-water wells and gardens in the sand','Desert on most sides, and stronger kingdoms nearby','Sends desert salt south and gold north']},
 {where:'A river floodplain that turns into islands each year',at:[-4.54,13.89],turn:0.75,ground:'#a5b05f',way:'river',clues:['Rich river mud, rice, fish, and clay for building','Floods every year, and no stone, iron ore or copper nearby','Sends rice and dried fish. Needs iron ore, copper and salt']},
 {where:'Where the river’s great bend comes closest to the desert',at:[-3.01,16.77],turn:0.25,ground:'#d6bf7c',way:'river',clues:['A meeting point for boats and camels','Sand, heat, and food that must come from somewhere else','Moves salt from camels to boats, and grain from boats to camels']},
 {where:'The river’s eastern side, near a road into the desert',at:[-0.04,16.27],turn:-1.1,ground:'#c2b06c',way:'river',clues:['River travel, fishing, and a route north through the desert','Two groups to please: river people and desert traders','Sends beads and river goods. Needs copper, glass and salt']},
 {where:'A rocky valley deep in the desert',at:[1.175,18.75],turn:1.15,ground:'#dcc092',way:'road',clues:['Shelter between two lines of hills, on the road to North Africa','Too dry to grow crops with rain','Prepares gold for the trip north. Needs grain from the river']}],
 pieces:['caravan','market','mosque','court','round','workshop','compound','ring','wall','gate','landing','canoe','camels','well','field','palms']},
americas:{title:'Ancient city of the Americas',place:'the Americas',word:'city',canal:false,named:true,
 rules:[],law:null,deal3:null,
 sites:[
 {real:'Teotihuacan',who:'Teotihuacan',today:'Mexico',start:-100,end:800,when:'100 BCE to 800 CE',where:'A high, dry valley in central Mexico',at:[-98.84,19.69],board:0,ground:'#c5b684',
  clues:['Flat land for a planned city, and volcanic glass (obsidian) for tools','More than 100,000 people to house and feed'],part:'The avenue, one pyramid and an apartment compound',
  read:'Around 400 CE, Teotihuacan was one of the largest cities in the world, with at least 125,000 people. Its builders planned it on a grid. A wide avenue about a mile and a half long ran past the giant Pyramids of the Sun and Moon. Most people lived in apartment compounds, each with rooms around open courtyards and a thick outer wall. Sixty to one hundred people shared each one. Workers shaped obsidian, a sharp volcanic glass, into blades. The city had contact with the Maya at Tikal and the Zapotec at Monte Albán. Around 550 CE its main monuments burned. We do not know what its people called the city. The name Teotihuacan came later, from the Aztecs.'},
 {real:'Monte Albán',who:'Zapotec',today:'Mexico',start:-500,end:850,when:'500 BCE to 850 CE',where:'A mountaintop above three valleys',at:[-96.77,17.04],board:0,ground:'#aab072',
  clues:['A view of every road, and a place that is easy to defend','A steep hill with little water'],part:'The flat plaza, ball court and hillside terraces',
  read:'The Zapotec people built their capital, Monte Albán, on top of a mountain in southern Mexico. First they had to reshape the mountain. They cut terraces into its sides and leveled the top into a plaza about 300 meters long. They also built dams and channels to manage water. Around the plaza stood temples, tombs and a ball court. Ball games were played across Mesoamerica for more than sport, and they often had religious meaning. Carved stones at the site show early writing. The city lasted for more than 1,000 years, from about 500 BCE to 850 CE. No one is sure why people left. Zapotec people still live in the region today.'},
 {real:'Tikal',who:'Maya',today:'Guatemala',start:-600,end:900,when:'600 BCE to 900 CE',where:'A tropical rainforest on limestone',at:[-89.62,17.22],board:0,ground:'#7fa353',
  clues:['Limestone for building, trees, and farmland','Heavy rain for months, then a long dry season with no river nearby'],part:'A temple pyramid, reservoir and raised road',
  read:'Tikal was a powerful Maya city in the rainforest of what is now Guatemala. It had palaces, temple pyramids, ball courts and open plazas. Its biggest problem was water. Rain soaked through the limestone ground, and the dry season lasted for months. The Maya built reservoirs to store rainwater. At one of them, scientists found quartz sand and a mineral called zeolite, which people had carried from about 18 miles away to filter the water. Zeolite is still used in water filters today. The Maya were never one country. Tikal was one of many city-states, each with its own ruler. Its center was abandoned around 900 CE, but millions of Maya people live in the region today.'},
 {real:'Chavín de Huántar',who:'Chavín',today:'Peru',start:-1500,end:-300,when:'1500 to 300 BCE',where:'A high mountain valley where two rivers meet',at:[-77.177,-9.593],board:1,ground:'#a3a970',river:true,
  clues:['Stone, and a spot between the coast and the rainforest','About 10,000 feet high, with floods and steep slopes'],part:'The stone temple, circular plaza and drains',
  read:'High in the Andes Mountains of Peru stands the stone temple of Chavín de Huántar. The Chavín culture lasted from about 1500 to 300 BCE, long before the Inca. People traveled from far away to visit the temple. Above ground it had terraces and plazas, including a sunken one shaped like a circle. Inside the temple were dark stone passages called galleries. A network of vents carried air, and drains carried water away. Builders fitted all of this together without iron tools. The site sits in a valley between the desert coast and the rainforest, so it was a place where people and ideas from different regions could meet.'},
 {real:'Huacas de Moche',who:'Moche',today:'Peru',start:1,end:800,when:'1 to 800 CE',where:'A desert coast with a river from the mountains',at:[-78.992,-8.133],board:1,ground:'#e0c58e',river:true,
  clues:['River water, fish from the ocean, and mud for bricks','Almost no rain, then sudden floods in some years'],part:'A giant mudbrick platform, canals and fields',
  read:'The Moche people lived in the desert on the north coast of Peru, starting about 2,000 years ago. Very little rain falls there. They dug canals and built reservoirs that carried river water to their fields. At their capital they raised two enormous platforms called huacas. The Huaca del Sol, or Temple of the Sun, used more than 140 million mudbricks. Many bricks were stamped with marks, which may show who made them. Moche artists also shaped clay pots that look like real people. In some years, a weather pattern called El Niño brought heavy rain and floods. Later, sand covered many of the canals. By about 800 CE, Moche culture had come to an end.'},
 {real:'Cahuachi',who:'Nazca',today:'Peru',start:-200,end:600,when:'200 BCE to 600 CE',where:'A desert valley where the river runs underground',at:[-75.117,-14.819],board:1,ground:'#e4c79a',
  clues:['Hidden water, flat desert, and mud for bricks','One of the driest places on Earth'],part:'Temple mounds, an underground water channel and a ground drawing',
  read:'Cahuachi was a special place for the Nazca people of southern Peru. It had about 40 mounds made of earth and mudbrick. The largest was about 30 meters high. Archaeologists found very little trash or plain cooking pottery, so they think few people lived there all year. Instead, visitors came for festivals and burials, and may have slept in tents. In this desert, the river runs underground in places. The Nazca built underground channels to reach that water. They are most famous for the Nazca Lines, giant drawings made by clearing dark stones from the desert floor. Why did they make them? Many researchers think people walked along the lines during ceremonies.'}],
 pieces:['pyramid','mound','plaza','circle','ball','apartment','thatch','adobe','reservoir','channel','spiral','terrace','crops','avenue','stela','drawing','trees']},
greece:{title:'Greek city-state',place:'ancient Greece',canal:false,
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
ring:{n:'Full wall',d:'A wall all the way around, with one gate',r:0},
wall:{n:'Wall piece',d:'Use a few to protect one side',r:1.3},
gate:{n:'Gate',d:'The way in and out of the wall',r:1.3},
caravan:{n:'Caravan yard',d:'A walled yard where camels and traders rested, with storerooms',r:2},
market:{n:'Market',d:'An open place to trade goods under shade covers',r:1.4},
mosque:{n:'Mosque',d:'A Muslim place of worship, with a prayer hall, courtyard and tower',r:2},
court:{n:'Courtyard house',d:'Flat-roofed rooms around an open yard',r:1.3},
round:{n:'Round house',d:'Mud walls with a cone-shaped thatched roof',r:.95},
workshop:{n:'Workshop',d:'A furnace and yard for ironworkers, potters or bead makers',r:1.2},
compound:{n:'Ruler’s compound',d:'A walled group of buildings, set apart from the town',r:2},
landing:{n:'River landing',d:'Canoes unload here beside the grain stores',r:1.4,wet:1,way:'river'},
canoe:{n:'Canoe',d:'Long boats carried grain, fish and salt on the river',r:.8,wet:1,way:'river'},
camels:{n:'Camels',d:'Camels can cross the desert with little water',r:1},
well:{n:'Well',d:'Water for people and animals. In the desert, a well decides where a town can be',r:.7},
field:{n:'Rice or millet field',d:'Rice grows on wet river land and millet grows on dry land',r:1.5},
palms:{n:'Date palms',d:'They gave food and shade at desert wells',r:1.1},
pyramid:{n:'Stepped pyramid',d:'A tall stack of platforms, often with a temple on top',r:2.4},
mound:{n:'Platform mound',d:'A wide, flat-topped mound for ceremonies or important buildings',r:2.1},
plaza:{n:'Plaza',d:'An open space where many people could gather',r:1.8},
circle:{n:'Sunken round plaza',d:'A circle set below the ground, reached by steps',r:1.6,only:[4]},
ball:{n:'Ball court',d:'A playing field with sloped sides. The game often had religious meaning',r:2.1,only:[1,2,3]},
apartment:{n:'Apartment compound',d:'Rooms around open courtyards, shared by 60 to 100 people',r:1.7,only:[1]},
thatch:{n:'Thatched house',d:'A house with a roof of dried leaves or grass',r:.95,only:[2,3,4]},
adobe:{n:'Mudbrick rooms',d:'Flat-roofed rooms built of adobe, which is dried mudbrick',r:1.1,only:[5,6]},
reservoir:{n:'Reservoir',d:'A pond built to store rainwater',r:1.6},
channel:{n:'Canal or drain',d:'Moves water where people want it',r:1.6},
spiral:{n:'Spiral well',d:'A path winds down to water that runs underground',r:1.4,only:[6]},
terrace:{n:'Terraces',d:'Flat steps cut into a hillside for farming or homes',r:1.8},
crops:{n:'Field',d:'Corn was a main crop in many of these places',r:1.5},
avenue:{n:'Avenue or raised road',d:'Use several in a row to make a longer one',r:1.8},
stela:{n:'Carved stone',d:'Carvings showed rulers, gods and events',r:.7},
drawing:{n:'Ground drawing',d:'Made by clearing dark stones off the desert floor',r:2.2,only:[6]},
trees:{n:'Trees',d:'Wood, shade and fruit',r:1.2},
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
westafrica:[
 ['A market',L=>has(L,'market')],
 ['A caravan yard or river landing',L=>has(L,'caravan')||has(L,'landing')],
 ['At least 4 houses',L=>L.filter(p=>p.kind==='court'||p.kind==='round').length>3],
 ['A structure your group designed',L=>L.some(p=>OWN[p.t])],
 ['A source of water or food',L=>['well','field','palms','landing'].some(t=>has(L,t))],
 ['Your road or river has its own path',(L,d)=>[0,1,2].some(i=>d['canal.'+i])],
 ['Nothing blocks the road or river',(L,d)=>L.length>0&&!L.some(p=>blocks(p,d))],
 ['“Why here?” written for 2 pieces',L=>L.filter(p=>p.note.trim().length>9).length>1]],
americas:[
 ['A pyramid or platform',L=>has(L,'pyramid')||has(L,'mound')],
 ['A place where people gathered',L=>['plaza','circle','ball','avenue'].some(t=>has(L,t))],
 ['Something that solved a water or food problem',L=>['reservoir','channel','spiral','terrace','crops'].some(t=>has(L,t))],
 ['A structure your group designed',L=>L.some(p=>OWN[p.t])],
 ['“Why here?” written for 3 pieces, using your research',L=>L.filter(p=>p.note.trim().length>9).length>2]],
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
/* Pieces that make sense at this site */
const shelfFor=(unit,site)=>UNITS[unit].pieces.filter(t=>{const p=PIECES[t];return(!p.only||p.only.includes(site))&&(!p.way||p.way===siteOf(unit,site).way)});
const pieceName=(t,d)=>OWN[t]&&d['own.'+OWN[t]+'.name']||PIECES[t].n;
