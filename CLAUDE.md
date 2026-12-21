# The Brief: rules for updating this site

This repository is a small static news site served by GitHub Pages. The front page shows a headline and a short blurb per story; each story has a sub page with a longer summary and a link to the original source. Everything shown comes from one file, `data/stories.json`. An update means: find new items, add them to that file, check, commit, push.

**The site is public.** Use public sources only. Never put anything here that comes from the owner's notebook, files, email, unpublished work, plans, or personal life. Do not name lab members or collaborators unless they are authors of the public item being covered.

## What the reader wants

The reader is an electrical-engineering PhD student working on analog and mixed-signal integrated circuits for neural interfaces: implantable systems-on-chip, on-chip spike detection, closed-loop and phase-locked neurostimulation, neuromorphic circuits, and low-power analog building blocks. They read this on a phone in spare minutes, the way one reads a news site.

| Section key | What goes in it |
|---|---|
| `papers` | New **primary research** (and meta-analyses) on circuits and systems for neural recording, stimulation, closed-loop neuromodulation, neuromorphic hardware, on-implant computing. No review articles or perspectives. |
| `foundations` | A circuit-technique paper to learn a building block from the bottom up (amplifier, reference, oscillator, ADC, switched-capacitor technique, CORDIC and similar), not necessarily neural, not necessarily new. |
| `industry` | Neural-interface and neuromorphic companies: trials, regulatory decisions, chips and products, funding. |
| `projects` | Newly funded projects: NIH RePORTER, NSF Award Search, DoD CDMRP and similar. |
| `funding` | Open funding calls suited to graduate students and early-career researchers. |
| `events` | Upcoming conferences, workshops and calls for papers, with the deadline. |
| `notes` | Reading notes: an interactive visual on a textbook topic. **Added only when the owner asks for a specific visual.** The scheduled update never adds, edits or removes anything here. |

Where to look: IEEE (JSSC, TBioCAS, TCAS-I/II, SSC-L, ISSCC, VLSI, CICC, BioCAS), Nature Electronics, Nature Biomedical Engineering, Journal of Neural Engineering, PubMed, Google Scholar, arXiv (eess.SP, cs.AR, cs.NE), bioRxiv; NIH RePORTER, NSF Award Search, CDMRP; company newsrooms and reputable trade or general press.

## Each run

1. `git pull --rebase` so the local copy is current.
2. Read `data/stories.json` and note the source addresses already covered. Never add the same source twice.
3. Search for items from roughly the last two weeks. Aim for 3 to 6 new stories, at most 2 in any one section. **Zero is an acceptable result. Never pad** with weak or older items to fill a section.
4. Open every source you intend to cover and read it. If the page cannot be opened, confirm title, authors, venue and date through a metadata record (Crossref, PubMed, the funder's database). If neither works, drop the item.
5. Add the new stories **at the top** of the `stories` list and set the top-level `updated` to today's date.
6. Run `python tools/check.py`. Fix every ERROR. Read the warnings.
7. `git add -A`, commit as `Brief: YYYY-MM-DD (N stories)`, `git push`.
8. Report in a few lines what was added, what was looked at and dropped, and why.

Do not edit `index.html`, `section.html`, `story.html`, `css/` or `js/` during an update unless the owner asks for a design change.

## Guarding against a filter bubble

This matters to the reader as much as the content.

- Vary the search: different venues, different countries and groups, different search engines. Do not let one lab, one company or one journal supply most of a run.
- Each run, try to include one item from outside the usual lane: an adjacent field, a negative or limiting result, a replication, a critical report on a company. Only if a real one exists.
- Prefer the primary source (the paper, the award record, the regulator's notice) over coverage of it. Company releases are claims by the company: say so in `caveats`.
- Report what the source shows, not what its title promises. Say plainly when something is simulation only, bench only, a preprint, a small sample, or self-reported.
- Do not rank by excitement. A dull, solid circuit paper beats a striking headline.
- Do not tune the selection toward conclusions the reader would like. No commentary on politics.

## Writing a story

Write everything in your own words. **Never copy an abstract or sentences from an article or press release**, and do not quote. State only numbers you read in the source, with units.

```json
{
  "id": "2026-12-21-short-slug-of-the-title",
  "date": "2026-12-21",
  "section": "papers",
  "title": "Plain headline, at most 90 characters, no clickbait",
  "blurb": "One or two sentences, at most 220 characters: what it is.",
  "summary": [
    "Paragraph 1: what was done and how.",
    "Paragraph 2: the key numbers with units, and what is new.",
    "Optional paragraph 3."
  ],
  "why": "One or two sentences: why a mixed-signal neural-interface circuit designer would read it.",
  "caveats": "One or two sentences: limits of the evidence.",
  "people": "First author; senior or lead PI, institution  (or the company or agency)",
  "source": {
    "name": "Venue or outlet",
    "type": "Journal paper | Preprint | Conference paper | Company release | News report | Funded award | Funding call | Call for papers",
    "url": "https://doi.org/...  (DOI link preferred for papers)",
    "published": "YYYY-MM-DD  (omit if not known for certain)"
  },
  "tags": ["three", "to five", "lowercase tags"]
}
```

- `id`: the date added, then a slug; lowercase letters, digits and hyphens only; unique. Never change the id of a published story (links and read marks depend on it).
- `date`: the day the story was added, not the publication date.
- `summary`: 120 to 250 words in total.
- `lead: true` may be set on at most one new story per run, the one that should head the front page. Remove `lead` from the previous lead.
- Corrections: if a published story turns out to be wrong, fix it in place and add a last summary paragraph starting `Correction (YYYY-MM-DD):`.

## Reading notes

A note is a story in section `notes` with one extra field, `"demo": "notes/name.html"`. That file is a self-contained page (its own styles and script, light and dark) that is shown inside the story page in place of the cover picture. The page should post its height to the parent (`postMessage({briefHeight: ...})`) so the frame fits. The source is the textbook section the visual explains (`type: "Textbook"`, no `url` needed). Explain in your own words; do not copy figures or text from the book. Label simulated curves as simulated.

## Pictures

Every story gets a generated cover drawing from its section and id, with no work needed. A real picture is optional:

- Preferred: a simple diagram you draw yourself as an SVG file in `img/` (block diagram of the system, the key curve redrawn from numbers stated in the text). Credit: `"Drawn for The Brief"`.
- A figure from the source may be used only if the source's licence clearly allows reuse (for example CC BY); give the credit in the form the licence asks for. Otherwise do not copy figures, photos or logos.
- Add it as `"image": {"src": "img/file.svg", "alt": "what it shows", "credit": "..."}`. `tools/check.py` requires the file to exist and a credit to be present.
