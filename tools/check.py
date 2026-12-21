"""Check data/stories.json before publishing. Exit code 0 = safe to commit, 1 = fix first.

Run from the repository root:   python tools/check.py
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(ROOT, "data", "stories.json")
SECTIONS = {"papers", "foundations", "industry", "projects", "funding", "events", "notes"}
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
ID = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
LIMITS = {"title": 110, "blurb": 240}


def words(paras):
    return sum(len(p.split()) for p in paras)


def main():
    errors, warnings = [], []
    try:
        with open(PATH, encoding="utf-8") as f:
            data = json.load(f)
    except Exception as e:  # broken JSON is the most likely failure
        print("ERROR: data/stories.json is not valid JSON:", e)
        return 1

    if not DATE.match(str(data.get("updated", ""))):
        errors.append('top level "updated" must be YYYY-MM-DD')
    stories = data.get("stories")
    if not isinstance(stories, list):
        print('ERROR: top level "stories" must be a list')
        return 1

    ids, urls = set(), set()
    for n, s in enumerate(stories):
        tag = "story %d (%s)" % (n, s.get("id", "no id") if isinstance(s, dict) else "not an object")
        if not isinstance(s, dict):
            errors.append(tag + ": must be an object")
            continue
        sid = str(s.get("id", ""))
        if not ID.match(sid):
            errors.append(tag + ': "id" must be lowercase words joined by hyphens')
        if sid in ids:
            errors.append(tag + ": duplicate id")
        ids.add(sid)
        if s.get("section") not in SECTIONS:
            errors.append(tag + ': "section" must be one of ' + ", ".join(sorted(SECTIONS)))
        if not DATE.match(str(s.get("date", ""))):
            errors.append(tag + ': "date" must be YYYY-MM-DD')
        for key, limit in LIMITS.items():
            v = s.get(key)
            if not isinstance(v, str) or not v.strip():
                errors.append(tag + ': "%s" is missing' % key)
            elif len(v) > limit:
                errors.append(tag + ': "%s" is %d characters (limit %d)' % (key, len(v), limit))
        summary = s.get("summary")
        if not (isinstance(summary, list) and summary and all(isinstance(p, str) and p.strip() for p in summary)):
            errors.append(tag + ': "summary" must be a list of paragraphs')
        else:
            w = words(summary)
            if w < 80:
                warnings.append(tag + ": summary is short (%d words)" % w)
            if w > 320:
                warnings.append(tag + ": summary is long (%d words)" % w)
        for key in ("why", "caveats"):
            if not isinstance(s.get(key), str) or not s.get(key).strip():
                warnings.append(tag + ': "%s" is empty' % key)
        src = s.get("source")
        if not isinstance(src, dict):
            errors.append(tag + ': "source" is missing')
        else:
            url = str(src.get("url", ""))
            is_note = s.get("section") == "notes"  # a note may cite a textbook, which has no address
            if not (is_note and not url) and not re.match(r"^https?://\S+$", url):
                errors.append(tag + ': "source.url" must be a full http(s) address')
            if url and url in urls:
                errors.append(tag + ": the same source.url is already used by another story")
            urls.add(url)
            if not str(src.get("name", "")).strip():
                errors.append(tag + ': "source.name" is missing')
            if src.get("published") and not DATE.match(str(src["published"])):
                errors.append(tag + ': "source.published" must be YYYY-MM-DD')
        demo = s.get("demo")
        if demo is not None:
            if not re.match(r"^notes/[\w\-]+\.html$", str(demo)):
                errors.append(tag + ': "demo" must be a file like notes/name.html')
            elif not os.path.isfile(os.path.join(ROOT, *str(demo).split("/"))):
                errors.append(tag + ": demo file %s does not exist" % demo)
        img = s.get("image")
        if img is not None:
            path = str(img.get("src", "")) if isinstance(img, dict) else ""
            if not re.match(r"^img/[\w.\-/]+$", path) or ".." in path:
                errors.append(tag + ': "image.src" must be a file under img/')
            elif not os.path.isfile(os.path.join(ROOT, *path.split("/"))):
                errors.append(tag + ": image file %s does not exist" % path)
            elif not str(img.get("credit", "")).strip():
                errors.append(tag + ': "image.credit" is required when a picture is used')
        if "tags" in s and not (isinstance(s["tags"], list) and all(isinstance(t, str) for t in s["tags"])):
            errors.append(tag + ': "tags" must be a list of strings')

    for w in warnings:
        print("warning:", w)
    for e in errors:
        print("ERROR:", e)
    print("%d stories, %d errors, %d warnings" % (len(stories), len(errors), len(warnings)))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
