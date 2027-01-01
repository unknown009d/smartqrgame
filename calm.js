'use strict';
// What stays after a meditation (meditate.js): a quieter head. It changes the games and the nights from outside, the files of both know nothing of it.
//   Calm.got({deep, gain})   called when they get up. deep: 0–1; gain: .05 for the breathing alone, .20 once they were out of the body.
// Games (Badminton, Volleyball, Carrom): the Focus ring holds [gain] more, drawn past a dotted mark at 80% (95%); it comes back sooner, and the power shot is easier to hit.
// Nights: the heart is softer, the picture blurs less, and what makes a sound sends a thin drawn wave over floor and walls. Hers has a trace of red.
// The waves are seen in silent mode too. They are faint while one walks and clear while one stands and listens. At night the calm wears off, near her four times as fast.
const Calm = {
  gain: 0, v: 0, still: 0, on: true, list: [], breath: 0, cam: null, MAX: 8, WEAR: 330,
  LINE: {.05: ['That helped a bit. I could have stayed longer.', 'I stopped too soon. Next time I’ll stay longer.'], .2: ['It’s so quiet in my head now.', 'I feel light. Everything is so clear.']},
  got({deep = 0, gain = 0} = {}, quiet) {
    if (gain <= 0) return; const more = gain >= this.gain; this.gain = max(this.gain, gain); this.v = max(this.v, gain > .1 ? 1 : .35 * cl(deep || 1)); this.mark(); if (quiet) return;
    if (more) this.show(); const l = this.LINE[gain > .1 ? .2 : .05]; if (!Folk.with && !Folk.now) Folk.say(1.6, ['Me', l[floor(random() * l.length)]]);
  },
  /** After a night, or a sleep. */
  lose() { this.gain = this.v = 0; this.list = []; this.mark(); },

  // ---- The Focus ring ----
  mark() {
    const el = document.getElementById('badm-focus'), svg = el?.querySelector('.ring-svg'); if (!svg) return; el.classList.toggle('calmed', this.gain > 0); if (this.marked === this.gain) return; this.marked = this.gain; svg.querySelectorAll('.calm-bit').forEach(q => q.remove()); if (!this.gain) return;
    // The circles are turned by a quarter, so 0 is on the right of their own picture and at the top on the screen
    const at = (k, r) => { const a = k * 2 * PI; return `${(22 + r * cos(a)).toFixed(2)} ${(22 + r * sin(a)).toFixed(2)}`; }, k = 1 - this.gain, w = Math.min(k + .5, 1), big = 1 - k > .5 ? 1 : 0;
    const g = `<clipPath id="calm-cut" class="calm-bit"><path d="M22 22L${at(k, 30)}A30 30 0 ${big} 1 ${at(.9999, 30)}Z"/></clipPath><g class="calm-bit" transform="rotate(-90 22 22)"><g clip-path="url(#calm-cut)"><circle class="ring-val calm-val" cx="22" cy="22" r="16"/></g><path class="calm-dots" d="M${at(k, 11.6)}L${at(k, 22.4)}"/></g>`, z = document.createElementNS('http://www.w3.org/2000/svg', 'g'); z.setAttribute('class', 'calm-bit'); z.innerHTML = g; svg.append(z);
  },
  /** The ring by itself, for a few seconds: full as always up to the mark, then the rest. */
  show() { this.mark(); this.shown = 0; },
  ring(dt) {
    const el = document.getElementById('badm-focus'); if (this.shown === undefined || !el) return; const busy = Cricket.play || Badminton.play || Volleyball.play || Carrom.play, t = this.shown += dt; if (busy || t > 6.5) { this.shown = undefined; el.classList.remove('calm-now'); if (!busy) el.style.setProperty('--p', 1); return; }
    el.classList.toggle('calm-now', t < 5.8); el.style.setProperty('--p', (1 - this.gain * (1 - sm(cl((t - 1.1) / 1.5)))).toFixed(3));
  },

  // ---- Games ----
  /** One tick of a game is over: whoever has just begun gets what they brought. */
  help(p) {
    if (!p) return; if (p.calm !== this.gain) { p.f0 ??= [p.focusMax, p.focusCdMax]; p.calm = this.gain; p.focusMax = p.f0[0] / (1 - this.gain); p.focusCdMax = p.f0[1] * (1 - 1.5 * this.gain); this.mark(); }
    const q = p.qte; if (q && !q.calm && this.gain) { q.calm = true; q.dur *= 1 + .9 * this.gain; if (q.perfectTol) { q.perfectTol *= 1 + 2 * this.gain; q.goodTol *= 1 + 1.2 * this.gain; } }
  },

  // ---- Nights ----
  get night() { return this.on && this.v > .01 && Haunt.on; },
  /** Something was heard at [x, v]; [k]: how loud. */
  heard(x, v, k = 1, own) {
    const me = Haunt.w || Folk.w; if (!this.night || x === undefined || !me) return; const h = Haunt.her, hers = !!h && hypot(x - h.x, v - h.v) < 1.6, y = own ?? (hers ? h.y ?? me.y : me.y); const last = this.list.findLast(q => hypot(q.x - x, q.v - v) < 1.5); if (last && last.t < .16) { last.k = max(last.k, k); return; }
    if (this.list.length >= this.MAX) this.list.shift(); this.list.push({x, v, y: (y || 0) + .12, k, hers, t: 0, far: (10 + 16 * this.v) * (.55 + .45 * k), seed: random() * 40});
  },
  tick(dt, w) {
    this.ring(dt); if (!this.night) { this.list.length = 0; return; } const h = Haunt.her && !Haunt.her.hidden ? Haunt.her : null, d = h ? hypot(h.x - w.x, h.v - w.v) : 99;
    this.v = max(0, this.v - dt / this.WEAR * (d < 8 ? 4 : 1)); this.still += ((w.go > .15 ? 0 : 1) - this.still) * min(1, dt * (w.go > .15 ? 3 : 1.1));
    for (const q of this.list) q.t += dt; this.list = this.list.filter(q => q.t * 6.5 < q.far);
    // She stands still, and is heard all the same
    if (h && h.x !== undefined && (this.breath -= dt) <= 0) { this.breath = 3.2 + random() * .8; this.heard(h.x, h.v, .55); }
  },

  // ---- The waves, drawn over the finished picture ----
  /** [ink]: whose picture it was (look.js); its second layer knows how far away everything is. */
  draw(ink, w, h) {
    const c = this.cam, gl = ink.gl, k = this.v * (.30 + .70 * this.still); this.cam = null; if (!c || !this.night || !this.list.length || k < .02) return; const P = this.pass(gl); if (!P) return; const {p, u, vao} = P, A = new Float32Array(32), B = new Float32Array(32);
    this.list.forEach((q, i) => { A.set([q.x, q.y, -q.v, q.t * 6.5], i * 4); B.set([q.k * k * (1 - q.t * 6.5 / q.far) ** .7, q.hers ? 1 : 0, q.seed, 0], i * 4); });
    const was = gl.getParameter(gl.VERTEX_ARRAY_BINDING); gl.useProgram(p); gl.bindVertexArray(vao); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ink.pics[1]); gl.uniform1i(u.geo, 0);
    gl.uniform3fv(u.e, c.eye); gl.uniform3fv(u.f, c.f); gl.uniform3fv(u.r, c.r); gl.uniform3fv(u.u, c.u); gl.uniform4f(u.lens, c.t / c.aspect, c.t, c.ox, c.oy); gl.uniform2f(u.size, w, h); gl.uniform1i(u.n, this.list.length); gl.uniform4fv(u.A, A); gl.uniform4fv(u.B, B); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.BLEND); gl.bindVertexArray(was);
  },
  pass(gl) {
    if (this.gl === gl) return this.P; this.gl = gl; const mk = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); }, p = gl.createProgram();
    try {
      mk(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}');
      mk(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;precision highp int;uniform highp sampler2D geo;uniform vec3 e,f,r,u;uniform vec4 lens,A[8],B[8];uniform vec2 size;uniform int n;out vec4 o;
float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),q.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),q.x),q.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),q.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),q.x),q.y),q.z);}
void main(){vec2 s=gl_FragCoord.xy/size;vec4 g=texture(geo,s);float d=g.w;if(d>90.){o=vec4(0);return;}vec2 c=s*2.-1.;vec3 P=e+f*d+r*((c.x-lens.z)*d/lens.x)+u*((c.y-lens.w)*d/lens.y);float px=2.*d/(size.y*lens.y);vec3 l=vec3(0);
for(int i=0;i<8;i++){if(i>=n)break;vec3 q=P-A[i].xyz;float R=A[i].w,k=B[i].x,D=length(vec3(q.x,q.y*1.15,q.z));if(D>R+.6||D<R-3.2)continue;vec3 z=q/max(D,.01);float sd=B[i].z,w=(n3(z*5.+sd)-.5)*(.10+.045*R)+(n3(P*2.3+sd)-.5)*.10,s_=0.;
 // Drawn with a brush: three lines, each fainter and more broken than the one before it, and a breath of light at the front
 for(int j=0;j<3;j++){float J=float(j),a=abs(D+w*(1.+.4*J)-R+.52*J+.10*J*J),t=(j==0?.016:.009)+px*(j==0?1.1:.7),dry=smoothstep(.22+.13*J,.56+.05*J,n3(P*(3.1+J)+sd*1.7+J*9.));s_+=smoothstep(t+px*1.2,t*.35,a)*dry*(j==0?1.:.55-.17*J);}
 float back=R-D;s_+=.13*exp(-abs(back)*3.2)*(back>0.?1.:.0);s_*=k*exp(-abs(q.y)*.28)*smoothstep(0.,.5,R);l+=s_*mix(vec3(.90,.95,.97),vec3(1.,.55,.48),B[i].y);}
l=1.-exp(-l*1.25);o=vec4(l,max(l.r,max(l.g,l.b))*.55);}`);
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (const k of ['geo', 'e', 'f', 'r', 'u', 'lens', 'size', 'n', 'A', 'B']) u[k] = gl.getUniformLocation(p, k); this.P = {p, u, vao: gl.createVertexArray()};
    } catch (e) { console.error(e); this.P = null; }
    return this.P;
  },

  // ---- Into the game, from outside ----
  init() {
    if (this.ready) return; this.ready = true; const after = (o, k, f) => { const was = o?.[k]; if (typeof was !== 'function') return; o[k] = function (...a) { const r = was.apply(this, a); f.call(this, r, ...a); return r; }; };
    for (const S of [Badminton, Volleyball, Carrom, Cricket]) { after(S, 'tick', () => this.help(S.play)); after(S, 'onSmashPress', () => this.help(S.play)); }
    // Carrom keeps its tolerances to itself, so the shot is moved a little towards the middle
    { const was = Carrom.resolve; Carrom.resolve = function (late) { const q = this.play?.qte; if (q && !late && Calm.gain) q.t += (q.sweet * q.dur - q.t) * min(.5, 1.6 * Calm.gain); return was.call(this, late); }; }
    for (const [k, l] of Object.entries({step: .7, hand: .45, thud: 1, scrape: .8, hum: .8, rap: 1, creak: .8, crack: .6, rub: .5, patter: .55})) after(Night, k, (r, x, v) => this.heard(x, v, l));
    { const was = Night.heart; Night.heart = function (k) { return was.call(this, k * (1 - .55 * Calm.v)); }; const daze = Haunt.daze; Haunt.daze = function () { const q = daze.call(this); return q && Calm.v > .01 ? q.map(z => z * (1 - .55 * Calm.v)) : q; }; }
    // At night the people's own clock stands still, but hers goes on
    after(Haunt, 'tick', (r, dt, w) => this.tick(dt, w));
    { const was = Scene.prototype.draw; Scene.prototype.draw = function (c, ...a) { Calm.cam = Calm.night && c === sim.stageCam ? c : null; try { return was.call(this, c, ...a); } finally { Calm.cam = null; } }; }
    after(Ink.prototype, 'end', function (r, w, h) { if (Calm.cam) Calm.draw(this, w, h); });
    const s = document.createElement('style'); s.textContent = `#art-rings #badm-focus.calm-now{opacity:1!important;translate:-50% -124px;transform:scale(1.35);transition-duration:.6s}
#art-rings .calm-val{stroke:#f6e3b0;stroke-width:4.4;stroke-linecap:butt}#art-rings .cooling .calm-val{stroke:#a9a493}#art-rings .calm-dots{fill:none;stroke:#fff8e6;stroke-width:1.5;stroke-linecap:round;stroke-dasharray:.01 2.7}`; document.head.append(s);
  },
};
