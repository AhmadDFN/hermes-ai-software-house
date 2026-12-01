"""Mock provider endpoint di 127.0.0.1 untuk contract test P03.

Tidak ada jaringan eksternal: hanya loopback. Setiap response adalah dummy.
Digunakan untuk memvalidasi: (a) endpoint mock dapat melayani chat completions,
(b) policy engine dapat memblokir request sebelum terkirim, (c) pre-flight assertion
jaringan (semua base_url loopback).
"""

from __future__ import annotations

import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_POST(self) -> None:
        length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(length)
        try:
            payload = json.loads(body or b"{}")
        except json.JSONDecodeError:
            payload = {}
        model = payload.get("model", "mock-model")
        messages = payload.get("messages", [])
        reply = {
            "id": "chatcmpl-mock",
            "object": "chat.completion",
            "model": model,
            "choices": [
                {
                    "index": 0,
                    "message": {"role": "assistant", "content": f"mock response for {model}"},
                    "finish_reason": "stop",
                }
            ],
            "usage": {
                "prompt_tokens": max(1, sum(len(str(m.get("content", ""))) // 4 for m in messages)),
                "completion_tokens": 8,
                "total_tokens": 0,
            },
        }
        reply["usage"]["total_tokens"] = (
            reply["usage"]["prompt_tokens"] + reply["usage"]["completion_tokens"]
        )
        data = json.dumps(reply).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, format, *args):  # noqa: A002 - signature BaseHTTPRequestHandler
        return


def run(host: str = "127.0.0.1", port: int = 0):
    server = ThreadingHTTPServer((host, port), Handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, server.server_address[1]
