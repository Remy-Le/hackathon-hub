# Weekly roundup runbook

How to go from one raw "New hackathons in Europe" paste to a scheduled LinkedIn post with its carousel. This is the order of operations. The rules for each step live in the skills under `.claude/skills/`, and this file links to them without restating them.

Usual trigger: the user pastes the weekly raw roundup and types `/hackathon-roundup-pipeline whole europe` (or names one region). Then, one step at a time: "Render PNGs", "Make text posts", "Schedule it". Each step waits for the user's go-ahead, because the user reviews the output before the next one starts.

## 0. Before starting

- The working folder is `hackathon-spotlights/weekly-roundup-<YYYY-MM-DD>/`, dated to the **"published since" date in the paste's header**, not today's date.
- **Whole Europe** (the usual weekly run): one multi-region `data.js` at the folder root, and every output sits next to it. **One region**: everything goes in `weekly-roundup-<date>/<region-slug>/` (slug rule in `hackathon-roundup-parse`).
- Playwright and Chromium need to be installed once (`npm install` in `hackathon-spotlights/`, then `npx playwright install chromium`).
- Never edit the shared scripts (`build-new-roundup.js`, `render-pngs.js`, `render-posts.js`, `check-carousel.js`) to make one week work. They read everything from `data.js` and CLI args. If a rule has to change, change the skill first, then the script, and commit that separately from the week's content.

## 1. Parse → `data.js`

Skill: `hackathon-roundup-parse`. Hand-write `data.js` from the paste: long-form tags verbatim, English city names, plain-hyphen date ranges, `US$` for dollars. Copy the shape and tag constants from the previous week's `data.js`.

Then run its fidelity QA in chat:
- Each region's `(N)` count matches the events actually parsed.
- Dates, cities, prices and tags match the paste.
- Flag anything odd without fixing it: a price with no currency, a country in an unexpected region, a long date span.

**Keep the paste's region grouping** even where the parse skill's own rule disagrees (for example, Türkiye listed under Central & Eastern Europe), so the counts still match the header. Flag it and let the user decide.

Check that every country code is in the `FLAGS` base set in `weekly-roundup-layouts.html`. If one is missing, fetch the real SVG (see "Flags" in `hackathon-roundup-pipeline`) and add it under `extraFlags`. Never hand-draw a flag.

## 2. Carousel → review artifact

Skill: `hackathon-roundup-pipeline`.

```
cd hackathon-spotlights
node build-new-roundup.js --data=weekly-roundup-<date>/data.js --out=weekly-roundup-<date>/carousel.html
node check-carousel.js --html=weekly-roundup-<date>/carousel.html
```

- A single region with 4 events or fewer uses `--single=b` and `carousel-single-b.html` instead.
- `check-carousel.js` must print `PASS`. That means the slide-name count matches the card count and no slide body overflows. Also read each slide's last lines for a country header left alone at the bottom of a slide.
- Publish the HTML as a **new** artifact. When fixing data afterwards, re-publish to the same artifact so the URL stays. Then send the Stage 3 QA report in chat.
- **Footer:** the "→ ALL EVENTS + FILTER" footer stays on roundup carousels. It is only stripped for the France weekly single images (`hackathon-roundup-weekly-single`).

When the user corrects a fact (for example, "NextGen = euros"):
1. Fix `data.js`.
2. Rebuild the carousel.
3. Re-publish the artifact.
4. Re-render anything already rendered from that data (PNGs, posts).

Never patch the generated HTML or `post*.md` files by hand.

## 3. PNGs

Only after the user has reviewed the artifact:

```
node render-pngs.js --html=weekly-roundup-<date>/carousel.html --outdir=weekly-roundup-<date>
```

This writes 2700×2700 PNGs named from `window.__slideNames` (`00-cover.png`, `01-dach-1.png`, …). Open the cover PNG to check it.

## 4. Text posts

The rules are in skills `hackathon-roundup-format-full`, `-format-compact` and `-format-regions`. `render-posts.js` implements them, so use the script and don't lay the text out by hand:

