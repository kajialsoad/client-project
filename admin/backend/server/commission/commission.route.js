const express = require("express");
const route = express.Router();

const checkAccessWithKey = require("../../checkAccess");
const controller = require("./commission.controller");

// Panel facing (app key protected, same as the other phone-panel endpoints)
route.get("/myEarnings", checkAccessWithKey(), controller.myEarnings);
route.post("/transferCoin", checkAccessWithKey(), controller.transferCoinToUser);

// Admin oversight
route.get("/adminList", checkAccessWithKey(), controller.adminList);

module.exports = route;
