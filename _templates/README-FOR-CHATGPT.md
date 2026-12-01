# ARCHIVAL: instructions for ChatGPT (data only)

**The split of jobs.** Claude built all the visuals, styling, animation, loading speed and code. ChatGPT only supplies **data**: folders, passwords, who made each folder, dates, employee names, and the text of documents.

## The golden rule

ChatGPT edits **only these**:

1. `documents/folders-data.js`: every folder and its settings (the one file with all the labels).
2. New files it creates inside `documents/files/` (document pages `.html`, employee lists `.txt`).
3. The `"audio"` and `"visual"` lists inside that same data file (section D), if asked.

ChatGPT must **never** edit any other file: no `.css`, no other `.js`, no `index.html` pages, no existing records (`2019.html` to `2026.html` and their `.txt`/`.json` data files), nothing in `assets/`, and never anything about ARCHID. If something visual looks wrong, tell Claude; do not fix it yourself.

Other rules:
- Never write out what "FARB" stands for. Only the letters FARB.
- Everything is fictional, including passwords. I choose the passwords; use exactly the ones I give you.
- Codes are unique and count up (`FARB-DOC-010`, `011`, ...). Employee names must be unique within a folder.
- Plain text/HTML only. No external links or images.

---

## A. The data file: `documents/folders-data.js`

It is the text `window.ARCHIVAL_DATA = { ... };` where `{ ... }` is **valid JSON** (double quotes, commas between items, no trailing commas, no comments). Keep the first and last line exactly as they are, and keep all four top-level keys (`personnel`, `folders`, `audio`, `visual`).

```
window.ARCHIVAL_DATA = {
  "personnel": {
    "accessCode": "2019",
    "createdBy": ""
  },
  "folders": [
    {
      "code": "FARB-DOC-010",
      "name": "CONTAINMENT INCIDENT REPORTS",
      "created": "2022",
      "createdBy": "Employee Name",
      "series": "INCIDENT REPORTS",
      "summary": "Reports filed after containment events.",
      "password": "any text, any length, any symbols",
      "files": [
        { "title": "FARB-INC-0417 // CONTAINMENT INCIDENT REPORT", "href": "files/incident-report-0417.html", "details": "REPORT · 2022" }
      ],
      "employees": [
        { "name": "Full Name", "date": "2022-03-14", "role": "Optional job title" }
      ],
      "employeesFiles": [ "files/folder-010-employees-01.txt", "files/folder-010-employees-02.txt" ]
    }
  ],
  "audio": [],
  "visual": []
};
```

### What each label means
| Label | Meaning |
|---|---|
| `personnel.accessCode` | Password of the existing personnel folder (FARB-PER-001). Any text, any length. |
| `personnel.createdBy` | Employee who made that folder. `""` shows NOT RECORDED. |
| `code` | Unique folder code. Kept in the data (it keys saved unlocks) but no longer shown on the site. |
| `name` | Folder name, in capitals. |
| `created` | Date the folder was made (`"2022"` or `"2022-03-14"`). |
| `createdBy` | Name of the employee who made the folder (shown as CREATED BY). Optional. |
| `series`, `summary` | Series label and one line for the card. |
| `password` | Fake password. Any length, any characters, exact and case-sensitive. **Leave the line out for an unlocked folder.** In JSON write `"` as `\"` and a backslash as `\\`. |
| `files` | The documents in the folder (pages from section B). `href` must match a real file name exactly. Can be `[]`. |
| `employees` | A small list typed straight in (a few dozen names at most). Optional. |
| `employeesFiles` | For big lists: text files in `documents/files/` (section C). Optional. A folder can have `employees`, `employeesFiles`, both or neither. |

### What the visitor sees
Click a folder: a small panel shows date created, name, number of files, **created by**, and a password box. Wrong password = red ACCESS DENIED. Right password (Confirm or Enter key) = green ACCESS GRANTED and the button becomes **ENTER**; pressing it opens the folder. A back arrow closes the panel. The browser remembers a correct password, so next time that folder opens straight into its contents with no login screen (a LOCK AGAIN button puts the lock back). Changing a folder's `password` in the data file locks it again for everyone. Inside there are **FILES** and **EMPLOYEES** buttons. The employee area shows each name with `MADE <date>`, a filter box, and 100 names per page.

