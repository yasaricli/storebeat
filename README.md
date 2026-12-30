<h1><img src="app/icon.svg" alt="" width="32" align="top"> Storebeat</h1>

Ratings, reviews and releases of your apps on the App Store and Google Play, on one page. Paste a store link and Storebeat follows the app from then on. No store account or API key needed.

[See what it looks like](https://yasaricli.github.io/storebeat/)

![Storebeat dashboard with two apps and a competitor](docs/dashboard.png)

<sub>The apps and reviews in the screenshots are made up.</sub>

## What it does

- **Both stores together**: rating, stars breakdown, version, release dates, size and installs
- **Review pulse**: every written review on a timeline, colored by stars and one click from its text, or as columns
- **Reviews you can work with**: search, filter by store, stars or version, add your own notes. Each one gets a category from its words, which you can correct
- **Share a review**: any review as a picture to download, with its stars, author, date, version and store
- **Version by version**: the average of the reviews for each version, one click from the reviews themselves
- **Needs attention**: recent low reviews nobody answered; tick them off as handled or go straight to App Store Connect or Play Console to reply
- **What people complain about**: low reviews by category, next to the period before
- **Version report card**: the newest version next to the one before, with rating, complaints and category place
- **Rating goal**: how many 5 star ratings it takes to get where you want
- **What bad reviews mention**: the words that keep coming back, one click from the reviews behind them
- **Search ranking**: your place for up to 20 keywords per app with the trend and where competitors are
- **Category ranking**: your place next to the rating on both stores; click it for the top 200 of the category
- **What changed**: new versions, ratings, how the new reviews compare with the period before, and edits to the name, description or screenshots
- **Competitors**: next to your apps, kept out of your totals
- **Rating by country**: the App Store rating in up to 21 countries
- **Take it with you**: the reviews you filtered as a CSV file for Excel or Sheets
- **Your layout**: move the boxes and set each one up, saved in your browser
- **Messages**: new low reviews, new versions, big moves in search and what competitors change, to Telegram or Slack (optional)
- **Weekly summary**: every Monday morning the rating, new reviews, top complaint and ranking moves of each app, to the same Telegram or Slack
- **Settings**: English, Turkish and German; light, dark or the system's theme; full screen. A dot on the button tells when a new version of Storebeat is out

![Reviews with categories and a note](docs/reviews.png)

![A review as a picture to download](docs/share.png)

![The apps around yours in the category, with their ratings](docs/category.png)

![Search ranking, complaints by category, version report card and rating goal](docs/ranking.png)

## Run it with Docker

You need [Docker](https://docs.docker.com/get-docker/), nothing else.

```bash
docker run -d --name storebeat --restart unless-stopped \
  -p 127.0.0.1:4300:4300 -v storebeat:/app/data \
  yasaricli/storebeat
```

Open <http://localhost:4300> and paste your first store link. The [image](https://hub.docker.com/r/yasaricli/storebeat) runs on Intel, AMD and ARM, so also on a Raspberry Pi or a Mac.

| | |
|---|---|
| Logs | `docker logs -f storebeat` |
| Stop | `docker stop storebeat` |
| Start again | `docker start storebeat` |
| Update | `docker pull yasaricli/storebeat && docker rm -f storebeat`, then the `docker run` from above |
| Back up | `docker cp storebeat:/app/data ./storebeat-backup` |

Your apps, notes and history are in the `storebeat` volume and stay there when you stop, update or remove the container.

### With Docker Compose

Save this as `compose.yaml` and run `docker compose up -d`:

```yaml
services:
  storebeat:
    image: yasaricli/storebeat
    container_name: storebeat
    ports: ["127.0.0.1:4300:4300"]
    volumes: ["./data:/app/data"]
    env_file: [{ path: .env, required: false }]
    restart: unless-stopped
```

Here the data is in the `data` folder next to the file. Update with `docker compose pull && docker compose up -d`.

> [!WARNING]
> Storebeat has no login, so these commands only open it to your own computer. Put it behind something with a password before you open it to a network.

## What the stores don't show

- Search places come from the stores' public search: down to 200 on the App Store and 30 on Google Play. They are close to what people see, but the stores personalise results a little.
- Category charts end at 200 on both stores. An app further down shows as 200+.
- Both stores hand out at most the newest 500 reviews. Storebeat reads those once when you add an app and collects new ones from then on.
- Downloads per day and revenue are only in your own store accounts, so they are not here.

## Run it from the code

You need Node.js 22 or newer.

```bash
git clone https://github.com/yasaricli/storebeat.git
cd storebeat
npm install
npm run build
npm start
```

For development use `npm run dev`; `npm test` runs the tests and `docker compose up -d --build` builds the image from your copy.

## Messages to Telegram or Slack

Copy [`.env.example`](.env.example) to `.env` and fill in Telegram, Slack or both. With `docker run`, add `--env-file .env` before the image name; Compose finds the file by itself. To send a test message:

```bash
docker exec storebeat node -e "import('./lib/notify.js').then((n) => n.notify('Storebeat is connected'))"
```

The weekly summary goes out on Mondays at 6:00 on the server's clock, or at the next check when Storebeat was off, starting with the first Monday after you install it. Docker containers are on UTC; add `TZ=Europe/Istanbul` to `.env` to use your own time zone.

## Good to know

- The stores are read every hour while Storebeat runs. The refresh button reads them right away. Rankings and ratings by country are read once a day; opening a category list reads that ranking again.
- Ratings and reviews come from the country in the link, for example `apps.apple.com/de/…` or `…&gl=de`. When a link has none, you pick the country as you add it.
- History starts on the day you add an app.
- To tell you about new versions, Storebeat asks GitHub for its latest release a few times a day while you use it. Nothing about you or your apps is sent.
- Apple doesn't publish developer replies, so replies only show for Google Play.
- Some of this is read from public store pages and can stop working when the stores change them.

## Built with

Next.js, React, zustand and SCSS modules. Data is one JSON file, no database.

## License

[MIT](LICENSE)
