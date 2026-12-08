// Turns anonymous answer counts from Firestore into rarity.json (points 20-100 per answer)
import { writeFileSync } from "node:fs";
const project = process.env.FIREBASE_PROJECT || "revillion", MIN = 30;
const docs = []; let token = "";
do {
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/stats?pageSize=300${token ? "&pageToken=" + token : ""}`);
  if (!r.ok) throw new Error(`Firestore ${r.status}`);
  const j = await r.json(); docs.push(...(j.documents || [])); token = j.nextPageToken || "";
} while (token);
const pts = (share) => share >= 0.2 ? 20 : share >= 0.08 ? 40 : share >= 0.03 ? 60 : share >= 0.01 ? 80 : 100;
const out = {};
for (const d of docs) {
  const n = +(d.fields?.n?.integerValue || 0); if (n < MIN) continue;
  const c = d.fields?.c?.mapValue?.fields || {}, o = {};
  for (const [k, v] of Object.entries(c)) o[k] = pts((+v.integerValue || 0) / n);
  const hundreds = Object.keys(o).filter((k) => o[k] === 100);   // only the single rarest answer keeps 100
  hundreds.sort((x, y) => (+c[x].integerValue || 0) - (+c[y].integerValue || 0));
  hundreds.slice(1).forEach((k) => { o[k] = 80; });
  out[d.name.split("/").pop()] = o;
}
writeFileSync("rarity.json", JSON.stringify(out));
console.log(`Rarity for ${Object.keys(out).length} questions`);
