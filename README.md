# Can I Leave Early?

A daily office email puzzle. You need to leave early, so write one email that 24 approvers all accept. Each approver adds a rule, and the rules change every day.

Plain HTML, CSS and JS. There is no build step.

## Run it locally
    python3 tools/serve.py        # http://127.0.0.1:8801

## Deploy (Netlify)
- **Drag and drop:** go to app.netlify.com/drop and drop the `site/` folder.
- **From GitHub:** go to "Add new site" → "Import from Git", then pick this repo. `netlify.toml` already sets the publish directory to `site`.
- Name the site `can-i-leave-early` so the address is https://can-i-leave-early.netlify.app/

## Custom domain later
1. Buy canileaveearly.com.
2. In Netlify, go to Domain management → Add domain.
3. `python3 tools/set-domain.py https://canileaveearly.com`, then redeploy.
   This updates the share link, preview tags, sitemap and robots.txt.

## Tools
- `tools/solve.js`: checks that every day for the next 2 years can be solved (`node tools/solve.js`, about 5 minutes).
- `tools/art.mjs`: re-renders `share.png` and the app icon with headless Chrome.
- `tools/build.py`: makes the itch.io zip in `dist/itch/`.

## Pages
- `/` is the game.
- `/email-to-leave-early/` has copy-ready email templates for asking to leave early.
