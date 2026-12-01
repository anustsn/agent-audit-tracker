# Data dictionary

Every file in `data/` is described here: what it holds, which layer it belongs
to, who writes it, and what each field means.

**Schema snapshot.** The field lists below were read from the data files
themselves, not from the code. Counts shown as examples come from the snapshot
of 2026-11-18; the live data is refreshed weekly and the counts move. The field
names do not.

## The three layers

Every file belongs to exactly one layer. The page labels each section with its
layer, and the JSON export carries it. Never mix them in a derived table.

| Layer | What it is | Files |
|---|---|---|
| **Document fact** | Stated by a document or its registry, with a revision or pointer | `status.json`, `references.json`, `document_facts.json` |
| **Researcher classification** | The maintainer's own questions, labels, codings and ratings | `fields.json`, `classification.json`, `requirements.json`, `observations.json` |
| **Evidence quality** | How far an auditor could rely on a field or record format, as specified | `quality.json` |
| **Automatic check** | Heuristics computed by `update_status.py` | the `reviews` block of `status.json` |

`site.json`, `sources.json`, `changes.json`, `findings.json` and
`ratings_log.json` are infrastructure rather than research content.

## Who writes what

| Written by | Files |
|---|---|
| `scripts/update_status.py`, weekly | `status.json`, `references.json`, `changes.json` (appended), `bundle.js` (rebuilt) |
| `scripts/import_requirements.py` | `requirements.json` |
| By hand | `sources.json`, `classification.json`, `fields.json`, `document_facts.json`, `quality.json`, `observations.json`, `findings.json`, `site.json`, `ratings_log.json` |

`data/bundle.js` is generated. It concatenates the curated and generated JSON
into one `window.TRACKER` object so the page works from a `file://` URL. Do not
edit it by hand; it carries a header saying so.

---

## `sources.json` — the tracked documents

The catalogue. One entry per tracked document.

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Stable key used by every other file. Never reuse or renumber. |
| `short` | string | Short label shown in tables. |
| `group` | string | Publishing body. Observed values: `OpenTelemetry`, `IETF`, `NIST`, `OWASP`, `European Union`, `Audit controls`, `Model Context Protocol project`, `A2A project (Linux Foundation)`. |
| `title` | string | Full title as the publisher writes it. |
| `url` | string | Canonical source URL. |
| `track` | object | How status is fetched. See below. |
| `matrix` | bool | Whether the document is a column in the specification-status matrix. 6 of 19 are `true`; the other 13 are tracked for status only. |
| `note` | string | Optional scope note. Present on 11 of 19. |

`track.type` selects the fetcher, and the remaining `track` keys depend on it:

| `track.type` | Count | Other keys used |
|---|---|---|
| `github_repo` | 6 | `repo`, `path` |
| `ietf` | 4 | `name` |
| `manual` | 4 | `checked`, `version` |
| `rfc` | 3 | `number` |
| `github_pr` | 1 | `repo`, `number` |
| `github_issue` | 1 | `repo`, `number` |

`related_research` is a separate list of `{title, url}` for work that is cited
but not tracked.

---

## `status.json` — document status (generated)

| Top-level key | Meaning |
|---|---|
| `checked_at` | UTC timestamp of the run that produced this file. Everything else is as of this moment. |
| `sources` | One entry per tracked document, keyed by `id`. |
| `reviews` | Automatic check: which documents moved since the revision that was read. |
| `discovered` | Active drafts that cite a tracked draft. |
| `discovery_errors` | Failures during discovery. |
| `texts` | Archived text of each document, with its hash. |
| `ratings_snapshot` | Ratings as they stood at the last run; empty while no ratings exist. |

### `sources[id]`

Six fields are present for all 19 documents; the rest depend on the registry.

| Field | On how many | Meaning |
|---|---|---|
| `version` | 19 | Version or revision as the registry reports it. |
| `state` | 19 | Raw state from the registry. A **document fact** — the normalised form is a researcher rule, see `classification.maturity_rule`. |
| `updated` | 19 | Date the registry last changed the document. |
| `source` | 19 | Which API or page the value came from. |
| `checked_at` | 19 | When this document was last checked. |
| `error` | 19 | Empty string when the check succeeded. |
| `title` | 9 | Title as the registry reports it. |
| `doc_type`, `doc_type_source` | 7 | Document type from the registry, and which registry said so. |
| `sha` | 6 | Full commit SHA (GitHub-tracked documents). |
| `message` | 6 | Commit message. |
| `rev`, `expires` | 4 | IETF revision number and expiry date. |
| `group`, `group_type` | 4 | IETF working group and its type. |
| `std_level`, `published`, `obsoleted_by`, `updated_by` | 3 | RFC metadata. |
| `updated_full` | 1 | Full timestamp where the registry gives one. |
| `labels`, `comments` | 1 | GitHub issue metadata. |

