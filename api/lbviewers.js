// api/lbviewers.js — liste des cartes Letterboxd des viewers (Vercel + Redis classique)
// GET  -> [["pseudo_twitch","pseudoLetterboxd"], ...]
// POST -> { twitch, letterboxd }  => { ok: true }
// Variable d'environnement : REDIS_URL (ex. redis://default:motdepasse@hote:6379)
const { createClient } = require('redis');

const KEY = 'cine:lbviewers';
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

module.exports = async (req, res) => {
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
