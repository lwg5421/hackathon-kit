# 조건판정기 로컬 서버: app/ 을 보여 주고, AI 요청을 Claude(claude -p)로 넘긴다. API 키가 필요 없다.
# 이 PC 안에서만 열린다(127.0.0.1). 판정은 화면의 규칙이 하고, 서버는 공문 읽기와 문구 초안만 맡긴다.
# 사용: 작업 폴더의 시작.bat 더블클릭 (또는 python server\server.py)
import json, pathlib, sys, threading, webbrowser
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import ai_core

APP = HERE.parent / "app"
PORT = 8765
MAX_BODY = 256 * 1024


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(APP), **k)

    def log_message(self, fmt, *args):
        line = fmt % args
        if "/api/" in line or "rror" in fmt:
            sys.stdout.write("  " + line + "\n")

    def send_json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("content-type", "application/json; charset=utf-8")
        self.send_header("content-length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/favicon.ico":
            self.send_response(204); self.end_headers(); return
        if self.path.startswith("/api/health"):
            try:
                ai_core.claude_exe()
                return self.send_json(200, {"ok": True, "model": ai_core.MODEL})
            except Exception as e:
                return self.send_json(200, {"ok": False, "error": str(e)})
        return super().do_GET()

    def do_POST(self):
        try:
            n = int(self.headers.get("content-length", "0"))
            if n > MAX_BODY:
                return self.send_json(413, {"error": "요청이 너무 커요"})
            req = json.loads(self.rfile.read(n).decode("utf-8") or "{}")
            if self.path == "/api/draft":
                return self.send_json(200, ai_core.draft_message(req))
            if self.path == "/api/ping":
                # 실제로 Claude가 답하는지 짧게 확인(로그인 만료·인터넷 끊김이면 실패)
                out, sec = ai_core.run_claude("OK라고만 답하세요.", timeout=25)
                return self.send_json(200, {"ok": "OK" in out.upper(), "seconds": sec})
            if self.path == "/api/rules":
                return self.send_json(200, ai_core.propose_rules(req))
            return self.send_json(404, {"error": "없는 주소예요"})
        except Exception as e:
            print("  오류:", e)
            return self.send_json(500, {"error": str(e)[:300]})


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    port = int(sys.argv[sys.argv.index("--port") + 1]) if "--port" in sys.argv else PORT
    url = f"http://127.0.0.1:{port}/"
    try:
        srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    except OSError:
        # 이미 켜져 있으면(시작.bat를 두 번 누른 경우 등) 새로 켜지 않고 그 화면을 연다
        print(f"서버가 이미 켜져 있어요: {url} 를 열어요.")
        if "--no-browser" not in sys.argv:
            webbrowser.open(url)
        return
    print(f"조건판정기 서버가 켜졌어요: {url}")
    print("이 창을 닫으면 서버가 꺼져요.")
    if "--no-browser" not in sys.argv:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    srv.serve_forever()


if __name__ == "__main__":
    main()
