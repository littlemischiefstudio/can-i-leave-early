# Local test server: python3 tools/serve.py  (then open http://127.0.0.1:8801)
# Serves site/ with "no-store" so the browser always loads the newest files.
import http.server, os
os.chdir(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site'))
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', int(os.environ.get('PORT', '8801'))), H).serve_forever()
