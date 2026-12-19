// Reads "my answer should count" reports from Firestore, asks Gemini to judge each one, writes REPORTS.md
import { writeFileSync, readFileSync, existsSync } from "node:fs";
const key = process.env.GEMINI_API_KEY, project = process.env.FIREBASE_PROJECT || "revillion";
const groqKey = process.env.GROQ_API_KEY, ghToken = process.env.GITHUB_TOKEN;
if (!key && !groqKey && !ghToken) throw new Error("No AI key is set");
const seen = existsSync("reports-seen.json") ? JSON.parse(readFileSync("reports-seen.json", "utf8")) : [];
const verdicts = existsSync("reports-verdicts.json") ? JSON.parse(readFileSync("reports-verdicts.json", "utf8")) : [];
const canon = (s) => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

const res = await fetch(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/reports?pageSize=300`);
if (!res.ok) throw new Error(`Firestore ${res.status}: ${(await res.text()).slice(0, 200)}`);
const docs = (await res.json()).documents || [];
const f = (d, k) => d.fields?.[k]?.stringValue ?? "";
const groups = new Map();
for (const d of docs) {
  const key2 = canon(f(d, "subject") + "|" + f(d, "q") + "|" + f(d, "a"));
  if (!f(d, "a").trim() || seen.includes(key2)) continue;
  const g = groups.get(key2) || { subject: f(d, "subject"), q: f(d, "q"), a: f(d, "a"), count: 0,
    known: (d.fields?.known?.arrayValue?.values || []).map((v) => v.stringValue) };
  g.count++; groups.set(key2, g);
}
const items = [...groups.entries()].slice(0, 40);
if (!items.length) { console.log("No new reports"); process.exit(0); }

const prompt = `You are checking reports from GCSE students who think their answer to a "Name any..." revision question should have been accepted.
For each item decide: "accept" (definitely correct, and consistent with the UK GCSE specification for that subject), "reject" (wrong, or conflicts with the specification), or "unsure".
Give a short reason (one or two sentences, quoting spec/mark-scheme terminology where you can) and, if accept, the display name plus synonyms to add.
Items: ${JSON.stringify(items.map(([, g], i) => ({ i, subject: g.subject, question: g.q, answer: g.a, reportedTimes: g.count, alreadyAccepted: g.known })))}
Reply with JSON only: {"verdicts":[{"i":0,"verdict":"accept","reason":"...","names":["Display","synonym"]}]}`;
// Ask each provider in turn (Gemini, GitHub Models, Groq) until one answers; returns the reply text.
async function chat(url, token, models) {
  for (const model of models) {
    const r = await fetch(url, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }], response_format: { type: "json_object" }, temperature: 0.2 }) });
    if (r.ok) return (await r.json()).choices[0].message.content;
    console.log(model, r.status);
  }
}
let text;
if (key) for (const model of ["gemini-3.5-flash", "gemini-2.5-flash"]) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST", headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }) });
  if (r.ok) { text = (await r.json()).candidates[0].content.parts.filter((p) => !p.thought).map((p) => p.text ?? "").join(""); break; }
  console.log(model, r.status);
}
if (!text && ghToken) text = await chat("https://models.github.ai/inference/chat/completions", ghToken, ["openai/gpt-4.1-mini", "openai/gpt-4o-mini"]);
if (!text && groqKey) text = await chat("https://api.groq.com/openai/v1/chat/completions", groqKey, ["llama-3.3-70b-versatile"]);
if (!text) { console.log("All AI providers failed this time; the reports stay unreviewed and the next run tries again"); process.exit(0); }
text = text.replace(/^\s*```(?:json)?/i, "").replace(/```\s*$/, "").trim();
const vs = JSON.parse(text).verdicts || [];
const date = new Date().toISOString().slice(0, 10);
let md = `\n## ${date}\n\n`;
for (const v of vs) {
  const [k, g] = items[v.i] || []; if (!g) continue;
  verdicts.push({ d: date, subject: g.subject, q: g.q, a: g.a, count: g.count, verdict: v.verdict, reason: v.reason, names: v.names || [] });
  seen.push(k);
  md += `- **${String(v.verdict).toUpperCase()}** · ${g.subject} · "${g.q}" → **${g.a}** (reported ${g.count}x)  \n  ${v.reason}${v.names?.length ? `  \n  Add: ${v.names.join(", ")}` : ""}\n`;
}
const old = existsSync("REPORTS.md") ? readFileSync("REPORTS.md", "utf8") : "# Answer reports\n";
writeFileSync("REPORTS.md", old + md);
writeFileSync("reports-verdicts.json", JSON.stringify(verdicts.slice(-1000), null, 1));
const acc = verdicts.filter((v) => v.verdict === "accept" && v.names?.length).map((v) => ({ t: v.subject, p: v.q, names: v.names }));
writeFileSync("accepted.json", JSON.stringify(acc.slice(-2000)));
writeFileSync("reports-seen.json", JSON.stringify(seen.slice(-3000)));
console.log(`Reviewed ${vs.length} reports`);
