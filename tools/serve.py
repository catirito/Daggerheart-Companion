"""Loopback only. Serve application files, never the repository or source PDFs."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import os

PORT=int(os.getenv("PORT","48114"))
class App(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kw):
        super().__init__(*args,directory=str(Path(__file__).resolve().parents[1]/'app'),**kw)

    def send_head(self):
        if self.headers.get("Host") not in (f"127.0.0.1:{PORT}",f"localhost:{PORT}"):
            self.send_error(403)
            return
        return super().send_head()

    def list_directory(self,path):
        self.send_error(404)

    def end_headers(self):
        self.send_header("Content-Security-Policy","default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        super().end_headers()

App.extensions_map[".mjs"]="text/javascript"
ThreadingHTTPServer.request_queue_size=64
ThreadingHTTPServer(("127.0.0.1",PORT),App).serve_forever()
