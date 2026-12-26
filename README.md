# City State

A student web app for three Robert Adams Middle School units, built with Google Apps Script:

- **Grade 6, West Africa:** build a trading town (standards 6.T4a and 6.T4b)
- **Grade 6, Americas:** rebuild an ancient city of Mexico, Guatemala or Peru from research (standards 6.T5a to 6.T5c)
- **Grade 7, Greece:** build a Greek city-state (standard 7.T4b)

Students sign in with their school Google accounts and land in their own group. They work through six screens:
site report, city card, 3D design, city build, trade, and the class map. The Americas unit has five: its cities are
real and come from different centuries, so they are named from day 1 and there is no trading.

## Set it up (about 10 minutes, once)

Do this with your school account. The account that sets it up is the admin.

1. Go to [script.google.com](https://script.google.com) and click **New project**. Name it `City State`.
   Do not start from a Sheet. The app makes its own.
2. Replace everything in `Code.gs` with [apps-script/Code.gs](apps-script/Code.gs).
3. Click **+ > HTML**, name the file `Index`, and replace its contents with
   [apps-script/Index.html](apps-script/Index.html).
4. Click the gear (**Project Settings**) and check **Show "appsscript.json" manifest file in editor**. Go back to the
   editor and replace the contents of `appsscript.json` with [apps-script/appsscript.json](apps-script/appsscript.json). Save.
5. Choose **Deploy > New deployment > Web app**. Set *Execute as* to **Me** and *Who has access* to
   **anyone in your school's domain**. Approve access when Google asks. Copy the link ending in `/exec`.
6. Open that link yourself before anyone else does. This makes the "City State data" Sheet in your Drive.
7. Open **Teachers** on the page and add the social studies teachers. They use the same link and see only their own classes.
8. Each teacher opens **Add a class**, pastes a class list or chooses the grades file downloaded from Google Classroom,
   and clicks **Fill the groups evenly** or moves names by hand. The admin can also pick one of their own Google Classroom classes.
9. Post the link in Google Classroom. Share only that link, never the project or the Sheet.

If your school blocks the Google Classroom permission, delete the three `classroom` lines under `oauthScopes` and the
whole `dependencies` part in `appsscript.json`. Everything works except the "Choose from Google Classroom" button.

After changing the code, use **Deploy > Manage deployments > Edit > New version**, or everyone keeps seeing the old one.
An earlier version used group codes and a Sheet you made yourself. This version does not read that Sheet, so start a new project.

## Running it

- **Class screen** is the page for the projector. It shows the day of the unit, today's mission and question, one timer,
  how far each group is, and who needs help. Type when class ends or tap 10 to 45 minutes. The timer turns orange with
  5 minutes left and red at the end. It rings when a group asks for help.
- The class screen moves to the next day of the unit by itself, on the first date after you ran the timer. Use the
  arrows to change the day and **Change words** to type your own mission or question. Students land on that day's step.
- The class screen never shows student names, emails or what a group wrote when it asked for help.
- **Progress** shows every group and step: not started, working, turned in, approved or sent back. Click a box to see the work. Groups press
  **Turn in** themselves and can take it back.
- **Review** opens beside a group's work when you click a box on Progress. Tap a comment or type one, pick a score, then
  **Approve** or **Send back**. The next step waiting opens by itself. A step that is sent back stays marked on the group's
  screen, with your comment, until they turn it in again. Groups see comments but not scores.
- **Grades** lists each student with their group's points and downloads as a spreadsheet. The points follow the unit
  overviews and are in `src/plan.js`. Grades are not sent to Google Classroom.
- **Aa** on every student screen sets the language (English or Brazilian Portuguese), read aloud, text size, letters and
  spacing. The choices stay in that browser. Teacher pages and the class screen do not change. The Portuguese was written
  by an AI, so have a fluent speaker check it. It is all in `src/pt.js`.
- **Listen** reads one part of the page. With read aloud on, students can tap any words, or press **Read page**.
- **Confusing?** marks the step a student is on and asks why. On the class map near the end of the unit, students rate
  the project. **Ratings** shows teachers the counts with no names. End ratings show once 5 students have answered.
- **I'm stuck** sends a request with an optional note. The teacher sees it on Progress and presses **Helped**.
- **Print queue**, on the page with your classes, lists every approved design and city tile with its size. Download a
  file, then mark it printing or printed. Groups see the mark, and you see a note if they change a design afterward.
- **Map** on the class screen shows the 3D class map on the projector. Step through the cities or press **Start tour**,
  which shows each one for 30 seconds. Hidden groups stay hidden. Real places show only after you show the real cities.
- **Groups** shows who is in each group and when each last saved. **See their work** opens a group's screens.
  Changes you make to their work there are not saved.
- **Show the real cities** tells students which real place grew on each site. Leave it off until the last day.
  The Americas unit does not have it.
- **Hide from class** hides one group's city from the other groups.
- If you move a student who is working, their page switches to the new group by itself. The old group keeps its work.
- If Google is busy, a student's page says so and tries again by itself.
- A copy of the data Sheet is made each day that a teacher opens the app. The admin sees the latest eight under
  **Data and backups**. Older ones stay in the admin's Drive until deleted.
- **Design** is where students make their own structures from basic shapes, sized in millimeters. A group has four
  design slots, so each pair can work on its own. Finished designs can go on the city tile.
- **Print files** are STL files. A design prints on its own at 100, 150 or 200 percent, and a whole city tile is
  100 mm wide. Open the file in your printer's slicer software. The app checks for floating shapes, long overhangs
  and thin parts, but print one test first.
- Reflections are individual work, so they are not in the app. Collect them in Google Classroom.

## What it stores

School emails, first names with a last initial, which class and group each student is in, the group's work, and the teacher's
comments and scores. It is all in
one Sheet in the admin's Drive. When a teacher pastes a list or chooses a grades file, last names and grades are dropped in
the teacher's browser and never sent. Students see the names in their own group only, and never an email but their own.
Site reports are visible to the group and the teacher.

At the end of the year, delete the "City State data" Sheet and the "City State backup" copies from Drive.
To start again, make a new project. The page loads its font from Google Fonts. Everything else is inside the app.

## Changing it

Edit `src/`, then run `node build.js`. That rebuilds `apps-script/Index.html` and the sample-data demo in `demo/`.
Site clues, choices and pieces are in `src/units.js`. The daily missions and questions are in `src/plan.js`. The real-city text is in `apps-script/Code.gs`.

`src/teacher.js` has the teacher pages, `src/screen.js` the class screen, `src/review.js` reviews and grades, `src/easy.js` reading
settings and ratings, `src/look.js` how the 3D views look (it never touches print files), `src/pt.js` the Portuguese, and `src/extras.js` the print queue and projector map. `src/fake.js` is a stand-in for Google Sheets, used by the tests and the demo.
`node test/server.js` checks `Code.gs`. `node test/run.js [folder] [app|teach|demo]` checks the pages (needs Playwright).
`node test/easy.js` checks reading settings, Portuguese and ratings, and `node test/extras.js` the print queue and projector map. `node test/look.js` draws every 3D view with the full look.

The site clues and real-city notes are simplified and need a social studies teacher's check.
