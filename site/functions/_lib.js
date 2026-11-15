import { textCheck } from './_filter.js';
export { textCheck };

export const CATS = ['sicher', 'zentrum', 'verkehr', 'jugend', 'sauber', 'wohnen', 'gesund', 'idee'];
export const SEED_ID = /^q\d{1,2}$/;
export const BOUNDS = { latMin: 46.83, latMax: 47.60, lngMin: 9.52, lngMax: 10.25 };
export { gemOf } from './_gem.js';
export const HIDE_AFTER_REPORTS = 3;

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

// Anonymisierte Kennung: Hash aus Salz + IP. Die IP selbst wird nie gespeichert.
export async function clientId(request, env) {
  const ip = request.headers.get('cf-connecting-ip') || '0.0.0.0';
  const data = new TextEncoder().encode((env.SALT || 'dev-salt') + '|' + ip);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function validItemId(id) {
  return typeof id === 'string' && (SEED_ID.test(id) || /^\d{1,9}$/.test(id));
}

export async function readJson(request) {
  try { return await request.json(); } catch { return null; }
}
