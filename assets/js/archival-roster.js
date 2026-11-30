/* ARCHIVAL roster viewer: fast loading for the large personnel registers (2024-2026).
   Presentation/loading layer only. It reads the roster text files exactly as filed and never changes them.

   Speed measures:
   - Page 1 is drawn as soon as the first bytes arrive (the rest loads in the background).
   - Segment files are fetched a few at a time and added in order; a single big file is streamed.
   - Each row's search text is lower-cased once when it arrives (not on every keystroke).
   - Searching is debounced and only the 100 visible rows are ever put on screen.
   - A live "LOADING" counter shows progress; a partial roster is never hidden. */
(() => {
  "use strict";

  const SIZE = 100;
  const CONCURRENCY = 4;
  const esc = v => String(v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const fmt = n => n.toLocaleString();
  const tick = () => new Promise(r => setTimeout(r, 0));

  /* A paged, searchable table. rows are added over time with add(). */
  function table(cfg) {
    const $ = id => document.getElementById(id);
    const search = $(cfg.search), count = $(cfg.count), tbody = $(cfg.tbody);
    const prev = $(cfg.prev), next = $(cfg.next), pageInfo = $(cfg.pageInfo), pageLabel = $(cfg.pageLabel);
    const rows = [];          // { c: [cells], h: "lower-cased search text" }
    let filtered = null;      // null = show everything
    let page = 0, term = "", note = "", frame = 0, timer = 0;

    const list = () => filtered || rows;

    function draw() {
      frame = 0;
      const all = list();
      const pages = Math.max(1, Math.ceil(all.length / SIZE));
      page = Math.min(page, pages - 1);
      const start = page * SIZE, visible = all.slice(start, start + SIZE);
      let html = "";
      for (const r of visible) {
        html += "<tr>";
        for (const cell of r.c) html += "<td>" + esc(cell) + "</td>";
        html += "</tr>";
      }
      tbody.innerHTML = html;
      count.textContent = (all.length
        ? "SHOWING " + fmt(start + 1) + "–" + fmt(start + visible.length) + " OF " + fmt(all.length) + " RECORDS"
        : (note ? "" : "NO MATCHING RECORDS")) + (note ? (all.length ? " · " : "") + note : "");
      pageInfo.textContent = "PAGE " + fmt(page + 1) + " OF " + fmt(pages);
      pageLabel.textContent = "PAGE " + fmt(page + 1);
      prev.disabled = page === 0;
      next.disabled = page >= pages - 1;
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };

    function matches(term) { return rows.filter(r => r.h.includes(term)); }

    search.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        term = search.value.trim().toLocaleLowerCase();
        filtered = term ? matches(term) : null;
        page = 0; schedule();
      }, 120);
    });
    prev.addEventListener("click", () => { if (page > 0) { page--; schedule(); } });
    next.addEventListener("click", () => { if ((page + 1) * SIZE < list().length) { page++; schedule(); } });

    return {
      add(cellsList) {
        const fresh = cellsList.map(c => ({ c, h: c.join(" ").toLocaleLowerCase() }));
        for (const r of fresh) rows.push(r);
        if (filtered) for (const r of fresh) if (r.h.includes(term)) filtered.push(r);
        schedule();
      },
      note(text) { note = text; schedule(); },
      size: () => rows.length,
      draw
    };
  }

  const parseLines = text => {
    const out = [];
    for (const line of text.split(/\r?\n/)) { if (line.trim()) out.push(line.split(" | ")); }
    return out;
  };

  /* Several segment files: fetched CONCURRENCY at a time, added strictly in order. */
  async function loadSegments(urls, view, expected) {
    const jobs = urls.map(() => null);
    let nextJob = 0;
    const start = () => {
      while (nextJob < urls.length && jobs.filter(j => j && !j.done).length < CONCURRENCY) {
        const i = nextJob++;
        const job = { done: false };
        job.p = fetch(urls[i]).then(r => { if (!r.ok) throw new Error("Segment unavailable: " + urls[i]); return r.text(); })
          .then(t => { job.done = true; return t; });
        jobs[i] = job;
      }
    };
    start();
    for (let i = 0; i < urls.length; i++) {
      const text = await jobs[i].p;
      view.add(parseLines(text));
      view.note(expected && view.size() < expected ? "LOADING " + fmt(view.size()) + " / " + fmt(expected) : "");
      start();
      await tick();
    }
  }

  /* One large file: streamed and added in batches so the first page appears immediately. */
  async function loadStream(url, view, expected) {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Roster unavailable");
    if (!res.body || !window.TextDecoder) { view.add(parseLines(await res.text())); return; }
    const reader = res.body.getReader(), dec = new TextDecoder();
    let buf = "", sinceTick = 0;
    for (;;) {
      const { done, value } = await reader.read();
      buf += dec.decode(value || new Uint8Array(), { stream: !done });
      const cut = done ? buf.length : buf.lastIndexOf("\n") + 1;
      if (cut > 0) {
        const batch = parseLines(buf.slice(0, cut));
        buf = buf.slice(cut);
        if (batch.length) { view.add(batch); sinceTick += batch.length; }
        view.note(expected && view.size() < expected ? "LOADING " + fmt(view.size()) + " / " + fmt(expected) : "");
        if (sinceTick > 1500) { sinceTick = 0; await tick(); }
      }
      if (done) break;
    }
  }

  const IDS = {
    people: { search: "recordSearch", count: "resultCount", tbody: "recordRows", prev: "recordPrev", next: "recordNext", pageInfo: "recordPageInfo", pageLabel: "recordPage" },
    jobs: { search: "jobSearch", count: "jobResultCount", tbody: "jobRows", prev: "jobPrev", next: "jobNext", pageInfo: "jobPageInfo", pageLabel: "jobPage" }
  };

  /* Remembers the roster data files in this browser so repeat visits are instant.
     The service worker (sw.js) only ever handles .txt/.json files in /documents/ and refreshes them in the background. */
  function registerCache() {
    try {
      if (!("serviceWorker" in navigator)) return;
      const me = document.querySelector('script[src$="archival-roster.js"]');
      const base = me && me.src ? me.src : location.href;
      navigator.serviceWorker.register(new URL("../../sw.js", base).href).catch(() => {});
    } catch (e) { /* caching is optional */ }
  }

  /* opts: { segments:[urls] | stream:url, expected:number, rolesUrl:"x-jobs.json" (or roles:[[...]]) } */
  function mount(opts) {
    if (opts.roles || opts.rolesUrl) {
      const jobs = table(IDS.jobs);
      if (opts.roles) jobs.add(opts.roles);
      else fetch(opts.rolesUrl).then(r => { if (!r.ok) throw new Error("Job catalogue unavailable"); return r.json(); })
        .then(list => jobs.add(list))
        .catch(err => { console.error(err); jobs.note("JOB CATALOGUE COULD NOT BE LOADED"); });
    }
    registerCache();
    const view = table(IDS.people);
    view.note("LOADING…");
    const job = opts.segments ? loadSegments(opts.segments, view, opts.expected) : loadStream(opts.stream, view, opts.expected);
    return job.then(() => {
      const n = view.size();
      view.note(opts.expected && n !== opts.expected ? "NOTE: " + fmt(n) + " OF " + fmt(opts.expected) + " EXPECTED RECORDS LOADED" : "");
    }).catch(err => {
      console.error(err);
      view.note(view.size() ? "LOAD INCOMPLETE (" + fmt(view.size()) + " RECORDS)" : "PERSONNEL ROSTER COULD NOT BE LOADED");
    });
  }

  window.ARCHIVAL_ROSTER = { mount };
})();
