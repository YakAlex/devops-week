/* Анонімна статистика гри: «зайшов», «почав», «закінчив» + результат.
 *
 * - Записуємо лише: нікнейм (який гравець вигадує сам), тип пристрою, час і результати.
 * - НЕ записуємо: IP, місце, пошту, справжнє ім'я чи «відбиток» пристрою.
 * - Якщо база недоступна або запит заблоковано — гра просто працює далі.
 */
'use strict';

var Stats = (function () {
  var cfg = (typeof STATS_CONFIG !== 'undefined') ? STATS_CONFIG : null;

  function uuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    var b = new Uint8Array(16);
    window.crypto.getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    var h = Array.prototype.map.call(b, function (x) { return (x + 0x100).toString(16).slice(1); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }

  function device() {
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    return (coarse || window.innerWidth < 768) ? 'mobile' : 'desktop';
  }

  var session = uuid();

  function send(row) {
    if (!cfg || !cfg.url || !cfg.key || typeof window.fetch !== 'function') return;
    try {
      window.fetch(cfg.url + '/rest/v1/game_events', {
        method: 'POST',
        headers: { 'apikey': cfg.key, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        body: JSON.stringify(row),
        keepalive: true,
        credentials: 'omit',
        referrerPolicy: 'no-referrer'
      }).catch(function () { /* статистика не важливіша за гру */ });
    } catch (e) { /* ігноруємо */ }
  }

  return {
    // сторінку гри відкрили
    open: function () {
      send({ session_id: session, event: 'open', device: device() });
    },
    // нове проходження («Зіграти ще раз») — нова сесія
    newSession: function () {
      session = uuid();
    },
    // гравець ввів нікнейм і почав
    start: function (nick) {
      send({ session_id: session, event: 'start', nickname: nick, device: device() });
    },
    // гравець дійшов до фінальної картки
    finish: function (r) {
      send({
        session_id: session, event: 'finish', nickname: r.nick, device: device(),
        xp: r.xp, level: r.level, uptime: r.uptime, badges: r.badges,
        mistakes: r.mistakes, hints: r.hints, duration_sec: r.durationSec
      });
    }
  };
})();
