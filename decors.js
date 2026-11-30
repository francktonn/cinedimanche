/* Décors de la roue événement : un fond (scene) et un cadre autour de la roue (frame) par thème.
   Tout est dessiné en SVG par du code : aucune image externe. Fichier PUBLIC, sans secret.
   Les identifiants sont ceux de themes.js. Chaque fonction renvoie une chaîne SVG.
   Fond   : viewBox 1600 × 900, recadré pour remplir l'écran ; la roue est au centre, les décors sur les côtés.
   Cadre  : viewBox 1000 × 1000, centre (500, 500) ; le bord de la roue est au rayon 408-418, le cadre autour.
   Animations (classes CSS dans index.html, coupées si l'utilisateur réduit les animations) :
   dtw scintille · dfl flamme · dglow lueur · dfog brume · dflk vacille · dneon néon · dpulse bat
   dspin / dspin2 / dspin3 tournent · dblink clignote · dbob se balance · ddrip coule · dchA / dchB ampoules
   dfly traverse · dsway oscille */
(function () {
  var TAU = Math.PI * 2, PI = Math.PI, C = 500, RB = 425;

  /* hasard reproductible : le même décor à chaque affichage */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function f(n) { return Math.round(n * 10) / 10; }
  function P(r, a, cx, cy) { return [f((cx || C) + r * Math.cos(a)), f((cy || C) + r * Math.sin(a))]; }
  function svg(vb, inner, par) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" preserveAspectRatio="' + (par || 'xMidYMid meet') + '" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }
  function scene(inner) { return svg('0 0 1600 900', inner, 'xMidYMax slice'); }
  function frame(inner) { return svg('0 0 1000 1000', inner); }
  function delay(r, max) { return ' style="animation-delay:' + f(-r() * (max || 2)) + 's"'; }
  function heart(x, y, s) {
    return 'M' + f(x) + ',' + f(y + s * .3) + 'C' + f(x) + ',' + f(y - s * .1) + ' ' + f(x - s * .55) + ',' + f(y - s * .15) + ' ' + f(x - s * .55) + ',' + f(y + s * .2) +
      'C' + f(x - s * .55) + ',' + f(y + s * .5) + ' ' + f(x) + ',' + f(y + s * .68) + ' ' + f(x) + ',' + f(y + s * .85) +
      'C' + f(x) + ',' + f(y + s * .68) + ' ' + f(x + s * .55) + ',' + f(y + s * .5) + ' ' + f(x + s * .55) + ',' + f(y + s * .2) +
      'C' + f(x + s * .55) + ',' + f(y - s * .15) + ' ' + f(x) + ',' + f(y - s * .1) + ' ' + f(x) + ',' + f(y + s * .3) + 'Z';
  }
  function star(x, y, ro, ri, n, rot) {
    n = n || 5; rot = rot === undefined ? -PI / 2 : rot;
    var d = '';
    for (var i = 0; i < n * 2; i++) { var r = i % 2 ? ri : ro, a = rot + i * PI / n; d += (i ? 'L' : 'M') + f(x + r * Math.cos(a)) + ',' + f(y + r * Math.sin(a)); }
    return d + 'Z';
  }
  /* cercle « vivant » : rayon qui ondule (ronces, barbelés…) */
  function wavy(r0, fn, step) {
    var d = '';
    for (var a = 0; a <= TAU + 1e-6; a += step || .03) { var p = P(r0 + fn(a), a); d += (d ? 'L' : 'M') + p[0] + ',' + p[1]; }
    return d + 'Z';
  }
  function bow(x, y, c1, c2, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M-6,6 L-34,58 L-18,52 L-12,68 L0,10Z" fill="' + c2 + '"/><path d="M6,6 L34,58 L18,52 L12,68 L0,10Z" fill="' + c2 + '"/>' +
      '<path d="M0,0 C-30,-36 -80,-28 -72,4 C-66,28 -26,16 0,0Z" fill="' + c1 + '" stroke="' + c2 + '" stroke-width="3"/>' +
      '<path d="M0,0 C30,-36 80,-28 72,4 C66,28 26,16 0,0Z" fill="' + c1 + '" stroke="' + c2 + '" stroke-width="3"/>' +
      '<circle r="11" fill="' + c1 + '" stroke="' + c2 + '" stroke-width="3"/></g>';
  }
  function bauble(x, y, r, col) {
    return '<rect x="' + f(x - r * .3) + '" y="' + f(y - r - 6) + '" width="' + f(r * .6) + '" height="8" rx="2" fill="#d4af37"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + col + '"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#gShine)"/>';
  }
  var SHINE = '<radialGradient id="gShine" cx=".32" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".28" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>';
  var BULB = '<radialGradient id="gBulb"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#fcd34d" stop-opacity=".95"/><stop offset="1" stop-color="#fcd34d" stop-opacity="0"/></radialGradient>';
  function pumpkin(x, y, s, cls) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<ellipse cx="-14" cy="0" rx="18" ry="22" fill="#c2410c"/><ellipse cx="14" cy="0" rx="18" ry="22" fill="#c2410c"/><ellipse cx="0" cy="0" rx="18" ry="24" fill="#f97316"/>' +
      '<path d="M-2,-22 q2,-10 9,-13" stroke="#3f6212" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<g class="' + (cls || 'dflk') + '" fill="#fde047"><path d="M-16,-5 l6,-9 l6,9z"/><path d="M4,-5 l6,-9 l6,9z"/><path d="M-18,6 q18,14 36,0 l-6,4 l-4,-4 l-4,5 l-4,-5 l-4,5 l-4,-5 l-4,4z"/></g></g>';
  }
  function cloud(x, y, s, fill, shade) {
    var c = [[0, 0, 34], [-36, 10, 26], [36, 10, 26], [-18, -18, 26], [20, -16, 30], [-56, 22, 16], [58, 22, 18]], o = '';
    if (shade) c.forEach(function (k) { o += '<circle cx="' + f(x + k[0] * s) + '" cy="' + f(y + (k[1] + 6) * s) + '" r="' + f(k[2] * s) + '" fill="' + shade + '"/>'; });
    c.forEach(function (k) { o += '<circle cx="' + f(x + k[0] * s) + '" cy="' + f(y + k[1] * s) + '" r="' + f(k[2] * s) + '" fill="' + fill + '"/>'; });
    return o;
  }
  /* arbre mort : branches récursives */
  function deadTree(r, x, y, len, ang, w, depth, col) {
    var x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    var o = '<line x1="' + f(x) + '" y1="' + f(y) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" stroke="' + col + '" stroke-width="' + f(w) + '" stroke-linecap="round"/>';
    if (depth <= 0) return o;
    var n = depth > 3 ? 2 : 2 + (r() < .4 ? 1 : 0);
    for (var i = 0; i < n; i++) o += deadTree(r, x2, y2, len * (.62 + r() * .2), ang + (r() - .5) * 1.3 + (i - (n - 1) / 2) * .35, w * .66, depth - 1, col);
    return o;
  }
  function pine(x, base, h, w, col) {
    var d = 'M' + f(x) + ',' + f(base - h);
    for (var i = 0; i < 4; i++) { var yy = base - h + (i + 1) * h / 4, ww = w * (i + 1) / 4; d += 'L' + f(x + ww * .5) + ',' + f(yy) + 'L' + f(x + ww * .22) + ',' + f(yy - h * .06); }
    for (i = 3; i >= 0; i--) { var y3 = base - h + (i + 1) * h / 4, w3 = w * (i + 1) / 4; d += 'L' + f(x - w3 * .22) + ',' + f(y3 - h * .06) + 'L' + f(x - w3 * .5) + ',' + f(y3); }
    return '<path d="' + d + 'Z" fill="' + col + '"/><rect x="' + f(x - w * .04) + '" y="' + f(base - 4) + '" width="' + f(w * .08) + '" height="' + f(h * .08) + '" fill="' + col + '"/>';
  }
  function stars(r, n, y1, y2, col, tw) {
    var o = '';
    for (var i = 0; i < n; i++) o += '<circle' + (tw && i % 3 === 0 ? ' class="dtw"' + delay(r, 3) : '') + ' cx="' + f(r() * 1600) + '" cy="' + f(y1 + r() * (y2 - y1)) + '" r="' + f(.6 + r() * 1.6) + '" fill="' + col + '" opacity="' + f(.3 + r() * .6) + '"/>';
    return o;
  }

  var D = {};

  /* ============================ NOËL ============================ */
  D.noel = {
    scene: function () {
      var r = rng(11), o = '<defs>' + SHINE + BULB +
        '<linearGradient id="nWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c2418"/><stop offset="1" stop-color="#06140d"/></linearGradient>' +
        '<radialGradient id="nFire" cx=".5" cy=".6" r=".5"><stop offset="0" stop-color="#fb923c" stop-opacity=".55"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="nGold" r=".5"><stop offset="0" stop-color="#fde68a" stop-opacity=".55"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="nTree" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0f4a28"/><stop offset=".55" stop-color="#16703a"/><stop offset="1" stop-color="#0b3a20"/></linearGradient>' +
        '<pattern id="nBrick" width="56" height="28" patternUnits="userSpaceOnUse"><rect width="56" height="28" fill="#2e120c"/><rect x="1" y="1" width="54" height="12" rx="1" fill="#7a3324"/><rect x="-27" y="15" width="54" height="12" rx="1" fill="#6b2b1e"/><rect x="29" y="15" width="54" height="12" rx="1" fill="#6b2b1e"/></pattern>' +
        '<pattern id="nPaper" width="64" height="900" patternUnits="userSpaceOnUse"><rect width="32" height="900" fill="#ffffff" opacity=".022"/></pattern>' +
        '</defs>';
      /* pièce */
      o += '<rect width="1600" height="900" fill="url(#nWall)"/><rect width="1600" height="620" fill="url(#nPaper)"/>';
      o += '<rect y="600" width="1600" height="160" fill="#0a1d13"/><rect y="596" width="1600" height="10" fill="#1d3b2b"/>';
      o += '<rect y="760" width="1600" height="140" fill="#2a170c"/>';
      for (var i = 0; i < 4; i++) o += '<rect y="' + (790 + i * 30) + '" width="1600" height="2" fill="#1a0d06"/>';
      for (i = 0; i < 26; i++) o += '<rect x="' + f(((i * 173) % 1600)) + '" y="' + (762 + (i % 4) * 30) + '" width="2" height="28" fill="#1a0d06"/>';
      o += '<ellipse class="dglow" cx="280" cy="790" rx="380" ry="110" fill="url(#nFire)"/>';
      /* cheminée */
      o += '<rect x="110" y="110" width="340" height="650" fill="url(#nBrick)"/><rect x="110" y="110" width="340" height="650" fill="#000" opacity=".18"/>';
      /* couronne */
      var wr = '';
      for (i = 0; i < 150; i++) { var a = r() * TAU, rr = 58 + (r() - .5) * 24, p = P(rr, a, 280, 250), d = a + (r() - .5) * 2.2 + PI / 2, l = 8 + r() * 10; wr += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + f(p[0] + Math.cos(d) * l) + '" y2="' + f(p[1] + Math.sin(d) * l) + '" stroke="' + ['#14532d', '#166534', '#1f7a40'][i % 3] + '"/>'; }
      o += '<circle cx="280" cy="250" r="58" fill="none" stroke="#0b3b1e" stroke-width="26"/><g stroke-width="3.5" stroke-linecap="round">' + wr + '</g>';
      for (i = 0; i < 8; i++) { var pb = P(58, i / 8 * TAU + .3, 280, 250); o += '<circle cx="' + pb[0] + '" cy="' + pb[1] + '" r="7" fill="' + ['#dc2626', '#facc15'][i % 2] + '"/>'; }
      o += bow(280, 312, '#dc2626', '#7f1d1d', .55);
      /* manteau, foyer, feu */
      o += '<rect x="70" y="380" width="420" height="34" rx="6" fill="#4a2c17"/><rect x="90" y="414" width="380" height="14" fill="#341d0e"/>';
      o += '<rect x="140" y="428" width="280" height="332" fill="#21140f"/><path d="M175,760 V575 Q280,470 385,575 V760Z" fill="#0a0504"/>';
      o += '<ellipse class="dglow" cx="280" cy="705" rx="110" ry="75" fill="url(#nFire)"/>';
      o += '<rect x="205" y="716" width="150" height="24" rx="12" fill="#5b3a1e"/><rect x="215" y="736" width="135" height="22" rx="11" fill="#43290f" transform="rotate(-4 282 747)"/>';
      o += '<path class="dfl" d="M282,722 C238,700 246,650 266,616 C270,646 284,656 292,604 C304,640 334,668 324,704 C320,716 302,724 282,722Z" fill="#f97316"/>';
      o += '<path class="dfl" style="animation-delay:-.25s" d="M240,724 C222,708 228,684 238,668 C242,684 250,690 256,676 C262,694 268,712 256,724Z" fill="#ea580c"/>';
      o += '<path class="dfl" style="animation-delay:-.4s" d="M322,724 C306,712 310,690 320,676 C324,690 332,694 336,684 C344,700 344,716 334,724Z" fill="#ea580c"/>';
      o += '<path class="dfl" style="animation-delay:-.15s" d="M284,722 C262,712 264,686 276,668 C278,684 288,690 292,672 C302,690 310,708 300,718 C296,722 290,723 284,722Z" fill="#fde047"/>';
      o += '<rect x="100" y="760" width="360" height="18" fill="#3f3f46"/>';
      /* bougies sur le manteau */
      [[110, 26], [450, 34]].forEach(function (c) {
        o += '<rect x="' + (c[0] - 7) + '" y="' + (380 - c[1]) + '" width="14" height="' + c[1] + '" rx="2" fill="#f5f5f4"/><ellipse class="dfl" cx="' + c[0] + '" cy="' + (380 - c[1] - 9) + '" rx="5" ry="10" fill="#fbbf24"/>';
      });
      /* guirlande du manteau */
      var gp = 'M80,382 Q145,410 210,384 Q280,412 350,384 Q415,410 480,382';
      o += '<path d="' + gp + '" fill="none" stroke="#14532d" stroke-width="14" stroke-linecap="round"/>';
      for (i = 0; i < 9; i++) o += '<circle class="dtw"' + delay(r) + ' cx="' + (95 + i * 47) + '" cy="' + (392 + (i % 2) * 8) + '" r="7" fill="url(#gBulb)"/>';
      /* chaussettes */
      [[150, '#b91c1c'], [255, '#15803d'], [360, '#b91c1c']].forEach(function (s, k) {
        o += '<line x1="' + (s[0] + 17) + '" y1="414" x2="' + (s[0] + 17) + '" y2="430" stroke="#a8a29e" stroke-width="3"/>' +
          '<path transform="translate(' + s[0] + ',428)" d="M0,0 h34 v66 c0,8 4,14 14,18 l22,8 c10,4 12,22 -4,24 l-40,-2 c-18,-1 -26,-14 -26,-30Z" fill="' + s[1] + '"/>' +
          (k === 1 ? '<path transform="translate(' + s[0] + ',428)" d="M0,30 h34 M0,48 h34" stroke="#fef2f2" stroke-width="5"/>' : '') +
          '<rect x="' + (s[0] - 4) + '" y="426" width="42" height="17" rx="5" fill="#f8fafc"/>';
      });
      /* sapin */
      o += '<ellipse cx="1320" cy="420" rx="260" ry="330" fill="url(#nGold)" opacity=".35"/>';
      o += '<rect x="1302" y="690" width="36" height="74" fill="#4a2c17"/><ellipse cx="1320" cy="772" rx="170" ry="22" fill="#7f1d1d"/>';
      var tiers = [[150, 150, 150], [235, 235, 170], [330, 320, 195], [440, 400, 240]];
      tiers.forEach(function (t) {
        var top = t[0], w = t[1], h = t[2], cx = 1320, bt = top + h, d2 = 'M' + cx + ',' + top + 'L' + (cx + w / 2) + ',' + bt;
        for (var k = 1; k < 8; k++) d2 += 'L' + f(cx + w / 2 - k * w / 8) + ',' + (bt - (k % 2 ? 14 : 0));
        d2 += 'L' + (cx - w / 2) + ',' + bt + 'Z';
        o += '<path d="' + d2 + '" fill="url(#nTree)"/>';
      });
      o += '<path d="M1215,330 Q1320,372 1430,318 M1180,450 Q1320,500 1468,436 M1150,580 Q1320,640 1500,570" fill="none" stroke="#facc15" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>';
      var bc = ['#dc2626', '#facc15', '#e5e7eb', '#2563eb', '#c026d3'];
      for (i = 0, k = 0; i < 400 && k < 24; i++) {
        var y = 200 + r() * 470, half = (y - 150) * .45, x = 1320 + (r() - .5) * 2 * half * .85;
        if (half < 20) continue;
        o += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(9 + r() * 6) + '" fill="' + bc[k % 5] + '"/><circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(9 + r() * 6) + '" fill="url(#gShine)"/>';
        k++;
      }
      for (i = 0, k = 0; i < 400 && k < 28; i++) {
        var y4 = 180 + r() * 500, h4 = (y4 - 150) * .45, x4 = 1320 + (r() - .5) * 2 * h4 * .9;
        if (h4 < 14) continue;
        o += '<circle class="dtw"' + delay(r) + ' cx="' + f(x4) + '" cy="' + f(y4) + '" r="8" fill="url(#gBulb)"/>'; k++;
      }
      o += '<circle class="dpulse" cx="1320" cy="140" r="56" fill="url(#nGold)"/><path d="' + star(1320, 140, 36, 15) + '" fill="#facc15" stroke="#fde68a" stroke-width="2"/>';
      /* cadeaux */
      [[1175, 700, 84, 66, '#dc2626', '#facc15'], [1262, 722, 62, 46, '#2563eb', '#f8fafc'], [1405, 690, 92, 78, '#16a34a', '#dc2626'], [1355, 734, 54, 34, '#facc15', '#dc2626']].forEach(function (g) {
        var x5 = g[0], y5 = g[1], w5 = g[2], h5 = g[3];
        o += '<rect x="' + x5 + '" y="' + y5 + '" width="' + w5 + '" height="' + h5 + '" rx="3" fill="' + g[4] + '"/><rect x="' + x5 + '" y="' + y5 + '" width="' + w5 + '" height="' + h5 + '" rx="3" fill="#000" opacity=".12"/>' +
          '<rect x="' + f(x5 + w5 / 2 - 5) + '" y="' + y5 + '" width="10" height="' + h5 + '" fill="' + g[5] + '"/><rect x="' + x5 + '" y="' + f(y5 + h5 / 2 - 5) + '" width="' + w5 + '" height="10" fill="' + g[5] + '"/>' +
          '<ellipse cx="' + f(x5 + w5 / 2 - 10) + '" cy="' + (y5 - 6) + '" rx="12" ry="7" fill="' + g[5] + '"/><ellipse cx="' + f(x5 + w5 / 2 + 10) + '" cy="' + (y5 - 6) + '" rx="12" ry="7" fill="' + g[5] + '"/>';
      });
      return scene(o);
    },
    frame: function () {
      var r = rng(7), o = '<defs>' + SHINE + BULB + '</defs>';
      o += '<circle cx="500" cy="500" r="' + (RB + 10) + '" fill="none" stroke="#0b3b1e" stroke-width="44"/>';
      var cols = ['#14532d', '#166534', '#15803d', '#1f7a40', '#0f4a28'], g = '';
      for (var i = 0; i < 460; i++) {
        var a = r() * TAU, rr = RB + 12 + (r() - .5) * 34, p = P(rr, a), d = a + (r() - .5) * 2.4 + PI / 2, l = 10 + r() * 13;
        g += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + f(p[0] + Math.cos(d) * l) + '" y2="' + f(p[1] + Math.sin(d) * l) + '" stroke="' + cols[i % 5] + '"/>';
      }
      o += '<g stroke-width="4" stroke-linecap="round">' + g + '</g>';
      for (i = 0; i < 32; i++) { var p2 = P(RB + 12 + (i % 2 ? 13 : -9), i / 32 * TAU + .05); o += '<circle class="dtw"' + delay(r) + ' cx="' + p2[0] + '" cy="' + p2[1] + '" r="11" fill="url(#gBulb)"/>'; }
      var bc = ['#dc2626', '#facc15', '#e5e7eb', '#2563eb', '#dc2626', '#c026d3'];
      for (i = 0; i < 12; i++) { var p3 = P(RB + 30, -PI / 2 + (i + .5) / 12 * TAU); o += bauble(p3[0], p3[1], 15 + (i % 3) * 3, bc[i % 6]); }
      o += bow(500, RB + 525, '#dc2626', '#7f1d1d', 1);
      return frame(o);
    }
  };

  /* ============================ HALLOWEEN ============================ */
  D.halloween = {
    scene: function () {
      var r = rng(31), o = '<defs>' +
        '<linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12061f"/><stop offset=".65" stop-color="#2a0f2e"/><stop offset="1" stop-color="#4a1d0c"/></linearGradient>' +
        '<radialGradient id="hMoon" r=".5"><stop offset="0" stop-color="#fde7b0" stop-opacity=".5"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="hWin" r=".5"><stop offset="0" stop-color="#fbbf24" stop-opacity=".6"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>' +
        '</defs>';
      o += '<rect width="1600" height="900" fill="url(#hSky)"/>' + stars(r, 90, 0, 450, '#fff', true);
      o += '<circle cx="300" cy="210" r="250" fill="url(#hMoon)"/><circle cx="300" cy="210" r="105" fill="#fde7b0"/>';
      [[270, 180, 18], [330, 240, 12], [312, 168, 8], [258, 250, 10]].forEach(function (c) { o += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#e8c98a" opacity=".7"/>'; });
      o += '<g class="dfog"><ellipse cx="260" cy="250" rx="190" ry="16" fill="#2a1038" opacity=".4"/><ellipse cx="380" cy="200" rx="120" ry="11" fill="#2a1038" opacity=".3"/></g>';
      o += '<path d="M0,700 Q300,610 620,690 T1100,660 T1600,620 V900 H0Z" fill="#170a1f"/>';
      o += deadTree(r, 190, 790, 150, -PI / 2, 22, 6, '#07040a');
      /* maison hantée sur sa colline */
      o += '<path d="M900,900 Q1050,660 1300,650 Q1520,640 1600,700 V900Z" fill="#0b0710"/>';
      var H = '#0d0812';
      o += '<rect x="1352" y="318" width="26" height="90" fill="' + H + '" transform="rotate(5 1365 360)"/>';
      o += '<rect x="1170" y="420" width="230" height="250" fill="' + H + '"/><polygon points="1148,432 1285,298 1422,432" fill="' + H + '"/>';
      o += '<rect x="1112" y="330" width="84" height="340" fill="' + H + '"/><polygon points="1100,342 1154,160 1208,342" fill="' + H + '"/>';
      o += '<rect x="1392" y="500" width="94" height="170" fill="' + H + '"/><polygon points="1380,506 1439,438 1498,506" fill="' + H + '"/>';
      o += '<circle cx="1285" cy="460" r="60" fill="url(#hWin)"/><circle cx="1154" cy="400" r="50" fill="url(#hWin)"/>';
      [[1196, 470, 1], [1318, 470, 1], [1196, 560, 0], [1318, 560, 1], [1132, 470, 1], [1132, 560, 0], [1412, 540, 1]].forEach(function (w, k) {
        o += '<rect' + (w[2] ? ' class="dflk"' + delay(r, 3) : '') + ' x="' + w[0] + '" y="' + w[1] + '" width="44" height="58" fill="' + (w[2] ? '#fbbf24' : '#1f1726') + '"/>' +
          '<path d="M' + (w[0] + 22) + ',' + w[1] + ' v58 M' + w[0] + ',' + (w[1] + 29) + ' h44" stroke="' + H + '" stroke-width="4"/>' +
          (k % 3 === 0 ? '<rect x="' + (w[0] - 14) + '" y="' + (w[1] - 2) + '" width="12" height="60" fill="#1a1222" transform="rotate(-9 ' + (w[0] - 8) + ' ' + w[1] + ')"/>' : '');
      });
      o += '<circle class="dflk" cx="1154" cy="270" r="17" fill="#fbbf24"/><path d="M1154,253 v34 M1137,270 h34" stroke="' + H + '" stroke-width="3"/>';
      o += '<path d="M1262,670 V620 Q1285,596 1308,620 V670Z" fill="#050307" stroke="#3b2a12" stroke-width="2"/>';
      o += '<path d="M1270,350 l14,10 M1298,345 l10,14" stroke="#1f1726" stroke-width="3"/>';
      /* barrière, tombes, citrouilles */
      var fence = '';
      for (var i = 0; i < 22; i++) { var fx = 960 + i * 30, tilt = (r() - .5) * 14; fence += '<polygon points="' + fx + ',760 ' + (fx + 7) + ',728 ' + (fx + 14) + ',760 ' + (fx + 14) + ',820 ' + fx + ',820" fill="#07040a" transform="rotate(' + f(tilt) + ' ' + (fx + 7) + ' 820)"/>'; }
      o += fence + '<rect x="960" y="770" width="660" height="7" fill="#07040a"/>';
      o += '<path d="M0,820 Q400,780 800,820 T1600,810 V900 H0Z" fill="#08050c"/>';
      [[430, 790, 46, 62], [520, 800, 38, 50], [640, 795, 52, 66], [880, 805, 36, 46]].forEach(function (t, k) {
        o += '<path d="M' + t[0] + ',' + t[1] + ' v-' + (t[3] - t[2] / 2) + ' a' + (t[2] / 2) + ',' + (t[2] / 2) + ' 0 0 1 ' + t[2] + ',0 v' + (t[3] - t[2] / 2) + 'Z" fill="#221b2b" transform="rotate(' + (k % 2 ? 5 : -6) + ' ' + (t[0] + t[2] / 2) + ' ' + t[1] + ')"/>' +
          (k % 2 ? '' : '<text x="' + (t[0] + t[2] / 2) + '" y="' + (t[1] - t[3] + t[2] * .75) + '" text-anchor="middle" font-family="Georgia,serif" font-size="' + f(t[2] * .32) + '" font-weight="700" fill="#3f3650">RIP</text>');
      });
      o += '<path d="M752,800 v-70 M732,752 h40" stroke="#221b2b" stroke-width="12" stroke-linecap="round"/>';
      o += pumpkin(1060, 808, 1.3) + pumpkin(1520, 812, 1.1) + pumpkin(330, 836, 1);
      o += '<g class="dfog" style="animation-delay:-12s"><ellipse cx="800" cy="820" rx="700" ry="40" fill="#c4b5fd" opacity=".07"/><ellipse cx="300" cy="850" rx="420" ry="30" fill="#c4b5fd" opacity=".08"/></g>';
      o += '<g class="dfog" style="animation-delay:-25s"><ellipse cx="1250" cy="840" rx="500" ry="36" fill="#c4b5fd" opacity=".07"/></g>';
      return scene(o);
    },
    frame: function () {
      var r = rng(13), o = '';
      o += '<path d="' + wavy(RB + 14, function (a) { return 7 * Math.sin(a * 7) + 4 * Math.sin(a * 13); }) + '" fill="none" stroke="#1a1022" stroke-width="18" stroke-linejoin="round"/>';
      o += '<path d="' + wavy(RB + 16, function (a) { return 8 * Math.sin(a * 9 + 1) + 3 * Math.sin(a * 17); }) + '" fill="none" stroke="#3b1f4a" stroke-width="7" stroke-linejoin="round"/>';
      for (var i = 0; i < 44; i++) {
        var a = i / 44 * TAU + r() * .05, b = P(RB + 22, a - .025), c = P(RB + 22, a + .025), t = P(RB + 40, a);
        o += '<polygon points="' + b[0] + ',' + b[1] + ' ' + c[0] + ',' + c[1] + ' ' + t[0] + ',' + t[1] + '" fill="#1a1022"/>';
      }
      for (i = 0; i < 14; i++) { var lp = P(RB + 20 + (r() - .5) * 20, r() * TAU); o += '<ellipse cx="' + lp[0] + '" cy="' + lp[1] + '" rx="10" ry="5" fill="' + ['#9a3412', '#7c2d12', '#a16207'][i % 3] + '" transform="rotate(' + f(r() * 180) + ' ' + lp[0] + ' ' + lp[1] + ')"/>'; }
      [-25, 25, 70, 110, 155, 205].forEach(function (deg, k) { var p = P(RB + 34, deg * PI / 180); o += pumpkin(p[0], p[1], .95 + (k % 2) * .15); });
      /* toile d'araignée dans le coin */
      var web = '';
      for (i = 0; i <= 6; i++) { var aa = i / 6 * PI / 2; web += '<line x1="0" y1="0" x2="' + f(Math.cos(aa) * 230) + '" y2="' + f(Math.sin(aa) * 230) + '"/>'; }
      for (var k = 1; k <= 5; k++) { var pts = []; for (i = 0; i <= 6; i++) { var a2 = i / 6 * PI / 2, rr = k * 42 - (i % 2 ? 6 : 0); pts.push(f(Math.cos(a2) * rr) + ',' + f(Math.sin(a2) * rr)); } web += '<polyline points="' + pts.join(' ') + '"/>'; }
      o += '<g transform="translate(40,40)" fill="none" stroke="#e5e7eb" stroke-opacity=".4" stroke-width="1.6">' + web + '</g>';
      /* araignée */
      o += '<g class="dbob"><line x1="800" y1="0" x2="800" y2="150" stroke="#e5e7eb" stroke-opacity=".5" stroke-width="1.5"/>' +
        '<g stroke="#0a0a0a" stroke-width="3" fill="none" stroke-linecap="round"><path d="M790,155 l-18,-12 l-8,-10 M790,160 l-22,-2 l-10,-8 M790,165 l-20,10 l-6,12 M792,170 l-14,16 l-2,12 M810,155 l18,-12 l8,-10 M810,160 l22,-2 l10,-8 M810,165 l20,10 l6,12 M808,170 l14,16 l2,12"/></g>' +
        '<ellipse cx="800" cy="168" rx="14" ry="17" fill="#0a0a0a"/><circle cx="800" cy="150" r="9" fill="#0a0a0a"/><circle cx="796" cy="148" r="2" fill="#ef4444"/><circle cx="804" cy="148" r="2" fill="#ef4444"/></g>';
      return frame(o);
    }
  };

  /* ============================ SAINT-VALENTIN ============================ */
  D.valentin = {
    scene: function () {
      var r = rng(41), o = '<defs>' + BULB +
        '<linearGradient id="vSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c0614"/><stop offset=".6" stop-color="#3a0d26"/><stop offset="1" stop-color="#4c1030"/></linearGradient>' +
        '<radialGradient id="vBokeh" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".6" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="vAura" r=".5"><stop offset="0" stop-color="#fbcfe8" stop-opacity=".45"/><stop offset="1" stop-color="#f472b6" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="vVig" r=".75"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>' +
        '<linearGradient id="vSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe1cc"/><stop offset="1" stop-color="#f9c4a4"/></linearGradient>' +
        '<linearGradient id="vPaper" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f9a8d4"/><stop offset=".5" stop-color="#fce7f3"/><stop offset="1" stop-color="#f472b6"/></linearGradient>' +
        '</defs>';
      o += '<rect width="1600" height="900" fill="url(#vSky)"/>';
      /* lumières floues (bokeh) */
      for (var i = 0; i < 34; i++) {
        var bx = r() * 1600, by = r() * 860, br = 14 + r() * 46;
        o += '<circle cx="' + f(bx) + '" cy="' + f(by) + '" r="' + f(br) + '" fill="url(#vBokeh)" opacity="' + f(.12 + r() * .3) + '" style="mix-blend-mode:screen"/>';
        if (i % 3 === 0) o += '<circle cx="' + f(bx) + '" cy="' + f(by) + '" r="' + f(br) + '" fill="' + ['#f472b6', '#fbbf24', '#fb7185'][i % 3 === 0 ? (i / 3) % 3 : 0] + '" opacity=".08"/>';
      }
      /* guirlandes lumineuses */
      [[0, 560], [1040, 1600]].forEach(function (s) {
        var x1 = s[0], x2 = s[1], mid = (x1 + x2) / 2;
        o += '<path d="M' + x1 + ',30 Q' + mid + ',180 ' + x2 + ',30" fill="none" stroke="#5b1736" stroke-width="3"/>';
        for (var k = 1; k < 12; k++) { var t = k / 12, x = x1 + (x2 - x1) * t, y = 30 + 2 * t * (1 - t) * 150; o += '<circle class="dtw"' + delay(r) + ' cx="' + f(x) + '" cy="' + f(y + 8) + '" r="12" fill="url(#gBulb)"/>'; }
      });

      /* ---- Cupidon (à gauche), qui vise la roue ---- */
      var cu = '<circle cx="300" cy="380" r="230" fill="url(#vAura)"/>';
      cu += cloud(300, 560, 1.35, '#fce7f3', '#f9a8d4') ;
      /* ailes : plumes qui partent du dos et se déploient vers le haut et l'arrière */
      function wing(ox, oy, base, cls, fill) {
        var w = '';
        [[0, 96, 22], [18, 84, 20], [36, 70, 18], [54, 56, 15], [-18, 78, 18]].forEach(function (p) {
          var a = (base + p[0]) * PI / 180, L = p[1], cx = ox + Math.cos(a) * L * .55, cy = oy + Math.sin(a) * L * .55;
          w += '<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(L * .55) + '" ry="' + p[2] + '" transform="rotate(' + f(base + p[0]) + ' ' + f(cx) + ' ' + f(cy) + ')" fill="' + fill + '" stroke="#f9a8d4" stroke-width="2.5"/>';
        });
        return '<g class="' + cls + '" style="transform-origin:' + ox + 'px ' + oy + 'px">' + w + '</g>';
      }
      cu += wing(292, 372, -150, 'dwingR', '#fdf2f8') + wing(276, 380, -168, 'dwingL', '#ffffff');
      /* jambes, corps, drapé */
      cu += '<path d="M284,440 Q262,482 234,486" stroke="url(#vSkin)" stroke-width="34" stroke-linecap="round" fill="none"/>';
      cu += '<path d="M320,444 Q344,480 368,474" stroke="url(#vSkin)" stroke-width="34" stroke-linecap="round" fill="none"/>';
      cu += '<ellipse cx="300" cy="396" rx="50" ry="60" fill="url(#vSkin)"/>';
      cu += '<path d="M250,420 Q300,452 352,414 L356,438 Q300,474 248,442Z" fill="#f472b6"/><path d="M252,436 Q214,466 230,514 Q250,482 266,448Z" fill="#ec4899"/>';
      cu += '<path d="M262,424 Q300,446 342,420" stroke="#fbcfe8" stroke-width="3" fill="none" opacity=".7"/>';
      /* bras, arc tendu et flèche */
      cu += '<path d="M404,262 Q486,358 404,454" stroke="#d4a017" stroke-width="9" fill="none" stroke-linecap="round"/>';
      cu += '<path d="M404,262 L352,360 L404,454" stroke="#fef3c7" stroke-width="2.5" fill="none"/>';
      cu += '<line x1="330" y1="360" x2="540" y2="360" stroke="#a16207" stroke-width="5" stroke-linecap="round"/>';
      cu += '<path d="M330,360 l-22,-14 l12,14 l-12,14Z" fill="#f9a8d4"/><path d="M344,360 l-22,-14 l12,14 l-12,14Z" fill="#fbcfe8"/>';
      cu += '<path transform="translate(548,360) rotate(-90)" d="' + heart(0, -11, 30) + '" fill="#e11d48" stroke="#9f1239" stroke-width="2"/>';
      cu += '<path d="M316,368 Q372,350 420,358" stroke="url(#vSkin)" stroke-width="22" stroke-linecap="round" fill="none"/><circle cx="424" cy="358" r="13" fill="#f9c4a4"/>';
      cu += '<path d="M282,378 Q316,392 352,362" stroke="url(#vSkin)" stroke-width="22" stroke-linecap="round" fill="none"/><circle cx="354" cy="360" r="12" fill="#f9c4a4"/>';
      /* tête */
      cu += '<circle cx="300" cy="300" r="54" fill="url(#vSkin)"/>';
      [[258, 280, 15], [270, 260, 16], [292, 250, 16], [316, 252, 16], [336, 264, 15], [348, 284, 13], [252, 302, 12], [282, 266, 12], [306, 262, 12]].forEach(function (c, k) {
        cu += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="' + (k % 2 ? '#fbbf24' : '#f59e0b') + '"/><path d="M' + (c[0] - c[2] * .5) + ',' + c[1] + ' a' + f(c[2] * .5) + ',' + f(c[2] * .5) + ' 0 1 1 ' + f(c[2] * .6) + ',' + f(c[2] * .3) + '" stroke="#b45309" stroke-width="2" fill="none" opacity=".55"/>';
      });
      cu += '<path d="M280,304 q9,-9 18,0 M310,304 q9,-9 18,0" stroke="#7c2d12" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
      cu += '<circle cx="276" cy="322" r="9" fill="#fb7185" opacity=".45"/><circle cx="332" cy="322" r="9" fill="#fb7185" opacity=".45"/>';
      cu += '<path d="M292,328 q12,12 24,0" stroke="#9f1239" stroke-width="3" fill="none" stroke-linecap="round"/>';
      o += '<g class="dbob">' + cu + '</g>';

      /* ---- bouquet de roses (à droite) ---- */
      var bq = '<circle cx="1300" cy="440" r="250" fill="url(#vAura)" opacity=".8"/>';
      function leaf(x, y, ang, s) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + f(34 * s) + '" ry="' + f(13 * s) + '" transform="rotate(' + ang + ' ' + x + ' ' + y + ')" fill="#15803d" stroke="#14532d" stroke-width="2"/><line x1="' + f(x - 30 * s * Math.cos(ang * PI / 180)) + '" y1="' + f(y - 30 * s * Math.sin(ang * PI / 180)) + '" x2="' + f(x + 30 * s * Math.cos(ang * PI / 180)) + '" y2="' + f(y + 30 * s * Math.sin(ang * PI / 180)) + '" stroke="#166534" stroke-width="2"/>'; }
      [[1150, 470, -150, 1.2], [1452, 466, -30, 1.2], [1180, 390, -125, 1], [1424, 384, -55, 1], [1218, 320, -105, .9], [1384, 318, -75, .9], [1300, 286, -90, .8]].forEach(function (l) { bq += leaf(l[0], l[1], l[2], l[3]); });
      function rose(x, y, R, col, dark) {
        var s = '';
        for (var k = 0; k < 6; k++) { var a = k / 6 * TAU + .4, px = x + Math.cos(a) * R * .55, py = y + Math.sin(a) * R * .55; s += '<circle cx="' + f(px) + '" cy="' + f(py) + '" r="' + f(R * .55) + '" fill="' + dark + '"/>'; }
        s += '<circle cx="' + x + '" cy="' + y + '" r="' + f(R * .92) + '" fill="' + col + '"/>';
        /* pétales intérieurs : arcs décalés qui s'enroulent vers le cœur de la rose */
        for (var k2 = 0; k2 < 5; k2++) {
          var rr = R * (.78 - k2 * .14), a0 = k2 * 1.7 + .6, a1 = a0 + 3.4;
          var p0 = [x + Math.cos(a0) * rr, y + Math.sin(a0) * rr * .92], p1 = [x + Math.cos(a1) * rr, y + Math.sin(a1) * rr * .92];
          s += '<path d="M' + f(p0[0]) + ',' + f(p0[1]) + ' A' + f(rr) + ',' + f(rr * .92) + ' 0 0 1 ' + f(p1[0]) + ',' + f(p1[1]) + '" fill="none" stroke="' + dark + '" stroke-width="' + f(R * .07) + '" stroke-linecap="round"/>';
        }
        s += '<circle cx="' + x + '" cy="' + y + '" r="' + f(R * .12) + '" fill="' + dark + '"/>';
        s += '<ellipse cx="' + f(x - R * .3) + '" cy="' + f(y - R * .38) + '" rx="' + f(R * .3) + '" ry="' + f(R * .14) + '" fill="#fff" opacity=".22" transform="rotate(-25 ' + f(x - R * .3) + ' ' + f(y - R * .38) + ')"/>';
        return s;
      }
      /* petites fleurs blanches derrière les roses : on ne les voit qu'entre elles */
      for (i = 0; i < 40; i++) { var gx = 1150 + r() * 300, gy = 260 + r() * 200; bq += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(3 + r() * 3) + '" fill="#fff" opacity=".9"/>'; }
      [[1215, 420, 40], [1385, 420, 40], [1300, 400, 44], [1255, 345, 38], [1345, 345, 38], [1300, 290, 36], [1180, 360, 32], [1420, 360, 32]].forEach(function (p, k) {
        bq += rose(p[0], p[1], p[2], k % 3 === 2 ? '#e11d48' : '#be123c', k % 3 === 2 ? '#9f1239' : '#881337');
      });
      /* papier et ruban */
      bq += '<path d="M1140,430 L1460,430 L1330,770 L1270,770Z" fill="url(#vPaper)"/>';
      bq += '<path d="M1140,430 L1300,470 L1460,430 L1440,470 L1300,510 L1160,470Z" fill="#f9a8d4" opacity=".9"/>';
      bq += '<path d="M1210,470 L1288,760 M1390,470 L1312,760 M1300,510 V770" stroke="#f472b6" stroke-width="2" opacity=".5"/>';
      bq += bow(1300, 600, '#e11d48', '#9f1239', .8);
      o += bq;
      /* pétales tombés */
      for (i = 0; i < 14; i++) { var px3 = 1080 + r() * 440, py3 = 790 + r() * 70; o += '<ellipse cx="' + f(px3) + '" cy="' + f(py3) + '" rx="' + f(7 + r() * 5) + '" ry="' + f(4 + r() * 2) + '" transform="rotate(' + f(r() * 180) + ' ' + f(px3) + ' ' + f(py3) + ')" fill="' + (i % 2 ? '#e11d48' : '#be123c') + '" opacity=".85"/>'; }
      o += '<rect width="1600" height="900" fill="url(#vVig)"/>';
      return scene(o);
    },
    frame: function () {
      var o = '';
      for (var i = 0; i < 96; i++) { var p = P(RB + 2, i / 96 * TAU); o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="#fde2e4"/>'; }
      var cols = ['#e11d48', '#fb7185', '#f9a8d4', '#be123c'];
      for (i = 0; i < 30; i++) {
        var big = i % 2 === 0, s = big ? 40 : 28, p2 = P(RB + 26, -PI / 2 + i / 30 * TAU);
        o += '<path' + (big ? ' class="dpulse" style="animation-delay:' + f(-i * .1) + 's"' : '') + ' d="' + heart(p2[0], p2[1] - s * .38, s) + '" fill="' + cols[i % 4] + '" stroke="#4c0519" stroke-width="1.5"/>';
      }
      o += bow(500, RB + 530, '#f472b6', '#9d174d', 1);
      return frame(o);
    }
  };

  /* ============================ HORREUR ============================ */
  D.horreur = {
    scene: function () {
      var r = rng(51), o = '<defs>' +
        '<linearGradient id="xSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".7" stop-color="#1f0404"/><stop offset="1" stop-color="#2a0505"/></linearGradient>' +
        '<radialGradient id="xMoon" r=".5"><stop offset="0" stop-color="#dc2626" stop-opacity=".45"/><stop offset="1" stop-color="#7f1d1d" stop-opacity="0"/></radialGradient>' +
        '</defs>';
      o += '<rect width="1600" height="900" fill="url(#xSky)"/>' + stars(r, 40, 0, 360, '#fca5a5', false);
      o += '<circle cx="1260" cy="190" r="260" fill="url(#xMoon)"/><circle cx="1260" cy="190" r="88" fill="#b91c1c"/><circle cx="1236" cy="170" r="14" fill="#991b1b"/><circle cx="1290" cy="214" r="10" fill="#991b1b"/>';
      o += '<g class="dfog"><ellipse cx="1250" cy="230" rx="220" ry="18" fill="#000" opacity=".7"/></g>';
      [[520, '#1a0505', 22, 300], [640, '#100303', 18, 360], [760, '#050101', 14, 420]].forEach(function (L, k) {
        var base = L[0], g = '';
        for (var i = 0; i < L[2]; i++) {
          var x = (i + r() * .7) * 1600 / L[2], h = L[3] * (.55 + r() * .6);
          if (x > 520 && x < 1080 && k === 2) continue;
          g += r() < .75 ? pine(x, base + 20, h, h * .42, L[1]) : deadTree(r, x, base + 20, h * .45, -PI / 2 + (r() - .5) * .2, 10 - k * 2, 3, L[1]);
        }
        o += g + '<rect y="' + (base + 10) + '" width="1600" height="' + (900 - base) + '" fill="' + L[1] + '"/>';
        o += '<g class="dfog" style="animation-delay:' + (-k * 9) + 's"><ellipse cx="' + (400 + k * 300) + '" cy="' + (base - 10) + '" rx="700" ry="34" fill="#fecaca" opacity=".05"/></g>';
      });
      o += '<g transform="translate(330,610)"><rect width="130" height="70" fill="#070101"/><polygon points="-14,4 65,-50 144,4" fill="#070101"/><rect class="dflk" x="20" y="22" width="26" height="24" fill="#7f1d1d"/></g>';
      [[180, 690], [420, 735], [1180, 700], [1420, 680], [980, 760]].forEach(function (e, k) {
        o += '<g class="dblink" style="animation-delay:' + f(-k * 1.7) + 's"><ellipse cx="' + e[0] + '" cy="' + e[1] + '" rx="7" ry="4" fill="#ef4444"/><ellipse cx="' + (e[0] + 22) + '" cy="' + e[1] + '" rx="7" ry="4" fill="#ef4444"/></g>';
      });
      return scene(o);
    },
    frame: function () {
      var r = rng(61), o = '<circle cx="500" cy="500" r="' + (RB + 14) + '" fill="none" stroke="#0c0a09" stroke-width="16"/>';
      o += '<path d="' + wavy(RB + 14, function (a) { return 5 * Math.sin(a * 48); }, .01) + '" fill="none" stroke="#a1a1aa" stroke-width="3.5"/>';
      o += '<path d="' + wavy(RB + 14, function (a) { return -5 * Math.sin(a * 48); }, .01) + '" fill="none" stroke="#71717a" stroke-width="3.5"/>';
      for (var i = 0; i < 36; i++) {
        var a = i / 36 * TAU, c = P(RB + 14, a), s = '';
        [PI / 4, 3 * PI / 4, 5 * PI / 4, 7 * PI / 4].forEach(function (d) { s += 'M' + c[0] + ',' + c[1] + 'l' + f(Math.cos(a + d) * 13) + ',' + f(Math.sin(a + d) * 13); });
        o += '<path d="' + s + '" stroke="#d4d4d8" stroke-width="2.5" stroke-linecap="round"/>';
      }
      [18, 38, 55, 75, 96, 112, 130, 150, 165].forEach(function (deg, k) {
        var p = P(RB + 20, deg * PI / 180), w = 5 + r() * 4, L = 26 + r() * 50, x = p[0], y = p[1];
        o += '<path class="ddrip" style="animation-delay:' + f(-k * .7) + 's" d="M' + f(x - w) + ',' + f(y) + ' L' + f(x - w * .7) + ',' + f(y + L) + ' A' + f(w * 1.25) + ',' + f(w * 1.25) + ' 0 1 0 ' + f(x + w * .7) + ',' + f(y + L) + ' L' + f(x + w) + ',' + f(y) + 'Z" fill="#7f1d1d"/>';
      });
      for (i = 0; i < 12; i++) { var sp = P(RB + 28 + r() * 40, -2.2 + r() * .5); o += '<circle cx="' + sp[0] + '" cy="' + sp[1] + '" r="' + f(2 + r() * 8) + '" fill="#991b1b"/>'; }
      return frame(o);
    }
  };

  /* ============================ SCIENCE-FICTION ============================ */
  D.sf = {
    scene: function () {
      var r = rng(71), o = '<defs>' +
        '<linearGradient id="sSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020617"/><stop offset="1" stop-color="#0b1030"/></linearGradient>' +
        '<radialGradient id="sNebA" r=".5"><stop offset="0" stop-color="#7c3aed" stop-opacity=".35"/><stop offset="1" stop-color="#7c3aed" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="sNebB" r=".5"><stop offset="0" stop-color="#06b6d4" stop-opacity=".25"/><stop offset="1" stop-color="#06b6d4" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="sPlanet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".3" stop-color="#0e7490"/><stop offset=".55" stop-color="#1e3a8a"/><stop offset=".75" stop-color="#312e81"/><stop offset="1" stop-color="#0b1030"/></linearGradient>' +
        '<linearGradient id="sGrid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22d3ee" stop-opacity="0"/><stop offset="1" stop-color="#22d3ee" stop-opacity=".5"/></linearGradient>' +
        '<clipPath id="sBelow"><rect y="740" width="1600" height="160"/></clipPath>' +
        '</defs>';
      o += '<rect width="1600" height="900" fill="url(#sSky)"/><ellipse cx="320" cy="300" rx="520" ry="320" fill="url(#sNebA)"/><ellipse cx="1300" cy="260" rx="480" ry="300" fill="url(#sNebB)"/>' + stars(r, 160, 0, 740, '#e0f2fe', true);
      o += '<g transform="rotate(-18 330 340)"><ellipse cx="330" cy="340" rx="290" ry="62" fill="none" stroke="#67e8f9" stroke-width="12" opacity=".45"/><ellipse cx="330" cy="340" rx="250" ry="50" fill="none" stroke="#a5b4fc" stroke-width="5" opacity=".5"/></g>';
      o += '<circle cx="330" cy="340" r="150" fill="url(#sPlanet)"/><path d="M190,300 Q330,270 470,310 M185,350 Q330,330 475,370 M200,400 Q330,390 460,420" stroke="#e0f2fe" stroke-opacity=".12" stroke-width="10" fill="none"/>';
      o += '<g transform="rotate(-18 330 340)"><path d="M40,340 A290,62 0 0 0 620,340" fill="none" stroke="#67e8f9" stroke-width="12" opacity=".6"/><path d="M80,340 A250,50 0 0 0 580,340" fill="none" stroke="#a5b4fc" stroke-width="5" opacity=".6"/></g>';
      o += '<circle cx="1360" cy="170" r="42" fill="#94a3b8"/><circle cx="1350" cy="160" r="9" fill="#64748b"/><circle cx="1375" cy="185" r="6" fill="#64748b"/><circle cx="1366" cy="176" r="42" fill="#020617" opacity=".35"/>';
      o += '<g class="dfly"><g transform="translate(0,120)"><path d="M0,0 L46,10 L0,20 L10,10Z" fill="#cbd5e1"/><ellipse cx="-4" cy="10" rx="14" ry="4" fill="#22d3ee" opacity=".8"/></g></g>';
      o += '<path d="M0,760 L180,730 L300,748 L420,720 L560,742 L800,736 L1040,742 L1180,716 L1300,746 L1440,724 L1600,750 V900 H0Z" fill="#030712" stroke="#22d3ee" stroke-opacity=".5" stroke-width="2"/>';
      var g = '';
      for (var i = 0; i <= 24; i++) { var x = -400 + i * 100; g += '<line x1="800" y1="740" x2="' + x + '" y2="900"/>'; }
      for (i = 0; i < 8; i++) { var y = 744 + Math.pow(i / 7, 2) * 156; g += '<line x1="0" y1="' + f(y) + '" x2="1600" y2="' + f(y) + '"/>'; }
      o += '<g clip-path="url(#sBelow)" stroke="url(#sGrid)" stroke-width="2">' + g + '</g>';
      return scene(o);
    },
    frame: function () {
      var o = '<circle cx="500" cy="500" r="' + (RB + 14) + '" fill="none" stroke="#22d3ee" stroke-width="22" opacity=".14"/>' +
        '<circle cx="500" cy="500" r="' + (RB + 14) + '" fill="none" stroke="#67e8f9" stroke-width="3"/>' +
        '<circle cx="500" cy="500" r="' + (RB - 12) + '" fill="none" stroke="#22d3ee" stroke-width="1.5" opacity=".6"/>';
      var t = '';
      for (var i = 0; i < 120; i++) { var a = i / 120 * TAU, l = i % 10 === 0 ? 16 : 7, p = P(RB + 22, a), q = P(RB + 22 + l, a); t += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '"/>'; }
      o += '<g stroke="#67e8f9" stroke-width="2" opacity=".75">' + t + '</g>';
      o += '<g class="dspin"><circle cx="500" cy="500" r="' + (RB + 50) + '" fill="none" stroke="#818cf8" stroke-width="5" stroke-dasharray="70 26 10 26" opacity=".85"/></g>';
      o += '<g class="dspin2"><circle cx="500" cy="500" r="' + (RB + 62) + '" fill="none" stroke="#22d3ee" stroke-width="3" stroke-dasharray="4 16" opacity=".7"/></g>';
      [45, 135, 225, 315].forEach(function (deg, k) {
        var p = P(RB + 50, deg * PI / 180);
        o += '<g transform="translate(' + p[0] + ',' + p[1] + ') rotate(' + (deg + 90) + ')"><polygon points="-16,-9 16,-9 22,0 16,9 -16,9 -22,0" fill="#0b1030" stroke="#67e8f9" stroke-width="2"/>' +
          '<circle class="dblink" style="animation-delay:' + (-k * 1.2) + 's" r="4" fill="#22d3ee"/></g>';
      });
      return frame(o);
    }
  };

  /* ============================ ANIMATION ============================ */
  D.animation = {
    scene: function () {
      var r = rng(81), o = '<defs>' +
        '<linearGradient id="aSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1029"/><stop offset=".7" stop-color="#2e2363"/><stop offset="1" stop-color="#4c2f7a"/></linearGradient>' +
        '<mask id="aCres"><rect width="1600" height="900" fill="#fff"/><circle cx="292" cy="150" r="78" fill="#000"/></mask>' +
        '<linearGradient id="aH1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#6d28d9"/></linearGradient>' +
        '<linearGradient id="aH2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#818cf8"/><stop offset="1" stop-color="#4338ca"/></linearGradient>' +
        '<linearGradient id="aH3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b4bc4"/><stop offset="1" stop-color="#2e1f73"/></linearGradient>' +
        '</defs>';
      o += '<rect width="1600" height="900" fill="url(#aSky)"/>';
      for (var i = 0; i < 26; i++) { var x = r() * 1600, y = r() * 520, s = 4 + r() * 8; o += '<path class="dtw"' + delay(r, 3) + ' d="' + star(x, y, s, s * .28, 4, 0) + '" fill="' + ['#fef3c7', '#fbcfe8', '#bae6fd', '#ffffff'][i % 4] + '"/>'; }
      o += '<circle cx="250" cy="170" r="86" fill="#fef3c7" mask="url(#aCres)"/>';
      ['#f87171', '#fb923c', '#facc15', '#4ade80', '#60a5fa', '#818cf8', '#c084fc'].forEach(function (c, k) {
        var rr = 660 - k * 20;
        o += '<path d="M' + (800 - rr) + ',900 A' + rr + ',' + rr + ' 0 0 1 ' + (800 + rr) + ',900" fill="none" stroke="' + c + '" stroke-width="20" opacity=".33"/>';
      });
      o += '<g class="dfog">' + cloud(1350, 200, 1.3, '#e0e7ff', '#a5b4fc') + '</g><g class="dfog" style="animation-delay:-20s">' + cloud(330, 420, 1, '#ede9fe', '#c4b5fd') + '</g>' + cloud(1460, 470, .8, '#f5f3ff', '#c4b5fd');
      o += '<path d="M0,700 Q260,600 520,690 T1040,680 T1600,640 V900 H0Z" fill="url(#aH1)"/>';
      o += '<path d="M0,770 Q300,700 640,780 T1260,760 T1600,740 V900 H0Z" fill="url(#aH2)"/>';
      o += '<path d="M0,840 Q400,790 800,840 T1600,820 V900 H0Z" fill="url(#aH3)"/>';
      [[160, 680, '#fda4af'], [1380, 640, '#fde68a'], [1470, 700, '#bae6fd']].forEach(function (h, k) {
        var x2 = h[0], y2 = h[1];
        o += '<rect x="' + x2 + '" y="' + y2 + '" width="56" height="44" rx="6" fill="' + h[2] + '"/><polygon points="' + (x2 - 8) + ',' + (y2 + 2) + ' ' + (x2 + 28) + ',' + (y2 - 30) + ' ' + (x2 + 64) + ',' + (y2 + 2) + '" fill="#7c3aed"/>' +
          '<rect class="dflk"' + delay(r, 3) + ' x="' + (x2 + 8) + '" y="' + (y2 + 12) + '" width="16" height="14" rx="3" fill="#fef08a"/><rect x="' + (x2 + 32) + '" y="' + (y2 + 18) + '" width="14" height="26" rx="3" fill="#6d28d9"/>';
      });
      return scene(o);
    },
    frame: function () {
      var r = rng(91), o = '', sh = '', cl = '';
      for (var i = 0; i < 46; i++) { var a = i / 46 * TAU, rr = RB + 18 + (r() - .5) * 14, cr = 20 + r() * 13, p = P(rr, a); sh += '<circle cx="' + p[0] + '" cy="' + f(p[1] + 5) + '" r="' + f(cr) + '"/>'; cl += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + f(cr) + '"/>'; }
      o += '<g fill="#a5b4fc">' + sh + '</g><g fill="#f8fafc">' + cl + '</g>';
      var cols = ['#f472b6', '#60a5fa', '#facc15', '#34d399', '#a78bfa', '#fb923c'];
      for (i = 0; i < 12; i++) { var p2 = P(RB + 24 + (r() - .5) * 20, i / 12 * TAU + .2), s = 14 + r() * 8; o += '<path class="dpulse" style="animation-delay:' + f(-r() * 2) + 's" d="' + star(p2[0], p2[1], s, s * .45) + '" fill="' + cols[i % 6] + '" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>'; }
      return frame(o);
    }
  };

  /* ============================ DOCUMENTAIRE (bureau d'explorateur) ============================ */
  D.docu = {
    scene: function () {
      var r = rng(121), o = '<defs>' +
        '<radialGradient id="dBg" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#14231e"/><stop offset="1" stop-color="#060b09"/></radialGradient>' +
        '<radialGradient id="dLamp" r=".5"><stop offset="0" stop-color="#fbbf24" stop-opacity=".22"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="dSea" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#1b7a8c"/><stop offset="1" stop-color="#0a3440"/></radialGradient>' +
        '<linearGradient id="dDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2e16"/><stop offset="1" stop-color="#24150a"/></linearGradient>' +
        '<clipPath id="dGlobe"><circle cx="0" cy="0" r="138"/></clipPath>' +
        '</defs>';
      o += '<rect width="1600" height="900" fill="url(#dBg)"/>';
      /* carte du monde ancienne : quadrillage courbe et continents estompés */
      var g = '';
      for (var i = 1; i < 8; i++) g += '<ellipse cx="800" cy="420" rx="' + (i * 120) + '" ry="380" fill="none"/>';
      for (i = 1; i < 6; i++) g += '<path d="M0,' + (i * 150) + ' Q800,' + (i * 150 - 60) + ' 1600,' + (i * 150) + '" fill="none"/>';
      o += '<g stroke="#d4a017" stroke-opacity=".09" stroke-width="2">' + g + '</g>';
      var land = ['M120,150 q90,-60 200,-10 q60,40 20,110 q-70,60 -150,30 q-90,-40 -70,-130z', 'M260,330 q60,20 50,110 q-20,110 -70,150 q-30,-80 -10,-150z',
        'M620,120 q120,-40 240,0 q40,60 -40,100 q-90,30 -150,-10z', 'M680,260 q80,-10 110,70 q10,120 -60,170 q-70,-60 -70,-150z',
        'M940,140 q170,-50 330,20 q60,60 -20,120 q-120,40 -230,0 q-110,-40 -80,-140z', 'M1180,520 q70,-20 110,40 q-20,60 -90,50 q-50,-30 -20,-90z'];
      o += '<g fill="#d4a017" opacity=".07">' + land.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</g>';
      /* rose des vents derrière la roue */
      var rose = '';
      for (i = 0; i < 16; i++) { var a = i * PI / 8, L = i % 4 === 0 ? 360 : i % 2 === 0 ? 260 : 180; rose += '<line x1="800" y1="430" x2="' + f(800 + Math.cos(a) * L) + '" y2="' + f(430 + Math.sin(a) * L) + '"/>'; }
      o += '<g stroke="#fde68a" stroke-opacity=".07" stroke-width="3">' + rose + '</g><circle cx="800" cy="430" r="300" fill="none" stroke="#fde68a" stroke-opacity=".06" stroke-width="2"/>';
      o += '<circle cx="230" cy="120" r="420" fill="url(#dLamp)"/>';
      /* bureau */
      o += '<rect y="760" width="1600" height="140" fill="url(#dDesk)"/><rect y="756" width="1600" height="8" fill="#6b4423"/>';
      for (i = 0; i < 5; i++) o += '<path d="M0,' + (790 + i * 24) + ' Q800,' + (784 + i * 24) + ' 1600,' + (792 + i * 24) + '" stroke="#1a0f06" stroke-opacity=".5" fill="none"/>';
      /* globe terrestre qui tourne */
      var cont = '<path d="M-120,-60 q40,-30 80,-5 q20,30 -10,60 q-40,20 -70,-10z M-60,20 q30,10 25,60 q-10,40 -35,50 q-10,-50 10,-110z M20,-90 q60,-10 90,20 q-10,40 -60,40 q-40,-20 -30,-60z M40,0 q40,0 50,40 q0,60 -30,80 q-30,-40 -20,-120z M130,-40 q60,10 70,50 q-30,30 -70,10z" fill="#4d7c0f"/>' +
        '<path d="M-100,-80 q20,-10 40,0 M60,-70 q20,-6 40,4" stroke="#d6c08a" stroke-width="6" fill="none" stroke-linecap="round"/>';
      o += '<g transform="translate(300,560)">' +
        '<ellipse cx="0" cy="208" rx="96" ry="18" fill="#2a1a0c"/><rect x="-12" y="150" width="24" height="60" fill="#8a6a2a"/><ellipse cx="0" cy="206" rx="80" ry="14" fill="#a16207"/>' +
        '<g transform="rotate(-23)"><circle r="140" fill="url(#dSea)"/>' +
        '<g clip-path="url(#dGlobe)"><g class="dglobe">' + cont + '<g transform="translate(280,0)">' + cont + '</g><g transform="translate(-280,0)">' + cont + '</g></g>' +
        '<g fill="none" stroke="#e0f2fe" stroke-opacity=".18" stroke-width="2"><ellipse rx="140" ry="40"/><ellipse rx="140" ry="95"/><line x1="-140" y1="0" x2="140" y2="0"/><ellipse rx="60" ry="140"/></g></g>' +
        '<circle r="140" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="10"/><ellipse cx="-45" cy="-55" rx="40" ry="24" fill="#fff" opacity=".12"/>' +
        '<path d="M0,-160 A160,160 0 0 1 0,160" fill="none" stroke="#c99a2e" stroke-width="10"/><circle cx="0" cy="-160" r="7" fill="#c99a2e"/><circle cx="0" cy="160" r="7" fill="#c99a2e"/></g></g>';
      /* livres et loupe */
      [['#7f1d1d', 520, 742, 150], ['#14532d', 528, 718, 136], ['#1e3a8a', 516, 694, 144]].forEach(function (b) {
        o += '<rect x="' + b[1] + '" y="' + b[2] + '" width="' + b[3] + '" height="22" rx="3" fill="' + b[0] + '"/><rect x="' + b[1] + '" y="' + (b[2] + 8) + '" width="' + b[3] + '" height="3" fill="#d4a017" opacity=".7"/>';
      });
      o += '<g transform="translate(1010,800) rotate(-20)"><circle r="34" fill="#bae6fd" fill-opacity=".15" stroke="#c99a2e" stroke-width="7"/><rect x="30" y="-6" width="70" height="12" rx="5" fill="#5b3a1e"/></g>';
      /* caméra de cinéma sur trépied, objectif vers la roue */
      o += '<g stroke="#1c1917" stroke-width="12" stroke-linecap="round"><line x1="1310" y1="520" x2="1200" y2="776"/><line x1="1310" y1="520" x2="1312" y2="786"/><line x1="1310" y1="520" x2="1420" y2="776"/></g>';
      o += '<rect x="1290" y="500" width="40" height="30" rx="4" fill="#292524"/>';
      o += '<rect x="1220" y="402" width="180" height="112" rx="12" fill="#1c1917" stroke="#44403c" stroke-width="3"/><rect x="1236" y="418" width="60" height="20" rx="3" fill="#292524"/>';
      o += '<path d="M1220,430 L1160,414 L1160,500 L1220,486Z" fill="#292524" stroke="#44403c" stroke-width="3"/><ellipse cx="1158" cy="457" rx="12" ry="44" fill="#0c4a6e" stroke="#a8a29e" stroke-width="4"/><ellipse cx="1155" cy="447" rx="4" ry="14" fill="#fff" opacity=".35"/>';
      o += '<circle class="dblink" cx="1384" cy="424" r="6" fill="#ef4444"/>';
      [[1262, 352], [1366, 352]].forEach(function (c, k) {
        var sp = '';
        for (var j = 0; j < 6; j++) { var aa = j * PI / 3; sp += '<line x1="' + c[0] + '" y1="' + c[1] + '" x2="' + f(c[0] + Math.cos(aa) * 40) + '" y2="' + f(c[1] + Math.sin(aa) * 40) + '"/>'; }
        o += '<g class="dreel" style="transform-origin:' + c[0] + 'px ' + c[1] + 'px"><circle cx="' + c[0] + '" cy="' + c[1] + '" r="50" fill="#292524" stroke="#78716c" stroke-width="4"/>' +
          '<g stroke="#57534e" stroke-width="6">' + sp + '</g><circle cx="' + c[0] + '" cy="' + c[1] + '" r="10" fill="#a8a29e"/>' +
          '<circle cx="' + f(c[0] + 22) + '" cy="' + f(c[1] - 14) + '" r="9" fill="#0c0a09"/><circle cx="' + f(c[0] - 24) + '" cy="' + f(c[1] + 10) + '" r="9" fill="#0c0a09"/></g>';
      });
      o += '<path d="M1400,450 h26 v34" stroke="#57534e" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="1426" cy="488" r="8" fill="#a8a29e"/>';
      o += '<path d="M1290,402 Q1310,370 1330,402" stroke="#57534e" stroke-width="4" fill="none"/>';
      return scene(o);
    },
    frame: function () {
      var o = '<circle cx="500" cy="500" r="' + (RB + 24) + '" fill="none" stroke="#5c4310" stroke-width="54"/>' +
        '<circle cx="500" cy="500" r="' + (RB + 24) + '" fill="none" stroke="#a16207" stroke-width="40" opacity=".55"/>' +
        '<circle cx="500" cy="500" r="' + (RB - 2) + '" fill="none" stroke="#fbbf24" stroke-width="3"/><circle cx="500" cy="500" r="' + (RB + 50) + '" fill="none" stroke="#fbbf24" stroke-width="3"/>';
      var t = '';
      for (var i = 0; i < 72; i++) {
        var a = i / 72 * TAU - PI / 2, big = i % 6 === 0, p = P(RB + (big ? 4 : 8), a), q = P(RB + (big ? 20 : 15), a);
        t += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke-width="' + (big ? 3 : 1.6) + '"/>';
      }
      o += '<g stroke="#fde68a">' + t + '</g>';
      [['N', -PI / 2, '#ef4444'], ['E', 0, '#fef3c7'], ['S', PI / 2, '#fef3c7'], ['O', PI, '#fef3c7']].forEach(function (c) {
        var p = P(RB + 36, c[1]);
        o += '<text x="' + p[0] + '" y="' + f(p[1] + 10) + '" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="28" fill="' + c[2] + '">' + c[0] + '</text>';
      });
      [30, 60, 120, 150, 210, 240, 300, 330].forEach(function (deg) {
        var p = P(RB + 36, deg * PI / 180 - PI / 2);
        o += '<text x="' + p[0] + '" y="' + f(p[1] + 5) + '" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="#fde68a" opacity=".85">' + deg + '</text>';
      });
      for (i = 0; i < 8; i++) { var s = P(RB + 24, i / 8 * TAU + PI / 8); o += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="4" fill="#fde68a" opacity=".7"/>'; }
      return frame(o);
    }
  };

  /* ============================ CINÉMA FRANÇAIS (Paris la nuit, table de bistrot) ============================ */
  D.francais = {
    scene: function () {
      var r = rng(141), i, o = '<defs>' + BULB +
        '<linearGradient id="frSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b1a"/><stop offset=".6" stop-color="#1a1c3d"/><stop offset="1" stop-color="#4a2540"/></linearGradient>' +
        '<linearGradient id="frTour" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#b7791f"/></linearGradient>' +
        '<radialGradient id="frHalo" r=".5"><stop offset="0" stop-color="#fde68a" stop-opacity=".3"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="frVerre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#14532d"/><stop offset=".5" stop-color="#1b6b3a"/><stop offset="1" stop-color="#052e16"/></linearGradient>' +
        '<pattern id="frVichy" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#fef2f2"/><rect width="18" height="18" fill="#dc2626"/><rect x="18" y="18" width="18" height="18" fill="#dc2626"/><rect x="18" width="18" height="18" fill="#fca5a5"/><rect y="18" width="18" height="18" fill="#fca5a5"/></pattern>' +
        '</defs>';
      o += '<rect width="1600" height="900" fill="url(#frSky)"/>' + stars(r, 110, 0, 520, '#fff', true);
      /* toits de Paris */
      var x = 0, roofs = '';
      while (x < 1600) {
        var w = 70 + r() * 90, h = 70 + r() * 80;
        roofs += '<rect x="' + f(x) + '" y="' + f(780 - h) + '" width="' + f(w) + '" height="' + f(h + 20) + '" fill="#0d1026"/>' +
          '<path d="M' + f(x) + ',' + f(780 - h) + ' l' + f(w * .12) + ',-22 h' + f(w * .76) + ' l' + f(w * .12) + ',22z" fill="#161a3a"/>';
        for (var cy = 780 - h + 16; cy < 768; cy += 26) for (var cx = x + 10; cx < x + w - 12; cx += 22) if (r() < .25) roofs += '<rect x="' + f(cx) + '" y="' + f(cy) + '" width="8" height="13" fill="#fde68a" opacity="' + f(.35 + r() * .5) + '"/>';
        x += w + 3;
      }
      o += roofs + '<rect y="780" width="1600" height="120" fill="#0a0c1c"/>';
      /* tour Eiffel illuminée (à gauche) */
      function hw(y) { return y < 300 ? 10 * (y - 90) / 210 : 10 + 120 * Math.pow((y - 300) / 490, 1.6); }
      o += '<circle cx="300" cy="420" r="340" fill="url(#frHalo)"/>';
      o += '<line x1="300" y1="92" x2="300" y2="48" stroke="#fde68a" stroke-width="4"/>';
      o += '<path d="M300,90 L310,300 Q326,480 430,790 L370,790 Q345,668 300,640 Q255,668 230,790 L170,790 Q274,480 290,300 Z" fill="url(#frTour)"/>';
      var lat = '';
      for (var y = 130; y < 620; y += 38) { var a = hw(y), b = hw(y + 38); lat += '<path d="M' + f(300 - a) + ',' + y + ' L' + f(300 + b) + ',' + (y + 38) + ' M' + f(300 + a) + ',' + y + ' L' + f(300 - b) + ',' + (y + 38) + ' M' + f(300 - a) + ',' + y + ' H' + f(300 + a) + '"/>'; }
      o += '<g stroke="#7c4a0e" stroke-width="2.5" opacity=".7" fill="none">' + lat + '</g>';
      o += '<rect x="262" y="296" width="76" height="14" rx="3" fill="#8a5a14"/><rect x="236" y="470" width="128" height="18" rx="3" fill="#8a5a14"/>';
      for (i = 0; i < 28; i++) { var ty = 110 + r() * 510, tx = 300 + (r() * 2 - 1) * hw(ty) * .9; o += '<circle class="dtw"' + delay(r, 2) + ' cx="' + f(tx) + '" cy="' + f(ty) + '" r="3" fill="#fff"/>'; }
      /* fanions tricolores */
      [[0, 560], [1040, 1600]].forEach(function (s) {
        var x1 = s[0], x2 = s[1], mid = (x1 + x2) / 2;
        o += '<path d="M' + x1 + ',26 Q' + mid + ',150 ' + x2 + ',26" fill="none" stroke="#e5e7eb" stroke-opacity=".5" stroke-width="2"/>';
        for (var k = 1; k < 12; k++) { var t = k / 12, fx = x1 + (x2 - x1) * t, fy = 26 + 2 * t * (1 - t) * 124; o += '<path d="M' + f(fx - 13) + ',' + f(fy) + ' h26 l-13,30z" fill="' + ['#2563eb', '#f8fafc', '#dc2626'][k % 3] + '" opacity=".9"/>'; }
      });
      /* table de bistrot (à droite) : nappe vichy, baguette, bouteille, verre de vin, fromage */
      o += '<rect x="1288" y="700" width="24" height="96" fill="#1c120a"/><ellipse cx="1300" cy="800" rx="90" ry="12" fill="#1c120a"/>';
      o += '<path d="M1090,650 Q1096,716 1130,728 Q1300,768 1470,728 Q1504,716 1510,650Z" fill="url(#frVichy)"/><path d="M1090,650 Q1096,716 1130,728 Q1300,768 1470,728 Q1504,716 1510,650Z" fill="#000" opacity=".28"/>';
      o += '<ellipse cx="1300" cy="650" rx="210" ry="34" fill="url(#frVichy)"/>';
      o += '<g transform="rotate(-20 1150 612)"><rect x="1040" y="596" width="236" height="32" rx="16" fill="#d99a4e"/><rect x="1040" y="596" width="236" height="12" rx="6" fill="#e8b46a"/>' +
        '<path d="M1080,600 l14,22 M1122,600 l14,22 M1164,600 l14,22 M1206,600 l14,22 M1246,600 l10,20" stroke="#a8692a" stroke-width="4" stroke-linecap="round"/></g>';
      o += '<path d="M1180,642 V480 Q1180,450 1198,436 V380 h24 V436 Q1240,450 1240,480 V642 Z" fill="url(#frVerre)"/><rect x="1195" y="370" width="30" height="34" rx="3" fill="#7f1d1d"/>' +
        '<rect x="1186" y="518" width="48" height="70" rx="4" fill="#fef3c7"/><text x="1210" y="548" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="700" fill="#7f1d1d">VIN</text>' +
        '<path d="M1194,560 h32 M1198,572 h24" stroke="#7f1d1d" stroke-width="2"/><rect x="1187" y="470" width="6" height="150" rx="3" fill="#fff" opacity=".16"/>';
      o += '<path d="M1284,520 Q1284,600 1320,606 Q1356,600 1356,520 Z" fill="#fff" fill-opacity=".1" stroke="#e5e7eb" stroke-opacity=".7" stroke-width="2.5"/>' +
        '<path d="M1288,556 Q1292,598 1320,602 Q1348,598 1352,556 Z" fill="#9f1239"/><line x1="1320" y1="606" x2="1320" y2="642" stroke="#e5e7eb" stroke-opacity=".8" stroke-width="3"/>' +
        '<ellipse cx="1320" cy="644" rx="27" ry="5" fill="none" stroke="#e5e7eb" stroke-opacity=".8" stroke-width="2.5"/><path d="M1294,530 q2,24 8,40" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none"/>';
      o += '<ellipse cx="1428" cy="646" rx="80" ry="13" fill="#8b5a2b"/><polygon points="1368,640 1488,640 1488,578" fill="#facc15"/><polygon points="1368,640 1488,578 1470,568 1358,630" fill="#fde68a"/>' +
        '<circle cx="1452" cy="616" r="8" fill="#d97706"/><circle cx="1472" cy="598" r="5" fill="#d97706"/><circle cx="1424" cy="630" r="5" fill="#d97706"/><circle cx="1478" cy="626" r="4" fill="#d97706"/>';
      return scene(o);
    },
    frame: function () {
      var r = rng(143), o = '<defs>' + BULB + '</defs>';
      [['#1d4ed8', 6], ['#f8fafc', 20], ['#dc2626', 34]].forEach(function (c) { o += '<circle cx="500" cy="500" r="' + (RB + c[1]) + '" fill="none" stroke="' + c[0] + '" stroke-width="13"/>'; });
      for (var i = 0; i < 36; i++) { var p = P(RB + 50, i / 36 * TAU); o += '<circle class="dtw"' + delay(r) + ' cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="url(#gBulb)"/>'; }
      o += '<g transform="translate(500,' + (500 + RB + 34) + ')"><circle r="30" fill="#dc2626"/><circle r="20" fill="#f8fafc"/><circle r="10" fill="#1d4ed8"/></g>';
      return frame(o);
    }
  };

  /* ============================ HUNGER GAMES (forêt de l'arène, feu de camp, arc et flèches) ============================ */
  D.hunger = {
    scene: function () {
      var r = rng(151), o = '<defs>' +
        '<linearGradient id="hgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0805"/><stop offset=".65" stop-color="#3b1505"/><stop offset="1" stop-color="#7c2d12"/></linearGradient>' +
        '<radialGradient id="hgFire" cx=".5" cy=".9" r=".7"><stop offset="0" stop-color="#f59e0b" stop-opacity=".55"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>' +
        '</defs>';
      o += '<rect width="1600" height="900" fill="url(#hgSky)"/>' + stars(r, 50, 0, 320, '#fde68a', false);
      [[560, '#1c0f08', 20, 300], [660, '#120a05', 16, 360], [770, '#070403', 12, 430]].forEach(function (L, k) {
        var g = '';
        for (var i = 0; i < L[2]; i++) {
          var x = (i + r() * .7) * 1600 / L[2], h = L[3] * (.55 + r() * .6);
          if (k === 2 && x > 500 && x < 1100) continue;
          g += pine(x, L[0] + 20, h, h * .42, L[1]);
        }
        o += g + '<rect y="' + (L[0] + 10) + '" width="1600" height="' + (900 - L[0]) + '" fill="' + L[1] + '"/>';
      });
      /* feu de camp (à gauche) */
      o += '<ellipse class="dglow" cx="290" cy="820" rx="460" ry="230" fill="url(#hgFire)"/>';
      o += '<rect x="200" y="826" width="190" height="26" rx="13" fill="#3f2410" transform="rotate(8 295 839)"/><rect x="196" y="830" width="190" height="26" rx="13" fill="#5b3a1e" transform="rotate(-9 291 843)"/>';
      o += '<g transform="translate(-171,-322) scale(1.6)">' +
        '<path class="dfl" d="M282,722 C238,700 246,650 266,616 C270,646 284,656 292,604 C304,640 334,668 324,704 C320,716 302,724 282,722Z" fill="#f97316"/>' +
        '<path class="dfl" style="animation-delay:-.25s" d="M240,724 C222,708 228,684 238,668 C242,684 250,690 256,676 C262,694 268,712 256,724Z" fill="#ea580c"/>' +
        '<path class="dfl" style="animation-delay:-.4s" d="M322,724 C306,712 310,690 320,676 C324,690 332,694 336,684 C344,700 344,716 334,724Z" fill="#ea580c"/>' +
        '<path class="dfl" style="animation-delay:-.15s" d="M284,722 C262,712 264,686 276,668 C278,684 288,690 292,672 C302,690 310,708 300,718 C296,722 290,723 284,722Z" fill="#fde047"/></g>';
      /* arc et flèches plantées (à droite) */
      function arrow(x, y, ang, len, col) {
        return '<g transform="translate(' + x + ',' + y + ') rotate(' + ang + ')"><line x1="0" y1="0" x2="0" y2="' + (-len) + '" stroke="#a8a29e" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M0,' + (-len) + ' l-10,14 v18 l10,-10 l10,10 v-18z" fill="' + col + '"/></g>';
      }
      o += arrow(1420, 800, 12, 190, '#dc2626') + arrow(1470, 806, 26, 170, '#f59e0b') + arrow(1385, 808, -6, 160, '#dc2626');
      o += '<g transform="rotate(-10 1290 600)"><path d="M1262,410 Q1404,600 1262,790" fill="none" stroke="#6b4423" stroke-width="13" stroke-linecap="round"/>' +
        '<path d="M1262,410 Q1404,600 1262,790" fill="none" stroke="#a16207" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 22"/>' +
        '<line x1="1262" y1="410" x2="1262" y2="790" stroke="#e7e5e4" stroke-width="2.5"/><rect x="1322" y="574" width="16" height="52" rx="7" fill="#3f2410"/></g>';
      return scene(o);
    },
    frame: function () {
      var o = '<circle cx="500" cy="500" r="' + (RB + 14) + '" fill="none" stroke="#1c1917" stroke-width="26"/><circle cx="500" cy="500" r="' + (RB + 1) + '" fill="none" stroke="#f59e0b" stroke-width="3"/>';
      for (var i = 0; i < 44; i++) {
        var a = i / 44 * TAU, b = P(RB + 22, a - .055), c = P(RB + 22, a + .055), t = P(RB + 50 + (i % 2 ? 12 : 0), a + .05), t2 = P(RB + 38, a + .02), b2 = P(RB + 22, a - .03), c2 = P(RB + 22, a + .03);
        o += '<path d="M' + b[0] + ',' + b[1] + ' Q' + P(RB + 34, a - .06)[0] + ',' + P(RB + 34, a - .06)[1] + ' ' + t[0] + ',' + t[1] + ' Q' + P(RB + 30, a + .07)[0] + ',' + P(RB + 30, a + .07)[1] + ' ' + c[0] + ',' + c[1] + 'Z" fill="' + (i % 2 ? '#f59e0b' : '#dc2626') + '"/>' +
          '<polygon points="' + b2[0] + ',' + b2[1] + ' ' + c2[0] + ',' + c2[1] + ' ' + t2[0] + ',' + t2[1] + '" fill="#fde047"/>';
      }
      return frame(o);
    }
  };

  /* ============================ RETOUR VERS LE FUTUR (tour de l'horloge, éclair, voiture, traces de feu) ============================ */
  D.bttf = {
    scene: function () {
      var r = rng(161), i, o = '<defs>' +
        '<linearGradient id="btSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060a18"/><stop offset=".65" stop-color="#1e1b4b"/><stop offset="1" stop-color="#431407"/></linearGradient>' +
        '<radialGradient id="btGlow" r=".5"><stop offset="0" stop-color="#fef08a" stop-opacity=".4"/><stop offset="1" stop-color="#fef08a" stop-opacity="0"/></radialGradient>' +
        '</defs>';
      o += '<rect width="1600" height="900" fill="url(#btSky)"/>' + stars(r, 90, 0, 460, '#fff', true);
      o += '<g class="dfog">' + cloud(420, 70, 2.4, '#1f2440', '#12152c') + cloud(120, 110, 1.8, '#1a1e3a', '#10132a') + '</g><g class="dfog" style="animation-delay:-18s">' + cloud(1250, 90, 2.2, '#1f2440', '#12152c') + '</g>';
      /* tour de l'horloge (à gauche) */
      o += '<circle class="dflk" cx="300" cy="330" r="200" fill="url(#btGlow)"/>';
      o += '<rect x="170" y="430" width="260" height="362" fill="#1c1917"/>';
      for (i = 0; i < 4; i++) o += '<rect x="' + (190 + i * 62) + '" y="450" width="34" height="320" fill="#3f3a36"/><rect x="' + (186 + i * 62) + '" y="444" width="42" height="12" fill="#57534e"/>';
      o += '<rect x="150" y="770" width="300" height="12" fill="#44403c"/><rect x="134" y="782" width="332" height="12" fill="#292524"/>';
      o += '<polygon points="148,432 300,326 452,432" fill="#292524" stroke="#57534e" stroke-width="4"/>';
      o += '<circle cx="300" cy="390" r="34" fill="#fef3c7" stroke="#78716c" stroke-width="5"/><path d="M300,390 l-14,-8 M300,390 l10,-22" stroke="#1c1917" stroke-width="4" stroke-linecap="round"/><circle cx="300" cy="390" r="3" fill="#1c1917"/>';
      o += '<line x1="300" y1="326" x2="300" y2="286" stroke="#a8a29e" stroke-width="4"/>';
      /* éclair sur le paratonnerre */
      var bolt = 'M392,0 L346,110 L380,120 L322,214 L350,222 L300,288';
      o += '<g class="dflk"><path d="' + bolt + '" fill="none" stroke="#fef08a" stroke-width="18" opacity=".25" stroke-linejoin="round"/><path d="' + bolt + '" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></g>';
      /* route et traces de feu */
      o += '<rect y="792" width="1600" height="108" fill="#0b0b12"/>';
      for (i = 0; i < 14; i++) o += '<rect x="' + (30 + i * 120) + '" y="842" width="60" height="5" fill="#facc15" opacity=".35"/>';
      [820, 868].forEach(function (yy, k) {
        o += '<rect x="560" y="' + (yy - 3) + '" width="620" height="6" fill="#fde047" opacity=".8"/>';
        for (var j = 0; j < 19; j++) { var fx = 566 + j * 33; o += '<path class="dfl" style="animation-delay:' + f(-(j * .07 + k * .2)) + 's" d="M' + fx + ',' + yy + ' q-10,-18 2,-36 q4,14 12,10 q8,10 4,26z" fill="' + (j % 2 ? '#f97316' : '#ea580c') + '"/>'; }
      });
      /* voiture à portes papillon (à droite) */
      o += '<ellipse class="dglow" cx="1340" cy="838" rx="180" ry="12" fill="#38bdf8" opacity=".55"/>';
      o += '<polygon points="1366,716 1440,716 1474,636 1396,636" fill="#e2e8f0" stroke="#64748b" stroke-width="3"/><polygon points="1376,708 1434,708 1458,650 1400,650" fill="#0f172a"/>';
      o += '<path d="M1168,812 L1190,768 L1292,750 L1362,716 L1442,716 L1492,760 L1504,812 Z" fill="#cbd5e1" stroke="#64748b" stroke-width="3"/>';
      o += '<polygon points="1302,752 1366,722 1436,722 1470,756" fill="#0f172a"/><path d="M1180,790 H1500 M1196,772 L1290,756" stroke="#64748b" stroke-width="3"/>';
      o += '<rect x="1166" y="776" width="16" height="22" fill="#ef4444"/><rect x="1494" y="780" width="10" height="14" fill="#fef08a"/>';
      [1240, 1440].forEach(function (wx) { o += '<circle cx="' + wx + '" cy="814" r="26" fill="#0a0a0a"/><circle cx="' + wx + '" cy="814" r="12" fill="#94a3b8"/><circle cx="' + wx + '" cy="814" r="4" fill="#0a0a0a"/>'; });
      return scene(o);
    },
    frame: function () {
      var o = '<circle cx="500" cy="500" r="' + (RB + 22) + '" fill="none" stroke="#1e293b" stroke-width="42"/>' +
        '<circle cx="500" cy="500" r="' + (RB + 1) + '" fill="none" stroke="#f97316" stroke-width="3"/><circle cx="500" cy="500" r="' + (RB + 43) + '" fill="none" stroke="#38bdf8" stroke-width="3"/>';
      var t = '';
      for (var i = 0; i < 60; i++) { var a = i / 60 * TAU, big = i % 5 === 0, p = P(RB + (big ? 8 : 14), a), q = P(RB + (big ? 36 : 28), a); t += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke-width="' + (big ? 5 : 2) + '"/>'; }
      o += '<g stroke="#facc15">' + t + '</g>';
      o += '<g class="dspin"><circle cx="500" cy="500" r="' + (RB + 54) + '" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="46 20 6 20" opacity=".85"/></g>';
      [45, 135, 225, 315].forEach(function (deg) {
        var p = P(RB + 22, deg * PI / 180);
        o += '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(1.25)"><circle r="17" fill="#0f172a" stroke="#f97316" stroke-width="2"/><polygon class="dflk" points="3,-13 -7,2 0,2 -3,13 8,-3 1,-3" fill="#facc15"/></g>';
      });
      return frame(o);
    }
  };

  /* ============================ STAR WARS (désert aux deux soleils, sabres laser, vaisseaux) ============================ */
  D.starwars = {
    scene: function () {
      var r = rng(171), o = '<defs>' +
        '<radialGradient id="swNeb" r=".5"><stop offset="0" stop-color="#1d4ed8" stop-opacity=".22"/><stop offset="1" stop-color="#1d4ed8" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="swSun" r=".5"><stop offset="0" stop-color="#fde68a" stop-opacity=".55"/><stop offset="1" stop-color="#fb923c" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="swSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020308"/><stop offset=".7" stop-color="#0b1026"/><stop offset="1" stop-color="#3b1d0a"/></linearGradient>' +
        '</defs>';
      o += '<rect width="1600" height="900" fill="url(#swSky)"/><ellipse cx="500" cy="260" rx="560" ry="300" fill="url(#swNeb)"/>' + stars(r, 220, 0, 700, '#fff', true);
      /* deux soleils bas sur l'horizon */
      o += '<circle cx="1290" cy="600" r="230" fill="url(#swSun)"/><circle cx="1250" cy="620" r="58" fill="#fde68a"/><circle cx="1372" cy="566" r="36" fill="#fb923c"/>';
      /* vaisseaux (silhouettes) */
      o += '<g class="dfly"><g transform="translate(0,150)"><path d="M0,10 L52,0 L40,10 L52,20Z" fill="#94a3b8"/><ellipse cx="-4" cy="10" rx="12" ry="3" fill="#60a5fa" opacity=".8"/></g>' +
        '<g transform="translate(-140,210) scale(.7)"><path d="M0,10 L52,0 L40,10 L52,20Z" fill="#64748b"/><ellipse cx="-4" cy="10" rx="12" ry="3" fill="#60a5fa" opacity=".8"/></g></g>';
      /* dunes et habitation en dôme */
      o += '<path d="M0,760 Q300,680 620,750 T1180,720 T1600,700 V900 H0Z" fill="#3b2412"/>';
      o += '<path d="M1396,730 a52,46 0 0 1 104,0z" fill="#6b4a2a"/><rect x="1438" y="704" width="20" height="26" rx="8" fill="#1f1309"/><rect x="1500" y="640" width="5" height="90" fill="#57391d"/><circle cx="1502" cy="636" r="6" fill="#57391d"/>';
      o += '<path d="M0,822 Q400,770 800,832 T1600,800 V900 H0Z" fill="#1f1309"/>';
      /* sabres laser croisés (à gauche) */
      function saber(x1, y1, x2, y2, col) {
        var hx = x1 + (x2 - x1) * .16, hy = y1 + (y2 - y1) * .16, d = 'M' + f(hx) + ',' + f(hy) + ' L' + x2 + ',' + y2;
        return '<path class="dglow" d="' + d + '" stroke="' + col + '" stroke-width="34" stroke-linecap="round" opacity=".2"/><path d="' + d + '" stroke="' + col + '" stroke-width="16" stroke-linecap="round" opacity=".55"/><path d="' + d + '" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M' + x1 + ',' + y1 + ' L' + f(hx) + ',' + f(hy) + '" stroke="#9ca3af" stroke-width="16" stroke-linecap="round"/><path d="M' + f(x1 + (hx - x1) * .3) + ',' + f(y1 + (hy - y1) * .3) + ' L' + f(x1 + (hx - x1) * .7) + ',' + f(y1 + (hy - y1) * .7) + '" stroke="#1f2937" stroke-width="16"/>';
      }
      o += saber(190, 820, 380, 300, '#3b82f6') + saber(410, 820, 220, 300, '#ef4444');
      return scene(o);
    },
    frame: function () {
      var r = rng(173), R2 = RB + 22, o = '<circle cx="500" cy="500" r="' + R2 + '" fill="none" stroke="#05060c" stroke-width="42"/>';
      var up = 'M' + (500 - R2) + ',500 A' + R2 + ',' + R2 + ' 0 0 1 ' + (500 + R2) + ',500', down = 'M' + (500 - R2) + ',500 A' + R2 + ',' + R2 + ' 0 0 0 ' + (500 + R2) + ',500';
      [[up, '#3b82f6'], [down, '#ef4444']].forEach(function (s) {
        o += '<path class="dglow" d="' + s[0] + '" fill="none" stroke="' + s[1] + '" stroke-width="26" opacity=".25"/><path d="' + s[0] + '" fill="none" stroke="' + s[1] + '" stroke-width="10" opacity=".7"/><path d="' + s[0] + '" fill="none" stroke="#fff" stroke-width="3"/>';
      });
      for (var i = 0; i < 46; i++) { var p = P(RB + 46 + r() * 12, r() * TAU); o += '<circle class="dtw"' + delay(r, 3) + ' cx="' + p[0] + '" cy="' + p[1] + '" r="' + f(1.5 + r() * 2.5) + '" fill="#fff"/>'; }
      return frame(o);
    }
  };

  /* ============================ FILM NOIR ============================ */
  D.noir = {
    scene: function () {
      var r = rng(101), o = '<defs>' +
        '<linearGradient id="kBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141414"/><stop offset="1" stop-color="#050505"/></linearGradient>' +
        '<linearGradient id="kCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<radialGradient id="kPool" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
        '</defs>';
      o += '<rect width="1600" height="900" fill="url(#kBg)"/>';
      var b = '';
      for (var i = 0; i < 12; i++) b += '<rect x="-200" y="' + (i * 58) + '" width="1300" height="26" fill="#fff" opacity=".05"/>';
      o += '<g transform="rotate(-16 200 100)">' + b + '</g>';
      var city = '', x = 0;
      while (x < 1600) {
        var w = 60 + r() * 110, h = 140 + r() * 300, top = 780 - h;
        city += '<rect x="' + f(x) + '" y="' + f(top) + '" width="' + f(w) + '" height="' + f(h + 120) + '" fill="#0b0b0b"/>';
        for (var wy = top + 16; wy < 760; wy += 26) for (var wx = x + 10; wx < x + w - 14; wx += 20) if (r() < .14) city += '<rect x="' + f(wx) + '" y="' + f(wy) + '" width="9" height="12" fill="#a3a3a3" opacity="' + f(.3 + r() * .4) + '"/>';
        x += w + 4;
      }
      o += city;
      o += '<polygon points="1340,232 1180,880 1560,880 1380,232" fill="url(#kCone)"/><ellipse cx="1370" cy="860" rx="230" ry="36" fill="url(#kPool)"/>';
      o += '<rect x="1414" y="230" width="12" height="650" fill="#1a1a1a"/><path d="M1420,232 q-30,-36 -60,-8" fill="none" stroke="#1a1a1a" stroke-width="10"/><path d="M1335,226 h50 l-8,14 h-34z" fill="#262626"/><ellipse cx="1360" cy="238" rx="16" ry="6" fill="#fafafa"/>';
      o += '<g transform="translate(1290,880)" fill="#000">' +
        '<ellipse cx="0" cy="-196" rx="34" ry="7"/><path d="M-18,-198 q0,-26 18,-28 q18,2 18,28z"/><circle cx="0" cy="-180" r="15"/>' +
        '<path d="M-30,-162 q30,-14 60,0 l12,110 q-42,12 -84,0z"/><path d="M-26,-166 l14,26 l-26,-6z M26,-166 l-14,26 l26,-6z"/>' +
        '<rect x="-20" y="-56" width="15" height="56"/><rect x="5" y="-56" width="15" height="56"/></g>';
      o += '<rect y="860" width="1600" height="40" fill="#030303"/>';
      return scene(o);
    },
    frame: function () {
      var o = '<circle cx="500" cy="500" r="' + (RB + 24) + '" fill="none" stroke="#0a0a0a" stroke-width="66"/>' +
        '<circle cx="500" cy="500" r="' + (RB - 9) + '" fill="none" stroke="#a3a3a3" stroke-width="2"/><circle cx="500" cy="500" r="' + (RB + 57) + '" fill="none" stroke="#a3a3a3" stroke-width="2"/>';
      var s = '';
      for (var i = 0; i < 72; i++) {
        var a = i / 72 * TAU, deg = f(a * 180 / PI);
        [RB + 4, RB + 44].forEach(function (rr) { var p = P(rr, a); s += '<rect x="' + f(p[0] - 5) + '" y="' + f(p[1] - 7) + '" width="10" height="14" rx="2" transform="rotate(' + deg + ' ' + p[0] + ' ' + p[1] + ')"/>'; });
        if (i % 6 === 0) { var p1 = P(RB + 12, a), p2 = P(RB + 36, a); s += '<line x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" stroke="#404040" stroke-width="3"/>'; }
      }
      o += '<g class="dspin3" fill="#d4d4d4" opacity=".9">' + s + '</g>';
      return frame(o);
    }
  };

  /* ============================ ÉVÉNEMENT (salle de cinéma) ============================ */
  D.fete = {
    scene: function () {
      var o = '<defs>' +
        '<linearGradient id="fFold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4c0519"/><stop offset=".45" stop-color="#9f1239"/><stop offset=".6" stop-color="#be123c"/><stop offset="1" stop-color="#4c0519"/></linearGradient>' +
        '<pattern id="fCurt" width="44" height="900" patternUnits="userSpaceOnUse"><rect width="44" height="900" fill="url(#fFold)"/></pattern>' +
        '<linearGradient id="fSpot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7ed" stop-opacity=".22"/><stop offset="1" stop-color="#fff7ed" stop-opacity="0"/></linearGradient>' +
        '<radialGradient id="fBg" cy=".35" r=".7"><stop offset="0" stop-color="#2a0b2e"/><stop offset="1" stop-color="#07060c"/></radialGradient>' +
        '</defs>';
      o += '<rect width="1600" height="900" fill="url(#fBg)"/>';
      o += '<polygon class="dsway" points="230,0 290,0 900,900 520,900" fill="url(#fSpot)"/>';
      o += '<polygon class="dsway" style="animation-delay:-3.5s" points="1310,0 1370,0 1080,900 700,900" fill="url(#fSpot)"/>';
      var curtain = 'M0,0 H400 C385,300 330,520 240,630 C320,710 345,820 355,900 H0Z';
      o += '<path d="' + curtain + '" fill="url(#fCurt)"/><path d="' + curtain + '" fill="#000" opacity=".15"/>';
      o += '<g transform="translate(1600,0) scale(-1,1)"><path d="' + curtain + '" fill="url(#fCurt)"/><path d="' + curtain + '" fill="#000" opacity=".15"/></g>';
      o += '<ellipse cx="250" cy="630" rx="30" ry="14" fill="#d4a017"/><ellipse cx="1350" cy="630" rx="30" ry="14" fill="#d4a017"/>';
      o += '<path d="M265,640 q8,40 -4,70 M1335,640 q-8,40 4,70" stroke="#d4a017" stroke-width="6" fill="none" stroke-linecap="round"/>';
      var val = 'M0,0 H1600 V22';
      for (var x = 1600; x > 0; x -= 80) val += ' Q' + (x - 40) + ',52 ' + (x - 80) + ',22';
      o += '<path d="' + val + 'Z" fill="url(#fCurt)"/><path d="' + val.replace('M0,0 H1600 V22', 'M1600,22') + '" fill="none" stroke="#facc15" stroke-width="4"/>';
      o += '<rect y="836" width="1600" height="64" fill="#2b130a"/><rect y="830" width="1600" height="8" fill="#5b2c13"/>';
      for (var i = 0; i < 16; i++) o += '<circle class="dtw" style="animation-delay:' + f(-i * .23) + 's" cx="' + (50 + i * 100) + '" cy="852" r="7" fill="#fde68a"/>';
      return scene(o);
    },
    frame: function () {
      var o = '<defs><radialGradient id="fBulb"><stop offset="0" stop-color="#fffbe6"/><stop offset=".4" stop-color="#fde68a"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient></defs>' +
        '<circle cx="500" cy="500" r="' + (RB + 22) + '" fill="none" stroke="#7c2d12" stroke-width="48"/>' +
        '<circle cx="500" cy="500" r="' + (RB - 2) + '" fill="none" stroke="#facc15" stroke-width="4"/><circle cx="500" cy="500" r="' + (RB + 46) + '" fill="none" stroke="#facc15" stroke-width="4"/>';
      for (var i = 0; i < 40; i++) { var p = P(RB + 22, i / 40 * TAU); o += '<circle class="' + (i % 2 ? 'dchA' : 'dchB') + '" cx="' + p[0] + '" cy="' + p[1] + '" r="13" fill="url(#fBulb)"/>'; }
      return frame(o);
    }
  };

  window.CINE_DECORS = D;
})();
