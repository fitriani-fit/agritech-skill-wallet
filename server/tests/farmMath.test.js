const test = require("node:test");
const assert = require("node:assert/strict");
const { toHectares, calculateInputs, summarize, growthProgress } = require("../utils/farmMath");

test("toHectares converts units", () => {
  assert.equal(toHectares(2, "ha"), 2);
  assert.equal(toHectares(50, "are"), 0.5);
  assert.equal(toHectares(5000, "m2"), 0.5);
});

test("toHectares rejects bad input", () => {
  assert.throws(() => toHectares(0, "ha"));
  assert.throws(() => toHectares(-1, "ha"));
  assert.throws(() => toHectares("abc", "ha"));
  assert.throws(() => toHectares(1, "acre"));
});

test("calculateInputs scales per-hectare values", () => {
  const r = calculateInputs({ seedKg: 25, ureaKg: 250, spKg: 100, kclKg: 75 }, 50, "are"); // 0.5 ha
  assert.deepEqual(r, { areaHa: 0.5, seedKg: 12.5, ureaKg: 125, spKg: 50, kclKg: 37.5 });
});

test("summarize computes profit and cost per kg from yield", () => {
  const groups = [
    { _id: { type: "expense", category: "seed" }, total: 500000, qty: 0 },
    { _id: { type: "expense", category: "labor" }, total: 1500000, qty: 0 },
    { _id: { type: "income", category: "harvest_sale" }, total: 3000000, qty: 800 },
  ];
  const s = summarize(groups, 1000);
  assert.equal(s.totalExpense, 2000000);
  assert.equal(s.totalIncome, 3000000);
  assert.equal(s.profit, 1000000);
  assert.equal(s.costPerKg, 2000); // 2,000,000 / 1000 kg
  assert.equal(s.byCategory.expense.seed, 500000);
});

test("summarize falls back to sold kg and handles no yield", () => {
  const groups = [
    { _id: { type: "expense", category: "seed" }, total: 400, qty: 0 },
    { _id: { type: "income", category: "harvest_sale" }, total: 900, qty: 200 },
  ];
  assert.equal(summarize(groups, 0).costPerKg, 2); // 400 / 200 kg sold
  assert.equal(summarize([], 0).costPerKg, null);
  assert.equal(summarize([], 0).profit, 0);
});

test("growthProgress", () => {
  const p = growthProgress("2026-01-01", "2026-04-11", new Date("2026-02-15")); // 100-day crop, 45 days in
  assert.equal(p.percent, 45);
  assert.equal(p.daysToHarvest, 55);
  assert.equal(growthProgress("2026-01-01", "2026-04-11", new Date("2025-12-01")).percent, 0);
  assert.equal(growthProgress("2026-01-01", "2026-04-11", new Date("2026-06-01")).percent, 100);
});
