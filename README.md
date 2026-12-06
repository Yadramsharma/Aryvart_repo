# Aryavart — Cleaned Project

This is a cleaned, corrected version of the supplied Aryavart website project. The original page content, images, sections and visual direction are preserved; broken internal navigation and local asset references have been repaired where a matching page/asset exists.

## Main site
Open `index.html` or serve this folder with a local web server.

## Important
The `Aryavart login` folder contains the original Flask/MySQL login prototype. It is not required for the static informational website. Database credentials should be supplied through environment variables rather than committed to source code.

## Local preview
Use any static web server, for example Python:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/`.


## Fixes in this revision
- Repaired server-style absolute links for static hosting.
- Repaired the broken Home reference in the Gods/Goddesses page.
- Added the missing `navbar/nav.html` dependency used by the Home JavaScript.
