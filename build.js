// Builds a deployable copy of the site into dist/ (run with `npm run build`).
// The stylesheet is compiled here, so the deployed page doesn't load less.js.
const fs = require('fs');
const path = require('path');
const less = require('less');

const root = __dirname;
const dist = path.join(root, 'dist');
const src = (p) => path.join(root, p);
const out = (p) => path.join(dist, p);

const ANGULAR = 'components/angular/angular.min.js';

function copy(p) {
  fs.mkdirSync(path.dirname(out(p)), { recursive: true });
  fs.cpSync(src(p), out(p), { recursive: true });
}

function replaceOnce(html, pattern, replacement, what) {
  if (!pattern.test(html)) {
    throw new Error(`index.html: couldn't find the ${what}; update the pattern in build.js`);
  }
  return html.replace(pattern, replacement);
}

async function build() {
  if (!fs.existsSync(src(ANGULAR))) {
    throw new Error(`${ANGULAR} is missing; run \`bower install\` first`);
  }

  fs.rmSync(dist, { recursive: true, force: true });

  const lessFile = src('stylesheets/styles.less');
  const { css } = await less.render(fs.readFileSync(lessFile, 'utf8'), { filename: lessFile });
  fs.mkdirSync(out('stylesheets'), { recursive: true });
  fs.writeFileSync(out('stylesheets/styles.css'), css);

  copy('scripts');
  copy('images');
  copy(ANGULAR);
  copy(`${ANGULAR}.map`);

  let html = fs.readFileSync(src('index.html'), 'utf8');
  html = replaceOnce(
    html,
    /<link[^>]*href="stylesheets\/styles\.less"[^>]*>/,
    '<link rel="stylesheet" href="stylesheets/styles.css" />',
    'styles.less <link> tag'
  );
  html = replaceOnce(
    html,
    /^[ \t]*<script[^>]*src="[^"]*components\/less\/[^"]*"[^>]*><\/script>\r?\n/m,
    '',
    'less.js <script> tag'
  );
  fs.writeFileSync(out('index.html'), html);

  console.log('Built dist/');
}

build().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
