const Debt = require("../models/Debt");
const { AppError, asyncHandler, findOwned, pick } = require("../utils/helpers");

const FIELDS = ["party", "direction", "amount", "dueDate", "note"];

// GET /api/debts?status=open&direction=owe
exports.list = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  if (["open", "paid"].includes(req.query.status)) filter.status = req.query.status;
  if (["owe", "owed"].includes(req.query.direction)) filter.direction = req.query.direction;
  res.json(await Debt.find(filter).sort({ status: -1, dueDate: 1 })); // open first, soonest due first
});

// GET /api/debts/summary
exports.summary = asyncHandler(async (req, res) => {
  const open = await Debt.find({ owner: req.user._id, status: "open" });
  const sum = (dir) => open.filter((d) => d.direction === dir).reduce((s, d) => s + d.remaining, 0);
  res.json({
    totalOwe: sum("owe"),
    totalOwed: sum("owed"),
    overdueCount: open.filter((d) => d.overdue).length,
    openCount: open.length,
  });
});

exports.create = asyncHandler(async (req, res) => {
  res.status(201).json(await Debt.create({ ...pick(req.body, FIELDS), owner: req.user._id }));
});

exports.update = asyncHandler(async (req, res) => {
  const debt = await findOwned(Debt, req.params.id, req.user._id);
  Object.assign(debt, pick(req.body, FIELDS));
  if (debt.paid >= debt.amount) debt.status = "paid";
  await debt.save();
  res.json(debt);
});

// POST /api/debts/:id/pay   body: { amount }
exports.pay = asyncHandler(async (req, res) => {
  const debt = await findOwned(Debt, req.params.id, req.user._id);
  const amount = Number(req.body.amount);
  if (!Number.isFinite(amount) || amount <= 0) throw new AppError("Payment must be greater than 0");
  if (debt.status === "paid") throw new AppError("This debt is already fully paid");
  if (amount > debt.remaining) throw new AppError(`Payment is more than the remaining ${debt.remaining}`);
  debt.paid += amount;
  if (debt.paid >= debt.amount) debt.status = "paid";
  await debt.save();
  res.json(debt);
});

exports.remove = asyncHandler(async (req, res) => {
  const debt = await findOwned(Debt, req.params.id, req.user._id);
  await debt.deleteOne();
  res.json({ message: "Debt deleted" });
});
