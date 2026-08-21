"""
AlgoScape Pure Python 3.10 HTTP Server
Can run independently as a zero-dependency web service using Python standard library.
"""
import http.server
import socketserver
import json
import urllib.parse
import sys
from .api_bridge import handle_request

PORT = 3000

class AlgoScapePythonHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/health":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({
                "status": "ok",
                "mode": "pure-python-3.10-autonomous",
                "engine": "python-standard-library-http"
            }).encode("utf-8"))
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length).decode('utf-8') if content_length > 0 else "{}"
        
        try:
            payload = json.loads(post_data)
        except Exception:
            payload = {}

        action_map = {
            "/api/intent": "intent",
            "/api/explain": "explain",
            "/api/compare": "compare",
            "/api/insights": "insights",
            "/api/simulate": "simulate",
        }

        action = action_map.get(parsed.path)
        if action:
            res = handle_request(action, payload)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(res).encode("utf-8"))
            return

        self.send_response(404)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps({"error": f"Endpoint not found: {parsed.path}"}).encode("utf-8"))

def run_server(port=PORT):
    with socketserver.TCPServer(("", port), AlgoScapePythonHandler) as httpd:
        print(f"AlgoScape Python Engine Server listening on port {port}")
        httpd.serve_forever()

if __name__ == "__main__":
    port_arg = int(sys.argv[1]) if len(sys.argv) > 1 else PORT
    run_server(port_arg)
