/* Automatic folder counts for the home page and the collection pages.
   Everything is calculated from documents/folders-data.js; nothing here needs editing when records are added.
   Written records = the original record files plus every file inside the filed folders. */
(() => {
  "use strict";
  const D = window.ARCHIVAL_DATA || {};
  const ORIGINAL_WRITTEN_FILES = 8;   // the 2019-2026 registers already catalogued
  const folders = Array.isArray(D.folders) ? D.folders : [];
  const filedFiles = folders.reduce((n, f) => n + (Array.isArray(f.files) ? f.files.length : 0), 0);
  const counts = {
    docs: ORIGINAL_WRITTEN_FILES + filedFiles,
    audio: Array.isArray(D.audio) ? D.audio.length : 0,
    visual: Array.isArray(D.visual) ? D.visual.length : 0
  };
  const fill = (id, n) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (!n) { el.textContent = "No records yet"; return; }
    el.textContent = "";
    const s = document.createElement("strong"); s.textContent = n.toLocaleString();
    el.append(s, document.createTextNode(n === 1 ? " file catalogued" : " files catalogued"));
  };
  fill("countDocs", counts.docs); fill("countAudio", counts.audio); fill("countVisual", counts.visual);
  window.ARCHIVAL_COUNTS = counts;
})();
