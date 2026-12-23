# City State

A student web app for three Robert Adams Middle School units, built with Google Apps Script:

- **Grade 6, West Africa:** build a trading town (standards 6.T4a and 6.T4b)
- **Grade 6, Americas:** rebuild an ancient city of Mexico, Guatemala or Peru from research (standards 6.T5a to 6.T5c)
- **Grade 7, Greece:** build a Greek city-state (standard 7.T4b)

Groups of students open their site with a group code, then work through six screens:
site report, city card, 3D design, city build, trade, and the class map. The Americas unit has five: its cities are
real and come from different centuries, so they are named from day 1 and there is no trading.

## Set it up (about 10 minutes)

1. Make a new Google Sheet. Choose **Extensions > Apps Script**.
2. Replace everything in `Code.gs` with [apps-script/Code.gs](apps-script/Code.gs).
3. Click **+ > HTML**, name the file `Index`, and replace its contents with
   [apps-script/Index.html](apps-script/Index.html). Save.
4. Reload the Sheet. A **City State** menu appears. Choose **1. Set up this sheet** and approve access.
5. On the **Classes** tab, list your classes. The unit must be `West Africa`, `Americas` or `Greece`.
6. Choose **City State > 2. Make group codes**. The **Groups** tab now has six codes per class, one per site.
7. In Apps Script, choose **Deploy > New deployment > Web app**. Set *Execute as* to **Me** and
   *Who has access* to **anyone in your school's domain**. Copy the link ending in `/exec`.
8. Post the link in Google Classroom and give each group its code.
   You can also give a group a direct link: `<your link>?g=CODE`.

After changing the code, use **Deploy > Manage deployments > Edit > New version**, or students keep seeing the old one.

## Running it

- Student writing shows up in readable columns on the **Groups** tab as groups save.
- **Show the real cities** (Classes tab) reveals which real city grew on each site. Leave it off until the last day.
  It does nothing in the Americas unit.
- **Hide from class** (Groups tab) hides one group's city from the others.
- **Design** is where students make their own structures from basic shapes, sized in millimeters. A group has four
  design slots, so each pair can work on its own. Finished designs can go on the city tile.
- **Print files** are STL files. A design prints on its own at 100, 150 or 200 percent, and a whole city tile is
  100 mm wide. Open the file in your printer's slicer software. The app checks for floating shapes, long overhangs
  and thin parts, but print one test first.
- Reflections are individual work, so they are not in the app. Collect them in Google Classroom.

## What it stores

Only group work, in your Sheet. The app does not ask for or record names, emails or student accounts.
Anyone in the domain with a group's code can edit that group's city.
The page loads its 3D library from cdnjs.cloudflare.com and its font from Google Fonts.

## Changing it

Edit `src/`, then run `node build.js`. That rebuilds `apps-script/Index.html` and the sample-data demo in `demo/`.
Site clues, choices and pieces are in `src/units.js`. The real-city text is in `apps-script/Code.gs`.

`THREE_JS=path/to/three.min.js node test/run.js` runs the page against `Code.gs` with a stand-in for Google Sheets
(needs Playwright and three.js r128).

The site clues and real-city notes are simplified and need a social studies teacher's check.