### `reviews[id]` — automatic check

`{state, from, to}`. `state` is `unread` when the document has not been read at
any revision. `from` and `to` are the revision read and the current revision.
This block only points at what to re-read; it never changes a rating.

### `discovered[]`

`{name, title, version, updated, state, url, group, cites, first_seen}`.
`cites` is the tracked document the draft cites. `first_seen` is the date this
tracker first observed it, which is not the draft's own date.

### `texts[id]`

`{error, current}`. The shape of `current` depends on the source:

- GitHub repository: `{short, sha, url, date}` — `sha` is the **full** commit SHA.
- GitHub pull request: `{head_sha, url, updated}`.
- IETF and RFC texts: the archived text URL and its **SHA-256**, with the
  retrieval time.

A hash here records that a text was fetched and archived. It does **not** record
that the text was read; reading is recorded in `fields.json` under `verified`.

---

## `references.json` — citations between documents (generated)

| Key | Meaning |
|---|---|
| `checked_at` | UTC timestamp of the run. |
| `about` | Scope note. |
| `process_refs` | Citations hidden by default and counted instead: RFC 2119, RFC 8174, BCP 14. |
| `documents` | `{error, current, read}` per tracked document. |
| `targets` | Metadata for every cited document, keyed by its name. |

`documents[id].current` is `{doc, refs}` — the citations at the current
revision. `documents[id].read` is the same shape at the revision that was read,
or `null` when the document has not been read. **The two views are never
merged**; the page shows one or the other and reports the difference.

`targets[name]` carries `{title, state, rev, group, std_level, replaced_by}`.
`replaced_by` is what drives the "current references to replaced drafts" count.

> A normative reference is a **citation type**. It does not mean one document
> implements the other.

---

## `fields.json` — the evidence questions and the ratings

**Researcher classification.** The ten questions are defined by the maintainer,
not by any standard.

`rows[]` — `{id, question, signals}`. `signals` lists the signal codes from
`requirements.json` (`S01`–`S34`) that the question draws on; it is empty for
questions with no coded signal.

| Row `id` | Question |
|---|---|
| `agent` | Which agent acted? |
| `verified` | Was the agent's identity verified, and at what level? |
| `principal` | On whose behalf did it act? |
| `credential` | With which credential or token? |
| `decision` | Was the action authorised, and under which policy? |
| `tool` | Which tool, and which tool version or schema hash? |
| `action` | What action was taken, with what outcome? |
| `correlation` | Can records be linked across a session or workflow? |
| `integrity` | Is the record tamper-evident? |
| `recorder` | Who writes the record: the agent itself or an independent component? |

`legend` defines the six statuses. These are the only permitted values:

| Status | Meaning |
|---|---|
| `explicit` | The document defines a field that answers the question. |
| `partial` | A field answers part of the question, or only in some deployments. |
| `external` | The document leaves this to another named specification. Requires a document-backed reference and section. |
| `check` | A related field exists; its meaning still has to be checked. |
| `unspecified` | The document was read and does not define it. |
| `unreviewed` | Nobody has checked this yet. **Not evidence that the document is silent.** |

`mappings` holds the ratings, one entry per document:

```
"<document id>": {
  "verified": { "rev" | "sha" | "updated", "read_on", "by", "sections" },
  "basis":    "how the document was read",
  "cells":    { "<row id>": { "status", "text", "ids", "where" } }
}
```

- `verified` records the exact revision read, the date, who read it, and which
  sections. This is what makes a rating checkable.
- `cells[row].where` is the section or paragraph the status rests on. A status
  other than `unreviewed` without a `where` is incomplete.
- `cells[row].ids` lists the field identifiers as the document writes them;
  the revision check uses them to see whether they still appear.

**A missing cell means not reviewed.** Cells are never created in advance.

> As of this writing `mappings` is `{}` and `site.json` has
> `show_ratings: false`. No ratings are published yet.

---

## `classification.json` — researcher labels

