# Active Lift

A demo supplement store: browse products, fill a cart and pay with Stripe. This repository is the React storefront. The API lives in [active-lift-server](https://github.com/kresschaan/active-lift-server).

[Live demo](https://active-lift-website-project.vercel.app/)

![Active Lift shop page with filters and product cards](docs/images/shop.jpg)

## Features

- Product list with search, category, brand and price sorting
- Product pages with image gallery, varieties and their own URLs
- Cart that survives a reload, with delivery or in-store pickup
- Address form and Stripe payment form, with retry after a declined card
- Order confirmation page that shows whether the payment was received

![Cart page with the order summary](docs/images/cart.jpg)

## Stack

React 19, React Router 7, Redux Toolkit with RTK Query, React Hook Form, Stripe Elements, Tailwind CSS 3 and Vite 8. Tests use Vitest, Testing Library and Mock Service Worker. The storefront is hosted on Vercel and the API on Render.

## How it is organised

```
src/
  Layout/       Pages and the sections of the home page
  Components/   Smaller pieces used by the pages
  store/        API endpoints, cart state, and saving the cart
  lib/          Money, product filtering and Stripe.js loading
  content/      Policy texts
  routes.jsx    All routes. Pages other than home load on demand
```

### Decisions worth knowing

- **The browser never decides the price.** Checkout sends product ids, varieties and quantities. The server answers with the totals it will charge, and the payment page shows those. Totals in the cart are an estimate worked out in integer cents.
- **The order exists before the payment.** The card fields are validated, then the order is saved as pending, then the payment is confirmed. A declined card is retried against the same order.
- **The cart is emptied once per order.** Reopening the confirmation page later does not clear a newer cart.
- **Checkout steps are guarded by state.** `/shipping` needs items in the cart and `/checkout` also needs an address, so reloading or opening a link directly works.
- **Storage is small and explicit.** `src/store/persistence.js` keeps the cart in `localStorage` and the address in `sessionStorage`. It also carries over carts saved by the earlier redux-persist version.

## Setup

You need Node 24 and a running [active-lift-server](https://github.com/kresschaan/active-lift-server).

```sh
npm ci
cp .env.example .env   # then add a Stripe test mode publishable key
npm run dev            # http://localhost:5173
```

| Variable                      | Required     | Default                                                          | Purpose                |
| ----------------------------- | ------------ | ---------------------------------------------------------------- | ---------------------- |
| `VITE_STRIPE_PUBLISHABLE_KEY` | for checkout |                                                                  | Stripe publishable key |
| `VITE_API_URL`                | no           | `http://localhost:3010` in development, the hosted API in builds | Address of the API     |

Both values end up in the browser bundle, so never put a secret in them. `VITE_STRIPE_PUBLIC_URL`, used by earlier versions, is no longer read.

To pay in Stripe test mode, use card 4242 4242 4242 4242 with any future date and any CVC.

| Command                | What it does                                  |
| ---------------------- | --------------------------------------------- |
| `npm run dev`          | Start the development server                  |
| `npm run build`        | Build to `dist/`                              |
| `npm run preview`      | Serve the build                               |
| `npm test`             | Run the tests                                 |
| `npm run lint`         | Run ESLint, including accessibility rules     |
| `npm run format:check` | Check formatting. `npm run format` applies it |

## Deploying

This version of checkout needs the matching version of active-lift-server. Deploy the server first and the storefront directly after it. If only one side is updated, browsing and the cart still work, but checkout shows an error and nobody is charged.

## Known limitations

- This is a demo store. Nothing is shipped and no email is sent.
- There are no user accounts. An order can only be viewed in the browser that placed it.
- Stock and tax are not handled.
- The category and brand filters are fixed lists, not read from the catalogue.
- Some brand colors, such as white text on purple buttons, fall slightly short of WCAG AA contrast.

## License

The code is licensed under the MIT License. See [LICENSE.md](LICENSE.md). Photos, product images and brand names belong to their owners and are not covered by it. The PT Sans and PT Serif fonts are used under the SIL Open Font License.

## Acknowledgments

I would like to credit and attribute the following third party resources:

### Photos and Images:

- [Icon by Elite Art from Flaticon](https://www.flaticon.com/free-icon/letter-m_11492717?term=letter+m&page=1&position=1&origin=search&related_id=11492717)
- [Image by bruce mars on Unsplash](https://unsplash.com/photos/three-women-kneeling-inside-building-at-daytime-ZXq7xoo98b0)
- [Image by Nature Zen on Unsplash](https://unsplash.com/photos/a-couple-of-bowls-of-food-on-a-table-ViScW8_wJSg)
- [Image by LyleFuel from Unsplash](https://unsplash.com/photos/pink-liquid-in-clear-drinking-glass-C05u9Xh37to)
- [Image by Vector Corp from Freepik](https://www.freepik.com/free-vector/geometric-mosaic-tile-shape-background_26323841.htm#query=light%20patterns&position=9&from_view=keyword&track=ais)
- [Image by Mike Thurston from Generation Iron](https://generationiron.com/wp-content/uploads/2021/10/header-1-1.jpg)
- [Image by Vladislava from Essentially Sports](https://encrypted-tbn1.gstatic.com/images?q=tbn:ANd9GcQrBTtFZIc0pfp-JXGeSpJpNesyRiPFoz9-7rnvtsDkFjW1ONsL)
- [Image by Chris Bumstead from Twitter(@c_bumstead)](https://twitter.com/c_bumstead/status/1486480564001595394)
- [Product Images from Whey King Nation](https://www.wheykingsupplements.com/)
