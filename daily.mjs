// Asks Gemini (Google AI Studio) for new questions and writes site/daily.json
import { writeFileSync, mkdirSync } from "node:fs";

const key = process.env.GEMINI_API_KEY;
if (!key) throw new Error("GEMINI_API_KEY secret is missing");
const date = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" });

const str = { type: "string" };
const obj = (properties) => ({ type: "object", properties, required: Object.keys(properties) });
const list = (items) => ({ type: "array", items });
const schema = obj({ questions: list(obj({
  t: str, p: str,
  a: list(obj({ names: list(str), pts: { type: "integer" } })),
})) });

const input = `Today is ${date}. You are writing for the OCR GCSE Computer Science J277 specification.
Write 7 new "name a ..." revision questions, each with at least 4 valid answers, mixing Paper 1 and Paper 2.
For each: t = specification topic number such as "1.3"; p = the question;
a = EVERY correct answer a student could give. names[0] is the display name, followed by all
synonyms, abbreviations and British and American spellings. pts is 20, 40, 60, 80 or 100,
higher for answers students are less likely to think of. Only include content on J277.`;

const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent";
const res = await fetch(url, {
  method: "POST",
  headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
  body: JSON.stringify({
    contents: [{ parts: [{ text: input }] }],
    generationConfig: { responseFormat: { text: { mimeType: "application/json", schema } } },
  }),
});
if (!res.ok) throw new Error(`Gemini error ${res.status}: ${await res.text()}`);

const data = await res.json();
const text = data.candidates[0].content.parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
const questions = JSON.parse(text).questions.filter((q) =>
  /^[12]\.\d$/.test(q.t) && q.p && q.a.length >= 3 && q.a.every((a) => a.names.length));
if (questions.length < 5) throw new Error("Too few usable questions returned");

mkdirSync("site", { recursive: true });
writeFileSync("site/daily.json", JSON.stringify({ date, questions: questions.slice(0, 7) }));
console.log(`Saved ${questions.length} questions for ${date}`);
