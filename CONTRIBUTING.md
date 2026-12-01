# Contributing

Thank you for looking. This tracker is maintained by one person, and the thing
it needs most is **corrections**: a status that is wrong, a citation that is
stale, a document that should be tracked and is not.

Everything here is checkable against a public source. If you can point at the
source, the correction can be made.

## What this tracker is, and is not

It records **what published standards, specifications and drafts say** about
audit evidence for AI agent actions. It does not audit agents, does not hold any
organisation's evidence, and does not assess whether a deployed system produces
accurate or verifiable records.

That boundary decides what belongs here. A correction about what a document
says is in scope. A claim about how a product behaves is not.

## How to contribute

### 1. Report a correction

Open an issue using the **Correction** template. The one thing that makes a
correction actionable is a pointer: the document, its revision, and the section
or line. Without a revision, a claim about a moving draft cannot be checked.

Corrections that are always welcome:

- a status, revision or date that does not match the registry;
- a citation recorded against the wrong revision;
- a document shown as current that has been replaced or has expired;
- a broken or redirected source URL;
- a label (role, type, maturity) that misreads the document;
- anything on the page that states a researcher judgement as if it were a
  requirement of a standard.

### 2. Suggest a document

Use the **Suggest a document** template.

The set of tracked areas is **fixed**, and this is deliberate: it is what keeps
the tracker maintainable by one person. New documents are added only inside the
existing areas, and status-only tracking is preferred over new ratings.

See the "What this tracker covers" table on the About page for the 11 areas and
their status. ISO/IEC 42001 and the NIST AI RMF are out of scope: they set
organisation-level requirements, not evidence for individual agent actions.

A suggestion is most likely to be accepted when it names the area it falls
under, gives the canonical URL, and says what evidence field the document
actually defines.

### 3. Propose a code change

Open an issue first describing the problem. For small, obvious fixes a pull
request directly is fine.

Constraints that are not negotiable, because the page's security posture rests
on them:

- no `innerHTML`, no `eval` — all text from the data is inserted as text;
- no external resources: no CDN, no fonts, no analytics, no cookies, no browser
  storage. The content security policy allows the site's own files only;
- links are limited to `https:` and carry `rel="noopener noreferrer"`;
- CSV exports must keep the formula-injection neutralisation;
- `scripts/` uses the Python standard library only;
- no new dependencies, no build step. The page must work when `index.html` is
  opened from disk.

### 4. Review a rating — not yet open

The specification-status matrix is **not published yet**
(`data/site.json` has `show_ratings: false`, and `data/fields.json` has an
empty `mappings`). When ratings are published they will be labelled as one
researcher's reading, and a second-reader process will be documented here
before any rating is presented as agreed.

Until then, there is nothing to review and no rating to dispute.

## What happens to a contribution

Issues are read by the maintainer. There is no service-level promise and no
second reviewer; the honest description is one person reading carefully when
time allows.

If a correction is accepted:

- the data file is changed, with the source and revision recorded;
- the change is visible in the commit history;
- a change to a **rating** is additionally written to `data/ratings_log.json`,
  with the old value, the new value and the reason. Ratings are never silently
  replaced.

If a correction is declined, the issue will say why.

## Editing the data

Read [`DATA_DICTIONARY.md`](DATA_DICTIONARY.md) first. It describes every file,
every field, and which of the three layers each belongs to.

The rules that matter most:

1. **Never invent a rating, a section pointer, a revision or a hash.** If a
   document has not been read, leave the cell out. A missing cell means *not
   reviewed*, which is the honest value, and it is never the same as *not
   specified*.
2. **Never pre-create cells.** An empty matrix is the correct state when
   nothing has been read.
3. **Keep the three layers apart** — document fact, researcher classification,
   evidence quality. A researcher label must never be shown as a requirement of
   a standard.
4. **Do not hand-edit generated files**: `status.json`, `references.json` and
   `bundle.js` are written by `scripts/update_status.py`. Run the script.
5. **Do not overwrite the published `data/` with a local copy.** The weekly
   workflow commits newer data than any working copy is likely to hold.
6. **`id` values are permanent.** Every other file references them.

## Running it locally

```bash
python3 -I scripts/update_status.py
# then open index.html in a browser — no server needed
```

The update job needs no secret beyond the repository's built-in `GITHUB_TOKEN`.
Pull requests from forks do not run the workflow.

## Licence

By contributing you agree that your contribution is released under the
repository's licences: MIT for code (`scripts/`, `assets/`, `index.html`, the
workflow) and CC BY 4.0 for data, except `data/requirements.json`, which is
CC BY-SA 4.0. See [LICENSE](LICENSE) and [LICENSE-DATA.md](LICENSE-DATA.md).

## Citing

See [CITATION.cff](CITATION.cff). Please cite the archived version you used
rather than the live page, since the live data changes weekly.
