#!/usr/bin/env python3
"""Serve the static export, including an optional GitHub Pages project path."""

from __future__ import annotations

import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[1] / "out"
BASE = os.environ.get("NEXT_PUBLIC_BASE_PATH", "").rstrip("/")
PORT = int(os.environ.get("PORT", "8080"))


class ExportHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path: str) -> str:
        parsed = urlparse(path)
        request_path = unquote(parsed.path)
        if BASE:
            if request_path == BASE:
                request_path = "/"
            elif request_path.startswith(f"{BASE}/"):
                request_path = request_path[len(BASE) :]
            else:
                request_path = "/__missing__"
        relative = request_path.lstrip("/")
        candidate = (ROOT / relative).resolve()
        if ROOT not in candidate.parents and candidate != ROOT:
            return str(ROOT / "__missing__")
        if candidate.is_dir():
            index = candidate / "index.html"
            if index.exists():
                return str(index)
        return str(candidate)

    def log_message(self, format: str, *args: object) -> None:
        print("[%s] %s" % (self.log_date_time_string(), format % args))


def main() -> None:
    if not ROOT.exists():
        raise SystemExit("Build the site first with npm run build.")
    os.chdir(ROOT)
    server = ThreadingHTTPServer(("127.0.0.1", PORT), ExportHandler)
    prefix = BASE or ""
    print(f"Serving {ROOT} at http://127.0.0.1:{PORT}{prefix}/")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
        server.server_close()


if __name__ == "__main__":
    main()
