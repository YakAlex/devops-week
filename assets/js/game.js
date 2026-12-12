/* Логіка гри: стан, робочий стіл, вікна застосунків, задачі, результат */
'use strict';

// ---------- стан ----------
var S;
function freshState(nick) {
  return { screen: 'title', nick: nick || '', t: 0, xp: 0, uptime: 99.9, coffee: 4, tries: 0, step: 0, phase: 0,
    solved: false, firstTry: [], skills: [], badges: [], hints: 0, hintShown: false, open: null, chat: [], termLog: '',
    mistakes: 0, startedAt: 0, taskReady: -1 };
}
var NICK_MAX = 30;
var AUTHOR_HTML =
  '<div class="author">Автор гри — <b>Олександр Якименко</b>. Є питання чи пропозиції? Пиши: ' +
  '<a href="mailto:yakimenkoalex03@gmail.com">yakimenkoalex03@gmail.com</a> · Telegram ' +
  '<a href="https://t.me/yakalex03" target="_blank" rel="noopener noreferrer">@yakalex03</a></div>';
S = freshState('');
var STORE = 'devops-week-v1';
function loadNick() { try { var d = JSON.parse(localStorage.getItem(STORE) || '{}'); S.nick = d.nick || ''; S.best = d.best || null; } catch (e) {} }
function saveNick() { try { localStorage.setItem(STORE, JSON.stringify({ nick: S.nick, best: S.best || null })); } catch (e) {} }

// ---------- утиліти ----------
var app = document.getElementById('app'), layer = document.getElementById('layer');
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function level(xp) { return xp >= 1200 ? 'Middle' : xp >= 700 ? 'Junior' : 'Intern'; }
function toast(t) { var el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2400); }
function toTop() { window.scrollTo(0, 0); }
function cur() { return TASKS[S.t]; }
function each(sel, root, fn) { Array.prototype.forEach.call((root || document).querySelectorAll(sel), fn); }
function spark(data, color) {
  var max = 100, n = data.length;
  var pts = data.map(function (v, i) { return (i * (100 / (n - 1))).toFixed(1) + ',' + (44 - (v / max) * 40).toFixed(1); }).join(' ');
  return '<svg viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,46 ' + pts + ' 100,46" fill="' + color + '" fill-opacity=".18" stroke="none"/><polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
}

// ---------- екрани ----------
function render() {
  layer.innerHTML = '';
  if (S.screen === 'title') return renderTitle();
  if (S.screen === 'intro') return renderIntro();
  if (S.screen === 'day') return renderDay();
  if (S.screen === 'desk') return renderDesk();
  if (S.screen === 'result') return renderResult();
}

function renderTitle() {
  app.innerHTML =
    '<div class="page hero stack">' +
      '<div>' + catSVG('happy', 'big') + '</div>' +
      '<div><p class="studio">Ігрова студія «Котострофа»</p><h1>Тиждень DevOps-інженера</h1>' +
      '<p class="muted">Сервери, графіки, термінал і нічні тривоги. Проживи один робочий тиждень людини, на якій тримається вся гра.</p></div>' +
      '<div class="card stack" style="text-align:left">' +
        '<label for="nick"><b>Як тебе звати в команді?</b></label>' +
        '<input id="nick" class="nick" maxlength="' + NICK_MAX + '" placeholder="Твій нікнейм" autocomplete="off" value="' + esc(S.nick) + '">' +
        '<button class="btn" id="go">Заступити на зміну 🚀</button>' +
        '<p class="privacy">Твій нікнейм і результат зберігаються для автора гри — без імені, пошти чи місця. Можеш узяти вигаданий нік 🙂</p>' +
      '</div>' +
      '<p class="small muted">Реєстрація не потрібна. Гра — приблизно 15 хвилин.</p>' +
      AUTHOR_HTML +
    '</div>';
  var inp = document.getElementById('nick');
  function go() {
    // обрізаємо по цілих символах, щоб не розрізати емодзі навпіл
    var v = Array.from(inp.value.trim()).slice(0, NICK_MAX).join('').trim();
    if (!v) { inp.focus(); toast('Напиши нікнейм 🙂'); return; }
    var best = S.best; S = freshState(v); S.best = best; S.startedAt = Date.now();
    saveNick(); Stats.start(v);
    S.screen = 'intro'; render(); toTop();
  }
  document.getElementById('go').onclick = go;
  inp.onkeydown = function (e) { if (e.key === 'Enter') go(); };
}

