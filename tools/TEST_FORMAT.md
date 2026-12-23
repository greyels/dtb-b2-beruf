# Modelltest data format (DTB B2 Beruf)

Each Modelltest is one file `app/tests/testNN.js` (NN = 01..12). The app loads it with a
plain `<script>` tag, so the file must look exactly like this:

```js
window.DTB_TESTS = window.DTB_TESTS || [];
window.DTB_TESTS.push({ ...test object... });
```

Write the object as JSON-compatible JavaScript (double-quoted keys and strings are fine).
Check the file with:

```bash
node tools/validate.mjs app/tests/testNN.js
```

The file must pass with **0 errors**. Fix warnings when they are about length or balance.

---

## General content rules

- Level: **B2**, work context ("Deutsch-Test fuer den Beruf"). Real, natural German.
  Use correct umlauts and ß (ä ö ü Ä Ö Ü ß) in all German text.
- **All content must be original.** Do not copy names, companies, sentences or situations from
  any published test book. Invent new people, companies, places and products.
- Every closed task has exactly **one** correct answer that is clearly supported by the text or
  script. Distractors must be plausible: they use words from the text but change the meaning
  (wrong person, wrong time, negation, "only" vs "also", future vs past, etc.).
- **Paraphrase the correct answer.** The correct option (or the matching text) must not repeat
  the key words of the task. The wrong options should share *more* words with the text or the
  task than the correct one. A learner who only matches words must fail. See
  "Task style per part" below for the rules of each part.
- Mix the correct letters. Over the whole test, no letter (a/b/c) should be correct in more than
  about 45 % of the a/b/c tasks. Richtig/falsch: about half true, half false.
- Every closed task has an `explain` field: 1-2 short German sentences that quote or point to
  the evidence ("Im Text steht: ... Deshalb ist b richtig."). This is shown to the learner after
  checking.
- Text fields: plain text. Use `\n\n` between paragraphs and `\n` for a line break. No HTML,
  no Markdown.
- Audio scripts (`script`) are lists of lines `{ "s": "Name or role", "g": "m" | "f", "t": "text" }`.
  `g` selects a male or female voice. A monologue (phone message, presentation) is one speaker,
  split into several lines of 1-3 sentences each. Write spoken German: short sentences, fillers
  like "also", "na ja", "genau", repairs, but no stage directions in `t`.
  After a change to a script, record the changed lines again: see "Audio" in the README.

---

## Task numbering (fixed, 1-58)

| Part | Nr | Type |
|---|---|---|
| Lesen Teil 1 | 1-5 | match 5 persons to 8 texts a-h (3 texts unused) |
| Lesen Teil 2 | 6-9 | 2 texts; per text 1 richtig/falsch (6, 8) + 1 a/b/c (7, 9) |
| Lesen Teil 3 | 10-13 | match 4 forum questions to 6 answers a-f; exactly ONE question has no answer -> "x" |
| Lesen Teil 4 | 14-18 | 1 meeting record (Protokoll), 5 a/b/c |
| Lesen und Schreiben | 19-20 | 2 a/b/c about a forwarded customer complaint |
| Lesen und Schreiben | 21 | write a reply email to the complaint |
| Hoeren Teil 1 | 22-27 | 3 dialogues; per dialogue 1 richtig/falsch (22, 24, 26) + 1 a/b/c (23, 25, 27) |
| Hoeren Teil 2 | 28-31 | 4 short dialogues, match to 6 statements a-f (2 unused) |
| Hoeren Teil 3 | 32-35 | 1 presentation with questions from the audience, 4 a/b/c |
| Hoeren Teil 4 | 36-40 | 5 phone messages, 1 a/b/c each |
| Hoeren und Schreiben | 41 | 1 phone message, reason for the call: a Angebot / b Bestellung/Buchung / c Beschwerde |
| Hoeren und Schreiben | 42-45 | phone note (name, firm, phone, infos, to do) |
| Sprachbausteine Teil 1 | 46-51 | text with 6 gaps, box of 10 words a-j |
| Sprachbausteine Teil 2 | 52-57 | text with 6 gaps, a/b/c per gap |
| Schreiben | 58 | forum post, choose Thema A or B |
| Sprechen | - | Teil 1 (topics), Teil 2 (small talk), Teil 3 (solve a problem) |

