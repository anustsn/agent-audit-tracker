---
name: Correction
about: Something on the page or in the data does not match the source
title: "[correction] "
labels: correction
---

<!--
Everything in this tracker is meant to be checkable against a public source.
The one thing that makes a correction actionable is a pointer: the document,
its revision, and the section or line.
-->

## What is wrong

<!-- Where you saw it: page section, document id, or the data file and field.
     Deep links help: #doc=ietf-aat, #cell=ietf-aat/credential, #question=credential -->

## What the page or data currently says

<!-- Quote it, or paste the field value. -->

## What it should say

## Source

- **Document / registry:**
- **Canonical URL:**
- **Revision, version or commit:** <!-- required for drafts and repositories -->
- **Section, paragraph or line:**

<!--
A claim about a moving draft cannot be checked without a revision. "The current
draft says X" will usually need a round trip to pin down.
-->

## Anything else

<!-- Optional. If the correction depends on a reading rather than a registry
     value, say so — the tracker keeps document facts and researcher
     classification apart, and corrections to each are handled differently. -->

---

<!--
Out of scope for this template:

- claims about how a deployed product or agent behaves — the tracker records
  what documents specify, not what systems do;
- disputes about a specification-status rating. No ratings are published yet
  (data/site.json has show_ratings: false and data/fields.json has an empty
  mappings), so there is nothing to dispute;
- requests to track a new document — use the "Suggest a document" template.
-->
