/* Flow viewer: renders window.CANOE (data/flows.js). Routes:
 *   #flow/<flowId>[/<screenKey>]   a flow's screens; screenKey = "<section>-<index>"
 *   #notes[/<noteId>]              requirements
 *   #try/<flowId>/<screenKey>      one screen, live, inside a device frame
 *   #screen/<page>[/<lang>]        any redesign page in the device frame (from the prototype gallery)
 * Screen IDs in the source sheet are not unique (several "08"), so screens are
 * addressed by position, never by id.
 * A screen's page is shown only when its file is listed in CANOE.built; others show "画面未作成".
 */
(function () {
  const D = window.CANOE;

  // localStorage can be missing or throw (private mode, sandboxed frames): keep the viewer working without it
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  const UI = {
    ja: {
      screensMeta: (f, s) => `${f}フロー · ${s}画面（状態含む）`,
      notes: "アプリ要件",
      redesign: "プロトタイプ一覧 ↗",
      openImage: "画面を開いて操作する →",
      noImage: "画面なし",
      placeholder: "画面未作成",
      notePrefix: "要件",
      usedIn: "参照画面：",
      prev: "前へ", next: "次へ",
      toggle: "画面一覧を開閉",
      expandAll: "すべて開く", collapseAll: "すべて閉じる",
      hideNav: "サイドバーを隠す", showNav: "サイドバーを表示",
      back: "ダッシュボード", backGallery: "プロトタイプ一覧", prevScreen: "前の画面", nextScreen: "次の画面",
      tryHint: "← → で画面を切り替え · Esc で戻る", escHint: "Esc で戻る",
    },
    en: {
      screensMeta: (f, s) => `${f} flows · ${s} screens (incl. states)`,
      notes: "App requirements",
      redesign: "Prototype gallery ↗",
      openImage: "Open and try this screen →",
      noImage: "No screen",
      placeholder: "Screen not built",
      notePrefix: "Requirement",
      usedIn: "Used on: ",
      prev: "Previous", next: "Next",
      toggle: "Show or hide screens",
      expandAll: "Expand all", collapseAll: "Collapse all",
      hideNav: "Hide sidebar", showNav: "Show sidebar",
      back: "Dashboard", backGallery: "Gallery", prevScreen: "Previous screen", nextScreen: "Next screen",
      tryHint: "← → to switch screens · Esc to go back", escHint: "Esc to go back",
    },
  };

  let lang = store.get("canoe.lang") === "en" ? "en" : "ja";
  const ui = () => UI[lang];
  const t = (v) => (v == null ? "" : typeof v === "string" ? v : v[lang] || v.ja || "");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const flows = D.groups.flatMap((g) => g.flows);
  const screensOf = (flow) => flow.sections.flatMap((sec, i) => sec.screens.map((s, j) => ({ ...s, key: `${i}-${j}` })));
  const findFlow = (id) => flows.find((f) => f.id === id) || flows[0];
  const noteById = (id) => D.notes.find((n) => n.id === id);
  // "02.html?s=os" → "02.html"; a page counts as built when its file is in D.built
  const built = new Set(D.built || []);
  const isBuilt = (page) => !!page && built.has(page.split(/[?#]/)[0]);

  function parseRoute() {
    const [kind, a, b] = location.hash.replace(/^#/, "").split("/");
    if (kind === "notes") return { kind, noteId: a };
    if (kind === "try") return { kind, flow: findFlow(a), screenKey: b };
    if (kind === "screen") { let page = ""; try { page = decodeURIComponent(a || ""); } catch (e) {} return { kind, page, lang: b, raw: a }; }
    return { kind: "flow", flow: findFlow(a), screenKey: b };
  }

  // ── Sidebar ───────────────────────────────────────────
  let openState = {};
  try { openState = JSON.parse(store.get("canoe.open")) || {}; } catch (e) {}

  function renderSidebar(route) {
    const totalScreens = flows.reduce((n, f) => n + screensOf(f).length, 0);
    let html = `
      <div class="side-head"><div class="brand">
        ${D.app.logo ? `<img class="brand-mark brand-logo" src="${esc(D.app.logo)}" alt="">` : `<div class="brand-mark">${esc(D.app.mark)}</div>`}
        <div><div class="brand-name">${esc(t(D.app.name))}</div><div class="brand-sub">${esc(t(D.app.subtitle))}</div></div>
      </div>
      <div class="brand-meta">${esc(ui().screensMeta(flows.length, totalScreens))}</div></div>
      <div class="side-scroll" id="sideScroll">
      <a class="nav-row strong ${route.kind === "notes" ? "is-active" : ""}" href="#notes">
        <span>${esc(ui().notes)}</span><span class="count">${D.notes.length}</span>
      </a>
      <a class="nav-row strong" href="redesign/index.html"><span>${esc(ui().redesign)}</span><span class="count">${built.size}</span></a>
      <div class="nav-divider"></div>
      <div class="nav-all"><button type="button" data-all="1">${esc(ui().expandAll)}</button><span>/</span><button type="button" data-all="0">${esc(ui().collapseAll)}</button></div>`;

    for (const g of D.groups) {
      const single = g.flows.length === 1;
      if (!single) html += `<div class="nav-row nav-head"><span>${esc(t(g.title))}</span><span class="count">${g.flows.length}</span></div>`;
      for (const f of g.flows) {
        const active = route.kind === "flow" && route.flow.id === f.id;
        const open = f.id in openState ? openState[f.id] : active;
        html += `<div class="nav-flow ${open ? "is-open" : ""}"><a class="nav-row ${active ? "is-active" : ""}" href="#flow/${f.id}">
          <span>${esc(t(single ? g.title : f.title))}</span><span class="count">${screensOf(f).length}</span></a>
          <button type="button" class="nav-toggle" data-toggle="${f.id}" aria-expanded="${open}" aria-label="${esc(ui().toggle)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button></div>`;
        if (open) {
          html += `<ul class="screen-list">` + screensOf(f).map((s) => `
            <li><button type="button" class="screen-link ${active && route.screenKey === s.key ? "is-current" : ""} ${isBuilt(s.page) ? "" : "is-todo"}" data-flow="${f.id}" data-goto="${s.key}">
              <span class="sid">${esc(s.id)}</span><span>${esc(t(s.title))}</span></button></li>`).join("") + `</ul>`;
        }
      }
    }
    const keep = document.getElementById("sideScroll")?.scrollTop || 0;
    sidebar.innerHTML = html + `</div>`;
    document.getElementById("sideScroll").scrollTop = keep;
  }

  // ── Flow view ─────────────────────────────────────────
  const arrowSvg = `<svg width="26" height="18" viewBox="0 0 26 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9h21M16 2l7 7-7 7"/></svg>`;

  // Redesigned screen in the current language: "05.html#s2" → "redesign/05.html?lang=en#s2"
  const pageUrl = (page) => {
    const [path, hash] = page.split("#");
    return `redesign/${path}${path.includes("?") ? "&" : "?"}lang=${lang}${hash ? "#" + hash : ""}`;
  };

  function screenCells(s, col, flowId) {
    const at = (row) => `style="grid-column:${col};grid-row:${row}" data-key="${s.key}"`;
    const notes = (s.notes || []).filter(noteById).map((id) =>
      `<a class="note-link" href="#notes/${esc(id)}">${esc(ui().notePrefix)}: ${esc(t(noteById(id).title))}</a>`).join("");
    const branches = (s.branches || []).map((b) => `<li>${esc(t(b))}</li>`).join("");
    const url = isBuilt(s.page) && pageUrl(s.page);
    const phone = url
      ? `<a class="phone is-live" href="#try/${esc(flowId)}/${s.key}" aria-label="${esc(ui().openImage)}"><iframe src="${esc(url)}" title="${esc(s.id)} ${esc(t(s.title))}" loading="lazy" tabindex="-1"></iframe></a>`
      : `<div class="phone is-placeholder">${esc(s.id)}<br>${esc(ui().placeholder)}</div>`;
    const link = url
      ? `<a class="demo-link" href="#try/${esc(flowId)}/${s.key}">${esc(ui().openImage)}</a>`
      : `<span class="demo-link is-disabled">${esc(ui().noImage)}</span>`;
    return `
      <div class="card" id="screen-${s.key}" ${at(1)}>
        <h3 class="card-title"><span class="badge">${esc(s.id)}</span>${esc(t(s.title))}</h3>
        ${s.desc ? `<p class="card-desc">${esc(t(s.desc))}</p>` : ""}
        ${branches ? `<ul class="branches">${branches}</ul>` : ""}
        ${notes ? `<div class="note-links">${notes}</div>` : ""}
      </div>
      <div class="stage" ${at(2)}>${phone}</div>
      <div class="link-cell" ${at(3)}>${link}</div>`;
  }

  function renderFlow(route) {
    const f = route.flow;
    crumbs.innerHTML = [...D.app.breadcrumb, f.title].map((c) => `<span>${esc(t(c))}</span>`).join("");
    let html = f.legend ? `<p class="legend">${esc(t(f.legend))}</p>` : "";

    f.sections.forEach((sec, i) => {
      const linear = sec.linear !== false;
      const cols = [];
      let cells = "";
      sec.screens.forEach((s, j) => {
        const screen = { ...s, key: `${i}-${j}` };
        cols.push("var(--col-w)");
        cells += screenCells(screen, cols.length, f.id);
        if (j < sec.screens.length - 1) {
          cols.push("var(--gap-w)");
          cells += linear
            ? `<div class="arrow" style="grid-column:${cols.length};grid-row:2" aria-hidden="true"><span>${esc(t(s.next))}</span>${arrowSvg}</div>`
            : "";
        }
      });
      html += `
        <section>
          <div class="section-head"><h2>${esc(t(sec.title))}</h2>
            <div class="pager">
              <button type="button" data-page="-1" data-track="${i}" aria-label="${esc(ui().prev)}">‹</button>
              <button type="button" data-page="1" data-track="${i}" aria-label="${esc(ui().next)}">›</button>
            </div></div>
          <div class="track" id="track-${i}" style="grid-template-columns:${cols.join(" ")}">${cells}</div>
        </section>`;
    });
    view.innerHTML = html;
    view.querySelectorAll(".track").forEach((tr) => {
      updatePager(tr);
      tr.addEventListener("scroll", () => updatePager(tr), { passive: true });
    });
    if (route.screenKey) scrollToScreen(route.screenKey, false);
    else window.scrollTo(0, 0);
  }

  function updatePager(track) {
    const i = track.id.split("-")[1];
    const [prev, next] = view.querySelectorAll(`[data-track="${i}"]`);
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  }

  function scrollToScreen(key, smooth = true) {
    const card = document.getElementById(`screen-${key}`);
    if (!card) return;
    const track = card.closest(".track");
    const behavior = smooth ? "smooth" : "auto";
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior });
    card.closest("section").scrollIntoView({ block: "start", behavior });
    const cells = track.querySelectorAll(`[data-key="${key}"]`);
    cells.forEach((c) => c.classList.add("is-flash"));
    setTimeout(() => cells.forEach((c) => c.classList.remove("is-flash")), 1200);
  }


  // ── Try view: one screen, live, in a device frame ─────
  const DEV_W = 375 + 28, DEV_H = 812 + 28;   // screen + bezel
  const backSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`;
  // keep the screen the user navigated to inside the frame, in the new language
  function withLang(path, l) {
    const [p, hash] = path.split("#");
    const [file, qs] = p.split("?");
    const q = new URLSearchParams(qs || "");
    q.set("lang", l);
    return `${file}?${q}${hash ? "#" + hash : ""}`;
  }
  function framePath(frame) {
    try {
      const loc = frame.contentWindow.location;
      const i = loc.pathname.lastIndexOf("/redesign/");
      return i < 0 ? null : loc.pathname.slice(i + 10) + loc.search + loc.hash;
    } catch (e) { return null; }
  }

  // safe page path inside redesign/: "05.html?lay=b" (no folders, no other sites)
  const safePage = (p) => (/^[\w-]+\.html(\?[\w=&%.-]*)?(#[\w-]*)?$/.test(p) ? p : null);

  function deviceView({ id, title, meta, src, frameKey, prev, next, back, extra }) {
    crumbs.innerHTML = `<a class="try-back" href="${esc(back.href)}">${backSvg}<span>${esc(back.label)}</span></a>${extra || ""}`;
    const step = (x, dir) => `<button type="button" class="try-step" data-try="${x ? x.key : ""}" ${x ? "" : "disabled"} aria-label="${esc(dir === -1 ? ui().prevScreen : ui().nextScreen)}" title="${esc(x ? x.id + " " + t(x.title) : "")}">${dir === -1 ? "‹" : "›"}</button>`;
    const steps = prev !== undefined;
    view.innerHTML = `
      <div class="try-head">
        <h1 class="try-title">${id ? `<span class="badge">${esc(id)}</span>` : ""}<span id="tryName">${esc(title)}</span></h1>
        ${meta ? `<p class="try-meta">${esc(meta)}</p>` : ""}
      </div>
      <div class="try">
        ${steps ? step(prev, -1) : ""}
        <div class="device-fit" id="deviceFit">
          <div class="device" id="device">
            <span class="device-btn b1"></span><span class="device-btn b2"></span><span class="device-btn b3"></span><span class="device-btn b4"></span>
            <div class="device-screen">
              <iframe id="tryFrame" data-key="${esc(frameKey)}" src="${esc(src)}" title="${esc(title)}"></iframe>
              <span class="island" aria-hidden="true"></span>
            </div>
          </div>
        </div>
        ${steps ? step(next, 1) : ""}
      </div>
      <p class="try-hint">${esc(steps ? ui().tryHint : ui().escHint)}</p>`;
    return document.getElementById("tryFrame");
  }
  const keptPath = (frameKey) => {
    const old = document.getElementById("tryFrame");
    return old && old.dataset.key === frameKey ? framePath(old) : null;
  };

  function renderScreen(route) {
    const page = safePage(route.page);
    if (!page) { location.hash = ""; return; }
    const frameKey = "screen/" + page;
    const src = "redesign/" + withLang(keptPath(frameKey) || page, lang);
    const base = page.split(/[?#]/)[0];
    const hit = flows.flatMap((f) => screensOf(f)).find((x) => x.page && x.page.split(/[?#]/)[0] === base);
    const frame = deviceView({
      id: hit ? hit.id : "", title: hit ? t(hit.title) : base, meta: page.split("#")[0],
      src, frameKey,
      back: { href: "redesign/index.html", label: ui().backGallery },
      extra: `<a class="try-back try-home" href="#flow/${esc(flows[0].id)}">${esc(ui().back)}</a>`,
    });
    frame.addEventListener("load", () => {
      try { document.getElementById("tryName").textContent = frame.contentDocument.title.replace(/\s*·\s*Canoe$/, "").replace(/^\S+\s+/, ""); } catch (e) {}
    });
    fitDevice();
    window.scrollTo(0, 0);
  }

  function renderTry(route) {
    const f = route.flow;
    const list = screensOf(f).filter((s) => isBuilt(s.page));
    const s = list.find((x) => x.key === route.screenKey) || list[0];
    if (!s) { location.hash = `#flow/${f.id}`; return; }
    const idx = list.indexOf(s);
    const prev = list[idx - 1], next = list[idx + 1];
    const frameKey = `${f.id}/${s.key}`;
    const src = "redesign/" + withLang(keptPath(frameKey) || s.page, lang);
    const frame = deviceView({
      id: s.id, title: t(s.title), meta: `${t(f.title)} · ${idx + 1} / ${list.length}`,
      src, frameKey, prev: prev || null, next: next || null,
      back: { href: `#flow/${f.id}/${s.key}`, label: ui().back },
    });
    frame.addEventListener("load", () => {
      // show the title of the screen the user navigated to
      try {
        const now = framePath(frame) || "";
        const name = document.getElementById("tryName");
        if (name && now.split("?")[0] !== s.page.split("?")[0]) name.textContent = frame.contentDocument.title.replace(/\s*·\s*Canoe$/, "");
      } catch (e) {}
    });
    fitDevice();
    window.scrollTo(0, 0);
  }

  function fitDevice() {
    const fit = document.getElementById("deviceFit");
    if (!fit) return;
    // full-height stage, as in the canoe-flows sample: 8px above and below the device
    const availH = window.innerHeight - 16;
    const availW = window.innerWidth - 32;
    const k = Math.max(0.4, Math.min(1, availH / DEV_H, availW / DEV_W));
    fit.style.width = `${DEV_W * k}px`;
    fit.style.height = `${DEV_H * k}px`;
    document.getElementById("device").style.transform = `scale(${k})`;
  }
  window.addEventListener("resize", fitDevice);

  function tryGo(key) {
    const route = parseRoute();
    if (route.kind !== "try" || !key) return;
    history.replaceState(null, "", `#try/${route.flow.id}/${key}`);
    render();
  }
  document.addEventListener("keydown", (e) => {
    const k = parseRoute().kind;
    if ((k !== "try" && k !== "screen") || e.target.closest("input,textarea,select")) return;
    if (e.key === "Escape") { const b = document.querySelector(".try-back"); if (b) { const h = b.getAttribute("href"); if (h.startsWith("#")) location.hash = h; else location.href = h; } }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const b = document.querySelectorAll(".try-step")[e.key === "ArrowLeft" ? 0 : 1];
      if (b && !b.disabled) tryGo(b.dataset.try);
    }
  });

  // ── Notes view ────────────────────────────────────────
  function renderNotes(route) {
    crumbs.innerHTML = [...D.app.breadcrumb, { ja: UI.ja.notes, en: UI.en.notes }].map((c) => `<span>${esc(t(c))}</span>`).join("");
    const refs = (id) => flows.flatMap((f) => screensOf(f).filter((s) => (s.notes || []).includes(id))
      .map((s) => `<a href="#flow/${f.id}/${s.key}">${esc(s.id)} ${esc(t(s.title))}</a>`));
    let html = `<h1 class="view-title">${esc(ui().notes)}</h1>`;
    for (const cat of D.noteCategories) {
      html += `<h2 class="note-cat">${esc(t(cat.title))}</h2><div class="notes">`;
      html += D.notes.filter((n) => n.category === cat.id).map((n) => {
        const r = refs(n.id);
        return `<article class="card note-card" id="note-${esc(n.id)}">
          <h3 class="card-title">${esc(t(n.title))}</h3>
          <p class="card-desc pre">${esc(t(n.body))}</p>
          ${r.length ? `<div class="note-refs">${esc(ui().usedIn)}${r.join("")}</div>` : ""}
        </article>`;
      }).join("");
      html += `</div>`;
    }
    view.innerHTML = html;
    if (route.noteId) {
      const el = document.getElementById(`note-${route.noteId}`);
      if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("is-flash"); setTimeout(() => el.classList.remove("is-flash"), 1500); }
    } else window.scrollTo(0, 0);
  }

  // ── Wiring ────────────────────────────────────────────
  const sidebar = document.getElementById("sidebar");
  const view = document.getElementById("view");
  const crumbs = document.getElementById("crumbs");
  const langEl = document.getElementById("lang");

  const navHide = document.getElementById("navHide");
  let navHidden = store.get("canoe.navHidden") === "1";
  function applyNav() {
    document.body.classList.toggle("nav-collapsed", navHidden);
    navHide.setAttribute("aria-expanded", String(!navHidden));
    navHide.setAttribute("aria-label", navHidden ? ui().showNav : ui().hideNav);
    navHide.title = navHide.getAttribute("aria-label");
  }
  navHide.addEventListener("click", () => {
    document.body.classList.add("nav-anim");
    navHidden = !navHidden;
    store.set("canoe.navHidden", navHidden ? "1" : "0");
    applyNav();
  });

  function render() {
    const route = parseRoute();
    applyNav();
    document.documentElement.lang = lang;
    langEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    if (route.kind === "screen" && (route.lang === "ja" || route.lang === "en")) {
      // the gallery says which language it opened; after that the toggle decides
      lang = route.lang; store.set("canoe.lang", lang);
      history.replaceState(null, "", `#screen/${route.raw}`);
      document.documentElement.lang = lang;
      langEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    }
    document.body.classList.toggle("is-try", route.kind === "try" || route.kind === "screen");
    renderSidebar(route);
    if (route.kind === "notes") renderNotes(route);
    else if (route.kind === "try") renderTry(route);
    else if (route.kind === "screen") renderScreen(route);
    else renderFlow(route);
  }

  langEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]");
    if (!b) return;
    lang = b.dataset.lang;
    store.set("canoe.lang", lang);
    render();
  });

  sidebar.addEventListener("click", (e) => {
    const all = e.target.closest("[data-all]");
    if (all) {
      flows.forEach((f) => (openState[f.id] = all.dataset.all === "1"));
      store.set("canoe.open", JSON.stringify(openState));
      renderSidebar(parseRoute());
      return;
    }
    const tg = e.target.closest("[data-toggle]");
    if (tg) {
      openState[tg.dataset.toggle] = tg.getAttribute("aria-expanded") !== "true";
      store.set("canoe.open", JSON.stringify(openState));
      renderSidebar(parseRoute());
      return;
    }
    const b = e.target.closest("[data-goto]");
    if (!b) return;
    const route = parseRoute();
    if (route.kind !== "flow" || route.flow.id !== b.dataset.flow) { location.hash = `#flow/${b.dataset.flow}/${b.dataset.goto}`; return; }
    history.replaceState(null, "", `#flow/${route.flow.id}/${b.dataset.goto}`);
    sidebar.querySelectorAll(".screen-link").forEach((l) => l.classList.toggle("is-current", l === b));
    scrollToScreen(b.dataset.goto);
  });

  view.addEventListener("click", (e) => {
    const tb = e.target.closest("[data-try]");
    if (tb) { tryGo(tb.dataset.try); return; }
    const b = e.target.closest("[data-page]");
    if (!b) return;
    const track = document.getElementById(`track-${b.dataset.track}`);
    const cs = getComputedStyle(document.documentElement);
    const step = parseFloat(cs.getPropertyValue("--col-w")) + parseFloat(cs.getPropertyValue("--gap-w"));
    track.scrollBy({ left: Number(b.dataset.page) * step, behavior: "smooth" });
  });

  window.addEventListener("hashchange", render);
  render();
})();
