(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.SigFigLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function fin(x) { return typeof x === 'number' && isFinite(x); }

  // How many significant figures a written measurement has.
  // Leading zeros never count; zeros between digits always count; trailing zeros
  // count only when there is a decimal point, otherwise they are ambiguous.
  function countSigFigs(text) {
    var s = String(text).trim().replace(/,/g, '').replace(/−/g, '-');
    if (!s) return { ok: false, reason: 'Type a number.' };
    var m = /^[+-]?(\d*)(?:\.(\d*))?$/.exec(s);
    if (!m || (m[1] === '' && (m[2] === undefined || m[2] === ''))) return { ok: false, reason: 'That is not a number I can read: ' + s };
    var whole = m[1] || '', frac = m[2];
    var hasPoint = frac !== undefined;
    var digits = whole + (frac || '');
    var stripped = digits.replace(/^0+/, '');
    if (stripped === '') return { ok: true, count: 1, ambiguous: false, note: 'zero has one significant figure' };
    var ambiguous = !hasPoint && /0$/.test(stripped);
    // with ambiguous trailing zeros, only the digits before them are certainly significant
    var count = ambiguous ? stripped.replace(/0+$/, '').length : stripped.length;
    return {
      ok: true, count: count, ambiguous: ambiguous,
      note: ambiguous ? 'The trailing zeros are ambiguous: write 1.20 x 10^3 or 1.20 thousand to make it 3.' : ''
    };
  }

  // Round to a number of significant figures, and say it in scientific notation.
  function roundSigFigs(value, sf) {
    if (!fin(value)) return { ok: false, reason: 'The value must be a number.' };
    if (!(sf >= 1) || sf !== Math.round(sf)) return { ok: false, reason: 'The number of significant figures must be a whole number, 1 or more.' };
    if (value === 0) return { ok: true, value: 0, text: '0', scientific: '0' };
    var exp = Math.floor(Math.log10(Math.abs(value)));
    var scale = Math.pow(10, sf - 1 - exp);
    var rounded = Math.round(value * scale) / scale;
    // rounding can push the number into the next decade: 9.99 to 2 is 10
    var exp2 = Math.floor(Math.log10(Math.abs(rounded)));
    var mantissa = rounded / Math.pow(10, exp2);
    // in scientific notation the trailing zeros are significant, so they stay
    var mantText = mantissa.toFixed(sf - 1);
    var plain = (Math.abs(rounded) >= 1e-4 && Math.abs(rounded) < 1e5)
      ? String(Number(rounded.toPrecision(sf)))
      : mantText + ' x 10^' + exp2;
    return { ok: true, value: rounded, text: plain, scientific: mantText + ' x 10^' + exp2, sf: sf };
  }

  // A drill: a seeded random question, and the check for its answer.
  function makeQuestion(seed) {
    var s = seed >>> 0;
    function rnd() { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; }
    var shapes = [
      function () { return (Math.round((rnd() * 90 + 1) * 100) / 100).toString(); },
      function () { return (Math.round(rnd() * 90000 + 1000)).toString(); },
      function () { return (Math.round(rnd() * 9000) / 1000).toString(); },
      function () { return '0.' + String(Math.round(rnd() * 9000 + 1000)); }
    ];
    var text = shapes[Math.floor(rnd() * shapes.length)]();
    var target = Math.floor(rnd() * 3) + 2; // 2 to 4 significant figures
    var parsed = countSigFigs(text);
    var answer = roundSigFigs(Number(text), target);
    return { text: text, sf: target, answer: answer.text, currentSf: parsed.ok ? parsed.count : null, ambiguous: parsed.ok ? parsed.ambiguous : false };
  }

  // read either a plain number or a number written as m x 10^n
  function readNumber(text) {
    var s = String(text).trim().replace(/\s+/g, '').replace(/×/g, 'x');
    var m = /^([-+]?[\d.]+)x10\^?([-+]?\d+)$/.exec(s);
    if (m) return Number(m[1]) * Math.pow(10, Number(m[2]));
    var v = Number(s);
    return isFinite(v) ? v : NaN;
  }

  function checkAnswer(question, given) {
    var g = String(given).trim();
    if (!g) return { ok: false, reason: 'Type an answer.' };
    var want = String(question.answer).replace(/\s+/g, '');
    if (g.replace(/\s+/g, '') === want) return { ok: true, correct: true };
    var got = readNumber(g), expected = readNumber(want);
    if (isFinite(got) && isFinite(expected) && Math.abs(got - expected) <= Math.abs(expected) * 1e-12) {
      return { ok: true, correct: true, note: 'same value, written another way' };
    }
    return { ok: true, correct: false, expected: question.answer };
  }

  return { countSigFigs: countSigFigs, roundSigFigs: roundSigFigs, makeQuestion: makeQuestion, checkAnswer: checkAnswer, readNumber: readNumber };
});
