# Changelog

Notable changes to the tracker: its code, its documentation and its scope.

**This file does not record data refreshes.** The weekly job updates document
status, citations and discovered drafts continuously; those changes are in
[`data/changes.json`](data/changes.json), on the *Changes* page of the site, and
in the commit history. This file records changes to the instrument itself.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html),
where a breaking change means a change to the published data schema.

## [Unreleased]

### Added
- `DATA_DICTIONARY.md` — every data file, every field, and the layer each
  belongs to.
- `CONTRIBUTING.md` — how to report a correction, suggest a document and
  propose a code change, with the rules for editing data.
- `CHANGELOG.md` — this file.
- Issue templates for corrections and document suggestions.

## [1.0.0] — 2026-11-21

First archived release. Deposited at
[doi:10.5281/zenodo.24405157](https://doi.org/10.5281/zenodo.24405157).

Published as a **catalogue**: document facts only. The researcher's
specification-status matrix and question view are switched off
(`data/site.json`, `show_ratings: false`) and `data/fields.json` carries no
ratings.

### Added
- Status tracking for 19 documents across 8 publishing bodies: OpenTelemetry
  GenAI semantic conventions, IETF Internet-Drafts on agent identity,
  authorisation evidence and audit records, NIST NCCoE, OWASP agentic and MCP
  lists, OAuth Token Exchange (RFC 8693), DPoP (RFC 9449), SCITT (RFC 9943),
  the MCP and A2A specifications, NIST SP 800-53, ISO/IEC 27001 A.8.15,
  PCI DSS Requirement 10, and EU AI Act Articles 12 and 26(6).
- Citations between documents, recorded per revision from the IETF
  Datatracker, with the revision read and the current revision kept separate
  and never merged. Normative and informative citations are separated; process
  references (RFC 2119, RFC 8174, BCP 14) are hidden by default and counted.
- Automatic discovery of active drafts that cite a tracked draft, each with
  the date it was first seen.
- Provenance: archive URL and SHA-256 of each Internet-Draft and RFC text, full
  commit SHAs for repositories, and the build record (source commit, workflow
  run, SHA-256 of every curated file).
- Revision check: when a document has moved since the revision that was read,
  changed lines, section headings and whether each recorded identifier still
  appears. It points at what to re-read and never changes a rating.
- Ten evidence questions, with the signal codes linking them to the
  `agent-telemetry-coverage` requirement catalogue.
- A scope statement covering 11 areas, each marked tracked, partly tracked,
  status only, not tracked or out of scope.
- Search across every table; exports for references (both revision views),
  related drafts and all data as JSON with each file's layer.
- Deep links: `#doc=`, `#cell=` and `#question=` open a detail panel directly.
- Weekly update workflow (Mondays 01:00 UTC), also runnable by hand and on push
  to `main`, publishing with GitHub Pages in the same run.
- Security posture: no `innerHTML` or `eval`; a content security policy
  allowing the site's own files only; no cookies, storage, analytics or
  external resources; `https:`-only links with `rel="noopener noreferrer"`;
  CSV formula-injection neutralisation; workflow actions pinned to full commit
  SHAs with least-privilege permissions.
- MIT licence for code, CC BY 4.0 for data (CC BY-SA 4.0 for
  `data/requirements.json`), `CITATION.cff` and `.zenodo.json`.

---

Releases before 1.0.0 are not reconstructed here; the repository's commit
history is the record for that period.

[Unreleased]: https://github.com/anustsn/agent-audit-tracker/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/anustsn/agent-audit-tracker/releases/tag/v1.0.0
