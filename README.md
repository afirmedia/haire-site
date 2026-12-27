# HAIRÉ website

Static site (HTML, CSS, JS, video). No build step, no dependencies.

## Put it on GitHub + make it live (GitHub Pages)
1. Create a new repository on github.com (e.g. `haire-site`).
2. Click **Add file → Upload files**, drag in **everything inside this folder** (index.html, css, js, img, vid, .nojekyll), then **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then Save.
4. After a minute your site is live at `https://YOUR-USERNAME.github.io/haire-site/`.

Tip: `index.html` must sit at the top level of the repo, not inside another folder.

## Edit
- Text and sections: `index.html`
- Colours, fonts, layout: `css/styles.css`
- Animations and scroll behaviour: `js/main.js`
- Videos: `vid/` (hero_scrub.mp4, sect_scrub.mp4, loop.mp4). Replace with new files of the same name.
- Placeholders still to fill in: product names/prices, reviews, craft copy, Instagram handle, newsletter form (connect an email provider).

Fonts load from Google Fonts, so the site needs an internet connection.
