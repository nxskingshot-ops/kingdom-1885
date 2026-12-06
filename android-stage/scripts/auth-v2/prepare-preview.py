"""Package AUTH V2 with the two byte-verified existing Pages test surfaces."""
import argparse
import json
import os
from pathlib import Path
import shutil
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
    enable_recovery(path, login)
    print('Recovery redirect matches the read-only Supabase Auth configuration.')


def enable_recovery(path, login):
    js = path.read_text(encoding='utf-8')
    assert js.count("recoveryRedirect: ''") == 1
    path.write_text(js.replace("recoveryRedirect: ''", 'recoveryRedirect: ' + json.dumps(login)), encoding='utf-8')


parser = argparse.ArgumentParser(description=__doc__)
for name in ('baseline', 'legacy', 'candidate'):
    parser.add_argument(name, type=Path)
verification = parser.add_mutually_exclusive_group()
verification.add_argument('--auth-config', type=Path)
verification.add_argument('--dashboard-confirmed-redirect')
args = parser.parse_args()
baseline, legacy, candidate = args.baseline, args.legacy, args.candidate
for root in (baseline, legacy, candidate):
    configure_transfer(root, os.environ['TRANSFER_STAGE'])
login = os.environ['PREVIEW_ORIGIN'] + '/auth-v2/login/'
auth_config = candidate / 'phx-auth-config.js'
if args.auth_config:
    with args.auth_config.open(encoding='utf-8') as config_file:
        configure_recovery(auth_config, login, json.load(config_file))
elif args.dashboard_confirmed_redirect:
    if args.dashboard_confirmed_redirect != login or urlparse(login).scheme != 'https':
        parser.error('The dashboard-confirmed redirect must exactly match the HTTPS preview login.')
    enable_recovery(auth_config, login)
    print('Recovery enabled for the exact HTTPS URL confirmed in the Supabase Dashboard.')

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
