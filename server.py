"""Kleiner Entwicklungsserver. Wie `python3 -m http.server`, aber ohne Zwischenspeicher im Browser,
damit Änderungen an den Dateien sofort sichtbar sind. Start: python3 server.py [Port]"""
import http.server
import sys


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
http.server.ThreadingHTTPServer(('', port), Handler).serve_forever()