function renderIntro() {
  app.innerHTML =
    '<div class="page stack">' +
      '<h2 style="font-size:24px">Хто такий DevOps? 🤔</h2>' +
      '<p>Уяви: у гру одночасно грають 300 тисяч людей. Хтось має стежити, щоб сервери не падали, оновлення доходили до гравців, а дані були в безпеці. Це і є <b>DevOps-інженер</b>.</p>' +
      '<div class="card stack"><p><b>Як грати:</b> перед тобою робочий стіл. Коли приходить сповіщення — тапни його або застосунок з червоною позначкою. Розв’яжи задачу, закрий вікно і чекай наступну.</p>' +
      '<div class="legend">' +
        '<div><b>💬</b>Чат з командою</div><div><b>⌨️</b>Термінал</div><div><b>📈</b>Графіки серверів</div>' +
        '<div><b>🚀</b>Конвеєр оновлень</div><div><b>🎫</b>Задачі (тікети)</div><div><b>🏆</b>Твої навички</div>' +
      '</div></div>' +
      '<div class="cat-row">' + catSVG('idle') + '<div class="cat-say">Застряг? Тисни «💡 Глюк, підкажи» — я допоможу 😼</div></div>' +
      '<button class="btn" id="next">Почати тиждень</button>' +
    '</div>';
  document.getElementById('next').onclick = function () { S.screen = 'day'; render(); toTop(); };
}

function renderDay() {
  var d = DAY_INTRO[cur().day];
  if (!d.night) S.coffee = 4;
  app.innerHTML =
    '<div class="dayscreen' + (d.night ? ' night' : '') + '"><div class="inner">' +
      (d.night ? catSVG('shock', 'big') : catSVG('idle', 'big')) +
      '<p class="dn">' + d.name + '</p><p class="tm">' + d.time + '</p>' +
      '<div class="say">' + d.text + '</div>' +
      '<button class="btn" id="go">' + (d.night ? 'Взяти телефон 📱' : 'До роботи ☕') + '</button>' +
    '</div></div>';
  document.getElementById('go').onclick = function () { S.screen = 'desk'; render(); toTop(); };
}

function statusBar() {
  var t = cur();
  var time = S.t < TASKS.length ? DAYS[t.day] + ' ' + t.time : 'Пт 18:00';
  var cups = '';
  for (var i = 0; i < 4; i++) cups += i < S.coffee ? '☕' : '·';
  return '<div class="statusbar"><span class="mono">' + time + '</span><span class="meters">' +
    '<span class="meter" title="Аптайм">🟢 ' + S.uptime.toFixed(1) + '%</span>' +
    '<span class="meter" title="Кава">' + cups + '</span>' +
    '<span class="meter" title="Досвід">⭐ ' + S.xp + '</span></span></div>';
}
function dayPills() {
  var d = cur().day;
  return '<div class="days">' + DAYS.map(function (n, i) {
    return '<div class="day' + (i < d ? ' done' : i === d ? ' now' : '') + '">' + n + '</div>';
  }).join('') + '</div>';
}

function renderDesk() {
  var t = cur();
  var icons = APP_ORDER.map(function (k) {
    var a = APPS[k];
    var dot = (!S.solved && t.app === k) ? '<span class="dot">1</span>' : '';
    return '<button class="icon" data-app="' + k + '"><div class="glyph ' + a.cls + '">' + a.glyph + '</div><div class="lbl">' + a.name + '</div>' + dot + '</button>';
  }).join('');
  var done = S.t;
  app.innerHTML =
    '<div class="desk">' + statusBar() + dayPills() +
      '<div class="wall">' +
        '<p class="wall-title">💻 Робочий стіл · ' + esc(S.nick) + ' · задача ' + Math.min(done + 1, TASKS.length) + ' з ' + TASKS.length + '</p>' +
        '<div class="icons">' + icons + '</div>' +
        '<div class="todo">' + catSVG(t.night ? 'shock' : 'idle') +
          '<div><p class="tt">' + APPS[t.app].glyph + ' Відкрий «' + APPS[t.app].name + '»</p><p class="small muted">' + esc(t.notif) + '</p></div></div>' +
      '</div>' +
    '</div>';
  each('.icon', app, function (b) { b.onclick = function () { openApp(b.getAttribute('data-app')); }; });
  showBanner();
}

