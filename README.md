# Company Bingo ☕

A light-hearted bingo game to play along during the company "breakfast" all-hands. It's a
bit of fun to keep everyone engaged while we catch up on company news together — spot the
familiar topics and moments as they come up, and mark them off your card.

## What it does

- Generates a random 5×5 bingo card from a friendly list of all-hands moments and topics.
- The center is a free space, pre-marked.
- Tap/click a cell to mark it. Completing any row, column, or diagonal triggers a BINGO
  celebration; the full card gets its own shout-out.
- Your card and progress are saved in the browser (`localStorage`), so a refresh during
  the meeting won't lose your marks.
- **New card** button reshuffles for a fresh game.

It's a fully static, solo/local game — every player gets their own card in their own
browser. No accounts, no backend, no shared state.

## Run it

Just open `index.html` in any modern browser — no build step, no server, no dependencies.

```
open index.html        # macOS
```

## Deploy it

It's three static files (`index.html`, `styles.css`, `script.js`). Host them anywhere:

- **GitHub Pages:** push to a repo, enable Pages on the default branch (root).
- **Netlify / Vercel / Cloudflare Pages:** drag-and-drop the folder, or point at the repo.
- **Any static host / S3 bucket:** upload the three files.

## Customize the squares

Edit the `PHRASES` array near the top of `script.js`. Any ~25+ entries work (24 fill the
card around the free space). Keep them friendly and in good fun — the goal is to make the
meeting more enjoyable for everyone.
