'use strict';
// What the two repositories contain before anybody has pushed anything (dev.js). [t0]: when that was, in milliseconds.
const DevSeed = {
  /** The line everything about the Roundabout turns on (backend.js). */
  ROUTE: {
    old: 'def edge_cost(metres, turns, calm):\n    return metres + turns * 5\n',
    bug: 'def edge_cost(metres, turns, calm):\n    # BUG: Fork -> Roundabout gives 12 + 5 - 20 = -3\n    return metres + turns * 5 - calm\n',
    maths: 'def edge_cost(metres, turns, calm):\n    # see notebook page 14\n    return metres + turns * 4 - calm * 2\n',
  },
  TEXTS: `// What the app says first. Short. People are standing in a corridor.

const val GUIDE = "I'm your campus guide."
const val WHERE = "Where would you like to go?"
`,
  NIGHT: `# Ways home between 00:00 and 06:00, for RouteHome. Issue #11.
# from, to, when it opens, what it costs. A way always costs at least 1.

WAYS = [
]
`,
  SETTINGS: `# settings. working fine, please don't touch. pintu
import os

DEBUG = True
MAIL_HOST = "smtp.xmail.com"
MAIL_PORT = 587
MAIL_USER = "contact@pintu.click"
MAIL_PASS = "chai bhat momo roti"  # auto generated only
`,
  TEST_ROUTE: `from backend.route import edge_cost

def route_never_below_zero():
    assert edge_cost(12, 1, 20) >= 1
`,
  TEST_NIGHT: `from backend.night import WAYS

def every_way_costs_something():
    for way in WAYS:
        assert way.cost >= 1
`,
  TODO: `[x] home page
[x] MeetKarlo
[ ] ChaiMate: third mockup
[ ] ChaiMate: third mockup (moved from March)
[ ] BachaKucha: after ChaiMate
[ ] about page: animation on scroll. how?? (branch: about)
[ ] change "Your name"
[ ] domain
`,
  smartqrnav(t0) {
    const end = t => t.replace(/\n*$/, '\n'), code = k => end(Desk.CODE[k]), more = k => end(Web.GITEA.PREVIEWS[k]), R = this.ROUTE;
    const night = days => { const d = new Date(t0 - days * 864e5); d.setHours(3, 3, 0, 0); return d.getTime(); }, c = (id, who, ago, msg, set, from) => ({id, who, mail: who === 'unknown' ? 'nobody@localhost' : who + '@xielitagt.in', time: ago < 0 ? night(-ago) : t0 - ago * 6e4, msg, set, from});
    return {name: 'smartqrnav', url: 'git.xielitagt.in/pintu/smartqrnav', me: ['you', 'you@xielitagt.in'], commits: [ // minutes ago; -8: at 03:03, eight nights ago
      c('0b77f2d9c1', 'sujit', 172800, 'chore: initial QR checkpoint schema', {'README.md': code('README.md'), '.gitignore': more('.gitignore'), Makefile: more('Makefile'), 'backend/route.py': R.old}),
      c('303a000303', 'unknown', -8, 'help\n\nFrom this computer. Nobody in the building.', {}),
      c('303c000303', 'unknown', -7, 'check the last picture', {}),
      c('e5d198a303', 'you', 9000, 'revert 303a..303c. Not funny, whoever it was.\n\nI wasn\'t logged in. Neither was B.', {}),
      c('7c02e4185d', 'you', 8600, 'feat(orb): softer wind feedback', {'android-app/AuraOrb.kt': code('AuraOrb.kt')}),
      c('a91f0b238c', 'you', 5800, 'fix(lift): announce floor before door opens', {'android-app/Texts.kt': this.TEXTS}),
      c('4f21c8e2aa', 'you', 4300, 'feat(docker): self-hosted gitea + api compose', {'docker-compose.yml': code('docker-compose.yml'), '.env.example': more('.env.example')}),
      c('90013d7b04', 'pintu', 1500, 'update', {'android-app/ObstacleDetector.kt': code('ObstacleDetector.kt'), 'backend/settings.py': this.SETTINGS}),
      c('90029a1f10', 'pintu', 480, 'fix merge', {'android-app/SosDetector.kt': code('SosDetector.kt')}),
      c('9d124e8c01', 'you', 420, 'fix(route): restore obstacle checks after merge', {'backend/route.py': R.bug}),
      c('0beafb3aa3', 'you', 120, 'feat(sim): walkable campus prototype and evening routines', {'android-app/RouteHome.kt': code('RouteHome.kt'), 'backend/night.py': this.NIGHT, 'tests/test_route.py': this.TEST_ROUTE, 'tests/test_night.py': this.TEST_NIGHT}),
      c('d4a7000312', 'pintu', 1440, 'maths from notebook', {'backend/route.py': R.maths}, ['4f21c8e2aa']),
    ], branches: {main: '0beafb3aa3', 'math-draft': 'd4a7000312', 'archive/2025': '0b77f2d9c1'}};
  },
  portfolio(t0) {
    const S = this.SITE, soon = (cls, name, line, k) => `<!doctype html>
<title>${name}</title>
<link rel="stylesheet" href="style.css">
<main class="soon ${cls}">
  <a class="back" href="index.html">Home</a>
  <h1>${name}</h1>
  <p>${line}</p>${k ? `
  <div class="mockups">
    <img src="mockups/${k}-1.png" alt="${name}, first page">
    <img src="mockups/${k}-2.png" alt="${name}, list">
  </div>` : ''}
  <p class="wait">Coming soon…</p>
</main>
`, png = '\u0089PNG\n', jpg = '\u00ff\u00d8 JFIF\n', chai = soon('two', 'ChaiMate', 'Find. Sip. Split the bill.', 'chaimate'), c = (id, ago, msg, set, from) => ({id, who: 'you', mail: 'you@xielitagt.in', time: t0 - ago * 6e4, msg, set, from}), pics = l => Object.fromEntries(l.map(k => [`photos/${k}.jpg`, jpg]));
    return {name: 'portfolio', url: 'git.xielitagt.in/you/portfolio', me: ['you', 'you@xielitagt.in'], commits: [
      c('51ab20c7e4', 130000, 'first page', {'index.html': S.index, 'style.css': S.css, Dockerfile: S.docker, 'TODO.md': this.TODO, ...Object.fromEntries(['code', 'play', 'users', 'chat'].map(k => [`icons/${k}.svg`, '<svg></svg>\n']))}),
      c('6cd1f08a92', 90000, 'MeetKarlo, finally', {'meetkarlo.html': S.meetkarlo, 'mockups/meetkarlo-1.png': png, 'mockups/meetkarlo-2.png': png}),
      c('8e07b3d415', 60000, 'ChaiMate: two mockups', {'chaimate.html': chai, 'mockups/chaimate-1.png': png, 'mockups/chaimate-2.png': png, 'mockups/chaimate-3.png': ''}),
      c('a2f96c10de', 59000, 'ChaiMate: move button', {}), c('b7710e5c3a', 58900, 'ChaiMate: move button back', {}),
      c('c35d8a94f1', 30000, 'BachaKucha: two mockups', {'bachakucha.html': soon('three', 'BachaKucha', 'Yesterday\'s dinner, today\'s idea.', 'bachakucha'), 'mockups/bachakucha-1.png': png, 'mockups/bachakucha-2.png': png, 'mockups/bachakucha-3.png': ''}),
      c('d90e2b6718', 9000, 'coming soon. it is coming', {'about.html': soon('one', 'About me', 'I know what I want to say. It just doesn\'t move yet.')}),
      c('e61c4f8b07', 4000, 'about page, does not move', {'about.html': S.about, 'style.css': S.css + S.slides, ...pics(['me', 'gate', 'corridor', 'desk', 'road', 'floor', 'badminton', 'coffee', 'x_sky', 'x_lunch'])}, ['d90e2b6718']),
    ], branches: {main: 'd90e2b6718', about: 'e61c4f8b07'}};
  },
  SITE: {
    docker: 'FROM nginx:1.27-alpine\nCOPY . /usr/share/nginx/html\n',
    index: `<!doctype html>
<title>Your name</title>
<link rel="stylesheet" href="style.css">
<main>
  <h1>Your name</h1>
  <p class="intro">I'm a UX engineer. I don't start with tools. I start with whatever is annoying people, and then it annoys me too.</p>
  <a class="pill" href="about.html">Know more about me</a>
  <p class="line"><span>JavaScript • User research • Wireframes • Linux • Paper prototypes • C/C++ • Saying "it depends" • Usability testing • </span><span>JavaScript • User research • Wireframes • Linux • Paper prototypes • C/C++ • Saying "it depends" • Usability testing • </span></p>
  <section class="cards">
    <a class="card three" href="bachakucha.html"><i>3</i><b>BachaKucha</b><small>Yesterday's dinner, today's idea.</small></a>
    <a class="card two" href="chaimate.html"><i>2</i><b>ChaiMate</b><small>Find. Sip. Split the bill.</small></a>
    <a class="card one" href="meetkarlo.html"><i>1</i><b>MeetKarlo</b><small>Plan. Meet. Cancel.</small></a>
  </section>
  <footer>
    <nav>
      <a href="https://git.xielitagt.in/you/portfolio"><img src="icons/code.svg" alt="Code"></a>
      <a href="https://xoutube.com"><img src="icons/play.svg" alt="Xoutube"></a>
      <a href="https://xocial.com"><img src="icons/users.svg" alt="Xocial"></a>
    </nav>
    <p>Designed in 2025. Still moving one button.</p>
  </footer>
</main>
`,
    meetkarlo: `<!doctype html>
<title>MeetKarlo</title>
<link rel="stylesheet" href="style.css">
<main class="case one">
  <a class="back" href="index.html">Home</a>
  <h1>MeetKarlo</h1>
  <p class="intro">Plan. Meet. Cancel.</p>

  <h2>Have you ever planned a tea with six people?</h2>
  <p>Two come. One of them is you.</p>

  <h2>Research</h2>
  <p>I asked five friends. Three answered. One asked if there would be food.</p>

  <h2>What hurts</h2>
  <ul>
    <li>"Let's meet" has no date.</li>
    <li>Everybody says "I'm on the way" from bed.</li>
    <li>Nobody wants to be the one who cancels.</li>
  </ul>

  <h2>Sketches</h2>
  <img src="mockups/meetkarlo-1.png" alt="MeetKarlo on a laptop, twelve meets and nobody free">

  <h2>First try</h2>
  <p>Create event, invite, remind. People pressed "Maybe". All of them.</p>

  <h2>Fix</h2>
  <p>I removed "Maybe". Attendance went up. So did complaints.</p>
  <img src="mockups/meetkarlo-2.png" alt="MeetKarlo on two phones, one shows a ticket">

  <h2>What I learnt</h2>
  <p>People don't need a better calendar. They need a polite way to say no.</p>
</main>
`,
    about: `<!doctype html>
<title>About me</title>
<link rel="stylesheet" href="style.css">
<main class="wide">
  <section class="slide">
    <h2 class="huge">Hello?</h2>
    <small class="doubt a">I've written this page eleven times.</small>
    <small class="doubt b">Every version sounds like a cover letter.</small>
    <small class="doubt c">If I say everything, nobody scrolls.</small>
    <small class="doubt d">If I say little, HR asks why.</small>
  </section>
  <section class="slide one">
    <img class="me" src="photos/me.jpg" alt="Me, in a green hoodie">
    <h2>I'm Your name.</h2>
    <p>I fix things nobody complained about.</p>
    <small>* They complained later.</small>
  </section>
  <section class="slide">
    <h2>The drawer</h2>
    <div class="wall">
      <img src="photos/gate.jpg"><img src="photos/corridor.jpg"><img src="photos/desk.jpg">
      <img src="photos/road.jpg"><img src="photos/floor.jpg"><img src="photos/badminton.jpg">
      <img src="photos/coffee.jpg"><img src="photos/x_sky.jpg"><img src="photos/x_lunch.jpg">
    </div>
    <p>None of these are finished. Some aren't even mine.</p>
  </section>
  <section class="slide two">
    <h2>FanRemote</h2>
    <p>The hostel fan had two speeds: off and helicopter.</p>
    <p>I built a remote. Now it has five. Four are helicopter.</p>
  </section>
  <section class="slide three">
    <h2>Samosa Khata</h2>
    <p>Class 8. Who has paid, and who says he has paid.</p>
  </section>
  <section class="slide">
    <h2>Turns out there's a word for this.</h2>
    <p>I looked it up. Then I looked up the fees.</p>
    <small>Thank you for scrolling. Most people don't.</small>
    <a class="pill" href="index.html">Home</a>
  </section>
</main>
`,
    css: `:root {
  --paper: #fbf6ec;
  --ink: #1f1915;
  --one: #ddd3ec;
  --two: #e6cdc8;
  --three: #f3e2bd;
}

body {
  background: var(--paper);
  color: var(--ink);
  font: 18px/1.55 "Rubik", sans-serif;
}
main { max-width: 900px; margin: 0 auto; padding: 56px 36px 40px; }
h1, h2, .card b { font-family: "Bricolage Grotesque", sans-serif; line-height: 1.05; }
h1 { margin: 0 0 18px; font-size: 76px; letter-spacing: -2px; }
h2 { margin: 44px 0 8px; font-size: 28px; }
p { margin: 0 0 14px; }
a { color: inherit; }

.intro { max-width: 560px; font-size: 21px; }
.pill, .back { display: inline-block; padding: 9px 20px; border: 1.8px solid var(--ink); border-radius: 99px; text-decoration: none; }
.pill:hover, .back:hover { background: var(--ink); color: var(--paper); }

/* the running line */
.line { display: flex; margin: 48px 0 28px; overflow: hidden; font: 15px "JetBrains Mono", monospace; white-space: pre; }
.line span { flex: none; animation: run 40s linear infinite; }
@keyframes run { to { transform: translateX(-100%); } }

/* the three cards */
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.card { position: relative; display: flex; flex-direction: column; justify-content: flex-end; min-height: 250px; padding: 20px; box-sizing: border-box; overflow: hidden; border: 1.8px solid var(--ink); border-radius: 18px; text-decoration: none; }
.card i { position: absolute; top: -34px; right: 8px; font: 700 190px/1 "Bricolage Grotesque", sans-serif; color: var(--paper); opacity: .75; }
.card b { position: relative; font-size: 27px; }
.card small { position: relative; font-size: 15px; }
.card:hover i { top: -24px; }
.one { background: var(--one); }
.two { background: var(--two); }
.three { background: var(--three); }

footer { margin-top: 56px; font-size: 15px; }
footer nav { display: flex; gap: 22px; margin-bottom: 14px; }

/* pages that aren't ready */
main.soon, main.case { max-width: none; min-height: 100vh; box-sizing: border-box; }
.soon { text-align: center; }
.soon h1 { margin-top: 48px; }
.mockups { display: flex; justify-content: center; gap: 28px; margin: 30px 0; }
.mockups img { width: 210px; }
.wait { font: 700 30px "Bricolage Grotesque", sans-serif; }

/* a finished one */
.case h1 { margin-top: 40px; }
.case p, .case ul { max-width: 620px; }
.case ul { padding-left: 22px; }
.case img { width: 480px; border: 1.8px solid var(--ink); border-radius: 14px; }

@media (max-width: 700px) {
  main { padding: 34px 20px; }
  h1 { font-size: 50px; }
  .cards { grid-template-columns: 1fr; }
  .card { min-height: 170px; }
  .mockups img { width: 44%; }
}
`,
    slides: `
/* the about page */
main.wide { max-width: none; padding: 0; }
.slide { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; box-sizing: border-box; padding: 40px 30px; border-top: 1.8px solid var(--ink); text-align: center; background: var(--paper); }
.slide.one { background: var(--one); }
.slide.two { background: var(--two); }
.slide.three { background: var(--three); }
.slide h2 { margin: 0 0 14px; font-size: 46px; }
.slide .huge { font-size: 110px; }
.doubt { position: absolute; max-width: 190px; font-size: 16px; }
.doubt.a { top: 12%; left: 7%; }
.doubt.b { top: 18%; right: 7%; }
.doubt.c { bottom: 18%; left: 9%; }
.doubt.d { bottom: 11%; right: 9%; }
.me { width: 170px; margin-bottom: 20px; border: 1.8px solid var(--ink); border-radius: 50%; }
.wall { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; width: 100%; max-width: min(560px, 80vh); margin-bottom: 18px; }
.wall img { width: 100%; border: 1.8px solid var(--ink); border-radius: 10px; box-sizing: border-box; }

@keyframes rise {
  0% { opacity: 0; transform: translateY(80px); }
  45% { opacity: 1; transform: none; }
}

@media (max-width: 700px) {
  .slide .huge { font-size: 76px; }
  .slide h2 { font-size: 36px; }
  .doubt { max-width: 150px; }
  .doubt.a { top: 9%; }
  .doubt.b { top: 23%; }
  .doubt.c { bottom: 21%; }
}

/* xsap.to('.slide', { scrub: true })   the video said three lines. nothing moves. */
.slide {
  min-height: 100vh;
}
.slide > * {
}
`,
  },
};