function showBanner() {
  var t = cur();
  var b = document.createElement('button');
  b.className = 'banner';
  b.innerHTML = '<span class="ap">' + APPS[t.app].glyph + '</span><span><span class="bt">' + APPS[t.app].name + ' · зараз</span><br><b>' + esc(t.notif) + '</b></span>';
  b.onclick = function () { openApp(t.app); };
  layer.appendChild(b);
}

// ---------- вікно ----------
function openApp(k) {
  S.open = k;
  var t = cur();
  var active = (k === t.app && !S.solved);
  var body;
  if (k === 'skill') body = skillsView();
  else if (!active) body = idleView(k);
  else {
    // спроби й підказка рахуються на задачу, а не на відкриття вікна:
    // закрити й відкрити знову — не спосіб отримати повні бали
    if (S.taskReady !== S.t) { S.taskReady = S.t; S.tries = 0; S.hintShown = false; }
    S.step = 0; S.phase = 0;
    body = taskView(t);
  }
  layer.innerHTML =
    '<div class="win-wrap"><div class="win" role="dialog" aria-label="' + APPS[k].name + '">' +
      '<div class="win-bar"><span class="dots"><i style="background:#FF5F57"></i><i style="background:#FEBC2E"></i><i style="background:#28C840"></i></span>' +
      '<span class="ttl">' + APPS[k].glyph + ' ' + APPS[k].name + '</span><button class="x" id="close" aria-label="Закрити">✕</button></div>' +
      '<div class="win-body" id="wb">' + body + '</div>' +
    '</div></div>';
  document.getElementById('close').onclick = closeApp;
  if (active) bindTask(t);
}
function closeApp() {
  S.open = null;
  if (S.solved) { advance(); return; }
  render();
}

function idleView(k) {
  if (k === 'chat' && S.chat.length) {
    return '<p class="sep">Історія чату</p>' + S.chat.map(chatMsgHTML).join('') + '<div class="idle">Нових повідомлень немає 👌</div>';
  }
  if (k === 'term' && S.termLog) {
    return '<div class="term">' + S.termLog + '</div><div class="idle">Поки що команд не треба ✨</div>';
  }
  var txt = { chat: ['💬', 'Нових повідомлень немає'], term: ['⌨️', 'Поки що команд не треба'], mon: ['🟢', 'Усі системи в нормі'],
    pipe: ['🚀', 'Конвеєр чекає на нові оновлення'], tick: ['🎫', 'Нових тікетів немає'] }[k];
  return '<div class="idle"><span class="big">' + txt[0] + '</span>' + txt[1] + '<br><span class="small">Твоє завдання зараз — у «' + APPS[cur().app].name + '»</span></div>';
}

function skillsView() {
  return '<div class="task-head"><p class="when">Прогрес тижня</p><h2>Твої навички</h2></div>' +
    '<p class="muted small">Кожна задача відкриває навичку справжнього DevOps-інженера.</p>' +
    '<div class="skills">' + SKILLS.map(function (s) { return '<div class="skill' + (S.skills.indexOf(s) >= 0 ? ' on' : '') + '">' + (S.skills.indexOf(s) >= 0 ? '✓ ' : '🔒 ') + s + '</div>'; }).join('') + '</div>' +
    (S.badges.length ? '<div class="badges">' + S.badges.map(function (b) { return '<span class="badge">' + BADGES[b] + '</span>'; }).join('') + '</div>' : '');
}

