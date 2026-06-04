const express = require("express");
const checkAccessWithKey = require("../../checkAccess");

const luckyGiftCoinSlabController = require("./luckyGiftCoinSlab.controller");

const route = express.Router();

//add luckyGiftCoin
route.post("/store", checkAccessWithKey(), luckyGiftCoinSlabController.store);

//update luckyGiftCoin
route.patch("/update", checkAccessWithKey(), luckyGiftCoinSlabController.update);

//get luckyGiftCoin
route.get("/get", checkAccessWithKey(), luckyGiftCoinSlabController.get);

//delete luckyGiftCoin
route.delete("/delete", checkAccessWithKey(), luckyGiftCoinSlabController.delete);

module.exports = route;