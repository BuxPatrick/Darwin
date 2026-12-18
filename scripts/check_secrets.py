"""Check the Git index and built client without printing secret values."""
from pathlib import Path
import re
import subprocess
from dotenv import dotenv_values

root = Path(__file__).resolve().parents[1]
private = dotenv_values(root / '.env.local')
secrets = [private.get(name) for name in ('GEMINI_API_KEY', 'DATABASE_URL')]
paths = subprocess.check_output(['git', 'ls-files', '-z'], cwd=root).decode().split('\0')
failures = []
for path in filter(None, paths):
    if Path(path).name.startswith('.env') and Path(path).name != '.env.example':
        failures.append(path)
        continue
    data = subprocess.check_output(['git', 'show', ':' + path], cwd=root)
    if any(value and value.encode() in data for value in secrets):
        failures.append(path)
    if re.search(rb'AQ\.[A-Za-z0-9_-]{30,}', data):
        failures.append(path)
    if b'VITE_' + b'GEMINI_API_KEY' in data:
        failures.append(path)
for path in (root / 'frontend' / 'dist').rglob('*'):
    if path.is_file() and any(value and value.encode() in path.read_bytes() for value in secrets):
        failures.append(str(path.relative_to(root)))
if failures:
    print('Secret check failed in: ' + ', '.join(sorted(set(failures))))
    raise SystemExit(1)
print('Secret check passed: no private credentials in the Git index or built client.')
