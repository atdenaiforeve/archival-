#!/usr/bin/env python3
"""Checks documents/folders-data.js and the files it points to. Run from the repo root:  python3 _templates/check-data.py
Reports problems; changes nothing."""
import json, re, sys, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)
raw = open("documents/folders-data.js", encoding="utf-8").read()
m = re.search(r"window\.ARCHIVAL_DATA\s*=\s*(\{.*\})\s*;?\s*$", raw, re.S)
if not m: sys.exit("folders-data.js must be:  window.ARCHIVAL_DATA = { ...valid JSON... };")
try: data = json.loads(m.group(1))
except Exception as e: sys.exit("folders-data.js is not valid JSON: %s" % e)
bad = []; seen_codes = set(); seen_files = set()
if "FARB" in raw and re.search(r"Federal|Foundation|Bureau", raw): bad.append("Do not spell out what FARB stands for")
p = data.get("personnel", {})
print("personnel folder: code length %d, created by: %s" % (len(str(p.get("accessCode", ""))), p.get("createdBy") or "(not recorded)"))
for f in data.get("folders", []):
    code = f.get("code", "?")
    for k in ("code", "name", "created"):
        if not f.get(k): bad.append("%s: missing %s" % (code, k))
    if code in seen_codes: bad.append("duplicate folder code " + code)
    seen_codes.add(code)
    for d in f.get("files", []):
        href = d.get("href", "")
        path = os.path.normpath(os.path.join("documents", href))
        if not os.path.isfile(path): bad.append("%s: file not found: %s" % (code, href))
        if href in seen_files: bad.append("%s: file used twice: %s" % (code, href))
        seen_files.add(href)
        if not d.get("title"): bad.append("%s: a file has no title (%s)" % (code, href))
    names = {}
    n = 0
    for e in f.get("employees", []):
        n += 1; names[e.get("name", "")] = names.get(e.get("name", ""), 0) + 1
    for u in f.get("employeesFiles", []):
        path = os.path.normpath(os.path.join("documents", u))
        if not os.path.isfile(path): bad.append("%s: employee file not found: %s" % (code, u)); continue
        for i, line in enumerate(open(path, encoding="utf-8"), 1):
            line = line.rstrip("\n")
            if not line.strip(): continue
            c = line.split(" | ")
            if len(c) < 2 or not c[0].strip(): bad.append("%s: %s line %d is not 'Name | date | role'" % (code, u, i)); continue
            if not re.match(r"^\d{4}(-\d{2}(-\d{2})?)?$", c[1].strip()): bad.append("%s: %s line %d date looks wrong: %s" % (code, u, i, c[1]))
            n += 1; names[c[0]] = names.get(c[0], 0) + 1
    dup = [k for k, v in names.items() if v > 1]
    if dup: bad.append("%s: %d duplicate employee names, e.g. %s" % (code, len(dup), ", ".join(dup[:3])))
    print("%s: %s | %d files | %d employees | password %s | created by %s" % (code, f.get("name"), len(f.get("files", [])), n, "yes" if f.get("password") else "NO", f.get("createdBy") or "(not recorded)"))
for key, folder in (("audio", "audio"), ("visual", "visual")):
    ids = set()
    for e in data.get(key, []):
        i = e.get("id", "?")
        if i in ids: bad.append("%s: duplicate id %s" % (key, i))
        ids.add(i)
        for req in ("id", "title", "src"):
            if not e.get(req): bad.append("%s %s: missing %s" % (key, i, req))
        if key == "visual" and e.get("type") not in ("image", "video"): bad.append("visual %s: type must be image or video" % i)
        if e.get("src") and not os.path.isfile(os.path.join(folder, e["src"])): bad.append("%s %s: file not found: %s/%s" % (key, i, folder, e["src"]))
    print("%s entries: %d" % (key, len(data.get(key, []))))
print("\nPROBLEMS:" if bad else "\nAll good.")
for b in bad[:60]: print(" -", b)
if len(bad) > 60: print(" ...and %d more" % (len(bad) - 60))
sys.exit(1 if bad else 0)
