/* Fonction Vercel : thème du site choisi par l'admin (vu par tous les visiteurs).
   GET  /api/site → { theme: '' | 'auto' | 'noel' | …, plan: [{ theme, from, to }], sagaPage, cat, saved }   (lecture publique)
   POST /api/site → { theme, plan, sagaPage, cat }                                               (header x-secret = CINE_ADMIN_SECRET)
   cat : films écartés du Catalogue (page Idées de films) → { seen, wb, saga } (vrai par défaut).
   '' = aucun thème, 'auto' = programmé : le thème de la période (plan) qui contient la date du jour,
   sinon l'identifiant d'un thème de themes.js (forcé).
   Même table que l'historique (cine_data), ligne id = 'site'. Variables : SUPABASE_URL, SUPABASE_SERVICE_KEY, CINE_ADMIN_SECRET.
*/
const ROW_ID = 'site';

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
      return res.status(200).json(rows && rows[0] && rows[0].data ? rows[0].data : { theme: '', saved: 0 });
    }
    if (req.method === 'POST') {
      const secret = process.env.CINE_ADMIN_SECRET;
      if (!secret) return res.status(500).json({ ok: false, error: 'CINE_ADMIN_SECRET manquant sur Vercel.' });
      if (req.headers['x-secret'] !== secret) return res.status(401).json({ ok: false, error: 'Mot de passe incorrect.' });
      const b = readBody(req);
      const theme = String(b.theme || '');
      if (!/^(auto|[a-z]{1,20})?$/.test(theme)) return res.status(400).json({ ok: false, error: 'Thème invalide.' });
      /* programmation : périodes { theme, from, to } (dates AAAA-MM-JJ), 30 au maximum */
      const day = /^\d{4}-\d{2}-\d{2}$/;
      const plan = (Array.isArray(b.plan) ? b.plan : [])
        .filter((p) => p && /^[a-z]{1,20}$/.test(String(p.theme || '')) && day.test(String(p.from || '')) && day.test(String(p.to || '')))
        .slice(0, 30)
        .map((p) => ({ theme: String(p.theme), from: String(p.from), to: String(p.to) }));
      /* sagaPage : afficher l'onglet « Saga » quand le thème du site est une saga (vrai par défaut) */
      /* cat : le Catalogue écarte les films déjà vus, du groupe Warner Bros. et des sagas (chaque règle désactivable) */
      const c = b.cat && typeof b.cat === 'object' ? b.cat : {};
      const cat = { seen: c.seen !== false, wb: c.wb !== false, saga: c.saga !== false };
      const data = { theme, plan, sagaPage: b.sagaPage !== false, cat, saved: Date.now() };
      const r = await fetch(url + '/rest/v1/cine_data?on_conflict=id', {
        method: 'POST',
        headers: headers(key, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
        body: JSON.stringify({ id: ROW_ID, data, updated_at: new Date().toISOString() }),
      });
      if (!r.ok) throw new Error('supabase ' + r.status);
      return res.status(200).json({ ok: true, theme, saved: data.saved });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ ok: false, error: 'Méthode non autorisée.' });
  } catch (e) {
    console.error('api/site', e);
    return res.status(500).json({ ok: false, error: 'Erreur serveur.' });
  }
};
