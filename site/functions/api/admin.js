import { json, readJson } from '../_lib.js';

function authorized(request, env) {
  const key = request.headers.get('x-admin-key') || '';
  return env.ADMIN_KEY && key.length > 20 && key === env.ADMIN_KEY;
}

// GET: alle Anliegen inkl. ausgeblendeter (nur mit Schlüssel)
export async function onRequestGet({ request, env }) {
  if (!authorized(request, env)) return json({ error: 'Kein Zugriff.' }, 401);
  const r = await env.DB.prepare('SELECT id, t, x, c, lat, lng, g, ts, hidden, reports FROM items ORDER BY id DESC LIMIT 5000').all();
  return json({ items: r.results });
}

// POST {id, action: 'hide'|'show'|'delete'}
export async function onRequestPost({ request, env }) {
  if (!authorized(request, env)) return json({ error: 'Kein Zugriff.' }, 401);
  const body = await readJson(request);
  const id = Number(body && body.id);
  if (!Number.isInteger(id)) return json({ error: 'Ungültige ID.' }, 400);
  if (body.action === 'hide') await env.DB.prepare('UPDATE items SET hidden = 1 WHERE id = ?').bind(id).run();
  else if (body.action === 'show') await env.DB.prepare('UPDATE items SET hidden = 0, reports = 0 WHERE id = ?').bind(id).run();
  else if (body.action === 'delete') {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM items WHERE id = ?').bind(id),
      env.DB.prepare('DELETE FROM votes WHERE item = ?').bind(String(id)),
      env.DB.prepare('DELETE FROM reports WHERE item = ?').bind(String(id)),
    ]);
  } else return json({ error: 'Unbekannte Aktion.' }, 400);
  return json({ ok: true });
}
