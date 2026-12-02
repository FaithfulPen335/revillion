// Asks Gemini (Google AI Studio) for new questions and writes daily.json
import { writeFileSync } from "node:fs";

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

const subjects = ["Computer Science (OCR)", "English Literature (AQA)", "English Language (AQA)", "Combined Science Trilogy (AQA)", "Triple Science (AQA)", "History (Edexcel)", "Economics (OCR)", "Maths (Edexcel)", "Further Maths (AQA)", "Spanish (AQA)", "Geography"];
const input = `Today is ${date}. Write 10 revision questions for UK GCSE students, each for a different subject from this list (use the exact name for t, and follow the named exam board specification): ${subjects.join(", ")}.
Questions must be VERY open-ended, in the style "Name any ...", with dozens of possible correct answers
(for example "Name any organ in the human body"). Never ask something with fewer than 20 valid answers.
For each: t = the subject name exactly as written above; p = the question;
a = as many correct answers as you can, at least 20. names[0] is the display name, followed by
synonyms, abbreviations, plurals and British and American spellings.
pts is 20, 40, 60, 80 or 100, higher for answers students are less likely to think of.
Reply with JSON only, in exactly this shape:
{"questions":[{"t":"Maths (Edexcel)","p":"Name any ...","a":[{"names":["Display name","synonym"],"pts":20}]}]}`;

const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent";
const res = await fetch(url, {
  method: "POST",
  headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
  body: JSON.stringify({
    contents: [{ parts: [{ text: input }] }],
    generationConfig: { responseMimeType: "application/json" },
  }),
});
if (!res.ok) throw new Error(`Gemini error ${res.status}: ${await res.text()}`);

const data = await res.json();
const text = data.candidates[0].content.parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
const json = text.replace(/^\s*```(?:json)?/i, "").replace(/```\s*$/, "").trim();
const questions = JSON.parse(json).questions.filter((q) =>
  subjects.includes(q.t) && q.p && q.a.length >= 15 && q.a.every((a) => a.names.length));
if (questions.length < 5) throw new Error("Too few usable questions returned");

writeFileSync("daily.json", JSON.stringify({ date, questions: questions.sort(() => Math.random() - 0.5).slice(0, 7) }));
console.log(`Saved ${questions.length} questions for ${date}`);
