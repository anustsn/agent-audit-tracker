---
name: Suggest a document
about: A standard, specification or draft that should be tracked
title: "[document] "
labels: new document
---

<!--
Before filing: the set of tracked areas is FIXED. This is deliberate — it is
what keeps the tracker maintainable by one person. New documents are added only
inside the existing areas, and status-only tracking is preferred over new
ratings.

The 11 areas and their status are in the "What this tracker covers" table on
the About page.

Known out of scope: ISO/IEC 42001 and the NIST AI RMF. They set
organisation-level requirements, not evidence for individual agent actions.
Also out of scope: runtime monitoring, model evaluation and safety testing.
-->

## Document

- **Title:**
- **Publishing body:**
- **Canonical URL:**
- **Current revision / version / RFC number:**
- **Status:** <!-- e.g. active draft, published, replaced, expired -->

## Which tracked area does it fall under

<!-- Name one of the 11 areas from the About page. If it does not fit any of
     them, it is probably out of scope — say why you think otherwise. -->

## What evidence field does it actually define

<!-- The tracker is about audit evidence for individual agent actions:
     identity, authorisation, tool provenance, record integrity.

     Please point at the specific thing the document defines — a field, an
     attribute, a record format, a claim type — with its section. "It is about
     AI agents" is not enough; many documents are, and most do not define
     evidence an auditor could use. -->

- **Section:**
- **What it defines:**

## How should it be tracked

- [ ] Status only — revision, state and citations
- [ ] Full — a column in the specification-status matrix

<!-- Status-only is the default and the lighter ask. A matrix column means the
     document has to be read in full and re-read on every revision. -->

## Is it cited by, or does it cite, something already tracked

<!-- Optional, but useful. Drafts that cite a tracked draft are discovered
     automatically and may already be on the "Related drafts to review" page. -->
