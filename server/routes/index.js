const express = require("express");
const { protect, restrictTo } = require("../middleware/auth");

const user = require("../controllers/userController");
const farm = require("../controllers/farmController");
const crop = require("../controllers/cropController");
const product = require("../controllers/productController");
const order = require("../controllers/bookingController");
const ledger = require("../controllers/ledgerController");
const debt = require("../controllers/debtController");
const calc = require("../controllers/calculatorController");
const admin = require("../controllers/adminController");

const router = express.Router();

// ---- Auth (public: register, login) ----
router.post("/auth/register", user.register);
router.post("/auth/login", user.login);
router.get("/auth/me", protect, user.me);
router.put("/auth/me", protect, user.updateMe);

// ---- Farms ----
router.route("/farms").get(protect, farm.list).post(protect, farm.create);
router.route("/farms/:id").get(protect, farm.get).put(protect, farm.update).delete(protect, farm.remove);

// ---- Crops (info routes must come before /:id) ----
router.get("/crops/info", protect, crop.infoList);
router.get("/crops/info/:id", protect, crop.infoGet);
router.route("/crops").get(protect, crop.list).post(protect, crop.create);
router.route("/crops/:id").put(protect, crop.update).delete(protect, crop.remove);

// ---- Products ----
router.get("/products", protect, product.list);
router.get("/products/:id", protect, product.get);
router.post("/products", protect, restrictTo("admin"), product.create);
router.put("/products/:id", protect, restrictTo("admin"), product.update);
router.delete("/products/:id", protect, restrictTo("admin"), product.remove);

// ---- Orders ----
router.post("/orders", protect, order.create);
router.get("/orders/my", protect, order.my);
router.put("/orders/:id/cancel", protect, order.cancel);
router.get("/orders", protect, restrictTo("admin"), order.all);
router.put("/orders/:id/status", protect, restrictTo("admin"), order.updateStatus);

// ---- Farm Business Book: ledger, debts, calculator ----
router.get("/ledger/summary", protect, ledger.summary);
router.route("/ledger").get(protect, ledger.list).post(protect, ledger.create);
router.route("/ledger/:id").put(protect, ledger.update).delete(protect, ledger.remove);

router.get("/debts/summary", protect, debt.summary);
router.route("/debts").get(protect, debt.list).post(protect, debt.create);
router.route("/debts/:id").put(protect, debt.update).delete(protect, debt.remove);
router.post("/debts/:id/pay", protect, debt.pay);

router.post("/calculator", protect, calc.calculate);

// ---- Admin ----
router.get("/admin/users", protect, restrictTo("admin"), admin.users);
router.put("/admin/users/:id/status", protect, restrictTo("admin"), admin.setStatus);
router.delete("/admin/users/:id", protect, restrictTo("admin"), admin.removeUser);
router.get("/admin/stats", protect, restrictTo("admin"), admin.stats);

module.exports = router;