---

## Target lengths (words, approximate)

These targets follow the real exam tasks (word counts of the variants that exam takers
reported, compared in December 2026). The validator warns when a text is more than 15 % below
or 20 % above the target.

| Item | Words |
|---|---|
| Lesen T1: each person line | 8-14 |
| Lesen T1: each text a-h | 35-50 |
| Lesen T2: each text | 180-250 |
| Lesen T3: each question post | 30-45 |
| Lesen T3: each answer post | 30-50 |
| Lesen T4: Protokoll (text of the TOPs, without the header) | 460-540 |
| L+S: original customer email | 110-160 |
| Hoeren T1: each dialogue | 200-320 |
| Hoeren T2: each dialogue | 120-190 |
| Hoeren T3: presentation (with audience questions) | 620-750 |
| Hoeren T4: each message | 60-110 |
| H+S: message | 60-130 |
| Sprachbausteine T1 text | 120-160 |
| Sprachbausteine T2 text | 120-160 |
| Model answer 21 | 130-180 |
| Model answers 58 A/B | 140-180 each |

---

## Task style per part

These rules come from a comparison of the app tests with real exam tasks. The real tasks are
harder mainly because the answers are paraphrased and because some task types differ. Use them
only for the *type* of task. All content stays original.

### Lesen

- **Teil 1 (1-5):** short person lines ("Name + what they need", one sentence). The texts a-h
  are teasers about general working life (labour law, applications, working abroad, starting a
  business, conflicts at work, further training), often ending with a question. They are not
  only about the sector of the test. The matching text shares at most one content word with
  the person line. At least two other texts share more words with it: the same topic from the
  employer's view, another target group, or another step of the same process.
- **Teil 2 (6-9):** each text is one continuous text with one title, for example
  "Willkommensmappe: Arbeitszeit". No subheadings. Formal style: Passiv, "sein + zu"
  ("Anträge sind ... einzureichen"), "sofern", noun style. MC stems are sentence beginnings
  ("Neue Mitarbeitende ..."), not questions.
- **Teil 3 (10-13):** topics from general working life (sick leave, parental leave, holidays,
  working time, the way to work, pension, side jobs, internships). Some answers are indirect
  ("Schau mal in deinen Arbeitsvertrag"). The "x" question has a near-miss post: the same key
  words, but a different condition or group (for example the post is about employees, the
  question is about interns). Do not reuse an "x" topic from another test.
