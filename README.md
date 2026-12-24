# Outer Sect

The Outer Sect shop: plain HTML, CSS and JavaScript, with no build step.

- **Products, prices and sizes:** `js/products.js`
- **Home, product and info pages:** `index.html`, `product.html`, `info.html`
- **Look:** `css/style.css`

`jade/` only sends old links to the main page.

- **Accounts, checkout, privacy and the owner's orders page:** `account.html`, `checkout.html`, `privacy.html`, `orders.html`, each with its own file in `js/`
- **Server:** `server/index.js` (Cloudflare Worker) with a D1 database, `server/migrations/`

This is a preview. Customers can send order requests, but nothing is charged. Search engines are asked not to list the site.

## Where it runs

The copy on GitHub Pages is only a preview and takes no orders, because GitHub doesn't allow running a shop there. The real shop runs on Cloudflare's free plan.

- **Put it online or update it:** double-click `setup.cmd`, or run `npm install` and `npm run setup`.
- **Stop taking orders:** set `ordersOpen` to `false` in `js/products.js` and run it again.
- **New owner key:** `npm run setup -- --new-owner-key`

## Work on it

`npm install`, then create `.dev.vars` with test values for `PEPPER`, `CONTACT`, `OWNER_KEY` and `OWNER_TOTP`. Run `npx wrangler d1 migrations apply outer-sect --local` once, then `npm run dev`. `npm test` checks the server.

Never put real keys or customer data in this repository. It is public. `.assetsignore` lists the files the server shows to the public.

The font is Archivo, under the SIL Open Font License (`fonts/OFL.txt`). The Outer Sect name, designs and pictures are not licensed for reuse.
