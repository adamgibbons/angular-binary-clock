Binary Clock in Angular.js
====================

A simple binary clock for a web browser, written in Angular.js. Multiple color schemes and basic style overrides in a clean interface.

Demo at [http://agibbons.com/](http://agibbons.com/angular-binary-clock).

## Run locally

1. Install bower, browser-sync and less via npm: `npm install`
1. Install angular.js and less.js via bower: `npx bower install`
1. Start the dev server:

```bash
  npm run dev
```

This serves the site at [http://localhost:8888/](http://localhost:8888/), opens it in your browser, and reloads the page whenever you edit `index.html` or anything in `stylesheets/` or `scripts/`. If port 8888 is already in use, it switches to the next free port, so check the URL it prints.

Use the dev server rather than opening `index.html` directly: the stylesheet is compiled in the browser, and that doesn't work from a `file://` URL.

## Deploy

The site is static, so it can be hosted on S3 (or any static host). After the two install steps above:

1. Build a deployable copy into `dist/`: `npm run build`. This compiles `styles.less` to CSS and copies only the files the page needs, so the deployed site doesn't load less.js.
1. Upload `dist/` to your bucket:

```bash
  aws s3 sync dist/ s3://<bucket> --delete
```

If the bucket is served through CloudFront, invalidate its cache after uploading. Filenames don't change between builds, so without this CloudFront keeps serving the old files:

```bash
  aws cloudfront create-invalidation --distribution-id <id> --paths "/*"
```