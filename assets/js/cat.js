/* Кіт Глюк — SVG-персонаж гри */
'use strict';

// ---------- кіт Глюк ----------
function catSVG(mood, cls) {
  var eyes, mouth;
  if (mood === 'happy') {
    eyes = '<path d="M44 58 q6 -7 12 0" stroke="#2B2140" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M68 58 q6 -7 12 0" stroke="#2B2140" stroke-width="4" fill="none" stroke-linecap="round"/>';
    mouth = '<path d="M54 72 q8 9 16 0" stroke="#2B2140" stroke-width="4" fill="#FF8FA8" stroke-linecap="round"/>';
  } else if (mood === 'shock') {
    eyes = '<circle cx="50" cy="57" r="8" fill="#fff" stroke="#2B2140" stroke-width="3"/><circle cx="74" cy="57" r="8" fill="#fff" stroke="#2B2140" stroke-width="3"/><circle cx="50" cy="57" r="3.5" fill="#2B2140"/><circle cx="74" cy="57" r="3.5" fill="#2B2140"/>';
    mouth = '<ellipse cx="62" cy="75" rx="5" ry="6" fill="#2B2140"/>';
  } else if (mood === 'think') {
    eyes = '<circle cx="50" cy="58" r="4.5" fill="#2B2140"/><path d="M68 58 h12" stroke="#2B2140" stroke-width="4" stroke-linecap="round"/>';
    mouth = '<path d="M56 74 h12" stroke="#2B2140" stroke-width="4" stroke-linecap="round"/>';
  } else {
    eyes = '<circle cx="50" cy="58" r="5" fill="#2B2140"/><circle cx="74" cy="58" r="5" fill="#2B2140"/><circle cx="52" cy="56" r="1.6" fill="#fff"/><circle cx="76" cy="56" r="1.6" fill="#fff"/>';
    mouth = '<path d="M56 71 q3 4 6 0 q3 4 6 0" stroke="#2B2140" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
  }
  return '<svg class="cat ' + (cls || '') + '" viewBox="0 0 124 124" role="img" aria-label="Кіт Глюк">' +
    '<path d="M98 104 q22 -10 14 -34" stroke="#2B2140" stroke-width="12" fill="none" stroke-linecap="round"/>' +
    '<path d="M98 104 q22 -10 14 -34" stroke="#FF9F43" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="62" cy="100" rx="34" ry="20" fill="#FF9F43" stroke="#2B2140" stroke-width="4"/>' +
    '<path d="M28 44 L32 14 L52 32 Z" fill="#FF9F43" stroke="#2B2140" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M96 44 L92 14 L72 32 Z" fill="#FF9F43" stroke="#2B2140" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M34 36 L35 22 L45 31 Z" fill="#FF8FA8"/>' +
    '<rect x="84" y="20" width="5" height="5" fill="#6C4BFF"/><rect x="89" y="25" width="5" height="5" fill="#14B886"/><rect x="80" y="27" width="4" height="4" fill="#FF4F87"/>' +
    '<circle cx="62" cy="60" r="34" fill="#FF9F43" stroke="#2B2140" stroke-width="4"/>' +
    '<path d="M62 27 v10 M52 29 l3 9 M72 29 l-3 9" stroke="#D96F12" stroke-width="4" stroke-linecap="round"/>' +
    '<ellipse cx="62" cy="72" rx="16" ry="11" fill="#FFE3C4"/>' +
    '<path d="M58 66 h8 l-4 4 z" fill="#FF4F87"/>' + eyes + mouth +
    '<path d="M30 66 h-14 M31 72 h-13 M94 66 h14 M93 72 h13" stroke="#2B2140" stroke-width="2.5" stroke-linecap="round"/>' +
    '</svg>';
}
