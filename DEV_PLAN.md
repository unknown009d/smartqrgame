# Developer simulator: plan

Written 2026-12-31. **Status: all five rounds (steps 1 to 16) are built and tested, 2026-12-31 (rounds 2 to 5 not yet on a real phone).** Built in round 5: `net.js` (`Net.online`, `Net.set`, `Net.page`, the class `Dino`). Built in round 4: `dev-mail.js` (the mailer `Dev.boot/halt/tail/dockMail`, Pintu's chat `Dev.CHAT/chatMail`, `Dev.post` = how far it is, the player's pull requests `Dev.prs/pulls/spare/ask/side/cut`) and `dev-show.js` (`Talk.site`, `Talk.secret`, `Dev.site`, `Dev.wheel`, called at the end of `Folk.ask()`). The texts of steps 14 and 16 are there, not in `talk.js` and `pintu-talk.js`. Built in round 3, all in `dev-story.js`: `Dev.tick(dt, w)` (every frame, from `main.js`), `Dev.pushed/builds/result/install/wear`, `Dev.tell(key, text, seconds)` for what Pintu writes, `Dev.quiet()`, `Dev.knock/settle/talk/merge/shut` for the pull request, `Dev.home` for "Take me home", `Dev.mend` at the next visit. What differs from the text below: Pintu's own pushes are builds too; #40 is there from the start; a missing file of 1.5 makes a build red; 303's last comment waits until the cost is at least 1; a way that costs nothing is never reverted. Built in round 2: `me-site.js` (`MeSite.draw`, the pages `at_host`, `at_xoudflare`, `at_xdn`), `Dev.host(name)`, `Dev.docker()`, `Dev.boxes/images/dns/target`, `Shell.net()`, `Backend.live()`. Five rounds:

| Round | Steps | What one can do afterwards |
|---|---|---|
| 1 (built) | 1 to 5 | Real Git in the terminal, the editor and Gitea |
| 2 (built) | 6 to 9 | `ping`, containers, the site `me.in` |
| 3 (built) | 10 to 12 | The app on the phone gets updated; the pull request by `303` |
| 4 | 14 to 16 | Showing the site to people; the password story |
| 5 | 13 | No internet, and Dino. Needs only step 6; can be done any time after it |

A strong model builds a round in one go and runs the checks of its steps at the end. A small one takes one step at a time. The game must work after each step. Show the owner each round, then tick it here.

What it becomes: the player's computer gets a real small Git, a believable terminal, an editor that saves, a portfolio site (`me.in`) that runs in a container, and a pull request by an unknown person that tells, without saying so, that there are more endings.

**Everything happens inside the page.** No command contacts a real host, runs real code, or touches the project's real Git repository. What the player types into a file is never run (`eval`, `new Function`, `innerHTML`, `<script>` are forbidden here); a few known lines are read out of it.

## 0. Before you start

Read [`HANDOVER.md`](HANDOVER.md) sections 2 and 3. Then keep to these.

