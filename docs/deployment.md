# Deployment

The site is static, so any host for static files works. It runs on Vercel, set up by [`vercel.json`](../vercel.json).

## How it goes live

1. Push to `main`.
2. Vercel installs, builds and publishes. This takes about a minute.
3. If the build fails, the old version stays online.

Other branches get their own preview address. GitHub Actions runs the checks at the same time. They don’t hold back Vercel, so run `npm run check` before pushing to `main`.

## Going back

`git revert` the commit and push. Or pick an older deployment in Vercel and promote it to production.

## A new Vercel project

1. Import the repository in Vercel.
2. Keep all settings. They come from `vercel.json`, and the version of Node.js from `package.json`.
3. Put the new address into `siteUrl` in `src/content/pages.js` and into `public/robots.txt`. Link previews and the sitemap use it.

## Your own domain

1. Add it to the project in Vercel.
2. Set the DNS records that Vercel shows, at the company where you bought it.
3. Change `siteUrl` and `robots.txt` as above, and push.
4. If the contact form is limited to certain addresses at Web3Forms, add the new one there.

## Contact form

Messages go through [Web3Forms](https://web3forms.com) to an email address. To use another address, get a key there and put it into `formKey` in `src/content/profile.js`. The key is meant to be public. Without a key, the form opens the email app instead.

## What `vercel.json` does

| Part       | Why                                                                                                                             |
| :--------- | :------------------------------------------------------------------------------------------------------------------------------ |
| `rewrites` | Every address without a file gets the app, so links to inner pages work. Missing pictures and models stay a real 404            |
| `headers`  | Files in `assets/` get a new name after every change, so browsers may keep them for a year. Three more headers protect visitors |

## After going live

- Open the home page, walk a few steps, and open a project.
- Reload on an inner page.
- Send yourself a message after any change to the form.
- Paste a link into a chat to see its preview. Chat apps can keep old ones for a while.
