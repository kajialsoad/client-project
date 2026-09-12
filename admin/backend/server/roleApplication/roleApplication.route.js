const express = require("express");
const route = express.Router();

const checkAccessWithKey = require("../../checkAccess");
const controller = require("./roleApplication.controller");

// User-facing operations (authenticated users only, no static key)
route.post("/create", checkAccessWithKey({ allowAppKey: false }), controller.create);
route.get("/mine", checkAccessWithKey({ allowAppKey: false }), controller.mine);

// Upline panel operations (management roles only)
route.get("/inbox", checkAccessWithKey({ allowAppKey: false }), controller.inbox);
route.patch("/decide", checkAccessWithKey({ allowAppKey: false }), controller.decide);
route.post("/directAssign", checkAccessWithKey({ allowAppKey: false }), controller.directAssign);
route.get("/lookupUser", checkAccessWithKey({ allowAppKey: false }), controller.lookupUser);

// User accepting/declining direct assignment
route.patch("/activate", checkAccessWithKey({ allowAppKey: false }), controller.activate);

// Master admin operations (admin role required)
route.get("/adminList", checkAccessWithKey({ requireAdmin: true }), controller.adminList);
route.patch("/adminDecide", checkAccessWithKey({ requireAdmin: true }), controller.adminDecide);

module.exports = route;
