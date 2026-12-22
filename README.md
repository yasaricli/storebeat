<h1><img src="app/icon.svg" alt="" width="32" align="top"> Storebeat</h1>

Ratings, reviews and releases of your apps on the App Store and Google Play, on one page. Paste a store link and Storebeat follows the app from then on. No store account or API key needed.

[See what it looks like](https://yasaricli.github.io/storebeat/)

![Storebeat dashboard with two apps and a competitor](docs/dashboard.png)

<sub>The apps and reviews in the screenshots are made up.</sub>

## What it does

- **Both stores together**: rating, stars breakdown, version, release dates, size and installs
- **Review pulse**: every written review on a timeline, colored by stars, or as columns
- **Reviews you can work with**: search, filter, file under a category and add your own notes
- **Needs attention**: recent low reviews nobody answered
- **What changed**: new versions, reviews and ratings over the last days
- **Competitors**: next to your apps, kept out of your totals
- **Your layout**: move the boxes and set each one up, saved in your browser
- **Messages**: new low reviews and new versions to Telegram or Slack (optional)
- English, Turkish and German, light and dark

![Reviews with categories and a note](docs/reviews.png)

## Run it with Docker

You need [Docker](https://docs.docker.com/get-docker/), nothing else.

```bash
git clone https://github.com/yasaricli/storebeat.git
cd storebeat
docker compose up -d
```

Open <http://localhost:4300> and paste your first store link.

| | |
|---|---|
| Update | `git pull && docker compose up -d --build` |
| Logs | `docker compose logs -f` |
| Stop | `docker compose down` |

Your data is in the `data` folder and stays there when you stop or update. Copy that folder to make a backup.

> [!WARNING]
> Storebeat has no login, so Docker only opens it to your own computer. Put it behind something with a password before you open it to a network.

## Run it without Docker

You need Node.js 22 or newer.

```bash
npm install
npm run build
npm start
```

For development use `npm run dev`; `npm test` runs the tests.

## Messages to Telegram or Slack

Copy `.env.example` to `.env`, fill in Telegram, Slack or both, then start Storebeat again with `docker compose up -d`. To send a test message:

```bash
docker compose exec storebeat node -e "import('./lib/notify.js').then((n) => n.notify('Storebeat is connected'))"
```

## Good to know

- The stores are read every hour while Storebeat runs. The refresh button reads them right away.
- Ratings and reviews come from the country in the link, for example `apps.apple.com/de/…` or `…&gl=de`. Without one it is Turkey.
- History starts on the day you add an app. The first read brings the latest 50 App Store and 100 Google Play reviews.
- Apple doesn't publish developer replies, so replies only show for Google Play.
- Some of this is read from public store pages and can stop working when the stores change them.

## Built with

Next.js, React, zustand and SCSS modules. Data is one JSON file, no database.
