# LinkedIn analytics log: Hackathon Hub page

Per-post stats for every post sent from the Hackathon Hub LinkedIn page through Buffer, from the first post (13 Aug 2026) to the last export. Raw data: [`linkedin-post-stats.csv`](linkedin-post-stats.csv), one row per post.

Last export: **13 Dec 2026**, 80 posts (13 Aug to 11 Dec 2026).

## How to refresh

1. In Buffer, call `list_posts` with organization `6a831405c2f6a4bc978574f6`, channel `6a831511ccaf649a67c1a854`, `status: ["sent"]`, `first: 100`, `includeMetrics: true`, sorted by `dueAt` ascending. Save the raw result to a file. Page with `after` once the page has more than 100 posts.
2. From `hackathon-spotlights/`, run `node export-post-stats.js --in=<saved file> --out=../.agents/linkedin-post-stats.csv`.
3. Update the "Last export" line and the snapshot below.

The script overwrites the CSV each time with Buffer's latest numbers. Git history keeps the older snapshots.

## Columns

- `category`: guessed from the post text by `export-post-stats.js`.
  - `roundup`: the weekly "new hackathons" list.
  - `weekly-spotlight`: the "Weekly Hackathon Spotlight" posts.
  - `event-promo`: a single event.
  - `community`: ambassadors, partners and wins.
  - `milestone`: follower counts.
- `roundup_scope`: Europe or the region a roundup covered.
- `format`: `image`, `multi-image` (carousel-style image set) or `video`. `images` is the image count.
- Metrics come from Buffer, which refreshes them daily: `impressions`, `reach`, `reactions`, `comments`, `shares`, `engagementRate` (%). Video posts also carry `views`, `viewers` and `totalTimeWatched`.
- `metrics_updated_at`: the date Buffer last refreshed that row. On some older posts it is weeks old.

## Read before comparing

- **Engagement rate is not comparable across formats.** Multi-image posts average about 39% while single images average about 6%. LinkedIn likely counts each swipe or image click as an engagement. Compare formats on impressions and reactions, and use engagement rate only within one format.
- Two identical "Four ambassadors" posts went out on 28 Oct. Both are kept, since both are real posts.

## Snapshot (export of 13 Dec 2026)

Totals: 159,413 impressions, 91,492 reach, 2,892 reactions, 233 comments, 147 shares.

| Category | Posts | Impressions | Avg impressions | Reactions |
|---|---|---|---|---|
| Roundup | 34 | 47,013 | 1,383 | 765 |
| Event promo | 20 | 40,362 | 2,018 | 761 |
| Community | 12 | 33,412 | 2,784 | 728 |
| Weekly spotlight | 11 | 28,806 | 2,619 | 415 |
| Milestone | 3 | 9,820 | 3,273 | 223 |

- **Community posts (ambassador wins, partners) get the most impressions per post.** The top 2 posts of all time are both community posts: "Another win from our Hackathon Hub network!" on 4 Dec (8,172) and the TUM.ai 2nd place on 29 Aug (6,049).
- **Pan-Europe roundups reach more people than split regional ones.** Roundups average about 1,500 impressions for Europe-wide posts, against 700 to 950 for the Northern, Southern and Central & Eastern Europe posts. DACH (about 1,950) and Online (about 1,900) are the exceptions.
- **October had the most posts and the lowest average.** It had 30 posts at about 1,230 impressions each. August had 11 posts at about 3,320 each, and December so far has 5 at about 3,430.
