# Revillion

A free GCSE revision game. You get a "name any…" question, 25 seconds, and one answer to type. The less obvious your answer, the deeper your submarine dives.

Play it at **revillion.uk**. It works on phones and laptops, and there is nothing to install.

Revillion is an original game. It is not affiliated with any exam board or other revision site.

---

## How a game works

1. Pick your subjects (and optionally topics inside them), then press **Daily dive**, **Free dive** or **Crew dive**.
2. Each run is up to **7 questions**. Every question gives you a 3 second "Descending begins in 3…" count, then **25 seconds** to answer.
3. Type one answer and press **DIVE** (or Enter). If your answer needed autocorrecting, the game tells you what it will count as and asks you to confirm.
4. Your answer gets a **rank**, and the submarine sinks a set distance for that rank. Depth carries over from question to question, so the seabed is only reached if every answer is a 100.

### Ranks

| Points | Rank | Colour | Sink (7 questions) |
|---|---|---|---|
| 0 | Empty net | grey | 0 m |
| 20 | Plankton | light grey | 120 m |
| 40 | Schooler | light blue | 200 m |
| 60 | Rare catch | red | 300 m |
| 80 | Deep cut | purple | 400 m |
| 100 | One in a Revillion | gold | 500 m |

Every question has at least one answer at each rank and exactly one answer worth 100, and that one is meant to be rare and a bit fun.

### Game modes

- **Daily dive** – today's questions. Everyone with the same subjects gets the same dive, so scores can be compared. Computer Science, Science, Spanish and Economics also get an **Exam style** question each day, worded like a real exam paper (always original, never copied from a past paper).
- **Free dive** – a random mix that favours questions you haven't seen yet. The results screen gives a code so friends can play the exact same questions.
- **Crew dive** – a live game with friends on their own devices, using a room code.
  - *Take turns*: last player afloat wins.
  - *Rare race*: everyone answers at once, hidden. The correct answer said by the fewest people wins the round. Up to 40 players.

- **Endless dive** – three lives and no seabed. Keep answering until you miss three times and see how deep you get.

- **Revision pile** – any question you score under 40 on goes into a pile on your device. Press **Revision pile** on the home screen (or at the end of a dive) to replay them; get one right and it leaves the pile.

### End of a run

The results screen lists every question with your answer, plus all the accepted answers colour-coded by rank. If you think a rejected answer should have counted, press **Should count**. You don't need an account to do that.

### Your swimmer

You dive as a **shrimp** that rocks as it sinks and stretches out, with sparkles, when you give a rare answer. In Settings you can swap it for the krill or a submarine and change its paint. Paints unlock as you play more days.

### Themes and settings

**Settings & account** on the home page has sound on/off, the theme (**Deep sea**, or the classic **Space** rocket theme for signed-in players) and optional Google sign-in.

---

### Offline play

Signed-in players can press **Download for offline play** in Settings. Free dive, Endless dive, the Archive and the revision pile then work with no signal. Crew dives and sign-in need a connection. This uses the `sw.js` file, which must sit next to `index.html` in the repo.

---

## Subjects

OCR Computer Science (J277), AQA English Literature, AQA English Language, AQA Combined Science Trilogy, AQA Triple Science, Edexcel History, OCR Economics, Edexcel Maths, AQA Further Maths, AQA Spanish and Geography.

Questions may go beyond the specification but should never conflict with it.

---

## Fair answers

- **Reports** – answers players report are reviewed, and the ones that are correct are added automatically.
- **Rarity** – rank points are tuned from how often real players give each answer. A common answer drifts down the ranks and a rare one drifts up.
- **No repeats** – new daily questions never repeat an earlier one.

---

## Accounts (optional)

The more days you dive, the more submarine paint jobs you unlock in Settings (after 3, 7, 14 and 30 days played, not in a row). Your revision pile follows your account when you sign in.

Signing in with Google saves your streak, best score and chosen subjects, and lets you add friends. Playing, reporting answers and Crew games all work without an account.

---

## Privacy

Playing needs no account. The only things sent anywhere are anonymous answer counts (to tune rarity) and answer reports (the question and the typed answer). Signed-in profiles store a display name, friend code, streak, best score, friend list and chosen subjects.

---

## Credits

Built by Jesse Steele with Claude. Pixel art, sounds and effects are all drawn in code. Exam board names are used only to say which specification a question follows.
