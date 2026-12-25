import { next } from '@vercel/functions';

const PUBLIC_PATHS = ['/manifest.json', '/icon-192.png', '/icon-512.png', '/favicon.ico'];

function sameText(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export default function middleware(request) {
  const url = new URL(request.url);
  if (PUBLIC_PATHS.includes(url.pathname)) return next();

  const password = (process.env.APP_PASSWORD || '').trim();
  if (!password) {
    return new Response('APP_PASSWORD 환경변수가 설정되지 않았어요.', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }

  const header = request.headers.get('authorization') || '';
  if (header.startsWith('Basic ')) {
    try {
      const decoded = atob(header.slice(6));
      const given = decoded.slice(decoded.indexOf(':') + 1);
      if (sameText(given, password)) return next();
    } catch (e) {}
  }

  return new Response('비밀번호가 필요해요.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="my-schedule", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}
