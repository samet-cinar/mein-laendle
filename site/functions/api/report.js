import { json, clientId, readJson } from '../_lib.js';

// POST {id}: Anliegen melden – wird nur markiert; ansehen und löschen tut ausschließlich der Admin
export async function onRequestPost({ request, env }) {
  const body = await readJson(request);
  const id = body && String(body.id || '');
  if (!/^\d{1,9}$/.test(id)) return json({ error: 'Dieses Anliegen kann nicht gemeldet werden.' }, 400);
  const me = await clientId(request, env);
  const r = await env.DB.prepare('INSERT OR IGNORE INTO reports (item, ip) VALUES (?, ?)').bind(id, me).run();
  if (r.meta.changes) {
    await env.DB.prepare('UPDATE items SET reports = reports + 1 WHERE id = ?').bind(Number(id)).run();
  }
  return json({ ok: true });
}
