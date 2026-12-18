# Builds upload zips for game portals. Netlify needs no build: it publishes site/ directly.
#   python3 tools/build.py            -> dist/itch/can-i-leave-early-itch.zip
#   python3 tools/build.py --gamepix  -> dist/gamepix/can-i-leave-early-gamepix.zip (+ dist/gamepix/play/ to test)
import os, re, shutil, sys, zipfile
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
site = os.path.join(root, 'site')
FILES = ['index.html', 'style.css', 'js/rules.js', 'js/avatars.js', 'js/sound.js', 'js/game.js', 'share.png', 'apple-touch-icon.png']

def read(f): return open(os.path.join(site, f), encoding='utf-8').read()

def must(s, old, new, count=1):
    assert s.count(old) == count, f'build: expected {count}x {old[:50]!r}, found {s.count(old)}'
    return s.replace(old, new)

def gamepix_index():
    s = read('index.html')
    # No links out: drop canonical/social tags and the footer that links to the templates page.
    s = re.sub(r'\n<link rel="canonical"[^>]*>', '', s)
    s = re.sub(r'\n<meta (property="og:|name="twitter:)[^>]*>', '', s)
    s, n = re.subn(r'\s*<section class="site-foot".*?</section>', '', s, flags=re.S)
    assert n == 1, 'build: site-foot section not found'
    s, n = re.subn(r'\s*<p class="fine tpl-link">.*?</p>', '', s, flags=re.S)
    assert n == 1, 'build: help-box templates link not found'
    # Fill the frame exactly; panels scroll inside (see "fit mode" in style.css).
    s = must(s, '<html lang="en">', '<html lang="en" class="fit">')
    s = must(s, 'initial-scale=1, viewport-fit=cover', 'initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover')
    # GamePix SDK must load before any script that touches localStorage.
    s = must(s, '<script src="js/rules.js"></script>',
             "<script>window.GamePixConfig = { lifecycle: 'manual' };</script>\n"
             '<script src="https://integration.gamepix.com/sdk/v3/gamepix.sdk.js"></script>\n'
             '<script src="js/rules.js"></script>')
    assert not re.search(r'<a\b', s) and 'email-to-leave-early' not in s, 'build: a link is left'
    return s

def zip_dir(src, zp):
    with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
        for d, _, fs in os.walk(src):
            for f in sorted(fs):
                if f == '.DS_Store': continue
                p = os.path.join(d, f); z.write(p, os.path.relpath(p, src))
    print(zp, round(os.path.getsize(zp) / 1024), 'KB')

if '--gamepix' in sys.argv:
    out = os.path.join(root, 'dist', 'gamepix'); play = os.path.join(out, 'play')
    shutil.rmtree(play, ignore_errors=True)
    for f in FILES:
        if f in ('index.html', 'share.png'): continue
        os.makedirs(os.path.dirname(os.path.join(play, f)), exist_ok=True)
        shutil.copy(os.path.join(site, f), os.path.join(play, f))
    open(os.path.join(play, 'index.html'), 'w', encoding='utf-8').write(gamepix_index())
    zip_dir(play, os.path.join(out, 'can-i-leave-early-gamepix.zip'))
else:
    out = os.path.join(root, 'dist', 'itch'); os.makedirs(out, exist_ok=True)
    zp = os.path.join(out, 'can-i-leave-early-itch.zip')
    with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in FILES: z.write(os.path.join(site, f), f)
    print(zp, round(os.path.getsize(zp) / 1024), 'KB')
