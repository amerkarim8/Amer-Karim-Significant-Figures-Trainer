import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const S = require("../lib.js");

test("counting significant figures", () => {
  assert.equal(S.countSigFigs("0.00450").count, 3, "leading zeros never count");
  assert.equal(S.countSigFigs("4.500").count, 4, "trailing zeros after a point count");
  assert.equal(S.countSigFigs("1.02").count, 3, "zeros between digits count");
  assert.equal(S.countSigFigs("0.0007").count, 1);
  assert.equal(S.countSigFigs("25").count, 2);
  assert.equal(S.countSigFigs("1200.").count, 4, "a written point makes the zeros significant");
  assert.equal(S.countSigFigs("-3.40").count, 3);
  assert.equal(S.countSigFigs("1000").ambiguous, true, "trailing zeros with no point are ambiguous");
  assert.equal(S.countSigFigs("1200").count, 2);
  assert.equal(S.countSigFigs("0").count, 1);
});

test("bad input to the counter", () => {
  assert.equal(S.countSigFigs("").ok, false);
  assert.equal(S.countSigFigs("abc").ok, false);
  assert.equal(S.countSigFigs("1.2.3").ok, false);
});

test("rounding to significant figures", () => {
  assert.equal(S.roundSigFigs(0.004567, 2).text, "0.0046");
  assert.equal(S.roundSigFigs(12345, 3).text, "12300");
  assert.equal(S.roundSigFigs(9.99, 2).text, "10", "rounding can cross into the next decade");
  assert.equal(S.roundSigFigs(2.5, 1).text, "3");
  assert.equal(S.roundSigFigs(-1.2345, 3).text, "-1.23");
  assert.equal(S.roundSigFigs(0, 3).text, "0");
});

test("scientific notation beside the plain answer", () => {
  assert.equal(S.roundSigFigs(0.000123456, 3).scientific, "1.23 x 10^-4");
  assert.equal(S.roundSigFigs(12345, 2).scientific, "1.2 x 10^4");
  assert.equal(S.roundSigFigs(9.99, 2).scientific, "1.0 x 10^1", "the mantissa is re-normalised after rounding");
});

test("refusals", () => {
  assert.equal(S.roundSigFigs(NaN, 3).ok, false);
  assert.equal(S.roundSigFigs(1, 0).ok, false);
  assert.equal(S.roundSigFigs(1, 2.5).ok, false);
});

test("the drill is repeatable and its answer is right", () => {
  const q1 = S.makeQuestion(42), q2 = S.makeQuestion(42);
  assert.deepEqual(q1, q2, "the same seed gives the same question");
  for (let seed = 1; seed <= 40; seed += 1) {
    const q = S.makeQuestion(seed);
    assert.ok(q.sf >= 2 && q.sf <= 4);
    assert.equal(S.roundSigFigs(Number(q.text), q.sf).text, q.answer);
    assert.equal(S.checkAnswer(q, q.answer).correct, true);
    assert.equal(S.checkAnswer(q, "999999").correct, false);
  }
});

test("an answer in scientific notation is accepted", () => {
  const q = { text: "12345", sf: 2, answer: "12000" };
  assert.equal(S.checkAnswer(q, "1.2 x 10^4").correct, true);
  assert.equal(S.checkAnswer(q, "").ok, false);
});

test("the page loads the same library the tests run", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const lib = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  assert.match(html, /<script src="lib\.js"><\/script>/);
  assert.match(lib, /root\.SigFigLib = api/);
  for (const fn of ["countSigFigs", "roundSigFigs", "makeQuestion", "checkAnswer"]) {
    assert.match(html, new RegExp("SigFigLib\\." + fn + "\\("), `page never calls SigFigLib.${fn}`);
  }
  assert.match(html, /Amer Karim/);
});
