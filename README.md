# Tech House Web

A static household-appliance storefront built with HTML, CSS, and vanilla JavaScript. This is a separate project from the [Python terminal shop](https://github.com/zimiDev/techhouse).

## Run locally

Run `python -m http.server 8000` from the repository root, then open http://127.0.0.1:8000/. No production inventory or payment service is implied by this front-end demo.

## Upgrade

Category, keyword and promotion filters combine instead of overriding one another. Cart entries are revalidated against the local catalog on reload, preventing corrupt browser storage from breaking the demo; direct add-to-cart calls no longer rely on a global event.

```sh
node --test store.test.cjs
node --check script.js
```

Browser storage is intentionally session-scoped. This is an educational catalog, not a real checkout service.
