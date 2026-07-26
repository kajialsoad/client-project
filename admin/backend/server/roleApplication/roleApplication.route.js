const express = require("express");
const route = express.Router();

const checkAccessWithKey = require("../../checkAccess");
const controller = require("./roleApplication.controller");

// Panel + app facing (app key protected, same as other panel endpoints)
route.post("/create", checkAccessWithKey(), controller.create);
route.get("/mine", checkAccessWithKey(), controller.mine);

// Upline panels: inbox, decision, direct add, user lookup
route.get("/inbox", checkAccessWithKey(), controller.inbox);
route.patch("/decide", checkAccessWithKey(), controller.decide);
route.post("/directAssign", checkAccessWithKey(), controller.directAssign);
route.get("/lookupUser", checkAccessWithKey(), controller.lookupUser);

// The user accepting / declining an upline's direct add
route.patch("/activate", checkAccessWithKey(), controller.activate);

// Master admin oversight and override
route.get("/adminList", checkAccessWithKey(), controller.adminList);
route.patch("/adminDecide", checkAccessWithKey(), controller.adminDecide);

module.exports = route;
