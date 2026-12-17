# 声の旅 · Tsubame exhibition

The exhibition is an independent fan project. Keep production on
`site/tsubame-sandbox`. The upstream Endfield deployment uses `main`.
Neither branch should be replaced by a force push.

## Preview

Use Node 22.14+ and Chrome. Run `npm ci`, `npm run pages`,
`npm run test:pages`, `npm run test:voice` and `npm run preview:voice`.
Open the localhost address printed by the server. The visitor build starts
in Japanese and accepts `?lang=en`, `?lang=zh` or `?lang=ja`.
The separate authoring preview from `npm start` retains the local notebook.

## Editorial boundaries

- Keep the unofficial label visible. The official site is https://yuzuki-tsubame.com/.
  The independent chronology is https://yuzukitsubame.com/history.
- The event selection in `src/voice.js` references the public chronicle IDs
  from robindecheshire/tsubame-record. The video IDs point to the performer's
  public YouTube videos. Never ship private source files or the master CSV.
- The white-ear model illustrates binaural recording. Its source is the
  public statement linked in `site.config.json`. It does not establish a
  specific product revision or a link to any album. The other devices are
  illustrative. The test tone uses stereo panning and contains no recorded voice.
- The three scenes are imaginary. The last commemorates FIRST FLIGHT on
  2026-10-24. Keep the imagery suitable for all ages. Leave age gates,
  the full catalog and account management on Record.
- Journey progress is local to the browser under `tsubame.journey.v1`.
  Ticket PNGs are generated on the device. No server endpoint is involved.

## Artwork

The build reads checked-in WebP files and does not rewrite source art.
After a geometry change, run `node tools/station-stills.mjs` or
`node tools/exhibit-stills.mjs` with Chrome available. To rebuild just the
stage illustration run `node -e "import('./tools/archive-art.mjs').then(m=>m.buildArchiveArt())"`.
Review the generated stills, model thumbnails, exploded views, phone layout
and reduced motion before committing. Retain the original notices and review
the provenance of inherited assets before production release.

The BIZ UDPGothic Regular WOFF2 subset was built with FontTools from
[Google Fonts](https://github.com/google/fonts/tree/main/ofl/bizudpgothic)
using the characters in the site sources and printable ASCII. Keep the OFL
notice with the subset. System Japanese fonts cover missing glyphs.
