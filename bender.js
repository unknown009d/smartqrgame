'use strict';
// The old man under the great tree, deep in the khai (TIME_BENDER_PLAN.md). The place is always there; he only is when somebody has to be got back.
// The tree and the seat are in models.js, the way in is the third value of area.wild.clear (campus.js, level.js). The two smoke portals come later.
const Bender = {
  AT: [-12, 90], LEAN: -.07 /* his back is against the tree */, t: 0, said: false,
  here(w, far = 6.4) { return !!w && !w.f && hypot(w.x - this.AT[0], w.v - this.AT[1]) < far && !!Own.on && !!Own.L?.objects.some(o => o.m === 'stoneseat'); },
  // ---- How he sits: legs crossed, back straight, hands on his knees. He never turns to anybody: only his head does, slowly, and never farther than to his shoulder ----
  turn: 0,
  look(dt, w) { const p = Folk.all.find(q => q.id === 'Sage'); if (!p || p.off) return; p.h = PI; const to = Folk.with?.g.includes(p) ? cl(ang(atan2(w.x - p.x, w.v - p.v) - PI), -PI / 2, PI / 2) : 0; this.turn += cl((to - this.turn) * min(1, dt * 2.2), -1.3 * dt, 1.3 * dt); },
  /** Under the tree the phone stays in the pocket: there one only sits, and closes one's eyes. */
  still(w) { return !Haunt.on && !(typeof Led !== 'undefined' && Led.on) && !document.body.classList.contains('touring') && this.here(w, 7); },
  pockets(w) { const on = this.still(w); if (on === !!this.put_ || !Bag.w) return; this.put_ = on; if (on) { this.had = !document.body.classList.contains('away') && !document.body.matches('.nophone, .pintu-taken'); if (this.had) Bag.w.pocket(true, true); } else if (this.had && !Eyes.bared && !Haunt.on) Bag.w.pocket(false, true); },
  pose(t) { const k = Haunt.calm ? 0 : .006 * sin(t * .9); return {bare: true, face: this.turn, legs: s => [[s * .40, .87, .20], [-s * .06, .84, .36 + .05 * s], [-s * .20, .835, .33 + .05 * s]], arms: s => [[s * .40, .985 + k, .25], [s * .33, 1.19 + k, .07]]}; },
  /** His hair, grey and in curls down to the shoulders, his moustache, and the cloth round his hips. */
  locks(r, p) {
    const sn = sin(p.h), cs = cos(p.h), tc = cos(this.turn), ts = sin(this.turn), at = (a, b, f0) => { if (b > 1.3) [a, f0] = [a * tc + f0 * ts, f0 * tc - a * ts]; /* hair and moustache go with the head */ const f = f0 + Bender.LEAN * b; return [p.x + a * cs + f * sn, p.y + b - .76, p.v - a * sn + f * cs]; }, H = [.46, .45, .44], orb = (a, b, f, x, y, c = H, z = x) => r.orb(...at(a, b, f), x, y, c, z, p.h);
    for (const s of [-1, 1]) r.bar(at(s * .006, 1.628, .122), at(s * .066, 1.600, .098), .013, H, .005);
    orb(0, 1.735, -.022, .104, .066, H, .100); for (let i = 0; i < 15; i++) { // long wavy strands from the crown, over the ears and the back, down to the shoulders
      const g = (i / 14 - .5) * 4.3, n = .30 + .05 * sin(i * 2.7), c = H.map(q => q * (.80 + .16 * (i % 3))); let a = at(.055 * sin(g), 1.765, -.02 - .055 * cos(g)); for (let k = 1; k <= 6; k++) { const t = k / 6, R = .060 + .062 * min(1, t * 2.2) + .030 * t + .012 * sin(k * 2.1 + i), e = g + .10 * sin(k * 1.9 + i * 1.3), z = at(R * sin(e), 1.765 - n * t - .025 * t * t, -.012 - R * .92 * cos(e)); r.bar(a, z, .033 - .012 * (t - 1 / 6), c, .033 - .012 * t); a = z; } }
    const D = [.72, .31, .06], F = [.52, .20, .04], bar = (a, z, R, c, R2 = R) => r.bar(at(...a), at(...z), R, c, R2); // an orange dhoti: round the hips, over both knees, hanging in folds between them
    orb(0, .885, .0, .235, .105, D, .185); orb(0, .835, .20, .30, .062, D, .20); for (const s of [-1, 1]) { orb(s * .385, .862, .20, .105, .088, D, .11); bar([s * .13, .90, .10], [s * .40, .885, .19], .098, D, .092); bar([s * .40, .85, .24], [s * .12, .835, .36], .082, D, .066); for (const [a, q] of [[.16, .0], [.25, .02], [.33, .03]]) bar([s * (a - .03), .965 - q, .12], [s * (a + .04), .885 - q * .5, .295], .0085, F, .004); }
    for (let i = -2; i <= 2; i++) bar([i * .028, .935, .175], [i * .046, .815, .415], .026, i % 2 ? F : D, .030); for (let i = 0; i < 12; i++) { const a = i * PI / 6, e = a + PI / 6; bar([.205 * sin(a), .955, .005 + .165 * cos(a)], [.205 * sin(e), .955, .005 + .165 * cos(e)], .021, F); }
  },
  // ---- Light from above, as if the crown were open only over him ----
  glow() { const w = Folk.w, d = w && !w.f && Own.on ? hypot(w.x + 12, w.v - 90) : 99; return d < 34 && this.here(w, 34) ? 1 - sm(cl((d - 22) / 12)) : 0; },
  /** Dust and pollen, and much of it. Every speck has its place in the wood and not on the screen: near ones slide past as one walks, far ones hardly move. In a beam they shine. */
  DUST: [[LIGHT ? 26 : 70, 5, 3.2, .016, .034, .34], [LIGHT ? 90 : 330, 13, 4.6, .010, .020, .80], [LIGHT ? 50 : 260, 32, 7.5, .022, .040, .85]], // how many, across how many metres, how high, how big from and to, how bright
  light() {
    const out = this.specks = [], w = Folk.w, g = this.gloom(); if (g < .02 || !w) return; const t = Haunt.calm ? 0 : this.t, q = this.day(), D = this.slant(q.sun), y0 = landAt(Own.L, -12, 90), m = (a, n) => ((a % n) + n) % n, W = q.c; let id = 0;
    for (const [n, S, H, s0, s1, lit] of this.DUST) for (let i = 0; i < n; i++) {
      const a = m(++id * .61803, 1), b = m(id * .75488, 1), c = m(id * .56984, 1), e = m(id * .41421, 1), go = t * (.05 + .07 * e), x = w.x - S / 2 + m(a * S + go * 1.3 + .30 * sin(t * (.17 + .1 * b) + id) - w.x, S), v = w.v - S / 2 + m(b * S - go + .30 * cos(t * (.13 + .1 * c) + id * 2) - w.v, S), y = w.y - .5 + m(c * H + t * (e - .4) * .05 + .12 * sin(t * .31 + id * 3) - w.y, H);
      const d = hypot(x - w.x, v - w.v), edge = min(1, 4 * (1 - 2 * d / S), (d - .35) / .7, 3 * (y - w.y + .5), 2.5 * (w.y - .5 + H - y)); if (edge <= 0) continue;
      let L = 0; for (const [bx, bv, r, s] of this.BEAMS) { const px = x - bx, py = y - y0, pz = bv - v, z = px * D[0] + py * D[1] + pz * D[2]; if (z < 0) continue; const f = ((px - D[0] * z) ** 2 + (py - D[1] * z) ** 2 + (pz - D[2] * z) ** 2) / (r * (.75 + .1 * z)) ** 2; if (f < 3) L += s * exp(-1.3 * f); }
      const B = min(1, L) * min(1.1, q.k), on = g * edge * lit * (.62 + .38 * sin(t * (.5 + .5 * a) + id * 1.7)) * (.16 + .30 * min(1, q.k) + 1.1 * B); out.push(x, y, -v, (s0 + (s1 - s0) * e) * (1 + .4 * B), mix(.70, W[0], B) * on, mix(.80, W[1], B) * on, mix(.66, W[2], B) * on); }
  },
  /** Where the light comes from: never flatter than the leaves let it in. */
  slant([x, y, z]) { const flat = hypot(x, z) || 1, e = max(atan2(y, flat), .72); return [x / flat * cos(e), sin(e), z / flat * cos(e)]; },
  /** From 0 by day to 1 when it's dark: then the light in the bark is stronger, and the tree lights up everything round it. */
  night() { return 1 - sm(cl((Sky.now().up + 3) / 13)); },
  /** How much light falls through the leaves, and what colour: gold and slanting early and late, paler and steep at noon, next to none at night. */
  day() {
    const q = Sky.now(), up = q.up, low = sm(cl((up + 3) / 7)) * (1 - sm(cl((up - 16) / 26))), high = sm(cl((up - 10) / 25)), bad = Weather.v ? 1 - .8 * min(1, Weather.v[2] || 0) : 1, night = 1 - sm(cl((up + 8) / 8));
    return {k: (1.0 * low + .55 * high) * bad + .16 * night, c: night > .6 ? [.55, .70, 1] : [1, mix(.90, .74, low), mix(.70, .38, low)], sun: q.sun};
  },
  // ---- Light leaking through the roof of leaves: slanting beams that stand in the mist, before and behind the trunks ----
  BEAMS: Array.from({length: 18}, (_, i) => { const a = i * 2.4 + .4, R = i ? 4.5 + 17 * ((i * .618) % 1) : .4; return [-12 + R * sin(a), 90.6 + R * cos(a), i ? .28 + .5 * ((i * .377) % 1) : 1.0, i ? .55 + .45 * ((i * .73) % 1) : .9]; }).concat([[-15.5, 37, .7, .7], [-19, 43, .5, .7], [-17.5, 49.5, .6, .7], [-9, 54, .45, .6], [-16.5, 60, .6, .7], [-9.5, 65, .4, .8], [-16, 71, .45, .8], [-8, 76, .5, .9]]) /* and along the way down */,
  /** The thick wood of the tree in the world: trunk, two limbs, stem; x, y, z and how thick. */
  wood() { const y = landAt(Own.L, -12, 93.7), F = [], put = (p, w, end) => p.forEach(([a, h, c], i) => F.push(-12 + 1.55 * a, y + 1.36 * h, -(93.7 + 1.55 * c), (abs(a) > .3 && p !== XAG.trunk && p !== XAG.stem ? 1.47 : 1.55) * w * (1 - (1 - end) * i / (p.length - 1)))); put(XAG.trunk, 1.5, .78); put(XAG.limbs[0], .92, .25); put(XAG.limbs[1], .84, .25); put(XAG.stem, 1.16, .34); return new Float32Array(F); },
  rays(ink, w, h) {
    const c = this.cam, gl = ink.gl, k = max(this.glow(), this.gloom()) * (c ? 1 : 0); this.cam = null; if (k < .02) return; const q = this.day(), P = this.pass(gl); if (!P) return; const {p, u, vao} = P, y0 = landAt(Own.L, -12, 90), t = Haunt.calm ? 0 : this.t, B = new Float32Array(this.BEAMS.length * 4); const D = this.slant(q.sun);
    this.BEAMS.forEach(([x, v, r, s], i) => B.set([x, -v, r, s * (.72 + .28 * sin(t * (.13 + .03 * (i % 4)) + i * 1.7))], i * 4));
    const was = gl.getParameter(gl.VERTEX_ARRAY_BINDING); gl.useProgram(p); gl.bindVertexArray(vao); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.SRC_ALPHA); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ink.pics[1]); gl.uniform1i(u.geo, 0);
    gl.uniform3f(u.e, c.eye[0], c.eye[1] + this.lift, c.eye[2]); /* the picture is taken from their own floor */ gl.uniform3fv(u.f, c.f); gl.uniform3fv(u.r, c.r); gl.uniform3fv(u.u, c.u); gl.uniform4f(u.lens, c.t / c.aspect, c.t, c.ox, c.oy); gl.uniform2f(u.size, w, h); gl.uniform4fv(u.B, B); gl.uniform4fv(u.F, this.flies()); gl.uniform3fv(u.D, D); gl.uniform4fv(u.T, this.wood()); gl.uniform1f(u.Ng, this.night()); gl.uniform4f(u.C, ...q.c, q.k * min(1, k * 2.5)); gl.uniform4f(u.Y, y0, t, this.gloom(), q.k); gl.drawArrays(gl.TRIANGLES, 0, 3); this.dust(gl, c, w, h); gl.disable(gl.BLEND); gl.bindVertexArray(was);
  },
  pass(gl) {
    if (this.gl === gl) return this.P; this.gl = gl; const p = gl.createProgram(), mk = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); };
    try {
      mk(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}');
      mk(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;precision highp int;uniform highp sampler2D geo;uniform vec3 e,f,r,u,D;uniform vec4 lens,B[${this.BEAMS.length}],C;uniform vec2 size;uniform vec4 Y;uniform float Ng;uniform vec4 F[${this.FLIES}],T[22];out vec4 o;
float h(float n){return fract(sin(n*91.7)*43758.5);}float n1(float x){float i=floor(x),q=fract(x);q=q*q*(3.-2.*q);return mix(h(i),h(i+1.),q);}
float wisp(vec3 p){return dot(sin(p),cos(p.yzx*1.27+1.3));}
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p,float N){vec2 i=floor(p),q=p-i;q=q*q*(3.-2.*q);float x0=mod(i.x,N),x1=mod(i.x+1.,N);return mix(mix(hh(vec2(x0,i.y)),hh(vec2(x1,i.y)),q.x),mix(hh(vec2(x0,i.y+1.)),hh(vec2(x1,i.y+1.)),q.x),q.y);}
vec2 cell(vec2 g,float N){g.x=mod(g.x,N);return .14+.72*vec2(hh(g),hh(g+vec2(37.,17.)));}
// The bark of the old tree: furrows as strokes of a pen, and cracks that go deep, in which something golden is alive. rgb: that light; a: how much of the paint stays
float seg(vec3 P,int i){vec3 a=T[i].xyz,b=T[i+1].xyz-a,p=P-a;float h=clamp(dot(p,b)/dot(b,b),0.,1.);return abs(length(p-b*h)-mix(T[i].w,T[i+1].w,h));}
// Trunk and stem are wrapped once round one upright line, a limb once along its way out: so nothing ever begins anew at a joint
vec4 bark(vec3 P,float d){if(length(P.xz-vec2(-12.,-94.))>11.||P.y<Y.x-.6)return vec4(0,0,0,1);float kt=9.,kl=9.;int s0=P.x<-12.?4:10,at=s0;
 for(int i=0;i<3;i++)kt=min(kt,seg(P,i));for(int i=16;i<21;i++)kt=min(kt,seg(P,i));for(int i=s0;i<s0+5;i++){kl=min(kl,seg(P,i));if(abs(P.x+12.)>abs(T[i].x+12.))at=i;}
 float k=min(kt,kl),on=smoothstep(.42,.24,k)*smoothstep(.02,.34,abs(kt-kl));if(on<=0.)return vec4(0,0,0,1);bool limb=kl<kt;float A,S,id=0.,N=8.;
 if(limb){vec3 c=mix(T[at].xyz,T[at+1].xyz,clamp((P.x-T[at].x)/(T[at+1].x-T[at].x),0.,1.));A=atan(P.y-c.y,P.z-c.z)/6.28318+.5;S=abs(P.x+12.)*1.1;id=float(s0)*5.;N=5.;}else{A=atan(P.z+94.,P.x+12.)/6.28318+.5;S=P.y-T[0].y;}
 // furrows
 float wv=vn(vec2(A*12.,S*.9+id),12.),n=vn(vec2(A*40.+4.*wv,S*.75+id),40.),n2=vn(vec2(A*88.+6.*wv,S*1.9+id+9.),88.),near=smoothstep(22.,7.,d);
 float ink=.62*smoothstep(.095,.03,abs(n-.5))+.34*near*smoothstep(.10,.03,abs(n2-.5));float a=(1.-min(ink,.8))*(.84+.42*n);
 // cracks: along the borders of long cells, torn, and only here and there
 vec2 p=vec2(A*N,S*.40+id);p+=.22*(vec2(vn(vec2(A*N*3.,S*1.6+id),N*3.),vn(vec2(A*N*3.,S*1.6+id+40.),N*3.))-.5)+.15*(vec2(vn(vec2(A*N*9.,S*5.+id),N*9.),vn(vec2(A*N*9.,S*5.+id+70.),N*9.))-.5);
 vec2 g=floor(p),f_=p-g,mg,mr;float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 q=vec2(i,j),r=q+cell(g+q,N)-f_;float e_=dot(r,r);if(e_<md){md=e_;mr=r;mg=q;}}md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 q=mg+vec2(i,j),r=q+cell(g+q,N)-f_;if(dot(mr-r,mr-r)>1e-4)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}
 float heart=limb?smoothstep(2.6,3.6,S)*(1.-smoothstep(4.,8.,S)):1.-smoothstep(6.,13.,S),face=limb?0.:exp(-pow((A-.75)*7.,2.)),m=smoothstep(.44-.20*face,.74-.20*face,vn(vec2(A*N*1.5,S*.62+id+5.),N*1.5))*heart,w=.034*(1.+.55*Ng)*m*(.5+vn(vec2(A*N*6.,S*3.+id),N*6.));
 float core=m*smoothstep(w,w*.30,md),lip=m*smoothstep(.17,.04,md),breath=.74+.26*sin(Y.y*.55-S*.8+id);
 a*=1.-.55*lip;vec3 L=breath*(1.+.35*Ng)*(vec3(1.,.80,.40)*core*.95+vec3(1.,.54,.13)*m*((.30+.18*Ng)*exp(-md*20.)+(.06+.13*Ng)*exp(-md*5.)));return vec4(L*on,mix(1.,a,on));}
