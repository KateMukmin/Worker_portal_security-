import { next } from '@vercel/functions';
import { timingSafeEqual } from 'node:crypto';

// Password protection for the whole prototype.
// The password comes from the PROTOTYPE_PASSWORD environment variable in Vercel.
// Any username is accepted; only the password is checked.

function matches(given, expected) {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export default function proxy(request) {
  const expected = process.env.PROTOTYPE_PASSWORD;
  const header = request.headers.get('authorization') || '';

  if (expected && header.startsWith('Basic ')) {
    const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
    const password = decoded.slice(decoded.indexOf(':') + 1);
    if (matches(password, expected)) return next();
  }

  return new Response('Password required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Worker Portal Prototype", charset="UTF-8"' },
  });
}