function chatMsgHTML(m) {
  if (m.me) return '<div class="msg me"><div class="ava" style="background:#2B2140">Я</div><div class="bubble"><p class="nm">' + esc(S.nick) + '</p><p>' + esc(m.t) + '</p></div></div>';
  var p = PEOPLE[m.from];
  return '<div class="msg"><div class="ava" style="background:' + p.color + '">' + p.l + '</div><div class="bubble' + (m.from === 'alert' ? ' alarm' : '') + '"><p class="nm" style="color:' + p.color + '">' + p.name + ' · ' + p.role + '</p><p>' + esc(m.t) + '</p></div></div>';
}

function head(t) {
  return '<div class="task-head"><p class="when">' + DAYS[t.day] + ' · ' + t.time + ' · навичка: ' + t.skill + '</p><h2>' + esc(t.title) + '</h2></div>' +
    (t.story ? '<p>' + esc(t.story) + '</p>' : '');
}
function hintBlock() { return '<div id="hintbox"><button class="hint-btn" id="hintbtn">💡 Глюк, підкажи</button></div>'; }
function optsHTML(opts) { return '<div class="opts" id="opts">' + opts.map(function (o, i) { return '<button class="opt" data-i="' + i + '">' + esc(o.t) + '</button>'; }).join('') + '</div>'; }

function taskView(t) {
  var h = head(t);
  if (t.app === 'chat') {
    var hist = S.chat.length ? '<p class="sep">— раніше —</p>' + S.chat.slice(-2).map(chatMsgHTML).join('') + '<p class="sep">— нове —</p>' : '';
    return h + hist + t.msgs.map(chatMsgHTML).join('') + (t.note ? '<div class="note">' + esc(t.note) + '</div>' : '') + '<p class="q">' + esc(t.q) + '</p>' + optsHTML(t.options) + hintBlock() + '<div id="fb"></div>';
  }
  if (t.app === 'mon') {
    var charts = '<div class="charts" id="charts">' + t.charts.map(function (c, i) {
      var col = t.view ? '#E5383B' : '#6C4BFF';
      return '<button class="chart' + (t.view ? ' static' : '') + '" data-i="' + i + '"' + (t.view ? ' disabled' : '') + '><p class="cn">' + esc(c.n) + '</p><p class="cv">' + esc(c.v) + '</p>' + spark(c.d, col) + '</button>';
    }).join('') + '</div>';
    return h + charts + '<p class="q">' + esc(t.q) + '</p>' + (t.options ? optsHTML(t.options) : '') + hintBlock() + '<div id="fb"></div>';
  }
  if (t.app === 'term') {
    return h + '<div class="term" id="term">' + (S.termLog ? S.termLog + '\n' : '') + '<span class="co"># підключено до сервера game-01</span></div>' +
      '<p class="step-q" id="stepq"></p><div class="cmds" id="cmds"></div>' +
      '<div class="typein"><input id="typed" placeholder="або введи команду сам…" autocomplete="off" autocapitalize="off" spellcheck="false"><button id="run">▶</button></div>' +
      hintBlock() + '<div id="fb"></div>';
  }
  if (t.app === 'pipe') {
    var st = '<div class="pipe" id="pipe">' + t.stages.map(function (s, i) {
      return (i ? '<span class="arrow">›</span>' : '') + '<button class="stage s-' + s.s + '" data-i="' + i + '"><span class="si">' + s.i + '</span><span class="sn">' + s.n + '</span><br><span class="sd">' + s.d + '</span></button>';
    }).join('') + '</div>';
    return h + st + '<p class="q" id="pq">' + esc(t.q) + '</p><div id="p2"></div>' + hintBlock() + '<div id="fb"></div>';
  }
  if (t.app === 'tick') {
    var tk = '<div class="ticket"><span class="tid">' + t.ticket.id + '</span><span class="tp">' + t.ticket.prio + '</span><h3>' + esc(t.ticket.h) + '</h3><p>' + esc(t.ticket.t) + '</p></div>';
    if (t.type === 'order') {
      var sh = shuffle(t.items.map(function (x, i) { return { x: x, i: i }; }));
      if (sh.every(function (o, k) { return o.i === k; })) sh.reverse();
      return h + tk + '<p class="q">' + esc(t.q) + '</p><p class="small muted">Тапай кроки по черзі. Тапни крок у списку, щоб прибрати.</p>' +
        '<div class="seq" id="seq"><p class="ph">Тут з’являться твої кроки…</p></div>' +
        '<div class="opts" id="pool">' + sh.map(function (o) { return '<button class="opt" data-i="' + o.i + '">' + esc(o.x) + '</button>'; }).join('') + '</div>' +
        '<button class="btn alt" id="check" disabled>Перевірити</button>' + hintBlock() + '<div id="fb"></div>';
    }
    return h + tk + '<p class="q">' + esc(t.q) + '</p>' + optsHTML(t.options) + hintBlock() + '<div id="fb"></div>';
  }
}

