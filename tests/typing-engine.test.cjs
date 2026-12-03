"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const engine = require("../assets/js/typing-engine.js");

test("counts correct, incorrect, and extra Unicode characters", () => {
  const result = engine.count("á🙂x", "á🙃xy");
  assert.equal(result.correct, 2);
  assert.equal(result.errors, 2);
  assert.equal(result.typed, 4);
  assert.equal(result.accuracy, 50);
  assert.equal(result.weak["🙂"], 1);
  assert.equal(result.weak["∅"], 1);
});

test("calculates net and raw WPM using five-character words", () => {
  const counts = engine.count("abcdefghij", "abcdXfghij");
  assert.deepEqual(engine.rates(counts, 60), {
    raw: 2,
    net: 2,
    accuracy: 90
  });
});

test("uses a bounded minimum duration for very short sessions", () => {
  const result = engine.rates(engine.count("hello", "hello"), 0);
  assert.equal(result.net, 600);
  assert.equal(result.raw, 600);
});

test("reports interval peak and stable consistency", () => {
  assert.deepEqual(engine.summarize([{ wpm: 60 }, { wpm: 60 }]), {
    peak: 60,
    consistency: 100
  });
  assert.deepEqual(engine.summarize([]), { peak: 0, consistency: 0 });
});
