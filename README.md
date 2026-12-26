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

## GamePix version
    node tools/art.mjs --gamepix      # 1360x850 cover + 256 icon -> dist/gamepix/
    python3 tools/build.py --gamepix  # zip -> dist/gamepix/can-i-leave-early-gamepix.zip

The build takes the site's game files, then:
- adds the GamePix SDK (`integration.gamepix.com/sdk/v3/gamepix.sdk.js`, manual lifecycle)
- removes the links to the templates page and the social tags

In `site/js/game.js`, the game only talks to GamePix when the SDK is present:
- **Loading:** reports loading/loaded when the page opens, and the game start on "Start writing".
- **Pause/resume:** stops the timer and the sound.
- **Win:** sends `happyMoment('email_sent')`.
- **Ads:** shows one interstitial ad, only when the player clicks "Practice again".
- **Share text:** leaves out the website link.

To test locally, open `dist/gamepix/play/index.html?gpx_inspector=1` through `tools/serve.py`, or any local server.

## Tools
- `tools/solve.js`: checks that every day for the next 2 years can be solved (`node tools/solve.js`). To split it up, run ranges at the same time, for example `FROM=366 node tools/solve.js 730`.
- Difficulty follows the weekday (`WEEK` in `site/js/rules.js`). The Christmas look shows from 1 December to 1 January; add `?xmas=1` or `?xmas=0` to preview it.
- `tools/art.mjs`: re-renders `share.png` and the app icon with headless Chrome.
- `tools/build.py`: makes the itch.io zip in `dist/itch/`.

## Pages
- `/` is the game.
- `/email-to-leave-early/` has copy-ready email templates for asking to leave early.
