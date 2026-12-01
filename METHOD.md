# Method

How this tracker decides what to include, what to read, and how a reading
becomes a published classification.

The purpose of writing this down is **reproducibility**: a second researcher,
given the same document at the same revision and these rules, should arrive at
the same classification. Where that is not yet achievable, this file says so.

> **Status.** Sections 1–4 describe the method as it operates today. Section 5
> contains decisions that are **not yet made**. Until they are, the
> specification-status matrix stays unpublished (`data/site.json`,
> `show_ratings: false`), because a classification produced without a stated
> decision procedure is not reproducible and should not be presented as if it
> were.

---

## 1. Research scope

### 1.1 The question

Which published standards, specifications and drafts define the evidence an
auditor would need to establish **what an AI agent did**: which agent acted, on
whose behalf, with which credential and tool version, and whether it was
allowed.

### 1.2 Unit of observation

The **document, at a named revision.** Not a product, not a deployment, not an
organisation. Every statement in the tracker is about what a document says at a
revision that is recorded.

### 1.3 What is out of scope, and why

| Out of scope | Reason |
|---|---|
| Runtime monitoring, model evaluation, safety testing | Different question: these concern what a system does, not what evidence it leaves. |
| ISO/IEC 42001, NIST AI RMF, NIST AI 600-1 | Organisation-level management and risk requirements, not evidence for individual agent actions. |
| Whether a deployed system produces accurate, complete or verifiable records | That is empirical work on running systems. This tracker reads documents. |
| Any claim about a named product or vendor | The tracker holds no organisation's evidence and audits no agent. |

The last two are the boundary that matters most. **A document specifying a
field is not evidence that any system emits it, still less that the emitted
value is reliable.** The tracker never crosses that line, and no page may
present a specification as an assurance.

---

## 2. Inclusion criteria

A document is tracked when **all** of the following hold.

1. **It is public and citable.** A canonical URL, and a revision, version, RFC
   number or commit that can be named.
2. **It falls inside one of the 11 tracked areas** listed in the scope table
   (`data/classification.json`, `coverage.areas`), and that area is not marked
   *out of scope*.
3. **It defines, or governs, evidence about individual agent actions** —
   identity, authorisation, tool provenance or record integrity. A document
   that is merely *about* AI agents does not qualify.
4. **Its status can be checked repeatedly**, by a registry API or by a recorded
   manual check.

### 2.1 Two depths of tracking

| Depth | What it means | Flag |
|---|---|---|
| **Status only** | Revision, state, citations, provenance. No reading, no classification. | `matrix: false` |
| **Full** | The above, plus the document is read in full and classified against the ten evidence questions. Must be re-read on each revision. | `matrix: true` |

**Status-only is the default.** Full tracking is a standing commitment to
re-read, and the set of areas is fixed, so that the tracker stays maintainable
by one person. At the 2026-11-18 snapshot, 6 of 19 documents were flagged
`matrix: true`.

### 2.2 The area set is fixed

New documents are added only inside the existing 11 areas. Adding an area is a
change to the research design, not a data update, and would be recorded in
`CHANGELOG.md`.

---

## 3. The three layers

Every published statement belongs to exactly one layer, and the layers are
never merged — not in a table, not in an export, not in a chart.

| Layer | What it is | Who can produce it |
|---|---|---|
| **Document fact** | What a document or its registry states, with a revision or pointer | A registry API, or a hand check recorded with its pointer |
| **Researcher classification** | The evidence questions, the statuses, roles, type labels, maturity normalisation, coding links | The maintainer, by reading |
| **Evidence quality** | How far an auditor could rely on a field or record format **as specified** | The maintainer, by reading |
| **Automatic check** | Heuristics computed by `scripts/update_status.py` | The update job |

Consequences that follow from this and are not negotiable:

- A researcher label is never displayed as a requirement of a standard.
- A registry's raw `state` is a document fact; the normalised maturity is a
  researcher rule (`classification.maturity_rule`).
- Document type is shown **for context and is never used as a weight**.
- A normative reference is a citation type. It does not mean one document
  implements another.
- The tracker **states no findings of its own**. Published findings appear only
  as links to work with a citable identifier (`data/findings.json`).

---

## 4. Reading and recording

### 4.1 The ten evidence questions

Defined by the maintainer, not by any standard. They are listed in
`data/fields.json` (`rows`) and reproduced in `DATA_DICTIONARY.md`.

### 4.2 The six statuses

| Status | Definition |
|---|---|
| `explicit` | The document defines a field that answers the question. |
| `partial` | A field answers part of the question, or only in some deployments. |
| `external` | The document leaves this to another **named** specification. |
| `check` | A related field exists; its meaning still has to be checked. |
| `unspecified` | The document was read and does not define it. |
| `unreviewed` | Nobody has checked. **Not evidence that the document is silent.** |

