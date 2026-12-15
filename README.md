# Rest&Raw Resort

A responsive website for **Rest&Raw Resort**, a fictional high-end island resort world developed as an Unreal Engine 5.7.4 creative project by HUANG Yifei and ZHAO Xuehan.

> This is not a real or bookable hotel. The site states this clearly in the announcement bar, hero context, credits, metadata and footer.

## Local preview

Serve the repository over HTTP (the Journal loads from JSON and will not load correctly from a `file://` URL):

```bash
npx serve .
```

Then open the local URL printed by the command.

## Add a Journal entry

Journal content lives in [`content/news.json`](content/news.json). Add a new object at the start of the array:

```json
{
  "id": "short-unique-id",
  "date": "2026-10-28",
  "dateLabel": "28 October 2026",
  "status": "completed",
  "eyebrow": "Short category",
  "title": "Entry title",
  "summary": "A concise, factual update.",
  "tags": ["Tag one", "Tag two"]
}
```

- Use `completed`, `in-progress` or `planned` for `status`.
- If the real date is unknown, set `date` to `null` and use an honest label such as `Date not recorded`.
- Commit and push to `main`; the GitHub Pages workflow deploys the update automatically.

## Published documents

- `assets/documents/restraw-level-design-2026.pdf`: the team's original 35-page Canva-exported Level Design presentation, published in the Journal on 16 November 2026. The original PDF is hosted locally so visitors do not need a Canva login. Its publication date does not imply the date of production.
- Journal entries can include `href` for a linked title and optional `hrefLabel` for an explicit document link beneath the summary.

## Visual sources

- `assets/hero-resort.png`: original AI-generated concept visualization created for this site.
- `assets/concept-island.png` and `assets/concept-dining.png`: exports from the team's `Omakase_Store` FigJam board, presented as project concept references rather than real photography or construction documents.
- `assets/rr-mark.svg`: original editable vector monogram created for Rest&Raw Resort.

## Deployment

The workflow in `.github/workflows/pages.yml` deploys the repository root to GitHub Pages and requests first-run Pages enablement. If repository policy blocks automatic enablement, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**, then re-run the workflow.

## December development record

`development-december-2026.html` records 10–12 December work and its verification limits. Eight unaltered user-supplied process photographs from the development conversation are stored in `assets/devlog-2026-12/`; captions mark unfinished Blueprint wiring and early fish placement. The final physics result is a written creator confirmation, not a new runtime photograph.

The 12 December update incorporates the 11 December evening popup test and camera investigation, plus HUANG Yifei’s direct update that Leo is producing opening and transition animations in Blender. The December journal now includes the follow-up results for the counter and Quest 3 tracking.

## Final project · 13 December 2026

[Final showcase](final.html) covers the 12–13 December gameplay, kitchen and film milestones. Its expandable figures link to five original Blueprint screenshots. The earlier journal and November report preserve the status on their publication dates.

[Original web edition](presentation.html) is a self-contained 35-slide web edition using local media and the site fonts. Pages 14, 16, 24 and 34 use development captures, location studies and model previews in place of the editable deck’s open media slots. Arrow keys, the page selector and URL fragments such as #p18 support navigation.

The WebP previews in assets/final are derived from the team’s Level Design presentation and project model renders, including the Free Stylized Whales asset. The opening MP4, project sources and installable build are not part of the public site.

## Final playtest and presentation · 15 December 2026

- [Playtest](playtest.html) records the grip, fish, controls and packaging tests. The three images in `assets/playtest/` are Unreal D3D12 game captures. Forward movement can still drift right on Quest 3.
- [37-page presentation](slides.html) uses locally hosted Canva page previews and readable text. The motion and sound link opens the Canva viewer. The 35-slide web edition and the November PDF remain separate.
- Journal filters hide empty categories. The original entry dates are retained when results are updated.
