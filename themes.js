/* Thèmes de la roue événement. Fichier PUBLIC : uniquement des réglages visuels, aucun secret.
   Pour ajouter un thème : copier un bloc, changer l'identifiant (lettres minuscules sans accent) et les valeurs.

   cat      : (facultatif) catégorie dans la fenêtre de choix du thème : 'saga', sinon Général
   coll     : (sagas) ID des collections TMDB de la saga : films de la page « Saga », classés par date de sortie
   intro    : (sagas) texte de présentation de la page « Saga » (sinon le résumé TMDB de la collection)
   name     : nom affiché dans la liste des thèmes et sur le badge de l'historique
   kick     : annonce du film gagnant (fenêtre du résultat, message du bot)
   title    : titre au-dessus de la roue
   emoji    : badge dans l'historique et dans l'annonce du film
   hub      : emoji au centre de la roue
   colors   : 6 couleurs des parts de la roue
   accueil  : (facultatif) couleurs de la petite roue de la page d'accueil (scène du tirage), si celles de « colors »
              sont trop nombreuses pour elle ; un nombre qui divise 12 (2, 3, 4 ou 6) donne un motif régulier
   ring     : dégradé du cercle extérieur de la roue et du bouton (2 couleurs)
   bg       : couleur du fond de page ; glow : halo derrière la roue (rgba)
   pointer  : couleur du pointeur
   frame    : couleur des cadres du site (cartes, avatars, affiches, panneaux) ; frame2 : filet intérieur
   fx       : décor animé : snow | bats | hearts | embers | warp | sparkles | rain | motes | none
   confetti : couleurs des confettis ; shape : rect | heart | flake | circle
   filters  : (facultatif) choix du menu « Films acceptés » pour ce thème, vérifiés avec TMDB :
              genre = ID du genre TMDB exigé (27 Horreur, 878 SF, 16 Animation, 10749 Romance,
              80 Crime, 10770 Téléfilm) ; theme = mots cherchés dans les mots-clés TMDB, le titre
              et le résumé du film (expression régulière). Un film doit remplir les deux s'ils sont donnés.
              lang = langue d'origine du film (ex. 'fr') ; coll = ID des collections TMDB d'une saga
              (le film passe s'il est dans la collection, ou si « theme » correspond).
   filter   : (facultatif) choix proposé par défaut ; sans lui, « Tous les films ».
              kw (dans un filtre) = mot-clé TMDB utilisé pour le bandeau « Idées de films ».
   suggest  : (facultatif) ce que cherche le bandeau « Idées de films » quand aucun filtre n'est choisi :
              { kw: 'mot-clé TMDB' }, { genre: ID } ou { lang: 'fr' } ; sans lui, films populaires.
   dates    : (facultatif) périodes du thème « Automatique » : [mois début, jour début, mois fin, jour fin]
   tick     : son du cran : [forme d'onde, fréquence de départ, fréquence d'arrivée]
   fanfare  : son du gagnant : forme d'onde, notes [fréquence Hz, départ s, durée s], bell = cloche
*/
window.CINE_THEMES = {
  fete: {
    name: 'Événement', kick: 'Le film choisi', title: 'La Roue Événement', emoji: '🎉', hub: '🎬',
    colors: ['#6d28d9', '#a855f7', '#be185d', '#ec4899', '#4c1d95', '#c026d3'],
    ring: ['#a56bff', '#f472b6'], bg: '#07060c', glow: 'rgba(168,85,247,.30)', pointer: '#ffffff',
    fx: 'sparkles', confetti: ['#a56bff', '#f472b6', '#ffffff', '#f5c518'], shape: 'rect',
    frame: '#a855f7', frame2: '#f472b6',
    tick: ['square', 2200, 700],
    fanfare: { wave: 'triangle', notes: [[523.25, 0, .22], [659.25, .11, .22], [783.99, .22, .22], [1046.5, .33, .75]] }
  },
  noel: {
    name: 'Noël', kick: 'Le film de Noël', title: 'La Roue de Noël', emoji: '🎄', hub: '🎁',
    colors: ['#b91c1c', '#15803d', '#ca8a04', '#dc2626', '#166534', '#f8fafc'],
    accueil: ['#991b1b', '#15803d', '#ef4444', '#14532d', '#c81e1e', '#22a559'],
    ring: ['#ef4444', '#facc15'], bg: '#061410', glow: 'rgba(34,197,94,.22)', pointer: '#facc15',
    fx: 'snow', confetti: ['#ef4444', '#22c55e', '#facc15', '#ffffff'], shape: 'flake',
    dates: [12, 1, 1, 6],
    filters: [{ id: 'noel', name: 'Films de Noël', kw: 'christmas', theme: 'christmas|xmas|santa claus|no[eë]l|r[eé]veillon' }, { id: 'telefilm', name: 'Téléfilms de Noël', kw: 'christmas', genre: 10770, theme: 'christmas|xmas|santa claus|no[eë]l|r[eé]veillon' }],
    suggest: { kw: 'christmas' },
    frame: '#dc2626', frame2: '#ffffff',
    tick: ['sine', 2600, 1900],
    fanfare: { wave: 'sine', bell: true, notes: [[1568, 0, .9], [1318.5, .12, .9], [1174.7, .24, .9], [1568, .42, 1.5]] }
  },
  halloween: {
    name: 'Halloween', kick: 'Le film d’Halloween', title: 'La Roue d’Halloween', emoji: '🎃', hub: '🎃',
    colors: ['#ea580c', '#581c87', '#f97316', '#1c1917', '#9333ea', '#fb923c'],
    ring: ['#f97316', '#a855f7'], bg: '#0c0612', glow: 'rgba(249,115,22,.24)', pointer: '#f97316',
    fx: 'bats', confetti: ['#f97316', '#a855f7', '#1c1917', '#84cc16'], shape: 'rect',
    dates: [10, 15, 11, 2],
    filters: [{ id: 'halloween', name: 'Films d’Halloween', kw: 'halloween', theme: 'halloween' }, { id: 'horreur', name: 'Films d’horreur', genre: 27 }],
    suggest: { kw: 'halloween' },
    frame: '#ea580c', frame2: '#7e22ce',
    tick: ['square', 900, 300],
    fanfare: { wave: 'triangle', notes: [[392, 0, .35], [369.99, .18, .35], [311.13, .36, .4], [196, .58, 1.3]] }
  },
  valentin: {
    name: 'Saint-Valentin', kick: 'Le film de la Saint-Valentin', title: 'La Roue de la Saint-Valentin', emoji: '💘', hub: '💝',
    colors: ['#be123c', '#f9a8d4', '#e11d48', '#fda4af', '#9f1239', '#fb7185'],
    ring: ['#fb7185', '#f472b6'], bg: '#14060c', glow: 'rgba(244,63,94,.28)', pointer: '#fda4af',
    fx: 'hearts', confetti: ['#f43f5e', '#f9a8d4', '#ffffff', '#e11d48'], shape: 'heart',
    dates: [2, 1, 2, 15],
    filters: [{ id: 'romance', name: 'Films romantiques', genre: 10749 }],
    suggest: { genre: 10749 },
    frame: '#be123c', frame2: '#f9a8d4',
    tick: ['sine', 2000, 1400],
    fanfare: { wave: 'sine', notes: [[523.25, 0, .4], [659.25, .13, .4], [783.99, .26, .4], [987.77, .39, .45], [1046.5, .52, 1.2]] }
  },
  horreur: {
    name: 'Horreur', kick: 'Le film d’horreur', title: 'La Roue de l’Horreur', emoji: '🩸', hub: '💀',
    colors: ['#7f1d1d', '#0a0a0a', '#b91c1c', '#27272a', '#450a0a', '#dc2626'],
    ring: ['#dc2626', '#450a0a'], bg: '#080303', glow: 'rgba(220,38,38,.25)', pointer: '#dc2626',
    fx: 'embers', confetti: ['#dc2626', '#7f1d1d', '#0a0a0a', '#fafafa'], shape: 'circle',
    filters: [{ id: 'horreur', name: 'Films d’horreur', genre: 27 }], filter: 'horreur',
    suggest: { genre: 27 },
    frame: '#991b1b', frame2: '#0a0a0a',
    tick: ['sawtooth', 400, 120],
    fanfare: { wave: 'sawtooth', gain: .45, notes: [[110, 0, 1.5], [116.54, 0, 1.5], [55, 0, 1.7], [880, .05, .25]] }
  },
  sf: {
    name: 'Science-fiction', kick: 'Le film de SF', title: 'La Roue de la SF', emoji: '🚀', hub: '🪐',
    colors: ['#0e7490', '#1e1b4b', '#06b6d4', '#312e81', '#22d3ee', '#4338ca'],
    ring: ['#22d3ee', '#818cf8'], bg: '#030712', glow: 'rgba(34,211,238,.22)', pointer: '#67e8f9',
    fx: 'warp', confetti: ['#22d3ee', '#818cf8', '#ffffff', '#a5f3fc'], shape: 'circle',
    filters: [{ id: 'sf', name: 'Films de science-fiction', genre: 878 }], filter: 'sf',
    suggest: { genre: 878 },
    frame: '#0891b2', frame2: '#6366f1',
    tick: ['square', 1600, 2400],
    fanfare: { wave: 'square', gain: .5, notes: [[440, 0, .18], [660, .1, .18], [880, .2, .18], [1320, .3, .9]] }
  },
  animation: {
    name: 'Animation', kick: 'Le film d’animation', title: 'La Roue de l’Animation', emoji: '✨', hub: '⭐',
    colors: ['#f472b6', '#60a5fa', '#facc15', '#34d399', '#a78bfa', '#fb923c'],
    ring: ['#60a5fa', '#f472b6'], bg: '#0a0a1a', glow: 'rgba(96,165,250,.26)', pointer: '#facc15',
    fx: 'sparkles', confetti: ['#f472b6', '#60a5fa', '#facc15', '#34d399', '#a78bfa'], shape: 'circle',
    filters: [{ id: 'animation', name: 'Films d’animation', genre: 16 }], filter: 'animation',
    suggest: { genre: 16 },
    frame: '#3b82f6', frame2: '#facc15',
    tick: ['square', 2600, 1500],
    fanfare: { wave: 'square', gain: .55, notes: [[784, 0, .12], [988, .09, .12], [1175, .18, .12], [1568, .27, .7]] }
  },
  docu: {
    name: 'Documentaire', kick: 'Le documentaire', title: 'La Roue du Documentaire', emoji: '🌍', hub: '🧭',
    colors: ['#0f766e', '#a16207', '#166534', '#ca8a04', '#155e75', '#78350f'],
    ring: ['#d4a017', '#14b8a6'], bg: '#0a1210', glow: 'rgba(212,160,23,.22)', pointer: '#fbbf24',
    fx: 'motes', confetti: ['#d4a017', '#14b8a6', '#f5f5f4', '#65a30d'], shape: 'circle',
    filters: [{ id: 'docu', name: 'Documentaires', genre: 99 }], filter: 'docu',
    suggest: { genre: 99 },
    frame: '#a16207', frame2: '#14b8a6',
    tick: ['triangle', 1500, 900],
    fanfare: { wave: 'sine', notes: [[392, 0, .5], [493.88, .16, .5], [587.33, .32, .5], [783.99, .5, 1.3]] }
  },
  francais: {
    name: 'Cinéma français', kick: 'Le film français', title: 'La Roue du Cinéma français', emoji: '🥖', hub: '🍷',
    colors: ['#1d4ed8', '#f8fafc', '#dc2626', '#1e3a8a', '#e5e7eb', '#991b1b'],
    ring: ['#60a5fa', '#f87171'], bg: '#070b1a', glow: 'rgba(59,130,246,.24)', pointer: '#f8fafc',
    fx: 'motes', confetti: ['#2563eb', '#ffffff', '#dc2626'], shape: 'rect',
    filters: [{ id: 'fr', name: 'Films français', lang: 'fr' }], filter: 'fr',
    suggest: { lang: 'fr' },
    frame: '#1d4ed8', frame2: '#dc2626',
    tick: ['triangle', 1800, 1200],
    fanfare: { wave: 'sawtooth', gain: .4, notes: [[392, 0, .3], [493.88, .14, .3], [587.33, .28, .3], [783.99, .42, .3], [659.25, .58, 1.1]] }
  },
  hunger: {
    cat: 'saga', coll: [131635],
    intro: 'Dans un futur dystopique, la nation de Panem oblige chaque année de jeunes « tributs » à s’affronter dans une arène, sous l’œil des caméras. En se portant volontaire à la place de sa sœur, Katniss Everdeen devient malgré elle le symbole d’une rébellion.',
    name: 'Hunger Games', kick: 'Le film Hunger Games', title: 'La Roue Hunger Games', emoji: '🏹', hub: '🔥',
    colors: ['#b45309', '#1c1917', '#f59e0b', '#44403c', '#d97706', '#292524'],
    ring: ['#f59e0b', '#dc2626'], bg: '#0c0805', glow: 'rgba(245,158,11,.25)', pointer: '#f59e0b',
    fx: 'embers', confetti: ['#f59e0b', '#dc2626', '#fde68a', '#1c1917'], shape: 'circle',
    filters: [{ id: 'saga', name: 'Films de la saga', coll: [131635], theme: 'hunger games' }],
    suggest: { kw: 'dystopia' },
    frame: '#d97706', frame2: '#7c2d12',
    tick: ['triangle', 900, 500],
    fanfare: { wave: 'sine', notes: [[392, 0, .45], [466.16, .3, .45], [440, .6, .45], [293.66, .9, 1.4]] }
  },
  bttf: {
    cat: 'saga', coll: [264],
    intro: 'Marty McFly, lycéen des années 80, voyage dans le temps à bord de la machine de son ami le Doc Brown : une voiture qui doit atteindre 88 miles à l’heure. Chaque saut, dans le passé comme dans le futur, menace de bouleverser le présent.',
    name: 'Retour vers le futur', kick: 'Le film Retour vers le futur', title: 'La Roue Retour vers le futur', emoji: '⚡', hub: '⏰',
    colors: ['#ea580c', '#0c4a6e', '#facc15', '#1e293b', '#38bdf8', '#9a3412'],
    ring: ['#f97316', '#38bdf8'], bg: '#060a18', glow: 'rgba(249,115,22,.24)', pointer: '#facc15',
    fx: 'sparkles', confetti: ['#f97316', '#facc15', '#38bdf8', '#ffffff'], shape: 'rect',
    filters: [{ id: 'saga', name: 'Films de la saga', coll: [264], theme: 'back to the future|retour vers le futur' }],
    suggest: { kw: 'time travel' },
    frame: '#ea580c', frame2: '#38bdf8',
    tick: ['square', 1400, 2600],
    fanfare: { wave: 'square', gain: .5, notes: [[523.25, 0, .16], [783.99, .14, .16], [1046.5, .28, .16], [987.77, .42, .16], [1174.7, .56, 1] ] }
  },
  starwars: {
    cat: 'saga', coll: [10],
    intro: 'Il y a bien longtemps, dans une galaxie lointaine… La saga suit la famille Skywalker sur trois trilogies, entre l’Empire et la Rébellion, et l’affrontement sans fin entre les Jedi et les Sith.',
    name: 'Star Wars', kick: 'Le film Star Wars', title: 'La Roue Star Wars', emoji: '🌌', hub: '⚔️',
    colors: ['#1d4ed8', '#0a0a0a', '#dc2626', '#1f2937', '#facc15', '#111827'],
    ring: ['#facc15', '#3b82f6'], bg: '#020308', glow: 'rgba(250,204,21,.18)', pointer: '#facc15',
    fx: 'warp', confetti: ['#facc15', '#3b82f6', '#ef4444', '#ffffff'], shape: 'circle',
    filters: [{ id: 'saga', name: 'Films de la saga', coll: [10], theme: 'star wars' }],
    suggest: { kw: 'space opera' },
    frame: '#3b82f6', frame2: '#ef4444',
    tick: ['sawtooth', 300, 180],
    fanfare: { wave: 'sawtooth', gain: .45, notes: [[196, 0, .5], [293.66, .3, .5], [261.63, .6, .14], [246.94, .72, .14], [220, .84, .14], [392, .98, 1.3]] }
  },
  noir: {
    name: 'Film noir', kick: 'Le film noir', title: 'La Roue du Film noir', emoji: '🕵️', hub: '🎩',
    colors: ['#e5e5e5', '#262626', '#a3a3a3', '#404040', '#d4d4d4', '#171717'],
    ring: ['#f5f5f5', '#737373'], bg: '#0a0a0a', glow: 'rgba(245,245,245,.14)', pointer: '#f5f5f5',
    fx: 'rain', confetti: ['#ffffff', '#a3a3a3', '#525252'], shape: 'rect',
    filters: [{ id: 'crime', name: 'Policiers et films noirs', genre: 80 }],
    suggest: { genre: 80 },
    frame: '#a3a3a3', frame2: '#0a0a0a',
    tick: ['triangle', 1200, 800],
    fanfare: { wave: 'triangle', notes: [[220, 0, .55], [277.18, .15, .55], [329.63, .3, .55], [415.3, .45, 1.4]] }
  }
};
