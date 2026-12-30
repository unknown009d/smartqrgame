"""Shows the simulator and the campus editor at http://localhost:8123, always the newest files.

What is built in the editor is kept in the folder levels/, one file for each campus. Before a file is
written over or deleted, a copy of it goes to levels/older/.

With --share others can open it too, over the same Wi-Fi or a tunnel such as Cloudflare's. They can look
and walk around; only who opens the link for editing, which holds a secret key, can save into levels/.
"""
import argparse
import hmac
import json
import mimetypes
import os
import re
import secrets
import shutil
import socket
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote, urlsplit

mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("image/jpeg", ".jpg")
mimetypes.add_type("image/jpeg", ".jpeg")
mimetypes.add_type("image/png", ".png")
mimetypes.add_type("font/woff2", ".woff2")

HERE = Path(__file__).resolve().parent
LOADING_DIR = (HERE / "loading-images").resolve()
LOADING_EXTS = {".png", ".webp", ".jpg", ".jpeg"}
FILE = re.compile(r"/levels/([A-Za-z0-9_-]{1,64})\.json")
SHOWN = {".html", ".js", ".css", ".json", ".png", ".svg", ".webp", ".ico", ".woff2"}


def natural_key(path):
    return [int(s) if s.isdigit() else s.lower() for s in re.split(r"(\d+)", path.name)]
THROUGH = ("Forwarded", "X-Forwarded-For", "X-Forwarded-Host", "Cf-Connecting-Ip", "Cf-Ray")  # a tunnel
BIGGEST = 200 * 1024 * 1024
COPIES, EVERY = 20, 600  # so many older copies of a campus, at most one in ten minutes
lock = threading.Lock()


def read(path):
    """A campus file, or None if it can't be read."""
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else None
    except (OSError, ValueError):
        return None


def put_aside(levels, name, every=0):
    """Copies the file to older/, unless that was done less than [every] seconds ago."""
    now = levels / f"{name}.json"
    if not now.exists():
        return
    older = levels / "older"
    older.mkdir(parents=True, exist_ok=True)
    copies = sorted(older.glob(f"{name}.*.json"), key=lambda p: p.stat().st_mtime)
    if every and copies and time.time() - copies[-1].stat().st_mtime < every:
        return
    shutil.copyfile(now, older / f"{name}.{time.strftime('%Y%m%d-%H%M%S')}.json")
    for old in copies[: max(0, len(copies) + 1 - COPIES)]:
        old.unlink(missing_ok=True)


