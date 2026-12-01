/* Fonction Vercel : stocke les sagas vues (nom de la saga + ses films, ajoutés à la main depuis l'onglet Historique) dans Supabase.
   GET  /api/sagas  → { sagas: [{ id, name, films: [{ film, orig? }] }], saved: <timestamp> }  (lecture publique)
   POST /api/sagas  → remplace les sagas (header x-secret = CINE_ADMIN_SECRET)
   Utilise la même table que l'historique (cine_data), ligne id = 'sagas' : aucune nouvelle table à créer.
   Variables d'environnement : SUPABASE_URL, SUPABASE_SERVICE_KEY, CINE_ADMIN_SECRET (déjà configurées).
   À placer dans le dossier api/ du projet, à côté de historique.js et notes.js.
*/
const ROW_ID = 'sagas';

function cfg() {
  return {
    url: (process.env.SUPABASE_URL || '').replace(/\/+$/, ''),
    key: process.env.SUPABASE_SERVICE_KEY || '',
  };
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

/* ne garde que les champs connus, avec des limites de taille */
function cleanSagas(list) {
  return list
    .filter((g) => g && typeof g.name === 'string' && g.name.trim())
    .slice(0, 100)
    .map((g) => ({
      id: /^[a-z0-9]{4,20}$/.test(String(g.id || '')) ? String(g.id) : Math.random().toString(36).slice(2, 10),
      name: g.name.trim().slice(0, 60),
      films: (Array.isArray(g.films) ? g.films : [])
        .filter((f) => f && typeof f.film === 'string' && f.film.trim())
        .slice(0, 100)
        .map((f) => {
          const o = { film: f.film.trim().slice(0, 80) };
          const og = typeof f.orig === 'string' ? f.orig.trim().slice(0, 80) : '';
          if (og && og !== o.film) o.orig = og;   /* titre original : sert à retrouver les notes Letterboxd */
          return o;
        }),
    }));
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
      return res.status(200).json(rows && rows[0] && rows[0].data ? rows[0].data : { empty: true });
    }

    if (req.method === 'POST') {
      const secret = process.env.CINE_ADMIN_SECRET;
      if (!secret) return res.status(500).json({ ok: false, error: 'CINE_ADMIN_SECRET manquant sur Vercel.' });
      if (req.headers['x-secret'] !== secret) return res.status(401).json({ ok: false, error: 'Mot de passe incorrect.' });

      const b = readBody(req);
      if (!b || !Array.isArray(b.sagas)) return res.status(400).json({ ok: false, error: 'Données invalides (liste "sagas" attendue).' });
      const data = { sagas: cleanSagas(b.sagas), saved: Number(b.saved) || Date.now() };
      const r = await fetch(url + '/rest/v1/cine_data?on_conflict=id', {
        method: 'POST',
        headers: headers(key, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
        body: JSON.stringify({ id: ROW_ID, data: data, updated_at: new Date().toISOString() }),
      });
      if (!r.ok) throw new Error('supabase ' + r.status + ' ' + (await r.text()).slice(0, 150));
      return res.status(200).json({ ok: true, sagas: data.sagas.length, saved: data.saved });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ ok: false, error: 'Méthode non autorisée.' });
  } catch (e) {
    return res.status(500).json({ ok: false, error: 'Erreur serveur : ' + e.message });
  }
};
