/* Moving pictures for the English section, made from Victor's whiteboard drawings.
   act   = 3D characters (three.js, the same library as the X-ray circuit; loaded only when one opens)
   board = his own photo, zooming in one line at a time
   jobs  = one sentence, each word showing its job */
(function () {
  'use strict';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
  var RED = '#ff8a7a', BLUE = '#7fb2ff', GREEN = '#6fd39a', IVORY = '#f0d9a0', LILAC = '#c3a6ff';

  /* ---------- the scripts: who says what ---------- */
  var CAST = {
    emperor: { n: 'Declarative', c: IVORY, r: 'Declares. Makes a statement or states a fact. Ends with a period.', say: ['Hear ye, hear ye…', 'The room is cold.', 'Lunch is at noon.'] },
    detective: { n: 'Interrogative', c: BLUE, r: 'Interrogates. Asks a question. Ends with a question mark.', say: ['Did you do this?', 'Did the patient eat?', 'Where were you at nine?'] },
    soldier: { n: 'Imperative', c: RED, r: 'Gives a command or a request. The hidden subject is YOU.', say: ['Please close the door.', 'Stand up straight.', 'Take one tablet.'] },
    coach: { n: 'Exclamatory', c: GREEN, r: 'Shows strong emotion. Ends with an exclamation point.', say: ['We’re winning!', 'What a beautiful day!', 'How fast you are!'] },
    cat: { n: 'Preposition', c: RED, r: 'Think POSITION: anywhere a cat can go.', say: ['The cat is <b>on</b> the table.', 'The cat is <b>under</b> the table.', 'The cat is <b>in</b> the box.', 'The cat is <b>behind</b> the box.', 'The cat is <b>between</b> them.', 'The cat jumps <b>over</b> the table.', 'It can be TIME too: <b>before</b>, <b>during</b>, <b>after</b> dinner.'] },
    junction: { n: 'Conjunction', c: BLUE, r: 'Think JUNCTION: two ideas meet and join.', say: ['I was tired, <b>but</b> I kept studying.', 'I studied, <b>and</b> I passed.', 'It was late, <b>so</b> we left.', 'I smiled <b>because</b> I passed.', 'Call me, <b>or</b> send a text.'],
      tag: ['but: contrast', 'and: adds', 'so: result', 'because: reason', 'or: choice'] },
    wedding: { n: 'Interjection', c: GREEN, r: 'A sudden burst of emotion that INTERRUPTS.', say: ['<b>Hey!</b> I object!', '<b>Oh my!</b>', '<b>Ugh!</b> Not again.'], tag: ['“Hey!” is the interjection. “I object” is a whole sentence.', 'The priest: pure surprise.', 'The bride: pure annoyance.'] }
  };
  var SETS = { types: ['emperor', 'detective', 'soldier', 'coach'], joiners: ['cat', 'junction', 'wedding'], junction: ['junction'] };

  /* ---------- building blocks ---------- */
  var T, mats;
  function M(c, o) { var k = c + JSON.stringify(o || 0); return mats[k] || (mats[k] = new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c).convertSRGBToLinear(), roughness: .72 }, o))); }
  function put(p, g, m, x, y, z, rx, ry, rz) { var o = new T.Mesh(g, typeof m === 'string' ? M(m) : m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); p.add(o); return o; }
  function grp(p, x, y, z) { var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); p.add(g); return g; }
  var ball = function (r) { return new T.SphereGeometry(r, 24, 18); }, tube = function (a, b, h, n) { return new T.CylinderGeometry(a, b, h, n || 22); }, box = function (w, h, d) { return new T.BoxGeometry(w, h, d); },
    ring = function (r, t, arc) { return new T.TorusGeometry(r, t, 10, 36, arc || TAU); };
  function turned(pts) { return new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), 30); }

  /* a cartoon person, feet at y = 0, about 3.6 tall, facing the camera */
  function person(p, o) {
    var g = grp(p, o.x, 0, o.z), P = { g: g }, skin = o.skin || '#c98f6b';
    if (o.robe) put(g, turned([[0, 0], [.78, 0], [.72, .5], [.55, 1.4], [.5, 1.95], [.3, 2.25], [0, 2.3]]), o.robe);
    else {
      [-.2, .2].forEach(function (x, i) { var l = P[i ? 'legR' : 'legL'] = grp(g, x, 1, 0); put(l, tube(.17, .15, .95), o.legs || o.shirt, 0, -.45, 0); put(l, ball(.2), o.shoes || '#2b2b30', 0, -.9, .1).scale.set(1, .6, 1.5); });
      put(g, turned([[0, .85], [.4, .87], [.46, 1.2], [.52, 1.8], [.42, 2.12], [.2, 2.26], [0, 2.28]]), o.shirt).scale.z = .8;
    }
    var h = P.head = grp(g, 0, 2.85, 0); put(h, tube(.16, .18, .3), skin, 0, -.58, 0);
    put(h, ball(.58), skin).scale.set(.95, 1.05, .95); [-1, 1].forEach(function (s) { put(h, ball(.12), skin, s * .55, -.02, 0); put(h, ball(.13), '#ffffff', s * .21, .1, .47); var e = put(h, ball(.065), '#1b1b20', s * .2, .1, .58); (P.eyes = P.eyes || []).push(e);
      (P.brows = P.brows || []).push(put(h, box(.24, .05, .06), o.hair || '#2a1c14', s * .22, .32, .5, 0, 0, s * (o.brow || 0))); });
    put(h, ball(.09), skin, 0, -.06, .57); P.mouth = put(h, ball(.14), '#5a1a1e', 0, -.27, .48);
    [-1, 1].forEach(function (s) { var a = P[s < 0 ? 'armL' : 'armR'] = grp(g, s * .5, 2, 0); put(a, ball(.17), o.sleeve || o.robe || o.shirt); put(a, tube(.15, .12, .5), o.sleeve || o.robe || o.shirt, 0, -.27, 0);
      var f = grp(a, 0, -.52, 0); a.fore = f; put(f, tube(.11, .09, .45), o.bare ? skin : (o.sleeve || o.robe || o.shirt), 0, -.2, 0); put(f, ball(.13), skin, 0, -.48, 0); a.hand = grp(f, 0, -.5, 0); a.rotation.z = s * .16; });
    return P;
  }
  function talk(P, t, on) { P.mouth.scale.set(1.1, on ? .35 + Math.abs(Math.sin(t * 11)) * .9 : .22, .5); P.eyes.forEach(function (e) { e.scale.y = Math.sin(t * 1.7) > .985 ? .1 : 1; }); }

  /* ---------- the seven scenes: each returns tick(time, line number, time in this line) ---------- */
  var MAKE = {
    emperor: function (s) {
      var gold = M('#e3b23c', { metalness: .55, roughness: .35 }), stone = '#d8d2c4';
      [-2.7, 2.7].forEach(function (x) { put(s, tube(.36, .4, 3.7), stone, x, 1.95, -1.4); for (var i = 0; i < 10; i++) put(s, tube(.05, .05, 3.6, 6), '#b9b2a2', x + Math.cos(i / 10 * TAU) * .37, 1.95, -1.4 + Math.sin(i / 10 * TAU) * .37); put(s, box(1.1, .25, 1.1), stone, x, .12, -1.4); put(s, box(1.1, .25, 1.1), stone, x, 3.9, -1.4); });
      put(s, tube(1.15, 1.3, .3, 40), stone, 0, .1, 0);
      var P = person(s, { robe: '#f6f1e6', skin: '#d9a37c', hair: '#3b2a1e', bare: 1 }); P.g.position.y = .25;
      var sash = put(P.g, ring(.62, .13), '#7a2f9e', 0, 1.45, 0, 1.25, .5, 0); sash.scale.set(.95, 1.1, 1.6); put(P.g, turned([[.56, 0], [.6, .1], [.79, 1.15], [.75, 1.18]]), '#7a2f9e', 0, .05, -.12).scale.set(1, 1, 1);
      for (var i = 0; i < 16; i++) { var a = i / 16 * TAU; put(P.head, ball(.17), '#3b2a1e', Math.cos(a) * .47, .36 + (Math.sin(a) < 0 ? -.1 : .06), Math.sin(a) * .42 - .04); } put(P.head, ball(.5), '#3b2a1e', 0, .2, -.1).scale.set(1, .9, .9);
      for (i = 0; i < 18; i++) { a = i / 18 * TAU + .17; if (Math.abs(a - Math.PI / 2) < .18) continue; var leaf = put(P.head, ball(.13), gold, Math.cos(a) * .6, .36, Math.sin(a) * .56, 0, -a, .7); leaf.scale.set(.45, 1.15, .3); }
      var sc = grp(P.armL.hand, 0, 0, .1); put(sc, box(.8, 1.05, .03), '#f3e2b3', 0, -.35, .1); [.2, -.9].forEach(function (y) { put(sc, tube(.07, .07, 1), '#8a5a2b', 0, y, .1, 0, 0, Math.PI / 2); }); for (i = 0; i < 5; i++) put(sc, box(.55, .03, .01), '#7d6a45', 0, 0 - i * .15, .125);
      P.armL.rotation.set(-1.1, 0, -.25); P.armL.fore.rotation.x = -.35; sc.rotation.x = 1.3;
      var flakes = []; for (i = 0; i < 26; i++) flakes.push(put(s, ball(.05), '#ffffff', (Math.random() - .5) * 7, Math.random() * 5, (Math.random() - .5) * 2.5 + .4));
      return function (t, n) { talk(P, t, 1); P.armR.rotation.set(-.25, 0, 2.45 + Math.sin(t * 2.2) * .16); P.head.rotation.y = Math.sin(t * .9) * .25; P.head.rotation.x = -.08;
        flakes.forEach(function (f, i) { f.visible = n === 1; f.position.y -= .018; f.position.x += Math.sin(t + i) * .004; if (f.position.y < 0) f.position.y = 4.8; }); if (n === 1) P.g.position.x = Math.sin(t * 34) * .018; };
    },
    detective: function (s) {
      var coat = '#a98455', hat = '#7c6039', P = person(s, { robe: coat, skin: '#8f5f42', hair: '#1d1512', brow: .25 });
      put(P.g, ring(.56, .06), '#5b4427', 0, 1.35, 0, Math.PI / 2); put(P.g, box(.2, .17, .05), '#d9b24c', 0, 1.35, .58);
      [-1, 1].forEach(function (k) { put(P.g, box(.32, .55, .05), '#8f6d42', k * .2, 1.9, .42, -.25, 0, k * .5); for (var i = 0; i < 3; i++) put(P.g, ball(.045), '#3c2c18', k * .14, .5 + i * .27, .69 - i * .05); });
      put(P.head, new T.SphereGeometry(.64, 26, 14, 0, TAU, 0, Math.PI / 2), hat, 0, .24, 0).scale.y = .85; [1, -1].forEach(function (k) { put(P.head, tube(.36, .36, .05), hat, 0, .27, k * .52, k * .2).scale.z = .9; put(P.head, ball(.2), hat, k * .5, .5, 0).scale.set(.4, 1.1, .8); }); put(P.head, ball(.08), hat, 0, .8, 0);
      var g = grp(P.armR.hand, 0, -.05, .05); put(g, tube(.055, .06, .55), '#3a2a1a', 0, -.2, 0); put(g, ring(.38, .055), M('#c9ccd3', { metalness: .7, roughness: .3 }), 0, -.84, 0); put(g, tube(.36, .36, .02, 30), M('#a9dcff', { transparent: true, opacity: .35 }), 0, -.84, 0, Math.PI / 2);
      var steps = []; for (var i = 0; i < 7; i++) { var f = put(s, ball(.15), '#5f86c9', -3.2 + i * .95, .02, .9 + (i % 2) * .4); f.scale.set(1.6, .12, .8); steps.push(f); }
      var q = []; [-2.6, 2.6].forEach(function (x, i) { var h = grp(s, x, 2.7, -.8); put(h, ring(.34, .1, Math.PI * 1.45), '#7fb2ff', 0, .35, 0, 0, 0, -.95); put(h, tube(.1, .1, .32), '#7fb2ff', .02, -.12, 0); put(h, ball(.12), '#7fb2ff', .02, -.5, 0); q.push(h); });
      return function (t, n, u) { talk(P, t, 1); P.g.position.x = Math.sin(t * .7) * .7; P.g.rotation.x = .1; P.head.rotation.y = Math.sin(t * 1.4) * .55; P.armR.rotation.set(-1.75 + Math.sin(t * 1.4) * .15, 0, -.45 + Math.sin(t * .8) * .25); P.armR.fore.rotation.x = -.7; g.rotation.x = 2.55; P.armL.rotation.z = -.5; P.armL.fore.rotation.z = 1.6;
        steps.forEach(function (f, i) { f.visible = u * 3 > i; }); q.forEach(function (h, i) { h.position.y = 2.7 + Math.sin(t * 2 + i * 2) * .15; h.rotation.y = Math.sin(t + i) * .5; }); };
    },
    soldier: function (s) {
      var st = M('#b9c0c9', { metalness: .75, roughness: .32 }), red = '#b5332e', P = person(s, { shirt: red, legs: '#c08a63', skin: '#c08a63', shoes: '#6b4526', bare: 1, x: -1.1, brow: -.35 });
      put(P.g, turned([[.44, 1.05], [.56, 1.25], [.6, 1.8], [.5, 2.12], [.26, 2.24]]), st).scale.z = .86; for (var i = 0; i < 14; i++) { var a = i / 14 * TAU; put(P.g, box(.17, .55, .05), i % 2 ? '#7a4a24' : red, Math.cos(a) * .47, .86, Math.sin(a) * .4, 0, Math.PI / 2 - a); }
      put(P.g, box(1.05, 2, .06), red, 0, 1.2, -.5, .1); put(P.head, new T.SphereGeometry(.67, 28, 18, 0, TAU, 0, Math.PI * .52), st, 0, .12, -.02); [-1, 1].forEach(function (k) { put(P.head, box(.1, .55, .4), st, k * .57, -.15, .16, 0, k * -.2); }); put(P.head, tube(.69, .69, .07, 30), st, 0, .24, 0);
      for (i = 0; i < 15; i++) { a = -.35 + i / 14 * 2.5; put(P.head, box(.15, .5, .17), '#e0453d', 0, .15 + Math.sin(a + .35) * .82, Math.cos(a + .35) * .8, Math.PI / 2 - (a + .35)); }
      var sh = grp(P.armL.hand, -.12, .25, .2); put(sh, box(.95, 1.5, .1), red); put(sh, box(1.03, .09, .13), '#e3b23c', 0, .74, 0); put(sh, box(1.03, .09, .13), '#e3b23c', 0, -.74, 0); put(sh, ball(.2), '#e3b23c', 0, 0, .06); P.armL.rotation.set(-.55, 0, -.35);
      put(s, box(.16, 3.5, .3), '#6b4a2e', 1.35, 1.75, -.3); put(s, box(.16, 3.5, .3), '#6b4a2e', 3.05, 1.75, -.3); put(s, box(1.9, .18, .3), '#6b4a2e', 2.2, 3.55, -.3); put(s, box(1.6, 3.4, .04), '#24344a', 2.2, 1.7, -.42);
      var door = grp(s, 1.45, 0, -.25); put(door, box(1.52, 3.35, .1), '#a8703f', .78, 1.72, 0); [.95, 2.45].forEach(function (y) { put(door, box(1.05, 1.1, .05), '#8e5b31', .78, y, .05); }); put(door, ball(.09), '#e3b23c', 1.38, 1.65, .12);
      return function (t, n, u) { talk(P, t, 1); P.head.rotation.y = .3; P.armR.rotation.set(-.15, 0, 1.5 + Math.sin(t * 5) * .06); P.armR.fore.rotation.z = .05; var w = n ? 1 : Math.min(1, Math.max(0, u - 1.1) * 2.2); door.rotation.y = -1.75 * (1 - w * w); P.g.position.y = Math.abs(Math.sin(t * 5)) * .03; };
    },
    coach: function (s) {
      var gr = '#2f8f5b', P = person(s, { shirt: gr, legs: '#26704a', skin: '#7a4b32', hair: '#17110e', shoes: '#f4f4f4', brow: -.2 });
      [-1, 1].forEach(function (k) { put(P.g, box(.05, 1.1, .05), '#ffffff', k * .47, 1.55, .12, 0, 0, k * -.06); }); put(P.head, new T.SphereGeometry(.62, 26, 14, 0, TAU, 0, Math.PI / 2), gr, 0, .18, 0); put(P.head, tube(.42, .42, .05), gr, 0, .22, .5, .12); put(P.head, ball(.07), '#ffffff', 0, .8, 0);
      for (var i = 0; i < 12; i++) { var a = Math.PI + i / 11 * Math.PI; put(P.head, ball(.14), '#17110e', Math.cos(a) * .55, .06, Math.sin(a) * .5); }
      put(P.g, ring(.32, .025), '#f2c94c', 0, 2.02, .1, 1.15); put(P.g, tube(.09, .09, .16), '#f2c94c', 0, 1.68, .5, 0, 0, Math.PI / 2);
      var m = grp(P.armR.hand, 0, 0, .1); put(m, new T.CylinderGeometry(.42, .12, .75, 26, 1, true), M('#f5f5f5', { side: T.DoubleSide }), 0, 0, .3, Math.PI / 2); put(m, ring(.42, .05), '#e0453d', 0, 0, .68);
      var waves = [0, 1, 2].map(function () { return put(s, ring(.5, .035), M('#ffe08a', { transparent: true, opacity: .8 }), 0, 2.5, 1); });
      var sun = grp(s, 2.9, 3.6, -1.6); put(sun, ball(.55), M('#ffd45a', { emissive: '#7a5200' })); for (i = 0; i < 10; i++) { a = i / 10 * TAU; put(sun, box(.42, .1, .1), M('#ffd45a', { emissive: '#7a5200' }), Math.cos(a) * .92, Math.sin(a) * .92, 0, 0, 0, a); }
      var conf = []; for (i = 0; i < 40; i++) conf.push(put(s, box(.1, .1, .02), ['#ff8a7a', '#7fb2ff', '#ffd45a', '#6fd39a'][i % 4], (Math.random() - .5) * 7.5, Math.random() * 5, (Math.random() - .5) * 3));
      return function (t, n) { talk(P, t, 1); var j = Math.abs(Math.sin(t * 4.2)); P.g.position.y = j * .38; P.legL.rotation.x = -j * .5; P.legR.rotation.x = j * .4; P.armL.rotation.z = -2.5 + Math.sin(t * 8.4) * .3; P.g.rotation.y = .5; P.armR.rotation.set(-1.45, 0, .1); P.armR.fore.rotation.set(-.55, 0, -.3); m.rotation.set(1.95, .1, 0); P.head.rotation.x = -.06;
        waves.forEach(function (w, i) { var u = (t * 1.1 + i / 3) % 1; w.position.set(.15, 2.45 + P.g.position.y, 1.4 + u * 2); w.scale.setScalar(.7 + u * 1.5); w.material.opacity = .7 * (1 - u); });
        sun.rotation.z = t * .5; sun.scale.setScalar(n === 1 ? 1.15 : .8); conf.forEach(function (c, i) { c.visible = n !== 1; c.position.y -= .03; c.rotation.x = t * 3 + i; c.rotation.y = t * 2 + i; if (c.position.y < 0) c.position.y = 5; }); };
    },
    cat: function (s) {
      var wood = '#a8703f'; put(s, box(2, .12, 1.3), wood, -1.1, 1.35, 0); [-1.95, -.25].forEach(function (x) { [-.5, .5].forEach(function (z) { put(s, box(.13, 1.3, .13), '#8e5b31', x, .65, z); }); });
      var card = '#c99a62', bx = 1.95; put(s, box(1.35, .06, 1.1), card, bx, .03, 0); put(s, box(1.35, .85, .05), card, bx, .43, .55); put(s, box(1.35, .85, .05), '#b38652', bx, .43, -.55); [-1, 1].forEach(function (k) { put(s, box(.05, .85, 1.1), '#b98b56', bx + k * .67, .43, 0); put(s, box(.45, .04, 1.1), card, bx + k * .85, .92, 0, 0, 0, k * -.5); });
      var c = grp(s), fur = '#e39a4a', b = put(c, ball(.36), fur, 0, .42, -.15); b.scale.set(.85, .95, 1.25); put(c, ball(.24), '#f8e6cf', 0, .38, .2).scale.set(.8, 1, .7);
      var h = grp(c, 0, .88, .3); put(h, ball(.33), fur); [-1, 1].forEach(function (k) { put(h, new T.ConeGeometry(.13, .26, 14), fur, k * .19, .32, 0, 0, 0, k * -.2); put(h, new T.ConeGeometry(.07, .15, 12), '#f2b8a0', k * .19, .31, .06, 0, 0, k * -.2); put(h, ball(.075), '#d9f0a8', k * .13, .05, .28); put(h, ball(.042), '#14201a', k * .13, .05, .34); for (var i = -1; i < 2; i++) put(h, box(.3, .008, .008), '#ffffff', k * .28, -.08 + i * .05, .28, 0, k * -.3, k * i * .2);
        put(c, tube(.075, .08, .4), fur, k * .15, .18, .2); put(c, ball(.1), '#f8e6cf', k * .15, .06, .24); put(c, ball(.13), fur, k * .24, .1, -.3); }); put(h, ball(.045), '#c9625a', 0, -.05, .34);
      var tail = grp(c, 0, .35, -.52); put(tail, ring(.32, .065, Math.PI), fur, 0, .3, 0, 0, Math.PI / 2, Math.PI / 2);
      var ck = grp(s, .45, 3.45, -.6); put(ck, tube(.62, .62, .1, 36), '#f5f0e2', 0, 0, 0, Math.PI / 2); put(ck, ring(.62, .06), '#ff8a7a'); var hand = grp(ck, 0, 0, .08), hr = grp(ck, 0, 0, .1); put(hand, box(.05, .48, .02), '#22303f', 0, .22, 0); put(hr, box(.07, .32, .02), '#22303f', 0, .14, 0);
      var bowl = put(s, turned([[0, 0], [.2, 0], [.3, .16], [.26, .17], [.18, .05], [0, .05]]), BLUE, -.4, 1.41, .25);
      var spot = [[-1.1, 1.41, 0], [-1.1, 0, .1], [bx, .1, 0], [bx, .12, -1.05], [.55, 0, .25], [0, 0, 0], [-1.25, 1.41, 0]], at = null;
      return function (t, n, u) { var p = spot[n]; c.rotation.y = n === 5 ? Math.PI / 2 : .2 + Math.sin(t * .8) * .15; ck.visible = n === 6; bowl.visible = n === 6; hand.rotation.z = -t * 2.5; hr.rotation.z = -t * .25;
        if (n === 5) { var k = (u % 1.8) / 1.8; c.position.set(-3.1 + k * 3.9, Math.sin(k * Math.PI) * 2.15, 0); c.rotation.x = 0; at = null; } else if (!at) at = c.position.clone().set(p[0], p[1], p[2]);
        if (n !== 5) { at.set(p[0], p[1], p[2]); if (n === 3 && c.position.z > -1) at.z = p[2]; c.position.lerp(at, .12); if (n === 0 && u < .1) c.position.copy(at); }
        tail.rotation.x = Math.sin(t * 2.4) * .35; h.rotation.z = Math.sin(t * 1.3) * .12; h.rotation.x = n === 6 ? .1 : 0; };
    },
    junction: function (s) {
      s.rotation.x = .16; put(s, box(12, .1, 7), '#3f6b4c', 0, -.08, -.3); var road = '#4a4e57'; put(s, box(12, .06, 1.7), road, 0, 0, 0); put(s, box(1.9, .062, 7), road, 0, 0, -.3); for (var i = -5; i < 6; i++) { if (Math.abs(i) > 1) put(s, box(.5, .02, .08), '#f2e9c9', i * 1.05, .045, 0); if (Math.abs(i) > 1 && i < 4) put(s, box(.08, .02, .45), '#f2e9c9', 0, .045, i * .8); }
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (k) { put(s, ring(.45, .07, Math.PI / 2), '#3f7be0', k[0] * 1.4, .06, k[1] * 1.3, -Math.PI / 2, 0, k[0] > 0 ? (k[1] > 0 ? Math.PI / 2 : Math.PI) : (k[1] > 0 ? 0 : -Math.PI / 2)); });
      function car(c) { var g = grp(s, 0, .1, .12); put(g, box(1.5, .4, .8), c, 0, .33, 0); put(g, box(.85, .36, .7), '#dfeaf5', -.05, .68, 0); put(g, box(.9, .07, .74), c, -.05, .88, 0); [-.45, .45].forEach(function (x) { [-.4, .4].forEach(function (z) { put(g, tube(.19, .19, .12), '#1d1f24', x, .16, z, Math.PI / 2); }); }); return g; }
      var A = car('#e0453d'), B = car('#2f9e62'), post = grp(s, 0, 0, -.9); put(post, tube(.06, .06, 1.9), '#c9ccd3', 0, .95, 0);
      var cv = document.createElement('canvas'); cv.width = 512; cv.height = 192; var tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; var sign = put(post, new T.PlaneGeometry(2.7, 1), new T.MeshBasicMaterial({ map: tx, toneMapped: false }), 0, 2.2, .05); var last = -1;
      var link = put(s, tube(.09, .09, 1.6), '#3f7be0', 0, .5, .12, 0, 0, Math.PI / 2);
      return function (t, n, u) { if (n !== last) { last = n; var g = cv.getContext('2d'); g.fillStyle = '#2459b8'; g.fillRect(0, 0, 512, 192); g.strokeStyle = '#fff'; g.lineWidth = 12; g.strokeRect(12, 12, 488, 168); g.fillStyle = '#fff'; g.font = '800 104px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['BUT', 'AND', 'SO', 'BECAUSE', 'OR'][n], 256, 102, 460); tx.needsUpdate = true; }
        var k = Math.min(1, u / 1.5), e = 1 - Math.pow(1 - k, 3); A.position.x = -5.6 + e * 4.1; B.position.x = 5.6 - e * 4.1; link.scale.y = k < 1 ? .001 : Math.min(1, (u - 1.5) * 3); sign.scale.setScalar(k < 1 ? .8 : 1 + Math.max(0, .25 - (u - 1.5)) * .8); };
    },
    wedding: function (s) {
      var i, a; [-1.05, 2.9].forEach(function (x) { put(s, tube(.1, .1, 3.3), '#e9e2d2', x, 1.65, -1.5); }); put(s, ring(1.975, .1, Math.PI), '#e9e2d2', .925, 3.2, -1.5).scale.y = .55; for (i = 0; i < 15; i++) { a = i / 14 * Math.PI; put(s, ball(.17), ['#ff9d8f', '#fff3ea', '#9fc5a4'][i % 3], .925 + Math.cos(a) * 1.975, 3.2 + Math.sin(a) * 1.09, -1.4); }
      var pr = person(s, { robe: '#f7f4ec', skin: '#d9a37c', hair: '#c9c4ba', x: .925, z: -.9 }); put(pr.g, box(.16, 1.5, .05), '#e3b23c', -.2, 1.15, .62, -.13); put(pr.g, box(.16, 1.5, .05), '#e3b23c', .2, 1.15, .62, -.13); put(pr.head, new T.ConeGeometry(.5, .95, 4), '#f7f4ec', 0, .85, 0, 0, Math.PI / 4).scale.z = .6; put(pr.head, box(.09, .5, .05), '#e3b23c', 0, .72, .3, -.35); put(pr.head, box(.3, .09, .05), '#e3b23c', 0, .76, .31, -.35);
      var gm = person(s, { shirt: '#26304a', legs: '#1e2639', skin: '#8f5f42', hair: '#17110e', x: -.25, z: .1 }); put(gm.head, new T.SphereGeometry(.61, 24, 12, 0, TAU, 0, Math.PI / 2.1), '#17110e', 0, .1, -.05); put(gm.g, box(.24, .62, .05), '#ffffff', 0, 1.83, .4, -.14); put(gm.g, box(.24, .1, .07), '#e0453d', 0, 2.08, .4);
      var br = person(s, { robe: '#ffffff', skin: '#b97f5b', hair: '#4a2c1c', x: 2.1, z: .1, bare: 1 }); put(br.head, ball(.6), '#4a2c1c', 0, .12, -.14); put(br.head, turned([[.62, 0], [.66, -.3], [.85, -1.6], [.83, -1.6], [.6, 0]]), M('#ffffff', { transparent: true, opacity: .45, side: T.DoubleSide }), 0, .35, -.3); for (i = 0; i < 7; i++) put(br.armL.hand, ball(.11), ['#ff9d8f', '#fff3ea', '#ffd45a'][i % 3], Math.cos(i) * .13, Math.sin(i) * .13, .1); br.armL.rotation.set(-.9, 0, .25);
      gm.g.scale.setScalar(.86); br.g.scale.setScalar(.84); pr.g.scale.setScalar(.95);
      var ob = person(s, { shirt: '#3f9b6a', legs: '#33475f', skin: '#c98f6b', hair: '#5c3a22', x: -2.75, z: 1, brow: -.4 }); put(ob.head, ball(.57), '#5c3a22', 0, .14, -.1); ob.g.scale.setScalar(.92); put(s, box(1.7, .5, .12), '#8e5b31', -2.75, .75, 1.7); put(s, box(1.9, .1, .3), '#a8703f', -2.75, 1.03, 1.7);
      return function (t, n, u) { var w = Math.min(1, u * 3); ob.g.rotation.y = .6; gm.g.rotation.y = -.75 * w; br.g.rotation.y = -.7 * w; talk(ob, t, n === 0); talk(pr, t, n === 1); talk(br, t, n === 2); talk(gm, t, false);
        ob.g.position.y = n === 0 ? Math.abs(Math.sin(t * 5)) * .35 : 0; ob.armR.rotation.z = n === 0 ? 2.5 + Math.sin(t * 9) * .2 : .3; ob.armL.rotation.z = n === 0 ? -2.3 : -.2;
        [pr].forEach(function (p) { p.armL.rotation.z = n === 1 ? -2.4 : -.3; p.armR.rotation.z = n === 1 ? 2.4 : .3; p.head.rotation.y = -.5; p.eyes.forEach(function (e) { e.scale.setScalar(n === 1 ? .7 : 1); }); p.mouth.scale.y = n === 1 ? 1.2 : p.mouth.scale.y; });
        br.armR.rotation.z = n === 2 ? 2.2 : .3; br.head.rotation.z = n === 2 ? Math.sin(t * 6) * .12 : 0; };
    }
  };
  var CAM = { emperor: [0, 2.5, 9.6, 2.15], detective: [0, 2.4, 9.2, 1.95], soldier: [.6, 2.3, 9.4, 1.9], coach: [0, 2.3, 9.8, 2.05], cat: [.2, 3, 9, 1.6], junction: [0, 4.2, 9.4, .95], wedding: [0, 2.7, 10, 1.9] };

  function load(ok, no) { if (window.THREE) return ok(); var s = document.createElement('script'); s.src = '../circuit/vendor/three.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }
  function dots(n, i) { var h = ''; for (var k = 0; k < n; k++) h += '<i' + (k === i ? ' class="on"' : '') + '></i>'; return h; }
  var css = document.createElement('style');
  css.textContent = '.stage{position:relative;width:100%;height:min(268px,calc(100vh - 362px));min-height:190px;border-radius:18px;overflow:hidden;border:1px solid var(--line);background:linear-gradient(#22304a,#131a28 70%);flex:none}.stage canvas{display:block;width:100%;height:100%}.sayit{position:absolute;left:10px;right:10px;top:8px;margin:auto;width:fit-content;max-width:calc(100% - 20px);background:rgba(250,248,242,.96);color:#1a2230;border-radius:16px;padding:7px 16px;font-size:23px;font-weight:800;text-align:center;line-height:1.25}.sayit em{font-style:normal;color:#d0342c;font-size:1.35em;line-height:.7}.sayit b{color:#1d56c4}' +
    '.role{font-size:20px;line-height:1.3;min-height:52px}.role b{font-size:23px}.sdots{display:inline-flex;gap:6px;margin-left:10px}.sdots i{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.25)}.sdots i.on{background:#fff}' +
    '.board{position:relative;width:100%;height:min(268px,calc(100vh - 362px));min-height:190px;border-radius:18px;overflow:hidden;background:#b9b7b1;border:1px solid var(--line);flex:none}.board img{position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;transition:transform .8s ease}' +
    '.jobs{display:flex;flex-wrap:wrap;gap:8px 9px;justify-content:center;font-size:29px;font-weight:800;padding:18px 6px;min-height:170px;align-content:center;border:1px solid var(--line);border-radius:18px}.jobs span{padding:4px 9px;border-radius:12px;border:3px solid transparent;opacity:.45;transition:.3s}.jobs .on{opacity:1;transform:scale(1.14)}.jobs .to{opacity:1;border-style:dashed}';
  document.head.appendChild(css);
  var NEXT = function (t) { return '<button class="big" data-nav id="anNext">' + t + '</button>'; };

  /* one step after another, on its own or with the Next button */
  function stepper(root, n, draw, ms) { var i = 0, id = 0, b = root.querySelector('#anNext'); function go(k) { i = (k + n) % n; draw(i); clearTimeout(id); if (!still) id = setTimeout(function () { go(i + 1); }, ms); } b.addEventListener('click', function () { go(i + 1); }); go(0); return function () { clearTimeout(id); }; }

  var A = window.HESI_ANIM = {};
  A.act = {
    html: function (p) { var one = SETS[p.part].length < 2; return '<div class="stage"><canvas></canvas><div class="sayit"></div></div><div class="role"></div>' + NEXT(one ? 'Next example ▸' : 'Next ▸'); },
    run: function (root, p) {
      var set = SETS[p.part], w = 0, n = 0, t0 = 0, dead = false, raf = 0, R, sc, cam, tick, stage = root.querySelector('.stage'), cv = stage.querySelector('canvas'), say = root.querySelector('.sayit'), role = root.querySelector('.role'), now = 0, drag = null, yaw = 0;
      function words() { var c = CAST[set[w]], s = c.say[n]; say.innerHTML = s.replace(/([.?!])$/, '<em>$1</em>'); role.innerHTML = '<b style="color:' + c.c + '">' + c.n + '</b>' + (set.length > 1 ? '<span class="sdots">' + dots(set.length, w) + '</span>' : '') + '<br>' + (c.tag && c.tag[n] ? c.tag[n] : c.r); }
      function clear() { if (sc) sc.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); for (var k in mats) mats[k].dispose(); }
      function scene() { if (!R) return; clear(); mats = {}; sc = new T.Scene(); sc.add(new T.HemisphereLight('#dfe9ff', '#4a4136', .85)); var k = new T.DirectionalLight('#fff3df', 1.35); k.position.set(4, 7, 7); sc.add(k); k = new T.DirectionalLight('#8fb4ff', .55); k.position.set(-6, 4, -4); sc.add(k);
        var g = new T.Group(); sc.add(g); if (set[w] !== 'junction') { var f = new T.Mesh(new T.CircleGeometry(5.2, 48), M('#2c3a55')); f.rotation.x = -Math.PI / 2; f.position.y = -.05; g.add(f); } sc.hold = g; tick = MAKE[set[w]](g); var c = CAM[set[w]]; cam.position.set(c[0], c[1] + .5, c[2] + 1.3); cam.lookAt(c[0], c[3] + .5, 0); }
      function pick(a, b) { if (a !== w || !sc) { w = a; scene(); } n = b; t0 = now; words(); }
      function next() { if (set.length > 1) pick((w + 1) % set.length, 0); else pick(w, (n + 1) % CAST[set[w]].say.length); }
      function frame(ms) { if (dead) return; raf = requestAnimationFrame(frame); now = ms / 1000; var W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv._w !== W || cv._h !== H) { cv._w = W; cv._h = H; R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
        if (!t0) t0 = now; var u = now - t0; if (u > 3.8 && !still) { n = (n + 1) % CAST[set[w]].say.length; t0 = now; u = 0; words(); }
        sc.hold.rotation.y = yaw + (drag || still ? 0 : Math.sin(now * .5) * .16); if (!drag) yaw *= .97; tick(still ? .6 : now, n, still ? 3 : u); R.render(sc, cam); }
      function fail() { if (dead) return; cv.remove(); stage.style.background = '#b9b7b1 center/contain no-repeat url(img/board-' + (p.part === 'types' ? 'types' : 'joiners') + '.jpg)'; }
      root.querySelector('#anNext').addEventListener('click', next); words();
      cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: yaw }; }); var mv = function (e) { if (drag) yaw = drag.y + (e.clientX - drag.x) * .01; }, up = function () { drag = null; }; addEventListener('pointermove', mv); addEventListener('pointerup', up);
      load(function () { if (dead) return; T = window.THREE; mats = {}; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return fail(); }
        R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; cam = new T.PerspectiveCamera(32, 2, .1, 60); scene(); t0 = 0; raf = requestAnimationFrame(frame); }, fail);
      return function () { dead = true; cancelAnimationFrame(raf); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (R) { clear(); R.dispose(); R.forceContextLoss(); } };
    }
  };

  var BOARD = {
    words: { w: 1240, h: 720, s: [[50, 25, 750, 125, 'Noun', 'Person, place or thing: nurse, Dallas, chart'], [40, 135, 1195, 120, 'Pronoun', 'Replaces a noun: she, her, he, his, hers'], [40, 245, 770, 125, 'Adjective', 'Describes a noun: the <u>tired</u> nurse'], [60, 475, 930, 125, 'Verb', 'An action word or a state of being: run, is'], [50, 595, 610, 125, 'Adverb', 'Describes a verb: walks <u>slowly</u>']] },
    joiners: { w: 965, h: 1125, s: [[20, 0, 770, 280, 'Preposition', 'Think POSITION: in, on, under, before, after'], [10, 305, 680, 500, 'Conjunction', 'Think JUNCTION: and, but, or, so, because'], [0, 810, 965, 315, 'Interjection', 'A sudden, quick burst of emotion: Hey! Wow! Ouch!']] },
    types: { w: 1200, h: 1025, s: [[10, 0, 1170, 180, 'Declarative', 'Makes a statement or fact: “The room is cold.”'], [10, 165, 1170, 225, 'Interrogative', 'Asks a question: “Did the patient eat?”'], [20, 355, 1090, 320, 'Imperative', 'Gives a command or request: “Please close the door.”'], [0, 700, 890, 325, 'Exclamatory', 'Expresses strong emotion: “What a beautiful day!”']] }
  };
  A.board = {
    html: function (p) { return '<div class="board"><img src="img/board-' + p.part + '.jpg" alt="Your whiteboard"></div><div class="role"></div>' + NEXT('Next line ▸'); },
    run: function (root, p) { var B = BOARD[p.part], box = root.querySelector('.board'), im = box.querySelector('img'), role = root.querySelector('.role'); im.style.width = B.w + 'px'; im.style.height = B.h + 'px';
      return stepper(root, B.s.length + 1, function (i) { var W = box.clientWidth, H = box.clientHeight, r = i ? B.s[i - 1] : [0, 0, B.w, B.h, 'Your whiteboard', 'Watch it zoom in, one line at a time.'], k = Math.min(W / r[2], H / r[3], 1.1); im.style.transform = 'translate(' + (W / 2 - (r[0] + r[2] / 2) * k) + 'px,' + (H / 2 - (r[1] + r[3] / 2) * k) + 'px) scale(' + k + ')'; role.innerHTML = '<b style="color:' + IVORY + '">' + r[4] + '</b><br>' + r[5]; }, 4200); }
  };

  var JOB = [['Wow,', 'Interjection', GREEN, 'a burst of emotion'], ['she', 'Pronoun', LILAC, 'stands in for a name'], ['quickly', 'Adverb', '#ffb46b', 'tells HOW she gave', 3], ['gave', 'Verb', RED, 'the action'], ['the'], ['tired', 'Adjective', IVORY, 'tells WHICH nurse', 6], ['nurse', 'Noun', BLUE, 'a person'], ['coffee', 'Noun', BLUE, 'a thing'], ['and', 'Conjunction', '#8fd8e8', 'joins coffee and toast', 7, 9], ['toast', 'Noun', BLUE, 'a thing'], ['at', 'Preposition', '#ff9d8f', 'position in time: at dawn', 10 + 1], ['dawn.', 'Noun', BLUE, 'a time']];
  A.jobs = {
    html: function () { return '<div class="jobs">' + JOB.map(function (j) { return '<span>' + j[0] + '</span>'; }).join('') + '</div><div class="role"></div>' + NEXT('Next word ▸'); },
    run: function (root) { var S = root.querySelectorAll('.jobs span'), role = root.querySelector('.role'), on = JOB.map(function (j, i) { return i; }).filter(function (i) { return JOB[i][1]; });
      return stepper(root, on.length, function (k) { var i = on[k], j = JOB[i]; S.forEach(function (s, x) { var to = j.slice(4).indexOf(x) >= 0; s.className = x === i ? 'on' : to ? 'to' : ''; s.style.color = x === i ? j[2] : ''; s.style.borderColor = x === i || to ? j[2] : ''; }); role.innerHTML = '<b style="color:' + j[2] + '">' + j[1] + '</b><br>' + j[0].replace(/[,.]/, '') + ': ' + j[3]; }, 3000); }
  };
})();