// ---------- логіка задач ----------
function bindChoice(t, onOk) {
  each('#opts .opt', null, function (b) {
    b.onclick = function () {
      var o = t.options[+b.getAttribute('data-i')];
      if (o.ok) { b.classList.add('ok'); each('#opts .opt', null, function (x) { x.disabled = true; }); onOk(o); }
      else { b.classList.add('bad'); b.disabled = true; fail(o.why); }
    };
  });
}

function bindTask(t) {
  function showHint() { document.getElementById('hintbox').innerHTML = '<div class="hint">💡 ' + esc(t.hint) + '</div>'; }
  document.getElementById('hintbtn').onclick = function () {
    if (!S.hintShown) { S.hintShown = true; S.hints++; }
    showHint();
  };
  if (S.hintShown) showHint(); // підказку вже брали — показуємо одразу, без повторного рахунку

  if (t.app === 'chat' || (t.app === 'tick' && t.type !== 'order')) {
    bindChoice(t, function (o) {
      if (t.app === 'chat') { S.chat = S.chat.concat(t.msgs, [{ me: true, t: o.t }]); }
      success(t);
    });
  } else if (t.app === 'mon') {
    if (t.view) bindChoice(t, function () { success(t); });
    else each('#charts .chart', null, function (b) {
      b.onclick = function () {
        var c = t.charts[+b.getAttribute('data-i')];
        if (c.ok) { b.classList.add('ok'); each('#charts .chart', null, function (x) { x.disabled = true; }); success(t); }
        else { b.classList.add('bad'); b.disabled = true; fail(c.why); }
      };
    });
  } else if (t.app === 'pipe') {
    each('#pipe .stage', null, function (b) {
      b.onclick = function () {
        if (S.phase !== 0) return;
        var s = t.stages[+b.getAttribute('data-i')];
        if (s.s === 'fail') {
          b.classList.add('picked-ok'); S.phase = 1;
          document.getElementById('fb').innerHTML = '';
          document.getElementById('pq').textContent = t.q2;
          document.getElementById('p2').innerHTML = optsHTML(t.options);
          bindChoice(t, function () { success(t); });
        } else {
          b.classList.add('picked-bad');
          fail(s.s === 'ok' ? 'Цей етап пройшов успішно ✅ Шукай той, що з хрестиком.' : 'Цей етап просто чекає на попередній. Проблема раніше.');
        }
      };
    });
  } else if (t.app === 'tick' && t.type === 'order') {
    var seq = [], seqEl = document.getElementById('seq'), pool = document.getElementById('pool'), check = document.getElementById('check');
    function draw() {
      seqEl.innerHTML = seq.length ? seq.map(function (i, k) { return '<button class="opt" data-k="' + k + '"><span class="num">' + (k + 1) + '</span>' + esc(t.items[i]) + '</button>'; }).join('') : '<p class="ph">Тут з’являться твої кроки…</p>';
      each('.opt', pool, function (b) { b.style.display = seq.indexOf(+b.getAttribute('data-i')) >= 0 ? 'none' : ''; });
      each('.opt', seqEl, function (b) { b.onclick = function () { seq.splice(+b.getAttribute('data-k'), 1); draw(); }; });
      check.disabled = seq.length !== t.items.length;
    }
    each('.opt', pool, function (b) { b.onclick = function () { seq.push(+b.getAttribute('data-i')); draw(); }; });
    check.onclick = function () {
      if (seq.every(function (v, k) { return v === k; })) {
        each('button', seqEl, function (b) { b.disabled = true; }); check.style.display = 'none'; success(t);
      } else {
        var w = seq.findIndex(function (v, k) { return v !== k; });
        fail('Крок №' + (w + 1) + ' не на своєму місці. Подумай, що треба зробити спершу.');
        seq = []; draw();
      }
    };
  } else if (t.app === 'term') {
    termStep(t);
  }
}

