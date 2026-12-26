# Abhinav Karir: portfolio website

My personal site: who I am, what role I'm looking for, my best dashboard, and an arcade of projects with a one-minute analyst game.

- `index.html`: home page
- `resume.html` and `files/Abhinav-Karir-Resume.pdf`: one-page resume
- `play/missing-laptops.html`: the Missing Laptops game (rules in `js/logic.js`, data in `js/data.js`, page code in `js/game.js`)
- `play/rescue-echo.html`: the Rescue Echo game (rules in `js/echo-logic.js`, page code in `js/echo-game.js`)
- `play/snowplow.html`: The $46,000 Snowplow, a one-minute story about a broken purchasing process (fonts in `play/snowplow-fonts.css`, link picture in `play/snowplow.jpg`)
- BA Quest Academy: the first arcade cabinet links to my user-story learning game at https://abhinavkarir.github.io/ba-quest-academy/ (its own repository)
- `files/certificates/`: my LinkedIn Learning certificates
- `media/`: the arcade trailer, the BA Quest Academy trailer, a 20-second look at Dollars & Devices, The $46,000 Snowplow in 45 seconds, and the Project Echo documentary
- `404.html`, `robots.txt`, `sitemap.xml`: the lost-page screen and the files that help search engines
- `js/count.js`: counts visits without cookies. Off until a GoatCounter site code is added
- `.github/workflows/keep-awake.yml`: visits the live dashboard every 6 hours so Streamlit doesn't put it to sleep
- `fonts/`: the site's fonts, with their licences
- `tests/`: checks for the game rules, and for things that must never appear on the site (phone number, address, broken links)

Run the checks with `npm test` (Node 22). To check that no teammate is named, list their names one per line in `tests/private-words.txt`. That file is never uploaded.

Plain HTML, CSS and JavaScript, hosted on GitHub Pages. All data in the game and the dashboards is fictional or sample data.

**How this was built:** I set the direction and review every change. AI tools helped build this site and my dashboards.
