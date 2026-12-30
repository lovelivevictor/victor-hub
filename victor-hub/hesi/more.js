/* Adds the extra questions (more-ap.js, more-eng.js) to the HESI data. New things always go at the END of a list,
   because Victor's saved progress remembers cards and games by their place. */
(function () {
  'use strict';
  var D = window.HESI;
  // where the TOPICS were seen most often. The questions are our own.
  var AP = ['nurse.org', 'Mometrix', 'Test-Guide', 'Pocket Prep'], EN = ['Mometrix', 'nurse.org', 'Test-Guide', 'CCRI'];
  var SRC = { muscles: AP, nerves: AP, repro: AP, speech: EN, joining: EN, reading: EN };
  var GAMES = {
    speech: [{ type: "sort", t: "Which job? People, action, detail", bins: ["Noun", "Verb", "Adjective", "Adverb"], items: [["honesty", "Noun"], ["Dallas", "Noun"], ["became", "Verb"], ["bandaged", "Verb"], ["friendly", "Adjective"], ["seven", "Adjective"], ["very", "Adverb"], ["never", "Adverb"], ["patiently", "Adverb"], ["anxious", "Adjective"]] },
      { type: "sort", t: "Position, junction or burst?", bins: ["Preposition", "Conjunction", "Interjection", "Pronoun"], items: [["between", "Preposition"], ["during", "Preposition"], ["because", "Conjunction"], ["nor", "Conjunction"], ["Wow!", "Interjection"], ["Oh no!", "Interjection"], ["everyone", "Pronoun"], ["theirs", "Pronoun"], ["although", "Conjunction"], ["against", "Preposition"]] },
      { type: "match", t: "Match the job", pairs: [["Noun", "Person, place, thing"], ["Pronoun", "Replaces a noun"], ["Adjective", "Describes a noun"], ["Verb", "Action or being"], ["Adverb", "Describes a verb"], ["Preposition", "Think position"], ["Conjunction", "Think junction"], ["Interjection", "Burst of emotion"]] }],
    sentences: [{ type: "sort", t: "Tell, ask, command or shout?", bins: ["Declarative", "Interrogative", "Imperative", "Exclamatory"], items: [["The room is cold.", "Declarative"], ["Did the patient eat?", "Interrogative"], ["Please close the door.", "Imperative"], ["What a beautiful day!", "Exclamatory"], ["Sit down.", "Imperative"], ["Her pulse is normal.", "Declarative"], ["We won!", "Exclamatory"], ["Who called?", "Interrogative"]] }],
    joining: [{ type: "sort", t: "Which kind of joiner?", bins: ["Coordinating", "Subordinating", "Correlative"], items: [["and", "Coordinating"], ["yet", "Coordinating"], ["so", "Coordinating"], ["because", "Subordinating"], ["unless", "Subordinating"], ["although", "Subordinating"], ["either … or", "Correlative"], ["both … and", "Correlative"], ["not only … but also", "Correlative"]] },
      { type: "sort", t: "Sentence or not?", bins: ["Complete", "Fragment", "Run-on", "Comma splice"], items: [["The nurse left.", "Complete"], ["Because she was late.", "Fragment"], ["In the waiting room.", "Fragment"], ["He slept he snored.", "Run-on"], ["He slept, he snored.", "Comma splice"], ["He slept, and he snored.", "Complete"], ["It rained we stayed.", "Run-on"], ["It rained, we stayed.", "Comma splice"]] }],
    reading: [{ type: "match", t: "Match the clue word", pairs: [["however", "Contrast"], ["for example", "Example"], ["therefore", "Result"], ["first, next", "Order of steps"], ["similarly", "Likeness"], ["in short", "Summary"]] }],
    muscles: [{ type: "sort", t: "Which muscle type?", bins: ["Skeletal", "Cardiac", "Smooth"], items: [["Voluntary", "Skeletal"], ["Moves bones", "Skeletal"], ["Biceps", "Skeletal"], ["Intercalated discs", "Cardiac"], ["Only in the heart", "Cardiac"], ["No stripes", "Smooth"], ["Wall of the gut", "Smooth"], ["Blood vessel walls", "Smooth"]] },
      { type: "match", t: "Match the muscle word", pairs: [["Tendon", "Muscle to bone"], ["Ligament", "Bone to bone"], ["Actin", "Thin filament"], ["Myosin", "Thick filament"], ["Abduction", "Away from midline"], ["Adduction", "Toward midline"]] }],
    nerves: [{ type: "sort", t: "Fight or rest?", bins: ["Sympathetic", "Parasympathetic"], items: [["Heart speeds up", "Sympathetic"], ["Heart slows down", "Parasympathetic"], ["Pupils widen", "Sympathetic"], ["Pupils narrow", "Parasympathetic"], ["Digestion slows", "Sympathetic"], ["Digestion speeds up", "Parasympathetic"], ["Airways open wide", "Sympathetic"], ["More saliva", "Parasympathetic"]] },
      { type: "match", t: "Match the neuron part", pairs: [["Dendrite", "Receives"], ["Axon", "Sends"], ["Myelin", "Speeds it up"], ["Synapse", "Gap between cells"], ["Afferent", "Toward the brain"], ["Efferent", "Out to muscles"]] }],
    repro: [{ type: "match", t: "Match the hormone", pairs: [["FSH", "Grows the follicle"], ["LH", "Releases the egg"], ["Estrogen", "Builds the lining"], ["Progesterone", "Keeps the lining"], ["Prolactin", "Makes milk"], ["Oxytocin", "Contractions"]] }],
    balance: [{ type: "sort", t: "Shrink, swell or stay?", bins: ["Shrinks", "Swells", "Stays the same"], items: [["Cell in very salty water", "Shrinks"], ["Cell in pure water", "Swells"], ["Cell in 0.9% saline", "Stays the same"], ["Hypertonic solution", "Shrinks"], ["Hypotonic solution", "Swells"], ["Isotonic solution", "Stays the same"]] },
      { type: "sort", t: "Negative or positive feedback?", bins: ["Negative", "Positive"], items: [["Sweating when hot", "Negative"], ["Insulin after a meal", "Negative"], ["Labor contractions", "Positive"], ["Blood clotting", "Positive"], ["Shivering when cold", "Negative"], ["Milk flow while nursing", "Positive"]] }],
    eye: [{ type: "match", t: "Match the eye part", pairs: [["Cornea", "Clear front window"], ["Iris", "Colored ring"], ["Lens", "Fine focus"], ["Retina", "Light to signal"], ["Cones", "Color"], ["Rods", "Dim light"]] }]
  };
  (window.HESI_MORE || []).forEach(function (pack) {
    var s = D.subjects.filter(function (x) { return x.id === pack[0]; })[0], t = null, front = [];
    pack[1].split('\n').forEach(function (line) {
      line = line.trim(); if (!line) return;
      var p = line.split(' | ').map(function (x) { return x.trim(); });
      if (line[0] === '+') { t = s.topics.filter(function (x) { return x.id === line.slice(1); })[0]; return; }
      if (line[0] === '*') { t = { id: p[0].slice(1), t: p[1], likely: p[2], hi: true, style: 'pop', src: SRC[p[0].slice(1)] || [], view: [], cards: [], games: (GAMES[p[0].slice(1)] || []), quiz: [] }; if (p[3]) front.push(t); else s.topics.push(t); return; }
      if (line[0] === '@') { var v = { h: p[0].slice(1).trim() }; p.slice(1).forEach(function (x) { if (x[0] === '!') { var a = x.slice(1).split(':'); v.anim = a[0]; v.part = a[1]; } else (v.p = v.p || []).push(x); }); t.view.push(v); return; }
      t.quiz.push([p[0], p.slice(1, 5), 0, p[5] || '']);
      // the 4th value is the reason, shown under the answer. Speed rounds skip these cards, because their wrong answers are mixed from other cards.
      if (!/^Which (is|has|can|keeps|word is|bone is|should)/.test(p[0])) t.cards.push([p[0], p[1], '', p[5] || '']);
    });
    s.topics = front.concat(s.topics);
  });

  // ---------- branches ----------
  function subj(id) { return D.subjects.filter(function (x) { return x.id === id; })[0]; }
  function top(s, id) { return subj(s).topics.filter(function (x) { return x.id === id; })[0]; }
  subj('eng').color = '#ffa36b';
  subj('ap').branches = [
    { t: 'Body map', d: 'Regions, planes, directions', ids: ['regions', 'abdomen', 'planes', 'directional'] },
    { t: 'Skin, bones & muscles', d: 'What holds you up and moves you', ids: ['skin', 'skeletal', 'muscles'] },
    { t: 'Brain, senses & hormones', d: 'What controls everything', ids: ['brain', 'nerves', 'endocrine', 'eye', 'ear'] },
    { t: 'Heart, blood & defense', d: 'Flow, blood types, immunity', ids: ['heart', 'ecg', 'blood', 'lymph'] },
    { t: 'Air, food & water', d: 'Lungs, digestion, kidneys', ids: ['resp', 'digest', 'urinary', 'balance'] },
    { t: 'Reproduction & genes', d: 'Hormones, cell division', ids: ['repro', 'mitosis', 'punnett'] },
    { t: 'Cells & tissues', d: 'Small parts to whole body', ids: ['cells', 'levels'] },
    { t: 'Science basics', d: 'Method, classification, life cycles', ids: ['scimethod', 'classif', 'metamorph'] }];
  // the video list has its own button on the first page, so it is not repeated here

  // ---------- repeats: hidden, not deleted, so saved progress still lines up ----------
  var norm = function (x) { return String(x).toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9 ]/g, '').trim(); };
  var g = top('eng', 'grammar'); g.t = 'Grammar fixes'; g.likely = 'Subject-verb agreement, I vs me, and confused word pairs come up the most.'; g.view = g.view.filter(function (v) { return !/parts of speech|10 most/i.test(v.h || ''); }); g.hero = '';
  g.games.forEach(function (x) { if (/part of speech/i.test(x.t)) x.hide = true; }); top('eng', 'vocab').t = 'Vocabulary';
  g.cards.forEach(function (c) { if (/part of speech|what is .tall|Preposition examples/i.test(c[0])) c.hide = true; });
  var HIDE = { skin: ['Sweat gland for cooling', 'Tough protein in hair, nails, skin'], skeletal: ['Bone-building cells', 'Vertebrae count: cervical / thoracic / lumbar', 'The 3 ear ossicles'], brain: ['Brain part for coordination & balance', 'Brain part for breathing & heart rate', 'Carries signals TOWARD the cell body', 'Carries signals AWAY from the cell body', 'Sensory neurons are also called', 'Motor neurons are also called', 'Pairs of spinal nerves'], endocrine: ['Called the “master gland”', 'Posterior pituitary releases'], levels: ['Tissue that covers and lines'] };
  Object.keys(HIDE).forEach(function (id) { top('ap', id).cards.forEach(function (c) { if (HIDE[id].indexOf(c[0]) >= 0) c.hide = true; }); });
  // a new card is hidden when an older card in the same topic already asks for the same answer
  D.subjects.forEach(function (s) { s.topics.forEach(function (t) { var old = {}; (t.cards || []).forEach(function (c) { var k = norm(c[1]); if (!c[3]) { if (!c.hide) old[k] = 1; } else if (old[k]) c.hide = true; }); }); });
})();
