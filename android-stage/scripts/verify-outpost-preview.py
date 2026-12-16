"""Verify every public preview asset against the tested build."""
from argparse import ArgumentParser
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
import re
from time import sleep
from subprocess import CalledProcessError, run
from urllib.parse import quote


parser = ArgumentParser(description=__doc__)
parser.add_argument('build', type=Path)
parser.add_argument('origin')
parser.add_argument('--exclude', action='append', default=[])
parser.add_argument('--only')
parser.add_argument('--wait-for-alias', action='store_true')
args = parser.parse_args()
origin = args.origin.rstrip('/')
if not re.fullmatch(r'https://[a-z0-9-]+\.nexus-phalanx-kvk-test\.pages\.dev', origin):
    parser.error('expected an HTTPS preview origin for nexus-phalanx-kvk-test')

expected_headers = (args.build / '_headers').read_text()
csp = re.search(r'^/auth-v2/login/\n  Content-Security-Policy: (.+)$',
                expected_headers, re.M)[1]


def verify(asset):
    relative = asset.relative_to(args.build).as_posix()
    # Pages redirects index.html to the canonical directory URL.
    public_path = relative.removesuffix('index.html') if asset.name == 'index.html' else relative.removesuffix('.html')
    url = f'{origin}/{quote(public_path)}'
    expected = sha256(asset.read_bytes()).hexdigest()
    diagnostic = ''
    preview_paths = ('outpost-reports-v31', 'territory-ui', 'outpost-royal-obsidian',
                     'outpost-royal-obsidian-v2', 'outpost-original-design-v3', 'outpost-pixel-fidelity',
                     'outpost-visual-polish', 'outpost-navigation', 'outpost-final-polish',
                     'outpost-final-polish-v3', 'outpost-final-polish-v31', 'outpost-final-polish-v32', 'outpost-final-polish-v33')
    propagating = relative.split('/', 1)[0] in preview_paths
    delays = (0, 3, 5, 8, 13, 21, 30) if args.wait_for_alias and propagating else (0,)
    for delay in delays:
        if delay:
            sleep(delay)
        try:
            response = run(['curl', '--silent', '--show-error', '--max-time', '20',
                            '--include', '--write-out', '%{http_code}', url],
                           capture_output=True, check=True).stdout
            status, response = int(response[-3:]), response[:-3]
            # A local HTTPS proxy may prepend its CONNECT response.
            while True:
                raw_headers, payload = response.split(b'\r\n\r\n', 1)
                if not payload.startswith((b'HTTP/1.', b'HTTP/2 ')):
                    break
                response = payload
            fields = (line.decode('iso-8859-1').split(': ', 1)
                      for line in raw_headers.split(b'\r\n')[1:] if b': ' in line)
            headers = {key.lower(): value for key, value in fields}
            observed = sha256(payload).hexdigest()
            mime = headers.get('content-type', '').split(';')[0]
            login = relative in {f'{base}/login/index.html' for base in
                                 ('auth-v2', 'outpost-live', *preview_paths)}
            js_ok = asset.suffix != '.js' or mime in ('application/javascript', 'text/javascript')
            headers_ok = not login or (headers.get('content-security-policy') == csp
                and headers.get('cache-control') == 'no-store'
                and headers.get('x-content-type-options') == 'nosniff'
                and headers.get('x-frame-options', '').lower() == 'deny')
            if status == 200 and js_ok and headers_ok and observed == expected:
                return None
            diagnostic = (f'HTTP {status}, {mime}, location={headers.get("location")}, '
                          f'cache={headers.get("cf-cache-status")}, '
                          f'csp_ok={headers_ok}, expected={expected}, observed={observed}, '
                          f'body_prefix={payload[:40]!r}')
        except (CalledProcessError, OSError, ValueError) as error:
            diagnostic = str(error)
        print(f'{relative}: {diagnostic}', flush=True)
    return relative


assets = sorted(path for path in args.build.rglob('*') if path.is_file()
                and path.name != '_headers'
                and path.relative_to(args.build).parts[0] not in args.exclude
                and (not args.only or path.relative_to(args.build).parts[0] == args.only))
if not assets:
    parser.error('the build must contain public assets')
with ThreadPoolExecutor(max_workers=8) as pool:
    failures = [asset for asset in pool.map(verify, assets) if asset]
print(f'{origin}: {len(assets) - len(failures)}/{len(assets)} assets verified')
raise SystemExit(bool(failures))