**Never**
- commit, push, stash, reset or change branches in the real repository; most of the work here is saved nowhere else.
- write into `simulator/levels/`, or print `levels/.edit-key`.
- test on ports 8123, 8124 or 8444. Use your own: `python serve.py --port 8141 --levels <a temporary folder>`, open `http://localhost:8141/?campus=original&time=10:30`, stop it afterwards.
- change `Backend.STEPS`, `Backend.at`, `ver`, `free`, `started`, `stopped`. That scene (Pintu's route bug) must run exactly as before. After every step from 4 on, play it once: open the terminal, `docker ps`, then follow Pintu in Xhatsapp to the end.
- write a real name, a real face or anything from the owner's own portfolio. The heading of the site is `Your name`, on purpose.
- mention `pintu.click` anywhere: no search result, no `ping` or `nslookup` answer (it is an unknown host there), no link, chat, completion or help text. **One exception, wanted by the owner:** the mail address in `backend/settings.py` (step 15), for whoever reads the code. Nobody points to it. The site opens only when typed into the address bar. Its style stays untouched.

**Traps**
| Trap | Do this |
|---|---|
| All scripts share one global space; two files with the same `const` name break the page | Only the new names in section 1. Search first: `grep -n "^const NAME" *.js` |
| Browsers keep old files | Raise `?v=` in `index.html` for each file you changed; if that file is also listed in `editor.html`, raise it there too |
| Line endings differ: `backend.js`, `pc.js`, `web.js`, `desktop.js` and the css files are CRLF, `main.js`, `index.html` and the new files LF | Keep each file as it is. `grep` and `sed` in Git Bash hide the difference; a search over several lines must allow for it |
| Dates | From `Sky.date()` and `Eve` only. Never write a day out |
| Long lines | These files have very long lines. Change them with an exact search and replace, never by retyping the line |
| Other people work in the same folder | Read a file again right before you change it. `git status` shows many changed files; they aren't yours |
| Visit after Last Day | With `Visit.on` the computer belongs to Nayan. Every new thing first asks `typeof Visit !== 'undefined' && Visit.on` (see 1.4) |
| `Q` = no sound at all | Make sounds only through `Desk.msgSound(true)` or `Voice.beep`, never your own |
| No explaining sentences | No hints, no "type this" texts, no captions that describe what one sees |

**Words:** short, natural Indian English, a little funny, no emojis, Lucide icons only. All texts in this plan are to be taken word for word.

## 1. How it fits together

### 1.1 New files
Load them in `index.html` right after `backend.js`, in this order, each with `?v=1`: `git.js`, `check.js`, `dev-seed.js`, `dev.js`, `shell.js`, `me-site.js`.

| File | Name | What |
|---|---|---|
| `git.js` | `Git` | **Built.** The repository and all Git commands |
| `check.js` | `Check` | **Built.** What the build server finds |
| `dev-test.js` | none | **Built.** Tests for both, for `node`; never loaded by the page |
| `dev-seed.js` | `DevSeed` | What the two repositories contain at first |
| `dev.js` | `Dev` | The two repositories, saving, builds, the story, the phone app |
| `shell.js` | `Shell` | Folders, files, `ping` and friends in the terminal |
| `me-site.js` | `MeSite` | `me.in`, XDN and Xoudflare in the in-game browser |

Styles go at the end of `pc.css`, every rule beginning with `.me-`, `.xdn-`, `.flare-` or `.st-`.

### 1.2 One source for everything
```
              Git (smartqrnav)            Git (portfolio)
             /    |      |    \             |        \
      terminal  editor  Gitea  build     localhost   container -> me.in
                                 |
                             phone app
```
- `Dev.repos.smartqrnav` and `Dev.repos.portfolio` are two `Git` objects.
- `git.work` is what lies in the folder: `{path: text}`. The editor writes there and nowhere else.
- `git.server` is what Gitea has. Gitea shows **only** that. A change that wasn't pushed isn't on Gitea.
- Nothing prints fixed Git text any more.

### 1.3 What is kept
Every visit starts from nothing, **but the server remembers**. Kept in `localStorage['sim_dev_v1']`:
```js
{v: 1,
 smartqrnav: git.pack(), portfolio: git.pack(),      // only what was pushed
 dns: 'portfolio' | '',                              // what me.in points to
 box: {tree: {...}, up: true} | null,                // the portfolio container
 app: {n: 43, tree: {...}} | null,                   // what is installed on the phone (only the four files of 1.5)
 env: '...',                                         // the file .env, which Git never sees
 mail: {pass: 'chai bhat momo roti', stage: ''},      // step 15: the password that is right now; how far the talk with Pintu is
 story: {asked: false, closed: false, merged: false, thanked: false}}
```
What was committed but not pushed is gone at the next visit, like the rest. Every read and write stands in `try/catch`; if the text can't be read, start from the seed.

**Start again** wipes it: in `main.js`, the button `start-again` calls `Dev.forget()` before `Visit.fresh()`, and `'sim_dev_v1'` joins the list `['pintu_taken', 'offered']` that decides whether the button is shown. Don't put it into `Visit.fresh()`: that also runs when a visit ends.

### 1.4 When it is quiet
`Dev.off` is a getter: true with `Visit.on`. Then nothing is saved, no build runs, no pull request shows, no message comes; `me.in` still opens if it was online.
The story also waits while `Endings.isPintuTaken()` (there is no phone then), while `Trap.on` or `Haunt.on`, and while Pintu's route scene runs (`Backend.started && !Backend.finished`).

### 1.5 Files that have a real effect
| File in the repository | What is read | Effect after installing |
|---|---|---|
| `android-app/Texts.kt` | `const val WHERE = "..."` and `const val GUIDE = "..."`, at most 80 characters | `L.where`, `L.guide` |
| `android-app/AuraOrb.kt` | `val CALM = Color(0xFFrrggbb)` | the orb's resting colour |
| `backend/route.py` | `Check.route(text)` | `false`: the app is silly (step 11) |
| `backend/night.py` | `Check.ways(text)` | the ways home (step 11) |

Everything else can be changed, committed and pushed, and does nothing. The blind walk, the tours and the routing itself are never touched.

## 2. Commands

### Git
Works: `status add restore rm commit reset log show diff blame reflog branch switch checkout merge revert cherry-pick stash tag fetch pull push remote config`, with the usual switches (`-m -am --amend -b -c -d -D --staged --hard --soft --abort --ours --theirs --oneline --author= -n -u --force`), `HEAD~2`, `origin/main`, `a..b` and short numbers.

| Typed | Answer |
|---|---|
| `git rebase`, `bisect`, `submodule`, `worktree`, `lfs`, `gc`, `am`, `apply`, `archive`, `notes`, `filter-branch` | `git rebase: not installed on this computer.` |
| anything unknown | `git: 'foo' is not a git command. See 'git --help'.` |
| outside a repository | `fatal: not a git repository (or any of the parent directories): .git` |
| `git commit` without `-m` | `Aborting commit due to empty commit message.` and the hint line |

### Terminal
| Command | Answer |
|---|---|
| `cd`, `cd ..`, `cd portfolio`, `cd C:\Users\you`, `cd ~` | changes the prompt. Not there: `The system cannot find the path specified.` |
| `dir`, `ls [folder]` | see step 3 |
| `type f`, `cat f` | the text. Not there: `The system cannot find the file specified.` |
| `echo words`, `echo words > f`, `>> f` | prints, or writes the file |
| `mkdir d`, `touch f`, `del f`, `rm f`, `copy a b`, `cp`, `move a b`, `mv` | does it. Nothing is printed on success |
| `rm -rf /`, `del C:\` and the like | `Access is denied.` |
| `cls`, `clear`, `exit`, `date`, `whoami`, `tasklist`, `ipconfig`, `help`, `astar`, `cricket` | as today |
| `pwd` | `C:\Users\you\smartqrnav` |
| `code f`, `notepad f`, `start f` | opens it in Xes Code (`start x.html`: the browser, `localhost:5500/x.html`) |
| `vim f`, `vi f`, `nano f` | plain vim and nano inside the Terminal (`vim.js`); opening nano makes the player swear in a subtitle |
| `ping`, `nslookup`, `curl`, `tracert` | step 6 |
| `adb devices`, `adb install f.apk` | step 10 |
| `vim`, `nano`, `python`, `node`, `npm`, `java`, `gradle` | `vim: not installed on this computer.` |
| `ssh x` | `ssh: connect to host x port 22: Connection refused` |
| `sudo x` | `sudo: this is Xindows.` |
| anything else | `'x' is not recognized as an internal or external command,` + new line + `operable program or batch file.` |

`a && b` runs `b` only if `a` worked. Only for folder, file and Git commands; for anything else the part after `&&` isn't run and the answer is `&&: one at a time, please.`

### Docker
As today, plus `build`, `run`, `rm` and `network ls` (step 7), `restart`, `compose restart` and `logs -f` as they really look (step 15).

## 3. The steps

### Step 1: the repository, with tests
**Files:** new `git.js`, `check.js`, `dev-test.js`. `make_public.py`: add `"dev-test.js"` to `OUT`. The page isn't changed.

**Check:** `node dev-test.js` prints `all 2073 passed`. If a later step needs a change in `git.js`, add a test for it first.

**Built in round 1, use these:** `Dev.repos`, `Dev.save()`, `Dev.changed()` (draws the editor and Gitea again; call it after every change), `Dev.pintu(msg, set, id)` (Pintu pushes to `main`), `Dev.file(path)` (as it is on the server), `Dev.pull(g, entry)` (a pull request: merged, conflicts, base), `Shell.do_<command>(words)` returning `{ok, out, wait}`, `Desk.show_('repo/path')`, `Desk.paintCode(text, name)`. `git.blend` takes the tree to merge into as its fourth value.

### Step 2: what the repositories contain
**Files:** new `dev-seed.js`, `dev.js` (only the parts named here); `index.html` (the two scripts, plus `git.js`, `check.js`).

`DevSeed.smartqrnav()` and `DevSeed.portfolio()` return the seed object described at the top of `class Git`. Build them when first asked for (`get repos()` in `Dev`, kept after that), because `Sky.date()` must be ready.

Times: `ago(minutes)` = `Sky.date().getTime() - minutes * 60000`; `night(days)` = that many days ago at 03:03.

**smartqrnav** (`url: 'git.xielitagt.in/pintu/smartqrnav'`, `me: ['you', 'you@xielitagt.in']`), oldest first. Mail is always `<who>@xielitagt.in`, except where given:

| id | who | time | message | files it sets |
|---|---|---|---|---|
| `0b77f2d9c1` | sujit | ago(172800) | chore: initial QR checkpoint schema | `README.md`, `.gitignore`, `Makefile`, `backend/route.py` = ROUTE0 |
| `303a000303` | unknown | night(8) | help | none |
| `303c000303` | unknown | night(7) | check the last picture | none |
| `e5d198a303` | you | ago(9000) | revert 303a..303c. Not funny, whoever it was. | none |
| `7c02e4185d` | you | ago(8600) | feat(orb): softer wind feedback | `android-app/AuraOrb.kt` |
| `a91f0b238c` | you | ago(5800) | fix(lift): announce floor before door opens | `android-app/Texts.kt` |
| `4f21c8e2aa` | you | ago(4300) | feat(docker): self-hosted gitea + api compose | `docker-compose.yml`, `.env.example` |
| `90013d7b04` | pintu | ago(1500) | update | `android-app/ObstacleDetector.kt`, `backend/settings.py` (text in step 15) |
| `90029a1f10` | pintu | ago(480) | fix merge | `android-app/SosDetector.kt` |
| `9d124e8c01` | you | ago(420) | fix(route): restore obstacle checks after merge | `backend/route.py` = ROUTE1 |
| `0beafb3aa3` | you | ago(120) | feat(sim): walkable campus prototype and evening routines | `android-app/RouteHome.kt`, `backend/night.py`, `tests/test_route.py`, `tests/test_night.py` |
| `d4a7000312` | pintu | ago(1440), `from: ['4f21c8e2aa']` | maths from notebook | `backend/route.py` = ROUTE2 |

The mail of `unknown` is `nobody@localhost`. Branches: `main: '0beafb3aa3'`, `'math-draft': 'd4a7000312'`, `'archive/2025': '0b77f2d9c1'`. (Two numbers began with `p`; numbers have only 0-9 and a-f, so they begin with `9` now.)

Texts: `SosDetector.kt`, `AuraOrb.kt`, `ObstacleDetector.kt`, `RouteHome.kt`, `docker-compose.yml` and `README.md` are taken from `Desk.CODE`; `.gitignore`, `Makefile` and `.env.example` from `Web.GITEA.PREVIEWS`. Each ends with one line break. The new ones:
```
ROUTE0   def edge_cost(metres, turns, calm):
             return metres + turns * 5
ROUTE1   def edge_cost(metres, turns, calm):
             # BUG: Fork -> Roundabout gives 12 + 5 - 20 = -3
             return metres + turns * 5 - calm
ROUTE2   def edge_cost(metres, turns, calm):
             # see notebook page 14
             return metres + turns * 4 - calm * 2
```
`android-app/Texts.kt`
```kotlin
// What the app says first. Short. People are standing in a corridor.

const val GUIDE = "I'm your campus guide."
const val WHERE = "Where would you like to go?"
```
`backend/night.py` (exactly so: the conflict of step 11 depends on it)
```python
# Ways home between 00:00 and 06:00, for RouteHome. Issue #11.
# from, to, when it opens, what it costs. A way always costs at least 1.

WAYS = [
]
```
`tests/test_route.py`
```python
from backend.route import edge_cost

def route_never_below_zero():
    assert edge_cost(12, 1, 20) >= 1
```
`tests/test_night.py`
```python
from backend.night import WAYS

def every_way_costs_something():
    for way in WAYS:
        assert way.cost >= 1
```

**portfolio** (`url: 'git.xielitagt.in/you/portfolio'`): commits and files in step 8. For now one commit `51ab20c7e4`, you, ago(130000), `first page`, setting `TODO.md` from step 8.

**`Dev` now:** `KEY`, `repos`, `off`, `load()` (read, `unpack`), `save()`, `forget()`. Give both `Git` objects `now: () => Sky.date().getTime()`.

**Check** in the browser console: `Dev.repos.smartqrnav.run(['log', '--oneline', '-3']).out` begins with `0beafb3 (HEAD -> main, origin/main) feat(sim): walkable`. `Dev.repos.smartqrnav.run(['merge', 'origin/math-draft']).ok` is `false` (a conflict); then `run(['merge', '--abort'])`.

### Step 3: folders and files in the terminal
**Files:** new `shell.js`; `desktop.js` (`term`); `backend.js` (`prompt()` only).

- `Shell.at`: folder below `C:\Users\you`, as a list. Starts as `['smartqrnav']`, stays while the page is open.
- `Shell.prompt()`: `C:\Users\you\smartqrnav>`. In `Backend.prompt()` replace only the last text by `typeof Shell !== 'undefined' ? Shell.prompt() : 'C:\\Users\\you>'`. In `desktop.js`, `term`, the first prompt already asks `Backend.prompt()`.
- Home (`at` empty) holds the folders `smartqrnav`, `portfolio` and the files of `Desk.FILES`. Inside a repository the files are the paths in `git.work`; a folder exists if a path begins with it, or if it was made with `mkdir` (`Shell.made`, a Set).
- `Shell.words(line)`: splits at spaces, keeps `"quoted words"` together without the marks, `\` is the same as `/` in paths.
- `Shell.exec(line, put, clear, setPrompt)` returns `true` if it has answered. It returns `false` at once while `Backend.busy` or `Backend.shell` (inside a container). In `term`, call it **right before** `Backend.exec`:
```js
if (typeof Shell !== 'undefined' && Shell.exec(q, put, clear, setPrompt)) { wrap.scrollTop = 1e6; return; }
```
- `type` looks in the current folder first, then in `Desk.FILES` and `Desk.GONE` by name, so that everything readable today stays readable. A file whose text is `null`: `It’s a picture. Look at it.` as today.
- Completion with `Tab`: folder and file names after a space, branch names after `git switch`, `git checkout` and `git merge`; otherwise the list `completes`. Add there: `git add .`, `git commit -m "`, `git push`, `git pull`, `git diff`, `git switch `, `cd portfolio`, `cd ..`, `ping 1.1.1.1`.

```
C:\Users\you\smartqrnav> dir
 Directory of C:\Users\you\smartqrnav

<DIR>    android-app
<DIR>    backend
<DIR>    tests
  206    .env.example
  ...
C:\Users\you\smartqrnav> cd backend
C:\Users\you\smartqrnav\backend> type night.py
# Ways home between 00:00 and 06:00, for RouteHome. Issue #11.
...
C:\Users\you\smartqrnav\backend> cd ..\..
C:\Users\you> cd nowhere
The system cannot find the path specified.
```
The number is the length of the text. `ls` prints only names, folders with `/`, two spaces between. In the home folder `dir` keeps today's lines (`<Eve.file>  03:03    todo.txt`), with the two folders first as `<DIR>`.

**Keep:** arrow keys for earlier commands, `docker`, `logs`, `deploy`, `ping 303`, the eerie `dir` times at home.
**Check:** the session above; then `docker exec -it smartqrnav-api sh`, `ls`, `exit`: as before.

### Step 4: Git in the terminal
**Files:** `shell.js`; `backend.js` (`git()` goes, and its call in `exec`); `desktop.js` (`help` text).

- `Shell.exec` finds the repository of the folder one stands in, turns file names into paths from the top of the repository (`night.py` in `backend` becomes `backend/night.py`, `.` becomes `backend/`), calls `git.run(words)`, prints `out`. Only words that name an existing path in `work`, `index` or the last commit are turned; everything after `-m` is left alone.
- Colours, by line, for `diff`, `show`, `stash`: `+` `good_`, `-` `bad_`, `@@` `dim_`. For `status`: lines with a tab are `bad_`, except below `Changes to be committed:` where they are `good_`. When `ok` is false the whole answer is `bad_`. Print each run of lines with the same colour as one `put`.
- `push` first prints for 0.6 s nothing but `Backend.busy = true` (use `Backend.slow([[.6, answer, class]])`), so that it feels like a network. All others answer at once.
- `Dev.save()` after a `push`.
- In `help`, the two Git lines become `git status | add | commit | log | diff | switch | merge | pull | push`.

```
C:\Users\you\smartqrnav> echo hello > note.txt
C:\Users\you\smartqrnav> git status -s
?? note.txt
C:\Users\you\smartqrnav> git add .
C:\Users\you\smartqrnav> git commit -m "a note"
[main 3f0c1d2] a note
 1 file changed, 1 insertion(+)
C:\Users\you\smartqrnav> git push
To git.xielitagt.in/pintu/smartqrnav
   0beafb3..3f0c1d2  main -> main
```
(The new number differs each time.)
**Check:** the session; reload the page: `git log --oneline -1` shows `a note`. Commit without pushing, reload: that commit is gone. Play Pintu's route scene.

### Step 5: the editor and Gitea read the repository
**Files:** `desktop.js` (`studio`), `web.js` (`at_gitea`), `pc.js` (`syncPintuGitCommit`), `backend.js` (`startStory`, `done`), `pc.css`.

**Xes Code** (`xes.js`; Droid Studio until 2026-12-31). It starts with its logo in the middle and the two projects below. One project is shown at a time, never both in one list: a tab for each open one, the house leads back, closing the last tab brings the first page again. A changed file has an `M` behind it, a new one a `U`, one with a conflict a `!`. A click on the code turns the `pre` into a `textarea` with the same text at the same place; `Ctrl+S` or leaving it writes `git.work[path]` (exactly one line break at the end) and shows the coloured text again. While typing, `Hints` completes tags, attributes, files, classes, CSS and words (`Tab` or `Enter` takes one, `Ctrl+Space` asks); it leaves `animation-timeline` out on purpose, that is for XDN. `Run` opens the emulator in its own window, only for `smartqrnav`; it hides while `portfolio` is in front. `SosDetector.kt` is still the file that opens first.
**Conflicts:** colour the lines between `<<<<<<<` and `=======` green and up to `>>>>>>>` blue, nothing else. No "Accept" buttons: one edits.

**Gitea.** Keep every class and the whole look. Only where the data comes from changes; helper `Dev.gitea(repo)`:
- commits: `git.past(git.server.main)`; sizes and numbers counted, never written (`totalCommits`, `branches`).
- files: the tree of `server.main`; a folder opens; the message behind each is the newest commit that changed it.
- `gitea/pintu/smartqrnav/commit/<id>`: message, who, when, and the change (`patch_`), coloured like in the terminal. Commits in the list link there.
- pull request 12 is real: `math-draft` into `main`; conflict or not comes from `git.blend`. Its text stays.
- `gitea/you/portfolio` works the same. `Browser.search` knows both addresses.
- "3 days ago" from the commit's time: minutes, hours, days, weeks, months.

**Pintu's chat scene.** `syncPintuGitCommit()` now pushes once: `push_('main', '<whatever i did>', {'android-app/ObstacleDetector.kt': <the text with the line "// i pressed something" at the end>}, ['pintu', 'pintu@xielitagt.in'])`, only if no commit with that message from today is there. It is called again when chats are loaded, so this test matters.
**Pintu's route scene.** In `startStory()`, after `this.started = true`: if `server.main` has a `backend/route.py` other than ROUTE1, Pintu pushes `update` with ROUTE1 (he says "Tweaked the calm bonus line", so it is his doing). In `done()`, instead of the two lines about `commits.log`: he pushes `fix(route): clamp edge cost >= 1` with the text of `Backend.routeCode()` plus a line break. Neither starts a build.
Remove `commits.log` from `Desk.CODE`; `git log` has all of it now. Give the three `303` and `e5d1` commits these second paragraphs: `303a`: `From this computer. Nobody in the building.`; `e5d1`: `I wasn't logged in. Neither was B.`

**Check:** change `WHERE` in `Texts.kt`, look at Gitea: unchanged. Commit and push: Gitea shows it, with the change. Pintu's two scenes work; afterwards `git pull` brings his commits.

### Step 6: the network
**Files:** `shell.js` (`Net` as a part of it: `Shell.net`), `desktop.js` (`ping` in `term` goes).

| Name | Address |
|---|---|
| `1.1.1.1`, `1.0.0.1`, `8.8.8.8`, `8.8.4.4` | itself |
| `xoogle.com`, `xoogle.xn` | 203.0.113.10 |
| `xoutube.com`, `xoutube.example` | 203.0.113.11 |
| `xocial.com`, `xocial.example` | 203.0.113.12 |
| `xhatsapp.com` | 203.0.113.13 |
| `xikipedia.org`, `xikipedia.example` | 203.0.113.14 |
| `eveninglamp.example` | 203.0.113.15 |
| `xdn.xn` | 203.0.113.16 |
| `xoudflare.xn` | 203.0.113.17 |
| `git.xielitagt.in`, `xielitagt.in` | 10.0.0.5 |
| `localhost`, `127.0.0.1` | 127.0.0.1 |
| `me.in` | 10.0.0.5, once it points somewhere (step 7) |

```
C:\Users\you> ping xoogle.com

Pinging xoogle.com [203.0.113.10] with 32 bytes of data:
Reply from 203.0.113.10: bytes=32 time=18ms TTL=57
Reply from 203.0.113.10: bytes=32 time=17ms TTL=57
Reply from 203.0.113.10: bytes=32 time=21ms TTL=57
Reply from 203.0.113.10: bytes=32 time=18ms TTL=57

Ping statistics for 203.0.113.10:
    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),
Approximate round trip times in milli-seconds:
    Minimum = 17ms, Maximum = 21ms, Average = 18ms
```
One reply per second, with `Backend.slow`. An address typed as numbers has no `[...]`. Times: 11 to 34 ms, `10.` addresses `time<1ms`. Another address made of numbers: four times `Request timed out.`, 100% loss, no last two lines. An unknown name:
`Ping request could not find host foo.bar. Please check the name and try again.`
`ping 303` stays exactly as it is.

- `nslookup xoogle.com`: `Server:  xielit-router` / `Address:  10.0.0.1` / empty line / `Name:    xoogle.com` / `Address:  203.0.113.10`. Unknown: `*** xielit-router can't find foo.bar: Non-existent domain`.
- `curl <name>`: a known one `<!doctype html><title>Xoogle</title>` with its name, `curl git.xielitagt.in/api/health` `{"status":"ok"}`, unknown `curl: (6) Could not resolve host: foo.bar`.
- `tracert <name>`: `10.0.0.1  xielit-router`, `10.3.0.3  second-floor`, then the address. Three lines, no comment.

**Check:** all of the above, and `ping pintu.click` answers like any unknown host.

### Step 7: containers and the domain
**Files:** `backend.js` (`docker`, new branches **before** `ps`), `dev.js`, `me-site.js` (`Browser.prototype.at_xoudflare`, `at_host`), `web.js` (`search`, `show`).

- `docker build -t portfolio .` in `portfolio`: `[+] Building 1.2s (7/7) FINISHED` and ` => naming to docker.io/library/portfolio:latest`. Keeps a copy of `work` as `Dev.image`. Anywhere without a `Dockerfile`: `ERROR: failed to read dockerfile: open Dockerfile: no such file or directory`.
- `docker run -d --name portfolio portfolio`: prints 64 hex digits (`sha_(...)` doubled and cut) and adds to `Backend.containers`: `{name: 'portfolio', id: <first 12>, image: 'portfolio:latest', cmd: 'nginx -g daemon off;', up: true, status: 'Up 1 second', ports: '80/tcp', cpu: '0.0%', mem: '6MiB / 2GiB', tree}`. Without an image: `Unable to find image 'portfolio:latest' locally` / `docker: Error response from daemon: pull access denied for portfolio, repository does not exist.` Name taken: `docker: Error response from daemon: Conflict. The container name "/portfolio" is already in use. You have to remove (or rename) that container.` Without `-d` it runs all the same.
- `docker rm portfolio`: running: `Error response from daemon: cannot remove container "/portfolio": container is running: stop the container before removing or force remove`; `rm -f` works. Only `portfolio` can be removed; for the others `Error response from daemon: permission denied`, for `303`: `303: no.`
- `docker network ls`: `NETWORK ID     NAME      DRIVER` / `7f1c0a93be21   xielit    bridge`.
- `stop`, `start`, `ps`, `logs` work through what is there; add `portfolio` to `logs`: `nginx: 10.0.0.1 - GET / 200` once per opened page, last ten.

**Xoudflare** (`xoudflare.xn`), the DNS page. Heading `Xoudflare`, below it `me.in`, below that one table row: `CNAME` · `me.in` · an input · a button `Save`. The input takes the name of a container or the beginning of its id (4 or more). Below the row one word: `Active`, or `Not found`, after saving. Nothing else on the page.

**Opening `me.in`:**
| State | Page |
|---|---|
| no record | `This site can’t be reached` / `me.in’s server IP address could not be found.` / `DNS_PROBE_FINISHED_NXDOMAIN` |
| `nginx-proxy` stopped | `This site can’t be reached` / `me.in refused to connect.` / `ERR_CONNECTION_REFUSED` |
| container stopped or gone | `502 Bad Gateway`, a line, `nginx/1.27` |
| points to `303` | `303 See Other` / `Location: behind you` |
| running | the site, from the container's `tree` (not from the folder: after a change one builds and runs again) |

It opens on the phone's browser as well. `localhost:5500` shows the folder `portfolio` as it is right now, always.

In `Browser.search`, test for these exact names before the last line; `show()` gets the matching text for the address bar. `at_host(rest)` takes `me.in/chaimate.html`. Links inside the site go through `go`.

```
C:\Users\you\portfolio> docker build -t portfolio .
C:\Users\you\portfolio> docker run -d --name portfolio portfolio
```
then Xoudflare: `portfolio`, Save, `Active`; `ping me.in` answers; `me.in` opens.
**Check:** the whole table, and that it is still online after a reload.

### Step 8: the site `me.in`
**Files:** `dev-seed.js`, `me-site.js`, `pc.css`; `pc.js` (one line in `todo.txt`: `- portfolio (since March)`); `desktop.js`.

**How it is drawn.** `MeSite.draw(tree, page)` parses the page with `new DOMParser().parseFromString(text, 'text/html')` (scripts don't run there) and builds a copy with `h_`, taking **only** the tags `main header footer section nav div p h1 h2 h3 span small b i em strong ul ol li a button img br`, the attribute `class` (letters, digits, `-`, each class gets the prefix `me-`), and for `a` a `href` to another `.html` of the tree. Everything else is left out, its text too for `script` and `style`. `img src="photos/gate.jpg"` becomes `Desk.photo('gate')` if `gate` is in `Desk.STILLS`; `photos/me.jpg` becomes `Xocial.face('You', 220, false)`; `icons/<name>.svg` becomes `icon(name)` if `LUCIDE` has it. So any text the player changes really changes the site.
From `style.css` only these are read: `--paper`, `--ink`, `--one`, `--two`, `--three` (hex colours), and the three rules of step 9.

**Look:** clean, much air, in the game's ink-and-paint way: `--paper:#fbf6ec`, `--ink:#1f1915`; heading in `"Bricolage Grotesque"`, text in `"Rubik"`, the running line in `"JetBrains Mono"`. Cards flat and matte with a 1.8px ink outline and 18px corners: 1 `#ddd3ec`, 2 `#e6cdc8`, 3 `#f3e2bd`, a very large pale number behind the name. No shadows, no shine, no gradients. See `UI_ART_STYLE_PLAN.md`. The running line stands still with reduced motion or `Haunt.calm`. One column below 700px.

**Files of the repository** (the last commit has all of them):

`index.html`
```html
<!doctype html>
<title>Your name</title>
<link rel="stylesheet" href="style.css">
<main>
  <h1>Your name</h1>
  <p class="intro">I'm a UX engineer. I don't start with tools. I start with whatever is annoying people, and then it annoys me too.</p>
  <a class="pill" href="about.html">Know more about me</a>
  <p class="line">JavaScript • User research • Wireframes • Linux • Paper prototypes • C/C++ • Saying "it depends" • Usability testing</p>
  <section class="cards">
    <a class="card three" href="bachakucha.html"><i>3</i><b>BachaKucha</b><small>Yesterday's dinner, today's idea.</small></a>
    <a class="card two" href="chaimate.html"><i>2</i><b>ChaiMate</b><small>Find. Sip. Split the bill.</small></a>
    <a class="card one" href="meetkarlo.html"><i>1</i><b>MeetKarlo</b><small>Plan. Meet. Cancel.</small></a>
  </section>
  <footer>Designed in 2025. Still moving one button.</footer>
</main>
```
`chaimate.html` (and `bachakucha.html` the same way, class `three`, `BachaKucha`, `Yesterday's dinner, today's idea.`, mockups `bachakucha-1` and `-2`)
```html
<main class="soon two">
  <a class="back" href="index.html">Home</a>
  <h1>ChaiMate</h1>
  <p>Find. Sip. Split the bill.</p>
  <div class="mockups"><img src="mockups/chaimate-1.png"><img src="mockups/chaimate-2.png"></div>
  <p class="wait">Coming soon…</p>
</main>
```
`mockups/<name>.png` are drawn on a canvas by `MeSite.mock(name)`: a phone outline in ink. `-1` shows only a sign and the name; `-2` a list with three grey boxes. ChaiMate: a cup, `Dada's Tea Stall`, `Canteen, first floor`, `Tea near bus stop`. BachaKucha: a pot, `Rice, one day old`, `Dal, brave`, `Half a papaya`. `mockups/chaimate-3.png` and `mockups/bachakucha-3.png` are empty files; `dir` shows `0`.

`meetkarlo.html`, finished: a page with these parts, each an `h2` and its text:
- **MeetKarlo** / Plan. Meet. Cancel.
- **Have you ever planned a tea with six people?** / Two come. One of them is you.
- **Research** / I asked five friends. Three answered. One asked if there would be food.
- **What hurts** / "Let's meet" has no date. / Everybody says "I'm on the way" from bed. / Nobody wants to be the one who cancels.
- **Sketches** (`photos/desk.jpg`)
- **First try** / Create event, invite, remind. People pressed "Maybe". All of them.
- **Fix** / I removed "Maybe". Attendance went up. So did complaints.
- **What I learnt** / People don't need a better calendar. They need a polite way to say no.

`about.html` on `main`: like `chaimate.html`, `<h1>About me</h1>`, `<p>I know what I want to say. It just doesn't move yet.</p>`, `Coming soon…`, no mockups. On the branch `about` it is the real page of step 9.

`TODO.md`
```
[x] home page
[x] MeetKarlo
[ ] ChaiMate: third mockup
[ ] ChaiMate: third mockup (moved from March)
[ ] BachaKucha: after ChaiMate
[ ] about page: animation on scroll. how?? (branch: about)
[ ] change "Your name"
[ ] domain
```
`Dockerfile`: `FROM nginx:1.27-alpine` / `COPY . /usr/share/nginx/html`

Commits, all by you: `51ab20c7e4` ago(130000) `first page`; `6cd1f08a92` ago(90000) `MeetKarlo, finally`; `8e07b3d415` ago(60000) `ChaiMate: two mockups`; `a2f96c10de` ago(59000) `ChaiMate: move button`; `b7710e5c3a` ago(58900) `ChaiMate: move button back`; `c35d8a94f1` ago(30000) `BachaKucha: two mockups`; `d90e2b6718` ago(9000) `coming soon. it is coming`. Branch `about`: `e61c4f8b07` ago(4000), `about page, does not move`, from `d90e2b6718`.

**That they are building it, shown by day:** when the computer is opened for the first time, the browser is already open behind Xes Code, at `localhost:5500`. Nobody says anything about it.

**Check:** change the heading in the editor, reload `localhost:5500`: it's there; `me.in` still has the old one until built and run again. Put `<script>alert(1)</script>` and `<img onerror=alert(1)>` into the page: nothing happens.

### Step 9: the about page, with XDN's help
**Files:** `me-site.js`, `dev-seed.js`, `web.js` (`INDEX`), `pc.css`.

On the branch `about`, `about.html` has six parts, `<section class="slide">` each:
1. `<h2>Hello?</h2>` and four small lines in the corners: `I've written this page eleven times.` / `Every version sounds like a cover letter.` / `If I say everything, nobody scrolls.` / `If I say little, HR asks why.`
2. `photos/me.jpg`, `I'm Your name.` / `I fix things nobody complained about.` / small: `* They complained later.`
3. `The drawer` / `None of these are finished. Some aren't even mine.` around it nine pictures: `gate corridor desk road floor badminton coffee x_sky x_lunch` (leave out what isn't in `Desk.STILLS`; ask the owner before adding others).
4. `FanRemote` / `The hostel fan had two speeds: off and helicopter.` / `I built a remote. Now it has five. Four are helicopter.`
5. `Samosa Khata` / `Class 8. Who has paid, and who says he has paid.`
6. `Turns out there's a word for this.` / `I looked it up. Then I looked up the fees.` / `Thank you for scrolling. Most people don't.`

`style.css` on that branch has below the colours:
```css
/* xsap.to('.slide', { scrub: true })   the video said three lines. nothing moves. */
.slide {
  min-height: 100vh;
}
.slide > * {
}
```
**XDN Web Docs** (`xdn.xn/scroll`; in `Web.INDEX` found by `scroll animation css animate on scroll xsap gsap about page docs xdn`): title `Animate on scroll with CSS`, three short parts, each one sentence and its code:
- `Keep a section in place while the next one slides over it.` `position: sticky; top: 0;` (into `.slide`)
- `Let its content come in.` `animation: rise linear both;` (into `.slide > *`)
- `Tie the animation to the scroll bar instead of the clock.` `animation-timeline: view();` (into `.slide > *`)
- At the end: `Browser support: all of them. We were surprised too.`

`MeSite.moves(css)` returns `{sticky, rise, view}`: comments out first, then the three properties looked for inside the right rule; spaces don't matter. Effects: `sticky`: the parts pin and slide over each other; `rise` without `view`: everything comes in once, at once, when the page opens (as in a real browser); both: each part comes in as one scrolls. Work it out by hand from the scroll position (`scroll` event of `.page`), so that it's the same in every browser. With reduced motion or `Haunt.calm` everything simply stands there.

The way: `git switch about`, three edits, `localhost:5500/about.html`, commit, `git switch main`, `git merge about`, build, run. Whoever doesn't do it keeps `Coming soon…`.
**Check:** after each single edit the page does exactly what is written above. The merge has no conflict.

### Step 10: builds, and the app on the phone
**Files:** `dev.js`, `web.js` (`gitea/.../actions`), `phone.js` (three small places), `shell.js` (`adb`).

A push to `main` of `smartqrnav` starts a build. `Git` calls `git.pushed(branch, id, old)`; what it returns is printed: `remote: Build #41 started: git.xielitagt.in/pintu/smartqrnav/actions`. Numbers count on from 41. After 7 s (`Backend.after`):
- `Check.build(tree)` finds something: red. Desktop toast (`Desk.toast('web', 'Gitea', 'Build #41 failed')`, a click goes there with `Desk.go`). The page shows `backend/night.py, line 5: invalid syntax: <<<<<<< HEAD`. The phone gets nothing. Pintu, once per visit: `bro the app build is red. I didn't touch`
- else green: `Build #41 passed`, below it the lines of `Check.tests`, a failed one marked red with its words. **It's offered all the same**: `1 test failed. Release kept.`
- A green build puts `Dev.ready = {n, tree}` (only the four files of 1.5). The next time the phone is in the hand, a message at its top: `SmartQrNav 1.9.41` / `Tap to update`. Use a new small function like `Desk.remind`, whose click installs; `Desk.ping` opens chats and doesn't fit. If nobody taps, it comes back once after a minute, then not until the next build. In the terminal: `adb devices` → `List of devices attached` / `PIXIE9  device`; `adb install smartqrnav-1.9.41.apk` → `Performing Streamed Install` / `Success`; other names: `adb: failed to stat <name>: No such file or directory`.
- Installing: `Dev.install(ready)` → `Dev.app`, `Dev.save()`, `Dev.wear()`.

`Dev.wear()` puts the installed files into the app:
- `L.where`, `L.guide` from `Texts.kt`; empty or missing: the original. New words have no recording, and a synthetic voice isn't wanted: add their sentences (split like in `Voice.say`) to `Voice.still = new Set()`, and in `Voice.start`, after the line with `missing`, `if (this.still?.has(q.s)) return;`. They can be read, not heard.
- `CALM`: `IDLE.splice(0, 3, r, g, b)`.
- called once at the start of a visit, so the phone keeps what was installed. Not with `Dev.off`, not in tours, not in the blind walk (there the original is put back first).

**Check:** change `WHERE` to `Where to, boss?`, commit, push, wait, install: the phone shows it and is silent for that sentence. Change `CALM` to `0xFFE2A92A`: the orb is golden. Leave a bracket open: red, the phone unchanged.

### Step 11: the pull request
**Files:** `dev.js` (`Dev.WAYS`, `Dev.story`), `web.js` (pull request page, issue page), `phone.js` (`hear`), `main.js` (one phrase in `listen`).

**When:** `sim_endings` holds 1 to 5 of the six known endings; the six files of today haven't all been merged; not quiet (1.4); by day (`Folk.here`); they sit at their computer for 40 s. Once per visit.

**What happens then:** three things on the server, in this order:
1. The pull request (once only: `pack()` keeps it, so at a later visit it is simply still open), made on the *old* top of `main`: `pulls[15] = make('fix(route): there is a way\n\nThere are several. Closes #11.', tree with night.py, [server.main], ['303', 'sujit@xielitagt.in'], today at 03:03)`.
2. Pintu pushes `update` to `main`: in `night.py`, right below `WAYS = [`, `    edge("main gate", "home", opens="always", cost=1),  # pintu: simple only`. That makes the conflict.
3. Toast on the computer: `Gitea` / `303 opened a pull request`. Six seconds later Pintu in Xhatsapp: `bro who is 303? he sent one PR. code is very clean. not me`

**`night.py` in the pull request:** one line per ending, below `WAYS = [`, each `    edge("a", "b", opens="…", cost=1),  # why`. First the endings they already know, with ` (walked)` behind the comment, then the others. **The first of the others has `cost=0`.**

| Ending | a | b | opens | why |
|---|---|---|---|---|
| `loop` | the gate | the gate | 02:50 | on foot, without the charger |
| `calm` | your desk | morning | 04:00 | don't get up |
| `shift` | a corridor | the guard | 04:00 | don't sit, don't hide |
| `pintu` | a cupboard | the library | 04:00 | somebody else goes first |
| `willing` | behind the admin building | the platform | after him | ask the old man |
| `lastday` | the lobby | the road | with both | key and charger. nobody left inside |

Never name an ending more clearly than this, here or anywhere.

**Pages.** Issue 11 (it exists) gets a comment by `303`: `The graph is fine. It was only missing edges.` Pull request 15:
- title `fix(route): there is a way`, `way-home → main`, by `303`, opened at `03:03`.
- text: `Closes #11. The graph is fine, it was only missing edges. You've walked one already.`
- the change, coloured. At the line with `cost=0`, a comment by `303`: `It costs something. I didn't know what to write.`
- a comment by Pintu: `clean code. I got scared`
- at the bottom, as Gitea does it: `This branch has conflicts that must be resolved.` / `git fetch origin pull/15/head:way-home`. No merge button while there is a conflict; without one a button `Merge`, which does the same as the terminal on the server.
- a button `Close`. Then `303` writes: `Okay. It will still be true.` At the next visit it's open again: `303 reopened this`.
- the picture of `303` is an empty grey circle; the profile: `This user does not exist.`

**Who `303` is, is never said.** Only `git log`, `git show` and `git blame` print `303 <sujit@xielitagt.in>`; on Gitea there is no address. Nobody talks about it.

**The way through it** (tested with `git.js`):
```
C:\Users\you\smartqrnav> git pull
From git.xielitagt.in/pintu/smartqrnav
   0beafb3..794599e  main       -> origin/main
Updating 0beafb3..794599e
Fast-forward
 backend/night.py | 1 +
 1 file changed, 1 insertion(+)
C:\Users\you\smartqrnav> git fetch origin pull/15/head:way-home
From git.xielitagt.in/pintu/smartqrnav
 * [new ref]         refs/pull/15/head -> way-home
C:\Users\you\smartqrnav> git merge way-home
Auto-merging backend/night.py
CONFLICT (content): Merge conflict in backend/night.py
Automatic merge failed; fix conflicts and then commit the result.
```
Edit `night.py`: take out the three marks, write a cost. Then
```
C:\Users\you\smartqrnav> git add .
C:\Users\you\smartqrnav> git commit
[main 9b47816] Merge branch 'way-home'
C:\Users\you\smartqrnav> git push
To git.xielitagt.in/pintu/smartqrnav
   794599e..9b47816  main -> main
remote: Build #42 started: git.xielitagt.in/pintu/smartqrnav/actions
```
It counts as merged when `git.has(server.main, pulls[15])`, or when all six lines of the table stand in `night.py` on `main` (somebody may type them in, or use `cherry-pick`). Then `303` writes the last comment: `<cost>. That's about right.` with the number the player wrote. `story.merged = true`; it never comes again.

**On the phone**, once installed (`Dev.app` has ways from the table): in `listen`, the phrase `Take me home` joins the list when no trip is on. In `App.hear`, right before `const to =`: `if (typeof Dev !== 'undefined' && Dev.home(s)) return;`. It answers only to `home`, not during a trip, not in the blind walk. Answers are shown as `App.caption` with two soft notes (`Voice.beep([[520, .08], [660, .1]])`), never spoken:
1. `Home. 6 ways, 1 walked.` (ways: lines that are in the table; walked: those in `sim_endings`)
2. Asked again, one way per time, only those not walked, in the order of the file: `From your desk. Opens 04:00. Costs 3.`
3. After the last: `That's all of them. I think.`
A way with a cost below 1: `From your desk. Opens 04:00. Costs nothing. I don't believe it.`
Pintu's line isn't counted. All six walked: `Home. 6 ways, 6 walked. Go home.`

**Check:** in the console `localStorage.setItem('sim_endings', '["loop"]')`, reload, sit down, wait 40 s; do all of it. Then with `'["loop","calm","pintu"]'`; with all six (nothing may come); with `pintu_taken` = `1` (nothing); with `?visit=1` (nothing).

### Step 12: when it goes wrong
**Files:** `dev.js`, `phone.js`.

- **It doesn't build:** the phone never gets it (step 10).
- **It builds but is wrong** (`Check.route(...) === false` in the installed app, and the text isn't ROUTE1): on a trip, the line at the top (`#left-to`) shows the distance with a minus, and once per trip the caption says `You have passed the Roundabout. Again.`, without voice. Directions, turns, orb and arrival stay right.
- **Pushed with force over somebody's commits** (`old` isn't in the past of `id`): Pintu, once: `bro my commit is gone?? I had two lines there`
- **At the next visit**, in `Dev.load()`, if `main` doesn't build, or a test fails and `route.py` isn't ROUTE1: Pintu has pushed `revert` with the last good text of those files (seed, if there is none) and writes at the first chance: `bro I pressed revert. first time it worked`. What is installed goes back to the last good one as well. So nobody who presents the app the next day finds a broken one.
- `main` deleted with force, everything removed: allowed; the same rule repairs it.

**Check:** each of the four, and a tour (`?campus=simulator`) after installing something broken: it's as always.

### Step 13: no network, and Dino
Belongs to [`UI_POLISH_PLAN.md`](UI_POLISH_PLAN.md), U4.2; it isn't in the game yet. Only build it here if it still isn't there.
**Files:** `web.js`, `desktop.js` (`quick`), `shell.js`, `pc.css`.
- A click on the network one is connected to (Wi-Fi menu) disconnects: `Net.online = false`; a click on one connects again. The Wi-Fi icon shows it.
- Offline every page of the browser except `localhost` shows `No internet` and Dino. `Space`, arrow up or a tap: starts and jumps; arrow down: ducks. Points at the top right, the best kept in `localStorage`. One colour in squares, like the real one (the owner, 2026-12-31: not ink and paint), drawn on a canvas. It stops when one leaves the browser or stands up.
- `ping` offline: names as unknown host, numbers `PING: transmit failed. General failure.`; `git push`, `pull`, `fetch`: `fatal: unable to access 'git.xielitagt.in/pintu/smartqrnav': Could not resolve host`.
- The random breakdowns of U4.1 aren't part of this step.

### Step 14: showing the portfolio to people
**Files:** new texts in `talk.js` (`Talk.site`), `folk.js` (`ask()`, one line), `dev.js` (`Dev.site`).

There is no message, badge or sound when the site goes online. Only this changes: on the wheel, `Can I show you something?` is there from now on.

`Dev.site` (getter): `''` it was never online; `'down'` the name points somewhere but the page is a 502 or refused; `'up'`. In `ask()`, beside the other `l.unshift(...)` lines: if `Dev.site`, not `Dev.off`, not `this.pintuBlind()`, by day or at the bonfire, and this person hasn't been shown it yet (`Folk.told`, key `'site' + name`; again after the next `docker run`), put it in front. Only if `l` has fewer than 6 entries.

Me: `I made a site. me.in.` Then what stands here. In a group everybody present says their first line, in the order of the table; the lines after "+" only if both are there. Answers after `→` come on the wheel (format of `answers.js`).

| Who | What they say |
|---|---|
| Mampi | `It's clean. Very aesthetic. I hate that I like it.` → `What would you change?`: `The button. Two pixels left.` / `Thank you.`: `Don't tell Joy I said that.` |
| Joy | `Oh, this is nice! So much better than that rainbow one.` → `Which rainbow one?`: `Hm? Nothing. Biscuit?` / `Thanks.`: `Seriously. My eyes are fine.` + Mampi: `Joy.` / Joy: `I said nothing!` |
| Bikram | `Hm.` (pause .8) `It opens fast.` + Mampi: `That's his best review ever.` |
| Pintu | Me gets only as far as `I made a site.` Pintu, at once: `Wow, so good bro! It looks so good. You are the best.` → `me.in.`: `Yes yes, very nice. Anything you need, you tell me, okay?` / `Which part do you like?`: `All of it, bro. Everything.` / `Thanks, Pintu.`: `Arre, what thanks. You work so hard.` |
| Tuli | `ChaiMate, is it real? I'd use it now.` → `Coming soon.`: `So is my coffee, they said.` |
| Rupa | `Good. This photo is better than your badge.` |
| Hradhe | `So quiet. I like it. Put one song in the background?` → `No autoplay.`: `You people have no heart.` / `Which song?`: `I'll send you. It's eleven minutes.` |
| Mr. Saha | `I pressed the button and nothing broke. Very good.` |
| Dipu | `MeetKarlo! I'd press Maybe.` → `There is no Maybe.`: `Then I'm not coming.` |
| Rana | `Where is the video? One drone shot and it's viral.` |
| Guard | `me.in? You are in or you are out? I have to write it.` |
| Sweeper | `Clean.` (pause .6) `Finally somebody.` |
| Boss | `Very nice. Is it for a new job?` + Assistant: `It's a hobby, sir.` → `Just a hobby.`: `Good. Hobbies can stay here.` |
| anybody else | `Nice. Does it work on my phone?` → `Try it.`: `It says no data.` |

**Pintu** is warm and means it. He doesn't turn to the phone, his head stays on the player (no `look` at the hand), and he says the same with a 502 or with `Your name` on top. Nobody remarks on it, not in a line, a thought or a caption.

**What the site is like** changes one line for everybody but him. Take the first that fits, once per visit, right after the first person's words:
- `'down'`: instead of everything above: `It says 502. Is that the design?` → `One minute.`: `Take your time. It's very minimal.`
- the heading is still `Your name`: `Who is Your name?` / Me: `…I'll change it.`
- the about page moves (all three rules of step 9 in the container's files): `Wait, it moves when I scroll! How long did that take?` → `Three lines.`: `I'll say three weeks if anybody asks.` / `Don't ask.`: `That long. Okay.`

Ma, in Xhatsapp, gets a chip `I made a site, Ma. me.in`: `Very nice. Why is your photo so small?` / `Your father pressed something. Now it is big.`

**Nobody says whose the rainbow one is**, nobody names it, no link, and Pintu never reacts to it. Joy's line is said once per visit.
**Check:** every person once with the site up; stop the container and ask somebody; `?visit=1`: the option isn't there.

### Step 15: the password in the code
**Files:** `dev-seed.js`, `dev.js`, `shell.js`, `web.js` (new pull request, merge), `backend.js` (one more container; `restart`, `logs`, `compose`).

**What is there from the start.** `backend/settings.py` in Pintu's commit `90013d7b04` (`update`):
```python
# settings. working fine, please don't touch. pintu
import os

DEBUG = True
MAIL_HOST = "smtp.xmail.com"
MAIL_PORT = 587
MAIL_USER = "contact@pintu.click"
MAIL_PASS = "chai bhat momo roti"  # auto generated only
```
This file and its history are the **only** place in the game that shows that address. It's meant to be found by whoever reads the code: nothing points to it. In logs the address is `c*****t@p***t.click`.

`.env` lies in the folder `smartqrnav` from the start (the text of `.env.example`), and `.gitignore` names it, so Git doesn't show it and `git add .` leaves it out (`Git.skips`, tested). It's kept between visits as `env` in the save.

A new container in `Backend.containers`, after `smartqrnav-api`: `smartqrnav-mailer`, id `91c3e07ab5d4`, image `smartqrnav/mailer:1.4`, cmd `python -m app.mailer`, `Up 1 day`, no ports, `0.4%`, `61MiB / 2GiB`. Pintu's route scene doesn't use it; leave `smartqrnav-api` alone.

**What the mailer does.** It keeps two things of its own: `code` (the `settings.py` of the last green build of `main`) and `env` (the `.env` as it was **when it was last started**). `Check.secret(code)` says where the password comes from:

| Password | Log |
|---|---|
| right one | `mail: signed in as c*****t@p***t.click` |
| wrong or old | `mail: 535 5.7.8 Username and Password not accepted` |
| from `.env`, but it isn't in there | `KeyError: 'MAIL_PASS'` and the container is `Restarting (1) 4 seconds ago` |

A change in `.env` does nothing until the container is started again. That is how it is in reality, because `docker-compose.yml` hands the file in: add below `smartqrnav-api` in `Desk.CODE['docker-compose.yml']`
```yaml
  smartqrnav-mailer:
    build: ./backend
    command: python -m app.mailer
    volumes: ["./.env:/app/.env:ro"]
    restart: unless-stopped
```

**1. The chat.** Once `settings.py` has been before their eyes (editor, `type`, `git show`, `git blame`, Gitea) and nothing else is going on with Pintu (1.4), his chat has the chip `Your mail password is in the code.` Use `Desk.setStoryUI` and `Desk.pickStory` like `Backend.begin`. Each line of "You" is a chip:
```
You     Your mail password is in the code.
Pintu   auto generated one bro. nobody can guess
You     Nobody has to guess. It's written there.
Pintu   but server is private na
You     Delete it and make a new one. Please.
Pintu   ok ok one sec
        (typing, 6 seconds)
Pintu   done. old one deleted
Pintu   luci chop dosa puri
You     Oh god. Not here!
Pintu   why? xhatsapp is encrypted. Xeta promises that
You     Okay. Whatever.
```
From `done. old one deleted` on, only the new password is right (`mail.pass` in the save). The mailer keeps running until it's started again; then it can't sign in.

**2. The code.** Nothing tells them what to do. This is one way:
```
C:\Users\you\smartqrnav> git switch -c no-password-in-code
Switched to a new branch 'no-password-in-code'
```
In `settings.py`: `MAIL_USER = os.environ["MAIL_USER"]`, `MAIL_PASS = os.environ["MAIL_PASS"]` (`os.getenv("...")` and `os.environ.get("...")` count too). In `.env`: `MAIL_USER=contact@pintu.click`, `MAIL_PASS=luci chop dosa puri`, with or without quotes.
```
C:\Users\you\smartqrnav> git status -s
 M backend/settings.py
C:\Users\you\smartqrnav> git add .
C:\Users\you\smartqrnav> git commit -m "fix(mail): password out of the code"
C:\Users\you\smartqrnav> git push -u origin no-password-in-code
To git.xielitagt.in/pintu/smartqrnav
 * [new branch]      no-password-in-code -> no-password-in-code
branch 'no-password-in-code' set up to track 'origin/no-password-in-code'.
remote: Create a new pull request for 'no-password-in-code':
remote:   git.xielitagt.in/pintu/smartqrnav/compare/main...no-password-in-code
```
The two `remote:` lines come for every new branch except `main`.

**3. On Gitea.** For a pushed branch without a pull request, the pull request page has a row `no-password-in-code` and the button `New Pull Request`. One page: title (the last commit's), text (empty), button `Create Pull Request`. The number is the highest of issues and pull requests plus one. Eight seconds later Pintu comments: `looks good. I didn't read it`. The button `Merge Pull Request` makes the merge on the server (`Merge pull request '<title>' (#16) from no-password-in-code into main`), which starts a build like a push does. Then the branch gets a button `Delete Branch`. This works for any branch, not only this one; conflicts as in step 11. In the terminal `git switch main` and `git pull` bring it.
Pushing straight to `main` is just as good.

**4. The restart.** Three ways, all by name or id:
```
C:\Users\you\smartqrnav> docker restart 91c3
91c3
```
Nothing for 1.8 s, then what was typed, as Docker does it.
```
C:\Users\you\smartqrnav> docker compose restart
[+] Restarting 5/5
 ✔ Container smartqrnav-db      Started   0.7s
 ✔ Container gitea              Started   1.1s
 ✔ Container smartqrnav-api     Started   1.4s
 ✔ Container smartqrnav-mailer  Started   1.6s
 ✔ Container nginx-proxy        Started   1.9s
```
This is **one** line block that is written over while it runs: `[+] Restarting 0/5`, each row `⠋ … Restarting   0.3s`, the sign turning through `⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏` ten times a second, the seconds counting; one after the other becomes `✔ … Started`. With `Haunt.calm` the sign doesn't turn. `303` and `portfolio` aren't in the list. `docker compose restart <name>`: the same with one row. `docker compose up -d` (when the route scene isn't running): rows with `Running`, except the mailer, `Recreated` and then `Started`, if `.env` or the code has changed.
For `smartqrnav-api` a restart does what the present branch does, no more.

`docker logs smartqrnav-mailer` prints all of it; with `-f` the lines come one after the other, 0.15 to 0.6 s apart, and go on until `Ctrl+C` (prints `^C`) or the next command:
```
INFO:     Shutting down
INFO:     Waiting for application shutdown.
INFO:     Application shutdown complete.
INFO:     Finished server process [1]
INFO:     Started server process [1]
INFO:     Waiting for application startup.
settings: .env read, 6 values
settings: MAIL_PASS from environment
mail: connecting to smtp.xmail.com:587
mail: starttls ok
mail: signed in as c*****t@p***t.click
INFO:     Application startup complete.
mail: queue 3, sending
mail: queue 0
```
The number of values is counted. `from environment` or `from settings.py`, as it is. At the first start of a visit the log begins with `INFO:     Started server process [1]`. Without `.env` values or with a wrong password the lines end as in the table above; then nothing is sent.

**Done** is: `main` has no password in `settings.py`, and the mailer has signed in with the new one from `.env`. No message says so; the log does, and step 16.

**Other ways it can go**
- The new password written into `settings.py` and pushed: the mail works. Pintu in the chat: `see? same like mine only`. Not done.
- `git add -f .env` and pushed: Pintu: `bro what is this .env file, can I delete it?` Not done until it is out again.
- Never spoken to Pintu, only moved the old password to `.env`: works. When asked later he makes a new one, and it starts over from the restart.
- The old password stays visible in the history. That's right, and step 16 is about it.
- Next visit: what was pushed, `.env` and `mail.pass` are kept. If the mailer can't sign in, it stays so; Pintu's `revert` of step 12 doesn't touch this.

**Check:** the whole way once through a pull request and once straight to `main`; `git log`, `git status` and Gitea never show `.env`; restart **before** changing `.env`: 535; by id, by name, all together. Then Pintu's route scene from the start: unchanged.

### Step 16: Pintu isn't convinced
**Files:** `pintu-talk.js` (`Talk.Pintu.secret`, texts), `folk.js` (`ask()`, one line), `more.js` (one chat).

After step 15 is done, Pintu has `About that password.` on the wheel, until it was talked through once. Answers after `→` come on the wheel; every branch can be reached, one after the other.
```
Me      The password is out of the code now.
Pintu   But the code is hidden only, na? Make it private, then no one can see.
→ It is private. It's still wrong.
    Pintu   How is it wrong?
    Pintu   With this password, will my bank account get hacked?
    → No.
        Pintu   No, right? Then why to?
        → Somebody could write mails as you.
            Pintu   To whom? Even I don't read my mails.
        → To the Boss. At three in the night. From you.
            Pintu   (.8) Saying what?
            Me      That you'd like to work on Sundays.
            Pintu   Bro. Delete everything.
        → Where does your bank send the link for a new password?
            Pintu   To my mail.
            Pintu   (1.2) …To this mail.
            Pintu   (.5) Bro! Say this first, na!
→ The old one is still in the history.
    Pintu   Then delete history. Xoogle has a button for that.
    Me      Git doesn't.
    Pintu   Then what's the use of removing?
    Me      That's why you had to make a new one.
    Pintu   (.6) Ohh. I thought you didn't like the words.
→ Fine. Leave it.
    Pintu   See? I told you. Private.
```
`Leave it.` ends it; it can be asked again later. After the bank answer it's over for good, and from then on he may say, among his other greetings: `Bro, I changed the bank password also. And I wrote it in the notebook. Only paper, no hacking.`

One chat between others, once: Joy: `Pintu says you saved his bank.` / Mampi: `His bank was never in it.` / Joy: `Don't tell him. He bought samosas.`

Nobody ever says the address or the site aloud. Subtitles only, like everything people say.
**Check:** all branches; not there before step 15 is done, not with `pintu_taken`, not in the visit.

## 4. Decisions
| Question | Decision |
|---|---|
| About page | The owner, 2026-12-31: can be finished, with the XDN docs |
| Portfolio | The owner: `me.in`, plain HTML/CSS/JS, one finished project, two stuck at two mockups, a to-do list, in the game's art style. Nothing personal in it |
| `pintu.click` | The owner: stays as it is, hidden. Its only trace is the mail address in `settings.py` |
| When the site is online | The owner: no achievement; people can be shown it and react, somebody says it's better than the rainbow one, nobody says whose that is |
| The mail password | The owner: Pintu's app password stands in the code; the player may fix it, Pintu sends the new one over Xhatsapp, then `.env`, push, restart with real-looking logs, then the banter |
| Who `303` is | Sujit, never said. Proposed twice, no objection so far |
| Broken code | Section 3, step 12. Proposed, no objection so far |

Left out on purpose: interactive rebase, submodules, SSH keys, an editor inside the terminal, running code, a second player.

Possible later, only if the owner wants it: the day after the ways are on the phone, the Boss's assistant in passing: `New version? Nice. Sir has read it.` (It answers `from_sujit.txt`: "They read the app.")

## 5. When all is done
Play once as somebody who knows Git and once as somebody who doesn't. Pintu's scenes, Last Day, the visit afterwards, the blind walk, a tour and `make_public.py` must work as before. Then add the new files to the table in section 5 of `HANDOVER.md`.
