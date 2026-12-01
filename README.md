# graphic-design

**A Claude Code plugin that turns Claude into a graphic designer.** Install it (or clone this repo) in [Claude Code](https://claude.com/claude-code), ask for a poster, flyer, social post, logo, brand identity or deck, and Claude designs it, renders it to PNG or print-ready PDF, checks the render for mistakes and saves the files in `projects/` in your current folder.

It comes with a library of **18 poster styles**, all built from the same few free, public-domain photos:

![The 18 styles in the library](.claude/skills/html-graphics/styles/catalog.jpg)

## Quick start

You need [Claude Code](https://claude.com/claude-code), Node.js 18+ and Python 3.10+.

### Option A: install as a plugin (works in any folder)

In a terminal:

```bash
claude plugin marketplace add Ledsav/graphic-design
claude plugin install graphic-design@ledsav
```

Or inside Claude Code: `/plugin marketplace add Ledsav/graphic-design`, then `/plugin install graphic-design@ledsav`.

Then start (or restart) Claude Code in any folder and ask for a design. The design skills are available in every project. The first time Claude renders something it installs the renderer's Node packages and Chromium into the plugin folder (and the Python packages if they're missing), and tells you before it does. To update later: `claude plugin marketplace update ledsav`, then `claude plugin update graphic-design@ledsav`.

The first command downloads about 40 MB (mostly fonts and the style library's sample images), so give it half a minute. On a very slow connection it can hit Claude Code's git timeout: raise it with `CLAUDE_CODE_PLUGIN_GIT_TIMEOUT_MS=300000`.

### Option B: clone the repo

```bash
git clone https://github.com/Ledsav/graphic-design.git
cd graphic-design

npm install                         # renderer and lettering tool
npx playwright install chromium     # headless browser that renders the designs
pip install -r requirements.txt     # image treatments and PDF export

claude                              # start Claude Code in this folder
```

Then ask in plain words:

- "Show me the styles you have." (Claude sends the catalog above.)
- "Make a riso-style poster for a techno night on 14 March at Unit 9, 4:5 for Instagram."
- "Design a logo for Ember, an artisan coffee roaster. Give me three directions first."
- "Make an A3 gig poster for a jazz night, print-ready with bleed and crop marks."
- "Instagram carousel (5 slides) announcing our spring collection."

Claude loads the `design-studio` skill, picks the right skill for the job, proposes a direction, builds the piece, renders it, looks at the render, fixes what's off and gives you the files.

## How it works

| Part | What it does |
|---|---|
| `design-studio` skill | Tells Claude to work like a senior designer: which skill fits which job, the process (brief, direction, make, look, deliver) and a critique checklist it runs before handing anything over. |
| `.claude/skills/` | The skills Claude loads when a job needs them (table below). `.claude-plugin/` makes the same folder installable as a plugin; `CLAUDE.md` points a clone at `design-studio`. |
| `html-graphics` | The core skill. Designs are HTML/CSS artboards rendered with headless Chromium. The renderer flags fallback fonts, faux bold, clipped or overlapping text and blurry images. |
| Style library | 18 styles in `.claude/skills/html-graphics/styles/`, each with a spec (`style.md`), CSS tokens, an example poster and a `preview.jpg`. |
| `projects/` | Your finished work, one folder per job: brief, sources and `export/`. Git-ignored, so your work never ends up in this repo. |

### The 18 styles

Art Deco · Art Nouveau · Bauhaus constructivist · Brutalist · Collage scrapbook · Editorial cover with depth · Halftone punk · Illustrated screen-print · Neon horror · Photocopy zine · Poster graphic (Pinterest/Behance) · Psychedelic 60s · Rave acid · Retro 70s · Riso two-ink · Sticker cut-out · Swiss International · Y2K chrome

Ask "show me the Art Deco style" to get one preview. To add your own house style, copy a style folder and follow the format in [`styles/README.md`](.claude/skills/html-graphics/styles/README.md); every piece for that brand then stays consistent.

### Skills

| Skill | What it does | Source |
|---|---|---|
| `design-studio` | Start here: routes each job to the right skill and sets the process and critique checklist. | This repo |
| `html-graphics` | Posters, flyers, covers, social posts and ads in HTML/CSS, rendered to exact PNG/JPEG/PDF. Includes the checking renderer, a lettering tool for drawn titles (warps, drips, extrusion, hand-lettered bounce), image treatments (halftone, photocopy, riso, duotone, cut-outs, torn paper, textures), composition guides and the style library. | This repo |
| `print-production` | Prepress: canvas size with bleed, preflight (PPI, colour mode), CMYK conversion, press PDF with crop marks. | This repo |
| `canvas-design` | Art prints and abstract pieces as PNG/PDF. Ships 29 open-licence (OFL) font families. | Anthropic |
| `algorithmic-art` | Generative art in p5.js: flow fields, particles, patterns, textures. | Anthropic |
| `theme-factory` | 10 colour and type themes, plus custom ones, applied across decks, docs and pages. | Anthropic |
| `frontend-design` | Web and landing-page design that avoids the templated "AI look". | Anthropic |
| `slack-gif-creator` | Animated GIFs, stickers and emoji. | Anthropic |
| `design` | Logos (55 styles), corporate identity (50 deliverables), icons, social images, banners. Optional AI image generation. | ui-ux-pro-max |
| `brand` | Brand identity, voice, messaging, guidelines, logo usage rules. | ui-ux-pro-max |
| `banner-design` | Social covers, ad banners, website heroes and print banners at exact platform sizes. | ui-ux-pro-max |
| `design-system` | Turns a brand into primitive, semantic and component design tokens. | ui-ux-pro-max |
| `slides` | HTML presentations with layout patterns and copywriting formulas. | ui-ux-pro-max |
| `ui-ux-pro-max` | Offline search: 192 palettes, 74 font pairings, 79 styles, UX rules. | ui-ux-pro-max |

## Using the tools without Claude

```bash
# Render an HTML design to PNG (--pdf adds a vector PDF, --scale 2 renders at retina size)
npm run render -- projects/my-poster/poster.html

# Image treatments: halftone, photocopy, duotone, riso, cutout, outline, torn, contour, texture
python .claude/skills/html-graphics/scripts/treat.py halftone photo.jpg -o photo-halftone.png --width 2160

# Re-render every style preview and rebuild catalog.jpg
python .claude/skills/html-graphics/scripts/previews.py
```

## Optional extras

- **AI-generated logos, mockups and icons** in the `design` skill: set `GEMINI_API_KEY` (or `MUAPI_API_KEY` / `ATLASCLOUD_API_KEY`) in your environment or in `~/.claude/.env`, and `pip install google-genai`. Without a key, Claude draws logos and icons as SVG by hand, and everything else works offline.
- **Cleaner cut-outs** (subject on a transparent background): `pip install rembg onnxruntime`.

## Credits and licences

- Sample photos are public domain or CC0, from [scikit-image](https://scikit-image.org)'s sample data: see [`styles/_shared/CREDITS.md`](.claude/skills/html-graphics/styles/_shared/CREDITS.md).
- Anthropic skills: [anthropics/skills](https://github.com/anthropics/skills) at `dbd4588f`, Apache-2.0.
- ui-ux-pro-max skills: [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) at `28b3b8de`, MIT.
- Each vendored skill is an unmodified copy of upstream with its `LICENSE.txt` in its folder.

## For maintainers

Left out on purpose:
- Anthropic's `brand-guidelines`, which applies Anthropic's own brand.
- The `ui-styling` skill, which is shadcn/Tailwind code rather than graphic design.
- [pbakaus/impeccable](https://github.com/pbakaus/impeccable), which is excellent for product UI but downloads a native engine binary. Install it as a plugin if you do a lot of interface work.

To update a vendored skill, re-copy its folder from upstream at a newer commit and update the commit hash above. For the ui-ux-pro-max skills, keep the `LICENSE.txt` that was added to each folder.

---

Made by [Alberto Valdes Rey](https://www.albertovaldesrey.com).
