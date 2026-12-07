Binary Clock in Angular.js
====================

A simple binary clock for a web browser, written in Angular.js. Multiple color schemes and basic style overrides in a clean interface.

Demo at [https://binary-clock.adamgibbons.com](https://binary-clock.adamgibbons.com).

## Commands

| Command | What it does |
|---|---|
| `npm install` | Installs bower, browser-sync and less |
| `npx bower install` | Installs angular.js and less.js into `components/` |
| `npm run dev` | Serves the site at http://localhost:8888 and reloads on changes |
| `npm run build` | Builds a deployable copy of the site into `dist/` |
| `npm run deploy` | Builds, uploads to S3 and clears the CloudFront cache |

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

The site is live at [https://binary-clock.adamgibbons.com](https://binary-clock.adamgibbons.com), served from a private S3 bucket through CloudFront. After the two install steps above, deploy with:

```bash
  npm run deploy
```

This runs `npm run build`, which writes a deployable copy to `dist/`: it compiles `styles.less` to CSS and copies only the files the page needs, so the deployed site doesn't load less.js. It then uploads `dist/` to the `binary-clock-adamgibbons-com` bucket and clears CloudFront's cache, so visitors get the new files right away. It uses the `adamgibbons-dot-com` AWS profile.

### Infrastructure

The bucket, certificate, CloudFront distribution, DNS records and deploy permissions are defined in `infra/site.yml`, a CloudFormation stack named `binary-clock`. These commands require admin access.

Create or update the stack:

```bash
  aws cloudformation deploy --profile adamgibbons-admin --region us-east-1 \
    --stack-name binary-clock --template-file infra/site.yml \
    --capabilities CAPABILITY_NAMED_IAM
```

Check the stack's status and outputs (site URL, bucket name, distribution ID):

```bash
  aws cloudformation describe-stacks --profile adamgibbons-admin --region us-east-1 \
    --stack-name binary-clock --query 'Stacks[0].[StackStatus,Outputs]'
```

Delete the stack. Empty the bucket first, because CloudFormation won't delete a bucket that still has files in it:

```bash
  aws s3 rm s3://binary-clock-adamgibbons-com --recursive \
    --profile adamgibbons-admin --region us-east-1
  aws cloudformation delete-stack --profile adamgibbons-admin --region us-east-1 \
    --stack-name binary-clock
```

## TODO

- [ ] Config menu: layout, color scheme, show numbers
- [ ] Full screen mode
- [x] Masthead
  - [x] Title on top left
  - [x] Config menu on right
