const express = require("express");
const checkAccessWithKey = require("../../checkAccess");

const luckyGiftCoinController = require("./luckyGiftCoin.controller");

const route = express.Router();

//add luckyGiftCoin
route.post("/store", checkAccessWithKey(), luckyGiftCoinController.store);

//update luckyGiftCoin
route.patch("/update", checkAccessWithKey(), luckyGiftCoinController.update);

//get luckyGiftCoin
route.get("/get", checkAccessWithKey(), luckyGiftCoinController.get);

//delete luckyGiftCoin
route.delete("/delete", checkAccessWithKey(), luckyGiftCoinController.delete);

module.exports = route;
