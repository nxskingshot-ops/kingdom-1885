"""Package AUTH V2 with the two byte-verified existing Pages test surfaces."""
import json
import os
from pathlib import Path
import shutil
import sys
from urllib.parse import urlparse


def configure_transfer(root, transfer_origin):
    router = root / 'phx-pylon-transfer.js'
    script = router.read_text(encoding='utf-8')
    local = "frame.src = './pylon-ix/transfer-pr42/transfer-scouting-id-stage-20261030.html';"
    assert script.count(local) == 1
    router.write_text(script.replace(
        local, "frame.referrerPolicy = 'no-referrer';\n        frame.src = " + repr(transfer_origin) + ";"
    ), encoding='utf-8')
    shutil.rmtree(root / 'pylon-ix')
    assert b'data-phx-auth="regular"' in (root / 'index.html').read_bytes()


def configure_recovery(path, login, config):
    parsed = urlparse(login)
    origin = parsed.scheme + '://' + parsed.netloc
    directory = login.rstrip('/').rsplit('/', 1)[0]
    allowlist = config.get('uri_allow_list') or ''
    allowlist = {url.strip() for url in allowlist.split(',')} if isinstance(allowlist, str) else set()
    allowed = (
        urlparse(config.get('site_url') or '').netloc == urlparse(login).netloc or
        bool({login, directory + '/**', origin + '/**',
              'https://*.nexus-phalanx-kvk-test.pages.dev/**'} & allowlist)
    )
    if not allowed or config.get('external_email_enabled') is False:
        print('Recovery redirect remains disabled. No authorized HTTPS callback was verified.')
        return
    js = path.read_text(encoding='utf-8')
    assert js.count("recoveryRedirect: ''") == 1
    path.write_text(js.replace("recoveryRedirect: ''", 'recoveryRedirect: ' + json.dumps(login)), encoding='utf-8')
    print('Recovery redirect matches the read-only Supabase Auth configuration.')


baseline, legacy, candidate = map(Path, sys.argv[1:4])
for root in (baseline, legacy, candidate):
    configure_transfer(root, os.environ['TRANSFER_STAGE'])
if len(sys.argv) > 4:
    with Path(sys.argv[4]).open() as config_file:
        configure_recovery(candidate / 'phx-auth-config.js',
                           os.environ['PREVIEW_ORIGIN'] + '/auth-v2/login/', json.load(config_file))

shutil.copytree(legacy, baseline / 'royal-obsidian')
shutil.copytree(candidate, baseline / 'auth-v2')
(baseline / '_headers').write_text('''/*
  X-Robots-Tag: noindex, nofollow
  Referrer-Policy: no-referrer
  X-Frame-Options: DENY
/auth-v2/*
  Cache-Control: no-store
  X-Content-Type-Options: nosniff
/auth-v2/login/
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src https://hcjrdofkdkasznywvcxo.supabase.co; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
''', encoding='utf-8')
