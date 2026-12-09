# WaterBuddy website

Landing page for the WaterBuddy app. Plain HTML, CSS and JS with no build step, ready for GitHub Pages.

```
index.html      landing page
privacy.html    privacy policy (Google Play asks for a URL to one)
styles.css      all styles
script.js       Play Store switch, scroll animations, tap-Buddy easter egg
assets/         screenshots, Buddy animations, icons, link-preview image
```

## Preview locally

Open `index.html` in a browser, or run `npx serve .` (or `python -m http.server`) and visit the URL it prints.

## Publish on GitHub Pages

1. Create a new **public** repository on GitHub, e.g. `water-buddy-website`.
2. Push this folder to it:
   ```bash
   git init
   git add .
   git commit -m "WaterBuddy landing page"
   git branch -M main
   git remote add origin https://github.com/<your-username>/water-buddy-website.git
   git push -u origin main
   ```
3. On GitHub, open **Settings > Pages**. Under *Build and deployment*, choose **Deploy from a branch**, then branch `main` and folder `/ (root)`, and click Save.
4. After a minute the site is live at `https://<your-username>.github.io/water-buddy-website/`.

### Make link previews show the image

WhatsApp, Instagram, Facebook and others need the full address of the preview image. Once you know your site URL, change this line in `index.html`:

```html
<meta property="og:image" content="assets/og-image.png">
```

to:

```html
<meta property="og:image" content="https://<your-username>.github.io/water-buddy-website/assets/og-image.png">
```

## Launch day

In `script.js`, change

```js
const PLAY_STORE_LIVE = false;
```

to `true`. Every "Coming soon" button becomes a real "Get it on Google Play" link to
`https://play.google.com/store/apps/details?id=com.inucode.waterbuddy`.

Also worth updating by hand at launch: the "Ready to glow?" text near the end of `index.html` ("WaterBuddy is almost here..."), and the page description and `og:description` in the `<head>`, which mention "Coming soon".

## Privacy policy URL for the Play Console

Use `https://<your-username>.github.io/water-buddy-website/privacy.html`.
