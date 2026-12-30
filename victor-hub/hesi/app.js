/* HESI A2 study hub for Victor's Meta Ray-Ban Display glasses (600×600).
   Input: tap/swipe, or arrows + Enter + Escape/Backspace (the hub's D-pad). */
(function () {
  'use strict';
  var D = window.HESI, app = document.getElementById('app');
  var SK = 'victor-hesi2-v1';
  var st = load();
  function load() { try { return JSON.parse(localStorage.getItem(SK) || '{}'); } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(SK, JSON.stringify(st)); } catch (e) {} }
  st.known = st.known || {}; st.best = st.best || {};

  // ---------- helpers ----------
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(a) { var s = {}; return a.filter(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function $(s, r) { return (r || app).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || app).querySelectorAll(s)); }
  var toastT;
  function toast(msg) { var t = document.getElementById('toast'); t.innerHTML = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 1600); }
  function subj(id) { return D.subjects.filter(function (s) { return s.id === id; })[0]; }
  function topic(sid, tid) { return subj(sid).topics.filter(function (t) { return t.id === tid; })[0]; }
  function daysLeft() { var t = new Date(), e = new Date(2026, 11, 22); t = new Date(t.getFullYear(), t.getMonth(), t.getDate()); return Math.max(0, Math.round((e - t) / 864e5)); }
  function knownCount(t) { var k = st.known[t.id] || {}; return Object.keys(k).filter(function (x) { return k[x] && t.cards[x] && !t.cards[x].hide; }).length; }
  function cardCount(t) { return (t.cards || []).filter(function (x) { return !x.hide; }).length; }
  function header(title, opts) {
    opts = opts || {};
    return '<div class="top"><button class="back" data-nav data-act="back" aria-label="Back">‹</button><div class="ttl">' + title + '</div>' + (opts.right || '') + '</div>';
  }
  function badgeFor(t) { return t.bonus ? '<span class="badge b2">BONUS</span>' : (t.hi ? '<span class="badge">LIKELY</span>' : ''); }

  // ---------- screen stack ----------
  var stack = [], cur = null, cleanup = null;
  function go(scr, replace) { if (cur && !replace) stack.push(cur); cur = scr; show(); }
  function back() {
    if (zoomEl) { closeZoom(); return; }
    if (!stack.length) { leave(); return; }
    cur = stack.pop(); show(true);
  }
  function leave() {
    try { if (parent !== window) { parent.postMessage('hesiClose', '*'); return; } } catch (e) {}
    location.href = '../';
  }
  function show(restoring) { var fp = document.querySelector(".fpop"); if (fp) fp.remove();
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    app.innerHTML = '';
    SCREENS[cur.s](cur);
    if (cur.s !== 'home' && cur.s !== 'videoplay') { st.last = st.last || null; }
    var f = (restoring && cur.focus && app.querySelector(cur.focus)) || app.querySelector('[data-first]') || app.querySelector('.body [data-nav]') || app.querySelector('[data-nav]');
    if (f) f.focus({ preventScroll: false });
  }

  // ---------- screens ----------
  var SCREENS = {};

  SCREENS.home = function () {
    var dl = daysLeft();
    var html = header('HESI A2 · Study Hub', dl ? { right: '<span class="badge">' + dl + (dl === 1 ? ' DAY' : ' DAYS') + '</span>' } : {}) + '<div class="body"><p class="sub">Swipe or use arrows · tap to open</p>';
    if (st.last) {
      var lt = topic(st.last[0], st.last[1]);
      if (lt) html += '<button class="row" data-nav data-first data-act="last"><b>▶ Continue: ' + esc(lt.t) + '<small>' + subj(st.last[0]).name + '</small></b></button>';
    }
    html += '<div class="grid">' + D.subjects.map(function (s) {
      var hi = s.topics.filter(function (t) { return t.hi; }).length, n = s.topics.filter(function (t) { return !t.special; }).length;
      return '<button class="tile" style="--c:' + s.color + '" data-nav data-act="subj" data-id="' + s.id + '"' + (st.last ? '' : (s.id === 'ap' ? ' data-first' : '')) + '><b>' + s.name + '</b><span>' + n + ' topics · ' + hi + ' likely</span></button>';
    }).join('') + '<button class="tile wide" data-nav data-act="test"><b>▶ Practice test</b><span>25 mixed questions from every section' + (st.best.test != null ? ' · best ' + st.best.test + '%' : '') + '</span></button>' +
      '<button class="tile wide" style="--c:#b493ff" data-nav data-act="video"><b>Nurse Shai videos</b><span>Every lesson, including the 2.0 versions</span></button></div>';
    html += '<p class="sub" style="margin-top:14px">“LIKELY” = the topic shows up in 3 or more free HESI study sources.</p></div>';
    app.innerHTML = html;
  };

  SCREENS.subj = function (c) {
    var s = subj(c.id);
    document.documentElement.style.setProperty('--acc', s.color);
    var html = header(s.name) + '<div class="body">';
    var bs = s.branches, list = s.topics;
    if (bs && c.br == null) {
      app.innerHTML = html + '<div class="grid">' + bs.map(function (b, i) { var q = 0; b.ids.forEach(function (id) { q += (topic(s.id, id).quiz || []).length; }); return '<button class="tile" style="--c:' + s.color + '" data-nav data-act="branch" data-i="' + i + '"' + (i ? '' : ' data-first') + '><b>' + b.t + '</b><span>' + b.d + '</span></button>'; }).join('') + '</div></div>'; return;
    }
    if (bs) { list = bs[c.br].ids.map(function (id) { return topic(s.id, id); }); html = header(bs[c.br].t) + '<div class="body">'; }
    html += list.map(function (t, i) {
      if (t.special === 'videos') return '<button class="row" data-nav data-act="video"' + (i === 0 ? ' data-first' : '') + '><b>▶ Nurse Shai videos<small>All her lessons, 1.0 and 2.0</small></b></button>';
      var n = cardCount(t), k = knownCount(t), pct = n ? Math.round(k / n * 100) : 0;
      return '<button class="row" data-nav data-act="topic" data-id="' + t.id + '"' + (i === 0 ? ' data-first' : '') + '><b>' + esc(t.t) + '<small>' + n + ' cards · ' + (t.games || []).filter(function (g) { return !g.hide; }).length + ' games' + ((t.quiz || []).length ? ' · ' + t.quiz.length + ' questions' : '') + (k ? ' · ' + k + ' known' : '') + '</small></b>' + badgeFor(t) + '<span class="bar"><i style="width:' + pct + '%"></i></span></button>';
    }).join('') + '</div>';
    app.innerHTML = html;
  };

  // topic: tabs View | Cards | Games
  SCREENS.topic = function (c) {
    var s = subj(c.sid), t = topic(c.sid, c.id);
    document.documentElement.style.setProperty('--acc', s.color);
    st.last = [c.sid, c.id]; st.lastName = s.short + ': ' + t.t; save();
    c.tab = c.tab || 'view';
    var html = header(esc(t.t), { right: badgeFor(t) }) +
      '<div class="tabs">' + [['view', 'View'], ['cards', 'Cards'], ['games', 'Games']].map(function (x) { return '<button class="tab' + (c.tab === x[0] ? ' on' : '') + '" data-nav data-act="tab" data-tab="' + x[0] + '"' + (c.tab === x[0] ? ' data-first' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>';
    app.innerHTML = html + '<div class="body" id="tb"></div><div class="pager" id="pg"></div>';
    TABS[c.tab](c, t, s);
  };

  var TABS = {};
  // ----- View pager -----
  TABS.view = function (c, t) {
    var pages = [{ likely: true }].concat(t.view || []);
    c.vi = Math.min(c.vi || 0, pages.length - 1);
    var p = pages[c.vi], tb = $('#tb'), h = '<div class="page">';
    if (p.likely) {
      if (t.hero) h += '<button class="pic hero" data-nav data-act="zoom" data-src="img/' + t.hero + '" data-x="0"><img src="img/' + t.hero + '" alt=""></button>';
      h += '<div class="likely"><h2>On the HESI</h2><p style="margin:8px 0">' + t.likely + '</p><div class="credit">' + (t.src && t.src.length ? 'Seen in ' + t.src.length + ' source' + (t.src.length > 1 ? 's' : '') + ': ' + t.src.join(', ') : '') + (t.hi ? ' · <b style="color:var(--gold)">high priority</b>' : '') + '</div></div>';
      h += '<button class="big" data-nav data-act="tab" data-tab="cards">Flashcards · ' + cardCount(t) + '</button><button class="big" data-nav data-act="tab" data-tab="games">Games · ' + ((t.games || []).filter(function (g) { return !g.hide; }).length + ((t.quiz || []).length ? 1 : 0) + (backwards(t).length > 5 ? 1 : 0)) + '</button>';
    } else {
      if (p.h && !MOVING[p.anim]) h += '<h2>' + p.h + '</h2>';
      if (p.anim) h += ANIM[p.anim](p);
      else if (p.img) h += '<button class="pic' + (p.x || (t.style === 'xray' && !p.own) ? ' xr' : '') + '" data-nav data-act="zoom" data-src="img/' + p.img + '" data-x="' + (p.x || (t.style === 'xray' && !p.own) ? 1 : 0) + '"><img src="img/' + p.img + '" alt="' + esc(p.h || t.t) + '"' + (p.x || (t.style === 'xray' && !p.own) ? ' class="xray"' : '') + '></button>';
      if (p.ptable) h += ptable();
      if (p.gallon) h += gallon();
      if (p.punnett) h += punnettView(p.punnett);
      if (p.p) h += '<ul class="pts">' + p.p.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
      if (p.credit) h += '<div class="credit">Image: ' + p.credit + (p.img && !p.anim ? ' · tap to zoom' : '') + '</div>';
    }
    tb.innerHTML = h + '</div>';
    pager(c, pages.length, c.vi, 'vi');
    if (p.anim && ANIM_RUN[p.anim]) cleanup = ANIM_RUN[p.anim](tb, p);
  };
  function pager(c, n, i, key) {
    $('#pg').innerHTML = '<button class="pbtn" data-nav data-act="pg" data-d="-1"' + (i ? '' : ' style="visibility:hidden"') + '>‹</button><div class="dots">' + (i + 1) + ' / ' + n + (i < n - 1 ? ' · swipe → for more' : '') + '</div><button class="pbtn" data-nav data-act="pg" data-d="1"' + (i < n - 1 ? '' : ' style="visibility:hidden"') + '>›</button>';
    c.pgKey = key; c.pgN = n;
  }

  // ----- Flashcards -----
  // the answer side brings out a character; the question side only shows someone thinking, so it gives nothing away
  var STAR = [[/interrogative/i, ['detective'], 'Who? What? Where?'], [/declarative/i, ['emperor'], 'I declare it!'], [/imperative/i, ['soldier'], 'Do it. Now!'], [/exclamatory/i, ['coach'], 'WOOO!'], [/preposition/i, ['cat'], 'on, beside, over!', 'box'], [/conjunction/i, ['dog', 'cat'], 'and, but, or!'], [/interjection/i, ['queen'], 'Oh! Wow! Oops!'], [/heart|blood|pulse|artery|vein/i, ['nurse'], 'Lub-dub!'], [/atom|electron|ion\b|acid|bond/i, ['robot'], 'Beep! Science!'], [/muscle/i, ['soldier'], 'Flex!'], [/bone|skelet/i, ['pirate'], 'Arrr, bones!']];
  function friend(card, back, yay) {
    var el = $('#cf'); if (!el || !window.Fun || Fun.off) { if (el) el.remove(); return; }
    if (!back) return Fun.mini(el, yay ? 'yes' : 'think', { text: yay ? 'You knew it!' : 'Hmm…' });
    var s = STAR.filter(function (x) { return x[0].test(card[1]); })[0] || STAR.filter(function (x) { return x[0].test(card[0]); })[0]; Fun.mini(el, 'show', s ? { who: s[1], text: s[2], scene: s[3] } : { text: 'Ta-da!' });
  }
  TABS.cards = function (c, t) {
    var cards = t.cards || [], tb = $('#tb');
    if (!cards.length) { tb.innerHTML = '<p class="sub">No cards here.</p>'; return; }
    if (!c.order) { var k = st.known[t.id] || {}; var a = cards.map(function (_, i) { return i; }).filter(function (i) { return !cards[i].hide; }); var unk = a.filter(function (i) { return !k[i]; }), kn = a.filter(function (i) { return k[i]; }); c.order = shuffle(unk).concat(shuffle(kn)); c.ci = 0; }
    c.ci = Math.max(0, Math.min(c.ci || 0, c.order.length - 1));
    var idx = c.order[c.ci], card = cards[idx], fl = !!c.flip, known = (st.known[t.id] || {})[idx];
    tb.innerHTML = '<div class="page"><button class="card' + (fl ? ' flip' : '') + (fl && card[2] ? ' hasimg' : '') + '" data-nav data-act="flip" data-first><small>' + (fl ? 'Answer' : 'Question') + (known ? ' · ✓ known' : '') + '</small>' + (fl && card[2] ? '' : '<div id="cf"></div>') + (fl && card[2] ? '<img src="img/' + card[2] + '" alt="">' : '') + '<span>' + esc(fl ? card[1] : card[0]) + '</span>' + (fl && card[3] ? '<em class="cwhy">' + esc(card[3]) + '</em>' : '') + '</button>' +
      '<div class="btns"><button class="big learn" data-nav data-act="rate" data-v="0">Still learning</button><button class="big know" data-nav data-act="rate" data-v="1">Know it ✓</button></div>' +
      '<div class="sub" style="text-align:center;margin:0">' + knownCount(t) + ' of ' + cardCount(t) + ' known · tap card to flip</div></div>';
    pager(c, c.order.length, c.ci, 'ci'); friend(card, fl, c.yay); c.yay = 0;
  };

  // ----- Games list -----
  TABS.games = function (c, t) {
    var tb = $('#tb'), gs = (t.games || []).slice();
    if ((t.quiz || []).length) gs.push({ type: 'quiz', t: 'Quick quiz · ' + Math.min(15, t.quiz.length) + (t.quiz.length > 15 ? ' of ' + t.quiz.length : '') + ' HESI-style questions' });
    var back = backwards(t); if (back.length > 5) gs.push({ type: 'mcqback', t: 'Backwards · see the answer, pick the question' });
    tb.innerHTML = '<div class="page">' + gs.map(function (g, i) {
      if (g.hide) return '';
      var b = st.best[t.id + ':' + i];
      return '<button class="row" data-nav data-act="game" data-i="' + i + '"' + (i ? '' : ' data-first') + '><b>' + esc(g.t) + '<small>' + GNAME[g.type] + (b != null ? ' · best ' + b + '%' : '') + '</small></b></button>';
    }).join('') + '</div>';
    $('#pg').innerHTML = '';
    c.games = gs;
  };
  var GNAME = { match: 'Match pairs', matchcards: 'Match pairs', sort: 'Sort it', order: 'Put in order', hot: 'Tap the picture', hotorder: 'Tap in order', paint: 'Color the parts', pick: 'Name what you see', label: 'Drag & drop', mcqcards: 'Speed round', mcqPairs: 'Speed round', mcqlist: 'Pick the right one', atomq: 'Atom builder', behave: 'Give, grab or share?', quiz: 'Multiple choice', mcqback: 'The question asked in reverse', punnett: 'Fill the square' };

  // ---------- games ----------
  SCREENS.game = function (c) {
    var s = subj(c.sid), t = topic(c.sid, c.tid), g = c.g;
    document.documentElement.style.setProperty('--acc', s.color);
    if (!c.gs) c.gs = GAMES[g.type].init(g, t);
    var gp = (g.pic || (g.type === 'quiz' && t.hero)) && !/^(hot|hotorder|paint|label|pick|atomq|behave|punnett)$/.test(g.type) ? (g.pic || t.hero) : '';
    app.innerHTML = header(esc(g.t), { right: '<span class="cnt" id="gc"></span>' }) + '<div class="body">' + (gp ? '<button class="pic gpic" data-nav data-act="zoom" data-src="img/' + gp + '" data-x="0"><img src="img/' + gp + '" alt=""></button>' : '') + '<div class="page" id="gb"></div></div>';
    GAMES[g.type].draw(c, g, t, c.gs);
  };
  function finish(c, pct) {
    var key = c.tid ? c.tid + ':' + c.gi : 'test';
    if (st.best[key] == null || pct > st.best[key]) st.best[key] = pct; save();
    var msg = pct >= 90 ? 'HESI-ready!' : pct >= 75 ? 'Solid – run it once more.' : 'Keep going – replay to lock it in.';
    $('#gb').innerHTML = '<div class="score">' + pct + '%</div><p class="prompt" style="text-align:center">' + msg + '</p>' + (c.review || '') + '<button class="big" data-nav data-act="replay" data-first>↻ Play again</button><button class="big" data-nav data-act="back">Done</button>';
    $('#gc').textContent = '';
    var f = $('[data-first]', $('#gb')); if (f) f.focus();
    if (window.Fun) Fun.pop(pct >= 60, $('#gb').lastElementChild);
  }
  function counter(a, b) { var e = $('#gc'); if (e) e.textContent = a + ' / ' + b; }
  function optsHTML(list, act, one) { return '<div class="opts' + (one ? ' one' : '') + '">' + list.map(function (o, i) { return '<button class="opt" data-nav data-act="' + act + '" data-i="' + i + '"' + (i ? '' : ' data-first') + '>' + esc(o) + '</button>'; }).join('') + '</div>'; }
  function afterAnswer(btns, okI, pickI) { btns.forEach(function (b, i) { b.disabled = true; if (i === okI) b.classList.add('ok'); else if (i === pickI) b.classList.add('bad'); }); }

  // MCQ engine shared by quiz / speed rounds / practice test
  function mcqInit(qs) { return { qs: qs, i: 0, right: 0, missed: [] }; }
  function mcqDraw(c, gs) {
    if (gs.i >= gs.qs.length) { c.review = gs.missed.length ? '<div class="likely" style="border-color:var(--bad);background:rgba(255,77,109,.08)"><h2 style="color:#ff9fb2">Review</h2><ul class="pts" style="font-size:17px">' + gs.missed.slice(0, 8).map(function (m) { return '<li>' + esc(m[0]) + ' → <b>' + esc(m[1]) + '</b></li>'; }).join('') + '</ul></div>' : ''; finish(c, Math.round(gs.right / gs.qs.length * 100)); return; }
    var q = gs.qs[gs.i]; counter(gs.i + 1, gs.qs.length);
    if (!q.sh) { var order = shuffle(q[1].map(function (_, i) { return i; })); q.sh = order; }
    var opts = q.sh.map(function (i) { return q[1][i]; });
    $('#gb').innerHTML = (q.tag ? '<div class="credit">' + esc(q.tag) + '</div>' : '') + (q.img ? '<div class="pic"><img src="img/' + q.img + '" style="max-height:230px" alt=""></div>' : '') + (q.svg ? '<div class="pic">' + q.svg + '</div>' : '') + '<div class="prompt">' + esc(q[0]) + '</div>' + optsHTML(opts, 'mcq', opts.some(function (o) { return String(o).length > 26; })) + '<div class="why" id="why"></div>';
    gs.okPos = q.sh.indexOf(q[2]);
  }
  function mcqPick(c, gs, i) {
    var q = gs.qs[gs.i], btns = $$('.opt', $('#gb'));
    if (btns[0].disabled) return;
    afterAnswer(btns, gs.okPos, i);
    if (i === gs.okPos) gs.right++; else gs.missed.push([q[0], q[1][q[2]]]);
    $('#why').innerHTML = (i === gs.okPos ? '✓ ' : '✗ ') + esc(q[3] || '') + '<br><button class="big" style="width:100%;margin-top:10px" data-nav data-act="next" data-first>Next ›</button>';
    $('#why [data-first]').focus();
    if (window.Fun) Fun.pop(i === gs.okPos, $('#why [data-first]'));
  }
  // the same facts asked in reverse: here is the answer, which question does it go with?
  function backwards(t) {
    var n = {}, c = (t.cards || []).filter(function (x) { return !x.hide && String(x[0]).length < 95 && !/^(“|Read:|Heart rate|Best fix)/.test(x[0]); });
    c.forEach(function (x) { var k = String(x[1]).toLowerCase(); n[k] = (n[k] || 0) + 1; });
    return c.filter(function (x) { return n[String(x[1]).toLowerCase()] === 1 && String(x[1]).length > 2; });
  }
  function mcqFromCards(cards, n) {
    cards = cards.filter(function (x) { return !x[3] && !x.hide; });
    var answers = uniq(cards.map(function (x) { return x[1]; }));
    return shuffle(cards).slice(0, n || 10).map(function (cd) {
      var wrong = shuffle(answers.filter(function (a) { return a !== cd[1]; })).slice(0, 3);
      var q = [cd[0], [cd[1]].concat(wrong), 0, '']; if (cd[2]) q.img = cd[2]; return q;
    });
  }

  var GAMES = {
    quiz: { init: function (g, t) { return mcqInit(shuffle(t.quiz).slice(0, 15)); }, draw: function (c, g, t, gs) { mcqDraw(c, gs); } },
    mcqback: { init: function (g, t) { var c = backwards(t); return mcqInit(shuffle(c).slice(0, 10).map(function (x) { return ['The answer is: ' + x[1], [x[0]].concat(shuffle(c.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[0]; })), 0, x[3] || '']; })); }, draw: function (c, g, t, gs) { mcqDraw(c, gs); } },
    mcqcards: { init: function (g, t) { return mcqInit(mcqFromCards(t.cards, 10)); }, draw: function (c, g, t, gs) { mcqDraw(c, gs); } },
    mcqPairs: { init: function (g, t) { return mcqInit(mcqFromCards(t.pairs.map(function (p) { return ['Which region is the ' + p[1].toLowerCase() + '?', p[0]]; }), g.n || 10)); }, draw: function (c, g, t, gs) { mcqDraw(c, gs); } },
    mcqlist: { init: function (g) { return mcqInit(shuffle(g.qs.map(function (q) { return [q[0], q[1], q[2], '']; }))); }, draw: function (c, g, t, gs) { mcqDraw(c, gs); } },
    pick: { init: function (g) { var names = g.items.map(function (x) { return x[1]; }); return mcqInit(shuffle(g.items).map(function (x) { var q = [g.q || 'Which white blood cell is this?', [x[1]].concat(shuffle(names.filter(function (n) { return n !== x[1]; })).slice(0, 3)), 0, '']; q.img = x[0]; q.tag = 'Image: ' + (g.credit || ''); return q; })); }, draw: function (c, g, t, gs) { mcqDraw(c, gs); } },

    // match: left items, right items; tap one on each side
    match: {
      init: function (g, t) {
        var pairs = g.fromPairs ? shuffle(t.pairs).slice(0, g.n || 6) : g.pairs.slice();
        if (g.pairs && g.pairs.length > 6) pairs = shuffle(g.pairs).slice(0, 6);
        return { pairs: pairs, L: shuffle(pairs.map(function (_, i) { return i; })), R: shuffle(pairs.map(function (_, i) { return i; })), done: {}, sel: null, miss: 0 };
      },
      draw: function (c, g, t, gs) {
        var p = gs.pairs; counter(Object.keys(gs.done).length, p.length);
        $('#gb').innerHTML = '<div class="prompt" style="font-size:19px">Tap a left card, then its match on the right.</div><div class="opts">' +
          gs.L.map(function (i, k) { return '<button class="opt' + (gs.done[i] ? ' ok done' : gs.sel === i ? ' sel' : '') + '" data-nav data-act="mL" data-i="' + i + '" style="grid-column:1;grid-row:' + (k + 1) + '"' + (k ? '' : ' data-first') + '>' + esc(p[i][0]) + '</button>'; }).join('') +
          gs.R.map(function (i, k) { return '<button class="opt' + (gs.done[i] ? ' ok done' : '') + '" data-nav data-act="mR" data-i="' + i + '" style="grid-column:2;grid-row:' + (k + 1) + '">' + esc(p[i][1]) + '</button>'; }).join('') + '</div>';
      }
    },
    // sort: one item at a time into bins
    sort: {
      init: function (g) { return { items: shuffle(g.items), i: 0, right: 0 }; },
      draw: function (c, g, t, gs) {
        if (gs.i >= gs.items.length) { finish(c, Math.round(gs.right / gs.items.length * 100)); return; }
        counter(gs.i + 1, gs.items.length);
        $('#gb').innerHTML = '<div class="prompt" style="font-size:19px">Where does it go?</div><div class="sortitem">' + esc(gs.items[gs.i][0]) + '</div>' + optsHTML(g.bins, 'bin', g.bins.length === 3 && false) + '<div class="why" id="why"></div>';
      }
    },
    // order: tap in the right sequence
    order: {
      init: function (g) { return { sh: shuffle(g.items.map(function (_, i) { return i; })), n: 0, miss: 0 }; },
      draw: function (c, g, t, gs) {
        counter(gs.n, g.items.length);
        $('#gb').innerHTML = '<div class="prompt" style="font-size:19px">Tap them in order – first one first.</div><div class="seq">' + g.items.slice(0, gs.n).map(function (x, i) { return '<span>' + (i + 1) + '. ' + esc(x) + '</span>'; }).join('') + '</div><div class="opts">' +
          gs.sh.map(function (i, k) { return '<button class="opt' + (i < gs.n ? ' ok done' : '') + '" data-nav data-act="ord" data-i="' + i + '"' + (k ? '' : ' data-first') + '>' + esc(g.items[i]) + '</button>'; }).join('') + '</div>';
      }
    },
    // hot: picture with spots. mode tap = find the named part; mode name = pick the name of the glowing spot
    hot: {
      init: function (g) { return { q: shuffle(g.spots.map(function (_, i) { return i; })), i: 0, right: 0, tried: 0 }; },
      draw: function (c, g, t, gs) {
        if (gs.i >= gs.q.length) { finish(c, Math.round(gs.right / gs.q.length * 100)); return; }
        counter(gs.i + 1, gs.q.length);
        var tgt = gs.q[gs.i], name = g.mode === 'name';
        var h = '<div class="prompt">' + (name ? 'What is the <span>glowing</span> spot?' : 'Find: <span>' + esc(g.spots[tgt][2]) + '</span>') + '</div>' + hotPic(g, function (sp, i) {
          if (name) return i === tgt ? 'pulse' : (gs.doneSpots && gs.doneSpots[i] ? 'ok' : '');
          return gs.doneSpots && gs.doneSpots[i] ? 'ok' : '';
        }, !name);
        if (g.note) h += '<div class="credit">' + esc(g.note) + '</div>';
        if (name) { var names = g.spots.map(function (s) { return s[2]; }); gs.opts = shuffle([names[tgt]].concat(shuffle(names.filter(function (n) { return n !== names[tgt]; })).slice(0, 3))); h += optsHTML(gs.opts, 'hname'); }
        $('#gb').innerHTML = h;
      }
    },
    hotorder: {
      init: function () { return { n: 0, miss: 0 }; },
      draw: function (c, g, t, gs) {
        if (gs.n >= g.spots.length) { finish(c, Math.max(0, Math.round(100 - gs.miss / g.spots.length * 50))); return; }
        counter(gs.n, g.spots.length);
        $('#gb').innerHTML = '<div class="prompt">Tap step <span>' + (gs.n + 1) + '</span> of the blood flow</div>' + hotPic(g, function (sp, i) { return i < gs.n ? 'ok' : ''; }, true, function (i) { return i < gs.n ? (i + 1) : ''; }) + '<div class="seq">' + g.spots.slice(0, gs.n).map(function (s, i) { return '<span>' + (i + 1) + ' ' + esc(s[2]) + '</span>'; }).join('') + '</div>';
      }
    },
    paint: {
      init: function (g) {
        var idx = g.spots.map(function (_, i) { return i; }).filter(function (i) { return !g.only || g.only.indexOf(g.spots[i][2]) >= 0; });
        return { idx: idx, sel: null, painted: {}, miss: 0 };
      },
      draw: function (c, g, t, gs) {
        var cats = Object.keys(g.colors), done = Object.keys(gs.painted).length;
        if (done >= gs.idx.length) { finish(c, Math.max(0, Math.round(100 - gs.miss / gs.idx.length * 50))); return; }
        counter(done, gs.idx.length);
        $('#gb').innerHTML = '<div class="prompt" style="font-size:19px">Pick a color, then tap the part it belongs to.</div>' +
          hotPic(g, function (sp, i) { return gs.idx.indexOf(i) < 0 ? 'hide' : ''; }, true, null, function (i) { return gs.painted[i] ? g.colors[gs.painted[i]] : null; }) +
          '<div class="opts">' + cats.map(function (k, i) { return '<button class="chip' + (gs.sel === k ? ' sel' : '') + '" data-nav data-act="chip" data-k="' + esc(k) + '"' + (i ? '' : ' data-first') + '><i style="background:' + g.colors[k] + ';color:' + g.colors[k] + '"></i>' + esc(k) + '</button>'; }).join('') + '</div>';
      }
    },
    // label: drag (or tap) a name onto its spot
    label: {
      init: function (g) { return { tray: shuffle(g.spots.map(function (_, i) { return i; })), placed: {}, sel: null, miss: 0 }; },
      draw: function (c, g, t, gs) {
        var done = Object.keys(gs.placed).length;
        if (done >= g.spots.length) { finish(c, Math.max(0, Math.round(100 - gs.miss / g.spots.length * 40))); return; }
        counter(done, g.spots.length);
        var left = gs.tray.filter(function (i) { return !gs.placed[i]; });
        if (gs.sel != null && gs.placed[gs.sel]) gs.sel = null;
        $('#gb').innerHTML = '<div class="prompt" style="font-size:18px">' + (gs.sel != null ? 'Drop <span>' + esc(g.spots[gs.sel][2]) + '</span> on its spot' : 'Drag a name onto its spot – or tap name, then spot') + '</div><div class="lblrow' + (g.wide ? ' wide' : '') + '">' +
          hotPic(g, function (sp, i) { return gs.placed[i] ? 'ok' : ''; }, true, function (i) { return gs.placed[i] ? '✓<span class="tag">' + esc(g.spots[i][2]) + '</span>' : ''; }) +
          '<div class="tray">' + left.map(function (i, k) { return '<button class="chip lchip' + (gs.sel === i ? ' sel' : '') + '" data-nav data-act="lchip" data-i="' + i + '"' + (k ? '' : ' data-first') + '>' + esc(g.spots[i][2]) + '</button>'; }).join('') + '</div></div>';
      }
    },
    punnett: {
      init: function (g) { return { ci: 0, cell: 0, right: 0, tot: 0 }; },
      draw: function (c, g, t, gs) {
        if (gs.ci >= g.crosses.length) { finish(c, Math.round(gs.right / gs.tot * 100)); return; }
        var cr = g.crosses[gs.ci], a = cr[0].split(''), b = cr[1].split('');
        var cells = []; a.forEach(function (x) { b.forEach(function (y) { cells.push([x, y].sort(function (p, q) { return p === p.toUpperCase() && q !== q.toUpperCase() ? -1 : p !== p.toUpperCase() && q === q.toUpperCase() ? 1 : 0; }).join('')); }); });
        // grid order: rows = parent 1 alleles, cols = parent 2 alleles
        counter(gs.ci + 1, g.crosses.length);
        var L = a[0].toUpperCase(), l = L.toLowerCase();
        var g2 = '<div class="pun"><div></div><div class="h">' + b[0] + '</div><div class="h">' + b[1] + '</div>' +
          [0, 1].map(function (r) { return '<div class="h">' + a[r] + '</div>' + [0, 1].map(function (k) { var i = r * 2 + k; return '<div class="c"' + (i === gs.cell ? ' style="border-color:var(--acc);box-shadow:0 0 16px var(--gl)"' : '') + '>' + (i < gs.cell ? cells[i] : i === gs.cell ? '?' : '') + '</div>'; }).join(''); }).join('') + '</div>';
        gs.cells = cells; gs.choices = [L + L, L + l, l + l];
        $('#gb').innerHTML = '<div class="prompt">' + cr[0] + ' × ' + cr[1] + ' – fill the glowing box</div>' + g2 + optsHTML(gs.choices, 'pun') + '<div class="why" id="why"></div>';
      }
    }
  };

  // Atom game: see an atom's shells, name the element, learn how it behaves
  var ELEM = 'H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,Na Sodium,Mg Magnesium,Al Aluminum,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon,K Potassium,Ca Calcium'.split(',').map(function (x, i) { var a = x.split(' '); return { z: i + 1, sym: a[0], name: a[1] }; });
  function shells(z) { var out = [], cap = [2, 8, 8, 2]; for (var i = 0; z > 0; i++) { var n = Math.min(z, cap[i]); out.push(n); z -= n; } return out; }
  function behave(e) {
    var sh = shells(e.z), v = sh[sh.length - 1], full = (sh.length === 1 ? v === 2 : v === 8);
    if (full) return 'Outer shell is full (' + v + ') → noble gas, doesn’t react.';
    if (e.z === 1) return '1 outer electron → shares it (nonmetal, covalent bonds, e.g. H₂O).';
    if (e.z === 5) return '3 outer electrons, but boron is a metalloid → it shares them (covalent).';
    if (v <= 3) return v + ' outer electron' + (v > 1 ? 's' : '') + ' → GIVES them away → metal, becomes +' + v + ' ion (oxidized, LEO).';
    if (v === 4) return '4 outer electrons → shares them (covalent), e.g. carbon in CO₂.';
    return v + ' outer electrons → GRABS ' + (8 - v) + ' more → nonmetal, becomes −' + (8 - v) + ' ion (reduced, GER).';
  }
  function atomSVG(z) {
    var sh = shells(z), W = 300, c = 150, s = '<svg viewBox="0 0 300 300" width="230" height="230" style="background:#0b1424;border-radius:14px">';
    s += '<circle cx="150" cy="150" r="34" fill="#ff5a6e"/><text x="150" y="146" font-size="18" font-weight="700" fill="#fff" text-anchor="middle">' + z + 'p⁺</text><text x="150" y="166" font-size="13" fill="#fff" text-anchor="middle">nucleus</text>';
    sh.forEach(function (n, i) { var r = 60 + i * 30; s += '<circle cx="150" cy="150" r="' + r + '" fill="none" stroke="#ff9f43" stroke-width="2"/>'; for (var k = 0; k < n; k++) { var a = k / n * 2 * Math.PI - Math.PI / 2; s += '<circle cx="' + (c + r * Math.cos(a)).toFixed(1) + '" cy="' + (c + r * Math.sin(a)).toFixed(1) + '" r="8" fill="#4d8bff" stroke="#fff" stroke-width="2"/>'; } });
    return s + '</svg>';
  }
  GAMES.atomq = { init: function (g) {
    var pool = shuffle(ELEM.slice()).slice(0, g.n || 10);
    return mcqInit(pool.map(function (e) {
      var wrong = shuffle(ELEM.filter(function (x) { return x !== e && Math.abs(x.z - e.z) <= 4; })).slice(0, 3).map(function (x) { return x.name + ' (' + x.sym + ')'; });
      var q = ['Count the electrons: which element is this? (shells: ' + shells(e.z).join(', ') + ')', [e.name + ' (' + e.sym + ')'].concat(wrong), 0, e.name + ': ' + behave(e)]; q.svg = atomSVG(e.z); return q;
    }));
  }, draw: function (c, g, t, gs) { mcqDraw(c, gs); } };
  GAMES.behave = { init: function (g) {
    var opts = ['Gives electrons (metal)', 'Grabs electrons (nonmetal)', 'Shares electrons', 'Doesn’t react (full shell)'];
    var pool = shuffle(ELEM.slice()).slice(0, g.n || 10);
    return mcqInit(pool.map(function (e) { var b = behave(e), k = /full/.test(b) ? 3 : /GIVES/.test(b) ? 0 : /GRABS/.test(b) ? 1 : 2; var q = ['What does ' + e.name + ' (' + e.sym + ') do with its outer electrons?', opts.slice(), k, b]; q.svg = atomSVG(e.z); return q; }));
  }, draw: function (c, g, t, gs) { mcqDraw(c, gs); } };
  GAMES.matchcards = { init: function (g, t) { return GAMES.match.init({ pairs: shuffle(t.cards.filter(function (x) { return !x[3] && !x.hide; })).slice(0, g.n || 6) }, t); }, draw: GAMES.match.draw };
  GAMES.match.initOrig = GAMES.match.init;

  function hotPic(g, cls, tappable, label, fill) {
    return '<div class="hotwrap' + (g.xray ? ' pic xr' : '') + '" style="' + (g.xray ? 'background:#000' : '') + '"><img src="img/' + g.img + '" alt=""' + (g.xray ? ' class="xray"' : '') + '>' +
      g.spots.map(function (sp, i) {
        var k = cls(sp, i); if (k === 'hide') return '';
        var f = fill && fill(i);
        return '<button class="spot ' + k + '" style="left:' + sp[0] + '%;top:' + sp[1] + '%' + (f ? ';background:' + f : '') + '"' + (tappable ? ' data-nav data-act="spot" data-i="' + i + '"' : ' tabindex="-1"') + ' aria-label="spot ' + (i + 1) + '">' + (label ? label(i) : '') + '</button>';
      }).join('') + '</div>';
  }

  // ---------- practice test ----------
  SCREENS.test = function (c) {
    document.documentElement.style.setProperty('--acc', '#3fe0ff');
    if (!c.gs) {
      var all = [];
      D.subjects.forEach(function (s) { s.topics.forEach(function (t) { (t.quiz || []).forEach(function (q) { var x = q.slice(); x.tag = s.short + ' · ' + t.t; x.hi = t.hi; all.push(x); }); }); });
      // weight high-priority topics: draw 25 with 2/3 from likely topics
      var hi = shuffle(all.filter(function (q) { return q.hi; })), lo = shuffle(all.filter(function (q) { return !q.hi; }));
      c.gs = mcqInit(shuffle(hi.slice(0, 17).concat(lo.slice(0, 8))));
    }
    app.innerHTML = header('Practice test', { right: '<span class="cnt" id="gc"></span>' }) + '<div class="body"><div class="page" id="gb"></div></div>';
    mcqDraw(c, c.gs);
  };

  // ---------- Nurse Shai videos ----------
  var SHAI_LIST = 'PLcGtDw5X3zMRLhrfBTW6nOYCSy4kyY4oG';
  function shaiItems() { try { var c = JSON.parse(localStorage.getItem('victor-shai-v1') || 'null'); return c && c.length ? c : null; } catch (e) { return null; } }
  function isPractice(n) { return !/review/i.test(n) && /practice\s*(test|problems?|questions?)|\d+\s*questions|questions with answers/i.test(n); }
  SCREENS.video = function (c) {
    document.documentElement.style.setProperty('--acc', '#b493ff');
    var items = shaiItems();
    var h = header('Nurse Shai videos') + '<div class="body">';
    if (!items) { h += '<p class="sub">Loading her playlist…</p>'; loadShai(); }
    else {
      var spots = {}; try { spots = JSON.parse(localStorage.getItem('victor-video-spots-v1') || '{}'); } catch (e) {}
      var les = items.filter(function (x) { return !isPractice(x[1]); }), pr = items.filter(function (x) { return isPractice(x[1]); });
      var row = function (x, i) { var sp = spots[x[0]]; var tsec = sp && (sp.t || sp); return '<button class="row" data-nav data-act="play" data-id="' + esc(x[0]) + '" data-n="' + esc(x[1]) + '"' + (i ? '' : ' data-first') + '><b>' + esc(x[1]) + (tsec > 5 ? '<small>Resume at ' + Math.floor(tsec / 60) + ':' + ('0' + Math.floor(tsec % 60)).slice(-2) + '</small>' : '') + '</b>' + (/2\.0/.test(x[1]) ? '<span class="badge b2">2.0</span>' : '') + '</button>'; };
      h += '<p class="sub">' + les.length + ' lessons' + (pr.length ? ' · ' + pr.length + ' practice-question videos at the bottom' : '') + '</p>' + les.map(row).join('') + (pr.length ? '<h2 style="margin:14px 0 8px">Practice-question videos</h2>' + pr.map(function (x) { return row(x, 1); }).join('') : '');
    }
    app.innerHTML = h + '</div>';
  };
  var shaiLoading = false;
  function loadShai() {
    if (shaiLoading) return; shaiLoading = true;
    var holder = document.createElement('div'); holder.id = 'shaiProbe'; holder.style.cssText = 'position:fixed;width:1px;height:1px;left:-10px;top:-10px;opacity:0;pointer-events:none'; document.body.appendChild(holder);
    withYT(function () {
      var pl = new YT.Player('shaiProbe', { width: 1, height: 1, playerVars: { listType: 'playlist', list: SHAI_LIST, autoplay: 0 }, events: { onReady: function () {
        var tries = 0, poll = setInterval(function () {
          var ids = (pl.getPlaylist && pl.getPlaylist()) || [];
          if (ids.length || ++tries > 20) {
            clearInterval(poll); try { pl.destroy(); } catch (e) {}
            if (!ids.length) { shaiLoading = false; return; }
            Promise.all(ids.map(function (id, i) { return fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)).then(function (r) { return r.json(); }).then(function (j) { return [id, j.title]; }).catch(function () { return [id, 'HESI A2 · video ' + (i + 1)]; }); })).then(function (items) {
              try { localStorage.setItem('victor-shai-v1', JSON.stringify(items)); } catch (e) {}
              if (cur.s === 'video') show(true);
            });
          }
        }, 400);
      } } });
    });
  }
  function withYT(fn) {
    if (window.YT && YT.Player) return fn();
    var prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = function () { if (prev) prev(); fn(); };
    if (!document.getElementById('ytapi')) { var s = document.createElement('script'); s.id = 'ytapi'; s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s); }
  }
  SCREENS.videoplay = function (c) {
    var spots = {}; try { spots = JSON.parse(localStorage.getItem('victor-video-spots-v1') || '{}'); } catch (e) {}
    var sp = spots[c.id]; var start = Math.max(0, Math.floor((sp && (sp.t || sp)) || 0) - 3);
    app.innerHTML = header(esc(c.n)) + '<div class="body"><div class="page"><div style="position:relative"><div id="vp" class="vid"></div><button class="vrest" data-nav data-act="vrest" data-first aria-label="Video (resting)"></button></div><div class="ctrl"><button class="big" data-nav data-act="vk" data-d="-30">«30</button><button class="big" data-nav data-act="vk" data-d="-10">«10</button><button class="big" data-nav data-act="vk" data-d="0">⏯</button><button class="big" data-nav data-act="vk" data-d="10">10»</button><button class="big" data-nav data-act="vk" data-d="30">30»</button></div><p class="sub" style="text-align:center">Resting on the video · press down for controls · saves your spot</p></div></div>';
    var player, timer;
    withYT(function () {
      player = new YT.Player('vp', { videoId: c.id, playerVars: { autoplay: 1, playsinline: 1, rel: 0, start: start }, events: { onReady: function () { c.player = player; } } });
      c.player = player;
      timer = setInterval(function () { try { var tt = player.getCurrentTime(); if (tt > 1) { var all = JSON.parse(localStorage.getItem('victor-video-spots-v1') || '{}'); all[c.id] = { t: tt, at: Date.now() }; localStorage.setItem('victor-video-spots-v1', JSON.stringify(all)); localStorage.setItem('victor-video-last-v1', JSON.stringify({ id: c.id, name: c.n, cat: 'Nurse Shai' })); } } catch (e) {} }, 2000);
    });
    cleanup = function () { clearInterval(timer); try { player && player.destroy(); } catch (e) {} };
  };

  // ---------- animations ----------
  var ANIM = {}, ANIM_RUN = {}, MOVING = window.HESI_ANIM || {};
  Object.keys(MOVING).forEach(function (k) { ANIM[k] = MOVING[k].html; ANIM_RUN[k] = MOVING[k].run; });
  // blood flow on Nurse Shai's heart (path points are % of the picture)
  var FLOW = [[37.3, 13, 'Superior & inferior vena cava (1)'], [37.3, 34.2], [37, 48.9, 'Right atrium (2)'], [36, 64.4, 'Tricuspid valve (3)'], [44, 73.3, 'Right ventricle (4)'], [47.3, 61.9], [42.7, 58.3, 'Pulmonary semilunar valve (5)'], [46, 45.6, 'Pulmonary artery (6)'], [50.7, 31], [57.3, 24.5], [64, 23.6], [69.3, 23.6, '→ Lungs pick up O₂'], [72.7, 35.9, 'Pulmonary veins'], [66, 38.3], [58, 42.4, 'Left atrium (7)'], [60.3, 55.4, 'Mitral / bicuspid valve (8)'], [62, 70.1, 'Left ventricle (9)'], [58, 61.9], [52, 45.6, 'Aortic valve'], [48.7, 31, 'Aorta (10)'], [49.3, 16.3], [46.7, 9, '→ The body']];
  ANIM.flow = function (p) {
    return '<div class="pic" style="background:#fff;position:relative"><img src="img/' + p.img + '" alt="Heart" style="max-height:255px"><svg class="overlay" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline id="trail" fill="none" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" style="stroke-width:5px;opacity:.85"/></svg><div id="dot" style="position:absolute;width:22px;height:22px;margin:-11px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 16px #fff"></div></div><div class="stepcap" id="cap"></div><button class="big" data-nav data-act="replay-anim">▶ Replay</button>';
  };
  ANIM_RUN.flow = function (root) { return runPath(root, FLOW, 11, 260); };
  function runPath(root, pts, redFrom, msPer, colors) {
    colors = colors || ['#2f6bff', '#ff2e45'];
    var dot = $('#dot', root), cap = $('#cap', root), trail = $('#trail', root), i = 0, t0 = performance.now(), raf, seen = [];
    function frame(now) {
      var k = Math.max(0, (now - t0) / msPer); i = Math.floor(k);
      if (i >= pts.length - 1) { i = pts.length - 1; k = i; }
      var a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], f = k - i;
      var x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, col = i >= redFrom ? colors[1] : colors[0];
      dot.style.left = x + '%'; dot.style.top = y + '%'; dot.style.background = col; dot.style.boxShadow = '0 0 18px ' + col;
      if (a[2] && cap.textContent !== a[2]) cap.textContent = a[2];
      seen = pts.slice(0, i + 1).map(function (p) { return p[0] + ',' + p[1]; }); seen.push(x + ',' + y);
      trail.setAttribute('points', seen.join(' ')); trail.style.stroke = col;
      if (i < pts.length - 1) raf = requestAnimationFrame(frame);
      else setTimeout(function () { t0 = performance.now(); raf = requestAnimationFrame(frame); }, 1800);
    }
    raf = requestAnimationFrame(frame);
    return function () { cancelAnimationFrame(raf); };
  }
  // conduction path on the blue x-ray chest
  var COND = [[45.4, 50.1, 'SA node – the pacemaker fires'], [46.5, 54.3], [49.7, 57.8, 'AV node – short pause'], [51, 59.9, 'Bundle of His'], [52.9, 65.6, 'Bundle branches'], [54.8, 71.9], [57.4, 74, 'Purkinje fibers – ventricles squeeze'], [59.4, 66.3], [58.7, 60.6]];
  ANIM.cond = function (p) {
    return '<div class="pic xr" style="position:relative"><img src="img/' + p.img + '" alt="Heart" style="max-height:255px"><svg class="overlay" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline id="trail" fill="none" vector-effect="non-scaling-stroke" style="stroke-width:5px;opacity:.9"/></svg><div id="dot" style="position:absolute;width:20px;height:20px;margin:-10px;border-radius:50%;border:3px solid #fff"></div></div><div class="stepcap" id="cap"></div><button class="big" data-nav data-act="replay-anim">▶ Replay</button>';
  };
  ANIM_RUN.cond = function (root) { return runPath(root, COND, 99, 520, ['#ffe14d', '#ffe14d']); };
  // mitosis: drawn cell stepping through the phases
  ANIM.mitosis = function () { return '<div class="pic dark" style="padding:6px"><svg id="mit" class="anim" viewBox="0 0 400 230" style="width:540px;max-width:100%;max-height:215px"></svg></div><div class="stepcap" id="cap"></div><button class="big" data-nav data-act="replay-anim">▶ Replay</button>'; };
  ANIM_RUN.mitosis = function (root) {
    var svg = $('#mit', root), cap = $('#cap', root), k = 0, T;
    var chrom = function (x, y, r, c, half) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')">' + (half !== 2 ? '<rect x="-4" y="-16" width="8" height="32" rx="4" fill="' + c + '"/>' : '') + (half !== 1 ? '<rect x="6" y="-16" width="8" height="32" rx="4" fill="' + c + '" opacity=".85"/>' : '') + '</g>'; };
    var C = ['#ff5a8a', '#5ab0ff', '#ffd24a', '#6dffb0'];
    var cell = function (cx, rx) { return '<ellipse cx="' + cx + '" cy="115" rx="' + rx + '" ry="95" fill="rgba(63,224,255,.10)" stroke="#3fe0ff" stroke-width="3"/>'; };
    var F = [
      ['Interphase – DNA copies itself', cell(200, 170) + '<circle cx="200" cy="115" r="55" fill="rgba(180,147,255,.25)" stroke="#b493ff" stroke-width="3" stroke-dasharray=""/><path d="M170 100 q15 -20 30 0 t30 0 M175 130 q15 20 30 0 t25 5" stroke="#ff5a8a" stroke-width="5" fill="none"/>'],
      ['Prophase – chromosomes condense, nucleus breaks down', cell(200, 170) + '<circle cx="200" cy="115" r="58" fill="none" stroke="#b493ff" stroke-width="3" stroke-dasharray="8 10"/>' + chrom(175, 95, 20, C[0]) + chrom(225, 90, -30, C[1]) + chrom(180, 140, -15, C[2]) + chrom(222, 138, 40, C[3])],
      ['Metaphase – line up in the Middle', cell(200, 170) + '<line x1="200" y1="25" x2="200" y2="205" stroke="#fff" stroke-dasharray="4 6" opacity=".5"/>' + [0, 1, 2, 3].map(function (i) { return chrom(195, 55 + i * 40, 0, C[i]); }).join('') + '<path d="M50 115 L195 55 M50 115 L195 95 M50 115 L195 135 M50 115 L195 175 M350 115 L209 55 M350 115 L209 95 M350 115 L209 135 M350 115 L209 175" stroke="#ffffff" stroke-width="1" opacity=".35"/>'],
      ['Anaphase – pulled Apart', cell(200, 180) + [0, 1, 2, 3].map(function (i) { return chrom(120, 55 + i * 40, 0, C[i], 1) + chrom(262, 55 + i * 40, 0, C[i], 2); }).join('') + '<path d="M40 115 L116 55 M40 115 L116 175 M360 115 L278 55 M360 115 L278 175" stroke="#fff" opacity=".35"/>'],
      ['Telophase – Two nuclei form', '<path d="M30 115 C30 10 190 10 200 60 C210 10 370 10 370 115 C370 220 210 220 200 170 C190 220 30 220 30 115Z" fill="rgba(63,224,255,.10)" stroke="#3fe0ff" stroke-width="3"/>' + '<circle cx="110" cy="115" r="50" fill="none" stroke="#b493ff" stroke-width="3"/><circle cx="290" cy="115" r="50" fill="none" stroke="#b493ff" stroke-width="3"/>' + [0, 1, 2, 3].map(function (i) { return chrom(90 + (i % 2) * 34, 95 + Math.floor(i / 2) * 40, 10, C[i], 1) + chrom(270 + (i % 2) * 34, 95 + Math.floor(i / 2) * 40, -10, C[i], 2); }).join('')],
      ['Cytokinesis – 2 identical cells', '<ellipse cx="105" cy="115" rx="90" ry="88" fill="rgba(63,224,255,.10)" stroke="#3fe0ff" stroke-width="3"/><ellipse cx="295" cy="115" rx="90" ry="88" fill="rgba(63,224,255,.10)" stroke="#3fe0ff" stroke-width="3"/><circle cx="105" cy="115" r="42" fill="rgba(180,147,255,.25)" stroke="#b493ff" stroke-width="3"/><circle cx="295" cy="115" r="42" fill="rgba(180,147,255,.25)" stroke="#b493ff" stroke-width="3"/>']
    ];
    function step() { svg.innerHTML = F[k][1]; cap.textContent = F[k][0]; k = (k + 1) % F.length; T = setTimeout(step, k === 0 ? 2600 : 2000); }
    step();
    return function () { clearTimeout(T); };
  };
  // osmosis: water dots cross the membrane toward the salty side
  ANIM.osmosis = function (p) { return '<div class="pic dark" style="padding:6px"><svg id="osm" class="anim" viewBox="0 0 400 240" style="width:540px;max-width:100%;max-height:215px"></svg></div><div class="stepcap" id="cap">Water moves toward MORE solute →</div><button class="big" data-nav data-act="zoom" data-src="img/' + p.img + '" data-x="0">See the textbook diagram</button>'; };
  ANIM_RUN.osmosis = function (root) {
    var svg = $('#osm', root), raf, t0 = performance.now();
    var sol = [[60, 170], [120, 150], [250, 160], [280, 120], [310, 180], [340, 140], [260, 200], [330, 210], [290, 160], [360, 190]];
    var W = []; for (var i = 0; i < 26; i++) W.push({ x: 20 + Math.random() * 160, y: 90 + Math.random() * 130, cross: i < 10 });
    function frame(now) {
      var t = Math.min(1, (Math.max(0, now - t0) % 9000) / 7000);
      var lvL = 80 + t * 40, lvR = 80 - t * 40;
      var h = '<rect x="10" y="20" width="380" height="210" rx="10" fill="none" stroke="#9dbdd2" stroke-width="3"/>' +
        '<rect x="12" y="' + lvL + '" width="186" height="' + (228 - lvL) + '" fill="rgba(63,160,255,.18)"/><rect x="202" y="' + lvR + '" width="186" height="' + (228 - lvR) + '" fill="rgba(63,160,255,.26)"/>' +
        '<line x1="200" y1="20" x2="200" y2="230" stroke="#ff4d6d" stroke-width="4" stroke-dasharray="10 7"/>' +
        '<text x="105" y="16" fill="#9dbdd2" font-size="13" text-anchor="middle">less solute</text><text x="295" y="16" fill="#9dbdd2" font-size="13" text-anchor="middle">more solute</text>';
      W.forEach(function (w, i) { var x = w.cross ? w.x + t * (220 + (i % 4) * 30 - w.x + 20) : w.x + Math.sin(now / 600 + i) * 6; var y = Math.max(w.cross ? lvR + 8 : lvL + 8, w.y + Math.cos(now / 700 + i) * 6); h += '<circle cx="' + Math.min(380, x) + '" cy="' + y + '" r="5" fill="#57b8ff"/>'; });
      sol.forEach(function (s) { h += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="9" fill="#ffbf1f"/>'; });
      svg.innerHTML = h + '<text x="200" y="236" fill="#ff8fa3" font-size="12" text-anchor="middle">semipermeable membrane</text>';
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return function () { cancelAnimationFrame(raf); };
  };

  // mini periodic table (first 36 elements) coloured metal / metalloid / nonmetal
  function ptable() {
    var E = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'.split(' ');
    var met = ['B', 'Si', 'Ge', 'As'], non = ['H', 'He', 'C', 'N', 'O', 'F', 'Ne', 'P', 'S', 'Cl', 'Ar', 'Se', 'Br', 'Kr'];
    var pos = function (i) { var n = i + 1; if (n === 1) return [1, 1]; if (n === 2) return [1, 18]; if (n <= 4) return [2, n - 2]; if (n <= 10) return [2, n + 8]; if (n <= 12) return [3, n - 10]; if (n <= 18) return [3, n]; return [4, n - 18]; };
    var col = function (e) { return met.indexOf(e) >= 0 ? '#ffbf1f' : non.indexOf(e) >= 0 ? '#7cff9e' : '#6fb7ff'; };
    return '<div class="pt">' + E.map(function (e, i) { var p = pos(i); return '<div style="grid-row:' + p[0] + ';grid-column:' + p[1] + ';background:' + col(e) + '">' + e + '</div>'; }).join('') + '</div><div class="legend"><span><i style="background:#6fb7ff"></i>Metal</span><span><i style="background:#ffbf1f"></i>Metalloid</span><span><i style="background:#7cff9e"></i>Nonmetal</span></div>';
  }
  function gallon() {
    var cup = '<span style="display:inline-block;width:18px;height:22px;margin:1px;border-radius:4px;background:#ff8fd0"></span>';
    var pint = '<span style="display:inline-flex;border:2px solid #7cff9e;border-radius:6px;padding:2px;margin:2px">' + cup + cup + '</span>';
    var qt = '<span style="display:inline-flex;border:2px solid #3fe0ff;border-radius:8px;padding:3px;margin:3px;flex-direction:column;align-items:center"><b style="font-size:14px;color:#3fe0ff">Q</b>' + pint + pint + '</span>';
    return '<div class="gal"><div style="border:3px solid #ffbf1f;border-radius:14px;padding:6px 8px;display:flex;align-items:flex-end"><b style="font-size:46px;color:#ffbf1f;margin-right:6px">G</b>' + qt + qt + qt + qt + '</div><div class="legend"><span><i style="background:#ffbf1f"></i>Gallon</span><span><i style="background:#3fe0ff"></i>Quart</span><span><i style="background:#7cff9e"></i>Pint</span><span><i style="background:#ff8fd0"></i>Cup</span></div></div>';
  }
  function punnettView(pp) {
    var a = pp[0].split(''), b = pp[1].split('');
    var cell = function (x, y) { return [x, y].sort(function (p) { return p === p.toUpperCase() ? -1 : 1; }).join(''); };
    return '<div class="pun"><div></div><div class="h">' + b[0] + '</div><div class="h">' + b[1] + '</div>' + a.map(function (x) { return '<div class="h">' + x + '</div><div class="c">' + cell(x, b[0]) + '</div><div class="c">' + cell(x, b[1]) + '</div>'; }).join('') + '</div>';
  }

  // ---------- zoom ----------
  var zoomEl = null;
  function openZoom(src, x) {
    zoomEl = document.createElement('div'); zoomEl.className = 'zoom';
    zoomEl.innerHTML = '<button class="back" data-nav data-act="back">‹</button><img src="' + src + '"' + (x === '1' ? ' class="xray"' : '') + ' style="background:' + (x === '1' ? '#000' : '#fff') + '">';
    document.body.appendChild(zoomEl);
    zoomEl.scrollLeft = (zoomEl.scrollWidth - zoomEl.clientWidth) / 2;
    zoomEl.querySelector('.back').focus();
  }
  function closeZoom() { zoomEl.remove(); zoomEl = null; var f = app.querySelector('.pic[data-nav]'); if (f) f.focus(); }

  // ---------- actions ----------
  function act(b) {
    var a = b.dataset.act, c = cur;
    if (a === 'back') return back();
    if (a === 'subj') return go({ s: 'subj', id: b.dataset.id });
    if (a === 'branch') { c.focus = '[data-act="branch"][data-i="' + b.dataset.i + '"]'; return go({ s: 'subj', id: c.id, br: +b.dataset.i }); }
    if (a === 'link') { location.href = b.dataset.href; return; }
    if (a === 'topic') { c.focus = '[data-id="' + b.dataset.id + '"]'; return go({ s: 'topic', sid: c.id, id: b.dataset.id }); }
    if (a === 'last') return go({ s: 'topic', sid: st.last[0], id: st.last[1] });
    if (a === 'test') return go({ s: 'test' });
    if (a === 'video') return go({ s: 'video' });
    if (a === 'play') { c.focus = '[data-id="' + b.dataset.id + '"]'; return go({ s: 'videoplay', id: b.dataset.id, n: b.dataset.n }); }
    if (a === 'vrest') { var pp = $('[data-act="vk"][data-d="0"]'); if (pp) pp.focus(); return; }
    if (a === 'vk') { var p = c.player; if (!p || !p.getCurrentTime) return; var d = +b.dataset.d; if (!d) { (p.getPlayerState() === 1 ? p.pauseVideo() : p.playVideo()); } else p.seekTo(Math.max(0, p.getCurrentTime() + d), true); return; }
    if (a === 'tab') { c.tab = b.dataset.tab; c.flip = false; return show(); }
    if (a === 'pg') return page(+b.dataset.d);
    if (a === 'zoom') return openZoom(b.dataset.src, b.dataset.x);
    if (a === 'replay-anim') return show();
    if (a === 'flip') { c.flip = !c.flip; show(); return; }
    if (a === 'rate') {
      var t = topic(c.sid, c.id), idx = c.order[c.ci]; st.known[t.id] = st.known[t.id] || {}; st.known[t.id][idx] = b.dataset.v === '1' ? 1 : 0; save();
      c.yay = b.dataset.v === '1'; toast(b.dataset.v === '1' ? '✓ Known' : 'Back in the pile');
      if (c.ci < c.order.length - 1) { c.ci++; c.flip = false; show(); } else { c.order = null; c.flip = false; toast('Deck done – reshuffled'); show(); }
      return;
    }
    if (a === 'game') { c.focus = '[data-act="game"][data-i="' + b.dataset.i + '"]'; return go({ s: 'game', sid: c.sid, tid: c.id, gi: +b.dataset.i, g: c.games[+b.dataset.i] }); }
    if (a === 'replay') { c.gs = null; c.review = ''; return show(); }
    var gs = c.gs, g = c.g;
    if (a === 'mcq') return mcqPick(c, gs, +b.dataset.i);
    if (a === 'next') { var fp = $('.fpop'); if (fp) fp.remove(); gs.i++; return redraw(); }
    if (a === 'mL') { gs.sel = +b.dataset.i; $$('.opt[data-act="mL"]').forEach(function (x) { x.classList.toggle('sel', +x.dataset.i === gs.sel); }); var r = $('.opt[data-act="mR"]:not(.done)'); if (r) r.focus(); return; }
    if (a === 'mR') {
      if (gs.sel == null) { toast('Pick a left card first'); return; }
      var i = +b.dataset.i;
      if (i === gs.sel) { gs.done[i] = 1; gs.sel = null; if (Object.keys(gs.done).length === gs.pairs.length) return finish(c, Math.max(0, Math.round(100 - gs.miss / gs.pairs.length * 40))); redraw(); var l = $('.opt[data-act="mL"]:not(.done)'); if (l) l.focus(); }
      else { gs.miss++; b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 500); }
      return;
    }
    if (a === 'bin') {
      var it = gs.items[gs.i], ok = g.bins[+b.dataset.i] === it[1], bs = $$('.opt', $('#gb'));
      if (bs[0].disabled) return;
      afterAnswer(bs, g.bins.indexOf(it[1]), +b.dataset.i); if (ok) gs.right++;
      setTimeout(function () { gs.i++; redraw(); }, ok ? 450 : 1100); return;
    }
    if (a === 'ord') {
      var oi = +b.dataset.i;
      if (oi === gs.n) { gs.n++; if (gs.n >= g.items.length) return finish(c, Math.max(0, Math.round(100 - gs.miss / g.items.length * 50))); redraw(); var nx = $('.opt[data-act="ord"]:not(.done)'); if (nx) nx.focus(); }
      else if (oi > gs.n) { gs.miss++; b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 500); }
      return;
    }
    if (a === 'spot') {
      var si = +b.dataset.i;
      if (g.type === 'hot') {
        var tgt = gs.q[gs.i];
        if (gs.lock) return;
        if (si === tgt) { gs.right += gs.tried ? 0 : 1; gs.tried = 0; gs.doneSpots = gs.doneSpots || {}; gs.doneSpots[si] = 1; b.classList.add('ok'); gs.lock = 1; setTimeout(function () { gs.lock = 0; gs.i++; redraw(); }, 450); }
        else { gs.tried = 1; b.classList.add('bad'); toast('That’s ' + esc(g.spots[si][2])); setTimeout(function () { b.classList.remove('bad'); }, 700); }
        return;
      }
      if (g.type === 'hotorder') { if (si === gs.n) { gs.n++; redraw(); var f = $('.spot:not(.ok)'); if (f) f.focus(); } else if (si > gs.n) { gs.miss++; b.classList.add('bad'); toast('Not yet – that’s step ' + (si + 1)); setTimeout(function () { b.classList.remove('bad'); }, 600); } return; }
      if (g.type === 'label') {
        if (gs.placed[si]) { toast('Already placed: ' + esc(g.spots[si][2])); return; }
        if (gs.sel == null) { toast('Pick a name first'); var lc = $('.lchip'); if (lc) lc.focus(); return; }
        if (gs.sel === si) { gs.placed[si] = 1; gs.sel = null; toast('✓ ' + esc(g.spots[si][2])); redraw(); var nl = $('.lchip'); if (nl) nl.focus(); }
        else { gs.miss++; b.classList.add('bad'); toast('Not there – try again'); setTimeout(function () { b.classList.remove('bad'); }, 600); }
        return;
      }
      if (g.type === 'paint') {
        if (!gs.sel) { toast('Pick a color first'); var ch = $('.chip'); if (ch) ch.focus(); return; }
        var want = g.assign ? g.assign[g.spots[si][2]] : g.spots[si][2];
        if (gs.painted[si]) return;
        if (want === gs.sel) { gs.painted[si] = gs.sel; toast('✓ ' + esc(g.spots[si][2])); redraw(); var nf = $('.spot[data-i="' + si + '"]'); if (nf) nf.focus(); }
        else { gs.miss++; b.classList.add('bad'); toast('That’s ' + esc(g.spots[si][2])); setTimeout(function () { b.classList.remove('bad'); }, 600); }
        return;
      }
    }
    if (a === 'hname') {
      var hb = $$('.opt', $('#gb')); if (hb[0].disabled) return;
      var right = gs.opts.indexOf(g.spots[gs.q[gs.i]][2]); afterAnswer(hb, right, +b.dataset.i);
      if (+b.dataset.i === right) gs.right++; gs.doneSpots = gs.doneSpots || {}; gs.doneSpots[gs.q[gs.i]] = 1;
      setTimeout(function () { gs.i++; redraw(); }, +b.dataset.i === right ? 500 : 1300); return;
    }
    if (a === 'lchip') { gs.sel = +b.dataset.i; redraw(); var fs = $('.spot:not(.ok)'); if (fs) fs.focus(); return; }
    if (a === 'chip') { gs.sel = b.dataset.k; $$('.chip').forEach(function (x) { x.classList.toggle('sel', x.dataset.k === gs.sel); }); var sp = $('.spot'); if (sp) sp.focus(); return; }
    if (a === 'pun') {
      var pb = $$('.opt', $('#gb')); if (pb[0].disabled) return;
      var want2 = gs.cells[gs.cell], ri = gs.choices.indexOf(want2); afterAnswer(pb, ri, +b.dataset.i); gs.tot++; if (+b.dataset.i === ri) gs.right++;
      setTimeout(function () { gs.cell++; if (gs.cell > 3) { gs.cell = 0; gs.ci++; } redraw(); }, +b.dataset.i === ri ? 400 : 1100); return;
    }
  }
  function redraw() {
    if (cur.s === 'test') { mcqDraw(cur, cur.gs); }
    else GAMES[cur.g.type].draw(cur, cur.g, topic(cur.sid, cur.tid), cur.gs);
    var f = $('#gb [data-first]') || $('#gb [data-nav]'); if (f && !app.contains(document.activeElement)) f.focus(); else if (f && !document.activeElement.closest('#gb')) f.focus(); else if (f && document.activeElement === document.body) f.focus();
    if (document.activeElement === document.body || !document.activeElement.isConnected) { if (f) f.focus(); }
  }
  function page(d) {
    var c = cur; if (c.s !== 'topic' || !c.pgKey) return false;
    var n = (c[c.pgKey] || 0) + d; if (n < 0 || n >= c.pgN) return false;
    c[c.pgKey] = n; c.flip = false; show();
    var keep = $('#pg [data-d="' + d + '"]'); if (keep && keep.style.visibility !== 'hidden') keep.focus();
    return true;
  }

  // ---------- input: tap, swipe, D-pad ----------
  document.addEventListener('click', function (e) {
    if (window.__noClick && Date.now() - window.__noClick < 300) return;
    var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    e.preventDefault(); act(b);
  });
  // drag & drop for label games (finger or mouse)
  var drag = null;
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('.lchip'); if (!b || !cur.gs) return;
    drag = { b: b, x: e.clientX, y: e.clientY, on: false, ghost: null };
  });
  document.addEventListener('pointermove', function (e) {
    if (!drag) return;
    if (!drag.on) {
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
      drag.on = true; drag.ghost = drag.b.cloneNode(true); drag.ghost.className = 'chip ghost'; document.body.appendChild(drag.ghost);
      cur.gs.sel = +drag.b.dataset.i; drag.b.classList.add('sel');
    }
    e.preventDefault();
    drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
    var over = document.elementFromPoint(e.clientX, e.clientY), sp = over && over.closest('.spot');
    $$('.spot.hov').forEach(function (x) { if (x !== sp) x.classList.remove('hov'); }); if (sp) sp.classList.add('hov');
  }, { passive: false });
  document.addEventListener('pointerup', function (e) {
    if (!drag) return; var d = drag; drag = null;
    if (!d.on) return;
    d.ghost.remove(); d.ghost = null;
    var over = document.elementFromPoint(e.clientX, e.clientY), sp = over && over.closest('.spot');
    window.__noClick = Date.now();
    if (sp && sp.dataset.act === 'spot') act(sp); else { cur.gs.sel = null; redraw(); }
  });
  document.addEventListener('pointercancel', function () { if (drag && drag.ghost) drag.ghost.remove(); drag = null; });
  var sx = 0, sy = 0, st0 = 0;
  document.addEventListener('touchstart', function (e) { var t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; st0 = Date.now(); }, { passive: true });
  document.addEventListener('touchend', function (e) {
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - st0 < 700) { if (zoomEl) return; if (!page(dx < 0 ? 1 : -1) && dx > 0 && cur.s !== 'game' && cur.s !== 'test') back(); }
  }, { passive: true });

  function navTargets() { var root = zoomEl || document; return [].slice.call(root.querySelectorAll('[data-nav]')).filter(function (x) { var r = x.getBoundingClientRect(); return r.width && r.height && !x.disabled && getComputedStyle(x).visibility !== 'hidden'; }); }
  function move(dir) {
    var list = navTargets(), a = document.activeElement;
    if (!list.length) return;
    if (list.indexOf(a) < 0) { list[0].focus(); return; }
    var r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, best = null, bd = 1e9;
    list.forEach(function (x) {
      if (x === a) return;
      var q = x.getBoundingClientRect(), qx = q.left + q.width / 2, qy = q.top + q.height / 2, dx = qx - cx, dy = qy - cy;
      var ok = dir === 'down' ? dy > 8 : dir === 'up' ? dy < -8 : dir === 'right' ? dx > 8 : dx < -8;
      if (!ok) return;
      var main = (dir === 'down' || dir === 'up') ? Math.abs(dy) : Math.abs(dx), side = (dir === "down" || dir === "up") ? Math.max(0, q.left - r.right, r.left - q.right) : (Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 4 ? 0 : 400 + Math.abs(dy)); // same row first
      // anything lined up counts as straight ahead, so a wide button never jumps over the row below it
      var dist = main + side * 2.2 + ((dir === "down" || dir === "up") ? Math.abs(dx) : Math.abs(dy)) * .15;
      if (dist < bd) { bd = dist; best = x; }
    });
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); }
    else if (dir === 'up') { var body = app.querySelector('.body'); if (body) body.scrollTop -= 120; }
    else if (dir === 'down') { var bd2 = app.querySelector('.body'); if (bd2) bd2.scrollTop += 120; }
  }
  window.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'Escape' || k === 'Backspace' || k === 'BrowserBack' || k === 'GoBack') { e.preventDefault(); back(); return; }
    if (zoomEl && /^Arrow/.test(k)) { e.preventDefault(); var z = zoomEl; z.scrollLeft += k === 'ArrowRight' ? 120 : k === 'ArrowLeft' ? -120 : 0; z.scrollTop += k === 'ArrowDown' ? 120 : k === 'ArrowUp' ? -120 : 0; return; }
    var a = document.activeElement, onCard = a && (a.dataset.act === 'flip' || a.closest && a.closest('.pager') || (cur.s === 'topic' && cur.tab === 'view' && a.classList && (a.classList.contains('pic') || a.classList.contains('big'))));
    if ((k === 'ArrowLeft' || k === 'ArrowRight') && cur.s === 'topic' && cur.tab !== 'games' && onCard) { e.preventDefault(); if (page(k === 'ArrowRight' ? 1 : -1)) return; }
    var dir = { ArrowDown: 'down', ArrowUp: 'up', ArrowLeft: 'left', ArrowRight: 'right' }[k];
    if (dir) { e.preventDefault(); move(dir); return; }
    if ((k === 'Enter' || k === ' ') && a && a.dataset && a.dataset.act) { e.preventDefault(); a.click(); }
  });
  window.addEventListener('message', function (e) { if (e.data === 'hesiBack') back(); });

  go({ s: 'home' });
  window.__hesi = { go: go, cur: function () { return cur; }, act: act };
})();
