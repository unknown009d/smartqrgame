'use strict';
// Two doors by day: the store room nobody ever opens (at night den.js), and the ladies' washroom.
//   Whoever comes out of the ladies' and is seen hears about it; the second time everybody reads about it.
//   A lady with coffee on her clothes goes there to wash (folk.js). If somebody walks behind her she turns round, says so, and shuts the door.
const Doors = {
  tries: 0, seen: 0, in_: null, wait: 0, due: null, shut: [],
  /** Said to themselves in front of the locked store: another one with each try. */
  STORE: [
    [['', 'Locked. Why is this one always locked?'], .7, ['', 'Nobody keeps anything in there.']],
    [['', 'Weird. I have never seen this door open.']],
    [['', 'Is it locked, or is somebody holding it from inside?']],
    [['', 'Something moved in there.'], 1.0, ['', '…A mouse. It must be a mouse.']],
    [['', 'The handle is cold. All the other ones are warm.']],
    [['', 'Leave it. It’s a store room.'], .8, ['', 'It’s only a store room.']],
  ],
  /** Once a night has been in between. */
  KNOWN: [['', 'I know this door.'], .9, ['', 'From where do I know this door?']],
  CREEP: {
    Rupa: ['Excuse me! That is the ladies’ washroom. What were you doing in there?', ['Wrong door. I’m so sorry.', 'There is a lady drawn on it. A big one.'], ['I heard a noise.', 'Now you will hear a bigger one. Don’t go in there again.']],
    Mampi: ['Did you just come out of the LADIES’ washroom? What a creep.', ['It’s not what it looks like!', 'It looks like you came out of the ladies’ washroom.'], ['Sorry. I didn’t read the sign.', 'You read code all day, and you can’t read one word?']],
    Joy: ['Bro. That’s the ladies’ washroom. Are you a creep now?', ['Don’t tell Mampi.', 'She is already typing.'], ['The gents was full.', 'It was never full. Nobody in this building drinks water.']],
    Bikram: ['That was the ladies’.', ['I know. Sorry.', 'Hm.'], ['Nobody was inside.', 'You were inside.']],
    Assistant: ['That is the ladies’ washroom. Do I have to tell Sir?', ['Please don’t.', 'Then behave.'], ['It was a mistake.', 'The sign is as big as my head.']],
    'Mr. Saha': ['Young man. That side is for ladies. What were you doing there?', ['Sorry, sir.', 'Sorry is a small word. Read the sign, it is also small.'], ['I took the wrong door.', 'At my age I still find the right one.']],
    she: ['What were you doing in there? Creep!', ['Sorry! Wrong door.', 'Everybody says that.'], ['Nothing!', 'Then do nothing somewhere else.']],
    he: ['That’s the ladies’ washroom. What’s wrong with you, creep?', ['Wrong door.', 'It is written on it.'], ['Mind your business.', 'My sister works here. It is my business.']],
  },
  AGAIN: ['Again?? You came out of there again?', 'Second time today. I’m not keeping this to myself.'],
  POST: [['Rupa', 'To the person who keeps going into the ladies’ washroom: it is the LEFT door. There is a lady on it.'], ['Rupa', 'Next time I will not write “the person”.'], ['Officer 3', 'Who is this creep?'], ['Assistant', 'Sir has seen this.']],
  BEHIND: ['Why are you walking behind me?', 'You already threw coffee on me. Now you’re following me?', 'Please. Stay there.'],
  STOP: ['This is the ladies’ washroom. Don’t follow me.', 'Stop. Not one step more. Don’t create a scene here.', 'I’m going to wash my clothes, and you are going back to your desk.'],
  INSIDE: ['GET OUT! Now!', 'What are you doing in here?? Out!'],
  THROUGH: ['Occupied!', 'Are you still there?? Go away, or I’ll call Rupa di.', 'Don’t create a scene. Go.'],
  one(l, k) { const n = this.n_ ??= {}; return l[(n[k] = (n[k] ?? -1) + 1) % l.length]; },

  // ---- The ladies' ----
  /** Its doors, each with the way out: whichever door has their sign. */
  ladies() {
    if (this.of === Own.L && this.all) return this.all; this.of = Own.L; const near = o => Own.L.objects.find(s => s.m === 'toiletsign' && s.f === o.f && /ladies/i.test(s.t || '') && hypot(s.x - o.x, s.v - o.v) < 1.4);
    return this.all = Own.place.doors.map(d => { const o = d.o, s = near(o), own = /ladies|महिला/i.test(`${o.t || ''} ${(o.o?.badge || []).join(' ')}`); if (!s && !own) return null; let n = [sin(o.r * RAD), cos(o.r * RAD)]; const k = s ? [sin(s.r * RAD), cos(s.r * RAD)] : (o.o?.badgeSide || 1) < 0 ? [-n[0], -n[1]] : n; if (n[0] * k[0] + n[1] * k[1] < 0) n = [-n[0], -n[1]]; return {d, o, n, f: o.f || 0}; }).filter(Boolean);
  },
  /** How far in front of it (above 0) or behind it, and how far beside. */
  at(q, w) { const a = w.x - q.o.x, b = w.v - q.o.v; return [a * q.n[0] + b * q.n[1], abs(a * q.n[1] - b * q.n[0])]; },
  close(q, who) { const d = q.d; d.shut = true; d.open = false; d.slow = 0; Folk.ensureDoorBar(d).off = false; Folk.bossSfx('close'); this.shut.push({q, who}); },
  open(z) { const d = z.q.d; d.shut = false; d.slow = 0; if (d.bar) d.bar.off = true; this.shut = this.shut.filter(s => s !== z); },
  /** One step of a lady on her way to wash: true while she stands and says something. */
  lady(p, dt) {
    const j = p.washJob, w = Folk.w; if (!p.look?.she || j.isBoss || !w || Haunt.on) return false; const q = this.ladies().find(z => z.f === j.f && hypot(z.o.x + 18.75, z.o.v - 14.9) < .6); if (!q) return false; const far = p.f === w.f ? hypot(p.x - w.x, p.v - w.v) : 99;
    if (j.turn > 0) { j.turn -= dt; p.go = 0; p.h = ang(p.h + cl(ang(atan2(w.x - p.x, w.v - p.v) - p.h), -6 * dt, 6 * dt)); return true; }
    if (j.phase === 'go') {
      const sees = far < 5 && !Folk.blocked(w, p.x, p.v, p.y), door = this.at(q, p), here = door[0] > 0 && door[0] < 1.0 && door[1] < .9; if (sees && far < 3.6 && w.go > .3) j.behind = (j.behind || 0) + dt;
      if (here && sees && !j.stop) { j.stop = true; j.turn = 3.4; this.tell(p, this.one(this.STOP, 's')); return true; } if (!here && !j.stop && !j.warned && j.behind > 2 && (door[0] > 2.2 || door[1] > 2.2)) { j.warned = true; j.turn = 2.4; this.tell(p, this.one(this.BEHIND, 'b')); return true; }
    }
    if (j.phase === 'wash' && !this.shut.some(z => z.who === p)) { const [s, a] = this.at(q, w), inside = w.f === j.f && s < -.1 && s > -4 && a < 3; if (inside) { if (!j.out) { j.out = true; this.tell(p, this.one(this.INSIDE, 'i')); } } else if (w.f !== j.f || s > .6 || a > 1.2) this.close(q, p); }
    return false;
  },
  tell(p, t) { if (Folk.with && !Folk.with.g.includes(p)) Folk.close(); Folk.lines = []; Folk.line = 0; Folk.now = null; Folk.say([p.name || p.id, t]); },
  tick(dt, w) {
    for (const z of [...this.shut]) if (z.who.off || z.who.washJob?.phase !== 'wash') this.open(z); if (!w || Haunt.on || Haunt.frozen || typeof Dream !== 'undefined' && Dream.on) { this.in_ = null; this.due = null; return; }
    // In through the door and out again
    if (this.in_ && (this.in_.f !== w.f || hypot(w.x - this.in_.o.x, w.v - this.in_.o.v) > 9)) this.in_ = null;
    for (const q of this.ladies()) { if (q.f !== w.f) continue; const [s, a] = this.at(q, w); if (a > .8 || abs(s) > 1.8) continue; if (s < -.45) this.in_ = q; else if (this.in_ === q && s > .35) { this.in_ = null; this.due = 2.5; } }
    if (this.due === null || (this.due -= dt) < 0) { this.due = null; return; } if (Folk.with || Folk.now || Wash.on) return;
    const p = Folk.all.filter(p => !p.off && p.f === w.f && !p.washJob && hypot(p.x - w.x, p.v - w.v) < 9 && (Folk.canSee(p, w, -.15) || hypot(p.x - w.x, p.v - w.v) < 3.5 && !Folk.blocked(w, p.x, p.v, p.y))).sort((a, b) => hypot(a.x - w.x, a.v - w.v) - hypot(b.x - w.x, b.v - w.v))[0]; if (!p) return;
    this.due = null; this.seen++; p.to = atan2(w.x - p.x, w.v - p.v); p.held = max(p.held || 0, 5); if (this.seen > 1) { Folk.say([p.name || p.id, this.one(this.AGAIN, 'a')]); if (this.seen === 2 && typeof Chats !== 'undefined' && Chats.on) Chats.post(this.POST.filter(q => q[0] !== p.id || q[0] === 'Rupa'), 120 + random() * 50); return; }
    const [l, ...say] = this.CREEP[p.id] || this.CREEP[p.look?.she ? 'she' : 'he']; Answers[l] = say.map(([me, t]) => [me, ['', t]]); Folk.faces(p, w, 9, [p.name || p.id, l]);
  },

  // ---- The store room ----
  /** On the corridor side of it, looking at it, and nowhere else: not from the pantry and not from the washroom behind the wall. */
  store(w) {
    return Own.place.doors.find(d => {
      if (!d.o.o?.locked || (d.f || 0) !== w.f || d.open || Den.mine?.d === d || abs(d.y - w.y) > 1) return false; const a = w.x - d.o.x, b = w.v - d.o.v; if (hypot(a, b) > 1.7 || -a * sin(w.h) - b * cos(w.h) < .55 * hypot(a, b) || !Own.L.objects.some(o => (o.f || 0) === w.f && /store/i.test(o.t || '') && hypot(o.x - d.o.x, o.v - d.o.v) < 1)) return false;
      const n = [sin(d.o.r * RAD), cos(d.o.r * RAD)], far = a * n[0] + b * n[1], s = far < 0 ? -1 : 1; return abs(far) > .15 && abs(a * n[1] - b * n[0]) < .8 && !Folk.blocked(w, d.o.x + n[0] * s * .3, d.o.v + n[1] * s * .3, w.y);
    }) || null;
  },
  try_() { Folk.bossSfx('knock'); let nights = 0; try { nights = +localStorage.getItem('nights') || 0; } catch { /* then it was none */ } const n = this.tries++; Folk.say(...(nights && !n ? this.KNOWN : this.STORE[(n - (nights ? 1 : 0)) % this.STORE.length])); },
  offers(w, try_) {
    if (Folk.now || Folk.with || Haunt.on || Trap.on || Sky.shown() < 300) return; const r = this.store(w); if (r) try_(r.o.x, r.o.v, w.y, 1.8, {p: [r.o.x, r.y + 1.1, r.o.v], text: 'Open', do: () => this.try_()});
    for (const z of this.shut) if (z.q.f === w.f && this.at(z.q, w)[0] > 0) try_(z.q.o.x, z.q.o.v, w.y, 1.7, {p: [z.q.o.x, z.q.d.y + 1.1, z.q.o.v], text: 'Knock', do: () => { Folk.bossSfx('knock'); Folk.say(.5, [z.who.name || z.who.id, this.one(this.THROUGH, 't')]); }});
  },
  init() {
    const D = this, step = Folk.stepWashJob, tick = Folk.tick, offers = Lore.offers, read = Folk.canRead;
    Folk.canRead = function (who, w) { return read.call(this, who, w) || D.shut.some(z => (z.who.name || z.who.id) === who && z.q.f === w?.f && hypot(z.q.o.x - w.x, z.q.o.v - w.v) < 3); }; // through the shut door
    Folk.stepWashJob = function (p, dt) { if (p.washJob && D.lady(p, dt)) return true; const r = step.call(this, p, dt); for (const z of [...D.shut]) if (z.who === p && p.washJob?.phase !== 'wash') D.open(z); return r; };
    Folk.tick = function (dt, w) { const r = tick.call(this, dt, w); if (this.here && this.ready && Own.on) D.tick(dt, w); return r; }; Lore.offers = function (w, try_) { const r = offers.call(this, w, try_); D.offers(w, try_); return r; };
  },
};
if (!(typeof Visit !== 'undefined' && Visit.on)) Doors.init();
