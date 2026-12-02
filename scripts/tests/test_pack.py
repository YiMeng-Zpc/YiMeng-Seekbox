#!/usr/bin/env python3
"""Verify package permissions independently of checkout modes and fnpack."""
import os
from pathlib import Path
import shutil
import struct
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]


class PackTests(unittest.TestCase):
    def test_recovered_private_checkout_produces_readable_package(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            shutil.copyfile(ROOT / 'pack.sh', root / 'pack.sh')
            files = {
                'manifest': 'appname = fn-seekbox\nversion = 1.0.0\nplatform = x86\n',
                'ICON.PNG': 'icon', 'ICON_256.PNG': 'icon',
                'cmd/main': '#!/bin/bash\nexit 0\n',
                'cmd/install_init': '#!/bin/bash\nexit 0\n',
                'config/privilege': '{}', 'wizard/install': '[]',
                'app/bin/gateway.py': '# gateway', 'app/web/index.html': '<html/>',
                'app/auth/node_modules/playwright-core/package.json': '{}',
            }
            for name, value in files.items():
                p = root / name
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_text(value)
                p.chmod(0o600)
            header = bytearray(64)
            header[:6] = b'\x7fELF\x02\x01'
            struct.pack_into('<HH', header, 16, 2, 62)
            for name in ['app/bin/seekbox', 'app/auth/chromium/chrome-headless-shell']:
                p = root / name
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_bytes(header)
                p.chmod(0o700)
            # A checkout may point at a separate browser runtime. The default
            # remote-scan package must not contain that absolute symlink.
            browser_dir = root / 'app/auth/chromium'
            external_browser = root / 'external-browser'
            browser_dir.rename(external_browser)
            browser_dir.symlink_to(external_browser, target_is_directory=True)
            for p in root.rglob('*'):
                if p.is_dir():
                    p.chmod(0o700)
            fnpack = root / 'mock-fnpack'
            fnpack.write_text('''#!/usr/bin/env python3
from pathlib import Path
import stat
root = Path.cwd()
for p in [root, *root.rglob('*')]:
    mode = stat.S_IMODE(p.stat().st_mode)
    required = 0o555 if p.is_dir() else 0o444
    assert mode & required == required, (str(p), oct(mode))
for name in ['cmd/main', 'cmd/install_init', 'app/bin/seekbox', 'app/bin/gateway.py', 'app/bin/seekbox-bootstrap.sh']:
    assert (root / name).stat().st_mode & 0o555 == 0o555, name
assert not (root / 'app/auth/chromium').exists()
assert not (root / 'app/auth/chromium').is_symlink()
(root / 'fn-seekbox.fpk').touch()
''')
            fnpack.chmod(0o700)
            result = subprocess.run(['bash', str(root / 'pack.sh')], env={**os.environ, 'FNPACK': str(fnpack), 'PLATFORM': 'x86'}, capture_output=True, text=True, timeout=30)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertTrue((root / 'fn-seekbox-1.0.0-x86.fpk').is_file())
            self.assertEqual((root / 'cmd/main').stat().st_mode & 0o777, 0o600)
            self.assertEqual((root / 'app/web').stat().st_mode & 0o777, 0o700)


if __name__ == '__main__':
    unittest.main()
