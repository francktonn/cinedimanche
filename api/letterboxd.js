/* Fonction Vercel : films récents du journal Letterboxd d'un compte (flux RSS public), pour refuser
   dans la roue les films déjà vus par le streamer. Le navigateur ne peut pas lire Letterboxd directement (CORS).
   GET /api/letterboxd?user=El_matte0  → { films: [{ title, year, tmdb }] }   (lecture publique)
   Le flux RSS ne contient que les dernières entrées du journal : pour la liste complète,
   la page de la roue permet d'importer le watched.csv de l'export Letterboxd.
   GET /api/letterboxd?tmdb=603  → { v: 4.18 }  (note moyenne du film sur Letterboxd, ou v: null s'il n'en a pas encore)
   Lue ici plutôt que par chaque visiteur via des proxys publics : Vercel garde la réponse 12 h pour tout le monde.
*/
function decode(s) {
  return String(s || '')
    .replace(/^<!\[CDATA\[|\]\]>$/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
    .trim();
}
function tag(item, name) {
  const m = item.match(new RegExp('<' + name + '>([\\s\\S]*?)</' + name + '>'));
  return m ? decode(m[1]) : '';
}

/* note moyenne : lue dans les balises de la page du film (Letterboxd n'a pas d'API publique) */
async function rating(id, res) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch('https://letterboxd.com/tmdb/' + id + '/', {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; cinedimanche)', Accept: 'text/html' },
      signal: ctl.signal,
    });
    if (r.status === 404) {
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
      return res.status(200).json({ v: null });
    }
    if (!r.ok) throw new Error('http ' + r.status);
    const t = await r.text();
    const m = t.match(/name=["']twitter:data2["'][^>]*content=["']([\d.]+) out of 5/i) ||
              t.match(/content=["']([\d.]+) out of 5["'][^>]*name=["']twitter:data2["']/i) ||
              t.match(/"ratingValue"\s*:\s*"?([\d.]+)/);
    const v = m ? parseFloat(m[1]) : NaN;
    if (v > 0 && v <= 5) {
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=43200, stale-while-revalidate=86400');
      return res.status(200).json({ v: Math.round(v * 100) / 100 });
    }
    /* pas encore assez de notes sur Letterboxd : on réessaiera dans une heure */
    res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=3600');
    return res.status(200).json({ v: null });
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'Letterboxd injoignable.' });
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Méthode non autorisée.' });
  }
  const tmdb = String((req.query || {}).tmdb || '').trim();
  if (tmdb) {
    if (!/^\d{1,9}$/.test(tmdb)) return res.status(400).json({ error: 'Identifiant TMDB invalide.' });
    return rating(tmdb, res);
  }
  const user = String((req.query || {}).user || '').trim();
  if (!/^[A-Za-z0-9_]{2,30}$/.test(user)) return res.status(400).json({ error: 'Pseudo Letterboxd invalide.' });

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch('https://letterboxd.com/' + encodeURIComponent(user) + '/rss/', {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; cinedimanche-roue)', Accept: 'application/rss+xml, application/xml' },
      signal: ctl.signal,
    });
    if (r.status === 404) return res.status(404).json({ error: 'Compte Letterboxd introuvable.' });
    if (!r.ok) return res.status(502).json({ error: 'Letterboxd a répondu ' + r.status + '.' });
    const xml = await r.text();
    const films = [];
    (xml.match(/<item>[\s\S]*?<\/item>/g) || []).forEach((it) => {
      const title = tag(it, 'letterboxd:filmTitle');
      if (!title) return;   /* les listes publiées apparaissent aussi dans le flux : on les ignore */
      films.push({ title: title.slice(0, 120), year: tag(it, 'letterboxd:filmYear').slice(0, 4), tmdb: parseInt(tag(it, 'tmdb:movieId'), 10) || 0 });
    });
    res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=1800, stale-while-revalidate=3600');
    return res.status(200).json({ films });
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(504).json({ error: 'Letterboxd injoignable.' });
  } finally {
    clearTimeout(timer);
  }
};
