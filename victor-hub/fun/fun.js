/* Fun: one small 3D stage shared by math and HESI. A cast of characters, a story player, a buddy that reacts, and parties.
   One WebGL canvas moves to wherever it is needed, so it stays light. If 3D is not available, pages simply show without it. */
(function () {
  'use strict';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search), TAU = Math.PI * 2, T, mats = {}, R = null, cv, job = null, tok = 0, off = false;
  var ROOT = (document.currentScript && document.currentScript.src || '').replace(/fun\/fun\.js.*$/, '');
  var C = { s: '#5aa8f0', c: '#ffb23e', a: '#63d68b', t: '#b79bf5', b: '#ff8a7a', w: '#f4f4f5' };

  /* ---------- building blocks ---------- */
  function M(c, o) { var k = c + JSON.stringify(o || 0); return mats[k] || (mats[k] = new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c).convertSRGBToLinear(), roughness: .72 }, o))); }
  function put(p, g, m, x, y, z, rx, ry, rz) { var o = new T.Mesh(g, typeof m === 'string' ? M(m) : m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); p.add(o); return o; }
  function grp(p, x, y, z) { var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); p.add(g); return g; }
  function ball(r) { return new T.SphereGeometry(r, 20, 14); }
  function tube(a, b, h, n) { return new T.CylinderGeometry(a, b, h, n || 20); }
  function box(w, h, d) { return new T.BoxGeometry(w, h, d); }
  function ring(r, t, arc) { return new T.TorusGeometry(r, t, 8, 36, arc || TAU); }
  function cone(r, h, n) { return new T.ConeGeometry(r, h, n || 18); }
  function dome(r) { return new T.SphereGeometry(r, 24, 12, 0, TAU, 0, Math.PI / 2); }
  function turned(pts) { return new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), 26); }
  function glow(c) { return M(c, { emissive: c, emissiveIntensity: .35 }); }
  /* a straight stick between two points; .to() moves it */
  function stick(p, x1, y1, x2, y2, r, c, z) { var o = put(p, tube(1, 1, 1, 10), typeof c === 'string' ? glow(c) : c); o.r = r; o.to = function (a, b, d, e, f) { var L = Math.hypot(d - a, e - b) || .001; o.position.set((a + d) / 2, (b + e) / 2, f === undefined ? (z || 0) : f); o.rotation.z = Math.atan2(e - b, d - a) - Math.PI / 2; o.scale.set(o.r, L, o.r); return o; }; return o.to(x1, y1, x2, y2); }
  function arrow(p, x1, y1, x2, y2, c, z) { var g = grp(p), l = stick(g, 0, 0, 1, 0, .07, c, z), h = put(g, cone(.2, .42), glow(c)); g.to = function (a, b, d, e) { var q = Math.atan2(e - b, d - a), k = .36; l.to(a, b, d - Math.cos(q) * k, e - Math.sin(q) * k); h.position.set(d - Math.cos(q) * .2, e - Math.sin(q) * .2, z || 0); h.rotation.z = q - Math.PI / 2; return g; }; return g.to(x1, y1, x2, y2); }
  function road(p, pts, r, c) { return put(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(function (q) { return new T.Vector3(q[0], q[1], q[2] || 0); })), pts.length * 6, r, 8), typeof c === 'string' ? M(c) : c); }
  function star(p, x, y, z, r, c) { var s = new T.Shape(); for (var i = 0; i < 10; i++) { var a = i / 10 * TAU + Math.PI / 2, q = i % 2 ? r * .45 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return put(p, new T.ExtrudeGeometry(s, { depth: r * .3, bevelEnabled: false }), glow(c || '#ffd45a'), x, y, z); }
  /* words and numbers that always face you */
  function label(p, text, x, y, z, h, c) {
    var k = document.createElement('canvas'), g = k.getContext('2d'), tx = new T.CanvasTexture(k), s = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false, toneMapped: false })), last;
    k.width = 1024; k.height = 128; tx.encoding = T.sRGBEncoding; s.renderOrder = 9; s.position.set(x, y, z || 0); s.scale.set((h || .7) * 8, h || .7, 1);
    s.set = function (t, col) { t = t == null ? '' : String(t); if (t + col === last) return s; last = t + col; g.clearRect(0, 0, 1024, 128); var f = 92; do { g.font = '800 ' + f + 'px "Segoe UI",system-ui,sans-serif'; f -= 6; } while (g.measureText(t).width > 760 && f > 24); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = 'rgba(8,12,22,.9)'; g.strokeText(t, 512, 68); g.fillStyle = col || c || '#fff'; g.fillText(t, 512, 68); tx.needsUpdate = true; return s; };
    p.add(s); return s.set(text);
  }
  function at(a, n) { return Array.isArray(a) ? a[Math.min(n, a.length - 1)] : a; }
  function ease(o, k, goal, f) { o[k] = o[k] === undefined ? goal : o[k] + (goal - o[k]) * (still ? 1 : f || .09); return o[k]; }

  /* ---------- people, feet at y = 0, about 3.5 tall ---------- */
  function person(p, o) {
    var g = grp(p, o.x, o.y, o.z), P = { g: g }, skin = o.skin || '#c98f6b';
    if (o.robe) put(g, turned([[0, 0], [.78, 0], [.72, .5], [.55, 1.4], [.5, 1.95], [.3, 2.25], [0, 2.3]]), o.robe);
    else {
      [-.2, .2].forEach(function (x, i) { var l = P[i ? 'legR' : 'legL'] = grp(g, x, 1, 0); put(l, tube(.17, .15, .95), o.legs || o.shirt, 0, -.45, 0); put(l, ball(.2), o.shoes || '#2b2b30', 0, -.9, .1).scale.set(1, .6, 1.5); });
      put(g, turned([[0, .85], [.4, .87], [.46, 1.2], [.52, 1.8], [.42, 2.12], [.2, 2.26], [0, 2.28]]), o.shirt).scale.z = .8;
    }
    var h = P.head = grp(g, 0, 2.85, 0); put(h, tube(.16, .18, .3), skin, 0, -.58, 0); put(h, ball(.58), skin).scale.set(.95, 1.05, .95);
    P.eyes = []; [-1, 1].forEach(function (s) { put(h, ball(.12), skin, s * .55, -.02, 0); put(h, ball(.13), '#ffffff', s * .21, .1, .47); P.eyes.push(put(h, ball(.065), '#1b1b20', s * .2, .1, .58)); put(h, box(.24, .05, .06), o.hair || '#2a1c14', s * .22, .32, .5, 0, 0, s * (o.brow || 0)); });
    put(h, ball(.09), skin, 0, -.06, .57); P.mouth = put(h, ball(.14), '#5a1a1e', 0, -.27, .48);
    [-1, 1].forEach(function (s) { var a = P[s < 0 ? 'armL' : 'armR'] = grp(g, s * .5, 2, 0), c = o.sleeve || o.robe || o.shirt; put(a, ball(.17), c); put(a, tube(.15, .12, .5), c, 0, -.27, 0); var f = a.fore = grp(a, 0, -.52, 0); put(f, tube(.11, .09, .45), o.bare ? skin : c, 0, -.2, 0); put(f, ball(.13), skin, 0, -.48, 0); a.hand = grp(f, 0, -.5, 0); a.rotation.z = s * .16; });
    if (o.k) g.scale.setScalar(o.k); P.base = g.position.y; return P;
  }
  function hairCap(P, c) { put(P.head, dome(.61), c, 0, .1, -.05, -.25); }
  function talk(P, t, on) { if (!P.mouth) return; P.mouth.scale.set(1.1, on ? .35 + Math.abs(Math.sin(t * 11)) * .9 : .25, .5); P.eyes.forEach(function (e) { e.scale.y = Math.sin(t * 1.7 + P.g.position.x) > .985 ? .1 : 1; }); }
  function walk(P, t, v) { var w = Math.sin(t * (v || 7)) * .55; if (P.legL) { P.legL.rotation.x = w; P.legR.rotation.x = -w; } if (P.armL) { P.armL.rotation.x = -w; P.armR.rotation.x = w; } if (P.legs) P.legs.forEach(function (l, i) { l.rotation.x = (i % 2 ? 1 : -1) * w; }); P.g.position.y = (P.base || 0) + Math.abs(Math.cos(t * (v || 7))) * .06; }

  var WHO = {
    emperor: function (p, o) { var P = person(p, Object.assign({ robe: '#f6f1e6', skin: '#d9a37c', hair: '#3b2a1e', bare: 1 }, o)); put(P.g, ring(.62, .12), '#7a2f9e', 0, 1.45, 0, 1.25, .5, 0).scale.set(.95, 1.1, 1.5); hairCap(P, '#3b2a1e'); for (var i = 0; i < 14; i++) { var a = i / 14 * TAU; if (Math.abs(a - Math.PI / 2) < .3) continue; put(P.head, ball(.13), M('#e3b23c', { metalness: .5, roughness: .35 }), Math.cos(a) * .6, .36, Math.sin(a) * .56, 0, -a, .7).scale.set(.45, 1.15, .3); } return P; },
    detective: function (p, o) { var P = person(p, Object.assign({ robe: '#a98455', skin: '#8f5f42', hair: '#1d1512', brow: .25 }, o)), h = '#7c6039'; put(P.g, ring(.56, .06), '#5b4427', 0, 1.35, 0, Math.PI / 2); put(P.head, dome(.64), h, 0, .24, 0).scale.y = .85; [1, -1].forEach(function (k) { put(P.head, tube(.36, .36, .05), h, 0, .27, k * .52, k * .2); }); return P; },
    soldier: function (p, o) { var st = M('#b9c0c9', { metalness: .7, roughness: .32 }), P = person(p, Object.assign({ shirt: '#b5332e', legs: '#c08a63', skin: '#c08a63', shoes: '#6b4526', bare: 1, brow: -.3 }, o)); put(P.g, turned([[.44, 1.05], [.56, 1.25], [.6, 1.8], [.5, 2.12], [.26, 2.24]]), st).scale.z = .86; put(P.head, new T.SphereGeometry(.67, 24, 14, 0, TAU, 0, Math.PI * .52), st, 0, .12, -.02); for (var i = 0; i < 11; i++) { var a = i / 10 * 2.4; put(P.head, box(.15, .5, .22), '#e0453d', 0, .15 + Math.sin(a) * .82, Math.cos(a) * .8, Math.PI / 2 - a); } return P; },
    coach: function (p, o) { var P = person(p, Object.assign({ shirt: '#2f8f5b', legs: '#26704a', skin: '#7a4b32', hair: '#17110e', shoes: '#f4f4f4' }, o)); put(P.head, dome(.62), '#2f8f5b', 0, .18, 0); put(P.head, tube(.42, .42, .05), '#2f8f5b', 0, .22, .5, .12); put(P.g, ring(.32, .025), '#f2c94c', 0, 2.02, .1, 1.15); put(P.g, tube(.09, .09, .16), '#f2c94c', 0, 1.68, .5, 0, 0, Math.PI / 2); return P; },
    chef: function (p, o) { var P = person(p, Object.assign({ shirt: '#f4f1ea', legs: '#3d4757', skin: '#e0b08e', hair: '#5c3a22' }, o)); put(P.head, tube(.46, .5, .4), '#ffffff', 0, .62, 0); [0, 1, 2, 3, 4].forEach(function (i) { put(P.head, ball(.3), '#ffffff', Math.cos(i * 1.257) * .28, .95, Math.sin(i * 1.257) * .28); }); put(P.g, box(.3, .12, .1), '#e0453d', 0, 2.2, .3); put(P.head, tube(.05, .02, .3), '#5c3a22', -.14, -.17, .56, 0, 0, 1.3); put(P.head, tube(.02, .05, .3), '#5c3a22', .14, -.17, .56, 0, 0, 1.85); return P; },
    pirate: function (p, o) { var P = person(p, Object.assign({ shirt: '#8c3130', legs: '#2c2f3a', skin: '#b97f5b', hair: '#1d1512', brow: -.2 }, o)); put(P.head, dome(.62), '#20222b', 0, .15, 0); [-1, 1].forEach(function (s) { put(P.head, tube(.62, .62, .06, 3), '#20222b', s * .3, .45, .1, Math.PI / 2, 0, 0).scale.set(1, 1, .6); }); put(P.head, ball(.1), '#ffffff', 0, .52, .52); put(P.head, tube(.15, .15, .05), '#111', .2, .1, .56, Math.PI / 2); put(P.head, ring(.6, .02), '#111', 0, .15, 0, 1.4, .25); put(P.g, box(.95, .13, .8), '#d9b24c', 0, 1, 0); return P; },
    firefighter: function (p, o) { var P = person(p, Object.assign({ shirt: '#d9a72b', legs: '#c2911f', skin: '#8f5f42', hair: '#17110e' }, o)); put(P.g, turned([[.47, 1.2], [.52, 1.22], [.55, 1.35], [.5, 1.37]]), '#f4f4e8').scale.z = .84; put(P.head, dome(.66), '#d0342c', 0, .15, 0); put(P.head, tube(.85, .85, .06), '#d0342c', 0, .17, -.08); put(P.head, box(.3, .34, .06), '#f2c94c', 0, .45, .56, -.35); return P; },
    wizard: function (p, o) { var P = person(p, Object.assign({ robe: '#3a4fa8', skin: '#e0b08e', hair: '#e9e9ee' }, o)); put(P.head, cone(.62, 1.5), '#3a4fa8', 0, 1.05, -.05, -.08); put(P.head, tube(.85, .85, .05), '#3a4fa8', 0, .33, 0); star(P.head, 0, .85, .42, .16); put(P.head, cone(.42, 1), '#eeeef2', 0, -.72, .3, Math.PI - .15).scale.z = .5; for (var i = 0; i < 5; i++) star(P.g, (i % 2 ? .3 : -.25), .3 + i * .33, .74 - i * .05, .1); var w = put(P.armR.hand, tube(.03, .04, .8), '#6b4526', 0, -.3, .1); star(w, 0, -.5, 0, .16); return P; },
    robot: function (p, o) { o = o || {}; var g = grp(p, o.x, o.y, o.z), P = { g: g, eyes: [] }, m = M('#9fb4c8', { metalness: .55, roughness: .4 }), d = '#4a5a70'; put(g, box(1, 1.2, .7), m, 0, 1.55, 0); put(g, box(.6, .45, .05), '#20303f', 0, 1.65, .37); P.lamp = put(g, ball(.1), glow('#63d68b'), 0, 1.65, .41); var h = P.head = grp(g, 0, 2.7, 0); put(h, box(.95, .75, .75), m); put(h, tube(.03, .03, .4), d, 0, .55, 0); put(h, ball(.12), glow('#ff8a7a'), 0, .8, 0); [-1, 1].forEach(function (s) { P.eyes.push(put(h, tube(.14, .14, .06), glow('#8fe3ff'), s * .22, .08, .38, Math.PI / 2)); }); P.mouth = put(h, box(.4, .16, .05), '#20303f', 0, -.2, .38);
      [-1, 1].forEach(function (s) { var a = P[s < 0 ? 'armL' : 'armR'] = grp(g, s * .62, 2, 0); put(a, ball(.15), d); put(a, tube(.09, .09, .5), m, 0, -.27, 0); var f = a.fore = grp(a, 0, -.52, 0); put(f, tube(.08, .08, .45), m, 0, -.2, 0); put(f, box(.24, .2, .2), d, 0, -.48, 0); a.hand = grp(f, 0, -.5, 0); a.rotation.z = s * .16; var l = P[s < 0 ? 'legL' : 'legR'] = grp(g, s * .28, .95, 0); put(l, tube(.11, .11, .75), d, 0, -.35, 0); put(l, box(.36, .22, .5), m, 0, -.83, .06); }); if (o.k) g.scale.setScalar(o.k); P.base = g.position.y; return P; },
    astronaut: function (p, o) { var P = person(p, Object.assign({ shirt: '#eef0f4', legs: '#e2e5ea', skin: '#8f5f42', hair: '#17110e', shoes: '#c9ccd3' }, o)); put(P.head, ball(.8), M('#bfe4ff', { transparent: true, opacity: .25, roughness: .1 })); put(P.head, ring(.55, .1), '#c9ccd3', 0, -.55, 0, Math.PI / 2); put(P.g, box(.8, 1, .4), '#c9ccd3', 0, 1.6, -.5); put(P.g, box(.4, .28, .05), '#5aa8f0', 0, 1.65, .43); return P; },
    queen: function (p, o) { var P = person(p, Object.assign({ robe: '#2f7d86', skin: '#7a4b32', hair: '#17110e', bare: 1 }, o)), gold = M('#e3b23c', { metalness: .55, roughness: .35 }); put(P.head, ball(.62), '#17110e', 0, .1, -.17); put(P.head, tube(.42, .38, .22, 18), gold, 0, .62, 0); for (var i = 0; i < 6; i++) put(P.head, cone(.1, .28, 4), gold, Math.cos(i / 6 * TAU) * .36, .84, Math.sin(i / 6 * TAU) * .36); put(P.g, ring(.36, .05), gold, 0, 2.12, .05, 1.3); return P; },
    nurse: function (p, o) { var P = person(p, Object.assign({ shirt: '#4f9fb8', legs: '#4f9fb8', skin: '#b97f5b', hair: '#2a1c14', shoes: '#ffffff' }, o)); hairCap(P, '#2a1c14'); put(P.head, ball(.26), '#2a1c14', 0, .62, -.3); put(P.g, ring(.3, .035), '#20303f', 0, 1.98, .16, .9); put(P.g, tube(.09, .09, .05), '#c9ccd3', 0, 1.62, .47, Math.PI / 2); return P; },
    kid: function (p, o) { var P = person(p, Object.assign({ shirt: '#ffb23e', legs: '#35507a', skin: '#e0b08e', hair: '#8a4b22', shoes: '#e0453d' }, o)); hairCap(P, '#8a4b22'); put(P.head, cone(.14, .35), '#8a4b22', 0, .75, .05, .4); return P; },
    cat: function (p, o) { return pet(p, Object.assign({ fur: '#e39a4a', in: '#f2b8a0', cat: 1 }, o)); },
    dog: function (p, o) { return pet(p, Object.assign({ fur: '#a97a4f', in: '#6e4a2c' }, o)); },
    bunny: function (p, o) { return pet(p, Object.assign({ fur: '#eceaf0', in: '#f2b8a0', ears: 1 }, o)); },
    dino: function (p, o) { o = o || {}; var g = grp(p, o.x, o.y, o.z), P = { g: g, eyes: [] }, c = '#5fb573', b = '#d8edb8'; put(g, ball(.8), c, 0, 1.3, 0).scale.set(.85, 1.05, .9); put(g, ball(.6), b, 0, 1.2, .35).scale.set(.8, 1, .7); var h = P.head = grp(g, 0, 2.35, .25); put(h, ball(.55), c).scale.set(.9, .85, 1.15); put(h, box(.6, .12, .3), b, 0, -.24, .5); [-1, 1].forEach(function (s) { put(h, ball(.15), '#fff', s * .3, .28, .32); P.eyes.push(put(h, ball(.075), '#111', s * .3, .29, .45)); var l = P[s < 0 ? 'legL' : 'legR'] = grp(g, s * .4, .7, 0); put(l, tube(.24, .2, .65), c, 0, -.3, 0); put(l, ball(.25), c, 0, -.58, .12).scale.set(1, .5, 1.5); var a = P[s < 0 ? 'armL' : 'armR'] = grp(g, s * .55, 1.6, .4); put(a, tube(.1, .08, .4), c, 0, -.18, 0); }); P.mouth = put(h, ball(.14), '#5a1a1e', 0, -.17, .58); for (var i = 0; i < 6; i++) put(g, cone(.16, .32, 4), '#ffb23e', 0, 2.75 - i * .4, -.4 - Math.sin(i * .6) * .45, -.7); put(g, cone(.42, 1.5), c, 0, .75, -.95, -1.9); if (o.k) g.scale.setScalar(o.k); P.base = g.position.y; return P; }
  };
  function pet(p, o) {
    var g = grp(p, o.x, o.y, o.z), P = { g: g, eyes: [], legs: [] }, f = o.fur, L = '#f8e6cf'; put(g, ball(.42), f, 0, .62, -.15).scale.set(.85, .9, 1.25); put(g, ball(.27), L, 0, .56, .22).scale.set(.8, 1, .7);
    var h = P.head = grp(g, 0, 1.2, .3); put(h, ball(.42), f); if (!o.cat && !o.ears) put(h, ball(.2), L, 0, -.12, .34);
    [-1, 1].forEach(function (k) { if (o.cat) { put(h, cone(.16, .32), f, k * .24, .4, 0, 0, 0, k * -.2); put(h, cone(.08, .18), o.in, k * .24, .39, .07, 0, 0, k * -.2); } else if (o.ears) { put(h, ball(.13), f, k * .17, .62, 0, 0, 0, k * -.12).scale.set(1, 2.9, .7); put(h, ball(.07), o.in, k * .17, .62, .08, 0, 0, k * -.12).scale.set(1, 3.4, .5); } else put(h, ball(.17), o.in, k * .4, .05, 0, 0, 0, k * .3).scale.set(.6, 1.6, 1);
      put(h, ball(.1), '#fff', k * .16, .07, .34); P.eyes.push(put(h, ball(.055), '#14201a', k * .16, .07, .42)); [.25, -.5].forEach(function (z) { var l = grp(g, k * .2, .42, z); put(l, tube(.09, .09, .4), f, 0, -.2, 0); put(l, ball(.11), L, 0, -.36, .04); P.legs.push(l); }); });
    put(h, ball(.06), o.cat || o.ears ? '#c9625a' : '#1b1b20', 0, -.05, o.cat || o.ears ? .43 : .53); P.mouth = put(h, ball(.08), '#5a1a1e', 0, -.2, .38); P.tail = grp(g, 0, .75, -.65); put(P.tail, o.ears ? ball(.17) : tube(.05, .07, .7), f, 0, o.ears ? 0 : .3, 0, -.4); if (o.k) g.scale.setScalar(o.k); P.base = g.position.y; return P;
  }
  function pose(P, a, b, c, d) { if (P.armL) { P.armL.rotation.set(0, 0, -a); P.armR.rotation.set(0, 0, b); if (P.armL.fore) { P.armL.fore.rotation.z = -(c || 0); P.armR.fore.rotation.z = d || 0; } } }

  /* ---------- moods: what a buddy does ---------- */
  var DANCE = [
    function (P, t) { P.g.position.y = P.base + Math.abs(Math.sin(t * 6)) * .5; pose(P, 2.4 + Math.sin(t * 12) * .3, 2.4 - Math.sin(t * 12) * .3); },
    function (P, t) { P.g.rotation.y = t * 7; P.g.position.y = P.base; pose(P, 1.4, 1.4); },
    function (P, t) { var k = Math.sin(t * 7); P.g.rotation.z = k * .16; P.g.position.y = P.base; pose(P, k > 0 ? 2.6 : .4, k > 0 ? .4 : 2.6); },
    function (P, t) { var k = Math.floor(t * 4) % 4; P.g.rotation.y = [0, .7, 0, -.7][k]; P.g.position.y = P.base; pose(P, [1.4, .2, 1.4, 2.4][k], [.2, 1.4, 2.4, 1.4][k], [1.4, 0, -1.4, 0][k], [0, 1.4, 0, -1.4][k]); },
    function (P, t) { var u = (t * .8) % 1; P.g.position.y = P.base + Math.sin(u * Math.PI) * 1; P.head.rotation.y = Math.sin(t * 9) * .4; P.g.rotation.x = u * TAU; pose(P, 2.8, 2.8); },
    function (P, t) { walk(P, t, 12); P.g.rotation.y = Math.sin(t * 2) * .8; if (P.armL) { P.armL.rotation.z = -1.2; P.armR.rotation.z = 1.2; } }];
  function calm(P) { P.g.rotation.set(0, 0, 0); P.head.rotation.set(0, 0, 0); P.g.position.y = P.base; }
  var MOOD = {
    yes: function (P, t, d) { talk(P, t, 1); d(P, t); },
    no: function (P, t) { calm(P); talk(P, t, 0); P.head.rotation.z = .2; P.head.rotation.y = Math.sin(t * 4) * .3; pose(P, .75, .75, -1.3, -1.3); if (P.tail) P.tail.rotation.x = Math.sin(t * 2) * .3; },
    think: function (P, t) { calm(P); talk(P, t, 0); P.head.rotation.z = Math.sin(t * .8) * .16; P.head.rotation.y = Math.sin(t * .5) * .3; if (P.armR) { P.armL.rotation.set(0, 0, -.2); P.armR.rotation.set(-.9, 0, .1); if (P.armR.fore) P.armR.fore.rotation.set(-1.5, 0, -.4); } if (P.tail) P.tail.rotation.x = Math.sin(t * 3) * .4; },
    show: function (P, t, d, side) { calm(P); talk(P, t, Math.sin(t * .9) > 0); P.g.rotation.y = side * .45; var k = 1.45 + Math.sin(t * 3) * .12; pose(P, side < 0 ? k : .2, side > 0 ? k : .2); if (P.tail) P.tail.rotation.x = Math.sin(t * 5) * .5; }
  };
  var CREW = ['emperor', 'detective', 'soldier', 'coach', 'chef', 'pirate', 'firefighter', 'wizard', 'robot', 'astronaut', 'queen', 'nurse', 'kid', 'cat', 'dog', 'bunny', 'dino'], bag = [];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function draw() { if (!bag.length) bag = CREW.slice().sort(function () { return Math.random() - .5; }); return bag.pop(); }
  function confetti(s, n, w) { var c = []; for (var i = 0; i < n; i++) c.push(put(s, box(.13, .13, .02), [C.s, C.c, C.a, C.b, '#ffd45a'][i % 5], (Math.random() - .5) * w, Math.random() * 6, (Math.random() - .5) * 2.5)); return function (t) { c.forEach(function (o, i) { o.position.y -= .045; o.rotation.x = t * 4 + i; o.rotation.y = t * 3 + i; if (o.position.y < -.4) o.position.y = 5.6; }); }; }

  /* once in a while something silly happens instead */
  var SURPRISE = [
    function (s) { var r = grp(s, 0, 0, 0), m = put(r, turned([[0, 0], [.4, .1], [.45, 1], [.3, 1.7], [0, 2.1]]), '#f4f4f5', 0, .3, 0); put(r, cone(.3, .5), C.b, 0, 2.3, 0); [-1, 1].forEach(function (k) { put(r, cone(.3, .8, 4), C.b, k * .45, .55, 0); }); var f = put(r, cone(.25, .9), glow('#ffb23e'), 0, -.1, 0, Math.PI); var c = WHO.cat(r, { y: 1.7, k: .8, z: .25 }); return function (t) { r.position.y = ((t * 1.7) % 5) - .5; r.rotation.z = Math.sin(t * 3) * .12; f.scale.y = 1 + Math.sin(t * 30) * .3; c.head.rotation.z = Math.sin(t * 5) * .2; m.rotation.y = t; }; },
    function (s) { var u = grp(s, 0, 3.4, 0); put(u, ball(1), M('#9fb4c8', { metalness: .6, roughness: .3 })).scale.set(1.25, .32, 1.25); put(u, dome(.55), M('#bfe4ff', { transparent: true, opacity: .5 }), 0, .15, 0); var b = put(s, cone(1.1, 3.3), M('#bff5c8', { transparent: true, opacity: .25 }), 0, 1.7, 0), k = WHO.dog(s, { y: .3 }); return function (t) { u.rotation.y = t * 3; u.position.x = b.position.x = Math.sin(t * 1.5) * .2; k.g.position.y = .4 + (Math.sin(t * 1.3) + 1) * .7; k.g.rotation.y = t * 1.5; }; },
    function (s) { var a = [0, 1, 2].map(function (i) { return WHO[['bunny', 'cat', 'dog'][i]](s, { y: i * 1.35, k: .85 }); }); return function (t) { a.forEach(function (p, i) { p.g.position.x = Math.sin(t * 4 + i * .8) * .16 * (i + 1); p.g.rotation.z = Math.cos(t * 4 + i) * .08; }); }; },
    function (s) { var d = WHO.dino(s, {}); put(d.head, tube(.35, .4, .5), '#20222b', 0, .6, -.05); put(d.head, tube(.55, .55, .05), '#20222b', 0, .38, -.05); return function (t) { DANCE[3](d, t); talk(d, t, 1); }; }];
  var YES = ['Yes!', 'You got it!', 'Boom!', 'Nailed it!', 'Big brain!', 'Let’s go!', 'Too easy!', 'Wow!'], NO = ['So close!', 'Almost!', 'Next one!', 'Shake it off!', 'Now you know!'], WOW = ['Surprise!', 'Whoa!', 'What?!', 'Ta-da!'];

  /* ---------- engine: one canvas, one job at a time ---------- */
  function load(ok) { if (off) return; if (window.THREE) return ok(); var s = document.createElement('script'); s.src = ROOT + 'circuit/vendor/three.min.js'; s.onload = ok; s.onerror = function () { off = true; }; document.head.appendChild(s); }
  function wipe() { if (job) job.sc.traverse(function (o) { if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } else if (o.geometry) o.geometry.dispose(); }); job = null; }
  function play(el, make, cam, done, bad, gone) {
    var my = ++tok, over = 0, stopIt = function () { if (my === tok) { tok++; wipe(); if (cv && cv.parentNode) cv.remove(); } };
    if (off) { bad && bad(); return stopIt; }
    load(function () {
      if (my !== tok || !el.isConnected) return; T = window.THREE;
      try { if (!R) { cv = document.createElement('canvas'); cv.className = 'fcv'; cv.setAttribute('aria-hidden', 'true'); R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; } } catch (e) { off = true; bad && bad(); return; }
      wipe(); var sc = new T.Scene(), g = new T.Group(), ca = new T.PerspectiveCamera(32, 1, .1, 80); sc.add(new T.HemisphereLight('#dfe9ff', '#4a4136', .85)); var k = new T.DirectionalLight('#fff3df', 1.35); k.position.set(4, 7, 7); sc.add(k); k = new T.DirectionalLight('#8fb4ff', .55); k.position.set(-6, 4, -4); sc.add(k); sc.add(g);
      var tick = make(g); job = { sc: sc }; el.insertBefore(cv, el.firstChild); var t0 = 0, last = 0, W = 0, H = 0;
      (function frame(ms) {
        if (my !== tok) { gone && gone(); return; } if (!cv.isConnected || cv.parentNode !== el) { tok++; wipe(); return; } if (over) return; requestAnimationFrame(frame); if (!ms || ms - last < 24 && last) return; last = ms; t0 = t0 || ms;
        if (cv.clientWidth !== W || cv.clientHeight !== H) { W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; R.setSize(W, H, false); ca.aspect = W / H; var d = Math.max(cam.z, cam.w ? cam.w / 2 / Math.tan(.279) / ca.aspect : 0); var cy = cam.y, lk = cam.look; if (cam.fit) { lk = d * .2867 - .62; cy = lk + .4; } ca.position.set(cam.x || 0, cy, d); ca.lookAt(cam.x || 0, lk, 0); ca.updateProjectionMatrix(); }
        if (!W) return; var t = still ? 1.2 : (ms - t0) / 1000; tick(t, g); R.render(sc, ca); if (still && ms - t0 > 400) over = 1;
      })(0); done && done();
    });
    return stopIt;
  }

  /* now and then someone silly crosses the back of the stage */
  function visitor(s) {
    var g = grp(s, 0, 0, -2.6), P = null, t0 = 0, next = 9 + Math.random() * 8, kind = 0, dir = 1; g.visible = false;
    return function (t) {
      if (!P && t > next) { kind = Math.floor(Math.random() * 4); dir = Math.random() < .5 ? 1 : -1; t0 = t; g.visible = true; if (kind === 0) { P = WHO.cat(g, { k: 1.1 }); var r = put(P.g, tube(.32, .4, 1.6), C.b, 0, .45, 0, Math.PI / 2); put(P.g, cone(.32, .5), '#fff', 0, .45, 1.05, Math.PI / 2); } else P = WHO[['', 'dino', 'astronaut', 'bunny'][kind]](g, { k: kind === 3 ? 1.6 : .9 }); }
      if (!P) return; var k = (t - t0) / 6, x = dir * (-9 + 18 * k); if (k > 1) { g.remove(P.g); P = null; g.visible = false; next = t + 14 + Math.random() * 12; return; }
      P.g.rotation.y = dir * 1.45; if (kind === 0) { P.g.position.set(x, 3 + Math.sin(t * 3) * .5, 0); } else if (kind === 2) { P.g.position.set(x, 1.6 + Math.sin(t * 2) * .5, 0); P.g.rotation.z = t * .8; } else { walk(P, t, 10); P.g.position.x = x; if (kind === 3) P.g.position.y = Math.abs(Math.sin(t * 5)) * 1.1; }
    };
  }

  /* ---------- a story: a scene, with one spoken line after another ---------- */
  var SCENES = {}, CAMS = {};
  function add(s, c) { Object.assign(SCENES, s); Object.assign(CAMS, c || {}); }
  function mark(s) { return s.replace(/([.?!…]+)$/, '<em>$1</em>'); }
  function story(el, d, o) {
    o = o || {}; el.classList.add("fstage"); el.innerHTML = '<div class="sayit"></div>'; var say = el.firstChild, n = 0, t0 = -1, now = 0, turn = 0;
    var words = function () { say.innerHTML = mark(d.say[n]); say.classList.remove('hop'); void say.offsetWidth; say.classList.add('hop'); o.line && o.line(n); };
    var set = function (k) { n = (k + d.say.length) % d.say.length; t0 = now; words(); }; words();
    var c = Object.assign({ y: 2.95, z: 11.3, look: 2.55, w: 11, fit: 1 }, CAMS[d.s] || {});
    var stop = play(el, function (g) { if (!c.bare) { var f = put(g, new T.CircleGeometry(c.floor || 6, 48), M('#2c3a55'), 0, -.05, 0, -Math.PI / 2); f.scale.y = .8; } var tick = SCENES[d.s](g, d.o || {}), cameo = still || c.bare ? null : visitor(g); return function (t, root) { now = t; if (t0 < 0) t0 = t; var u = t - t0; if (u > (d.pace || 4.2) && !still && d.say.length > 1) { set(n + 1); u = 0; } if (!c.stiff) root.rotation.y = still ? 0 : Math.sin(t * .45) * .12; cameo && cameo(t); tick(t, n, still ? 3 : u); }; }, c, o.ready, o.bad, o.gone);
    return { next: function () { set(n + 1); }, stop: stop, get n() { return n; } };
  }

  /* ---------- a buddy beside the picture. It only takes space the picture does not use. ---------- */
  function buddy(host, mood, o) {
    o = o || {}; if (off || !host) return; var old = host.querySelector(':scope > .fbud'); if (old) old.remove();
    var pic = o.pic || host.querySelector('.pic'); if (!pic) return; var H = host.getBoundingClientRect(), r = pic.getBoundingClientRect(), v = pic.querySelector('svg'), b = v && v.viewBox && v.viewBox.baseVal, used = b && b.width ? Math.min(r.width, r.height * b.width / b.height) : o.used || r.width, side = (r.width - used) / 2, react = mood === 'yes' || mood === 'no', fly = false;
    if (r.height < 60) return; if (side < 84 && v && r.width > 420 && (react || o.must)) { var ls = o.side ? o.side < 0 : Math.random() < .5; o.side = ls ? -1 : 1; pic.style.boxSizing = 'border-box'; pic.style[ls ? 'paddingLeft' : 'paddingRight'] = '116px'; side = 116; }
    if (side < 84) { if (!react) return; fly = true; side = Math.min(140, r.width * .3); }
    var w = Math.min(side - (fly ? 0 : 4), 190), h = Math.min(r.height, w * 1.65), left = o.side ? o.side < 0 : Math.random() < .5, el = document.createElement('div'), wow = mood === 'yes' && Math.random() < .22, who = o.who || draw(), small = /cat|dog|bunny/.test(who), text = o.text !== undefined ? o.text : wow ? pick(WOW) : mood === 'yes' ? pick(YES) : mood === 'no' ? pick(NO) : '';
    el.className = 'fbud' + (fly ? ' fly' : ''); el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'width:' + w + 'px;height:' + h + 'px;top:' + (r.bottom - H.top - h) + 'px;left:' + (left ? r.left - H.left + (fly ? 0 : Math.max(0, (side - w) / 2)) : r.right - H.left - w - (fly ? 0 : Math.max(0, (side - w) / 2))) + 'px'; el.innerHTML = text ? '<b>' + text + '</b>' : ''; host.appendChild(el);
    play(el, function (g) { var dance = pick(DANCE), conf = mood === 'yes' ? confetti(g, 16, 3.6) : null, sp = wow ? pick(SURPRISE)(g) : null, P = sp ? null : WHO[who](g, small ? { k: 1.7 } : {}); return function (t) { conf && conf(t); if (sp) return sp(t); MOOD[mood](P, t, dance, left ? 1 : -1); }; }, { y: 2.6, z: 9.4, look: 2.1, w: 3.1 }, null, function () { el.remove(); }, function () { el.remove(); });
    if (fly) setTimeout(function () { el.classList.add('bye'); setTimeout(function () { el.remove(); }, 500); }, 2100);
  }
  /* a party behind a score */
  function party(host, ratio) {
    if (off) return; var pic = host.querySelector('.pic'); if (!pic) return; var H = host.getBoundingClientRect(), r = pic.getBoundingClientRect(), el = document.createElement('div'); el.className = 'fbud'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'z-index:0;width:' + r.width + 'px;height:' + r.height + 'px;top:' + (r.top - H.top) + 'px;left:' + (r.left - H.left) + 'px'; host.appendChild(el);
    play(el, function (g) { var a = [-4.6, -3, 3, 4.6].map(function (x, i) { var w = draw(), s = /cat|dog|bunny/.test(w); return [WHO[w](g, { x: x, k: s ? 1.4 : .9 }), DANCE[[0, 2, 3, 5][i]]]; }), c = ratio >= .7 ? confetti(g, 40, 12) : null; return function (t) { c && c(t); a.forEach(function (p, i) { if (ratio >= .5) MOOD.yes(p[0], t + i * .3, p[1]); else MOOD.show(p[0], t + i, 0, i < 2 ? 1 : -1); }); }; }, { y: 2.7, z: 10, look: 2.1, w: 11.6 });
  }
  /* one character in a small strip: used on flashcards */
  function mini(el, mood, o) {
    o = o || {}; el.classList.add('fmini'); el.setAttribute('aria-hidden', 'true'); if (o.text) { var b = document.createElement('b'); b.textContent = o.text; el.appendChild(b); }
    play(el, function (g) { var who = o.who || [draw()], d = pick(DANCE), conf = mood === 'yes' ? confetti(g, 26, 9) : null, ps = who.map(function (w, i) { var s = /cat|dog|bunny/.test(w); return WHO[w](g, { x: (i - (who.length - 1) / 2) * 2.4, k: s ? 1.75 : 1 }); }); if (o.scene === 'box') put(g, box(1.7, 1.2, 1.2), '#a8713a', 0, .6, 0); return function (t) { conf && conf(t); ps.forEach(function (P, i) { MOOD[mood](P, t + i * .5, d, i % 2 ? -1 : 1); if (o.scene === 'box') { var k = Math.floor(t / 1.4) % 4; P.g.position.set([0, 2, 0, -2][k], [1.2, 0, 2.2 + Math.sin(t * 6) * .2, 0][k], [0, 0, 0, .3][k]); } }); }; }, { y: 2.6, z: 8.6, look: 2, w: 8 }, null, function () { el.remove(); });
  }
  /* pops up in the corner for two seconds after an answer */
  function pop(ok, near) {
    if (off) return; document.querySelectorAll('.fpop').forEach(function (e) { e.remove(); }); var el = document.createElement('div'), wow = ok && Math.random() < .22; el.className = 'fbud fly fpop'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<b>' + (wow ? pick(WOW) : pick(ok ? YES : NO)) + '</b>'; var nb = near && near.isConnected ? near.getBoundingClientRect().bottom : innerHeight, sp0 = innerHeight - nb - 12; if (sp0 > 130) { var hh = Math.min(sp0, 270); el.style.cssText = 'top:' + (nb + 8) + 'px;right:calc(50% - ' + hh * .35 + 'px);height:' + hh + 'px;width:' + hh * .7 + 'px'; } else el.style.cssText = 'width:112px;height:160px;top:8px;right:6px'; document.body.appendChild(el);
    play(el, function (g) { var d = pick(DANCE), sp = wow ? pick(SURPRISE)(g) : null, w = draw(), P = sp ? null : WHO[w](g, { k: /cat|dog|bunny/.test(w) ? 1.7 : 1 }), c = ok ? confetti(g, 16, 3.6) : null; return function (t) { c && c(t); if (sp) return sp(t); MOOD[ok ? 'yes' : 'no'](P, t, d, 1); }; }, { y: 2.6, z: 9.4, look: 2.1, w: 3.1 }, null, function () { el.remove(); }, function () { el.remove(); });
    setTimeout(function () { el.classList.add('bye'); setTimeout(function () { el.remove(); }, 500); }, sp0 > 130 ? 6000 : 2100);
  }

  /* friends walking along a banner */
  function parade(el) { el.classList.add('fparade'); el.setAttribute('aria-hidden', 'true'); play(el, function (g) { var a = [0, 1, 2, 3, 4, 5].map(function (i) { var w = draw(), s = /cat|dog|bunny/.test(w), P = WHO[w](g, { k: s ? 1.2 : .7 }); P.v = i * 3.9; P.odd = i; return P; }); return function (t) { a.forEach(function (P) { var x = (P.v + t * 1.25) % 23.4 - 11.7, hop = Math.sin(t * .7 + P.odd * 2) > .93; P.g.position.x = x; walk(P, t + P.odd, 7); P.g.rotation.y = hop ? 0 : 1.15; if (hop) { P.g.position.y = P.base + Math.abs(Math.sin(t * 8)) * .4; pose(P, 2.5, 2.5); } }); }; }, { y: 2, z: 7, look: 1.55, w: 17 }); }

  var css = document.createElement('style');
  css.textContent = '.fcv{display:block;width:100%;height:100%}.fstage{position:relative;overflow:hidden;border-radius:18px;background:linear-gradient(#22304a,#131a28 70%);width:100%;height:100%}.fstage .sayit{position:absolute;left:8px;right:8px;top:8px;margin:auto;width:fit-content;max-width:calc(100% - 16px);background:rgba(250,248,242,.96);color:#1a2230;border-radius:15px;padding:5px 15px;font-size:21px;font-weight:800;text-align:center;line-height:1.22;z-index:2}.fstage .sayit em{font-style:normal;color:#d0342c}.fstage .sayit b{color:#1d56c4}.fstage .hop{animation:fhop .35s ease-out}' +
    '@keyframes fhop{from{transform:scale(.8);opacity:0}}.host,.act{position:relative}.fbud{position:absolute;pointer-events:none;z-index:3;animation:fpop .4s cubic-bezier(.2,1.5,.5,1);transition:transform .45s ease-in,opacity .45s;transform-origin:50% 100%}.fbud b{position:absolute;left:50%;top:0;transform:translateX(-50%);background:rgba(250,248,242,.96);color:#1a2230;border-radius:12px;padding:2px 10px;font-size:17px;white-space:nowrap;font-weight:800}.fbud.bye{transform:translateY(60%) scale(.3);opacity:0}@keyframes fpop{from{transform:scale(0)}}.fparade{height:92px;margin:0 0 10px;border-radius:16px;overflow:hidden;background:linear-gradient(#22304a,#17202f)}';
  css.textContent += ".fover{position:absolute;inset:0;opacity:0;transition:opacity .35s;z-index:2}.fover.on{opacity:1}.quick .pic,.over{position:relative}.over{position:absolute}.over canvas.fcv{visibility:visible!important}.fbud .fcv,.fmini .fcv,.fover .fcv,.fparade .fcv{height:100%!important;width:100%!important;cursor:auto}.fpop{position:fixed;right:10px;top:64px;width:150px;height:215px;z-index:30}.fmini{position:relative;width:100%;height:150px;flex:none}.fmini b{position:absolute;left:50%;top:0;margin-left:62px;background:rgba(250,248,242,.96);color:#1a2230;border-radius:12px;padding:2px 11px;font-size:18px;font-weight:800;white-space:nowrap}";
  document.head.appendChild(css);
  window.Fun = { story: story, buddy: buddy, party: party, parade: parade, mini: mini, pop: pop, add: add, play: play, stop: function () { tok++; wipe(); if (cv && cv.parentNode) cv.remove(); }, still: still, get off() { return off; }, scenes: SCENES, crew: CREW,
    kit: { C: C, M: M, put: put, grp: grp, ball: ball, tube: tube, box: box, ring: ring, cone: cone, dome: dome, turned: turned, glow: glow, stick: stick, arrow: arrow, road: road, star: star, label: label, at: at, ease: ease, person: person, talk: talk, walk: walk, pose: pose, calm: calm, WHO: WHO, DANCE: DANCE, confetti: confetti, still: still } };
})();
