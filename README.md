# Abhinav Karir: portfolio website

My personal site, laid out as a train route: about me, my career, a puzzle, my projects, the thinking behind them, and videos.

- `index.html`: home page. Its styles are in `css/home.css` and its code in `js/home.js`. The page's markup sits in the `<template>` at the bottom; a drawn copy above it lets the page read without JavaScript
- `css/site.css`: shared by the resume, the two games and the lost page
- `js/sfx.js`: the station chimes, made in code
- `resume.html` and `files/Abhinav-Karir-Resume.pdf`: one-page resume
- `play/missing-laptops.html`: the Missing Laptops game (rules in `js/logic.js`, data in `js/data.js`, page code in `js/game.js`)
- `play/rescue-echo.html`: the Rescue Echo game (rules in `js/echo-logic.js`, page code in `js/echo-game.js`)
- `play/snowplow.html`: The $46,000 Snowplow, a one-minute story about a broken purchasing process (fonts in `play/snowplow-fonts.css`, link picture in `play/snowplow.jpg`)
- BA Quest Academy: the Work section links to my user-story learning game at https://abhinavkarir.github.io/ba-quest-academy/ (its own repository)
- `files/certificates/`: my LinkedIn Learning certificates
- `media/`: my ad (Mind the gap), the BA Quest Academy trailer and two BA Quest videos, a 20-second look at Dollars & Devices, The $46,000 Snowplow in 45 seconds, and the Project Echo documentary
- `404.html`, `robots.txt`, `sitemap.xml`: the lost-page screen and the files that help search engines
- `js/count.js`: counts visits without cookies. Off until a GoatCounter site code is added
- `.github/workflows/keep-awake.yml`: visits the live dashboard every 2 hours so Streamlit doesn't put it to sleep
- `fonts/`: the site's fonts, with their licences
- `tests/`: checks for the game rules, and for things that must never appear on the site (phone number, address, broken links)

Run the checks with `npm test` (Node 22). To check that no teammate is named, list their names one per line in `tests/private-words.txt`. That file is never uploaded.

Plain HTML, CSS and JavaScript, hosted on GitHub Pages. All data in the game and the dashboards is fictional or sample data.

**How this was built:** I set the direction and review every change. AI tools helped build this site and my dashboards.
