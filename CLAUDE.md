# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A single-page binary clock built with Angular.js 1.2 and LESS. There is no bundler, linter, or test suite: `npm test` is the default npm stub and always fails. The only build step is `npm run build`, which produces a static copy for deployment (see below).

## Running locally

```bash
npm install                         # installs bower and browser-sync (devDependencies)
./node_modules/.bin/bower install   # or `bower install` if bower is global; installs angular + less into components/
npm run dev                         # browser-sync on http://localhost:8888, live-reloads on changes to index.html, stylesheets/ and scripts/
```

`npm run dev` opens a browser automatically. Pass `-- --no-open` to stop that. If port 8888 is busy, browser-sync quietly uses the next free port, so read the URL from its output. `package.json` uses an `overrides` entry to pin `ws` to a patched version, because browser-sync's dependency tree otherwise includes a version with a known vulnerability.

Without Node, any static server works, e.g. `python3 -m http.server 8888` (the README's `python -m SimpleHTTPServer` is Python 2 only). The page must be served over HTTP, not opened as a `file://` URL, because less.js fetches `stylesheets/styles.less` with XHR and compiles it in the browser.

`.bowerrc` sets bower's install directory to `components/` (not `bower_components/`), and that directory is gitignored. `index.html` loads scripts from paths inside it: `components/angular/angular.min.js` and `components/less/dist/less-1.7.5.min.js`. That second path contains the exact less version, so changing the less version in `bower.json` also means updating the `<script>` tag.

## Building for deployment

`npm run build` runs `build.js`, which writes a static copy of the site to `dist/` (gitignored) for hosting on S3 or similar. It:
- compiles `styles.less` to `dist/stylesheets/styles.css` using the `less` npm package
- copies `index.html`, `scripts/`, `images/`, and `angular.min.js` plus its source map (none of the rest of `components/`)
- in `dist/index.html`, replaces the `styles.less` link with a plain stylesheet link and removes the less.js `<script>` tag

The source `index.html` keeps the in-browser LESS setup for development. `build.js` finds those two tags with regexes and fails if it can't, so update its patterns if you change the tags. Any new file the page loads from outside `scripts/` or `images/` must be added to the copy list in `build.js`.

Development compiles LESS with less.js 1.7.5 in the browser, but the build uses less 4.x, so keep `styles.less` to features both versions handle the same way.

## Deployment

The site is live at https://binary-clock.adamgibbons.com. `npm run deploy` builds the site, syncs `dist/` to the S3 bucket `binary-clock-adamgibbons-com`, and invalidates CloudFront distribution `E2XQFL4FRT69K3`. It runs as the `adamgibbons-dot-com` AWS profile, which is IAM user `adamgibbons-dot-com-deployer`. The owner's other sites share that user.

The AWS resources are the CloudFormation stack `binary-clock` in us-east-1, defined in `infra/site.yml`:
- a private bucket that only this distribution can read, via Origin Access Control
- an ACM certificate
- the CloudFront distribution
- Route 53 alias records in the `adamgibbons.com` zone
- a managed policy, `binary-clock-deploy-policy`, attached to the deploy user

The deploy user can only sync this bucket and invalidate this distribution, so stack changes need the `adamgibbons-admin` profile. The bucket name and distribution ID are hard-coded in the `deploy` script in `package.json`; update them if the stack is recreated.

The bucket doesn't use S3 website hosting, so only `/` maps to `index.html`, and missing paths return 403 rather than 404.

## Architecture

The app has three source files, and the logic is split between them in a way that isn't obvious from any one of them:

- **`scripts/binaryClockApp.js`**: module `binaryClockApp`, controller `ClockCtrl`. It only puts `hours`, `minutes` and `seconds` on `$scope`, via `$interval` every 1000 ms, and holds the color-scheme state (`colorScheme`, `showColorMenu`, `setColorScheme`). The time fields stay undefined until the first tick, so every circle is off for the first second.
- **`index.html`**: does the binary conversion. Each circle has an `ng-class="{active: ...}"` expression that uses modulo arithmetic to test one bit of the value. The hours row has 5 bits; the minutes and seconds rows have 6. Bits go from most significant (left) to least significant (right). To change how the clock displays, edit these expressions, not the controller.
- **`stylesheets/styles.less`**: layout plus one class per color scheme. Each scheme sets the page background, the `.circle` color, and the `.circle.active` color.

### Color schemes

`ng-class="colorScheme"` on `<body>` applies the current scheme name as a CSS class. Adding or renaming a scheme means keeping three places in sync:
1. A top-level class in `styles.less` (follow an existing scheme, including `button {color:inherit;}`).
2. A `<button ng-click="setColorScheme('name')">` in the `.color-menu` in `index.html`.
3. If it should be the default, the initial `$scope.colorScheme` in `binaryClockApp.js` (currently `'firenze'`).

## Gotchas

- The controller uses implicit dependency injection (`function($scope, $interval)`), so minifying `binaryClockApp.js` would break it unless you switch to array annotation.