'use strict';
// What the build server finds in the files, without ever running them: marks of a conflict, open brackets, and a few lines it knows.
const Check = {
  /** Kotlin or Python with its strings and comments taken out, line by line. */
  bare(t, py) {
    let out = '', q = ''; for (let i = 0; i < t.length; i++) {
      const c = t[i], d = t.slice(i, i + 2); if (c === '\n') { out += c; if (q !== '*') q = ''; continue; }
      if (q === '"' || q === "'") { if (c === '\\') i++; else if (c === q) q = ''; continue; } if (q === '#') continue; if (q === '*') { if (d === '*/') { q = ''; i++; } continue; }
      if (py ? c === '#' : d === '//') { q = '#'; continue; } if (!py && d === '/*') { q = '*'; i++; continue; } if (c === '"' || py && c === "'") { q = c; continue; } out += c;
    } return out;
  },
  /** Why it doesn't build: [[path, line, words]]. Empty: it does. */
  build(tree) {
    const bad = []; for (const [p, t] of Object.entries(tree)) {
      const L = t.split('\n'), k = L.findIndex(l => /^(<<<<<<<|=======|>>>>>>>)/.test(l)); if (k >= 0) { bad.push([p, k + 1, `invalid syntax: ${L[k]}`]); continue; } if (!/\.(py|kt)$/.test(p)) continue;
      const open = [], pair = {')': '(', ']': '[', '}': '{'}; let hit = null; this.bare(t, /\.py$/.test(p)).split('\n').forEach((l, i) => { for (const c of l) if ('([{'.includes(c)) open.push([c, i + 1]); else if (c in pair && !hit && open.pop()?.[0] !== pair[c]) hit = [p, i + 1, `unmatched '${c}'`]; }); if (hit || open.length) bad.push(hit || [p, open[0][1], `'${open[0][0]}' was never closed`]);
    } return bad;
  },
  /** The ways home that stand in night.py: [{a, b, opens, cost, why, line}]. */
  ways(t = '') { return t.split('\n').map((l, i) => { const m = l.match(/^\s*edge\("([^"]*)",\s*"([^"]*)",\s*opens="([^"]*)",\s*cost=(-?\d{1,6})\),?\s*(?:#\s*(.*))?$/); return m && {a: m[1], b: m[2], opens: m[3], cost: +m[4], why: (m[5] || '').trim(), line: i + 1}; }).filter(Boolean); },
  /** Does the cost of a stretch ever go below 1? true, false, or null when it can't tell. */
  route(t = '') { const m = t.match(/^\s*return\s+(.+)$/m); if (!m) return null; const s = m[1].replace(/\s+/g, ''); return /^max\([1-9]\d*,/.test(s) ? true : /-calm/.test(s) ? false : s === 'metres+turns*5' ? true : null; },
  /** Where the mail password in settings.py comes from: {from: 'code' | 'env' | '', pass}. */
  secret(t = '') { const m = t.match(/^MAIL_PASS\s*=\s*(.+?)\s*(?:#.*)?$/m); if (!m) return {from: '', pass: ''}; if (/^os\.(?:getenv\(|environ\.get\(|environ\[)\s*(["'])MAIL_PASS\1/.test(m[1])) return {from: 'env', pass: ''}; const q = m[1].match(/^(["'])(.*)\1$/); return {from: q ? 'code' : '', pass: q ? q[2] : ''}; },
  /** The values in a .env: {NAME: 'value'}. */
  env(t = '') { return Object.fromEntries(t.split('\n').map(l => l.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/)).filter(Boolean).map(m => [m[1], m[2].replace(/^(["'])(.*)\1$/, '$2')])); },
  /** The tests: [[name, ok, words]]. */
  tests(tree) { const low = this.ways(tree['backend/night.py']).find(w => w.cost < 1); return [['tests/test_route.py::route_never_below_zero', this.route(tree['backend/route.py']) !== false, 'assert cost >= 1'], ['tests/test_night.py::every_way_costs_something', !low, low ? `night.py:${low.line}  "${low.a}" costs ${low.cost}` : '']]; },
};
if (typeof module !== 'undefined') module.exports = {Check};
