"""Local stand-in for Supabase so phone voting can be tested without a real project.

Serves the repo on http://127.0.0.1:8778 and answers the handful of PostgREST calls
api.js makes, including the "only while a round is open" rule. /config.js is
replaced with one pointing at this server. Data lives in memory only.

    python3 dev/mock-supabase.py        (or: npm run dev:voting)
Host:  http://127.0.0.1:8778/?secs=2
Phone: http://127.0.0.1:8778/?room=<code shown on the host screen>
"""
import json, os, re, time, uuid
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

PORT = 8778
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG = (f"export const SUPABASE_URL = 'http://127.0.0.1:{PORT}';\n"
          "export const SUPABASE_ANON_KEY = 'local-mock-key';\n")
rounds, votes = [], {}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def reply(self, code, body=None, ctype='application/json'):
        self.send_response(code)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS')
        self.send_header('Content-Type', ctype)
        self.end_headers()
        if body is not None:
            self.wfile.write(body.encode() if isinstance(body, str) else json.dumps(body).encode())

    def parts(self):
        u = urlparse(self.path)
        return u.path, parse_qs(u.query)

    def body(self):
        return json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))) or b'null')

    def do_OPTIONS(self):
        self.reply(204)

    def do_GET(self):
        path, q = self.parts()
        if path == '/config.js':
            return self.reply(200, CONFIG, 'text/javascript')
        if path == '/rest/v1/rounds':
            room = q['room'][0].removeprefix('eq.')
            mine = sorted((r for r in rounds if r['room'] == room), key=lambda r: r['created_at'], reverse=True)
            return self.reply(200, mine[:1])
        if path == '/rest/v1/votes':
            ids = re.match(r'in\.\((.*)\)', q['round_id'][0]).group(1).split(',')
            return self.reply(200, [{'round_id': v['round_id'], 'score': v['score']} for v in votes.values() if v['round_id'] in ids])
        return super().do_GET()

    def do_POST(self):
        path, _ = self.parts()
        b = self.body()
        if path == '/rest/v1/rounds':
            r = {**b, 'id': str(uuid.uuid4()), 'status': 'open', 'created_at': time.time()}
            rounds.append(r)
            return self.reply(201, [r])
        if path == '/rest/v1/votes':
            r = next((x for x in rounds if x['id'] == b['round_id']), None)
            if not r or r['status'] != 'open':
                return self.reply(401, {'code': '42501', 'message': 'new row violates row-level security policy'})
            if not 1 <= b['score'] <= 10:
                return self.reply(400, {'code': '23514', 'message': 'score out of range'})
            votes[(b['round_id'], b['voter'])] = b
            return self.reply(201)
        self.reply(404, {'message': 'not found'})

    def do_PATCH(self):
        _, q = self.parts()
        b = self.body()
        for r in rounds:
            if r['id'] == q['id'][0].removeprefix('eq.'):
                r.update(b)
        self.reply(204)

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    print(f'Mock Supabase + site on http://127.0.0.1:{PORT}')
    ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
