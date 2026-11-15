import { json, clientId, readJson, validItemId } from '../_lib.js';

// POST {id}: „Ich auch“ an/aus – jede Kennung zählt pro Anliegen einmal
export async function onRequestPost({ request, env }) {
  const body = await readJson(request);
  const id = body && String(body.id || '');
  if (!validItemId(id)) return json({ error: 'Unbekanntes Anliegen.' }, 400);
  const me = await clientId(request, env);
  const had = await env.DB.prepare('SELECT 1 FROM votes WHERE item = ? AND ip = ?').bind(id, me).first();
  if (had) await env.DB.prepare('DELETE FROM votes WHERE item = ? AND ip = ?').bind(id, me).run();
  else await env.DB.prepare('INSERT OR IGNORE INTO votes (item, ip) VALUES (?, ?)').bind(id, me).run();
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM votes WHERE item = ?').bind(id).first();
  return json({ id, v: n.n, voted: !had });
}
