// EduNova gatekeeper (Cloudflare Pages). Every address on this site answers "Not found" unless the visitor
// opened a valid, unexpired private link:  https://edunova-emi.pages.dev/<code>
// Opening the link saves the code in a cookie that ends with the link, so the site then works normally.
import { LINKS } from "./links.js";

const COOKIE = "en_key";
const enc = new TextEncoder();

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

async function findLink(code) {
  if (!code || !/^[A-Za-z0-9]{8,64}$/.test(code)) return null;
  const h = await sha256(code);
  const link = LINKS.find(l => l.hash === h);
  if (!link) return null;
  const until = new Date(link.until);
  return until > new Date() ? until : null;
}

function notFound() {
  return new Response("404 File not found", {
    status: 404,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);

  // 1) Opening the private link itself: /<code> or /<code>/
  const first = url.pathname.split("/").filter(Boolean);
  if (first.length === 1) {
    const until = await findLink(first[0]);
    if (until) {
      const maxAge = Math.max(0, Math.floor((until - Date.now()) / 1000));
      return new Response(null, {
        status: 302,
        headers: {
          location: "/",
          "set-cookie": `${COOKIE}=${first[0]}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`,
          "cache-control": "no-store",
        },
      });
    }
  }

  // 2) Every other request needs a valid, unexpired code in the cookie
  const cookies = request.headers.get("cookie") || "";
  const m = cookies.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([A-Za-z0-9]+)`));
  if (!m || !(await findLink(m[1]))) return notFound();

  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set("cache-control", "private, no-store");
  out.headers.set("x-robots-tag", "noindex");
  return out;
}
