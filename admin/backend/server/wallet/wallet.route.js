const express = require("express");
const router = express.Router();

const WalletController = require("./wallet.controller");

const checkAccessWithKey = require("../../checkAccess");

// get all history of user [admin panel]
router.post("/", checkAccessWithKey(), WalletController.history);

// get income and outgoing total [diamond & rCoin]
router.get("/diamondRcoinTotal", checkAccessWithKey(), WalletController.incomeOutgoingDiamondRcoinTotal);

// get income and outgoing history [diamond & rCoin]
router.get("/diamondRcoinHistory", checkAccessWithKey(), WalletController.incomeOutgoingDiamondRcoinHistory);

//get free diamond from watching ad
router.post("/income/seeAd", checkAccessWithKey(), WalletController.getDiamondFromAd);

// store call details when user do call
router.post("/call", checkAccessWithKey(), WalletController.call);

// convert rCoin to diamond
router.post("/convertRcoinToDiamond", checkAccessWithKey(), WalletController.convertRcoinToDiamond);

router.post("/liveAnalytic", checkAccessWithKey(), WalletController.liveAnalytic);

router.post("/live", checkAccessWithKey(), WalletController.historyLive);

//send gift fake host [coin cut] — settles for real when receiverUserId is present
router.get("/sendGiftFakeHost", checkAccessWithKey({ allowAppKey: true }), WalletController.sendGiftFakeHost);

// real HTTP gift: deduct diamonds, credit host rCoin, commission + GiftHistory
router.post("/addGift", checkAccessWithKey({ allowAppKey: true }), WalletController.addGift);

// teenPatti game history
router.get("/teenPatti", checkAccessWithKey(), WalletController.teenPatti);

// teenPatti game history
router.get("/rouletteCasino", checkAccessWithKey(), WalletController.rouletteCasino);

// teenPatti game history
router.get("/ferryWheel", checkAccessWithKey(), WalletController.ferryWheel);

// agency coin total for agency Panel
router.get("/agencyHistory", checkAccessWithKey(), WalletController.agencyHistory);

// agency coin total for agency Panel
router.get("/agencyTodayStats", checkAccessWithKey(), WalletController.agencyTodayStats);

// agency coin total for agency Panel
router.get("/allAgencyHistory", checkAccessWithKey(), WalletController.allAgencyHistory);

// get user gifts (sent/played) with win/loss stats
router.get("/userGifts", checkAccessWithKey(), WalletController.getUserGifts);

module.exports = router;
