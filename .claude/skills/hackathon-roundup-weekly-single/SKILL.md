---
name: hackathon-roundup-weekly-single
description: "Build one single-image LinkedIn visual (1350x1350, rendered to PNG) per calendar week for one country, from a pasted hackathonhub.eu event list (title, organizer, blurb, start date, city, URL). Use when the user pastes a country event list and asks for a carousel/visual per week, 'une image par semaine', or a single-image France/country weekly. Splits by week, enriches each event from its page, picks the single-slide layout by event count, builds, strips the footer, renders PNGs, publishes review artifacts and writes post.md. For a raw region roundup paste (bold-unicode blocks), use hackathon-roundup-parse and hackathon-roundup-pipeline instead."
metadata:
  version: 1.0.0
---

# Weekly single-image visuals for one country

LinkedIn displays multi-image posts badly, so the preferred format for these weekly country visuals is **one image per week**, not a multi-slide carousel. First built for France, November 2026 (`hackathon-spotlights/weekly-roundup-2026-10-26/france-<week-start>/`).

## Input

A pasted table from hackathonhub.eu: one row per event with href, type, language, title, organizer, blurb, start date, `City, CC`. No tags, prices or end dates; those come from each event page.

## Steps

1. **Split by week.** Monday to Sunday, by start date. One folder per week: `hackathon-spotlights/weekly-roundup-<published-since-date>/<country>-<monday YYYY-MM-DD>/`. `<published-since-date>` is the "published since" date of the roundup these events belong to (ask if unknown).
2. **Dedupe and exclude.** Drop rows that look like duplicates (e.g. type `challenge` with another event's city). Flag them in the reply. Drop any event the user says no longer takes participants.
3. **Enrich.** For each event not already in a parsed `data.js`, WebFetch its hackathonhub.eu page in parallel and extract end date, topic tags, prize and perks. Reuse existing `data.js` data for events already parsed. Ask the page for "not listed" explicitly, so missing fields stay empty rather than guessed.
4. **Convert tags** from site slugs to the long-form names used in `data.js`:

   | Slug | Long form |
   |---|---|
   | ai | Artificial Intelligence (AI) |
   | data-science | Data Science & Analytics |
   | neurotech | NeuroTech / Neuroinformatics |
   | healthtech | HealthTech / Digital Health |
   | climatetech / sustainability / smart-cities / open-source / social-impact / cybersecurity / fintech / web3 / blockchain | ClimateTech / Sustainability / Smart Cities / Open Source / Social Impact / Cybersecurity / FinTech / Web3 / Blockchain |
   | developer-tools | Developer Tools / DX |
   | spacetech | SpaceTech / Aerospace |
   | devops-cloud | DevOps & Cloud Computing |
   | defense-security | Defense & Security Tech |
   | robotics | Robotics & Autonomous Systems |
   | digital-humanities | Digital Humanities |
   | reproducible-research | Reproducible Research |
   | energy | Energy Systems |
   | foodtech | FoodTech / AgriTech |
   | women-in-tech | Women in Tech / Diversity |

   Tags that are only format labels (French, hackathon, onsite, open) are not topic tags; drop them. A slug not in this table: check earlier `data.js` files for the long form before inventing one.
5. **Write `data.js`** per week (shape in `hackathon-roundup-parse`): one region named after the country, one country entry. Add `period: "from 2 to 8 Nov"` so the cover says that instead of "this week". `week` stays `SINCE <published-since date>`. Date ranges with a plain hyphen. A `price` only when the page lists a prize with a currency. Perks: `✈️ Travel` for travel reimbursement, `🏨 Stay` for accommodation; skip perks the page doesn't state as such.
6. **Pick the single-slide layout by event count** (tested on 1350x1350):
   - 4 to 5 events: `--single=b` (giant count + one card per event). 6 events overflow it.
   - 6 to 9 events: `--single=d` (compact headline, two-column cards). Tested with 6 and 9; the 6-event slide leaves a large empty gap under the title.
   - More than 9: untested. Build `d`, view the PNG, and report if it overflows.
   - Never fall back to a multi-slide carousel unless the user asks.
   ```
   cd hackathon-spotlights
   node build-new-roundup.js --data=<dir>/data.js --single=<b|d> --out=<dir>/carousel-single-<b|d>.html
   ```
7. **Strip the footer.** The line "→ ALL EVENTS + FILTER · LINK IN COMMENTS" is hardcoded in `build-new-roundup.js` (three places). The user does not want it on these images. Remove it from the generated HTML, not from the shared script:
   ```
   node -e "const fs=require('fs');const f=process.argv[1];let h=fs.readFileSync(f,'utf8');h=h.replace(/<div class=\"foot-mono\" style=\"[^\"]*\">→ ALL EVENTS \+ FILTER · LINK IN COMMENTS<\/div>/g,'');fs.writeFileSync(f,h)" <dir>/carousel-single-<b|d>.html
   ```
   Redo this after every rebuild.
8. **Render** and look at the image before reporting:
   ```
   node render-pngs.js --html=<dir>/carousel-single-<b|d>.html --outdir=<dir>
   ```
   Produces `00-<country>.png` (2700x2700). Open each PNG and check nothing is clipped at the bottom edge and no card is cut off. Delete any old multi-slide PNGs in the folder.
9. **Publish** one review artifact per week (icon `europe`), republishing to the same URL on later edits.
10. **Text post.** Use `hackathon-roundup-format-full` rules for `post.md` per week. Single-country specifics: title `N new hackathons in <Country> · published since <date>, 00:00`, region header with the flag and count, and skip the country sub-header (it would repeat the region header). No first-comment block: the roundup links filter on publication date, which does not match a per-event-week split. Hashtags `#hackathon #innovation #startups #students`.

## Report in chat

Per-week counts and artifact links, flagged duplicates, long date spans (e.g. an event running most of a month), events with no tags, and tag long forms you had to invent.

## Organizer LinkedIn pages (when asked)

hackathonhub.eu pages never link the organizer's LinkedIn (the only LinkedIn link is Hackathon Hub's own). Better sources: the organizer's registration site (footer social icons) and the Luma event page (hosts section). Web search rarely returns LinkedIn URLs. Report only URLs seen on a page; never guess.

## Do not touch

- `build-new-roundup.js`/`render-pngs.js` per run. They are shared; the footer is stripped from the generated HTML instead.
- Event titles, dates and tags beyond the normalizations above.
