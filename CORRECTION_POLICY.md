# Correction policy

How a change to published data is proposed, decided, recorded and, if
necessary, undone.

The commitment is simple: **nothing published here changes silently.** A reader
who cited a value should always be able to find out that it changed, when, and
why.

---

## 1. What this covers

| Change | Covered | Where it is recorded |
|---|---|---|
| A document fact (status, revision, citation, date) | Yes | `data/changes.json` + commit history |
| A researcher classification (a matrix cell, a role, a type label) | Yes | `data/ratings_log.json` + commit history |
| Adding or removing a tracked document | Yes | `CHANGELOG.md` + commit history |
| A change to the method or scope | Yes | `METHOD.md` + `CHANGELOG.md` |
| Weekly automatic data refresh | No | Routine operation, not a correction |
| Typographical fixes with no change of meaning | No | Commit history only |

---

## 2. Who decides

One maintainer. This is stated plainly rather than dressed up:

> **Contributor feedback does not change the data by itself.** A proposal is
> checked against the source and the method before anything is published. The
> maintainer makes the decision and is accountable for it.

This is **not** a peer-reviewed database and must not be described as one. The
accurate description is a **community-reviewed research resource**: anyone may
submit a correction or a review, every submission is examined against a stated
method, and the decision and its reason are public.

If the project grows, a second reader and an agreement measure would be added,
and this section would be rewritten before any rating is described as agreed.

---

## 3. How to submit

Open a GitHub issue using one of the templates:

| Template | Use it for |
|---|---|
| **Correction** | A value that does not match its source |
| **Suggest a document** | A document that should be tracked |
| **Review** | A reading of a document's classification, once ratings are published |

A submission is actionable when it names the **document, the revision, and the
section or line**. A claim about a moving draft without a revision cannot be
checked, and will be sent back for clarification rather than decided.

---

## 4. Review states

Every submission carries one of these, as an issue label:

| State | Meaning |
|---|---|
| **Submitted** | Received, not yet examined. |
| **Under review** | The maintainer is checking it against the source and the method. |
| **Needs clarification** | A pointer, revision or source is missing. The issue stays open. |
| **Accepted** | The change is being made, or has been made. The issue names the commit. |
| **Rejected** | No change. The issue states the reason. |

**Rejected issues are not deleted or locked.** A disagreement that was examined
and declined is itself part of the record, and a reader is entitled to see it.

---

## 5. What happens on acceptance

### 5.1 A document fact

1. The value is corrected in the data file, with its source and revision.
2. The change is appended to `data/changes.json` as
   `{date, id, field, old, new}`.
3. The commit message names the issue.

### 5.2 A researcher classification

1. The old cell is written to `data/ratings_log.json` **before** the new value
   replaces it, with: the document, the question, the old status, the new
   status, the date, the reason, and the issue or source that prompted it.
2. The cell's `verified` block is updated — a reclassification is a new
   reading, and carries the revision read, the date, who read it and the
   sections.
3. `where` must point at the section the new status rests on. A
   reclassification without one is not published.

**A rating is never overwritten without its predecessor being recorded.** The
log is append-only; entries are not edited or removed.

### 5.3 A method or scope change

Recorded in `METHOD.md` and in `CHANGELOG.md` under the release that carries
it. If a method change would alter existing classifications, those
classifications are re-read; they are **not** recomputed under the new rule
without reading.

---

## 6. Attribution

If a submission is accepted, the contributor may be credited. Attribution is
**opt-in** and is recorded only with explicit consent, in the form the
contributor chooses:

- name;
- affiliation, if they want one shown;
- ORCID or a profile URL.

A contributor may decline attribution, ask to be credited by handle only, or
ask later for their attribution to be removed. No personal data beyond what a
contributor supplies for this purpose is collected or published.

Attribution credits the **submission**. It does not make the contributor a
reviewer of the dataset and does not imply they endorse the classification that
resulted.

---

## 7. Serious corrections

If a published value is found to be wrong in a way that could have misled
someone who relied on it — a status that inverts a document's meaning, a
provenance record that points at the wrong artifact — then in addition to the
steps above:

1. The correction is noted in `CHANGELOG.md`, not only in the data history.
2. If the affected value was part of an archived release, the next release
   notes say what was wrong and which archived version carries it.

Archived releases on Zenodo are **not** altered. A deposited version is a fixed
record; corrections appear in a later version, and the DOI of the version used
remains valid for citation.

---

## 8. Withdrawal

If a classification turns out to rest on a reading that cannot be supported, it
is set back to `unreviewed` rather than guessed at again, the change is logged
with its reason, and the document returns to the re-read queue.

Removing a claim is always available and is never treated as a failure.
`unreviewed` is an honest state.

---

## 9. Citing a corrected value

Cite the archived release you used, not the live page: the live data changes
weekly. See [`CITATION.cff`](CITATION.cff).

If a value you cited has since been corrected, both remain discoverable: the
archived release holds what you cited, and `data/changes.json` or
`data/ratings_log.json` holds the change.
