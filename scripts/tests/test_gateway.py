#!/usr/bin/env python3
"""Exercise request framing through the real Unix socket gateway."""
import importlib.util
from pathlib import Path
import socket
import tempfile
import threading
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('seekbox_gateway', ROOT / 'app/bin/gateway.py')
gateway = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gateway)


class GatewayTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.path = str(Path(self.temp.name) / 'gateway.sock')
        self.server = gateway.ThreadingUnixHTTPServer(self.path, gateway.Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()
        self.temp.cleanup()

    def request(self, headers, body=b'', path='/api/cloud/accounts'):
        with socket.socket(socket.AF_UNIX) as client:
            client.settimeout(3)
            client.connect(self.path)
            client.sendall((f'POST /app/fn-seekbox{path} HTTP/1.1\r\n'
                            'Host: localhost\r\nX-Trim-Userid: test-user\r\n'
                            f'{headers}\r\nConnection: close\r\n\r\n').encode() + body)
            client.shutdown(socket.SHUT_WR)
            response = b''
            while chunk := client.recv(65536):
                response += chunk
            return int(response.split(b' ', 2)[1])

    def test_invalid_lengths_are_rejected_without_backend_connection(self):
        for headers in ['Content-Length: bad', 'Content-Length: -1',
                        'Content-Length: 2\r\nContent-Length: 3',
                        'Content-Length: ' + '9' * 100]:
            with self.subTest(headers=headers), patch.object(gateway.http.client, 'HTTPConnection') as backend:
                self.assertEqual(self.request(headers), 400)
                backend.assert_not_called()

    def test_oversized_bodies_are_rejected_before_reading(self):
        for path, length in [('/api/cloud/accounts', 65537), ('/api/search', 1048577)]:
            with self.subTest(path=path), patch.object(gateway.http.client, 'HTTPConnection') as backend:
                self.assertEqual(self.request(f'Content-Length: {length}', path=path), 413)
                backend.assert_not_called()

    def test_chunked_and_truncated_bodies_are_rejected(self):
        self.assertEqual(self.request('Transfer-Encoding: chunked', b'0\r\n\r\n'), 400)
        self.assertEqual(self.request('Content-Length: 5', b'{}'), 400)

    def test_valid_json_body_reaches_backend(self):
        with patch.object(gateway.http.client, 'HTTPConnection') as backend:
            response = backend.return_value.getresponse.return_value
            response.status, response.reason = 200, 'OK'
            response.read.return_value = b'{}'
            response.getheaders.return_value = [('Content-Type', 'application/json')]
            self.assertEqual(self.request('Content-Length: 2', b'{}'), 200)
            self.assertEqual(backend.return_value.request.call_args.kwargs['body'], b'{}')


if __name__ == '__main__':
    unittest.main()
