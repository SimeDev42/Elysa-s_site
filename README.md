# elysasecret.com

Website for **Elysa's Secret** — Applied AI research team · Danish national champions.

Static site with zero build step and zero runtime dependencies. All primary copy is authored directly in static HTML for instant loading, search engine indexing, and clean link previews.

## Structure

**Only `public/` is deployed.** Root tooling and documentation never ship to the live domain.

```
public/                 <- deployable website
├── index.html          single-page flagship: hero, proof bar, capabilities, team, work, partner offer, contact
├── nordic-ai-cup.html  case study: Nordic AI Cup 2026 leaderboards & score progressions
├── edth.html           case study: PHAROS autonomous USV swarm (EDTH Copenhagen)
├── hyperbloom.html     case study: Make-a-Ring 3D studio (HyperBloom October)
├── thanks.html         contact form confirmation page
├── styles.css          warm editorial light design system
├── config.js           verified datasets for leaderboards, score curves, and contact config
├── script.js           progressive enhancement (inquiry pre-selection, leaderboard tabs, SVG charts)
└── images/             logo and verified project screenshots

check.js                integrity, SEO, and honesty checker
smoke.js                static HTML + JS behaviour smoke test
shot.js                 headless Chrome visual verification (writes to gitignored shots/)
```

## Verification

Run both verification scripts before shipping:

```sh
node check.js
node smoke.js
```

To capture desktop and mobile screenshots locally:

```sh
node shot.js
```