- **Teil 4 (14-18):** always a Protokoll. Header (`meta`): date, place, Protokoll, and 6-9
  participants with initials and role, for example `["Anwesend", "Karin Lenz (KL, Leitung
  Vertrieb), ..."]`. Sections: TOP 1 Begrüßung / Genehmigung des letzten Protokolls, 4 topic
  TOPs, TOP 6 Sonstiges. In the text, people appear only with their initials ("KL und TR
  erarbeiten ein Konzept"). The tasks use full names, so the learner must use the header.
  Stems are short subjects in TOP order ("Das Jobticket ...", "Frau Lenz ..."). Sometimes a
  TOP is moved forward or postponed. No long case stems.

### Lesen und Schreiben (19-21)

- The original email is always a **complaint** from a customer or partner to your company.
- The forward note of the team leader is prose (3-4 sentences), not a list. It has 3-4
  instructions. Use this mix across the tests: apologize; explain the reason (in about 4 of 12
  tests the reason is *not* given and the learner must invent a plausible one); offer a
  solution with a date; offer compensation **or** politely refuse a demand (for example "not
  our fault", "the demanded 60 % is too much", "only for an extra fee").
- Item 20 sometimes asks about the company's position, which is only in the forward note.
- Checklist for 21: include "Nur die Punkte der Teamleitung umsetzen, nichts dazu erfinden
  (zum Beispiel keinen Rabatt, wenn er nicht genannt ist)".

### Hören

- **Teil 1 (22-27):** the richtig/falsch items (22, 24, 26) test the gist: topic, purpose or
  roles ("In dem Gespräch geht es um ...", "Frau X nimmt eine Reklamation entgegen"). Make a
  false item with a small shift (wrong role, "neue" instead of existing rules, "umtauschen"
  instead of "ersetzen"). The a/b/c stems are sentence beginnings with a subject. In the real
  exam about one dialogue in three has 3 or more speakers (see "Voices" below).
- **Teil 2 (28-31):** the statements a-f are general opinions ("Man sollte ...", "Für manche
  ist ... selbstverständlich"), not "Die Person ...". The correct statement sums up the
  conversation. The speakers do not agree.
- **Teil 3 (32-35):** presenter plus people from the audience (2-4 in the real exam). Stems are noun phrases
  ("Die Begehung der Fluchtwege ..."), not "Was antwortet X auf die Frage nach ...". Use
  distractors about status (decided vs still open), frequency, who does it, and simple
  counting (3 trained first-aiders vs 5 required).
- **Teil 4 (36-40):** the stem is only the caller's name ("Frau Hartmann ..."); the options
  describe the purpose of the call. Each message has one role-swap distractor (caller,
  listener and a third person swapped) and, if possible, one "already done vs still to do"
  distractor. Paraphrase the correct option.
- **Voices:** the app gives each speaker name (`s`) its own voice, chosen by `g`. The first
  woman and the first man use the voices set in the settings; further speakers of the same gender
  get another German voice or, if there is none, the same voice with another pitch. So a speaker
  name must always have the same `g` (the validator checks this), and two people must not share
  a name. In Hören Teil 1, one dialogue per test has 3 speakers, two of them of the same gender.

### Hören und Schreiben (41-45)

- Across the 12 tests, the reason for the call (41) is about 4 × a Angebot (a supplier answers
  your request with an offer: price, delivery time, conditions), 4 × b Bestellung/Buchung and
  4 × c Beschwerde.
- The caller always spells the name, with commas: "Malchow, ich buchstabiere: M, A, L, C, H,
  O, W." The phone number is read in digit groups and repeated once.
- `note.infos` has 3-4 facts, mostly numbers, dates and names.
- `keywords.infos` has **one entry per fact**, in the same order as `note.infos`. An entry is a
  list of alternative keywords; the fact counts as found when one of them is in the notes.
  Item 44 gives 4 points × (facts found / all facts), rounded down to 0.5. Do not use a keyword
  that also fits another fact, and do not use a single digit alone.
- `keywords.todo`: use "rückruf", not "zurückruf". The check looks for the keyword inside the
  learner's text, so "rückruf" matches both "Rückruf" and "zurückrufen".

### Sprachbausteine (46-57)

- **Teil 1 (46-51):** a first-person letter from an applicant or employee (application, contract
  questions, resignation, trial day, further training). The word box mixes word types:
  connectors (about 3), prepositions (2), adverbs or adjectives (BESTIMMT, SICHER), da-/wo-words,
  pronouns or articles, and particles or set phrases. Not only one word type per test.
- **Teil 2 (52-57):** a business-to-business letter (cancellation, reply to a complaint,
  payment reminder, offer, order confirmation, wrong or late delivery). At least 4 of the 6
  gaps test noun-verb pairs or fixed business phrases, with options of 1-4 words that have the
  same grammar but a different meaning ("Skonto gewähren / Rabatt wünschen / Ermäßigung
  bezahlen", "in Höhe von", "Zahlung ist eingegangen"). Not mainly verb endings.
- No text type and no first sentence may repeat across the 12 tests.

### Schreiben (58)

- Each forum topic is used at most once in the 12 tests. Typical topics: perks that cost
  something, bans, working time models, further training, office space, team events, the
  environment. A theme states a plan and its condition ("Alle sollen ... Dafür ...").
- The model answers use one register (Du or Sie) for the whole post.

### Sprechen

- **Teil 1:** the real exam uses one fixed set of general topic types. Cover these types across
  the 12 tests, with new wording: an employer or company, a good working environment, career
  choice, a professional role model, job search or applications in a country, a job interview
  in a country, a product or service (features, benefit, pros and cons), an own business idea.
  Use "Weiterbildung" in at most 3 tests. At least one examiner question per topic asks for a
  reason or a comparison ("Warum gerade ...?", "Wie ist das in Ihrem Land?"). The model
  monologue follows the hints, has a short introduction, a clear order and a short end.
- **Teil 1C:** in the exam the partner talks about another topic, and the learner then explains
  one aspect of it (about 30 seconds, 2 points). `partner` is that talk: one speaker, about
  90 seconds, with 3-4 concrete details (a reason, an example, a number). The question asks
  about ONE aspect that needs a short explanation, not a single word.
- **Teil 2:** include prompts about a company rule ("Findest du das fair?", "Was hältst du
  davon?") and about company events, not only "how was it" questions.
- **Teil 3:** most situations are a customer complaint, a supplier or delivery failure, or
  broken equipment; at most 2 of 12 tests are about sick colleagues. The points are short
  questions ("Kunden: Wie informieren? Was anbieten?", "Lieferant: Was fordern?") and most
  tests have a "Langfristig: ...?" point. Do not give the solution in the points. The model
  dialogue has 14-20 lines and 350-450 words (about 4 minutes).

---

## Object structure

Below is the complete structure. `...` marks repeated items. Counts are fixed.

```js
{
  "id": "mt01",                       // "mt" + NN
  "title": "Modelltest 1",
  "sector": "Logistik und Lager",     // the job sector this test focuses on
  "summary": "One German sentence about the topics of this test.",

  "lesen": {
    "teil1": {
      "situation": "Sie lesen ... und möchten ... Entscheiden Sie, welcher Text a-h zu welcher Person 1-5 passt.",
      "persons": [ { "nr": 1, "text": "Name + what they want/need." }, ... 5 items, nr 1-5 ],
      "texts": [ { "key": "a", "title": "Headline", "text": "Teaser text ..." }, ... 8 items, keys a-h ],
      "answers": { "1": "e", "2": "a", "3": "h", "4": "f", "5": "c" },   // 5 different letters
      "explain": { "1": "...", "2": "...", "3": "...", "4": "...", "5": "..." }
    },
    "teil2": {
      "situation": "Sie lesen Informationen für neue Mitarbeitende ... ",
      "texts": [
        {
          "doc": { "title": "Urlaubsplanung", "meta": [], "sections": [ { "heading": "", "text": "..." } ] },
          "tasks": [
            { "nr": 6, "type": "rf", "text": "Statement ...", "answer": true, "explain": "..." },
            { "nr": 7, "type": "mc", "text": "Stem ...", "options": { "a": "...", "b": "...", "c": "..." }, "answer": "b", "explain": "..." }
          ]
        },
        { "doc": { ... }, "tasks": [ { "nr": 8, "type": "rf", ... }, { "nr": 9, "type": "mc", ... } ] }
      ]
    },
    "teil3": {
      "situation": "Sie lesen in einem Forum ... Für eine Frage gibt es keine passende Antwort.",
      "forumTitle": "Forum: ...",
      "questions": [ { "nr": 10, "author": "Thomas", "text": "..." }, ... 4 items, nr 10-13 ],
      "posts": [ { "key": "a", "author": "Alexandra", "text": "..." }, ... 6 items, keys a-f ],
      "answers": { "10": "c", "11": "e", "12": "x", "13": "d" },   // exactly one "x", others different
      "explain": { "10": "...", "11": "...", "12": "...", "13": "..." }
    },
    "teil4": {
      "situation": "Lesen Sie das Protokoll ...",
      "doc": {
        "title": "Protokoll der Teambesprechung",
        "meta": [ ["Datum", "12. März"], ["Ort", "Raum 3.14"], ["Protokoll", "TR"], ["Anwesend", "Karin Lenz (KL, Leitung Vertrieb), ... 6-9 people"] ],
        "sections": [ { "heading": "TOP 1: Begrüßung", "text": "..." }, ... ]
      },
      "tasks": [ { "nr": 14, "type": "mc", "text": "...", "options": {...}, "answer": "c", "explain": "..." }, ... nr 14-18 ]
    }
  },

  "lesenSchreiben": {
    "situation": "Ihre Teamleitung leitet Ihnen diese E-Mail weiter und bittet Sie zu antworten.",
    "forward": { "from": "Name (Rolle)", "subject": "FW: ...", "body": "Internal note: what you must do in the reply (2-3 concrete points)." },
    "original": { "from": "Name, Firma", "to": "Name", "subject": "...", "body": "Customer/partner email ..." },
    "tasks": [ { "nr": 19, "type": "mc", ... }, { "nr": 20, "type": "mc", ... } ],
    "writing": {
      "nr": 21,
      "task": "Schreiben Sie eine E-Mail an ... Setzen Sie alle Punkte Ihrer Teamleitung um. Achten Sie auf angemessene Sprache (Anrede, Höflichkeit, formelle Sprache).",
      "points": [ "point 1 from the forward", "point 2", "point 3" ],
      "checklist": [ "Betreff und passende Anrede", "...", "Grußformel" ],
      "modelAnswer": "Betreff: ...\n\nSehr geehrter Herr ...,\n\n..."
    }
  },

  "hoeren": {
    "teil1": {
      "dialogues": [
        {
          "title": "Gespräch 1",
          "script": [ { "s": "Chefin", "g": "f", "t": "..." }, { "s": "Jonas", "g": "m", "t": "..." }, ... ],
          "tasks": [ { "nr": 22, "type": "rf", ... }, { "nr": 23, "type": "mc", ... } ]
        },
        { ... nr 24, 25 ... },
        { ... nr 26, 27 ... }
      ]
    },
    "teil2": {
      "topic": "Short topic of the 4 dialogues, e.g. 'Teilzeit'",
      "statements": [ { "key": "a", "text": "..." }, ... 6 items, keys a-f ],
      "dialogues": [ { "nr": 28, "script": [ ... ] }, ... 4 items, nr 28-31 ],
      "answers": { "28": "d", "29": "a", "30": "f", "31": "b" },   // 4 different letters
      "explain": { "28": "...", "29": "...", "30": "...", "31": "..." }
    },
    "teil3": {
      "title": "Topic of the presentation",
      "slides": [ "Short slide heading 1", "Heading 2", "Heading 3", "Heading 4" ],
      "script": [ { "s": "Referentin", "g": "f", "t": "..." }, { "s": "Mitarbeiter", "g": "m", "t": "Zwischenfrage ..." }, ... ],
      "tasks": [ { "nr": 32, "type": "mc", ... }, ... nr 32-35 ]
    },
    "teil4": {
      "messages": [
        { "nr": 36, "script": [ { "s": "Herr Brandt", "g": "m", "t": "..." }, ... ],
          "task": { "nr": 36, "type": "mc", "text": "Herr Brandt ...", "options": {...}, "answer": "a", "explain": "..." } },
        ... 5 items, nr 36-40
      ]
    }
  },

  "hoerenSchreiben": {
    "situation": "Sie hören eine telefonische Mitteilung. Informieren Sie Ihre Kollegin. Notieren Sie die Informationen.",
    "script": [ { "s": "Frau ...", "g": "f", "t": "..." }, ... ],
    "task41": { "nr": 41, "answer": "b", "explain": "..." },     // a Angebot, b Bestellung/Buchung, c Beschwerde
    "note": {                                                   // the correct phone note (solution)
      "anrede": "Frau",                 // "Herr" or "Frau"
      "name": "Schmidtbauer",
      "firma": "Böttcher GmbH",
      "telefon": "089 25345222",
      "infos": [ "short fact 1", "short fact 2", "short fact 3" ],   // 2-4 items
      "todo": "What the colleague must do."
    },
    "keywords": {                       // for automatic checking of the learner's notes (lower case, short)
      "name": [ "schmidtbauer" ],
      "telefon": [ "25345222" ],        // digits only
      "infos": [ ["kaffeeautomat", "s 120"], ["2 stück", "zwei"], ["399"] ],   // one list of alternatives per fact of note.infos
      "todo": [ "bestätig", "liefertermin" ]
    }
  },

  "sprachbausteine": {
    "teil1": {
      "situation": "Lesen Sie den Text. Welche Wörter a-j passen in die Lücken 46-51? Jedes Wort nur einmal. Nicht alle Wörter passen.",
      "words": { "a": "SEITDEM", "b": "...", ... 10 items, keys a-j, UPPER CASE },
      "text": "Betreff: ...\n\nSehr geehrte ...,\n\n... {{46}} ... {{47}} ...",   // each of {{46}}..{{51}} exactly once
      "answers": { "46": "d", "47": "h", "48": "j", "49": "f", "50": "g", "51": "b" },   // 6 different letters
      "explain": { "46": "...", ... }
    },
    "teil2": {
      "situation": "Lesen Sie den Text. Welcher Ausdruck (a, b oder c) passt in die Lücken 52-57?",
      "text": "... {{52}} ... {{57}} ...",     // each of {{52}}..{{57}} exactly once
      "gaps": [ { "nr": 52, "options": { "a": "...", "b": "...", "c": "..." }, "answer": "b", "explain": "..." }, ... nr 52-57 ]
    }
  },

  "schreiben": {
    "nr": 58,
    "situation": "In Ihrer Firma gibt es ein Forum ... Schreiben Sie einen Forumsbeitrag zu Thema A oder B. Begründen Sie Ihre Meinung, nennen Sie Beispiele, gliedern Sie den Text.",
    "themes": [
      { "key": "A", "title": "...", "text": "1-2 sentences describing the plan or statement." },
      { "key": "B", "title": "...", "text": "..." }
    ],
    "checklist": [ "Einleitung mit Bezug zum Thema", "eigene Meinung mit Begründung", "...", "Schluss" ],
    "modelAnswers": { "A": "...", "B": "..." }
  },

  "sprechen": {
    "teil1": {
      "topics": [
        {
          "title": "Beschreiben Sie ...", "hints": "(z. B. ..., ..., ...)",
          "questions": [ "examiner question 1 (1B)", "question 2", "question 3" ],   // exactly 3, about THIS topic
          "modelMonologue": "A model talk for 1A, first person, about 2 minutes (200-260 words)."
        }, ... 4 items
      ],
      "usefulPhrases": [ "...", ... 5-8 items ],
      "partner": {                                   // Teil 1C
        "topic": "Short title of the topic the partner talks about",
        "script": [ { "s": "Frau Okon", "g": "f", "t": "..." }, ... ],   // one speaker, 150-220 words
        "question": "Ihre Partnerin hat über ... gesprochen. Erklären Sie bitte noch einmal, ...",
        "modelAnswer": "A model answer of about 30 seconds (40-70 words)."
      }
    },
    "teil2": {
      "prompts": [ "Informal question from a colleague (Du-form) ...", "second question ..." ],
      "modelReplies": [ "Model reply to prompt 1 (60-100 words, Du-form, ends with a counter-question)", "..." ],
      "usefulPhrases": [ "...", ... 5-8 items ]
    },
    "teil3": {
      "situation": "Sie arbeiten ... Problem ...",
      "task": "Überlegen Sie gemeinsam, wie Sie ... Sprechen Sie darüber, was zu tun ist und wer was übernimmt.",
      "points": [ "Stichpunkt 1", "Stichpunkt 2", "Stichpunkt 3", "Stichpunkt 4" ],
      "usefulPhrases": [ "...", ... 5-8 items ],
      "modelDialogue": [ { "s": "A", "g": "f", "t": "..." }, { "s": "B", "g": "m", "t": "..." }, ... 8-12 lines ]
    }
  }
}
```

Field rules the validator checks:

- `type: "rf"` tasks have `answer: true | false` and no `options`.
- `type: "mc"` tasks have `options` with exactly `a`, `b`, `c` and `answer` in `a | b | c`.
- `nr` values must match the table above.
- `explain` must be present and non-empty for every closed task (1-20, 22-41, 46-57).
