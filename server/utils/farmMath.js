/**
 * Pure helper functions (no database access) so they are easy to unit test.
 */

const UNIT_TO_HA = { ha: 1, are: 0.01, m2: 0.0001 };

const round = (n, d = 2) => {
  const f = 10 ** d;
  return Math.round((Number(n) + Number.EPSILON) * f) / f;
};

/** Convert a land area to hectares. Supported units: ha, are, m2. */
function toHectares(area, unit = "ha") {
  const a = Number(area);
  if (!Number.isFinite(a) || a <= 0) throw new Error("Area must be a number greater than 0");
  const factor = UNIT_TO_HA[unit];
  if (!factor) throw new Error("Unit must be one of: ha, are, m2");
  return a * factor;
}

/** Seed / fertilizer quantities needed for an area, from per-hectare reference values. */
function calculateInputs(inputsPerHa, area, unit = "ha") {
  const ha = toHectares(area, unit);
  const per = inputsPerHa || {};
  return {
    areaHa: round(ha, 4),
    seedKg: round((per.seedKg || 0) * ha),
    ureaKg: round((per.ureaKg || 0) * ha),
    spKg: round((per.spKg || 0) * ha),
    kclKg: round((per.kclKg || 0) * ha),
  };
}

/**
 * Build a profit/loss summary from grouped ledger data.
 * groups: [{ _id: { type, category }, total, qty }]  (result of a MongoDB $group)
 * yieldKg: harvested quantity (kg) used to compute cost per kg.
 */
function summarize(groups, yieldKg = 0) {
  const byCategory = { income: {}, expense: {} };
  let totalIncome = 0;
  let totalExpense = 0;
  let soldKg = 0;
  for (const g of groups) {
    const { type, category } = g._id;
    byCategory[type][category] = round(g.total);
    if (type === "income") {
      totalIncome += g.total;
      soldKg += g.qty || 0;
    } else {
      totalExpense += g.total;
    }
  }
  const harvestKg = yieldKg > 0 ? yieldKg : soldKg;
  return {
    totalIncome: round(totalIncome),
    totalExpense: round(totalExpense),
    profit: round(totalIncome - totalExpense),
    harvestKg: round(harvestKg),
    costPerKg: harvestKg > 0 ? round(totalExpense / harvestKg) : null,
    byCategory,
  };
}

/** Growth progress of a crop between sowing and harvest date. */
function growthProgress(sowingDate, harvestDate, now = new Date()) {
  const s = new Date(sowingDate).getTime();
  const h = new Date(harvestDate).getTime();
  const n = new Date(now).getTime();
  const DAY = 24 * 60 * 60 * 1000;
  const total = Math.max(h - s, DAY);
  const percent = Math.min(100, Math.max(0, Math.round(((n - s) / total) * 100)));
  return { percent, daysToHarvest: Math.ceil((h - n) / DAY) };
}

module.exports = { toHectares, calculateInputs, summarize, growthProgress, round };
