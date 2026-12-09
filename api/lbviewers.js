// api/lbviewers.js — liste des cartes Letterboxd des viewers (Vercel + Redis classique)
// GET  -> [["pseudo_twitch","pseudoLetterboxd"], ...]
// POST -> { twitch, letterboxd }  => { ok: true }
// GET ?avatars=login1,login2 -> { login1: "https://static-cdn.jtvnw.net/…", … }  (photos de profil Twitch)
//   Cherchées ici en une fois plutôt que par chaque visiteur (une requête decapi.me par viewer, limitée à 100/min) :
//   Vercel garde la réponse 1 jour pour tout le monde. Pseudo Twitch inconnu : "" ; photo pas obtenue (decapi lent…) : absent.
//   Les adresses trouvées sont gardées 7 jours dans Redis (decapi.me laisse parfois une requête sans réponse).
// Variable d'environnement : REDIS_URL (ex. redis://default:motdepasse@hote:6379)
const { createClient } = require('redis');

const KEY = 'cine:lbviewers';
const AVKEY = 'cine:twitchavatars';   // { login: "[adresse, date]" }
const AVMAX = 7 * 864e5;
const LBOK = /^[A-Za-z0-9_]{2,15}$/;
const TWOK = /^[a-z0-9_]{1,25}$/;

let client = null;
async function db() {
  if (client && client.isOpen) return client;
  client = createClient({ url: process.env.REDIS_URL });
  client.on('error', () => {});
  await client.connect();
  return client;
}

/* adresse de la photo ; "" si le compte Twitch n'existe pas ; null si decapi.me n'a pas répondu à temps */
async function avatar(login) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 7000);
  try {
    const r = await fetch('https://decapi.me/twitch/avatar/' + encodeURIComponent(login), { signal: ctl.signal });
    const t = (await r.text()).trim();
    if (r.ok && /^https:\/\/static-cdn\.jtvnw\.net\/[^\s"'<>]+$/.test(t)) return t;
    return r.ok && /^User not found/i.test(t) ? '' : null;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function avatars(list, res) {
  const logins = [...new Set(String(list).toLowerCase().split(',').map((s) => s.trim()).filter((s) => TWOK.test(s)))].slice(0, 60);
  const out = {};
  let miss = 0;
  /* adresses déjà trouvées (Redis) : on ne redemande à decapi.me que les nouvelles et celles de plus de 7 jours */
  let r = null, old = {};
  try {
    if (process.env.REDIS_URL && logins.length) {
      r = await db();
      const vals = await r.hmGet(AVKEY, logins);
      logins.forEach((l, k) => { try { const v = JSON.parse(vals[k]); if (Array.isArray(v)) old[l] = v; } catch (e) {} });
    }
  } catch (e) { r = null; }
  const now = Date.now();
  const ask = logins.filter((l) => !old[l] || now - old[l][1] > AVMAX);
  /* toutes en même temps (decapi.me en accepte 100 par minute) : la réponse arrive en 7 s au plus */
  const urls = await Promise.all(ask.map(avatar));
  const keep = {};
  ask.forEach((l, k) => { if (urls[k] !== null) keep[l] = JSON.stringify([urls[k], now]); });
  if (r && Object.keys(keep).length) { try { await r.hSet(AVKEY, keep); } catch (e) {} }
  logins.forEach((l) => {
    const k = ask.indexOf(l);
    if (k >= 0 && urls[k] !== null) out[l] = urls[k];
    else if (old[l]) out[l] = old[l][0];   /* decapi.me muet : l'ancienne adresse reste bonne la plupart du temps */
    else miss++;
  });
  /* réponse complète : gardée 1 jour ; s'il en manque (decapi.me saturé…), on réessaiera dans 10 minutes */
  res.setHeader('Cache-Control', miss
    ? 'public, max-age=300, s-maxage=600'
    : 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
  return res.status(200).json(out);
}

module.exports = async (req, res) => {
  if (req.method === 'GET' && req.query && req.query.avatars) return avatars(req.query.avatars, res);
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.REDIS_URL) return res.status(500).json({ error: 'REDIS_URL manquante dans les variables d’environnement' });
  try {
    const r = await db();

    if (req.method === 'GET') {
      const h = await r.hGetAll(KEY);
      return res.status(200).json(Object.entries(h));
    }

    if (req.method === 'POST') {
      let b = req.body;
      if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
      const tw = String((b && b.twitch) || '').trim().toLowerCase();
      const lb = String((b && b.letterboxd) || '').trim();
      if (!TWOK.test(tw)) return res.status(400).json({ error: 'Pseudo Twitch invalide.' });
      if (!LBOK.test(lb)) return res.status(400).json({ error: 'Pseudo Letterboxd invalide.' });

      const h = await r.hGetAll(KEY);
      if (h[tw]) return res.status(409).json({ error: 'Tu es déjà dans la liste.' });
      if (Object.values(h).some((v) => v.toLowerCase() === lb.toLowerCase()))
        return res.status(409).json({ error: 'Ce compte Letterboxd est déjà dans la liste.' });

      await r.hSet(KEY, tw, lb);
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Méthode non autorisée' });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
};
