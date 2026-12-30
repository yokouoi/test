# Berry Collage Studio ♡ — Version 3

A mobile-friendly coquette scrapbook and wallpaper editor. Built with plain HTML, CSS and JavaScript; no build step or package installation is required.

## Included files

```text
berry-collage-studio-v3/
├── index.html
├── README.md
├── manifest.webmanifest
├── service-worker.js
├── .nojekyll
├── css/
│   └── styles.css
├── js/
│   └── app.js
└── assets/
    └── favicon.svg
```

## Run locally

Open `index.html` in a modern browser. For the service worker / installable app features, serve the folder over HTTPS or localhost.

## Publish with GitHub Pages

1. Create a GitHub repository (or open the repository used for the previous version).
2. Upload the **contents** of this folder. `index.html` must be at the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Open the Pages URL shown by GitHub.

To update an existing site, replace the old `index.html`, `css/`, `js/`, manifest, service worker and assets with these V3 files.

## Features

- Import multiple photos from a device photo library or file picker.
- Add built-in emoji / symbol stickers and upload custom image stickers.
- Add editable text with font family, size, color, alignment and weight.
- Background colors and textures: gingham, fine grid, pearl dots, lace-inspired pattern, paper and floral.
- Photo frames: polaroid, lace-inspired, simple, circle and none.
- Select, move, duplicate, delete and reorder layers.
- Undo / redo, custom canvas dimensions and PNG export.
- Responsive layout for mobile and desktop.

## Notes and limitations

- Project export currently downloads a JSON file containing editable object settings. Browser security prevents a saved project JSON from silently embedding local photo files in this lightweight version; keep the original photos available. Re-import photos after opening a project JSON (project JSON import is not included in this build).
- The canvas exports a PNG at its configured pixel dimensions.
- The app uses Google Fonts when online; system font fallbacks are provided.
- The included service worker caches the core app shell for repeat visits on supported HTTPS hosts.
