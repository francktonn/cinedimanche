/* Fonction Vercel : films déjà vus par le streamer (Letterboxd), pour que le Catalogue de la page Idées de films
   les écarte aussi chez les visiteurs. L'admin les envoie depuis son navigateur (Réglages → Refus : watched.csv et journal).
   GET  /api/seen → { names: { titre simplifié: [années] }, ids: { idTMDB: 1 }, saved }   (lecture publique)
   POST /api/seen → { names, ids }                                                   (header x-secret = CINE_ADMIN_SECRET)
   Même table que l'historique (cine_data), ligne id = 'seen'. Variables : SUPABASE_URL, SUPABASE_SERVICE_KEY, CINE_ADMIN_SECRET.
*/
const ROW_ID = 'seen';
const MAX_NAMES = 30000;
const MAX_IDS = 30000;

function cfg() {
  return { url: (process.env.SUPABASE_URL || '').replace(/\/+$/, ''), key: process.env.SUPABASE_SERVICE_KEY || '' };
}
function headers(key, extra) {
  const h = { apikey: key, 'Content-Type': 'application/json' };
  if (key.startsWith('eyJ')) h.Authorization = 'Bearer ' + key;
  return Object.assign(h, extra || {});
}
function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}
/* garde seulement des titres simplifiés (a-z, chiffres, espaces) avec des années, et des ID TMDB numériques */
function clean(b) {
  const names = {}, ids = {};
  const src = b.names && typeof b.names === 'object' ? b.names : {};
  let n = 0;
  for (const k of Object.keys(src)) {
    if (n >= MAX_NAMES) break;
    if (!/^[a-z0-9 ]{1,120}$/.test(k)) continue;
    const ys = (Array.isArray(src[k]) ? src[k] : []).map((y) => String(y || '')).filter((y) => y === '' || /^\d{4}$/.test(y)).slice(0, 6);
    names[k] = ys.length ? ys : [''];
    n++;
  }
  const si = b.ids && typeof b.ids === 'object' ? b.ids : {};
  let m = 0;
  for (const k of Object.keys(si)) {
    if (m >= MAX_IDS) break;
    if (/^\d{1,9}$/.test(k)) { ids[k] = 1; m++; }
  }
  return { names, ids };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const { url, key } = cfg();
  if (!url || !key) return res.status(500).json({ ok: false, error: 'Supabase non configuré sur Vercel (SUPABASE_URL / SUPABASE_SERVICE_KEY).' });
  try {
    if (req.method === 'GET') {
      const r = await fetch(url + '/rest/v1/cine_data?id=eq.' + ROW_ID + '&select=data', { headers: headers(key) });
      if (!r.ok) throw new Error('supabase ' + r.status);
      const rows = await r.json();
      return res.status(200).json(rows && rows[0] && rows[0].data ? rows[0].data : { names: {}, ids: {}, saved: 0 });
    }
    if (req.method === 'POST') {
      const secret = process.env.CINE_ADMIN_SECRET;
      if (!secret) return res.status(500).json({ ok: false, error: 'CINE_ADMIN_SECRET manquant sur Vercel.' });
      if (req.headers['x-secret'] !== secret) return res.status(401).json({ ok: false, error: 'Mot de passe incorrect.' });
      const data = Object.assign(clean(readBody(req)), { saved: Date.now() });
      const r = await fetch(url + '/rest/v1/cine_data?on_conflict=id', {
        method: 'POST',
        headers: headers(key, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
        body: JSON.stringify({ id: ROW_ID, data, updated_at: new Date().toISOString() }),
      });
      if (!r.ok) throw new Error('supabase ' + r.status);
      return res.status(200).json({ ok: true, names: Object.keys(data.names).length, ids: Object.keys(data.ids).length, saved: data.saved });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ ok: false, error: 'Méthode non autorisée.' });
  } catch (e) {
    console.error('api/seen', e);
    return res.status(500).json({ ok: false, error: 'Erreur serveur.' });
  }
};