def key_for(levels):
    """The key for editing over a shared address. It stays the same until its file is deleted."""
    levels.mkdir(parents=True, exist_ok=True)
    file = levels / ".edit-key"
    if not file.exists() or len(file.read_text(encoding="utf-8").strip()) < 20:
        file.write_text(secrets.token_urlsafe(24), encoding="utf-8")
    return file.read_text(encoding="utf-8").strip()


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".webp": "image/webp",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".svg": "image/svg+xml",
        ".woff2": "font/woff2",
        ".css": "text/css",
        ".js": "application/javascript",
        ".json": "application/json",
    }

    def __init__(self, *args, levels, key=None, **more):
        self.levels, self.key = levels, key  # no key: only for this computer
        super().__init__(*args, **more)

    def end_headers(self):
        lasting = not self.here() and re.search(r"\.js\?v=\d+$", self.path)
        self.send_header("Cache-Control", "max-age=3600" if lasting else "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def answer(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def here(self):
        """Asked for on this very computer, not over the network or through a tunnel?"""
        port = self.server.server_port
        return (
            self.client_address[0] == "127.0.0.1"
            and self.headers.get("Host", "") in (f"localhost:{port}", f"127.0.0.1:{port}")
            and not any(self.headers.get(name) for name in THROUGH)
        )

    def ours(self):
        """Only the editor's own pages may read and write here, no other website open in the browser."""
        origin, host = self.headers.get("Origin"), self.headers.get("Host", "")
        if self.here():
            return origin in (None, f"http://{host}")
        return self.key is not None and (origin is None or urlsplit(origin).netloc == host)

    def may_edit(self):
        given = self.headers.get("X-Edit-Key", "").encode()
        return self.ours() and (self.here() or hmac.compare_digest(given, self.key.encode()))

    def send_head(self):
        """Only the pages themselves: no lists of folders, no programs, nothing kept beside them."""
        file = Path(self.translate_path(self.path)).resolve()
        if not self.here() and not self.key:
            self.send_error(403, "Not shared", "Start it with --share to open it from elsewhere.")
            return None
        in_loading = file.parent == LOADING_DIR and file.is_file() and file.suffix.lower() in LOADING_EXTS
        if file != HERE and not in_loading and (file.parent != HERE or file.suffix not in SHOWN):
            self.send_error(404)
            return None
        return super().send_head()

    def do_GET(self):
        path = self.path.split("?")[0]
        if path in ("/loading-images", "/loading-images/"):
            if not self.here() and not self.key:
                self.send_error(403, "Not shared", "Start it with --share to open it from elsewhere.")
                return
            imgs = []
            if LOADING_DIR.is_dir():
                imgs = [
                    f"loading-images/{quote(p.name)}"
                    for p in sorted(LOADING_DIR.iterdir(), key=natural_key)
                    if p.is_file() and p.suffix.lower() in LOADING_EXTS
                ]
            return self.answer(200, {"images": imgs})
        if not path.startswith("/levels"):
            return super().do_GET()
        if not self.ours():
            return self.answer(403, {"error": "Only for the editor"})
        if path == "/levels/":
            found, gone = [], {}
            for file in sorted(self.levels.glob("*.json")):
                q = read(file)
                if q:
                    found.append({"id": file.stem, "name": q.get("name"), "saved": q.get("saved", 0)})
            for file in (self.levels / "older").glob("*.gone"):
                gone[file.stem] = int(file.stat().st_mtime * 1000)
            return self.answer(200, {"levels": found, "gone": gone, "edit": self.may_edit()})
        name = FILE.fullmatch(path)
        data = name and read(self.levels / f"{name[1]}.json")
        return self.answer(200, data) if data else self.answer(404, {"error": "Not here"})

    def do_PUT(self):
        name, size = FILE.fullmatch(self.path), int(self.headers.get("Content-Length") or 0)
        if not self.may_edit() or not name:
            return self.answer(403, {"error": "Only for the editor"})
        if not 0 < size <= BIGGEST:
            return self.answer(413, {"error": "Too big"})
        body = self.rfile.read(size)
        try:
            q = json.loads(body)
            good = q["id"] == name[1] and isinstance(q["floors"], list) and isinstance(q["walls"], list)
        except (ValueError, KeyError, TypeError):
            good = False
        if len(body) != size or not good:
            return self.answer(400, {"error": "This isn't a campus"})
        with lock:
            self.levels.mkdir(parents=True, exist_ok=True)
            # [X-Was]: the version the changes were made to. Nobody writes over what they haven't seen
            was, now = self.headers.get("X-Was", ""), read(self.levels / f"{name[1]}.json")
            if was.isdigit() and now and now.get("saved", 0) > int(was):
                return self.answer(409, {"saved": now["saved"]})
            put_aside(self.levels, name[1], EVERY)
            fresh = self.levels / f"{name[1]}.tmp"
            fresh.write_bytes(body)
            os.replace(fresh, self.levels / f"{name[1]}.json")
            (self.levels / "older" / f"{name[1]}.gone").unlink(missing_ok=True)
        self.answer(200, {"saved": q.get("saved", 0)})

    def do_DELETE(self):
        name = FILE.fullmatch(self.path)
        if not self.may_edit() or not name:
            return self.answer(403, {"error": "Only for the editor"})
        with lock:
            put_aside(self.levels, name[1])
            (self.levels / "older").mkdir(parents=True, exist_ok=True)
            (self.levels / "older" / f"{name[1]}.gone").touch()
            (self.levels / f"{name[1]}.json").unlink(missing_ok=True)
        self.answer(200, {})


class Server(ThreadingHTTPServer):
    request_queue_size = 64  # several tabs may open at once


if __name__ == "__main__":
    ask = argparse.ArgumentParser(description=__doc__)
    ask.add_argument("--port", type=int, default=8123)
    ask.add_argument("--levels", type=Path, default=HERE / "levels", help="where the campuses are kept")
    ask.add_argument("--share", action="store_true", help="others may open it, over Wi-Fi or a tunnel")
    chosen = ask.parse_args()
    levels = chosen.levels.resolve()
    key = key_for(levels) if chosen.share else None
    handler = partial(Handler, directory=str(HERE), levels=levels, key=key)
    server = Server(("0.0.0.0" if chosen.share else "127.0.0.1", chosen.port), handler)
    print(f"On this computer:  http://localhost:{chosen.port}", flush=True)
    if chosen.share:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:  # finds the own address, sends nothing
            try:
                s.connect(("10.255.255.255", 1))
                address = s.getsockname()[0]
            except OSError:
                address = "<this computer's address>"
        print(f"On the same Wi-Fi: http://{address}:{chosen.port}")
        print(f"Over the internet: cloudflared tunnel --url http://localhost:{chosen.port}")
        print(f"For whoever may change the campuses, add this to the address: /editor.html?edit={key}", flush=True)
    server.serve_forever()
