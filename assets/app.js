/* Agent Audit Tracker.
   Reads window.TRACKER, built by scripts/update_status.py into data/bundle.js.
   Every value from the data is inserted as text, never as markup, so a title
   written by a third party cannot become executable content. No dynamic code
   evaluation is used anywhere.
   Every figure on the page is derived here at load time from the dataset. */
(function () {
"use strict";

var T = window.TRACKER;
var DASH = "—";
var REPO = (T.build && T.build.repository) || "https://github.com/anustsn/agent-audit-tracker";
if (REPO.indexOf("http") !== 0) REPO = "https://github.com/" + REPO;

/* ---------- tiny DOM helpers ---------- */
function $(s) { return document.querySelector(s); }
function el(t, c, x) {
  var n = document.createElement(t);
  if (c) n.className = c;
  if (x !== undefined && x !== null) n.textContent = x;
  return n;
}
function chip(t, c) { return el("span", "chip " + c, t); }
function link(txt, href, cls) {
  var a = el("a", cls || null, txt);
  if (/^https:/.test(href)) { a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; }
  return a;
}
function table(node, head, rows) {
  node.textContent = "";
  var th = el("thead"), tr = el("tr");
  head.forEach(function (h) { tr.appendChild(el("th", null, h)); });
  th.appendChild(tr); node.appendChild(th);
  var tb = el("tbody");
  rows.forEach(function (r) {
    var t = el("tr");
    r.forEach(function (c) {
      var d = el("td");
      if (c && c.nodeType) d.appendChild(c);
      else d.textContent = (c === undefined || c === null || c === "") ? DASH : c;
      t.appendChild(d);
    });
    tb.appendChild(t);
  });
  node.appendChild(tb);
}

/* ---------- the three research states, each from its own field ----------
   selected   <- data/sources.json        sources[].matrix
   reviewed   <- data/fields.json         mappings[id].verified
   classified <- data/fields.json         mappings[id].cells
   They are derived separately and never collapsed into one another.        */
var MAP = (T.fields && T.fields.mappings) || {};
var ROLES = {}; ((T.classification && T.classification.roles) || []).forEach(function (r) { ROLES[r.id] = r.name; });
var MAT = (T.classification && T.classification.maturity_rule && T.classification.maturity_rule.map) || {};
var DOCROLES = (T.classification && T.classification.document_roles) || {};
var DOCTYPES = (T.classification && T.classification.document_types) || {};
var STAT = (T.status && T.status.sources) || {};
var REVIEWS = (T.status && T.status.reviews) || {};
var TEXTS = (T.status && T.status.texts) || {};

var DOCS = ((T.sources && T.sources.sources) || []).map(function (s) {
  var st = STAT[s.id] || {}, m = MAP[s.id] || {};
  var ver = m.verified || null;
  return {
    id: s.id, short: s.short, group: s.group, title: s.title, url: s.url,
    note: s.note || "",
    selected: !!s.matrix,
    reviewed: !!ver,
    classified: Object.keys(m.cells || {}).length,
    read_rev: ver ? (ver.rev || ver.sha || ver.updated || "") : "",
    read_on: ver ? (ver.read_on || "") : "",
    read_by: ver ? (ver.by || "") : "",
    sections: ver ? (ver.sections || "") : "",
    basis: m.basis || "",
    review_state: (REVIEWS[s.id] || {}).state || "",
    version: st.version || "", state: st.state || "", updated: st.updated || "",
    source: st.source || "", error: st.error || "",
    doc_type: st.doc_type || DOCTYPES[s.id] || "",
    doc_type_source: st.doc_type_source || "",
    roles: DOCROLES[s.id] || []
  };
});

var ROWS = (T.fields && T.fields.rows) || [];
var LEGEND = (T.fields && T.fields.legend) || {};
var COVERAGE = (T.classification && T.classification.coverage && T.classification.coverage.areas) || [];
var CHANGES = T.changes || [];
var DISC = (T.status && T.status.discovered) || [];
var CHECKED = (T.status && T.status.checked_at) || "";

var nDocs = DOCS.length;
var nSel = DOCS.filter(function (d) { return d.selected; }).length;
var nRev = DOCS.filter(function (d) { return d.reviewed; }).length;
var nCls = DOCS.filter(function (d) { return d.classified > 0; }).length;
var cells = DOCS.reduce(function (a, d) { return a + d.classified; }, 0);
var possible = nSel * ROWS.length;
var bodies = Object.keys(DOCS.reduce(function (a, d) { a[d.group] = 1; return a; }, {})).length;
var METHOD_VERSION = (T.site && T.site.method_version) || null;

function stageChip(d) {
  if (d.classified > 0) return chip("Classified", "c-ok");
  if (d.reviewed) return chip("Reviewed", "c-warn");
  if (d.selected) return chip("Selected for matrix review", "c-blue");
  return chip("Status only", "c-mute");
}
function issueUrl(tpl) { return REPO + "/issues/new?template=" + tpl; }

/* ---------- navigation ---------- */
var VIEWS = [
  ["overview", "Overview"], ["docs", "Standards & specs"], ["matrix", "Evidence matrix"],
  ["cmp", "Comparisons"], ["review", "Review queue"], ["refs", "References"],
  ["drafts", "Related drafts"], ["prov", "Provenance"], ["method", "Methodology"],
  ["contrib", "Contribute"]
];
var currentView = "overview", railDocId = null, railReady = false;
VIEWS.forEach(function (v) {
  var b = el("button", null, v[1]);
  b.dataset.v = v[0];
  b.addEventListener("click", function () { show(v[0]); });
  $("#nav").appendChild(b);
});
function show(id) {
  currentView = id;
  Array.prototype.forEach.call(document.querySelectorAll(".view"), function (s) {
    s.classList.toggle("on", s.id === "v-" + id);
  });
  Array.prototype.forEach.call($("#nav").querySelectorAll("button"), function (b) {
    if (b.dataset.v === id) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  if (railReady) renderRail();
  window.scrollTo(0, 0);
}
$("#r-gh").href = REPO;

/* ---------- overview ---------- */
[["Documents tracked", nDocs, "across " + bodies + " publishing bodies", "var(--blue)"],
 ["Selected for matrix review", nSel, nSel + " of " + nDocs + " chosen — not yet read", "var(--mute)"],
 ["Reviewed", nRev, "read and checked against the method", "var(--warn)"],
 ["Classified", cells, cells + " of " + possible + " possible cells", "var(--ok)"]
].forEach(function (t) {
  var c = el("div", "tile"), k = el("div", "k"), dot = el("span", "dot");
  dot.style.background = t[3];
  k.appendChild(dot); k.appendChild(el("span", null, t[0]));
  c.appendChild(k); c.appendChild(el("div", "v", String(t[1]))); c.appendChild(el("div", "s", t[2]));
  $("#tiles").appendChild(c);
});

var honest = $("#honest");
if (cells === 0) {
  honest.appendChild(el("b", null, "No document has been reviewed or classified yet. "));
  honest.appendChild(document.createTextNode(
    nSel + " documents are selected for matrix review; selection is not reading. The matrix is empty because no document has been read under a settled decision procedure — not because the documents are silent. An empty cell means “not reviewed”, which is never the same as “not specified”."));
} else {
  honest.appendChild(el("b", null, cells + " of " + possible + " cells are published. "));
  honest.appendChild(document.createTextNode(
    "Every remaining cell is “not reviewed”, which means nobody has checked it. It is never evidence that a document is silent."));
}

var COVC = { "tracked": "c-ok", "partly": "c-blue", "status only": "c-mute", "not tracked": "c-warn", "out of scope": "c-mute" };

/* ---------- search ---------- */
function raw() { return $("#q").value.trim(); }
function hit(s) { var v = raw().toLowerCase(); return !v || String(s).toLowerCase().indexOf(v) >= 0; }

var dfilter = "all";
["all"].concat(Object.keys(DOCS.reduce(function (a, d) { a[d.group] = 1; return a; }, {}))).forEach(function (g) {
  var b = el("button", null, g === "all" ? "All (" + nDocs + ")" : g);
  b.setAttribute("aria-pressed", String(g === "all"));
  b.addEventListener("click", function () {
    dfilter = g;
    Array.prototype.forEach.call($("#dfil").querySelectorAll("button"), function (x) {
      x.setAttribute("aria-pressed", String(x === b));
    });
    redraw();
  });
  $("#dfil").appendChild(b);
});
function visibleDocs() {
  return DOCS.filter(function (d) {
    return (dfilter === "all" || d.group === dfilter) &&
      hit(d.short + d.title + d.group + d.id + d.note);
  });
}

function redraw() {
  var cov = COVERAGE.filter(function (a) { return hit(a.area + a.examples + a.status + a.note); });
  table($("#cov"), ["Area", "Examples", "Status", "Note"], cov.map(function (a) {
    return [a.area, a.examples, chip(a.status, COVC[a.status] || "c-mute"), a.note];
  }));

  var chg = CHANGES.slice().reverse().filter(function (c) {
    return hit(c.date + c.id + c.field + c.old + c.new);
  });
  table($("#chg"), ["Date", "Document", "Field", "From", "To"], chg.map(function (c) {
    return [c.date, c.id, c.field, c.old === null ? DASH : c.old, c.new];
  }));

  var rws = ROWS.filter(function (r) { return hit(r.question + r.id); });
  drawMatrix(rws);
  drawDocs();
  drawDrafts();
  drawRefs();

  if (raw()) {
    var n = cov.length + chg.length + rws.length + visibleDocs().length + visibleDrafts().length;
    $("#hits").textContent = n + " match" + (n === 1 ? "" : "es") + " for “" + raw() +
      "” across documents, questions, coverage areas, changes and related drafts.";
  } else $("#hits").textContent = "";
}

/* ---------- documents ---------- */
function drawDocs() {
  var rows = visibleDocs();
  $("#dcount").textContent = rows.length + " shown";
  table($("#dtab"), ["Document", "Body", "Type", "Version", "State", "Roles", "Research stage"],
    rows.map(function (d) {
      var b = el("button", "doclink", d.short);
      b.setAttribute("aria-pressed", String(railDocId === d.id));
      b.addEventListener("click", function () { railDocId = d.id; renderRail(); drawDocs(); });
      return [b, d.group, d.doc_type, d.version,
        chip(MAT[d.state] || d.state || DASH, "c-mute"),
        d.roles.map(function (r) { return ROLES[r] || r; }).join(", "),
        stageChip(d)];
    }));
}
function openDoc(d) {
  $("#pt").textContent = d.short;
  var dl = $("#pb"); dl.textContent = "";
  function add(k, v) {
    dl.appendChild(el("dt", null, k));
    var dd = el("dd");
    if (v && v.nodeType) dd.appendChild(v);
    else dd.textContent = (v === "" || v === null || v === undefined) ? DASH : v;
    dl.appendChild(dd);
  }
  add("Title", d.title);
  add("Publishing body", d.group);
  add("Document type", d.doc_type ? d.doc_type + (d.doc_type_source ? " (" + d.doc_type_source + ")" : "") : "");
  add("Version", d.version);
  add("State as reported", d.state);
  add("Maturity (researcher)", MAT[d.state] || "");
  add("Last updated", d.updated);
  add("Roles (researcher)", d.roles.map(function (r) { return ROLES[r] || r; }).join(", "));
  add("Canonical source", link(d.url, d.url));
  var t = TEXTS[d.id] && TEXTS[d.id].current;
  if (t) {
    if (t.sha) add("Archived commit", t.sha);
    else if (t.head_sha) add("Pull request head", t.head_sha);
    if (t.sha256) add("Text SHA-256", t.sha256);
    if (t.url) add("Archived text", link(t.url, t.url));
  }
  add("Status source", d.source);
  if (d.note) add("Scope note", d.note);
  add("Research stage", stageChip(d));
  add("Selected for matrix", d.selected ? "Yes" : "No");
  add("Revision read", d.read_rev);
  add("Date read", d.read_on);
  add("Read by", d.read_by);
  add("Sections read", d.sections);
  add("How it was read", d.basis);
  add("Cells classified", d.selected ? d.classified + " of " + ROWS.length : "Not applicable");
  if (d.selected && d.review_state) {
    add("Automatic check", d.review_state === "unread" ? "Not read at any revision" : d.review_state);
  }
  $("#panel").showModal(); $("#pclose").focus();
}
$("#pclose").addEventListener("click", function () { $("#panel").close(); });

/* ---------- matrix ---------- */
var COLS = DOCS.filter(function (d) { return d.selected; });
function cellFor(doc, rowId) {
  var m = MAP[doc.id];
  var c = m && m.cells && m.cells[rowId];
  if (!c) return chip("Not reviewed", "c-mute");
  return chip(c.status, c.status === "unreviewed" ? "c-mute" : "c-blue");
}
function drawMatrix(rws) {
  var mw = $("#mwrap"); mw.textContent = "";
  if (cells === 0) {
    var e = el("div", "empty"), ic = el("div", "ic"); ic.textContent = DASH; e.appendChild(ic);
    e.appendChild(el("h5", null, "Nothing reviewed yet"));
    e.appendChild(el("p", null, "These " + nSel + " documents are selected for matrix review. Selection records an intention to read; it is not a reading. None has been read at any revision."));
    e.appendChild(el("p", null, "Cells are never created in advance, so an empty matrix is the correct state. A published cell will carry the revision read, the date, who read it, the sections read, and the section its status rests on."));
    mw.appendChild(e);
  }
  var sc = el("div", "scroll"), tb = el("table"); sc.appendChild(tb); mw.appendChild(sc);
  table(tb, ["Evidence question"].concat(COLS.map(function (c) { return c.short; })),
    rws.map(function (r) {
      return [r.question].concat(COLS.map(function (c) { return cellFor(c, r.id); }));
    }));
}
table($("#leg"), ["Status", "Meaning"], Object.keys(LEGEND).map(function (k) {
  return [chip(k, k === "unreviewed" ? "c-mute" : "c-blue"), LEGEND[k]];
}));

/* ---------- comparisons ---------- */
var selA = $("#cA"), selB = $("#cB");
DOCS.forEach(function (d) {
  [selA, selB].forEach(function (s) {
    var o = el("option", null, d.short + " — " + d.group); o.value = d.id; s.appendChild(o);
  });
});
var selIdx = DOCS.map(function (d, i) { return d.selected ? i : -1; }).filter(function (i) { return i >= 0; });
selA.selectedIndex = selIdx.length ? selIdx[0] : 0;
selB.selectedIndex = selIdx.length > 1 ? selIdx[1] : (DOCS.length > 1 ? 1 : 0);
[selA, selB].forEach(function (s) { s.addEventListener("change", drawCmp); });

function drawCmp() {
  var A = DOCS.filter(function (d) { return d.id === selA.value; })[0];
  var B = DOCS.filter(function (d) { return d.id === selB.value; })[0];
  if (!A || !B) return;
  var rows = [
    ["Publishing body", A.group, B.group],
    ["Document type", A.doc_type, B.doc_type],
    ["Version", A.version, B.version],
    ["Maturity", MAT[A.state] || A.state, MAT[B.state] || B.state],
    ["Last updated", A.updated, B.updated],
    ["Roles", A.roles.map(function (r) { return ROLES[r] || r; }).join(", "),
             B.roles.map(function (r) { return ROLES[r] || r; }).join(", ")],
    ["Research stage", stageChip(A), stageChip(B)],
    ["Revision read", A.read_rev, B.read_rev],
    ["Sections read", A.sections, B.sections]
  ];
  ROWS.forEach(function (r) { rows.push([r.question, cellFor(A, r.id), cellFor(B, r.id)]); });
  table($("#ctab"), ["", A.short, B.short], rows);

  var n = $("#cnote"); n.textContent = "";
  var c = el("div", "callout");
  c.appendChild(el("b", null, "Document facts compare today; classifications do not. "));
  c.appendChild(document.createTextNode(
    "The upper rows come from the registries and are comparable now. A question row shows “not reviewed” when nobody has checked it, which is different from “not specified” — that status requires a reading and is recorded with the section it rests on."));
  n.appendChild(c);
  if (railReady && currentView === "cmp") renderRail();
}

/* ---------- review queue ---------- */
table($("#rq"), ["Document", "Selected", "Reviewed", "Revision read", "Current revision", "Automatic check"],
  COLS.map(function (d) {
    return [d.short, chip("Yes", "c-blue"),
      d.reviewed ? chip("Yes", "c-ok") : chip("No", "c-mute"),
      d.read_rev, d.version,
      d.review_state === "unread" ? chip("Not read at any revision", "c-warn") : (d.review_state || DASH)];
  }));

var TARGETS = (T.references && T.references.targets) || {};
var REFDOCS = (T.references && T.references.documents) || {};
var PROCESS = (T.references && T.references.process_refs) || [];
var replaced = [];
Object.keys(REFDOCS).forEach(function (id) {
  var cur = REFDOCS[id] && REFDOCS[id].current;
  if (!cur || !cur.refs) return;
  cur.refs.forEach(function (r) {
    var t = TARGETS[r.target];
    if (t && t.replaced_by) replaced.push([id, r.target, r.type, t.replaced_by]);
  });
});
table($("#repl"), ["Citing document", "Cited draft", "Citation type", "Replaced by"], replaced.length ? replaced :
  [["No current reference points at a replaced draft.", "", "", ""]]);

/* ---------- references ---------- */
function drawRefs() {
  var rows = [], hidden = 0;
  Object.keys(REFDOCS).forEach(function (id) {
    var cur = REFDOCS[id] && REFDOCS[id].current;
    if (!cur || !cur.refs) return;
    cur.refs.forEach(function (r) {
      if (PROCESS.indexOf(r.target) >= 0) { hidden++; return; }
      var t = TARGETS[r.target] || {};
      if (!hit(id + r.target + r.type + (t.title || ""))) return;
      rows.push([id, r.target, t.title || DASH,
        chip(r.type, r.type === "normative" ? "c-blue" : "c-mute"),
        t.state || DASH, t.replaced_by ? chip("replaced", "c-warn") : DASH]);
    });
  });
  $("#pcount").textContent = hidden + " process references hidden";
  table($("#rtab"), ["Citing", "Cited", "Title", "Type", "State", "Flag"], rows);
}

/* ---------- related drafts ---------- */
function visibleDrafts() {
  return DISC.filter(function (d) { return hit(d.name + d.title + (d.cites || "") + (d.group || "")); });
}
function drawDrafts() {
  var rows = visibleDrafts();
  $("#ddcount").textContent = rows.length + " of " + DISC.length;
  table($("#dd"), ["Draft", "Title", "Version", "Cites", "First seen", "Status"],
    rows.map(function (d) {
      return [d.url ? link(d.name, d.url) : d.name, d.title, d.version, d.cites, d.first_seen,
        chip("Not reviewed", "c-mute")];
    }));
}

/* ---------- provenance ---------- */
(function () {
  var b = T.build || {}, dl = $("#build");
  function add(k, v) {
    dl.appendChild(el("dt", null, k));
    var dd = el("dd");
    if (v && v.nodeType) dd.appendChild(v); else dd.textContent = (v === "" || v == null) ? DASH : v;
    dl.appendChild(dd);
  }
  add("Data checked at", CHECKED);
  add("Build generated at", b.generated_at);
  add("Tracker version", b.tracker_version);
  add("Methodology version", METHOD_VERSION || "not yet assigned");
  add("Built where", b.where);
  add("Source commit", b.source_commit);
  if (b.run_url) add("Workflow run", link(b.run_id || "run", b.run_url));
  var sha = b.curated_sha256 || {};
  add("Curated files hashed", Object.keys(sha).length + " files");
  var rows = Object.keys(sha).map(function (f) { return [f, sha[f]]; });
  var c = el("div", "callout");
  c.appendChild(el("b", null, "A hash records that a text was fetched and archived. "));
  c.appendChild(document.createTextNode("It does not record that the text was read. Reading is recorded separately, under the revision read."));
  $("#build").parentNode.appendChild(c);
  var trows = Object.keys(TEXTS).map(function (id) {
    var t = TEXTS[id] && TEXTS[id].current || {};
    return [id, t.short || t.sha || t.head_sha || DASH, t.sha256 || DASH,
      t.date || t.updated || DASH, t.url ? link("source", t.url) : DASH];
  });
  table($("#texts"), ["Document", "Commit / revision", "SHA-256 of text", "Retrieved", "Archive"], trows);
  window.__curatedRows = rows;
})();

/* ---------- methodology ---------- */
[["Document fact", "l-doc", "What a document or its registry states, with a revision or pointer.", "status.json, references.json, document_facts.json"],
 ["Researcher classification", "l-res", "The evidence questions, statuses, roles, type labels, maturity normalisation and coding links.", "fields.json, classification.json, requirements.json"],
 ["Automatic check", "l-auto", "Heuristics computed by the update job, such as the revision comparison. It points at what to re-read and never changes a status.", "status.json (reviews), discovered drafts"]
].forEach(function (L) {
  var row = el("div", "row"), top = el("div");
  top.style.marginBottom = "5px"; top.appendChild(el("span", "layer " + L[1], L[0]));
  row.appendChild(top); row.appendChild(el("div", null, L[2]));
  var f = el("div", null, L[3]);
  f.style.cssText = "font-size:12.5px;color:var(--ink-3);margin-top:4px";
  row.appendChild(f); $("#layers").appendChild(row);
});
var qn = el("div", "callout");
qn.appendChild(el("b", null, "Evidence quality is not assessed here. "));
qn.appendChild(document.createTextNode("Judging how far an auditor could rely on a record is empirical work on running systems, and belongs to separate research. This tracker classifies what documents specify, and stops there."));
$("#layers").appendChild(qn);

[["Selected", "The document has been chosen as a matrix column. It records an intention to read. It is not a reading, and implies nothing about what the document contains.", nSel],
 ["Reviewed", "The document has been read at a named revision and checked against the method, with the sections read recorded.", nRev],
 ["Classified", "Each evidence question has been classified for that document and the result recorded, with the section each status rests on.", nCls]
].forEach(function (S) {
  var row = el("div", "row"), b = el("b");
  b.appendChild(document.createTextNode(S[0] + " "));
  b.appendChild(chip(S[2] + " of " + nDocs, S[2] > 0 ? "c-ok" : "c-mute"));
  row.appendChild(b); row.appendChild(el("span", null, S[1]));
  $("#states3").appendChild(row);
});
var s3 = el("div", "callout");
s3.appendChild(el("b", null, "These three are never merged. "));
s3.appendChild(document.createTextNode("Reporting selection as if it were reading would overstate how much research has been done."));
$("#states3").appendChild(s3);

$("#open").appendChild(el("p", null, "The matrix stays unpublished until these are settled. A classification produced without a stated decision procedure is not reproducible, and should not be shown as if it were."));
[["Unit of analysis", "One cell per question per document, or each requirement classified separately? The current schema expresses the first; the second would change it."],
 ["Decision rules between adjacent statuses", "When is an optional field “partial” rather than “explicit”? When is a named cross-reference “external” rather than “partial”? Two readers differ exactly here."],
 ["Declared stability", "Does a specification's declared stability change a status, or only annotate it?"],
 ["Second reader", "Until a second-reader procedure exists, every rating is labelled one researcher's reading."],
 ["Validation", "Nothing yet refuses to build a cell that carries a status but no section pointer."]
].forEach(function (O) {
  var row = el("div", "row");
  row.appendChild(el("b", null, O[0])); row.appendChild(el("span", null, O[1]));
  $("#open").appendChild(row);
});

(function () {
  var items = (T.findings && T.findings.items) || [], w = $("#finds");
  w.appendChild(el("p", null, "The tracker states no findings of its own. Published work appears only as links with a citable identifier."));
  if (!items.length) { w.appendChild(el("p", "rempty", "Nothing listed yet.")); return; }
  items.forEach(function (f) {
    var row = el("div", "row");
    row.appendChild(el("b", null, f.title));
    row.appendChild(el("div", null, f.citation));
    var a = el("div"); a.style.marginTop = "6px";
    a.appendChild(link(f.url, f.url)); row.appendChild(a);
    w.appendChild(row);
  });
})();

/* ---------- contribute ---------- */
[["Review a classification", "Read a tracked document and submit your own reading, with the revision and the sections it rests on.", "review.md", "Submit a review"],
 ["Suggest a correction", "A value that does not match its source: a status, a revision, a citation, a broken URL.", "correction.md", "Submit a correction"],
 ["Propose a document", "A standard or draft inside one of the tracked areas that defines evidence about individual agent actions.", "suggest-document.md", "Propose a document"]
].forEach(function (C) {
  var row = el("div", "row");
  row.appendChild(el("b", null, C[0])); row.appendChild(el("span", null, C[1]));
  var w = el("div"); w.style.marginTop = "10px";
  w.appendChild(link(C[3] + " ↗", issueUrl(C[2]), "btn pri"));
  row.appendChild(w); $("#contrib").appendChild(row);
});
(function () {
  var hist = el("div", "row");
  hist.appendChild(el("b", null, "Review history"));
  hist.appendChild(el("span", null, "Every accepted change keeps its previous value, the date and the reason. Declined submissions stay visible with their reason, because a disagreement that was examined is part of the record."));
  var w = el("div"); w.style.cssText = "margin-top:10px;display:flex;gap:8px;flex-wrap:wrap";
  w.appendChild(link("Open submissions ↗", REPO + "/issues?q=is%3Aissue+is%3Aopen", "btn"));
  w.appendChild(link("Decided ↗", REPO + "/issues?q=is%3Aissue+is%3Aclosed", "btn"));
  w.appendChild(link("Data history ↗", REPO + "/commits/main/data", "btn"));
  hist.appendChild(w); $("#contrib").appendChild(hist);
  var cn = el("div", "callout");
  cn.appendChild(el("b", null, "Contributor feedback does not change the data by itself. "));
  cn.appendChild(document.createTextNode("A submission and the maintainer's decision are stored separately: the submission stays in its issue, and an accepted change is written to the data history with its old value, its new value and the reason. An open submission is never shown as an accepted change."));
  $("#contrib").appendChild(cn);
})();

table($("#states"), ["State", "Meaning"], [
  [chip("Submitted", "c-mute"), "Received, not yet examined."],
  [chip("Under review", "c-blue"), "Being checked against the source and the method."],
  [chip("Needs clarification", "c-warn"), "A pointer, revision or source is missing. The issue stays open."],
  [chip("Accepted", "c-ok"), "The change is being made. The issue names the commit."],
  [chip("Rejected", "c-mute"), "No change. The issue states the reason, and is not deleted."]
]);

(function () {
  var at = $("#attr");
  at.appendChild(el("p", null, "Attribution is opt-in. A contributor whose submission is accepted may be credited in the form they choose, and may decline, ask for a handle only, or ask later to have it removed."));
  [["Name", "Only if the contributor asks to be named."],
   ["Affiliation", "Optional, shown only on request."],
   ["ORCID or profile URL", "Optional, recorded as given."]
  ].forEach(function (A) {
    var r = el("div", "row");
    r.appendChild(el("b", null, A[0])); r.appendChild(el("span", null, A[1])); at.appendChild(r);
  });
  var an = el("div", "callout");
  an.appendChild(el("b", null, "Attribution credits the submission, not the dataset. "));
  an.appendChild(document.createTextNode("Being credited does not make a contributor a reviewer of the tracker and does not imply they endorse the classification that resulted."));
  at.appendChild(an);
})();

/* ---------- contextual research panel ---------- */
function rcard(title, build) {
  var c = el("div", "rcard");
  c.appendChild(el("h5", null, title));
  var b = el("div", "rb"); build(b); c.appendChild(b);
  return c;
}
function rkv(pairs) {
  var d = el("dl", "rkv");
  pairs.forEach(function (p) {
    var w = el("div"); w.appendChild(el("dt", null, p[0]));
    var dd = el("dd");
    if (p[1] && p[1].nodeType) dd.appendChild(p[1]);
    else dd.textContent = (p[1] === "" || p[1] == null) ? DASH : p[1];
    w.appendChild(dd); d.appendChild(w);
  });
  return d;
}
function railStatus() {
  return rcard("Research status", function (b) {
    b.appendChild(el("div", "big", String(nDocs)));
    b.appendChild(el("div", "sub", "Tracked documents"));
    var ul = el("ul", "rlist"); ul.style.marginTop = "15px";
    [[nSel, "Selected for matrix review"], [nDocs - nSel, "Status-only tracking"],
     [nRev, "Documents reviewed"], [cells, "Published classifications"]
    ].forEach(function (x) {
      var li = el("li");
      li.appendChild(el("span", "n", String(x[0])));
      li.appendChild(el("span", "t", x[1])); ul.appendChild(li);
    });
    b.appendChild(ul);
  });
}
function railScope() {
  return rcard("Research scope", function (b) {
    b.appendChild(el("p", null, "Records what published standards, specifications and drafts specify about audit evidence for individual agent actions: identity, authorisation, tool provenance and record integrity."));
    var p = el("p"); p.appendChild(el("b", null, "It does not "));
    p.appendChild(document.createTextNode("audit agents, hold any organisation's evidence, or assess whether a deployed system produces reliable records."));
    b.appendChild(p);
    var out = COVERAGE.filter(function (a) { return a.status === "out of scope"; }).length;
    b.appendChild(el("p", null, out + " areas are explicitly out of scope, listed in the coverage table."));
  });
}
function railUpdates() {
  return rcard("Recently updated", function (b) {
    var ul = el("ul", "rlist");
    CHANGES.slice().reverse().slice(0, 5).forEach(function (c) {
      var li = el("li"); li.style.display = "block";
      li.appendChild(el("div", null, c.id));
      li.appendChild(el("div", "sub", c.date + " · " + c.field + " → " + c.new));
      ul.appendChild(li);
    });
    b.appendChild(ul);
    b.appendChild(el("p", null, DISC.length + " related drafts discovered automatically."));
  });
}
function railDocPanel() {
  var d = DOCS.filter(function (x) { return x.id === railDocId; })[0];
  if (!d) return rcard("Document detail", function (b) {
    b.appendChild(el("p", "rempty", "Select a document from the list to see its source, revision, dates and review state here."));
  });
  return rcard("Document detail", function (b) {
    b.appendChild(el("div", null, d.short));
    b.appendChild(el("div", "sub", d.group));
    var st = el("div"); st.style.margin = "12px 0"; st.appendChild(stageChip(d)); b.appendChild(st);
    var t = (TEXTS[d.id] && TEXTS[d.id].current) || {};
    b.appendChild(rkv([
      ["Version", d.version], ["State as reported", d.state],
      ["Maturity (researcher)", MAT[d.state] || ""], ["Last updated", d.updated],
      ["Status source", d.source],
      ["Archived revision", t.short || t.sha || t.head_sha || ""],
      ["Text SHA-256", t.sha256 || ""],
      ["Revision read", d.read_rev], ["Date read", d.read_on], ["Sections read", d.sections],
      ["Cells classified", d.selected ? d.classified + " of " + ROWS.length : "Not applicable"],
      ["Canonical source", link(d.url, d.url)]
    ]));
    var w = el("div"); w.style.marginTop = "13px";
    var bt = el("button", "btn", "Full record");
    bt.addEventListener("click", function () { openDoc(d); });
    w.appendChild(bt); b.appendChild(w);
  });
}
function railQuestions() {
  return rcard("The ten evidence questions", function (b) {
    b.appendChild(el("p", null, "Defined by the researcher, not by any standard. Each column is a document selected for matrix review."));
    var ul = el("ul", "rlist");
    ROWS.forEach(function (r, i) {
      var li = el("li");
      li.appendChild(el("span", "n", String(i + 1)));
      li.appendChild(el("span", "t", r.question)); ul.appendChild(li);
    });
    b.appendChild(ul);
  });
}
function railLegend() {
  return rcard("Reading the statuses", function (b) {
    var p = el("p");
    p.appendChild(el("b", null, "Not reviewed "));
    p.appendChild(document.createTextNode("means nobody has checked. It is never evidence that a document is silent — that is "));
    p.appendChild(el("b", null, "not specified"));
    p.appendChild(document.createTextNode(", which requires a reading and is recorded with the section it rests on."));
    b.appendChild(p);
    b.appendChild(el("p", null, "Cells are never created in advance, so an empty matrix is the correct state when nothing has been read."));
  });
}
function railCompare() {
  var A = DOCS.filter(function (d) { return d.id === selA.value; })[0];
  var B = DOCS.filter(function (d) { return d.id === selB.value; })[0];
  return rcard("Comparing", function (b) {
    [A, B].forEach(function (d, i) {
      if (!d) return;
      if (i) {
        var hr = el("hr");
        hr.style.cssText = "border:0;border-top:1px solid var(--line);margin:13px 0";
        b.appendChild(hr);
      }
      b.appendChild(el("div", null, d.short));
      b.appendChild(el("div", "sub", d.group));
      var st = el("div"); st.style.margin = "9px 0"; st.appendChild(stageChip(d)); b.appendChild(st);
      b.appendChild(rkv([["Version", d.version], ["Maturity", MAT[d.state] || d.state], ["Last updated", d.updated]]));
    });
    b.appendChild(el("p", null, "Question rows stay “not reviewed” until both documents carry published classifications."));
  });
}
function railReview() {
  return rcard("What the queue means", function (b) {
    b.appendChild(el("p", null, "The automatic check compares the revision that was read with the current one and reports where to look. It never changes a status."));
    b.appendChild(el("p", null, "“Not read at any revision” means the document is selected but has not been opened yet."));
    b.appendChild(el("p", null, replaced.length + " current references point at a replaced draft. A citation may have been correct when it was written."));
  });
}
function railProv() {
  return rcard("Why provenance", function (b) {
    b.appendChild(el("p", null, "Every value here can be checked again from its source. The page records where it came from, at which revision, and when it was retrieved."));
    b.appendChild(rkv([
      ["Data checked at", CHECKED],
      ["Tracker version", (T.build || {}).tracker_version || ""],
      ["Methodology version", METHOD_VERSION || "not yet assigned"]
    ]));
  });
}
function railMethod() {
  return rcard("Limitations", function (b) {
    [["One maintainer", "In place of a second reviewer the rules are stated, every change is recorded, and errors can be reported as issues."],
     ["Moving targets", "Internet-Drafts may change or expire. A statement holds for the revision named, not for later ones."],
     ["Coverage", "The tracker covers the documents listed. It does not claim that nothing is missing."],
     ["Single-coder links", "Requirement links come from single-coder coding; a second-coder adjudication is pending."],
     ["Not advice", "Nothing here is legal or compliance advice."]
    ].forEach(function (L) {
      var p = el("p");
      p.appendChild(el("b", null, L[0] + ". "));
      p.appendChild(document.createTextNode(L[1])); b.appendChild(p);
    });
  });
}
function railContribute() {
  return rcard("How a submission is handled", function (b) {
    var ul = el("ul", "rlist");
    ["Submitted — received, not yet examined",
     "Under review — checked against source and method",
     "Needs clarification — a pointer or revision is missing",
     "Accepted — the change is made and logged",
     "Rejected — no change; the reason stays public"
    ].forEach(function (t, i) {
      var li = el("li");
      li.appendChild(el("span", "n", String(i + 1)));
      li.appendChild(el("span", "t", t)); ul.appendChild(li);
    });
    b.appendChild(ul);
    var p = el("p"); p.style.marginTop = "12px";
    p.appendChild(el("b", null, "A submission never edits the data directly. "));
    p.appendChild(document.createTextNode("The submission stays in its issue; an accepted change is written separately to the data history with its old value, new value and reason."));
    b.appendChild(p);
  });
}
function renderRail() {
  var r = $("#rail"); r.textContent = "";
  if (currentView === "overview") { r.appendChild(railStatus()); r.appendChild(railScope()); r.appendChild(railUpdates()); }
  else if (currentView === "docs") { r.appendChild(railDocPanel()); r.appendChild(railStatus()); }
  else if (currentView === "matrix") { r.appendChild(railQuestions()); r.appendChild(railLegend()); }
  else if (currentView === "cmp") { r.appendChild(railCompare()); }
  else if (currentView === "review") { r.appendChild(railReview()); r.appendChild(railStatus()); }
  else if (currentView === "refs" || currentView === "drafts") { r.appendChild(railScope()); r.appendChild(railUpdates()); }
  else if (currentView === "prov") { r.appendChild(railProv()); }
  else if (currentView === "method") { r.appendChild(railMethod()); r.appendChild(railStatus()); }
  else { r.appendChild(railContribute()); r.appendChild(railScope()); }
}

/* ---------- chrome ---------- */
$("#ver").textContent = "Catalogue · data " + CHECKED.slice(0, 10);
$("#ft").textContent = "Dataset revision " + CHECKED.slice(0, 10) +
  " · tracker version " + ((T.build || {}).tracker_version || DASH) +
  " · methodology version " + (METHOD_VERSION || "not yet assigned") +
  " · " + nDocs + " documents, " + nSel + " selected for matrix review, " + nRev +
  " reviewed, " + cells + " cells classified, " + DISC.length +
  " related drafts discovered. Every figure is computed from the dataset at load time.";

$("#theme").addEventListener("click", function () {
  var r = document.documentElement;
  r.dataset.theme = (r.dataset.theme === "dark") ? "light" : "dark";
});
$("#export").addEventListener("click", function () {
  var payload = {
    export_date: new Date().toISOString(),
    dataset_revision: CHECKED,
    build_generated_at: (T.build || {}).generated_at || null,
    tracker_version: (T.build || {}).tracker_version || null,
    methodology_version: METHOD_VERSION || "not yet assigned",
    counts: {
      documents: nDocs, selected_for_matrix_review: nSel,
      reviewed: nRev, documents_classified: nCls, classified_cells: cells,
      possible_cells: possible, related_drafts_discovered: DISC.length
    },
    layers: {
      document_fact: ["status", "references", "document_facts"],
      researcher_classification: ["fields", "classification", "requirements"],
      automatic_check: ["status.reviews", "status.discovered"]
    },
    data: T
  };
  var blob = new Blob([JSON.stringify(payload, null, 1)], { type: "application/json" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "agent-audit-tracker-" + CHECKED.slice(0, 10) + ".json";
  a.click(); URL.revokeObjectURL(a.href);
});
$("#q").addEventListener("input", redraw);

show("overview");
drawCmp();
redraw();
railReady = true;
renderRail();
})();
