'use strict';
// People who say that sitting still makes one better at everything: two videos for Xoutube, two for Xiktok, and Dipu, who tells everybody.
// All of it is put in from outside. Load it after pc.js, web.js, reels.js, more.js and carrom.js. What it does for the player is in calm.js.
{
  const R = Reels, G = (x, v) => R.g(x, v), mouth = (q, id, t) => { const w = q.find(z => t >= z[0] && t < z[1]); return w && w[2].startsWith(id + ':') ? .45 + .45 * sin(t * 12) : 0; };
  /** Legs crossed on the grass, hands on the knees; [b]: how full the lungs are (0–1). */
  const cross = {sit: 'floor', legs: s => [[s * .40, .905, .20], [-s * .10, .845, .37], [-s * .27, .835, .31]]}, rest = (b = 0) => s => [[s * .37, 1.10 + .012 * b, .06], [s * .38, .975, .23]];
  const sit = (r, id, x, v, h, b, more = {}) => R.fig(r, id, x, v, {...cross, h, up: .012 * b, shut: true, nod: .05 - .05 * b, arms: rest(b), ...more});
  /** Breathing by itself: in for four seconds, five full, out for six. */
  const lung = t => { const q = t % 15; return q < 4 ? sm(q / 4) : q < 9 ? 1 : 1 - sm((q - 9) / 6); };
  const A = {x: -29.4, v: -27.4, h: 2.5}, near = (a, d, side = 0) => [A.x + sin(A.h + a) * d + cos(A.h) * side, A.v + cos(A.h + a) * d - sin(A.h) * side];
  /** The camera at [a, d] in front of them; [side]: it looks past them at who sits beside them. */
  const see = (a, d, up, look, fov, more, side = 0) => { const g = G(A.x, A.v), [x, v] = near(a, d), [X, V] = near(PI / 2, side); return R.cam(x, v, g + up, X, V, g + look, fov, more); };
  const fidget = t => ({shut: t % 2.6 < 1.3, face: .5 * sin(t * 2.1) * (t % 2.6 > 1.3 ? 1 : .2), nod: .10 * sin(t * 3.3), arms: s => s > 0 && t % 3.4 > 1.5 ? [[.40, 1.16, .20], [.16, 1.50 + .03 * sin(t * 22), .15]] : rest()(s)});

  // ---- Xoutube ----
  const SAID = [[.5, 3, 'Dipu: Day one. I wanted to sit for five minutes.'], [3.4, 6, 'Dipu: I got up after forty seconds. There was an ant.'], [6.6, 9.2, 'Dipu: Breathe in. Hold it for five.'], [9.6, 12, 'Dipu: Then let it go, slowly.'], [12.6, 17.2, 'Dipu: Day seven. The shuttle looked slow.'], [18.2, 22.4, 'Dipu: On the carrom board also. I could see the line.'], [23.4, 27.4, 'Dipu: A few breaths help a bit. But stay longer.'], [27.8, 31, 'Dipu: Stay till you forget where you’re sitting. That’s when it works.'], [31.6, 34.4, 'Dipu: And don’t get up for the ant.']];
  const BREATH = [[1, 4, '(in)'], [4.2, 8.8, '(hold it. five, four, three, two, one)'], [9.2, 14.6, '(and out, slowly)'], [16, 19, '(in)'], [19.2, 23.8, '(hold it)'], [24.2, 29.4, '(and out)'], [31, 36, 'Hradhe: You can go on without me.']];
  const FILMS = {
    calm: {long: 35, words: SAID, web: ['I meditated for 7 days and my smash got better (not clickbait) – Xoutube', '512 views. dipu_plays', 'meditation meditate focus breathing calm better badminton carrom sport concentrate how to dipu'], v: {t: 'I meditated for 7 days and my smash got better (not clickbait)', by: 'dipu_plays', n: '512 views', d: 'Sit down. Close your eyes. Breathe in, hold for five, breathe out. That’s all. No product link.',
      c: [['Pintu', 'He beat me 21–9. I also meditate now bro.'], ['Joy', 'I tried. I woke up at five.'], ['Hradhe', 'The long breath out is the important one.'], ['hostel_room_2', 'how long do you sit'], ['Dipu', 'till I forget to look at the clock'], ['Mampi', 'You wore the same shirt for 7 days?']]},
      f(t) {
        const [n, k, s] = R.cut(t, [6.2, 6.2, 5.4, 5, 12.2]);
        if (n === 0) return see(.35, 2.7 - .2 * k, 1.05, .72, .86, {who: r => sit(r, 'Dipu', A.x, A.v, A.h, 0, {...fidget(s), mouth: 0})});
        if (n === 1) { const b = s < 2.4 ? sm(s / 2.4) : s < 3.4 ? 1 : 1 - sm((s - 3.4) / 2.6); return see(-.25 + .1 * k, 1.75 - .2 * k, .98, .84, .72, {who: r => sit(r, 'Dipu', A.x, A.v, A.h, b)}); }
        if (n === 2) return R.ALL.smash.f(3.7 + s * .55);
        if (n === 3) return Desk.carromFrame(5 + s, false);
        return see(.15 - .3 * k, 2.1 + 2.6 * sm(k), 1.0 + .5 * k, .78, .84, {sky: R.sky(930), who: r => sit(r, 'Dipu', A.x, A.v, A.h, lung(s), {shut: s > 8.2 || s % 3.7 > 3.55, mouth: mouth(SAID, 'Dipu', t), face: .05 * sin(s)})}); }},
    breathe: {long: 38, words: BREATH, web: ['One slow breath with me, before the song | Hradhe – Xoutube', '1,106 views. hradhe_sings', 'breathing meditation meditate calm focus sleep relax hradhe breath hold five'], v: {t: 'One slow breath with me, before the song', by: 'hradhe_sings', n: '1,106 views', d: 'I do this before I sing. In for four, hold for five, out for six. After five or six of these, don’t count any more. Only listen.',
      c: [['Tuli', 'I did it at my desk. The phone rang and I didn’t jump.'], ['Riya', 'After the eighth one I could still see the tree, with my eyes closed.'], ['Hradhe', 'Stay there. It gets bigger.'], ['Dipu', 'told you all'], ['Guard', 'I did this at the gate at night. I could hear everything.']]},
      f(t) {
        const X = 64.5, V = -59.8, a = -.5, x = X + sin(a) * 2.5, v = V + cos(a) * 2.5, g = G(x, v), b = lung(t), q = t / 38, c = -.75 + .5 * sm(q), d = 1.9 + 1.7 * sm(q);
        return R.cam(x + sin(c) * d, v + cos(c) * d, g + 1.1 + .7 * q, x, v, g + .82 + .5 * q, .84, {sky: R.sky(930), who: r => R.fig(r, Desk.hradheLook(), x, v, {...cross, h: a, up: .014 * b, shut: t < 30.6, nod: .05 - .05 * b, arms: rest(b), mouth: mouth(BREATH, 'Hradhe', t)})}); }},
  };
  for (const [k, q] of Object.entries(FILMS)) { const [t, m, w] = q.web; Web.INDEX.push(['xoutube/' + k, t, m, w]); Web.VIDEOS[k] = q.v; Desk['clip_' + k] = s => q.f(s); Desk.STILLS[k] = () => q.f(k === 'calm' ? 9 : 7); }
  /** The page of Xoutube knows the pictures of its own videos only: whoever has none is one of these, in the same order. */
  { const B = Browser.prototype, page = B.at_xoutube, photo = Desk.photo, video = Desk.video; let ours = null;
    B.at_xoutube = function (k, ...z) { ours = Object.keys(FILMS).filter(q => q !== k); try { return page.call(this, k, ...z); } finally { ours = null; } };
    Desk.photo = function (k, ...z) { return photo.call(this, k === undefined && ours?.length ? ours.shift() : k, ...z); };
    Desk.video = function (k, ...z) { const e = video.call(this, k, ...z), q = FILMS[k], v = this.vid; if (q && v) { v.long = q.long; v.words = q.words.flatMap(([a, b, l], i, z) => z[i + 1]?.[0] - b < .6 ? [[a, l]] : [[a, l], [b, '']]); if (v.timeEl) v.timeEl.textContent = `0:00 / ${v.fmtT(q.long)}`; } return e; }; }

  // ---- Xiktok ----
  const JOY = [[.4, 2.4, 'Mampi: Breathe in.'], [2.8, 4.8, 'Mampi: Hold it.'], [6, 7.6, 'Mampi: Now breathe out.'], [8.4, 10, 'Mampi: Joy. Out.'], [10.8, 12.6, '(he is asleep)']], WEEK = [[.4, 2.8, 'Dipu: I can’t feel my legs.'], [4.6, 7, 'Dipu: The dog is better at this.'], [9, 11.4, 'Pintu: Dipu! You’re playing or sleeping?'], [12.4, 14.6, 'Dipu: Now I’m playing.']];
  Object.assign(R.ALL, {
    sevendays: {who: 'Dipu', t: 'Sat still for 7 days. Ask Pintu what happened then.', by: 'Slow evening · lofi', tune: 'calm', likes: 468, long: 16, top: [[0, 'Day 1'], [4, 'Day 3'], [8.2, 'Day 7']], words: WEEK, talk: [['Pintu', '21–9. I don’t want to talk about it.'], ['Joy', 'the dog has done it for 9 years'], ['Tuli', 'How long do you sit?'], ['Dipu', 'long. five minutes only helps a little'], ['Hradhe', 'The breath out must be slow.']], f(t) {
      const [n, k, s] = R.cut(t, [4, 4.2, 7.8]); if (n === 0) return see(.3, 2.3, 1.05, .78, .92, {who: r => sit(r, 'Dipu', A.x, A.v, A.h, 0, {...fidget(s), mouth: mouth(WEEK, 'Dipu', t)})});
      const dog = r => { const [x, v] = near(1.0, .82), D = {x, v, y: G(x, v), h: A.h, c: '#c79a62', go: 0, gait: 0, wag: n === 1 ? t * 5 : t * 11, happy: n === 1 ? 0 : 1}; Folk.drawDog(r, D); };
      if (n === 1) return see(.15, 2.7 - .3 * k, 1.0, .66, .92, {who: r => { sit(r, 'Dipu', A.x, A.v, A.h, lung(s + 1), {shut: s < .5 || s > 3.1, face: s > .6 && s < 3 ? .6 : 0, mouth: mouth(WEEK, 'Dipu', t)}); dog(r); }}, .36);
      const up = s > 4 ? sm(cl((s - 4) / .4)) : 0; return see(.1 - .25 * k, 3.0 - .5 * k, 1.05, .86, .92, {sky: R.sky(930), who: r => { sit(r, 'Dipu', A.x, A.v, A.h, lung(s), {shut: up < .5, mouth: mouth(WEEK, 'Dipu', t), nod: -.04 * up}); dog(r); const [px, pv] = near(PI - .45, 2.1); R.fig(r, 'Pintu', px, pv, {h: A.h - .1, mouth: mouth(WEEK, 'Pintu', t), arms: z => z > 0 ? [[.40, 1.30, .10], [.30, 1.72 + .05 * sin(t * 9) * (s < 4 ? 1 : 0), .12]] : null}); }}, .3); }},
    holdit: {who: 'Mampi', t: 'I taught Joy to meditate', by: 'Lunch break beat · Joy', tune: 'comic', likes: 590, long: 14, words: JOY, talk: [['Joy', 'it works. I felt very fresh'], ['Mampi', 'You slept for one hour.'], ['Bikram', 'Nobody woke him. It was quiet. Very good.'], ['Dipu', 'he skipped the breathing out part'], ['Rupa', 'He is not allowed to do this at the desk.']], f(t) {
      const full = t < 2.4 ? sm(t / 2.4) : t < 10.2 ? 1 : 1 - sm(cl((t - 10.2) / .6)), red = cl((t - 4.5) / 5), z = cl((t - 10.3) / .8), [a, b] = t > 5 && t < 10.2 ? [.006 * sin(t * 40) * red, .004 * sin(t * 53) * red] : [0, 0], w = {x: A.x + 1.6, v: A.v + .9, h: 2.7}, g = G(w.x, w.v), at = (q, d) => [w.x + sin(w.h + q) * d, w.v + cos(w.h + q) * d], two = t < 5 || t > 10.2, [X, V] = at(PI / 2, two ? .47 : 0), [x, v] = at(two ? .32 : .2, two ? 3.1 : 1.7);
      return R.cam(x, v, g + 1.05, X, V, g + (two ? .75 : .92), .86, {who: r => { sit(r, {...Xocial.look('Joy'), skin: red && t < 10.3 ? '#b8624a' : Xocial.look('Joy').skin}, w.x + a, w.v + b, w.h, full, {nod: .55 * sm(z) + (z >= 1 ? .03 * sin(t * 1.6) : 0), shut: t < 5 || t > 9.9, lean: .10 * sm(z)}); const [mx, mv] = at(1.42, .98); sit(r, 'Mampi', mx, mv, w.h - .15, 0, {shut: t < 5, face: t > 5 ? .9 : .1, mouth: mouth(JOY, 'Mampi', t)}); }}); }},
  });
  if (R.list) R.list.push('sevendays', 'holdit');

  // ---- Dipu himself ----
  const D = Talk.Dipu, one = (...l) => l.map(t => typeof t === 'number' ? t : ['', t]), tip = (l, said, ...back) => { D[l].push(one(...said)); if (back.length) Answers[said.at(-1)] = [...(Answers[said.at(-1)] || []), ...back.map(([me, ...r]) => [me, ...one(...r)])]; };
  tip('ask', ['You also lose focus in the middle of a game? Sit down somewhere, close your eyes and breathe slowly.'], ['Does that help?', 'After that the shuttle looks slow to me. A few breaths help a bit. Staying longer helps much more.'], ['I’ll fall asleep.', 'Then you needed sleep. That’s also good.']);
  tip('ask', ['Yesterday Pintu beat me. Today I meditated first. 21–9.'], ['For you?', 'For me! Ask him. He’ll say it was windy.'], ['Where do you do that?', 'Under the big tree, or on any bench. Only not where there are ants.']);
  tip('dark', ['When I’m scared at night I sit down and breathe slowly.', .5, 'Then I know where every sound comes from. I can almost see it.']);
}
