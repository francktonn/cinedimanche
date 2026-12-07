/* Fonction Vercel : état de la roue pour l'overlay OBS (overlay.html).
   GET  /api/overlay → { data, saved, now }   (lecture publique : l'overlay n'a pas besoin du mot de passe)
   POST /api/overlay → data                    (header x-secret = CINE_ADMIN_SECRET ; envoyé par le site ouvert en admin)
   data : instantané du déroulé (étape, parts de la roue, gagnants, films, votes, résultat…), écrit par index.html (ovState).
   saved et now : heure du serveur, pour que l'overlay calcule l'âge de l'instantané (timers, tour de roue en cours).
   Même table que l'historique (cine_data), ligne id = 'overlay'. Variables : SUPABASE_URL, SUPABASE_SERVICE_KEY, CINE_ADMIN_SECRET.
*/
const ROW_ID = 'overlay';
const MAX_BYTES = 200000;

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

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const { url, key } = cfg();
  if (!url || !key) return res.status(500).json({ ok: false, error: 'Supabase non configuré sur Vercel (SUPABASE_URL / SUPABASE_SERVICE_KEY).' });
  try {
    if (req.method === 'GET') {
      const r = await fetch(url + '/rest/v1/cine_data?id=eq.' + ROW_ID + '&select=data', { headers: headers(key) });
      if (!r.ok) throw new Error('supabase ' + r.status);
      const rows = await r.json();
      const row = rows && rows[0] && rows[0].data ? rows[0].data : null;
      return res.status(200).json({ data: row ? row.data : null, saved: row ? row.saved : 0, now: Date.now() });
    }
    if (req.method === 'POST') {
      const secret = process.env.CINE_ADMIN_SECRET;
      if (!secret) return res.status(500).json({ ok: false, error: 'CINE_ADMIN_SECRET manquant sur Vercel.' });
      if (req.headers['x-secret'] !== secret) return res.status(401).json({ ok: false, error: 'Mot de passe incorrect.' });
      const b = readBody(req);
      if (!b || typeof b !== 'object' || Array.isArray(b)) return res.status(400).json({ ok: false, error: 'État invalide.' });
      if (JSON.stringify(b).length > MAX_BYTES) return res.status(413).json({ ok: false, error: 'État trop gros.' });
      const saved = Date.now();
      const r = await fetch(url + '/rest/v1/cine_data?on_conflict=id', {
        method: 'POST',
        headers: headers(key, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
        body: JSON.stringify({ id: ROW_ID, data: { data: b, saved }, updated_at: new Date(saved).toISOString() }),
      });
      if (!r.ok) throw new Error('supabase ' + r.status);
      return res.status(200).json({ ok: true, saved });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ ok: false, error: 'Méthode non autorisée.' });
  } catch (e) {
    console.error('api/overlay', e);
    return res.status(500).json({ ok: false, error: 'Erreur serveur.' });
  }
};
