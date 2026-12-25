const { OURS, THEIRS } = require("../products.js"), { compare, search, nameScore } = require("../match.js"), answers = require("./answers.js");
const shops = THEIRS.filter(p => p.cat !== "Other");
function score(set, pick, show) {
  let found = 0, wrong = 0, total = 0;
  for (const [id, right] of Object.entries(set)) {
    const ours = OURS.find(p => p.id === id), got = pick(ours); total += right.length;
    found += got.filter(x => right.includes(x)).length; wrong += got.filter(x => !right.includes(x)).length;
    if (show) { const miss = right.filter(x => !got.includes(x)), extra = got.filter(x => !right.includes(x)); if (miss.length || extra.length) console.log(`    ${ours.title}: missed ${miss} wrong ${extra}`, miss.map(m => compare(ours, THEIRS.find(p => p.id === m)).reason).join("; ")); }
  }
  return `${found} of ${total} right matches found, ${wrong} wrong`;
}
const byGuide = o => search(o, THEIRS).filter(p => ["exact", "same"].includes(compare(o, p).result)).map(p => p.id);
const byName = min => o => ["BuildBarn", "HomeNest"].flatMap(s => { const best = shops.filter(p => p.site === s).map(p => [nameScore(o, p), p.id]).sort((a, b) => b[0] - a[0])[0]; return best[0] >= min ? [best[1]] : []; });
for (const [name, set] of Object.entries(answers)) {
  console.log(name); console.log("  category guide:", score(set, byGuide, true));
  for (const m of [0.2, 0.25, 0.3, 0.35, 0.4]) console.log(`  title words, from ${m}:`, score(set, byName(m)));
}
const opened = OURS.map(o => search(o, THEIRS).length);
console.log(`pages: whole sites ${THEIRS.length}, guided search ${(opened.reduce((a, b) => a + b) / OURS.length).toFixed(1)} for each product on average`);
let right = 0, wrongAccepted = 0; const messy = require("./messy.js");
for (const [id, title, text, want] of messy) {
  const ours = OURS.find(p => p.id === id), got = compare(ours, { cat: ours.cat, title, text, upc: "", mpn: "" });
  right += got.result === want; wrongAccepted += got.result === "same" && want !== "same";
  if (got.result !== want) console.log(`  harder page: "${title}" should be ${want}, got ${got.result}. ${got.reason}`);
}
console.log(`harder pages: right result for ${right} of ${messy.length}, wrong matches accepted ${wrongAccepted}`);
