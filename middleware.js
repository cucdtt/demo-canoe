// Password gate for the whole site (Vercel Routing Middleware, runs before any static file).
//
// Environment variables (set in Vercel -> Project -> Settings -> Environment Variables):
//   CANOE_PASSWORD       the password people type
//   CANOE_COOKIE_SECRET  a long random string, used only to sign the login cookie
// The password itself is never stored in this repo or in the browser. After a correct
// password the server sets an HttpOnly cookie "canoe_auth" = "<expiry>.<HMAC(expiry)>".
import { next } from "@vercel/functions";

const COOKIE = "canoe_auth";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const enc = new TextEncoder();

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Constant-time string compare (both inputs are fixed-length hex here).
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

function readCookie(request, name) {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i > -1 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return "";
}

async function hasValidCookie(request, secret) {
  const value = readCookie(request, COOKIE);
  const dot = value.indexOf(".");
  if (dot < 1) return false;
  const exp = value.slice(0, dot);
  if (!/^\d+$/.test(exp) || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(value.slice(dot + 1), await hmacHex(secret, "session:" + exp));
}

// Only allow redirecting back to a path on this site.
function safeNext(value) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : "/";
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function loginPage(nextPath, failed, status) {
  const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Canoe app — ログイン</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f6f7;
    font-family: "Hiragino Sans", "Noto Sans JP", "Yu Gothic UI", "Segoe UI", system-ui, sans-serif; color: #1b1b1f; }
  form { background: #fff; border: 1px solid #e7e7ea; border-radius: 12px; padding: 28px; width: min(340px, calc(100vw - 32px)); }
  h1 { font-size: 18px; margin: 0 0 4px; }
  p { font-size: 14px; color: #55565c; margin: 0 0 18px; line-height: 1.6; }
  label { display: block; font-size: 14px; font-weight: 600; margin-bottom: 6px; }
  input[type=password] { width: 100%; box-sizing: border-box; font: inherit; font-size: 16px; padding: 10px 12px; border: 1px solid #c9c9cd; border-radius: 8px; }
  button { margin-top: 14px; width: 100%; font: inherit; font-weight: 700; padding: 11px; border: 0; border-radius: 999px; background: #1f1f22; color: #fff; cursor: pointer; }
  .error { color: #b3261e; font-size: 14px; margin: 10px 0 0; }
</style></head>
<body>
  <form method="post" action="/__login">
    <h1>Canoe app</h1>
    <p>パスワードを入力してください。<br>Vui lòng nhập mật khẩu.</p>
    <label for="pw">パスワード / Mật khẩu</label>
    <input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>
    <input type="hidden" name="next" value="${esc(nextPath)}">
    ${failed ? '<p class="error">パスワードが違います。 / Mật khẩu không đúng.</p>' : ""}
    <button type="submit">ログイン / Đăng nhập</button>
  </form>
</body></html>`;
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store", "x-robots-tag": "noindex" },
  });
}

export default async function middleware(request) {
  const password = process.env.CANOE_PASSWORD;
  const secret = process.env.CANOE_COOKIE_SECRET;
  if (!password || !secret) {
    // Fail closed: never serve the site if the gate is not configured.
    return new Response("Password gate is not configured (CANOE_PASSWORD / CANOE_COOKIE_SECRET).", { status: 500, headers: { "cache-control": "no-store" } });
  }

  const url = new URL(request.url);

  if (url.pathname === "/__login" && request.method === "POST") {
    let given = "";
    let nextPath = "/";
    try {
      const form = await request.formData();
      given = String(form.get("password") || "");
      nextPath = safeNext(String(form.get("next") || "/"));
    } catch (e) { /* malformed body: treated as a wrong password */ }
    const ok = safeEqual(await hmacHex(secret, "pw:" + given), await hmacHex(secret, "pw:" + password));
    if (!ok) return loginPage(nextPath, true, 401);
    const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
    const token = exp + "." + (await hmacHex(secret, "session:" + exp));
    return new Response(null, {
      status: 303,
      headers: {
        location: nextPath,
        "cache-control": "no-store",
        "set-cookie": `${COOKIE}=${token}; Max-Age=${MAX_AGE}; Path=/; HttpOnly; Secure; SameSite=Lax`,
      },
    });
  }

  if (await hasValidCookie(request, secret)) return next();

  return loginPage(url.pathname + url.search, false, 401);
}

export const config = { matcher: "/(.*)" };
