import { json, clientId, readJson, textCheck, CATS, BOUNDS, gemOf } from '../_lib.js';

// GET: alle sichtbaren Anliegen + Stimmen + was dieses Gerät schon gewählt/gemeldet hat
export async function onRequestGet({ request, env }) {
  const me = await clientId(request, env);
  const [items, votes, mine, myReports] = await Promise.all([
    env.DB.prepare('SELECT id, t, x, c, lat, lng, g, ts FROM items WHERE hidden = 0 ORDER BY id DESC LIMIT 2000').all(),
    env.DB.prepare('SELECT item, COUNT(*) AS n FROM votes GROUP BY item').all(),
    env.DB.prepare('SELECT item FROM votes WHERE ip = ?').bind(me).all(),
    env.DB.prepare('SELECT item FROM reports WHERE ip = ?').bind(me).all(),
  ]);
  const counts = Object.fromEntries(votes.results.map(r => [r.item, r.n]));
  return json({
    items: items.results.map(r => ({ ...r, id: String(r.id), v: counts[String(r.id)] || 0 })),
    counts,
    voted: mine.results.map(r => r.item),
    reported: myReports.results.map(r => r.item),
  });
}

// POST: neues Anliegen – Filter + Limits auf dem Server
export async function onRequestPost({ request, env }) {
  const body = await readJson(request);
  if (!body) return json({ error: 'Ungültige Anfrage.' }, 400);
  if (body.hp) return json({ error: 'Fehler beim Speichern.' }, 400); // Bot-Falle
  const t = String(body.t || '').trim().slice(0, 80);
  const x = String(body.x || '').trim().slice(0, 500);
  const c = String(body.c || '');
  const lat = Number(body.lat), lng = Number(body.lng);
  if (!CATS.includes(c)) return json({ error: 'Bitte ein Thema wählen.' }, 400);
  if (!(lat > BOUNDS.latMin && lat < BOUNDS.latMax && lng > BOUNDS.lngMin && lng < BOUNDS.lngMax))
    return json({ error: 'Der Ort muss in Vorarlberg liegen.' }, 400);
  const [g, km] = gemOf(lat, lng);
  if (km > 9) return json({ error: 'Der Ort muss in Vorarlberg liegen.' }, 400);
  if (t.length < 8) return json({ error: 'Bitte beschreib das Anliegen in einem ganzen Satz (mindestens 8 Zeichen).' }, 400);
  const why = textCheck(t, x);
  if (why) return json({ error: why }, 422);

  const me = await clientId(request, env);
  const now = Date.now();
  const recent = await env.DB.prepare('SELECT COUNT(*) AS n, MAX(ts) AS last FROM items WHERE ip = ? AND ts > ?')
    .bind(me, now - 86400000).first();
  if (recent.n >= 5) return json({ error: 'Du hast heute schon 5 Anliegen eingetragen. Morgen geht es weiter.' }, 429);
  if (recent.last && now - recent.last < 30000) return json({ error: 'Bitte warte kurz vor dem nächsten Eintrag.' }, 429);
  const dup = await env.DB.prepare('SELECT id FROM items WHERE lower(t) = lower(?) AND hidden = 0').bind(t).first();
  if (dup) return json({ error: 'Dieses Anliegen gibt es schon – stimm lieber mit „Ich auch“ zu.' }, 409);

  const res = await env.DB.prepare('INSERT INTO items (t, x, c, lat, lng, g, ts, ip) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(t, x, c, lat, lng, g, now, me).run();
  const id = String(res.meta.last_row_id);
  await env.DB.prepare('INSERT OR IGNORE INTO votes (item, ip) VALUES (?, ?)').bind(id, me).run();
  return json({ item: { id, t, x, c, lat, lng, g, ts: now, v: 1 } }, 201);
}
