"""Serves a folder with no cache, so the browser never shows an old file.
Only for this computer, unless another address is given; 0.0.0.0 opens it to the whole network.
Run: python3 serve.py FOLDER PORT [ADDRESS]"""

import http.server, sys

address = sys.argv[3] if len(sys.argv) > 3 else '127.0.0.1'


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args):
        super().__init__(*args, directory=sys.argv[1])

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *args):
        pass


http.server.ThreadingHTTPServer((address, int(sys.argv[2])), Handler).serve_forever()
