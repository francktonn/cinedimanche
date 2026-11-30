/* Valeurs fixes du site. Ce fichier est PUBLIC une fois déployé : n'y mets JAMAIS de mot de passe, de clé API ni de token.
   Les secrets (bot Discord, TMDB) sont dans les variables d'environnement Vercel, utilisées par api/cine.js et api/tmdb.js. */
window.CINE_CONFIG = {
  channel: "El_matte0",     // nom de ta chaîne Twitch
  reward: "+1 nom cinédimanche",       // nom (ou ID) de la récompense de points de chaîne qui ajoute une part sur la roue
  letterboxd: "El_matte0",  // compte Letterboxd du streamer (films déjà vus refusés dans la roue)
  /* studio dont les films sont refusés (option cochée par défaut dans Réglages → Refus).
     match : noms de sociétés de production TMDB (expression régulière) du groupe et de ses filiales. */
  refuseStudios: {
    label: "Warner Bros.",
    match: "\\b(warner|new line|fine line|castle rock|hbo|dc (comics|entertainment|films|studios)|turner (entertainment|pictures)|hanna[- ]barbera|cartoon network|adult swim|williams street|lorimar|rooster teeth|wolper|flagship entertainment)\\b"
  }
};
