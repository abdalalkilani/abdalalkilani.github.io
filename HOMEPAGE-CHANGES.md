# Homepage v3 — review notes

This draft is built directly on your **2 November 2026 Archive(1).zip**.

## What changed
- Updated the homepage hero, keeping the light blue / clean typography and linking directly to your unchanged interactive playground.
- Added a compact **Latest updates** strip and a full **News & activities** timeline grouped by year.
- Broadened the timeline to include a poster presentation at **Bernstein** (news only, not a featured achievement), work-group leadership at **CapoCaccia**, SNUFA 2025, and the two separately named **ACNEI** teaching engagements.
- Kept **Sussex out**, as requested.
- Improved the Research section with direct Paper / Code / Dataset links, a Noisy SHD project card and an optional new co-authored paper.
- Gave the About and Engineering text more context without turning the homepage into a full CV.
- Did NOT edit playground.html, playground.js, playground.css, style.css, lab-assets, or your other original files.

## Approval check before publishing
A new arXiv preprint dated 30 October 2026 names **AbdelQader AlKilany** as a co-author:
**Input-dependent Neuromodulation Enhances Mixed-Signal Neuromorphic Hardware**.
https://arxiv.org/abs/2610.41265

I included it in News, Latest, and a secondary research card **provisionally**, because the author match is exact and it is publicly accessible. Confirm that you want to feature this collaborative work and that you agree with the wording. To omit it, remove its entries from the three locations in `index.html`.

Bernstein is in the News section only, as an optional lower-priority academic activity; no poster title or exact day was invented.

News entries use only dates verified publicly or provided by you; entries where the exact day isn't clear use a month or a year.

## Updating News in future
Open `index.html`, search for `<section class="section news-section"`, then copy/paste a `<li class="news-entry"> ... </li>` item within the correct `<ol class="news-list">` year group. Use `datetime="YYYY-MM-DD"` for known days, `YYYY-MM` for known months, and `YYYY` when only the year is known. Most recent entries should appear first.

The short `The latest` strip near the top is separate from the full timeline. Update those three `<a class="now-item">` entries whenever a newer milestone arrives.

## Running
Open `index.html` (works without a build step) or run `python3 -m http.server 8000` in this directory and visit `http://localhost:8000/`.

## Publishing
Copy the site files into your `abdalalkilani.github.io` repository and commit once you've reviewed the content. This archive is a local draft; the live site was not changed.