To **add** folders, add more `{ ... }` objects inside `"folders"` (comma between them). Never delete or edit existing folders unless I say so.

---

## B. Written documents (the pages inside a folder)

For each document copy `_templates/written-record.html` to `documents/files/<slug>.html` (slug: lowercase, hyphens, e.g. `incident-report-0417.html`) and fill every `{{PLACEHOLDER}}`:
`{{DOCUMENT_CODE}}` (e.g. FARB-INC-0417), `{{DOCUMENT_TITLE}}`, `{{RECORD_SERIES}}`, `{{YEAR}}`, `{{CLASSIFICATION}}`, `{{DOCUMENT_TYPE}}` (REPORT/MEMO/LOG/LETTER), `{{DATE_LINE}}`, then the text.
Inside `<div class="doc-body">` use only `<p>`, `<h2>`, `<ul><li>`, `<ol><li>`. For a blacked-out word: `<span class="redact">word</span>`. Then list it under that folder's `files` (section A).

## C. Big employee lists (even 35,000 unique names in one folder)

Never type thousands of names into `folders-data.js`. Instead:
1. Make text files of **1,000 lines each** in `documents/files/`, named `folder-010-employees-01.txt`, `-02.txt`, ... (35 files for 35,000 names).
2. One employee per line, exactly: `Full Name | date made | optional role`, e.g.
   `Mara Ellison Voss | 2022-03-14 | Records Clerk`
   The date is `YYYY`, `YYYY-MM` or `YYYY-MM-DD`. No blank names. Never use ` | ` inside a name.
3. Every name must be **unique** (add a middle name or initial if needed). Do not copy names from the 2019 to 2026 registers unless I say so.
4. List the files, in order, in that folder's `"employeesFiles"`.

## D. Audio and visual (only if asked)

Put the media file in `audio/files/` or `visual/files/`, then add an entry to the `"audio"` or `"visual"` list at the bottom of `documents/folders-data.js` (valid JSON, comma between entries). **Always keep both lists in the file, even when empty (`[]`).**

```
"audio": [
  { "id": "AUD-001-001", "title": "TITLE", "src": "files/name.mp3", "length": "03:12", "recorded": "2022-03-14", "classification": "RESTRICTED", "summary": "Short description." }
],
"visual": [
  { "id": "VIS-001-001", "title": "TITLE", "type": "image", "src": "files/name.jpg", "recorded": "2022-03-14", "classification": "RESTRICTED", "summary": "Short description." }
]
```
(video: `"type": "video"`, optional `"poster": "files/thumb.jpg"`. `src` is relative to the audio or visual page, so `files/name.mp3` means `audio/files/name.mp3`.) IDs count up: `AUD-001-001`, `AUD-001-002`, ... Nothing else needs editing; the pages, folders and counts update by themselves.

## E. Check the work

After a batch, run `python3 _templates/check-data.py` from the repo root (or ask Claude to). It confirms the JSON is valid, codes are unique, every file exists, every employee line is well formed, names are unique and every folder has a password. Fix everything it lists.

## F. Counts are automatic
The home page cards and the collection pages work out their catalogued state from `folders-data.js` (the 8 original records plus every file in every folder; audio and visual entries). Item counters are no longer displayed. Nobody edits anything by hand.

## G. Big yearly registers (2027 and later)
Use 1,000-line segment files (`documents/2027-personnel-01.txt` ...) and ask Claude to build the page; it uses `assets/js/archival-roster.js`. Never put thousands of rows into an `.html` file.

---

## PROMPT TO PASTE INTO CHATGPT

> You are the data-entry half of my fictional government records website ARCHIVAL. Claude built all the code and visuals; you only supply data. Follow the instruction sheet exactly: edit only `documents/folders-data.js` and create new files in `documents/files/`. Never touch CSS, other JavaScript, existing records, or ARCHID, and never spell out what FARB stands for. Use exactly the passwords, creator names and dates I give you. Output: (1) the complete new `documents/folders-data.js`, (2) every new file with its file name, (3) a table of folder code, name, password, created by, date created, number of files and employees. My request: ...
