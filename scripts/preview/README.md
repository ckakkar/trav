# Preview

Look at Trav's UI without the app: the static UI build, a fake engine
(`mock.js`, standing in for Tauri's IPC with eight live-looking torrents) and
WebKit, the engine Tauri uses on macOS. Scratch tooling; nothing here ships.

```sh
npm install                      # playwright-core, here only
npx playwright-core install webkit
(cd ../../trav-gui && npm run build)
node serve.mjs 4181              # the UI at http://127.0.0.1:4181/
node shot.mjs swarm /tmp/swarm   # a screenshot, in a theme (see the file for steps)
node tour.mjs comic /tmp/c.png   # four views of one theme on one sheet
node thumbs.mjs                  # the theme gallery's pictures, trav-gui/public/themes
```

Run `thumbs.mjs` again after changing how a theme looks.
