/* Canoe redesign — shared screen script.
 * ?lang=en swaps every [data-en] text; links to other screens keep the language.
 * ?s=<state> shows the overlay whose data-state matches (e.g. 02.html?s=os). */
(function () {
  const q = new URLSearchParams(location.search);
  const lang = q.get("lang") === "en" ? "en" : "ja";
  document.documentElement.lang = lang;
  if (q.get("style") === "flat") document.documentElement.dataset.flat = "";
  if (q.get("card")) document.documentElement.dataset.card = q.get("card");
  if (q.get("pg")) document.documentElement.dataset.pg = q.get("pg");
  document.documentElement.dataset.lay = "d"; // 05: only layout D is kept (A/B/C removed 2026-12-18)
  if (lang === "en") document.querySelectorAll("[data-en]").forEach((el) => { el.innerHTML = el.dataset.en; });
  if (lang === "en") document.querySelectorAll("[data-en-alt]").forEach((el) => { el.alt = el.dataset.enAlt; });
  document.querySelectorAll("[data-en-label]").forEach((el) => { if (lang === "en") el.setAttribute("aria-label", el.dataset.enLabel); });
  const sc = q.get("sc") === "2" ? "2" : "1";
  document.querySelectorAll("[data-sc]").forEach((el) => { if (el.dataset.d === undefined) el.dataset.d = el.style.display; el.style.display = el.dataset.sc === sc ? el.dataset.d : "none"; });
  const s = q.get("s");
  document.querySelectorAll("[data-state]").forEach((el) => { if (el.dataset.d === undefined) el.dataset.d = el.style.display; el.style.display = el.dataset.state === (s || "") && (!el.dataset.sc || el.dataset.sc === sc) ? el.dataset.d : "none"; });
  document.querySelectorAll("a[href]").forEach((a) => {
    const h = a.getAttribute("href");
    if (/^[\w-]+\.html/.test(h)) {
      const [path, hash] = h.split("#");
      a.setAttribute("href", path + (path.includes("?") ? "&" : "?") + "lang=" + lang + (hash ? "#" + hash : ""));
    }
  });
})();

// Opened on its own (not framed by the flow viewer or the gallery): offer a way back to the dashboard.
(function () {
  // window.frameElement is null for a cross-origin frame (every file:// page is its own origin),
  // so compare window with window.top instead; that works from file://, Vercel and the artifact.
  let framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (framed) return;
  const en = document.documentElement.lang === "en";
  const a = document.createElement("a");
  a.href = "../index.html";
  a.className = "standalone-back";
  a.textContent = en ? "← Dashboard" : "← ダッシュボード";
  a.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:999;padding:10px 16px;border-radius:999px;background:#F6F1E4;color:#141532;font:700 14px/1 Nunito,'Zen Kaku Gothic New',sans-serif;text-decoration:none;box-shadow:0 4px 16px #0006";
  document.body.appendChild(a);
})();
