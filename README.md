# vanir.heim

The vanir.heim website: apps, mods, projects and 3D art. Served by GitHub Pages at https://vanirheim.com.

- `index.html`, `suite.html`, `mods.html`, `projects.html`, `portfolio.html`: one file per page. Each holds a desktop and a phone version; the screen width picks one.
- `book.html`: the booking form. `book.js` checks it and sends it to the owner's inbox through [Web3Forms](https://web3forms.com); the services on offer and the (public) form key are at the top of that file.
- `music.js`: the song player in Art > Music.
- `vh.js`: the small runtime that turns a page's template and its `Component` class into the live page.
- `nero.js`: Nero the cat, who roams the panels, chases the cursor and sleeps next to the computer. Stands alone; with reduced motion on he just sleeps.
- `links.js`: gives every item its own address (`#apps/writer`), so the Back button works and anything can be linked to.
- `promo.js`: the app films with the Burrow / Glass slider. Each `media/promo-*.mp4` holds two films in step, the Burrow look above the Glass look; the script draws them on one picture with the handle between.
- `vendor/`: React 18.3.1 production builds (MIT, see `vendor/LICENSE-react.txt`).
- The intro: its sounds (shutter, letter beeps, data chatter, scan sweeps, hum) are made in the page with Web Audio; only the voice is a recording (`media/intro-voice.mp3`, with each word's start time in `media/intro-voice.json`). The voice is computer speech from an open-licence voice; its credits are in `media/LICENSE-intro-voice.txt`.
- `media/`: screenshots, pictures and clips. `share-*.png` are the pictures shown when a page is shared; `icon-*.png` are the tab and phone icons.

Download buttons ask the GitHub API for each app's latest release when a pop-up opens, so new releases show up without editing the site.
