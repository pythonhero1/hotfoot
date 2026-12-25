# Hotfoot

A food delivery app you order from by spinning the table. It opens in any browser, can be added to a phone's home screen, and sits inside a phone on a computer.

**This is a concept project** by [Oderinde Stephen](https://oderindestephen.com). The town, restaurants, riders, prices and reviews are made up. Nothing is charged or delivered, and what you do is saved only in your own browser.

**See it live:** [hotfoot-lac.vercel.app](https://hotfoot-lac.vercel.app). On a computer, scan the QR code with your phone to open it there.

![Hotfoot on a computer, with the app in a phone](docs/desktop.webp)

## Order

![The spinning table, a restaurant and a dish](docs/order.webp)

- **Spin the table.** Eight plates go round. The one at the front grows, and the restaurants below change to match. Drag it, tap a plate or use the arrow keys.
- **Twelve restaurants, over fifty dishes.** Menus, deals, reviews, opening hours and favourites.
- **Make it yours.** Heat, size, extras and a note for the kitchen. A small plate in the menu grows into the big one.
- **Search** by dish, place or kind, and filter by free delivery, speed or rating.

## Follow it home

![The basket as a paper ticket, live tracking and a finished order](docs/deliver.webp)

- **The basket is a paper ticket** with promo codes, a rider tip, delivery or pick up, and the total. Slide to order and it tears off.
- **Live tracking.** The rider takes the shortest way along the town's own roads while the map closes in. You can message them, or cancel before the kitchen starts. A minute passes every three seconds.
- **Afterwards**, rate the restaurant and the rider, or order the same again.

## And the rest

![Deals, a deal and the address map](docs/more.webp)

- **Deals** are tickets you tear off. Some only run at certain hours.
- **Addresses** are chosen by sliding the map under a pin. Fees and times change with the distance.
- **Account:** sign in, sign up with a phone code, cards, cash, details and password. All of it is a demo, and only a card's last four digits are saved.

## Built with

Next.js 16, React 19, TypeScript and Tailwind CSS 4. The table, map, routes and motion are written from scratch, with no animation or map library.

## Checks

- 15 unit tests cover prices, promo codes, routes, opening hours and order stages.
- 88 browser tests, on desktop and phone sizes, cover the full order, tracking, sign up and every form.
- Automated accessibility checks (axe) find no problems on 26 pages, the basket's panels and the live map.
- Lighthouse, mobile, on a local production build: performance 97 to 99 on five pages, and 100 for accessibility, best practices and SEO on each.
- Everything works with a keyboard, and motion is switched off for people who ask for less.

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the app |
| `npm test` | Runs the unit tests |
| `npm run test:e2e` | Runs the browser tests against the build |
| `npm run photos` | Fetches and cuts out the photographs |
| `npm run screenshots` | Retakes the pictures above |

## Credits

Photographs are from [Unsplash](https://unsplash.com/license); their ids are in `src/data/photos.json`. The people in them have no link to the made-up riders. The typeface is [Gabarito](https://github.com/naipefoundry/gabarito) (SIL Open Font License) and the icons are from [Lucide](https://lucide.dev) (ISC).