void main(){vec2 s=gl_FragCoord.xy/size,c=s*2.-1.;float d=min(texture(geo,s).w,60.);vec3 R=f+r*((c.x-lens.z)/lens.x)+u*((c.y-lens.w)/lens.y);float rl=length(R);vec3 V=R/rl;float end=d*rl,L=0.;
for(int i=0;i<${this.BEAMS.length};i++){vec3 A=vec3(B[i].x,Y.x,B[i].y),W=e-A;float b=dot(V,D),dd=1.-b*b,a=dot(V,W),g=dot(D,W),t=clamp((b*g-a)/max(dd,.02),0.,end);vec3 P=e+V*t;float q=dot(P-A,D),y=P.y-Y.x;vec3 off=P-A-D*q;float w=B[i].z*(.75+.10*max(q,0.)),l=length(off)/w;if(l>2.2)continue;
 float grain=.62+.38*n1(dot(off,normalize(cross(D,vec3(.3,0,1))))*7.+float(i)*13.+Y.y*.05);
 L+=B[i].w*exp(-l*l*1.6)*grain*smoothstep(-.3,.5,y)*(1.-smoothstep(5.6,8.5,y))*min(1.,w*2./max(sqrt(dd),.35))*exp(-t*.030)*smoothstep(.2,2.5,t);}
vec3 G=vec3(0.);for(int i=0;i<${this.FLIES};i++){if(F[i].w<.02)continue;vec3 W=F[i].xyz-e;float t=dot(W,V);if(t<.3)continue;float q=length(W-V*t),Z=dot(W,f);if(q>.75||Z<.3)continue;float near=clamp(t/5.,.16,1.),z=max(.011*near,t*1.1/(size.y*lens.y));q/=near;if(q>.8)continue;
 // a small light, however close. Whether something stands before it is asked at the light itself: its shine goes out softly and is never cut off at the edge of a trunk
 vec2 at=(vec2(dot(W,r),dot(W,u))/Z*lens.xy+lens.zw)*.5+.5,px=vec2(5.)/size;float see=0.;for(int j=0;j<5;j++){vec2 k=j==0?vec2(0.):j==1?vec2(px.x,0.):j==2?vec2(-px.x,0.):j==3?vec2(0.,px.y):vec2(0.,-px.y);see+=step(Z-.12,texture(geo,clamp(at+k,0.,1.)).w)*.2;}
 G+=F[i].w*see*(vec3(1.,.98,.62)*smoothstep(z*1.5,z*.4,q*near)+vec3(.60,.74,.22)*(.26*exp(-q*q*210.)+.07*exp(-q*13.))*(1.-smoothstep(.4,.8,q)))*exp(-t*.04);}
L=1.-exp(-L*1.8*C.w);
 // Under the closed roof it is dark, the darker the farther in one looks; where a beam comes down one sees, and through the gaps the sky still shines
 float D0=length(c*vec2(.75,1.)),far=smoothstep(3.,26.,d),sky=step(59.,d),a=mix(.52,.20,far)*(1.-.30*smoothstep(.45,1.35,D0))*(.80+.30*min(Y.w,1.));a=mix(a,.62,sky);a=mix(1.,min(1.,a+L*.55+dot(G,vec3(.25))),Y.z);
 // Fog in banks between the trunks, thick at the knees and torn higher up. It is looked up at several distances, so that near banks pass before far ones as one walks
 float fog=0.,T=Y.y*.05;for(int i=0;i<${LIGHT ? 4 : 8};i++){float t=${LIGHT ? '2.4*pow(1.95,float(i))' : '1.7*pow(1.47,float(i))'};float in_=smoothstep(0.,.9+t*.10,end-t);if(in_<=0.)break;vec3 P=e+V*t;float y=max(P.y-Y.x*smoothstep(32.,85.,-P.z),0.);vec3 q=vec3(P.x*.42+T*2.2,P.y*.95-T*.4,P.z*.42-T*1.5);float n=wisp(q)+.55*wisp(q*2.3+vec3(T*2.,4.,T))+.28*wisp(q*4.9+7.);float bank=smoothstep(-.10,1.30,n)*mix(.30,1.,smoothstep(1.5,6.5,length(P.xz-vec2(-12.,-90.2))));fog+=in_*bank*(exp(-y*.80)*.62+.20*(1.-smoothstep(3.,7.5,y)))*${LIGHT ? '1.8' : '1.'};}
 float Tr=exp(-fog*1.25*Y.z);vec3 mistC=vec3(.285,.355,.325)*(.34+.66*min(Y.w*1.5,1.))+C.rgb*(L*.34+.045*Y.w);
 vec4 K=bark(e+V*end,d);K.a=mix(1.,K.a,Y.z);
 // At night the tree is the lamp of its clearing: what stands near it is seen, and the mist round it is gold
 {vec3 Q=e+V*end-vec3(-12.,Y.x+4.,-93.),W=e-vec3(-12.,Y.x+4.5,-92.5);a=mix(a,max(a,.92),Ng*exp(-dot(Q,Q)/120.));float b=dot(V,W),h=sqrt(max(dot(W,W)-b*b,0.)+2.2);K.rgb+=vec3(1.,.60,.20)*.115*Ng*(.9+.1*sin(Y.y*.55))*(atan((end+b)/h)-atan(b/h))/h;}
 o=vec4(C.rgb*L*mix(.70,.42,Y.z)+vec3(.001,.006,.008)*Y.z*far+mistC*(1.-Tr)+G+K.rgb*Y.z*mix(1.,Tr,.55),a*Tr*K.a);}`);
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (const k of ['geo', 'e', 'f', 'r', 'u', 'lens', 'size', 'B', 'C', 'D', 'Y', 'F', 'T', 'Ng']) u[k] = gl.getUniformLocation(p, k); this.P = {p, u, vao: gl.createVertexArray()};
    } catch (e) { console.error(e); this.P = null; }
    return this.P;
  },
  /** The specks come last, over the dark and the fog, and are hidden by whatever stands before them. */
  dust(gl, c, w, h) {
    const list = this.specks; if (!list?.length) return; let Q = this.Q; if (!Q || Q.gl !== gl) {
      const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, `#version 300 es
