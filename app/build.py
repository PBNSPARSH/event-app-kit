# Builds dist/ for Cloudflare Pages: copies public/ and joins the server files into dist/_worker.js.
#   server/core.js   settings, ⟦placeholders⟧, dates, colours, brand pictures
#   server/app.js    the event app (registration, team, buses, stage, photos, WhatsApp ...)
#   server/setup.js  the first-run setup wizard API (/api/kit/...)
# Cloudflare Pages: build command "python3 build.py", output directory "dist".
import hashlib, os, shutil
src, out = 'public', 'dist'
shutil.rmtree(out, ignore_errors=True); shutil.copytree(src, out)
parts = ['server/core.js', 'server/app.js', 'server/setup.js']
h = hashlib.sha256()
for root, _, files in sorted(os.walk(src)):
    for f in sorted(files):
        h.update(open(os.path.join(root, f), 'rb').read())
for p in parts: h.update(open(p, 'rb').read())
stamp = (os.environ.get('CF_PAGES_COMMIT_SHA') or h.hexdigest())[:12]
p = os.path.join(out, 'index.html')
html = open(p, encoding='utf-8').read().replace('content="__BUILD__"', f'content="{stamp}"')
open(p, 'w', encoding='utf-8').write(html)
open(os.path.join(out, 'a', 'ver.txt'), 'w').write(stamp + '\n')
w = '\n'.join(open(x, encoding='utf-8').read() for x in parts)
# the server draws the family pass QR with the same QR library as the page
lib = open(os.path.join(src, 'a', 'qrcode.js'), encoding='utf-8').read().split('(function (factory)')[0]
assert w.count('/*__QRLIB__*/') == 1
open(os.path.join(out, '_worker.js'), 'w', encoding='utf-8').write(w.replace('/*__QRLIB__*/', lib))
print('built', stamp)
