'use strict';
// The player's own website (its files are in the portfolio repository, dev-seed.js), the page where its domain is set, and XDN, where
// one looks things up. The site's HTML is never put into this page as it is: it is read, and built again from harmless parts, in a
// shadow tree of its own. Scripts in it do nothing. Its CSS is real, but may load nothing.
const MeSite = {
  TAGS: new Set('main header footer section article nav div p h1 h2 h3 h4 span small b i em strong code pre blockquote ul ol li a button img br hr'.split(' ')),
  /** What a browser gives everything, and what no site may change. */
  BASE: ':host{all:initial;display:block;container-type:inline-size;position:relative;min-height:100%;contain:paint;font:16px/1.4 "Times New Roman",serif;color:#000;background:#fff;overflow-wrap:anywhere;cursor:default}a{cursor:pointer}canvas,.gone_{max-width:100%}.gone_{display:inline-block;padding:4px 8px;border:1px solid #888;font:13px sans-serif;color:#555;background:#eee}',
  /** The site's CSS, for the shadow tree: nothing from outside, and the window's size is the size of the page in it. */
  css(t) {
    return t.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\\/g, '').replace(/@import[^;]*;?/gi, '').replace(/@font-face\s*\{[^}]*\}/gi, '').replace(/(url|image-set|image|src|cross-fade)\s*\([^)]*\)?/gi, 'none')
      .replace(/(^|[\s,{}>])(:root|html|body)(?=[\s,{.:>])/g, '$1:host').replace(/(^|[\s,{}>+~])img(?=[\s,{.:>+~])/g, '$1:where(canvas,svg,.gone_)').replace(/@media\s*(?=\([^{]*width)/g, '@container ').replace(/(-?[\d.]+)([sld]?)v(h|w)\b/g, 'calc(var(--v$3_) * $1)');
  },
  /** Which of the three things for the about page stand in the CSS. */
  moves(t) { const c = t.replace(/\/\*[\s\S]*?\*\//g, ''), rule = re => [...c.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => re.test(m[1].trim())).map(m => m[2]).join(';'); return {sticky: /position\s*:\s*sticky/.test(rule(/^\.slide$/)), rise: /animation\s*:[^;]*\brise\b/.test(rule(/^\.slide\s*>\s*\*$/)), view: /animation-timeline\s*:\s*view\(/.test(rule(/^\.slide\s*>\s*\*$/))}; },
  /** One page of [tree] as an element. [go]: opens an address. */
  draw(tree, path, go, page) {
    const host = h_('div', {class: 'me-site'}), root = host.attachShadow({mode: 'open'}), doc = new DOMParser().parseFromString(tree[path] || '', 'text/html'), css = [...doc.querySelectorAll('link[rel~=stylesheet],style')].map(e => e.tagName === 'STYLE' ? e.textContent : tree[(e.getAttribute('href') || '').replace(/^\.?\//, '')] || '').join('\n');
    const build = n => {
      if (n.nodeType === 3) return document.createTextNode(n.data); if (n.nodeType !== 1) return null; const t = n.tagName.toLowerCase(), kids = () => [...n.childNodes].map(build).filter(Boolean); if (/^(script|style|link|title|meta|template|iframe|object|embed|svg|math|noscript|form|input|textarea|select|video|audio)$/.test(t)) return null; if (!this.TAGS.has(t)) return kids();
      let e; if (t === 'img') { e = this.pic(tree, (n.getAttribute('src') || '').replace(/^\.?\//, '')); if (n.getAttribute('alt')) e.setAttribute('aria-label', n.getAttribute('alt')); if (e.classList.contains('gone_')) e.textContent = n.getAttribute('alt') || n.getAttribute('src') || ''; } else e = document.createElement(t);
      for (const c of n.classList) if (/^[\w-]+$/.test(c)) e.classList.add(c); if (/^[\w-]+$/.test(n.id)) e.id = n.id; if (t === 'a') { const to = n.getAttribute('href') || ''; e.setAttribute('role', 'link'); e.tabIndex = 0; if (to) { const f = () => go(to); e.onclick = q => { q.preventDefault(); q.stopPropagation(); f(); }; e.onkeydown = q => { if (q.key === 'Enter') { q.preventDefault(); q.stopPropagation(); f(); } }; } }
      if (t !== 'img') e.append(...kids().flat(9)); return e;
    };
    const style = document.createElement('style'), calm = document.createElement('style'); style.textContent = this.BASE + '\n' + this.css(css); if (Haunt.calm) calm.textContent = '*{animation:none!important;transition:none!important}'; root.append(style, calm, ...[...doc.body.childNodes].map(build).flat(9).filter(Boolean));
    if (page) { const size = () => { host.style.setProperty('--vh_', page.clientHeight / 100 + 'px'); host.style.setProperty('--vw_', page.clientWidth / 100 + 'px'); }; size(); const seen = new ResizeObserver(() => { if (host.isConnected) size(); else seen.disconnect(); }); setTimeout(() => seen.observe(page)); this.byHand(host, root, css, page); }
    return host;
  },
  /** animation-timeline: view(), worked out here: for a sticky section the browser's own runs until the end of the page, so what has arrived would stay nearly invisible. */
  byHand(host, root, css, page) { const m = this.moves(css); if (!m.rise || !m.view || Haunt.calm) return; const all = [...root.querySelectorAll('.slide > *')], go = () => { if (!host.isConnected) { page.removeEventListener('scroll', go); return; } const P = page.getBoundingClientRect(); for (const e of all) { e.style.animation = 'none'; const s = e.parentNode.getBoundingClientRect(), k = cl((P.bottom - s.top) / (P.height * .9), 0, 1); e.style.opacity = k; e.style.transform = `translateY(${(1 - k) * 80}px)`; } }; page.addEventListener('scroll', go); setTimeout(go); },
  /** A picture by the path it has in the site. What isn't there, or is empty, stays a box. */
  pic(tree, p) {
    const n = p.split('/').pop().replace(/\.\w+$/, ''), there = tree[p]; if (there) {
      if (/^photos\//.test(p)) { const e = n === 'me' ? Xocial.face('You', 128, false) : Desk.STILLS[n] ? Desk.photo(n) : null, c = e?.tagName === 'CANVAS' ? e : e?.querySelector('canvas'); if (c) { c.removeAttribute('class'); return c; } }
      if (/^icons\//.test(p) && LUCIDE[n]) return icon(n, 26); if (/^mockups\//.test(p)) return this.mock(n);
    } return h_('span', {class: 'gone_'}, p);
  },
  MOCKS: {
    chaimate: ['ChaiMate', '#c98f83', ['Dada’s Tea Stall', '4 min, if Dada is awake'], ['Canteen, first floor', 'Two cups, one is for Tuli'], ['Tea near bus stop', 'Closed when the bus comes']],
    bachakucha: ['BachaKucha', '#d9a94a', ['Rice, one day old', 'Becomes: fried rice'], ['Dal, brave', 'Becomes: thicker dal'], ['Half a papaya', 'Becomes: a problem']],
  },
  /** A mockup, drawn in ink: the first page, or the list. */
  mock(n) {
    const own = this.meetkarlo(n); if (own) return own; const m = n.match(/^(\w+)-([12])$/), M = m && this.MOCKS[m[1]], c = h_('canvas', {width: 520, height: 960, role: 'img', 'aria-label': n}), g = c.getContext('2d'); if (!M) return h_('span', {class: 'gone_'}, n); const [name, col, ...rows] = M, ink = '#1f1915', box = (x, y, w, h, r, f) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } g.stroke(); };
    g.strokeStyle = ink; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; box(8, 8, 504, 944, 62, '#fffaf0'); g.lineWidth = 5; g.beginPath(); g.moveTo(212, 44); g.lineTo(308, 44); g.stroke(); g.fillStyle = ink; g.textAlign = 'center'; const say = (t, x, y, f) => { g.font = f; g.fillStyle = ink; g.fillText(t, x, y); }, head = '"Bricolage Grotesque",Rubik,sans-serif';
    if (m[2] === '1') {
      if (m[1] === 'chaimate') { box(170, 330, 160, 130, [8, 8, 60, 60], col); g.beginPath(); g.arc(330, 380, 34, -1.3, 1.5); g.stroke(); for (const x of [215, 285]) { g.beginPath(); g.moveTo(x, 300); g.bezierCurveTo(x - 22, 275, x + 22, 255, x, 225); g.stroke(); } } else { box(150, 330, 220, 130, [12, 12, 50, 50], col); box(136, 304, 248, 28, 12, '#fffaf0'); g.beginPath(); g.arc(260, 290, 13, 0, 7); g.stroke(); }
      say(name, 260, 560, `700 58px ${head}`); box(110, 800, 300, 78, 39, ink); g.font = '500 28px Rubik,sans-serif'; g.fillStyle = '#fffaf0'; g.fillText('Start', 260, 849);
    } else { g.textAlign = 'left'; say(name, 44, 130, `700 46px ${head}`); box(44, 165, 432, 62, 31, '#f3ead9'); rows.forEach(([a, b], i) => { const y = 270 + i * 200; box(44, y, 432, 172, 22, i ? '#fffaf0' : col + '66'); box(62, y + 22, 96, 96, 14, '#cfc6b6'); say(a, 180, y + 62, '600 28px Rubik,sans-serif'); say(b, 180, y + 102, '400 21px Rubik,sans-serif'); }); }
    return c;
  },
};
Object.assign(Browser.prototype, {
  /** A site that is served somewhere: me.in, or a port of this computer. */
  at_host(rest) {
    const [, name, path = ''] = rest.match(/^([^/]+)\/?(.*)$/) || [], p = path.replace(/[?#].*$/, '') || 'index.html', s = Dev.host(name.toLowerCase(), !!this.on.phone), plain = (t, ...l) => h_('div', {class: 'st-plain'}, h_('h1', {}, t), h_('hr'), l), none = (...l) => h_('div', {class: 'st-none'}, h_('h1', {}, 'This site can’t be reached'), h_('p', {}, ...l.slice(0, -1)), h_('small', {}, l.at(-1)));
    if (s.state === 'nx') return none(h_('b', {}, name), '’s server IP address could not be found.', 'DNS_PROBE_FINISHED_NXDOMAIN'); if (s.state === 'refused') return none(h_('b', {}, name), ' refused to connect.', 'ERR_CONNECTION_REFUSED'); if (s.state === 'bad') return plain('502 Bad Gateway', 'nginx/1.27'); if (s.state === '303') return plain('303 See Other', h_('p', {}, 'Location: behind you')); if (s.state === 'api') return h_('pre', {class: 'st-raw'}, '{"status":"ok"}');
    if (s.state === 'gitea') return this.at_gitea(path); const T = s.tree, hit = Object.keys(T).find(q => q.toLowerCase() === p.toLowerCase()), code = hit ? 200 : p === 'index.html' ? 403 : 404; if (s.box) { (s.box.hits ??= []).push(`10.0.0.1 - GET /${path} ${s.hello ? 200 : code}`); s.box.hits.splice(0, s.box.hits.length - 10); }
    if (s.hello) return h_('div', {class: 'st-plain left'}, h_('h1', {}, 'Welcome to nginx!'), h_('p', {}, 'If you see this page, the nginx web server is successfully installed and working. Further configuration is required.')); if (!hit) return plain(code === 403 ? '403 Forbidden' : '404 Not Found', 'nginx/1.27');
    if (!/\.html?$/.test(hit)) return /\.(png|jpe?g|svg)$/.test(hit) ? h_('div', {class: 'st-pic'}, MeSite.pic(T, hit)) : h_('pre', {class: 'st-raw'}, T[hit]);
    return MeSite.draw(T, hit, to => { if (/^#/.test(to)) return; if (/^(https?:)?\/\//.test(to)) this.search(to.replace(/^\/\//, '')); else this.go(`host/${name}/${to.replace(/^\.?\//, '')}`); }, this.page);
  },
  /** Where the domain is pointed at a container. */
  at_xoudflare() {
    const i = h_('input', {'aria-label': 'Target', autocomplete: 'off', spellcheck: 'false', placeholder: 'container'}), word = h_('p', {class: 'flare-word'}), say = () => { const ok = !!Dev.target; word.textContent = Dev.dns ? ok ? 'Active' : 'Not found' : ''; word.classList.toggle('on', ok); }; i.value = Dev.dns; say();
    const f = h_('form', {class: 'flare-row'}, h_('b', {}, 'CNAME'), h_('span', {}, 'me.in'), i, h_('button', {}, 'Save')); f.onsubmit = e => { e.preventDefault(); if (Dev.off) return; Dev.dns = i.value.trim(); Dev.save(); say(); }; return h_('div', {class: 'flare'}, h_('header', {}, icon('cloud', 22), 'Xoudflare'), h_('h1', {}, 'me.in'), h_('h2', {}, 'DNS'), f, word);
  },
  at_xdn(k) {
    const head = h_('header', {class: 'xdn-top'}, h_('b', {}, 'XDN'), 'Web Docs'); if (k !== 'scroll') return [head, h_('article', {class: 'text'}, h_('h1', {}, 'XDN Web Docs'), h_('p', {}, h_('a', {go: 'xdn/scroll'}, 'Animate on scroll with CSS')))];
    const part = (t, where, code) => [h_('h2', {}, t), h_('small', {class: 'xdn-in'}, where), h_('pre', {class: 'xdn-code'}, code)]; return [head, h_('article', {class: 'text'}, h_('h1', {}, 'Animate on scroll with CSS'), part('Keep a section in place while the next one slides over it.', '.slide', 'position: sticky;\ntop: 0;'), part('Let its content come in.', '.slide > *', 'animation: rise linear both;'), part('Tie the animation to the scroll bar instead of the clock. It has to stand after animation, or it is forgotten.', '.slide > *', 'animation-timeline: view();'), h_('p', {class: 'faint'}, 'Browser support: all of them. We were surprised too.'))];
  },
});
