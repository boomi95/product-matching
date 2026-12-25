// What decides a match in each category. "must" details have to agree. "useful" details raise or lower the score.
const GUIDES = {
  "Power tools": { must: ["type", "power", "volts", "size", "battery"], useful: ["motor"], ignore: "Brand and colour" },
  "Paint": { must: ["kind", "place", "finish", "volume"], useful: ["base"], ignore: "Brand and marketing names" },
  "Hand tools": { must: ["type", "length", "weight", "pieces"], useful: [], ignore: "Brand, handle and colour" }
};
const LABELS = { type: "Tool type", power: "Power source", volts: "Voltage", size: "Working size", battery: "Battery in the box", motor: "Motor", kind: "Product kind", place: "Use",
  finish: "Finish", volume: "Size", base: "Base", length: "Length", weight: "Head weight", pieces: "Pieces" };
if (typeof module !== "undefined") module.exports = { GUIDES, LABELS };
