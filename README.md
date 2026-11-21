# Dimpy Rathi — Portfolio

A static, dependency-free site: `index.html`, `styles.css`, `script.js`.

## Preview locally
```bash
cd portfolio
python3 -m http.server 8765
# open http://127.0.0.1:8765
```

## Structure
| Section | Anchor | Notes |
|---|---|---|
| Hero + floating tiles | `#home` | Headline, IMT chip, live IST clock, headshot, captioned tiles |
| 01 KEDGE exchange | `#kedge` | Marseille, Jan–Mar 2026 |
| 02 Sheela Foam | `#sheela` | Drag-to-compare before/after, tier systems, process strip |
| 03 Bric a Brac D2C | `#bric-growth` | Animated 429 → 5,000 and ₹0 → ₹20,000 stats |
| 04 Bric a Brac B2B | `#bric-b2b` | Suspects → Prospects → Decks → Outreach pipeline |
| Case competitions | `#cases` | Carousel: Marico, Zouk, Zydus, Perfetti |
| Off the clock | `#court` | Tennis & badminton |
| About + Résumé | `#about` | Story, experience, education, leadership, résumé download |

Keyboard: **W** work · **C** cases · **A** about · **H** home · **T** toggle theme.

## Assets
- `assets/gen/` — images generated with ChatGPT (Codex image generation) from the screen-grabs in `refs/`. Brief: `notes/image-brief.md`.
- `assets/img/` — real photos (lightly graded), headshots, IMT logo (background removed).
- `assets/Dimpy_Rathi_Resume.pdf` — exported from `resume.html` (Edge headless, A4, one page).
- `assets/decks/` — Marico case deck (linked from the Marico card).

## Re-export the résumé PDF after editing `resume.html`
```bash
"/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" --headless=new --no-pdf-header-footer \
  --virtual-time-budget=8000 --print-to-pdf="$PWD/assets/Dimpy_Rathi_Resume.pdf" "file://$PWD/resume.html"
```

## Deploy
Any static host works (Vercel, Netlify, GitHub Pages): upload the `portfolio/` folder.
`refs/`, `refs2/`, `refs3/`, `notes/`, `_v1/` and `originals/` are working files. Do not publish them; `originals/` holds full decks and the CV.
