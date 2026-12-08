# Switch the site's address everywhere (preview tags, share link, sitemap, robots).
# Run after connecting your domain:  python3 tools/set-domain.py https://canileaveearly.com
import os, re, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
state = os.path.join(root, 'tools', 'domain.txt')
new = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else sys.exit('usage: python3 tools/set-domain.py https://yourdomain.com')
if not re.match(r'^https://[a-z0-9.-]+$', new): sys.exit('give the full address, like https://canileaveearly.com')
old = open(state).read().strip()
changed = []
for d, _, files in os.walk(os.path.join(root, 'site')):
    for f in files:
        if f.endswith(('.html', '.js', '.xml', '.txt')):
            p = os.path.join(d, f); s = open(p, encoding='utf-8').read()
            if old in s:
                open(p, 'w', encoding='utf-8').write(s.replace(old, new)); changed.append(os.path.relpath(p, root))
open(state, 'w').write(new + '\n')
print(f'{old} -> {new}'); print('\n'.join(changed) or 'nothing to change')
