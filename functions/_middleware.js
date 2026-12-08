/*
  Family password gate for the Christmas Jukebox (Cloudflare Pages Function).
  Every request goes through this file. Without the right cookie, the visitor
  sees the sign-in page; the page, the code and the MP3 files stay locked.

  The password is NOT in this file. Set it in Cloudflare:
  Pages project > Settings > Variables and Secrets > add secret SITE_PASSWORD.
  Changing the password signs everybody out.
*/
const COOKIE = 'xj_auth';
const MAX_AGE = 60 * 60 * 24 * 400; // about 13 months (browsers cap at 400 days)
const PUBLIC = [/^\/icons\//, /^\/manifest\.webmanifest$/, /^\/favicon\.ico$/];

async function token(password) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('xmas-jukebox-v1'));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

function readCookie(request, name) {
  const all = request.headers.get('Cookie') || '';
  for (const part of all.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return '';
}

function page(message, status) {
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Christmas Jukebox</title><meta name="theme-color" content="#14361f">
<meta name="apple-mobile-web-app-title" content="Xmas Jukebox"><meta name="apple-mobile-web-app-capable" content="yes">
<link rel="apple-touch-icon" href="/icons/icon-180.png"><link rel="manifest" href="/manifest.webmanifest">
<style>
*{box-sizing:border-box}html,body{margin:0;height:100%}
body{display:grid;place-items:center;padding:24px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:#fbf5e6;
background:radial-gradient(800px 600px at 50% 35%,#24573a 0%,#0b2418 75%)}
.card{width:min(360px,100%);text-align:center}
img{width:120px;height:120px;border-radius:26px;box-shadow:0 12px 28px rgba(0,0,0,.45)}
h1{font:700 26px/1.2 Georgia,serif;margin:18px 0 4px;color:#f5dc9a}
p{margin:0 0 18px;color:#d8cdb4}
input{width:100%;font-size:18px;padding:14px 16px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.3);color:#fff;outline:none}
input:focus{border-color:#e3b55b}
button{margin-top:12px;width:100%;font:700 18px/1 -apple-system,Arial,sans-serif;padding:15px;border:0;border-radius:12px;background:#c8102e;color:#fff;cursor:pointer}
.err{color:#ffb3b3;margin:12px 0 0;min-height:1.2em}
</style></head><body><form class="card" method="POST" action="/login">
<img src="/icons/icon-512.png" alt="">
<h1>Christmas Jukebox</h1><p>Type the family password to open your gift.</p>
<input type="password" name="password" autocomplete="current-password" placeholder="Family password" required autofocus>
<button type="submit">Open the gift</button>
<p class="err">${message || ''}</p></form></body></html>`;
  return new Response(html, { status: status || 401,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const password = env.SITE_PASSWORD;

  if (PUBLIC.some(r => r.test(url.pathname))) return next();
  if (!password) return new Response('The family password is not set up yet.', { status: 503 });

  const good = await token(password);

  if (url.pathname === '/login' && request.method === 'POST') {
    const form = await request.formData();
    const given = String(form.get('password') || '').trim();
    if (given && same(await token(given), good)) {
      return new Response(null, { status: 303, headers: {
        'Location': '/',
        'Set-Cookie': `${COOKIE}=${good}; Max-Age=${MAX_AGE}; Path=/; Secure; HttpOnly; SameSite=Lax`,
        'Cache-Control': 'no-store' } });
    }
    return page('That is not the password. Try again.', 401);
  }

  if (same(readCookie(request, COOKIE), good)) {
    if (url.pathname === '/login') return Response.redirect(new URL('/', url).href, 303);
    return next();
  }
  return page('', 401);
}
