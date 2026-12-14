/* ¡Vamos! — منطق التطبيق. Vanilla JS، بلا مكتبات، بلا طلبات خارجية. */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var KEY = 'vamos.state.v1';
  var SESSION_SIZE = 8;
  var XP_OK = 10, XP_TRY = 2;
  var BOX_DAYS = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };
  var RING_LEN = 314;

  /* ---------------- helpers ---------------- */
  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function shiftDay(n) { var d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); }
  function norm(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[¿?¡!.,;:()"'·]/g, '').replace(/\s+/g, ' ').trim();
  }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[rnd(a.length)]; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function similar(a, b) {
    a = norm(a); b = norm(b);
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.indexOf(b) > -1 || b.indexOf(a) > -1) return 0.92;
    var A = a.split(' '), B = b.split(' ');
    var setB = {}; B.forEach(function (w) { setB[w] = 1; });
    var inter = 0;
    A.forEach(function (w) { if (setB[w]) inter++; });
    return inter / Math.max(A.length, B.length);
  }

  /* ---------------- content index ---------------- */
  var ALL = [], BY_ID = {};
  UNITS.forEach(function (u, ui) {
    u.items.forEach(function (it, ii) {
      var rec = { id: u.id + '-' + ii, es: it.es, ar: it.ar, tr: it.tr, unit: u, unitIndex: ui };
      ALL.push(rec); BY_ID[rec.id] = rec;
    });
  });

  /* ---------------- state ---------------- */
  var DEFAULT_STATE = {
    items: {}, xp: 0, streak: 0, lastDay: null, countDay: null, todayCount: 0,
    sessions: 0, answers: 0, correct: 0, speed: 'normal'
  };
  var S = load();
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      var p = JSON.parse(raw) || {};
      var out = JSON.parse(JSON.stringify(DEFAULT_STATE));
      Object.keys(out).forEach(function (k) { if (p[k] !== undefined) out[k] = p[k]; });
      out.items = p.items || {};
      return out;
    } catch (e) { return JSON.parse(JSON.stringify(DEFAULT_STATE)); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  function itemState(id) { return S.items[id] || null; }
  function boxOf(id) { var st = S.items[id]; return st ? st.b : 0; }
  function isDue(id) {
    var st = S.items[id];
    if (!st) return true;
    var days = BOX_DAYS[st.b] || 1;
    var last = st.d ? new Date(st.d + 'T00:00:00') : new Date(2000, 0, 1);
    var due = new Date(last.getTime() + days * 86400000);
    return due.getTime() <= new Date(new Date().toDateString()).getTime();
  }
  function todayDone() { return S.countDay === dayKey() ? (S.todayCount || 0) : 0; }
  function masteredCount(list) {
    return list.filter(function (it) { return boxOf(it.id) >= 3; }).length;
  }
  function accuracy() { return S.answers ? Math.round(S.correct / S.answers * 100) : null; }

  /* ---------------- audio (device Spanish voice) ---------------- */
  var voices = [];
  var hasTTS = ('speechSynthesis' in window) && typeof SpeechSynthesisUtterance !== 'undefined';
  function loadVoices() { try { voices = window.speechSynthesis.getVoices() || []; } catch (e) { voices = []; } }
  if (hasTTS) { loadVoices(); window.speechSynthesis.onvoiceschanged = loadVoices; }
  function esVoice() {
    if (!voices.length) loadVoices();
    var v = voices.filter(function (x) { return /^es[-_]ES/i.test(x.lang); })[0];
    if (!v) v = voices.filter(function (x) { return /^es/i.test(x.lang); })[0];
    return v || null;
  }
  function speak(text) {
    if (!hasTTS) { toast('هاد المتصفح ما عندوش صوت. جرب Chrome ولا Safari.'); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'es-ES';
      var v = esVoice(); if (v) u.voice = v;
      u.rate = S.speed === 'slow' ? 0.62 : 0.95;
      u.pitch = 1;
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  /* ---------------- speech recognition ---------------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var rec = null;

  /* ---------------- toast ---------------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:24px;background:#231A16;color:#fff;' +
        'padding:11px 16px;border-radius:14px;font-size:12.5px;max-width:86%;text-align:center;z-index:99;' +
        'box-shadow:0 10px 24px rgba(0,0,0,.25);font-family:inherit;line-height:1.5;opacity:0;transition:opacity .25s';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.style.opacity = '0'; }, 3200);
  }

  /* ---------------- views ---------------- */
  function show(name) {
    $$('.view').forEach(function (v) { v.classList.toggle('active', v.id === 'view-' + name); });
    window.scrollTo(0, 0);
  }

  /* ---------------- home ---------------- */
  function renderHome() {
    var done = Math.min(todayDone(), SESSION_SIZE);
    $('#streakN').textContent = S.streak || 0;
    $('#xpN').textContent = S.xp || 0;
    $('#ringNum').textContent = done + '/' + SESSION_SIZE;
    $('#ringFg').style.strokeDashoffset = String(RING_LEN * (1 - done / SESSION_SIZE));
    $('#statWords').textContent = masteredCount(ALL);
    var acc = accuracy();
    $('#statAcc').textContent = acc === null ? '—' : acc + '%';
    $('#statSess').textContent = S.sessions || 0;
    $('#masteryTxt').textContent = masteredCount(ALL) + '/' + ALL.length + ' متقنة';
    $('#speedBtn').textContent = S.speed === 'slow' ? '🐢 بطيء' : '🐇 عادي';

    if (done >= SESSION_SIZE) {
      $('#ringTitle').textContent = 'كملت هدف اليوم 👏';
      $('#ringHint').textContent = 'تقدر تعاود جلسة مراجعة، ولا تريح حتى غدا.';
      $('#startBtn').innerHTML = 'جلسة مراجعة <span aria-hidden="true">←</span>';
    } else if (done > 0) {
      $('#ringTitle').textContent = 'كمّل جلسة اليوم';
      $('#ringHint').textContent = 'باقي ' + (SESSION_SIZE - done) + ' عناصر باش تسالي هدف اليوم.';
      $('#startBtn').innerHTML = 'كمّل الجلسة <span aria-hidden="true">←</span>';
    } else {
      $('#ringTitle').textContent = 'جلسة اليوم';
      $('#ringHint').textContent = '8 كلمات فـ 3 دقايق. سمع، ختار، كتب، وهدر.';
      $('#startBtn').innerHTML = 'ابدأ الجلسة <span aria-hidden="true">←</span>';
    }

    var grid = $('#unitGrid');
    grid.innerHTML = '';
    UNITS.forEach(function (u, ui) {
      var list = ALL.filter(function (x) { return x.unitIndex === ui; });
      var m = masteredCount(list);
      var pct = Math.round(m / list.length * 100);
      var b = document.createElement('button');
      b.className = 'unit';
      b.type = 'button';
      b.innerHTML =
        '<span class="u-emoji">' + u.emoji + '</span>' +
        '<h3>' + u.title + '</h3>' +
        '<p class="u-es">' + u.es + '</p>' +
        '<div class="ubar"><i style="width:' + pct + '%;background:' + u.color + '"></i></div>' +
        '<span class="u-count">' + m + '/' + list.length + ' متقنة</span>';
      b.addEventListener('click', function () { openUnit(ui); });
      grid.appendChild(b);
    });
  }

  /* ---------------- unit ---------------- */
  function openUnit(ui) {
    var u = UNITS[ui];
    var list = ALL.filter(function (x) { return x.unitIndex === ui; });
    $('#unitTitle').textContent = u.title;
    $('#unitEs').textContent = u.es;
    $('#unitEmoji').textContent = u.emoji;
    $('#unitTip').innerHTML = '<b>ملاحظة بالدارجة</b>' + u.tip;
    var box = $('#unitItems');
    box.innerHTML = '';
    list.forEach(function (it) {
      var lvl = boxOf(it.id);
      var row = document.createElement('div');
      row.className = 'itemrow';
      var dots = '';
      for (var i = 1; i <= 5; i++) dots += '<i class="' + (i <= lvl ? 'on' : '') + '"></i>';
      row.innerHTML =
        '<button class="speaker" aria-label="سمع" style="width:38px;height:38px;font-size:15px">🔊</button>' +
        '<div class="txt"><span class="es">' + it.es + '</span><span class="ar">' + it.ar + '</span>' +
        '<span class="tr">' + it.tr + '</span></div>' +
        '<div class="dots">' + dots + '</div>';
      row.querySelector('.speaker').addEventListener('click', function () { speak(it.es); });
      box.appendChild(row);
    });
    $('#unitStart').onclick = function () { startSession({ unitIndex: ui }); };
    show('unit');
  }

  /* ---------------- session ---------------- */
  var sess = null;

  function buildQueue(opts) {
    opts = opts || {};
    var pool = ALL;
    if (opts.unitIndex !== undefined) pool = ALL.filter(function (x) { return x.unitIndex === opts.unitIndex; });
    var due = [], fresh = [];
    pool.forEach(function (it) {
      if (!S.items[it.id]) fresh.push(it);
      else if (isDue(it.id)) due.push(it);
    });
    due.sort(function (a, b) {
      var sa = S.items[a.id], sb = S.items[b.id];
      return (sa.b - sb.b) || String(sa.d).localeCompare(String(sb.d));
    });
    fresh.sort(function (a, b) { return a.unitIndex - b.unitIndex; });
    var queue = due.slice(0, 6).concat(fresh.slice(0, Math.max(0, SESSION_SIZE - Math.min(due.length, 6))));
    if (queue.length < SESSION_SIZE) {
      var rest = shuffle(due.slice(6).concat(fresh.slice(queue.length ? 0 : 0)));
      rest.forEach(function (it) { if (queue.length < SESSION_SIZE && queue.indexOf(it) === -1) queue.push(it); });
    }
    var review = false;
    if (!queue.length) {
      review = true;
      queue = shuffle(pool.filter(function (it) { return S.items[it.id]; })).slice(0, SESSION_SIZE);
      if (!queue.length) queue = shuffle(pool).slice(0, SESSION_SIZE);
    }
    var used = {};
    return {
      review: review,
      unitIndex: opts.unitIndex,
      queue: queue.map(function (it) {
        var st = S.items[it.id];
        var type;
        if (!st) type = Math.random() < 0.72 ? 'recognition' : 'listening';
        else if (st.b <= 1) type = pickAny(['recognition', 'recall', 'listening'], used);
        else if (st.b === 2) type = pickAny(['recall', 'listening', 'typing'], used);
        else type = pickAny(['listening', 'typing', 'speaking', 'recall'], used);
        used[type] = 1;
        return { item: it, type: type };
      })
    };
  }
  function pickAny(arr, used) {
    var free = arr.filter(function (t) { return !used[t]; });
    return free.length ? pick(free) : pick(arr);
  }

  function startSession(opts) {
    var q = buildQueue(opts);
    sess = { queue: q.queue, i: 0, ok: 0, results: [], combo: 0, review: q.review, xpStart: S.xp, unitIndex: q.unitIndex };
    show('session');
    renderExercise();
  }

  var LABELS = {
    recognition: 'شنو معنى هاد الكلمة؟',
    recall: 'كيفاش كتقول هادا بالإسبانية؟',
    listening: 'سمع مليح، ومن بعد ختار المعنى',
    typing: 'كتبها بالإسبانية (بلا ما تشوف)',
    speaking: 'قولها بصوت عالي'
  };

  function distractors(item, key, n) {
    var sameUnit = ALL.filter(function (x) { return x.unitIndex === item.unitIndex && x.id !== item.id && x[key] !== item[key]; });
    var others = ALL.filter(function (x) { return x.unitIndex !== item.unitIndex && x[key] !== item[key]; });
    var out = [];
    shuffle(sameUnit).forEach(function (x) { if (out.length < n && !out.some(function (o) { return o[key] === x[key]; })) out.push(x); });
    shuffle(others).forEach(function (x) { if (out.length < n && !out.some(function (o) { return o[key] === x[key]; })) out.push(x); });
    return out;
  }

  function renderExercise() {
    var cur = sess.queue[sess.i];
    if (!cur) return finishSession();
    var it = cur.item, type = cur.type;
    $('#segFill').style.width = Math.round(sess.i / sess.queue.length * 100) + '%';
    $('#sessCount').textContent = (sess.i + 1) + '/' + sess.queue.length;
    $('#exLabel').textContent = LABELS[type];
    var prompt = $('#exPrompt'), opts = $('#exOptions'), typeArea = $('#exType'), speakArea = $('#exSpeak');
    var fb = $('#feedback');
    fb.hidden = true; fb.className = 'feedback';
    opts.innerHTML = ''; opts.hidden = false; typeArea.hidden = true; speakArea.hidden = true;
    $('#exCard').classList.remove('pop', 'shake');

    if (type === 'recognition') {
      prompt.innerHTML = '<span class="es">' + it.es + '</span>' +
        '<div class="row"><button class="speaker" aria-label="سمع">🔊</button></div>';
      prompt.querySelector('.speaker').onclick = function () { speak(it.es); };
      renderOptions(it, 'ar');
      speak(it.es);
    } else if (type === 'recall') {
      prompt.innerHTML = '<span class="ar">' + it.ar + '</span>';
      renderOptions(it, 'es');
    } else if (type === 'listening') {
      prompt.innerHTML = '<button class="speaker big pulse" aria-label="سمع">🔊</button>' +
        '<span class="tr" style="margin-top:14px">دوس باش تسمع، تقدر تعاود شحال من مرة</span>';
      prompt.querySelector('.speaker').onclick = function () { speak(it.es); };
      renderOptions(it, 'ar');
      speak(it.es);
    } else if (type === 'typing') {
      prompt.innerHTML = '<span class="ar">' + it.ar + '</span><span class="tr">' + it.tr + '</span>';
      opts.hidden = true;
      typeArea.hidden = false;
      var input = $('#typeInput');
      input.value = '';
      input.disabled = false;
      $('#typeCheck').disabled = false;
      $('#hintBtn').disabled = false;
      input.focus();
      setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);
    } else if (type === 'speaking') {
      prompt.innerHTML = '<span class="es">' + it.es + '</span>' +
        '<span class="tr">' + it.tr + '</span>' +
        '<div class="row"><button class="speaker" aria-label="سمع">🔊</button></div>';
      prompt.querySelector('.speaker').onclick = function () { speak(it.es); };
      opts.hidden = true;
      speakArea.hidden = false;
      var mic = $('#micBtn');
      var fb2 = $('#micFallback');
      mic.style.display = '';
      mic.classList.remove('listening');
      mic.onclick = startRec;
      fb2.hidden = !SR;
      if (SR) {
        $('#micNote').textContent = 'دوس على الميكرو وهدر بالإسبانية';
        $('#selfReport').hidden = true;
      } else {
        $('#micNote').textContent = 'هاد المتصفح ما كيدعمش التسجيل — قولها بصوت عالي ومن بعد أكد بنفسك.';
        $('#selfReport').hidden = false;
      }
    }
  }

  function renderOptions(item, key) {
    var opts = $('#exOptions');
    var items = shuffle([item].concat(distractors(item, key, 3)));
    items.forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'opt' + (key === 'es' ? ' es' : '');
      b.type = 'button';
      b.textContent = o[key];
      b.dataset.ok = String(o.id === item.id);
      b.addEventListener('click', function () {
        if (b.disabled) return;
        $$('#exOptions .opt').forEach(function (x) { x.disabled = true; });
        var ok = b.dataset.ok === 'true';
        b.classList.add(ok ? 'correct' : 'wrong');
        if (!ok) {
          $$('#exOptions .opt').forEach(function (x) {
            if (x.dataset.ok === 'true') x.classList.add('correct');
          });
        }
        grade(ok);
      });
      opts.appendChild(b);
    });
  }

  /* ---------------- typing ---------------- */
  function checkTyping() {
    var cur = sess.queue[sess.i];
    if (!cur) return;
    var input = $('#typeInput');
    var val = input.value;
    if (!val.trim()) { input.focus(); return; }
    var ok = similar(val, cur.item.es) >= 0.99;
    input.disabled = true;
    $('#typeCheck').disabled = true;
    $('#hintBtn').disabled = true;
    grade(ok, val);
  }

  /* ---------------- speaking ---------------- */
  function startRec() {
    var cur = sess.queue[sess.i];
    if (!cur) return;
    if (!SR) { showSelfReport(); return; }
    var mic = $('#micBtn');
    try {
      rec = new SR();
      rec.lang = 'es-ES';
      rec.interimResults = false;
      rec.maxAlternatives = 3;
      rec.onstart = function () {
        mic.classList.add('listening');
        $('#micNote').textContent = 'كنسمع… هدر بالإسبانية دابا';
      };
      rec.onerror = function (e) {
        mic.classList.remove('listening');
        $('#micNote').textContent = 'ما قدرتش نسمع (' + (e && e.error ? e.error : 'خطأ') + '). قولها بصوت عالي وأكد.';
        showSelfReport();
      };
      rec.onend = function () { mic.classList.remove('listening'); };
      rec.onresult = function (ev) {
        var alts = [];
        try {
          var res = ev.results[0];
          for (var i = 0; i < res.length; i++) alts.push(res[i].transcript);
        } catch (e) {}
        var best = 0, heard = alts[0] || '';
        alts.forEach(function (a) { var s = similar(a, cur.item.es); if (s > best) { best = s; heard = a; } });
        var ok = best >= 0.6;
        $('#micNote').textContent = heard ? 'سمعت: «' + heard + '»' : 'ما سمعتش شي حاجة واضحة.';
        grade(ok);
      };
      mic.classList.add('listening');
      rec.start();
    } catch (e) { mic.classList.remove('listening'); showSelfReport(); }
  }
  function showSelfReport() {
    $('#selfReport').hidden = false;
    $('#micBtn').style.display = 'none';
    var fb2 = $('#micFallback');
    if (fb2) fb2.hidden = true;
  }
  $('#selfReport') && $$('#selfReport [data-self]').forEach(function (b) {
    b.addEventListener('click', function () { grade(b.dataset.self === '1'); });
  });

  /* ---------------- grading ---------------- */
  var PRAISE = ['مزيان! 🎉', 'برافو! 👏', 'صافي، هادي هي! ✅', 'واخا، كتمشي مزيان! 💪'];
  function grade(ok, typed) {
    var cur = sess.queue[sess.i];
    if (!cur) return;
    var it = cur.item;
    var st = S.items[it.id] || { b: 0, d: null, ok: 0, no: 0 };
    if (ok) {
      st.b = Math.min(5, st.b + 1);
      st.ok = (st.ok || 0) + 1;
      S.xp += XP_OK + (sess.combo >= 2 ? 5 : 0);
      sess.combo++;
      sess.ok++;
    } else {
      st.b = 1;
      st.no = (st.no || 0) + 1;
      S.xp += XP_TRY;
      sess.combo = 0;
    }
    st.d = dayKey();
    S.items[it.id] = st;
    S.answers = (S.answers || 0) + 1;
    if (ok) S.correct = (S.correct || 0) + 1;
    if (S.countDay !== dayKey()) { S.countDay = dayKey(); S.todayCount = 0; }
    S.todayCount = (S.todayCount || 0) + 1;
    sess.results.push({ id: it.id, es: it.es, ok: ok });
    save();

    var card = $('#exCard');
    card.classList.add(ok ? 'pop' : 'shake');
    if (ok && navigator.vibrate) { try { navigator.vibrate(18); } catch (e) {} }

    var fb = $('#feedback');
    fb.hidden = false;
    fb.className = 'feedback' + (ok ? '' : ' bad');
    $('#fbIcon').textContent = ok ? '✓' : '✕';
    $('#fbTitle').textContent = ok ? pick(PRAISE) : 'ماشي هادي. الجواب: ' + it.es;
    var sub = it.es + ' — ' + it.ar + ' · ' + it.tr;
    if (!ok && typed) sub = 'كتبتي: ' + typed + ' · ' + sub;
    $('#fbSub').textContent = sub;
    if (!ok) speak(it.es);
    $('#nextBtn').focus({ preventScroll: true });
  }

  function nextExercise() {
    sess.i++;
    if (sess.i >= sess.queue.length) finishSession();
    else renderExercise();
  }

  function finishSession() {
    var total = sess.queue.length || 1;
    var acc = Math.round(sess.ok / total * 100);
    var gained = S.xp - sess.xpStart;
    var t = dayKey();
    if (S.lastDay !== t) {
      S.streak = (S.lastDay === shiftDay(-1)) ? (S.streak || 0) + 1 : 1;
      S.lastDay = t;
    }
    S.sessions = (S.sessions || 0) + 1;
    save();
    $('#resAcc').textContent = acc + '%';
    $('#resXp').textContent = '+' + gained;
    $('#resStreak').textContent = S.streak || 1;
    $('#resEmoji').textContent = acc >= 80 ? '🎉' : acc >= 50 ? '💪' : '🌱';
    $('#resTitle').textContent = acc >= 80 ? 'جلسة زوينة!' : acc >= 50 ? 'مزيان، كمّل!' : 'بداية مزيانة';
    $('#resSub').textContent = sess.review ? 'جلسة مراجعة — كلشي كان محفوظ.' : 'الكلمات اللي غلطتي فيها غادي ترجع غدا.';
    var list = $('#resList');
    list.innerHTML = '';
    sess.results.forEach(function (r) {
      var row = document.createElement('div');
      row.className = 'resrow';
      row.innerHTML = '<span class="es">' + r.es + '</span><span class="' + (r.ok ? 'ok' : 'no') + '">' + (r.ok ? '✓' : '✕') + '</span>';
      list.appendChild(row);
    });
    renderHome();
    show('result');
    if (acc >= 60) confetti();
  }

  /* ---------------- confetti ---------------- */
  function confetti() {
    var c = $('#confetti');
    var ctx = c.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var W = window.innerWidth, H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.classList.add('on');
    var colors = ['#FF6B35', '#FF9F1C', '#12A06F', '#2E86AB', '#D1495B', '#F2A65A'];
    var parts = [];
    for (var i = 0; i < 120; i++) {
      parts.push({
        x: W / 2 + (Math.random() - 0.5) * 140,
        y: H * 0.3,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 13 - 3,
        g: 0.38 + Math.random() * 0.22,
        s: 4 + Math.random() * 6,
        c: pick(colors),
        r: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.5
      });
    }
    var start = performance.now();
    function frame(t) {
      var el = t - start;
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= 0.995; p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c; ctx.globalAlpha = Math.max(0, 1 - el / 2400);
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
        ctx.restore();
      });
      if (el < 2400) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, W, H); c.classList.remove('on'); }
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- wiring ---------------- */
  $('#startBtn').addEventListener('click', function () { startSession({}); });
  $('#quitBtn').addEventListener('click', function () {
    renderHome(); show('home');
  });
  $('#nextBtn').addEventListener('click', nextExercise);
  $('#typeCheck').addEventListener('click', checkTyping);
  $('#typeInput').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); checkTyping(); }
  });
  $('#hintBtn').addEventListener('click', function () {
    var cur = sess && sess.queue[sess.i];
    if (!cur) return;
    var target = cur.item.es;
    var shown = target.split('').map(function (ch, i) { return i % 2 === 0 ? ch : '_'; }).join(' ');
    toast('تلميح: ' + shown);
  });
  $('#micFallback').addEventListener('click', function () {
    $('#micNote').textContent = 'ماشي مشكل، قولها بصوت عالي ومن بعد أكد بنفسك.';
    showSelfReport();
  });
  $('#againBtn').addEventListener('click', function () { startSession({}); });
  $('#homeBtn').addEventListener('click', function () { renderHome(); show('home'); });
  $('#unitBack').addEventListener('click', function () { renderHome(); show('home'); });
  $('#speedBtn').addEventListener('click', function () {
    S.speed = S.speed === 'slow' ? 'normal' : 'slow';
    save();
    $('#speedBtn').textContent = S.speed === 'slow' ? '🐢 بطيء' : '🐇 عادي';
    speak('Hola, ¿qué tal?');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !$('#feedback').hidden && $('#view-session').classList.contains('active')) {
      var active = document.activeElement;
      if (active && active.id === 'typeInput') return;
      e.preventDefault(); nextExercise();
    }
  });

  /* install prompt */
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (document.getElementById('installBtn')) return;
    var b = document.createElement('button');
    b.id = 'installBtn';
    b.className = 'mini-btn';
    b.textContent = '⬇️ نصّب التطبيق';
    b.style.marginInlineStart = '6px';
    b.addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt = null;
      b.remove();
    });
    var sub = document.querySelector('.rsbtns');
    if (sub) sub.appendChild(b);
  });
  window.addEventListener('offline', function () { toast('ما كاينش أنترنت — التطبيق خدام من الكاش.'); });

  /* service worker */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  /* boot */
  renderHome();
  show('home');
})();
