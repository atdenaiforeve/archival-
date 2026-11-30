# ARCHIVAL: how to add folders and files

This is the instruction sheet. Paste the whole thing (or the "PROMPT" block at the bottom) into ChatGPT, then tell it what you want, e.g. *"Make 5 folders of written records about containment incidents, 4 files each."*

The `_templates` folder is not published on the website (folders starting with `_` are ignored by GitHub Pages). It is only for you and ChatGPT.

---

## The three collections

| Collection | Page | What gets added | Where the data goes |
|---|---|---|---|
| Written records (DOC-001) | `documents/index.html` | **Folders** that each hold **text documents** | `FOLDERS` list in that page + one `.html` per document in `documents/files/` |
| Audio transmissions (AUD-001) | `audio/index.html` | Audio files | `TRANSMISSIONS` list in that page + the audio file in `audio/files/` |
| Visual evidence (VIS-001) | `visual/index.html` | Photos or videos | `EVIDENCE` list in that page + the file in `visual/files/` |

Each list starts empty (`[]`). Adding entries to the list is all that is needed. The page builds the cards, counts and viewer by itself.

---

## A. Written records (folders and text files)

### Step 1. Make one `.html` file per document
Copy `_templates/written-record.html` to `documents/files/<slug>.html`
(slug = lowercase, hyphens, no spaces, e.g. `incident-report-0417.html`).
Replace every `{{PLACEHOLDER}}`:

| Placeholder | Meaning | Example |
|---|---|---|
| `{{DOCUMENT_CODE}}` | Unique code, never reused | `FARB-INC-0417` |
| `{{DOCUMENT_TITLE}}` | Title in capitals | `CONTAINMENT INCIDENT REPORT` |
| `{{RECORD_SERIES}}` | Series / folder theme | `INCIDENT REPORTS` |
| `{{YEAR}}` | Year of the record | `2022` |
| `{{CLASSIFICATION}}` | Marking | `RESTRICTED` |
| `{{DOCUMENT_TYPE}}` | Kind of document | `REPORT` / `MEMO` / `LOG` / `LETTER` |
| `{{DATE_LINE}}` | Date text | `14 MARCH 2022` |

Write the text of the document inside `<div class="doc-body">`. Only these tags are allowed: `<p>`, `<h2>`, `<ul><li>`, `<ol><li>`. Add as many as needed. For a blacked-out word use `<span class="redact">hidden words</span>`.

### Step 2. Add the folder to the list
In `documents/index.html`, find `const FOLDERS = [];` and put folders inside the brackets (comma between folders):

```js
const FOLDERS = [
  { code: "FARB-DOC-010",
    name: "CONTAINMENT INCIDENT REPORTS",
    created: "2022",
    series: "INCIDENT REPORTS",
    summary: "Reports filed after containment events.",
    password: "4821",
    createdBy: "Employee Name",
    employees: [
      { name: "Full Name", date: "2022-03-14", role: "Optional job title" },
      { name: "Another Name", date: "2022-04-01" }
    ],
    files: [
      { title: "FARB-INC-0417 // CONTAINMENT INCIDENT REPORT", href: "files/incident-report-0417.html", details: "REPORT · 2022" },
      { title: "FARB-INC-0418 // FOLLOW-UP REVIEW",            href: "files/incident-review-0418.html", details: "REPORT · 2022" }
    ] },
  { code: "FARB-DOC-011", name: "…", created: "…", series: "…", summary: "…", files: [ … ] }
];
```

**Employees area (optional).** Add an `employees` list to a folder and an **EMPLOYEES** button appears next to **FILES** once the folder is open. It shows a small scrollable list of names, each with the date that record was made (`MADE 2022-03-14`), and a filter box. `name` and `date` are what get shown; `role` is optional. A folder can have employees, files, or both. Use only names already given to you or ones I ask you to create; never reuse a name/ID from the existing registers for a different person.

**Passwords (fake, for atmosphere only).** Add `password: "…"` to a folder to lock it. Clicking the folder opens a small panel showing the date created, folder name, file count and a password box with a CONFIRM button (Enter also works). A wrong password shows a red **ACCESS DENIED** and stays locked; the right one (after CONFIRM or the Enter key) shows a green **ACCESS GRANTED** and the button turns into **ENTER**. Pressing ENTER opens the folder. A SHOW/HIDE button reveals what was typed. The back arrow (top left) closes the panel if the wrong folder was clicked. Leave `password` out and the folder opens straight away. Passwords can be ANY text of ANY length (up to 1,000 characters): digits, letters, symbols, spaces, accents. The match is exact and case-sensitive (spaces count). In the list, write the password as a normal JavaScript string; if it contains a double quote write it as `\"` and a backslash as `\\`. I choose the passwords myself, so use exactly the ones I give you. They are stored in plain text in the page, so never reuse a real password. Do not reuse the personnel folder's real access code.

Folder codes go `FARB-DOC-010`, `011`, `012`… (the existing locked personnel folder is `FARB-PER-001`; leave it alone).

---

## B. Audio transmissions

