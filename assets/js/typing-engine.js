((root, factory) => {
  const engine = factory();
  if (typeof module === "object" && module.exports) module.exports = engine;
  if (root) root.TypeflowEngine = engine;
})(typeof globalThis === "undefined" ? this : globalThis, () => {
  "use strict";

  function count(target, value) {
    const expected = Array.from(target);
    const typed = Array.from(value);
    let correct = 0;
    let errors = 0;
    const weak = {};

    typed.forEach((character, index) => {
      if (character === expected[index]) {
        correct++;
        return;
      }

      errors++;
      const missed = expected[index] || "∅";
      const key = missed === " " ? "␠" : missed === "\n" ? "↵" : missed;
      weak[key] = (weak[key] || 0) + 1;
    });

    return {
      correct,
      errors,
      typed: typed.length,
      accuracy: typed.length ? correct / typed.length * 100 : 100,
      weak
    };
  }

  function rates(counts, seconds) {
    const minutes = Math.max(seconds / 60, 1 / 600);
    return {
      raw: Math.round((counts.typed / 5) / minutes),
      net: Math.round((counts.correct / 5) / minutes),
      accuracy: counts.accuracy
    };
  }

  function summarize(samples) {
    const values = samples.map((sample) => sample.wpm);
    const average = values.length
      ? values.reduce((total, value) => total + value, 0) / values.length
      : 0;
    const variance = values.length
      ? values.reduce((total, value) => total + Math.pow(value - average, 2), 0) / values.length
      : 0;

    return {
      peak: values.length ? Math.max(...values) : 0,
      consistency: average > 0
        ? Math.max(0, Math.min(100, Math.round(100 - Math.sqrt(variance) / average * 100)))
        : 0
    };
  }

  return { count, rates, summarize };
});