function termStep(t) {
  var st = t.steps[S.step];
  document.getElementById('stepq').innerHTML = '<span class="n">Крок ' + (S.step + 1) + ' з ' + t.steps.length + '</span>' + esc(st.q);
  var box = document.getElementById('cmds');
  box.innerHTML = st.cmds.map(function (c, i) { return '<button class="cmd" data-i="' + i + '">' + esc(c.c) + '</button>'; }).join('');
  each('.cmd', box, function (b) { b.onclick = function () { runCmd(t, +b.getAttribute('data-i'), b); }; });
  var inp = document.getElementById('typed');
  function typed() {
    var v = inp.value.trim().replace(/\s+/g, ' ');
    if (!v) return;
    inp.value = '';
    var idx = st.cmds.findIndex(function (c) { return c.c === v; });
    if (idx >= 0) { runCmd(t, idx, box.querySelector('.cmd[data-i="' + idx + '"]')); return; }
    termPrint('<span class="pr">junior@game-01:~$</span> <span class="cm">' + esc(v) + '</span>\n<span class="er">команда не підходить для цього кроку. Спробуй одну з кнопок 🙂</span>');
  }
  document.getElementById('run').onclick = typed;
  inp.onkeydown = function (e) { if (e.key === 'Enter') typed(); };
}
function termPrint(html) {
  var term = document.getElementById('term');
  term.innerHTML += '\n' + html;
  term.scrollTop = term.scrollHeight;
}
function runCmd(t, i, btn) {
  var c = t.steps[S.step].cmds[i];
  if (!btn || btn.disabled) return;
  if (c.ok) {
    termPrint('<span class="pr">junior@game-01:~$</span> <span class="cm">' + esc(c.c) + '</span>\n<span class="ok">' + esc(c.out) + '</span>');
    document.getElementById('fb').innerHTML = '';
    S.step++;
    if (S.step < t.steps.length) { termStep(t); }
    else {
      document.getElementById('cmds').innerHTML = '';
      document.getElementById('stepq').innerHTML = '<span class="n">✓</span>Готово!';
      S.termLog = document.getElementById('term').innerHTML;
      success(t);
    }
  } else {
    termPrint('<span class="pr">junior@game-01:~$</span> <span class="cm">' + esc(c.c) + '</span>\n<span class="er">✗ ' + esc(c.why) + '</span>');
    btn.classList.add('bad'); btn.disabled = true;
    fail(c.why);
  }
}

function fail(why) {
  S.tries++;
  S.mistakes++;
  var t = cur();
  if (t.uptimeLoss) S.uptime = Math.max(95, S.uptime - t.uptimeLoss);
  document.getElementById('fb').innerHTML =
    '<div class="fb try"><h3>Не зовсім 🙃' + (t.uptimeLoss ? ' <span class="small">(аптайм −' + t.uptimeLoss + '%)</span>' : '') + '</h3><p>' + esc(why || 'Спробуй ще раз.') + '</p></div>' +
    '<div class="cat-row">' + catSVG('think') + '<div class="cat-say">' + pick(CAT_BAD) + '</div></div>';
}