| Key | Meaning |
|---|---|
| `roles` | Seven roles: `identity`, `authorization`, `telemetry`, `tool-interaction`, `provenance`, `audit-record`, `audit-control`. Each `{id, name, description}`. |
| `document_roles` | Roles per document; several allowed. |
| `document_types` | Researcher type label, used where no registry gives one. |
| `document_type_values` | The 13 permitted type values. |
| `maturity_rule` | How each registry's raw state is normalised. The raw state is a document fact; **this mapping is a researcher rule.** |
| `links` | Links found by reading, each `{from, to, relation, pointer, verification}`. `verification` is `Verified` or `Pending`. |
| `external_nodes` | Documents outside the IETF Datatracker: `mcp`, `a2a`, `in-toto`. |
| `related_research_types` | Type label per entry in `sources.related_research`. |
| `coverage` | The scope statement: 11 areas, each `{area, examples, status, note}`, with `status` one of `tracked`, `partly`, `status only`, `not tracked`, `out of scope`. |

`maturity_rule.map` as recorded: `Active→Draft`, `Expired→Expired`,
`Replaced→Replaced`, `RFC→Published`, `Published→Published`,
`open (draft)→Open proposal`, `open→Open proposal`, `merged→Merged`,
`closed→Closed`.

---

## `requirements.json` — OWASP requirement coding (imported)

Imported from the `agent-telemetry-coverage` dataset by
`scripts/import_requirements.py`. **CC BY-SA 4.0**, unlike the rest of `data/`.

| Key | Meaning |
|---|---|
| `provenance` | `{dataset, version, url, files}` — which dataset version this came from. |
| `signals` | `S01`–`S34`, each `{name, layer, otel_coverage, units}`. `units` lists the OWASP requirement units coded to that signal. |

These links are **single-coder coding**. A second-coder adjudication is pending,
so counts may change.

---

## `document_facts.json` — facts quoted from documents

Recorded by hand, with revision and section.

- `requirement_levels` — requirement words quoted as the document writes them
  (`REQUIRED`, `Conditionally Required`, `SHOULD`, `Opt-In`). Currently empty.
- `stability` — the implementation stability a specification declares, each
  `{value, pointer}`. Kept separate from document maturity.

**An empty entry means not recorded yet, not that the document is silent.**

---

## `quality.json` — evidence quality

Two dimensions, with `assessments` currently empty:

- `origin` (applies to a field): `Self-reported`, `Recorded by independent component`, `Verified by validating party`, `Not established`.
- `integrity` (applies to a record format): `Tamper-evident (specified)`, `Not specified (document read)`, `Not established`.

Default is `Not established`, which means **the research has not determined it**;
it does not mean the property is absent. These describe what a document
specifies, never what a deployed system actually does.

---

## Small files

| File | Shape | Notes |
|---|---|---|
| `site.json` | `{about, show_ratings}` | `show_ratings: false` shows the catalogue only. It hides page sections; everything in `data/` stays public in the repository and in the JSON export. |
| `changes.json` | list of `{date, id, field, old, new}` | Appended by the update script. `old` is `null` for a newly seen item. |
| `findings.json` | `{about, items[]}` where item is `{date, title, citation, url}` | Published work only, with a citable identifier. **The tracker does not state findings itself.** |
| `observations.json` | `{about, notes[]}` where note is `{date, by, text, based_on}` | `based_on` records the figures a note rested on, using the metric names `explicit_current`, `explicit_any`, `unreviewed_cells`, `stale_cells`, `replaced_refs`. The page marks a note when those figures have since changed. |
| `ratings_log.json` | list | Every change to a rating. Empty while no ratings exist. |

---

## Rules for anyone editing the data

1. **Never invent a rating, a section pointer, a revision or a hash.** If it has
   not been read, leave the cell out — a missing cell is `unreviewed`, which is
   the honest value.
2. **Never pre-create cells.** An empty matrix is correct when nothing has been
   read.
3. **Keep the layers apart.** A researcher label must never be presented as a
   requirement of a standard.
4. **`id` values are permanent.** Other files reference them.
5. **Do not hand-edit generated files** (`status.json`, `references.json`,
   `bundle.js`). Run the script instead.
6. **Do not overwrite the published `data/` with a local copy.** The weekly
   workflow commits newer data than any working copy is likely to hold.
7. **Every status other than `unreviewed` needs a `where`** — the section or
   paragraph it rests on.
