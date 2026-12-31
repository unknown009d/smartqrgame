"""Makes the copy of the simulator that can go online, as plain files: python make_public.py <empty or earlier folder>

It only writes that folder, it uploads nothing. Left out: the editor, the saved maps and their key, the server, the
recording of the chanting (chant.js; the game sings by itself then) and the portraits of real people.
"""

import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = {"editor.js", "import.js", "chant.js", "npc-styles.js", "dev-test.js"}
MARK = ".made-by-make_public"

# File, what stands there, what stands there online. Each must be found exactly once, or nothing is written.
CHANGES = [
    ("index.html", r"(<head>)", r"""\1
<script>{ const q = new URLSearchParams(location.search); if (q.get('campus') !== 'original') { q.set('campus', 'original'); history.replaceState(null, '', '?' + q + location.hash); } }</script>"""),
    ("main.js", r"if \(!Own\.on\) \$\('tours'\)\.append\(el\('a', 'Build your own campus'[^\n]*", ""),
    ("campus.js", r"\[\[-\.75, \{president: true\}\], \[0, \{\}\], \[\.75, \{minister: true\}\]\]", "[]"),
]


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    to = Path(sys.argv[1]).resolve()
    if to == HERE or HERE in to.parents:
        sys.exit("Choose a folder outside the simulator.")
    if to.exists() and any(q.name != ".git" for q in to.iterdir()) and not (to / MARK).exists():
        sys.exit(f"{to} holds something else. Nothing was written.")
    files = {}
    for kind in ("*.js", "*.css", "*.webp", "*.svg"):
        files |= {p.name: p.read_bytes() for p in HERE.glob(kind) if p.name not in OUT}
    files["index.html"] = (HERE / "index.html").read_bytes()
    for name, old, new in CHANGES:
        text, n = re.subn(old, new, files[name].decode("utf-8"))
        if n != 1:
            sys.exit(f"{name}: found {n} times instead of once: {old}\nNothing was written.")
        files[name] = text.encode("utf-8")
    key = HERE / "levels" / ".edit-key"
    secret = key.read_bytes().strip() if key.exists() else b""
    if secret and any(secret in q for q in files.values()):
        sys.exit("The key for editing is in one of the files. Nothing was written.")
    to.mkdir(parents=True, exist_ok=True)
    for p in to.iterdir():
        if p.is_file() and p.name not in files:
            p.unlink()
    for name, data in files.items():
        (to / name).write_bytes(data)
    (to / ".nojekyll").write_bytes(b"")
    (to / MARK).write_bytes(b"")
    print(f"{len(files)} files, {sum(map(len, files.values())) / 1e6:.1f} MB in {to}")


if __name__ == "__main__":
    main()
