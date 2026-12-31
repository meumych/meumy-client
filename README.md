# Meumy Client website

The page that presents Meumy Client, a cosmetic and PvP client for Minecraft 1.8.9. This repository only holds the website.

## Change it

- Modules, configs and palettes: `js/data.js`, one line each.
- Videos: put an MP4 (H.264, no sound) in `videos/`, then write its file name in `js/data.js`. Until then the page shows "Video coming soon". Aim for 1280 x 720, 6 to 10 seconds and under 3 MB.
- Look: `css/style.css`. Behavior: `js/main.js`. Effects that build themselves: `js/build.js`. Icons and flower: `js/art.js`.

No build step. To try it locally, run `python -m http.server` here and open the address it prints.

The Inter font is under the SIL Open Font License, see `assets/Inter-LICENSE.txt`.

After a change to a style or a script, raise the `?v=` number next to its name in `index.html`, `js/main.js` and `js/build.js`, so that visitors do not keep an old copy.
