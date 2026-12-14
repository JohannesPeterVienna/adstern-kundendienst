// Vollversion: drei eigene Einsätze frei, danach Kauf; der Zähler geht nie zurück.
const test = require("node:test");
const assert = require("node:assert/strict");
const { Core } = require("./load.js");
const L = Core.License;

test("drei Einsätze sind frei, der vierte braucht die Vollversion", () => {
  assert.equal(L.FREE, 3);
  for (const used of [0, 1, 2]) assert.equal(L.mayCreate({ active: true, full: false, used }), true, "frei bei " + used);
  for (const used of [3, 4, 99]) assert.equal(L.mayCreate({ active: true, full: false, used }), false, "Schranke bei " + used);
});

test("mit Vollversion unbegrenzt", () => {
  assert.equal(L.mayCreate({ active: true, full: true, used: 250 }), true);
});

test("ohne Kaufmöglichkeit (Browser, Gerät ohne Kaufmodul) gibt es keine Schranke", () => {
  assert.equal(L.mayCreate({ active: false, full: false, used: 250 }), true);
});

test("der Zähler nimmt den größten bekannten Stand und geht nie zurück", () => {
  assert.equal(L.used(2, 3), 3);
  assert.equal(L.used(3, 0), 3);
  assert.equal(L.used(undefined, null, "7", -4, 1.5, NaN), 0);
  assert.equal(L.used(undefined, 2), 2);
});

test("Rest der freien Einsätze", () => {
  assert.deepEqual([0, 1, 2, 3, 8].map((u) => L.left(u)), [3, 2, 1, 0, 0]);
});
