# Space Racer website

The welcome page and leaderboard behind [spaceracer.totgu.com](https://spaceracer.totgu.com): a Cloudflare Worker with a D1 database.

| Path | What it is |
|---|---|
| `site/index.html` | Welcome page: how to play, the seven sectors and the leaderboard |
| `src/worker.js` | Serves the site and the leaderboard API at `/api/scores` |
| `schema.sql` | The leaderboard table |
| `wrangler.jsonc` | Worker settings, with a placeholder instead of the live database ID |

## Set up your own

1. In the main folder, run `npm run build`.
2. Copy the contents of `dist/` into `website/site/play/`.
3. Copy the icons and `og-image.jpg` from `public/` into `website/site/`.
4. In this folder, run `npx wrangler d1 create spaceracer-leaderboard`. Put the ID it prints into `wrangler.jsonc`, and change the route to your own domain.
5. Run `npx wrangler d1 execute spaceracer-leaderboard --remote --file schema.sql`.
6. Run `npx wrangler deploy`.

The leaderboard overlay (`public/leaderboard.js`) only runs on totgu.com, so change its hostname check too.

## API

- `GET /api/scores?range=all|week&limit=10` returns the top scores.
- `POST /api/scores` with `{ initials, score, lap }` posts a score. Initials are 1 to 3 letters or numbers, and each player can post once every 5 seconds.

Scores come from the browser, so they can be faked.
