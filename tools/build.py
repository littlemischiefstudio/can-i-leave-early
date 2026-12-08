# Makes dist/itch/can-i-leave-early-itch.zip — the game only, for uploading to itch.io.
# (Netlify needs no build: it publishes site/ directly.)  Run: python3 tools/build.py
import os, zipfile
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
site = os.path.join(root, 'site')
FILES = ['index.html', 'style.css', 'js/rules.js', 'js/avatars.js', 'js/sound.js', 'js/game.js', 'share.png', 'apple-touch-icon.png']
out = os.path.join(root, 'dist', 'itch'); os.makedirs(out, exist_ok=True)
zp = os.path.join(out, 'can-i-leave-early-itch.zip')
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in FILES:
        z.write(os.path.join(site, f), f)
print(zp, round(os.path.getsize(zp) / 1024), 'KB')
