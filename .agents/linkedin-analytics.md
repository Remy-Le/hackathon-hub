# LinkedIn analytics log: Hackathon Hub page

Per-post stats for every post sent from the Hackathon Hub LinkedIn page through Buffer, from the first post (13 Aug 2026) to the last export. Raw data: [`linkedin-post-stats.csv`](linkedin-post-stats.csv), one row per post.

Last export: **29 Dec 2026** (Insights CSV), 84 posts (13 Aug to 28 Dec 2026).

## How to refresh

**From the Buffer connector** (must be signed in to the account that owns the Hackathon Hub organization):

1. In Buffer, call `list_posts` with organization `6a831405c2f6a4bc978574f6`, channel `6a831511ccaf649a67c1a854`, `status: ["sent"]`, `first: 100`, `includeMetrics: true`, sorted by `dueAt` ascending. Save the raw result to a file. Page with `after` once the page has more than 100 posts.
2. From `hackathon-spotlights/`, run `node export-post-stats.js --in=<saved file> --out=../.agents/linkedin-post-stats.csv`.
3. Update the "Last export" line and the snapshot below.

**From a manual export**, when the connector has no access:

1. In Buffer, open Insights, set the range from 13 Aug 2026 to today, export as CSV and unzip it.
2. From `hackathon-spotlights/`, run `node export-post-stats.js --in=<posts.csv> --out=../.agents/linkedin-post-stats.csv --date=<export day>`. It keeps LinkedIn page posts only and merges them into the log.
3. Fill in `format` and `images` for the new posts the script lists: the export has no image data. Then update this file as above.

The script refreshes the CSV each time with Buffer's latest numbers. Git history keeps the older snapshots.

## Columns

- `category`: guessed from the post text by `export-post-stats.js`.
  - `roundup`: the weekly "new hackathons" list.
  - `weekly-spotlight`: the numbered "Hackathon Spotlight #N" posts, with or without "Weekly" in the title.
  - `event-promo`: a single event.
  - `community`: ambassadors, partners and wins.
  - `milestone`: follower counts.
- `roundup_scope`: Europe or the region a roundup covered.
- `format`: `image`, `multi-image` (carousel-style image set) or `video`. `images` is the image count.
- Metrics come from Buffer, which refreshes them daily: `impressions`, `reach`, `reactions`, `comments`, `shares`, `engagementRate` (%). Video posts also carry `views`, `viewers` and `totalTimeWatched`.
- `metrics_updated_at`: the date Buffer last refreshed that row. On some older posts it is weeks old. After a manual export, it is the export date for rows whose numbers changed.

## Read before comparing

- **Engagement rate is not comparable across formats.** Multi-image posts average about 39% while single images average about 6%. LinkedIn likely counts each swipe or image click as an engagement. Compare formats on impressions and reactions, and use engagement rate only within one format.
- Two identical "Four ambassadors" posts went out on 28 Oct. Both are kept, since both are real posts. One has 0 impressions and is missing from the Insights export.
- For the 4 posts from 14 Dec on, `format` is inferred from the LinkedIn URL type, and image counts come from the rendered carousels in the repo. The 28 Dec count is blank because that carousel is not in the repo.
- The 28 Dec post was about a day old at export, so its numbers are still early.

## Snapshot (export of 29 Dec 2026)

Totals: 205,443 impressions, 121,562 reach, 3,374 reactions, 250 comments, 159 shares.

| Category | Posts | Impressions | Avg impressions | Reactions |
|---|---|---|---|---|
| Weekly spotlight | 17 | 66,685 | 3,923 | 794 |
| Roundup | 37 | 57,665 | 1,559 | 923 |
| Community | 12 | 37,675 | 3,140 | 766 |
| Event promo | 15 | 33,598 | 2,240 | 668 |
| Milestone | 3 | 9,820 | 3,273 | 223 |

- **One post drives the spotlight average.** Spotlight #22 (Postman x Anthropic, London, 22 Dec) reached 30,151 impressions, about 15% of the all-time total. Without it, spotlights average about 2,280.
- **Community posts are the most consistent high performers.** They average about 3,140 impressions and hold 3 of the top 4 posts: the 4 Dec win (9,702), the 11 Dec win (6,085) and the TUM.ai 2nd place on 29 Aug (6,049).
- **Pan-Europe roundups reach more people than split regional ones.** They average about 2,560 impressions, against 740 to 1,160 for the regional posts (DACH included).
- **December has the highest average, even without spotlight #22.** Its 9 posts average about 6,940 impressions, or about 4,040 without that post. October had the most posts (30) and the lowest average (about 1,240).

Categories and scopes were corrected in this export: 5 spotlight posts were counted as event promos, and 7 pan-Europe roundups were counted as DACH or Online. Averages by category or scope are not comparable with the 13 Dec snapshot.