1. Put the file in `audio/files/` (mp3 is safest), e.g. `audio/files/log-001.mp3`.
2. In `audio/index.html`, find `const TRANSMISSIONS = [];` and add entries:

```js
const TRANSMISSIONS = [
  { id: "AUD-001-001", title: "NIGHT SHIFT VOICE LOG", src: "files/log-001.mp3",
    length: "03:12", recorded: "2022-03-14", classification: "RESTRICTED",
    summary: "Short description shown under the player." }
];
```

IDs count up: `AUD-001-001`, `AUD-001-002`, …

## C. Visual evidence

1. Put the file in `visual/files/` (jpg/png for photos, mp4 for video).
2. In `visual/index.html`, find `const EVIDENCE = [];` and add entries:

```js
const EVIDENCE = [
  { id: "VIS-001-001", title: "ENTRANCE CAMERA STILL", type: "image", src: "files/entrance.jpg",
    recorded: "2022-03-14", classification: "RESTRICTED", summary: "Short description." },
  { id: "VIS-001-002", title: "CORRIDOR FOOTAGE", type: "video", src: "files/corridor.mp4", poster: "files/corridor-thumb.jpg",
    recorded: "2022-03-14", classification: "RESTRICTED", summary: "Short description." }
];
```

`poster` is optional for video (a thumbnail image).

---

## D. Optional: update the home-page counts
Home page (`index.html`) shows static text on the three folder cards (e.g. `8 files catalogued`, `No records yet`). After adding material, change that text by hand to match. The collection pages update their own counts.

---

## Rules (ChatGPT must follow these)

1. **Never write out what FARB stands for.** Only ever use the letters "FARB".
2. **Do not edit or delete anything that already exists.** Do not touch `documents/2019.html` to `2026.html`, the existing personnel folder (`FARB-PER-001`), employee names, IDs, jobs, clock-in times or access codes.
3. **Never touch** `assets/js/archid.js` or anything about ARCHID, cookies, pairing or access codes.
4. Do not change any CSS or JavaScript. Only add list entries and new `.html` files.
5. Plain HTML only. No frameworks, no external links, no images from other websites.
6. Codes and IDs must be unique. Check the existing ones before inventing new ones.
7. Tone: dry, official, government records language. Written records are fiction for this archive.
8. Keep the folder structure: `documents/files/`, `audio/files/`, `visual/files/`.
9. After a batch, double-check every `href`/`src` path matches a real file name exactly (lowercase, no spaces).

---

## PROMPT (paste this into ChatGPT, then add your request)

> I run a fictional government records website called ARCHIVAL. Use the instruction sheet I pasted. I will tell you how many folders and documents to make. For each document, give me the complete finished `.html` file (copy of `written-record.html` with every placeholder filled in and the body text written out in an official, dry, records-office tone), the file name to save it as in `documents/files/`, and then one ready-to-paste `FOLDERS` list block that references all the files, giving each folder a different `password` (and tell me what each password is). Make every code unique and sequential. Never spell out what FARB stands for. Do not change existing records or any code besides what the sheet says. My request: …

---

## E. Big registers (thousands of names): how to keep them fast

The 2024, 2025 and 2026 registers use `assets/js/archival-roster.js`. It draws page 1 straight away, loads the rest in the background, and builds the search index once. To make a new big register (for example 2027) stay fast:

1. Split the names into text files of about **1,000 lines each**, named `documents/2027-personnel-01.txt`, `-02.txt`, … Each line is `ID | Name | Department | Job title`, exactly like the 2025 files.
2. Copy `documents/2025.html` to `documents/2027.html` and change the year/text. Its last script line is `ARCHIVAL_ROSTER.mount({ segments: [...], expected: N, rolesUrl: "2025-jobs.json" })`: list every segment file in order, set `expected` to the total number of names, and point `rolesUrl` at a new `2027-jobs.json` (a JSON list of `[code, department, title, summary]` rows, like `2025-jobs.json`). Job catalogues live in these `.json` files, never inside the `.html`.
3. Never put thousands of rows straight into the `.html` file (that is what made the old 2023 page slow). Keep names in the `.txt` segments.
4. Never reorder or edit lines in existing `.txt` files; only add new files.

---

## F. The existing personnel folder (FARB-PER-001): set its password and "created by"

Its settings are two lines at the top of the last big `<script>` in `documents/index.html` (search for `PERSONNEL_ACCESS_CODE`):

```js
const PERSONNEL_ACCESS_CODE = '2019';   // any text, any length, any characters; exact match, case-sensitive
const PERSONNEL_CREATED_BY  = '';       // name of the employee who made the folder; '' shows NOT RECORDED
```

- Change only those two values. Do not touch anything else in that script (it also contains the ARCHID save/restore code, which must stay exactly as it is).
- Both are fictional. If a value contains `'` or `\`, escape it with a backslash.
- The folder panel shows the name as **CREATED BY**. Use a real name from the registers only if I tell you which employee; otherwise ask me. Never invent an ID for them.
- New folders get the same field: `createdBy: "Employee Name"` in their `FOLDERS` entry (optional).
- After changing the code, check it by opening the folder, typing the code, pressing Enter, then pressing ENTER again.
