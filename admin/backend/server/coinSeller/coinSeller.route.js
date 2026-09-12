const express = require("express");
const route = express.Router();

const checkAccessWithSecretKey = require("../../checkAccess");
const AdminMiddleware = require("../middleware/admin.middleware");
const requireAdmin = require("../middleware/requireAdmin.middleware");

const CoinSellerController = require("./coinSeller.controller");

// ── Admin-panel routes: require JWT (AdminMiddleware) + Admin-only role ──────
// These are called from the admin frontend panel

route.post("/create",          AdminMiddleware, requireAdmin, checkAccessWithSecretKey(), CoinSellerController.create);
route.patch("/coinByadmin",    AdminMiddleware, requireAdmin, checkAccessWithSecretKey(), CoinSellerController.coinByadmin);
route.patch("/coinLessByAdmin",AdminMiddleware, requireAdmin, checkAccessWithSecretKey(), CoinSellerController.coinLessByAdmin);
route.patch("/activeOrNot",    AdminMiddleware, requireAdmin, checkAccessWithSecretKey(), CoinSellerController.activeOrNot);
route.patch("/editMobileNumber",AdminMiddleware, requireAdmin, checkAccessWithSecretKey(), CoinSellerController.editMobileNumber);
route.get("/getAll",           AdminMiddleware, requireAdmin, checkAccessWithSecretKey(), CoinSellerController.getAll);

// ── Client-side routes (mobile app): secretKey only, no admin role needed ────
route.patch("/coinByCoinSeller", checkAccessWithSecretKey(), CoinSellerController.coinByCoinSeller);
route.get("/",                   checkAccessWithSecretKey(), CoinSellerController.index);
route.get("/getCoinSellerUser",  checkAccessWithSecretKey(), CoinSellerController.getCoinSellerUser);
route.get("/profile",            checkAccessWithSecretKey(), CoinSellerController.getById);
// Phone-panel: Direct Seller / Sub Admin / CM adds Coin Seller by User ID
route.post("/panelCreate", checkAccessWithSecretKey(), CoinSellerController.panelCreate);
// Phone-panel / Simulator: Update P2P merchant settings
route.patch("/update", checkAccessWithSecretKey(), CoinSellerController.update);

module.exports = route;
