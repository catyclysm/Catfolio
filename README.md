# Catfolio

Catherine Yang's portfolio: a light, type-led single page with in-site animations and cursor interactions. Plain HTML/CSS/JS, no build step, no libraries.

## Layout
- `site/index.html` — home: hero, intro with lanyard, featured work, experience, contact.
- `site/about.html` — About page (linked from the nav and the "More About Me" button): story beside a pile of polaroids (drag to move, click to zoom, mouse tilts), "Path to UX" timeline. Polaroid photos/captions and timeline entries are placeholders; put an `<img>` inside each `.polaroid__photo`, and swap each `.path__img` div for an `<img>`.
- `site/insomniac.html` — Insomniac case study, written up with before/after captures in `site/assets/insomniac/` (stills and screen recordings of insomniac.com and the redesign).
- `site/lsac.html` — LSAC case study, with captures in `site/assets/lsac/`. The "before" recording and stills come from a screen recording of the real LSAC account; the name and account number in its header are blurred, and it is cut before the page that lists schools.
- `site/style.css`, `site/main.js` — shared by all pages.
- `site/assets/` — prepared images (see below). `work-*.jpg` are screenshots of the live project sites.
- `blender/` — the earlier 3D character pipeline. The site no longer uses it (`site/assets/cat.glb` is unreferenced and can be deleted).

## Hero words
| Word | Behaviour | Assets |
| --- | --- | --- |
| Creativity | Hard cuts between five cut-outs in one box; faster on hover | `creativity-1,2,3,5.jpg`, `creativity-4.png` |
| Curiosity | Shown blurred; over it the cursor becomes a magnifying glass whose lens shows the word in sharp focus | `curiosity-hi.png`, `magnifier.png` |
| Research | The eye blinks once every few seconds (and on hover/click) | `research-sprite.png` (9 frames in a row) |
| Design | Live text on a construction grid; guides are measured from the letters, a crosshair follows the cursor | none (SVG) |

## Intro
The word "box" in the headline is a 12-frame sprite (`box-sprite.png`): it opens into the word, holds about 2.4 s, folds back into a cardboard box, and repeats while on screen.

## Lanyard
The badge hangs from a Verlet-simulated strap drawn on a canvas (`main.js`, "lanyard" block); the D-ring and clasp are an inline SVG in the badge. Drag to swing, click (or Enter/Space) to flip. Tunables are at the top of that block: `GRAVITY`, `DAMP`, `SEG`, `STRAP`.

## Featured work
Each card's ribbon text comes from `data-ribbon` on `.ribbon__track`. Insomniac is "6 min read" (about 1,350 words); LSAC is "4 min read" (about 860 words).

## Placeholders still to fill in
Polaroid captions (currently blank), a photo for the 2025 timeline step, the résumé link in the footer. About-page photos live in `site/assets/about/`.

## Run locally
```bash
cd site && python3 -m http.server 5174
```
