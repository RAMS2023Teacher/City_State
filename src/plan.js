/* The day-by-day plan behind the class screen. Each day: the app step students land on (blank when the day is off the
   app), today's mission, and a question to talk about. It follows the unit overviews. Teachers can type over the words. */
const PLAN={
westafrica:[
 ['','Look closely at the artifacts and write three questions about them.','What do we already think about ancient Africa, and what does the evidence show?'],
 ['','Map the Sahara, the Niger River, and where gold and salt come from.','Why would people cross a desert to trade?'],
 ['site','Study your site. Find two strengths and one problem.','Would you settle here? What on the map makes you say that?'],
 ['','Read about gold and salt. Then trade across the class without a shared language.','Who gained from this trade, who did not, and why?'],
 ['','Study real homes, markets and mosques. Then sketch your town.','Who lived and worked in these towns? Whose stories are hard to find?'],
 ['design','Learn the Design screen and start one structure.','Which shapes do you see in the real buildings?'],
 ['build','Finish your structures and place them on your tile.','What does your town need that it does not have yet?'],
 ['design','Run the print check, fix problems and save your print files.','What did your model leave out? Does that matter?'],
 ['card','Finish your town card and make two trade deals.','What makes a trade fair to both towns?'],
 ['map','Put the map together and visit every town.','Which town made the smartest use of its land?'],
 ['map','Meet the real towns and compare one with yours.','How did trade shape these towns?']],
americas:[
 ['','List what buildings can tell us. Then meet the six cities.','What do the buildings in our town say about what we value?'],
 ['','Map the mountains, rainforest, deserts and coasts of Central and South America.','Which of these places would be hardest to build a city in?'],
 ['site','Read about your city. Find two strengths and one problem.','Why did people build a city here?'],
 ['','Take notes from at least two sources.','How can you tell whether a source can be trusted?'],
 ['','Study pictures of real structures. Choose what to build and sketch it.','What does this structure tell us about the people who built it?'],
 ['design','Learn the Design screen and start one structure.','Which shapes do you see in the real buildings?'],
 ['build','Finish your structures and place them on your tile.','How did people here solve their biggest problem?'],
 ['design','Run the print check, fix problems and save your print files.','What did your model leave out? Does that matter?'],
 ['card','Write your museum card and place your society on the timeline.','What does this society give the modern world?'],
 ['map','Put the two boards together and visit every city.','What do you notice when you see all six cities together?'],
 ['map','Compare two cities: how each solved its problem and what it valued.','Which two cities have the most in common?']],
greece:[
 ['','Make a class checklist of what a polis needs.','Why did Greece have many city-states instead of one country?'],
 ['','Map Greece and its reach across the Mediterranean.','How does the sea connect people? How does it keep them apart?'],
 ['site','Study your site. Find two strengths and one problem.','Would you settle here? What on the map makes you say that?'],
 ['','Compare Athens and Sparta: who ruled, who could vote and who could not.','Whose voices were left out in each city?'],
 ['','Tour a Greek city, study the building types and choose a structure.','What was each building for, and who used it?'],
 ['card','Plan your city: draft its constitution and sketch the tile.','Who should make the rules in a city?'],
 ['design','Learn the Design screen and start your pair’s structure.','Which shapes do you see in a Greek temple?'],
 ['build','Finish your structures and place them on your tile.','What does your city need that it does not have yet?'],
 ['design','Swap with the other pair, run the print check and save your files.','What did your model leave out? Does that matter?'],
 ['card','Finish your city card and make two trade deals.','What makes a trade fair to both cities?'],
 ['map','Put the map together and visit every city.','Which city made the smartest use of its land?'],
 ['map','Meet the real cities. Compare governments then and now.','How is our democracy like the one in Athens? How is it different?']]
};
/* The steps a group turns in, with short names for tables */
const STEPS=unit=>[['site',UNITS[unit].named?'City report':'Site report'],['card',UNITS[unit].named?'Museum card':UNITS[unit].word==='town'?'Town card':'City card'],['design','Design'],['build','Build']].concat(UNITS[unit].named?[]:[['trade','Trade']]);
const stepName=(unit,k)=>(STEPS(unit).find(s=>s[0]===k)||['','Class map'])[1];
/* Points for the parts each group is graded on, from the unit overviews. The rest is individual and stays in Google Classroom. */
const REPORT=[10,'Uses map evidence for each strength and problem'],DEALS=w=>[5,'Each deal makes sense for what both '+w+' have and need'];
const GRADED={
westafrica:{site:REPORT,card:[10,'Explains how the land led to at least two choices'],build:[10,'Has every required part, the road or river connects, and it matches the approved sketch'],trade:DEALS('towns')},
americas:{site:REPORT,card:[10,'Explains what the city shows about its people’s values'],build:[10,'Has every required part and matches real evidence and the approved sketch']},
greece:{site:REPORT,card:[10,'Explains how the land led to at least two choices, and says who rules and who can vote'],build:[10,'Has every required part, matches the approved sketch, and each main structure follows Greek design principles'],trade:DEALS('cities')}};
const ALONE={westafrica:'The reflection (15 points) is individual, so grade it in Google Classroom.',americas:'Research notes (5 points) and the reflection (15 points) are individual, so grade them in Google Classroom.',greece:'The reflection (15 points) is individual, so grade it in Google Classroom.'};
/* Ready-made comments: praise first, then things to fix. unit narrows one to the units it fits. */
const COMMENTS={
site:[['Strong evidence from the map.','Clear and specific.'],['Say what on the map shows this.','Add a second strength.','Explain why this is a problem.']],
card:[['Your reasons are clear.','I can picture this place.'],['Connect your choices to the land.','Say how you know.','Some boxes are empty.']],
design:[['Strong structure, ready to print.','It looks like the real buildings you studied.'],['Fix what the print check found.','Add detail so we can tell what it is.','Give the structure a name.']],
build:[['Every piece has a reason.','Your tile uses the land well.'],['Something on the checklist is missing.','Explain why more of your pieces are there.','Match your approved sketch.']],
trade:[['Both sides get something they need.','Fair and realistic deals.'],['Trade for something you need.','Offer something your land really has.','Make a second deal.']]};
