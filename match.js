// Reads titles and descriptions, turns them into comparable details, and applies the category guide.
const G = typeof module !== "undefined" ? require("./guides.js") : { GUIDES, LABELS };
const first = (text, list) => (list.find(([, re]) => re.test(text)) || [])[0];
const num = s => { const [, a, n, d] = s.match(/^(\d+(?:\.\d+)?)?(?:[- ]?(\d+)\/(\d+))?$/) || []; return +(a || 0) + (d ? n / d : 0); };
const FRACTION = "(\\d+[- ]\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?)";
const INCH = new RegExp(FRACTION + "\\s*-?\\s*(?:inch|in\\b\\.?|\")", "i");

const TOOL_TYPES = [["impact driver", /impact driver/i], ["hammer drill", /hammer drill/i], ["drill driver", /drill\s*\/?\s*driver/i], ["circular saw", /circular saw/i],
  ["angle grinder", /grinder/i], ["jigsaw", /jig\s?saw/i]];
const HAND_TYPES = [["framing hammer", /fram(ing|er).*hammer|hammer.*framing/i], ["claw hammer", /claw hammer/i], ["tape measure", /tape measure|measuring tape/i], ["adjustable wrench", /adjustable (wrench|spanner)/i],
  ["level", /\blevel\b/i], ["slip joint pliers", /slip.joint plier/i], ["long nose pliers", /long nose plier/i], ["screwdriver set", /screwdriver set/i]];

function powerTool(p, all) {
  const d = { type: first(p.title, TOOL_TYPES) };
  const v = all.match(/(\d+)\s*-?\s*v(?:olt)?s?\b/i);
  // A "20V MAX" battery is the same class as 18V. The first number is the peak and the second is the working voltage.
  if (v) d.volts = +v[1] === 20 && /20\s*v\s*max/i.test(all) ? 18 : +v[1];
  d.power = /cordless|batter|lithium/i.test(all) || (d.volts && d.volts < 60) ? "cordless" : /corded|\bamp\b|\d+a\b/i.test(all) ? "corded" : undefined;
  if (d.power === "corded") d.battery = "not needed";
  else if (/bare tool|tool only|no battery|battery not included|sold separately/i.test(all)) d.battery = "no";
  else if (/batter/i.test(all)) d.battery = "yes";
  const s = p.title.match(INCH) || all.match(INCH); if (s) d.size = num(s[1].replace(" ", "-"));
  if (/brushless/i.test(all)) d.motor = "brushless";
  return d;
}
function paint(p, all) {
  const d = { kind: /primer/i.test(p.title) ? "primer" : "paint" };
  d.place = /exterior|siding|house/i.test(all) ? "exterior" : /interior|living room|drywall/i.test(all) ? "interior" : undefined;
  d.finish = d.kind === "primer" ? "not needed" : first(all, [["semi-gloss", /semi-?\s?gloss/i], ["high gloss", /gloss/i], ["eggshell", /eggshell/i], ["satin", /satin/i], ["flat", /\bflat\b|matte/i]]);
  const oz = all.match(/(\d+)\s*fl\.? oz/i), gal = all.match(/(\d+)?\s*-?\s*gal(?:lon)?\b/i);
  d.volume = oz ? +oz[1] / 128 : gal ? +(gal[1] || 1) : /quart/i.test(all) ? 0.25 : undefined;
  d.base = /oil-based|alkyd/i.test(all) ? "oil" : /water-based|latex|acrylic/i.test(all) ? "water" : undefined;
  return d;
}
function handTool(p, all) {
  const d = { type: first(p.title, HAND_TYPES) };
  const oz = all.match(/(\d+)\s*oz/i), lb = all.match(/(\d+)\s*lb/i), ft = p.title.match(/(\d+)\s*-?\s*(?:ft|foot|')/i), mm = p.title.match(/(\d+)\s*mm/i), inch = p.title.match(INCH);
  if (/hammer/.test(d.type || "")) { d.weight = oz ? +oz[1] : lb ? lb[1] * 16 : undefined; d.length = "not needed"; }
  else { d.weight = "not needed"; d.length = ft ? ft[1] * 12 : mm ? Math.round(mm[1] / 25.4) : inch ? num(inch[1].replace(" ", "-")) : undefined; }
  const n = p.title.match(/(\d+)\s*-?\s*(?:pc|piece)/i); d.pieces = n ? +n[1] : 1;
  if (/set/.test(d.type || "")) d.length = "not needed";
  return d;
}
const READ = { "Power tools": powerTool, "Paint": paint, "Hand tools": handTool };
const details = p => READ[p.cat](p, `${p.title}. ${p.text}`);

function compare(ours, theirs) {
  if (ours.cat !== theirs.cat) return { result: "no", score: 0, rows: [], reason: "Different category" };
  const guide = G.GUIDES[ours.cat], a = details(ours), b = details(theirs);
  const rows = [...guide.must, ...guide.useful].filter(k => a[k] !== undefined && a[k] !== "not needed" || b[k] !== undefined && b[k] !== "not needed")
    .map(k => ({ key: k, label: G.LABELS[k], must: guide.must.includes(k), ours: a[k], theirs: b[k], same: a[k] === undefined || b[k] === undefined ? null : a[k] === b[k] }));
  const code = ours.upc && ours.upc === theirs.upc ? "UPC" : ours.mpn && ours.mpn === theirs.mpn ? "MPN" : "";
  const total = rows.reduce((s, r) => s + (r.must ? 2 : 1), 0), score = rows.reduce((s, r) => s + (r.same ? (r.must ? 2 : 1) : 0), 0) / total;
  if (code) return { result: "exact", score: 1, rows, reason: `Same ${code}, so it is the same product` };
  const differs = rows.filter(r => r.must && r.same === false), unknown = rows.filter(r => r.must && r.same === null);
  if (differs.length) return { result: "no", score, rows, reason: differs.map(r => r.label).join(", ") + (differs.length > 1 ? " do" : " does") + " not match" };
  if (unknown.length) return { result: "unclear", score, rows, reason: unknown.map(r => r.label).join(", ") + (unknown.length > 1 ? " are" : " is") + " missing on one page" };
  return { result: "same", score, rows, reason: "All important details match" };
}

// Guided search: the category page of the site, then the tool or product type, or the same code.
function search(ours, pages) {
  const want = details(ours);
  return pages.filter(p => {
    if (p.upc && p.upc === ours.upc || p.mpn && p.mpn === ours.mpn) return true;
    if (p.cat !== ours.cat) return false;
    const d = details(p); return (d.type || d.kind) === (want.type || want.kind);
  });
}

// Simple method for comparison: shared words in the two titles.
const words = t => new Set(t.toLowerCase().match(/[a-z0-9]+/g));
function nameScore(a, b) { const x = words(a.title), y = words(b.title), n = [...x].filter(w => y.has(w)).length; return n / (x.size + y.size - n); }

if (typeof module !== "undefined") module.exports = { compare, details, search, nameScore };