precision highp float;layout(location=0) in vec4 P;layout(location=1) in vec3 c;uniform vec3 e,f,r,u;uniform vec4 lens;uniform vec2 size;out vec3 C;out float z;
void main(){vec3 q=P.xyz-e;z=dot(q,f);C=c;if(z<.25){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}gl_Position=vec4(dot(q,r)/z*lens.x+lens.z,dot(q,u)/z*lens.y+lens.w,0.,1.);float px=P.w*lens.y*size.y/z;gl_PointSize=clamp(px*1.6,2.,46.);C*=min(1.,px/1.25)*(px>12.?pow(12./px,1.2):1.);}`], [gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;uniform highp sampler2D geo;uniform vec2 size;in vec3 C;in float z;out vec4 o;
void main(){float d=texture(geo,gl_FragCoord.xy/size).w,l=length(gl_PointCoord*2.-1.);o=vec4(C*smoothstep(1.,.25,l)*smoothstep(0.,.25,d-z),1.);}`]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(q)); this.specks = null; return; } gl.attachShader(p, q); }
      gl.linkProgram(p); Q = this.Q = {gl, p, u: {}, vao: gl.createVertexArray(), buf: gl.createBuffer()}; for (const k of ['geo', 'e', 'f', 'r', 'u', 'lens', 'size']) Q.u[k] = gl.getUniformLocation(p, k); gl.bindVertexArray(Q.vao); gl.bindBuffer(gl.ARRAY_BUFFER, Q.buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16); }
    const u = Q.u; gl.useProgram(Q.p); gl.bindVertexArray(Q.vao); gl.bindBuffer(gl.ARRAY_BUFFER, Q.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.DYNAMIC_DRAW); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1i(u.geo, 0); gl.uniform3f(u.e, c.eye[0], c.eye[1] + this.lift, c.eye[2]); gl.uniform3fv(u.f, c.f); gl.uniform3fv(u.r, c.r); gl.uniform3fv(u.u, c.u); gl.uniform4f(u.lens, c.t / c.aspect, c.t, c.ox, c.oy); gl.uniform2f(u.size, w, h); gl.drawArrays(gl.POINTS, 0, list.length / 7);
  },
  /** It's dark enough in there for fireflies, whatever the clock says: they wander between the trunks, and each one glows and goes out in its own time. */
  FLIES: LIGHT ? 20 : 54, ROUND: LIGHT ? 14 : 38 /* of them round the tree, the others along the way */,
  flies() {
    const F = this.F_ ??= new Float32Array(this.FLIES * 4), k = this.gloom(); F.fill(0); if (k < .05) return F; const w = Folk.w, y0 = landAt(Own.L, -12, 90), t = this.t * (Haunt.calm ? .35 : 1);
    const K = this.way; for (let i = this.ROUND; i < this.FLIES; i++) { const n = i - this.ROUND, e = (n + .5) / (this.FLIES - this.ROUND), j = min(K.length - 1, (K.length * (.38 + .55 * e)) | 0), s = i * 5.1, q = .15 + .11 * ((i * .37) % 1), side = (n % 2 ? 1 : -1) * (1.0 + 3.4 * ((i * .618) % 1)), x = K[j][0] + side + 1.1 * sin(t * q + s), v = K[j][1] + 1.1 * cos(t * q * .8 + s), y = landAt(Own.L, x, v) + .4 + 1.7 * ((i * .433) % 1) + .25 * sin(t * q * 1.9 + s); F.set([x, y, -v, min(1, .25 + k) * (.35 + .65 * e) * sm(cl((sin(t * (.5 + .4 * ((i * .29) % 1)) + s) + .4) / .8)) * min(1, hypot(x - w.x, v - w.v) / 1.2)], i * 4); }
    for (let i = 0; i < this.ROUND; i++) { const a = i * 2.4 + .6, R = 1.4 + 10.5 * ((i * .618) % 1), s = i * 7.3, q = .16 + .12 * ((i * .37) % 1), x = -12 + R * sin(a) + 1.3 * sin(t * q + s) + .5 * sin(t * q * 2.7 + s * 2), v = 88.6 + R * .9 * cos(a) + 1.3 * cos(t * q * .8 + s) + .5 * sin(t * q * 2.1 + s), y = y0 + .35 + 2.1 * ((i * .433) % 1) + .28 * sin(t * q * 1.9 + s), on = k * sm(cl((sin(t * (.55 + .5 * ((i * .29) % 1)) + s) + .55) / .8)) * min(1, hypot(x - w.x, v - w.v) / 1.2); F.set([x, y, -v, hypot(x + 12, v - 93.7) < 3.5 ? 0 : on], i * 4); }
    return F;
  },
  /** The way down to him, and how far into the dark of the jungle they are on it: a little more with every step from behind the Admin Building on. */
  get way() { return Own.L?.relief?.[0]?.open?.ways?.[0]; },
  gloom() { const w = Folk.w, K = this.way; if (!w || !K || w.f || !Own.on || w.v < 27) return 0; if (this.g_?.x === w.x && this.g_.v === w.v) return this.g_.k; let d = hypot(w.x + 12, w.v - 91) - 9; for (let i = 1; i < K.length; i++) d = min(d, offLine(w.x, w.v, K[i - 1], K[i])); const k = cl((w.v - 28) / 48) ** 1.1 * (1 - sm(cl((d - 4) / 11))); this.g_ = {x: w.x, v: w.v, k}; return k; },
  // ---- From the noise into the quiet ----
  sound(dt, w) {
    const c = Night.c, K = [[-15, 27], [-16, 45], [-12.5, 57], [-12, 67], [-12, 78], [-12, 86]]; let on = 0, deep = 0; if (!w.f) for (let i = 1; i < K.length; i++) { const d = offLine(w.x, w.v, K[i - 1], K[i]); on = max(on, 1 - sm(cl((d - 3) / 9))); } on = max(on, this.here(w, 7) ? 1 : 0); deep = sm(cl((w.v - 30) / 54)); this.hush = on * deep * !(Haunt.on);
    if (!c || Haunt.on) { if (this.air && Voice.ctx) for (const g of Object.values(this.air)) g.gain.setTargetAtTime(0, Voice.ctx.currentTime, .3); return; }
    if (!this.air) { if (on < .02) return; const n = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), D = n.getChannelData(0); for (let i = 0; i < D.length; i++) D[i] = random() * 2 - 1; const lay = (type, f, q) => { const s = c.createBufferSource(), z = c.createBiquadFilter(), g = c.createGain(); s.buffer = n; s.loop = true; s.playbackRate.value = .8 + random() * .3; z.type = type; z.frequency.value = f; z.Q.value = q; g.gain.value = 0; s.connect(z).connect(g).connect(c.destination); s.start(0, random() * 2); return g; }; this.air = {far: lay('lowpass', 240, .4), insects: lay('bandpass', 4700, 9), leaves: lay('bandpass', 900, .5)}; }
    const A = this.air, now = c.currentTime, t = this.t, set = (g, v) => g.gain.setTargetAtTime(v, now, .6), mid = deep * (1 - deep) * 4; // the campus behind one, then insects, then only the leaves
    set(A.far, .10 * on * (1 - deep) ** 1.5); set(A.insects, .030 * on * (.25 + mid) * (1 - sm(cl((deep - .75) / .2))) * (.6 + .4 * sin(t * 1.3))); set(A.leaves, on * (.006 + .016 * mid) * (.6 + .4 * sin(t * .37) * sin(t * .23 + 1)));
    if (on > .5 && deep > .3 && (this.snap = (this.snap ?? 14) - dt) < 0) { this.snap = 22 + 30 * random(); const a = w.h + PI + 1.6 * (random() - .5); Night.crack(w.x + 7 * sin(a), w.v + 7 * cos(a), .35 + .25 * random()); } // a twig, somewhere behind them
    if (on > .5 && (this.next = (this.next ?? 2) - dt) < 0) { const near = deep > .9; this.next = near ? 4 + 5 * random() : 5 + 6 * random(); const a = random() * 6.28, o = Night.from(w.x + 6 * sin(a), w.v + 6 * cos(a), 1);
      if (near && random() < .7) { const f = 780 + 500 * random(); Night.tone(o, f, f * 1.9, .09, .05, {soft: .004}); Night.tone(o, f * 1.3, f * 2.3, .07, .022, {at: .13, soft: .004}); } /* a drop */ else { const f = 2300 + 500 * random(); for (let i = 0, n = near ? 2 : 3; i < n; i++) Night.tone(o, f * (1 - .07 * i), f * (.94 - .07 * i), .26, near ? .012 : .02, {at: i * .34, soft: .05}); } } // one bird
  },
  // ---- The place ----
  tick(dt, w) {
    if (!w || !Own.on) return; this.t += dt; this.look(dt, w); this.pockets(w); const night = Haunt.on || typeof Led !== 'undefined' && Led.on;
    if (this.place !== Own.place) { this.place = Own.place; this.gates = new Set(); for (const c of Own.place?.cells?.values() ?? []) for (const q of c) if (q.gate) this.gates.add(q); } for (const q of this.gates) q.off = !night; // at night the leaves don't let anybody in
    this.sound(dt, w); if (!this.here(w, 5)) { if (!this.here(w, 14)) this.said = false; this.in_ = 0; return; } this.in_ = (this.in_ || 0) + dt;
    if (!this.said && this.in_ > 2.5 && !night && !Folk.pintuBlind() && !Folk.with && !Folk.now) { this.said = true; Folk.say(.2, ['Me', 'It’s so quiet here. Like somebody just got up.']); }
  },
  init() {
    if (this.ready) return; this.ready = true; const tick = Folk.tick, got = Calm.got; Folk.tick = function (dt, w) { const r = tick.apply(this, arguments); Bender.tick(dt, w); return r; };
    const fire = Rite.fire; Rite.fire = function () { const q = fire.apply(this, arguments), k = Haunt.on || q[3] ? 0 : Bender.glow(); if (k <= .02) return q; const n = Bender.night(); return [-12.5, landAt(Own.L, -12, 90) + mix(2.7, 6.2, n), -88.5, mix(6.2, 36, n) * k]; };
    const from = Night.from; Night.from = function (x, v, ...a) { const g = from.call(this, x, v, ...a); if (g?.gain && Bender.hush > .05 && x !== undefined && this.w && hypot(x - this.w.x, v - this.w.v) > 9) g.gain.value *= 1 - .95 * Bender.hush; return g; }; // whatever the campus does is far away here
    const draw = Scene.prototype.draw, end = Ink.prototype.end; Scene.prototype.draw = function (c, w, h, q, ...a) { const k = c === sim.stageCam ? max(Bender.glow(), Bender.gloom()) : 0; Bender.cam = k ? c : null; Bender.lift = q?.lift || 0; try { return draw.call(this, c, w, h, k ? {...q, mist: mix(q.mist ?? .012, .030 / max(1, .7 * Sky.now().mist), k)} : q, ...a); } finally { Bender.cam = null; } }; // the mist between the trees: behind the nearest ones there are always more
    Ink.prototype.end = function (w, h) { const r = end.call(this, w, h); if (Bender.cam) Bender.rays(this, w, h); return r; };
    Calm.got = function (q, ...a) { return got.call(this, q && q.gain && Bender.here(Folk.w) ? {...q, gain: max(.20, q.gain * 1.5)} : q, ...a); }; // nowhere does one come to rest as here
  },
};
Bender.init();