```
node render-posts.js --data=weekly-roundup-<date>/data.js
```

It writes into the `data.js` folder:

| File | What it is |
|---|---|
| `post.md` | Full post (bold headers, long-form tags), with a "First comment" record at the bottom |
| `post-compact.md` | Places, dates and chips only. This is normally what gets posted |
| `post-compact-single.md` | Only written when `post-compact.md` exceeds 2,900 UTF-16 units: as many events as fit, then "+N more hackathons in the carousel." |
| `post-regions.md` | Region and country counts only. Internal, never posted |
| `first-comment.txt` | Filter links for the LinkedIn first comment, at most 1,250 characters |
| `top10-post.txt` | **The short "top 10" post. This is what gets posted for the whole-Europe weekly** |
| `top10-comment.txt` | The top 10 post's first comment: the main link, plus one link per region with that region's full country list |
| `post-top10.md` | Both of the above, for the record |

Its output prints the lengths. LinkedIn counts UTF-16 units, so bold letters and flags count double.

**Top 10 ranking** (in `render-posts.js`, checked against the 2026-11-09 and 2026-11-16 posts):
1. Prize converted to EUR, highest first. CHF 2,000 ranks above €2,000.
2. Then the earliest start date.
3. Then the order in `data.js`.

Events that have already started by posting day (the Monday after the published-since week) are left out, and so are repeated titles. The headline gives the top prize as "up to €10k prize". The list is mechanical, so read it before scheduling. If one organizer takes several slots (for example, three ETHERLAKEN editions), tell the user and let them decide whether to swap any out. The 3-picks format (`hackathon-roundup-format-picks`) is separate and made only when asked.

## 5. Schedule on Buffer

Skill: `hackathon-roundup-schedule`. Which text to post:
- **Whole-Europe weekly (the default):** post `top10-post.txt`, with `top10-comment.txt` as the first comment. The full list stays in the carousel images.
- **A single region, or when the user asks for the full list:** use the fallback order below, with `first-comment.txt` as the first comment.
  1. `post.md` with the bold stripped, if that is 2,900 units or less.
  2. Otherwise `post-compact.md`.
  3. Otherwise `post-compact-single.md`.

| | |
|---|---|
| Buffer organization | "My Organization", owned by support@hackathon-hub.de, id `6a831405c2f6a4bc978574f6`. Not the other organization on the account. |
| LinkedIn channel | "Hackathon Hub" page, id `6a831511ccaf649a67c1a854` |
| Usual slot | **Monday 10:00 Europe/Paris**: `mode: customScheduled`, `dueAt` with the Paris offset (+01:00 in winter, +02:00 in summer), `schedulingType: automatic` |
| Carousel images | The Buffer MCP cannot upload local files. Schedule the text and first comment, then **the user drags the PNGs into the post in the Buffer app before it goes out**. Say this clearly in the reply: a text-only post publishes if they forget. |

Ask before scheduling when the user hasn't given a time, or hasn't said how the images will be attached. A scheduled post goes out automatically.

## 6. Commit

When the user asks, use the `commit-pr` skill. Earlier weeks used:
- branch `content/weekly-roundup-<date>`
- commit message `content(weekly-roundup-<date>): add pan-Europe data, carousel and posts`
- a PR into `main`

Commit `data.js`, `carousel.html`, the PNGs, the `post*.md` files and `first-comment.txt`. Changes to the scripts or skills go in their own commit.

## Checklist

- [ ] Folder dated to the "published since" date
- [ ] `data.js` parsed and QA'd; odd items flagged to the user
- [ ] Carousel built, `check-carousel.js` PASS, artifact published, QA report sent
- [ ] PNGs rendered after the user's review; cover checked
- [ ] `render-posts.js` run after the last `data.js` change
- [ ] Top 10 read through (organizer repeats flagged)
- [ ] Buffer post scheduled in the right organization and channel with the top 10 text and its first comment; user told to add the PNGs
- [ ] Committed only when asked
