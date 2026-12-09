/* Fonction Vercel : relais vers TMDB, pour que la clé API ne soit jamais visible dans le navigateur.
   GET /api/tmdb?path=/search/movie&query=...&language=fr-FR   (lecture publique, seuls les chemins ci-dessous sont autorisés)
   Variable d'environnement Vercel : TMDB_KEY (clé API v3 ou jeton de lecture v4)
   GET /api/tmdb?posters=[["Titre","2001",0],["Autre","",603]]  → ["https://image.tmdb.org/t/p/w342/…", "", null]
     affiches de plusieurs films en une requête (au lieu d'une par film) : même recherche que le site faisait film par film
     (par identifiant TMDB s'il est connu, sinon par titre avec l'année, puis sans l'année) ; "" = pas d'affiche, null = TMDB n'a pas répondu
*/
/* search/keyword et discover/movie : bandeau « Idées de films » de la roue (films d'un thème) ; collection : page « Saga » ;
   search/person : filtre « Réalisateur ou acteur » du Catalogue (page Idées de films) */
const ALLOWED = /^\/(search\/movie|search\/keyword|search\/person|discover\/movie|collection\/\d{1,9}|movie\/\d{1,9}|movie\/\d{1,9}\/images)$/;

async function tmdb(key, path, params) {
  const sp = new URLSearchParams(params);
  const headers = {};
  if (key.length > 40) headers.Authorization = 'Bearer ' + key;
  else sp.set('api_key', key);
  const r = await fetch('https://api.themoviedb.org/3' + path + '?' + sp.toString(), { headers });
  if (!r.ok) throw new Error('tmdb ' + r.status);
  return r.json();
}
const W342 = 'https://image.tmdb.org/t/p/w342';
async function poster(key, [q, y, id]) {
  try {
    if (id) {
      const d = await tmdb(key, '/movie/' + id, { language: 'fr-FR' });
      return d.poster_path ? W342 + d.poster_path : '';
    }
    const search = async (withYear) => {
      const p = { include_adult: 'false', language: 'fr-FR', query: q };
      if (withYear && y) p.year = y;
      const j = await tmdb(key, '/search/movie', p);
      return (j.results || []).filter((x) => x.poster_path)[0] || null;
    };
    const r = (await search(true)) || (y ? await search(false) : null);
    return r ? W342 + r.poster_path : '';
  } catch (e) {
    return null;
  }
}
async function posters(key, raw, res) {
  let list;
  try { list = JSON.parse(String(raw)); } catch (e) { list = null; }
  if (!Array.isArray(list) || list.length > 30) return res.status(400).json({ error: 'Liste invalide.' });
  list = list.map((it) => Array.isArray(it) ? [String(it[0] || '').slice(0, 200), /^\d{4}$/.test(it[1]) ? String(it[1]) : '', parseInt(it[2], 10) > 0 ? parseInt(it[2], 10) : 0] : ['', '', 0]);
  const out = new Array(list.length);
  /* 8 films à la fois, pour rester sous la limite de débit de TMDB */
  for (let i = 0; i < list.length; i += 8) {
    const part = list.slice(i, i + 8);
    const got = await Promise.all(part.map((it) => (it[0] || it[2]) ? poster(key, it) : Promise.resolve('')));
    got.forEach((u, k) => { out[i + k] = u; });
  }
  res.setHeader('Cache-Control', out.includes(null) ? 'no-store'
    : 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
  return res.status(200).json(out);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Méthode non autorisée.' });
  }
  const key = (process.env.TMDB_KEY || '').trim();
  if (!key) return res.status(500).json({ error: 'TMDB_KEY manquante sur Vercel.' });

  const q = req.query || {};
  if (q.posters) return posters(key, q.posters, res);
  const path = String(q.path || '');
  if (!ALLOWED.test(path)) return res.status(400).json({ error: 'Chemin non autorisé.' });

  const sp = new URLSearchParams();
  Object.keys(q).forEach((k) => {
    if (k === 'path' || k === 'api_key') return;
    const v = Array.isArray(q[k]) ? q[k][0] : q[k];
    sp.set(k, String(v).slice(0, 200));
  });
  const headers = {};
  if (key.length > 40) headers.Authorization = 'Bearer ' + key;
  else sp.set('api_key', key);

  try {
    const r = await fetch('https://api.themoviedb.org/3' + path + '?' + sp.toString(), { headers });
    const txt = await r.text();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    /* mise en cache côté Vercel : moins d'appels, et le site reste rapide */
    if (r.ok) res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');   /* max-age : le navigateur garde aussi la réponse 1 h */
    else res.setHeader('Cache-Control', 'no-store');
    return res.status(r.status).send(txt);
  } catch (e) {
    return res.status(502).json({ error: 'TMDB injoignable.' });
  }
};
