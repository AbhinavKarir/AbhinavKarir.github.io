# Abhinav Karir: portfolio website

My personal site: who I am, what role I'm looking for, my best dashboard, and an arcade of projects with a one-minute analyst game.

- `index.html`: home page
- `resume.html` and `files/Abhinav-Karir-Resume.pdf`: one-page resume
- `play/missing-laptops.html`: the Missing Laptops game (rules in `js/logic.js`, data in `js/data.js`, page code in `js/game.js`)
- `play/rescue-echo.html`: the Rescue Echo game (rules in `js/echo-logic.js`, page code in `js/echo-game.js`)
- BA Quest Academy: the last arcade cabinet links to my user-story learning game at https://abhinavkarir.github.io/ba-quest-academy/ (its own repository)
- `files/certificates/`: my LinkedIn Learning certificates
- `media/`: the Project Echo documentary
- `fonts/`: the site's fonts, with their licences
- `tests/`: checks for the game rules, and for things that must never appear on the site (phone number, address, broken links)

Run the checks with `npm test` (Node 22). To check that no teammate is named, list their names one per line in `tests/private-words.txt`. That file is never uploaded.

Plain HTML, CSS and JavaScript, hosted on GitHub Pages. All data in the game and the dashboards is fictional or sample data.

**How this was built:** I set the direction and review every change. AI tools helped build this site and my dashboards.