function success(t) {
  var gain = S.tries === 0 ? 100 : S.tries === 1 ? 50 : 25;
  S.xp += gain; S.solved = true;
  S.firstTry.push(S.tries === 0);
  if (S.skills.indexOf(t.skill) < 0) S.skills.push(t.skill);
  S.coffee = Math.max(0, S.coffee - (t.night ? 2 : 1));
  var newBadge = null;
  if (t.badge) {
    var need = (t.badge === 'friday' || t.badge === 'secret') ? S.tries === 0 : true;
    if (need && S.badges.indexOf(t.badge) < 0) { S.badges.push(t.badge); newBadge = t.badge; }
  }
  var last = S.t === TASKS.length - 1;
  document.getElementById('fb').innerHTML =
    '<div class="fb good"><h3>' + (S.tries === 0 ? 'В яблучко! 🎯' : 'Вийшло! 👍') + ' <span class="gain">+' + gain + ' XP</span></h3><p>' + esc(t.explain) + '</p>' +
      '<p class="small" style="margin-top:6px"><b>🏆 Навичка: ' + t.skill + '</b>' + (newBadge ? ' · новий значок: ' + BADGES[newBadge] : '') + '</p></div>' +
    '<div class="cat-row">' + catSVG('happy') + '<div class="cat-say">' + (S.coffee === 0 ? 'Кава закінчилась… але ти тримаєшся! 💪' : pick(CAT_OK)) + '</div></div>' +
    '<button class="btn" id="done">' + (last ? 'Завершити тиждень 🏁' : 'Готово ✓') + '</button>';
  document.getElementById('done').onclick = closeApp;
  var hb = document.getElementById('hintbox'); if (hb) hb.style.display = 'none';
  document.getElementById('fb').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function advance() {
  var prevDay = cur().day;
  S.t++; S.solved = false;
  if (S.t >= TASKS.length) { finish(); return; }
  S.screen = cur().day !== prevDay ? 'day' : 'desk';
  render(); toTop();
}

function finish() {
  if (S.firstTry.every(Boolean) && S.badges.indexOf('perfect') < 0) S.badges.push('perfect');
  if (S.hints === 0 && S.badges.indexOf('nohint') < 0) S.badges.push('nohint');
  if (!S.best || S.xp > S.best) S.best = S.xp;
  saveNick();
  Stats.finish({
    nick: S.nick, xp: S.xp, level: level(S.xp),
    uptime: Math.round(S.uptime * 10) / 10,
    badges: S.badges.slice(0, 10),
    mistakes: Math.min(S.mistakes, 200),
    hints: Math.min(S.hints, 15),
    durationSec: S.startedAt ? Math.min(86400, Math.round((Date.now() - S.startedAt) / 1000)) : 0
  });
  S.screen = 'result'; render(); toTop();
}

function renderResult() {
  var lv = level(S.xp);
  app.innerHTML =
    '<div class="page stack">' +
      '<div class="result">' +
        '<p style="font-weight:800;opacity:.9">' + esc(S.nick) + ' · «Котострофа»</p>' +
        '<h2>⚙️ Мій тиждень DevOps</h2>' +
        '<div class="stats"><div class="stat"><b>' + lv + '</b>рівень</div><div class="stat"><b>' + S.xp + '</b>XP</div><div class="stat"><b>' + S.uptime.toFixed(1) + '%</b>аптайм</div></div>' +
        (S.badges.length ? '<div class="badges">' + S.badges.map(function (b) { return '<span class="badge">' + BADGES[b] + '</span>'; }).join('') + '</div>' : '') +
      '</div>' +
      '<div class="card stack"><h3 style="font-size:16px">Навички, які ти спробував</h3><div class="skills">' +
        SKILLS.map(function (s) { return '<div class="skill on">✓ ' + s + '</div>'; }).join('') + '</div></div>' +
      '<div class="card info stack">' +
        '<div><h3>Хто це насправді</h3><p>' + INFO.what + '</p></div>' +
        '<div><h3>Що вчити</h3><ul>' + INFO.learn.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
        '<div><h3>З чого почати вже зараз</h3><ul>' + INFO.start.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
        '<div><h3>Де себе спробувати</h3><p>' + INFO.tryit + '</p></div>' +
      '</div>' +
      '<div class="cat-row">' + catSVG('happy') + '<div class="cat-say">Ти пережив тиждень DevOps! Сервери й котики тобі вдячні 🐾</div></div>' +
      '<button class="btn" id="again">Зіграти ще раз 🔄</button>' +
      AUTHOR_HTML +
      '<p class="foot">Студія «Котострофа» і гра вигадані, а задачі — типові для DevOps.</p>' +
    '</div>';
  document.getElementById('again').onclick = function () {
    var n = S.nick, b = S.best;
    S = freshState(n); S.best = b; S.startedAt = Date.now();
    Stats.newSession(); Stats.start(n);
    S.screen = 'intro'; render(); toTop();
  };
}

// ---------- старт ----------
loadNick();
Stats.open();
render();