The distinction between `unspecified` and `unreviewed` carries most of the
tracker's honesty. A missing cell is `unreviewed`; cells are never created in
advance.

### 4.3 What every classification must carry

A cell with any status other than `unreviewed` is incomplete unless it records:

- the **revision read** (`verified.rev` / `sha` / `updated`);
- the **date read** (`verified.read_on`) and **who read it** (`verified.by`);
- the **sections read** (`verified.sections`);
- **how it was read** (`basis`);
- for the cell itself, **`where`** — the section or paragraph the status rests
  on — and **`ids`**, the field identifiers as the document writes them.

`external` additionally requires a document-backed reference naming the other
specification and its section.

### 4.4 Re-reading

When a newer revision appears, the column is marked **re-check**. It is never
silently carried forward. The update job reports changed lines, added or
removed section headings, and whether each recorded identifier still appears or
sits in a changed line. **This points at where to read; it does not replace
reading, and it never changes a status.**

Only columns rated at the current revision count towards any "current" figure.
An older reading may be shown beside it, never merged into it.

### 4.5 Changing a published classification

Governed by [`CORRECTION_POLICY.md`](CORRECTION_POLICY.md). In summary: the old
value, the new value, the date and the reason are written to
`data/ratings_log.json`. Ratings are never silently replaced.

---

## 5. Decisions not yet made

**These are the reasons the matrix is not published.** Each has to be settled by
the maintainer, written into this file, and tested on a worked example before
any rating is released.

### 5.1 Unit of analysis — the central open question

A document can be classified in at least two ways, and they do not give the
same result:

- **(a) Document × question.** One cell per evidence question per document: ten
  cells for a document. A status answers "does this document, anywhere, define
  this?"
- **(b) Requirement × question.** Each requirement, attribute or clause is
  classified separately, and the document-level status is derived from them.

Option (a) is what the current data schema expresses — `cells` is keyed by row
id, one entry per question. Option (b) would need a schema change.

Option (a) is cheaper and is probably right for a one-person tracker, but it
hides disagreement inside a document: a specification that defines an attribute
in a stable section and contradicts it in an experimental one gets one status.

**Open:** which unit, and if (a), what rule resolves a document that specifies
something in one place and not another.

### 5.2 Decision procedure between adjacent statuses

The definitions in 4.2 do not say which status applies in the hard cases:

- A field exists but the document marks it optional or experimental —
  `explicit` or `partial`?
- A document names another specification but does not say the field is
  required — `external` or `partial`?
- An attribute whose name implies the answer but whose description does not
  define it — `check` or `unspecified`?
- A field defined only for one transport or one deployment profile —
  `partial`, or `explicit` with a scope note?

Without written tie-break rules, two readers will differ on exactly these
cases, which is where reproducibility is actually decided.

**Open:** a decision rule per adjacent pair, each with one worked example from
a real document.

### 5.3 Declared stability

`document_facts.stability` records what a specification declares — for
`otel-genai`, `development`. It is kept separate from document maturity.

**Open:** does declared stability change a status, or only annotate it? The
current answer is "annotate only", but it is not written as a rule.

### 5.4 Second reader

The tracker is maintained by one person. In place of a second reviewer the
rules are stated, every change is recorded, and errors can be reported as
issues.

**Open:** before any rating is described as agreed rather than as one
researcher's reading, a second-reader procedure and an agreement measure have
to be defined. Until then every published rating must be labelled **one
researcher's reading**.

### 5.5 Validation

Nothing currently enforces section 4.3. A cell could be published without a
`where` and nothing would complain.

**Open:** a check that refuses to build when a cell has a status other than
`unreviewed` and no `where`, or a column has a status without `verified`.

---

## 6. Known limits

- **Coverage.** The tracker covers the documents listed. It does not claim that
  nothing is missing.
- **Moving targets.** Internet-Drafts are work in progress and may change or
  expire. Any statement holds for the revision named, not for later ones.
- **Requirement links** come from single-coder coding in the
  `agent-telemetry-coverage` dataset (v0.1). A second-coder adjudication is
  pending, so counts may change. ISO/IEC 27001 and PCI DSS are not coded.
- **Pointers only.** Control references (ISO/IEC 27001, PCI DSS) are pointers;
  no standard text is reproduced.
- **Not advice.** Nothing here is legal or compliance advice.
- **One maintainer.** See 5.4.

---

## 7. Reproducing a classification

When ratings are published, a reader should be able to do this without
contacting the maintainer:

1. Open the document at the revision recorded in `verified`.
2. Read the sections listed in `verified.sections`.
3. For the cell, go to `where` and look for the identifiers in `ids`.
4. Apply the status definitions in 4.2 and the decision rules in 5.2.
5. Compare. If the result differs, open a **Correction** issue with the
   revision and section — that disagreement is the most useful thing anyone can
   send.

Step 4 is the one that does not work yet.
