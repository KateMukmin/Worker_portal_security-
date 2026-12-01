import { next } from '@vercel/functions';
import { createHmac, timingSafeEqual } from 'node:crypto';

// Password-only protection for the whole prototype.
// The password comes from the PROTOTYPE_PASSWORD environment variable in Vercel.

const COOKIE = 'prototype_access';
const LOGIN_PATH = '/__login';

function token(password) {
  return createHmac('sha256', password).update('worker-portal-prototype').digest('hex');
}

function same(a, b) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function readCookie(request, name) {
  const all = request.headers.get('cookie') || '';
  for (const part of all.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return '';
}

function page(showError) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Prototype access</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
<style>
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; background: #00346B; font-family: "Poppins", Arial, sans-serif; color: #2B2A29; }
form { width: 100%; max-width: 400px; background: #FFFFFF; border-radius: 24px; padding: 36px 32px 32px; }
h1 { margin: 0 0 8px; font-size: 24px; font-weight: 600; }
p { margin: 0 0 24px; font-size: 14px; color: #727271; }
label { display: block; margin-bottom: 6px; font-size: 13px; font-weight: 500; }
input { width: 100%; height: 48px; padding: 0 14px; border: 1px solid ${showError ? '#DF252A' : 'rgba(43,42,41,.2)'}; border-radius: 8px; background: ${showError ? '#FBE9E9' : 'rgba(228,231,233,.4)'}; font: inherit; font-size: 16px; outline: none; }
input:focus { border-color: #66A9D9; }
.err { margin: 8px 0 0; font-size: 13px; color: #DF252A; }
button { width: 100%; height: 48px; margin-top: 24px; border: 0; border-radius: 999px; background: #00346B; color: #FFFFFF; font: inherit; font-size: 15px; font-weight: 500; cursor: pointer; }
button:hover { background: #004A91; }
</style>
</head>
<body>
<form method="POST" action="${LOGIN_PATH}">
  <h1>Worker Portal Prototype</h1>
  <p>Enter the password to continue.</p>
  <label for="pw">Password</label>
  <input id="pw" name="password" type="password" autocomplete="current-password" autofocus required>
  ${showError ? '<div class="err">Incorrect password. Try again.</div>' : ''}
  <button type="submit">Continue</button>
</form>
</body>
</html>`;
  return new Response(html, {
    status: 401,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export default async function proxy(request) {
  const expected = process.env.PROTOTYPE_PASSWORD;
  if (!expected) return new Response('PROTOTYPE_PASSWORD is not set in Vercel.', { status: 500 });

  const url = new URL(request.url);
  const good = token(expected);

  if (url.pathname === LOGIN_PATH && request.method === 'POST') {
    const form = await request.formData();
    const given = String(form.get('password') || '');
    if (same(token(given), good)) {
      return new Response(null, {
        status: 303,
        headers: {
          location: '/',
          'set-cookie': `${COOKIE}=${good}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`,
        },
      });
    }
    return page(true);
  }

  if (same(readCookie(request, COOKIE), good)) return next();
  return page(false);
}
