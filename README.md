# Meumy Client website

The page that presents Meumy Client, a cosmetic and PvP client for Minecraft 1.8.9. This repository only holds the website.

## Change it

- Pictures and videos: drop them in [`previews/`](previews), its page lists every name. They show up by themselves.
- New version of the mod: put the `.jar` in [`download/`](download), and delete the old one. The Download button follows by itself.
- Modules, configs and palettes: `js/data.js`, one line each. Then run `node tools/list.mjs` to update the list of previews.
- Look: `css/style.css`. Behavior: `js/main.js`. Icons and flower: `js/art.js`.

No build step. To try it locally, run `python -m http.server` here and open the address it prints.

The Inter font is under the SIL Open Font License, see `assets/Inter-LICENSE.txt`.

After a change to a style or a script, raise the `?v=` number next to its name in `index.html` and `js/main.js`, so that visitors do not keep an old copy.
