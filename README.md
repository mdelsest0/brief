# The Brief

A personal research-news page: headlines and short blurbs on the front page, a longer summary and a link to the original on each story page. Static files only, served by GitHub Pages; there is no build step.

- `data/stories.json`: every story on the site. Adding a story here is all it takes to publish one.
- `index.html`, `section.html`, `story.html`, `css/`, `js/`: the pages.
- `img/`: optional pictures for stories.
- `tools/check.py`: run `python tools/check.py` before committing.
- `CLAUDE.md`: the editorial rules and the story format, read by the assistant that updates the site.

Preview on this computer: run `python -m http.server 8137` in this folder and open <http://localhost:8137/>.
