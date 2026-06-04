const LuckyGiftCoin = require("./luckyGiftCoin.model");

//add luckyGiftCoin
exports.store = async (req, res) => {
  try {
    if (!req.body.minCoin || !req.body.maxCoin || !req.body.targetTotalGiftCoin) {
      return res.status(200).send({ status: false, message: "Invalid details" });
    }

    const luckyGiftCoin = await LuckyGiftCoin.create({
      minCoin: req?.body?.minCoin,
      maxCoin: req?.body?.maxCoin,
      targetTotalGiftCoin: req?.body?.targetTotalGiftCoin,
    });

    return res.status(200).send({ status: true, message: "Success", data: luckyGiftCoin });
  } catch (error) {
    console.log(error);
    return res.status(500).send({ status: false, message: "Internal server error" });
  }
};

//update luckyGiftCoin
exports.update = async (req, res) => {
  try {
    if (!req.query.luckyGiftCoinId) {
      return res.status(200).send({ status: false, message: "Invalid details" });
    }

    const luckyGiftCoin = await LuckyGiftCoin.findById(req.query.luckyGiftCoinId);
    if (!luckyGiftCoin) {
      return res.status(200).send({ status: false, message: "data not found" });
    }

    luckyGiftCoin.minCoin = req?.body?.minCoin || luckyGiftCoin.minCoin;
    luckyGiftCoin.maxCoin = req?.body?.maxCoin || luckyGiftCoin.maxCoin;
    luckyGiftCoin.targetTotalGiftCoin = req?.body?.targetTotalGiftCoin || luckyGiftCoin.targetTotalGiftCoin;
    await luckyGiftCoin.save();

    return res.status(200).send({ status: true, message: "Success", data: luckyGiftCoin });
  } catch (error) {
    console.log(error);
    return res.status(500).send({ status: false, message: "Internal server error" });
  }
};

//get luckyGiftCoin
exports.get = async (req, res) => {
  try {
    const luckyGiftCoin = await LuckyGiftCoin.find().sort({ upperCoin: 1 });

    return res.status(200).send({ status: true, message: "success", data: luckyGiftCoin });
  } catch (error) {
    console.log(error);
    return res.status(500).send({ status: false, message: "Internal server error" });
  }
};

//delete commission
exports.delete = async (req, res) => {
  try {
    if (!req.query.luckyGiftCoinId) {
      return res.status(200).send({ status: false, message: "Invalid details" });
    }

    const [luckyGiftCoin, total] = await Promise.all([LuckyGiftCoin.findById(req.query.luckyGiftCoinId), LuckyGiftCoin.countDocuments()]);

    if (!luckyGiftCoin) {
      return res.status(200).send({ status: false, message: "data not found" });
    }

    if (total > 1) {
      await luckyGiftCoin.deleteOne();
    } else {
      return res.status(200).json({
        status: false,
        message: "last one record cannot be deleted.",
      });
    }

    return res.status(200).json({ status: true, message: "Success" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, message: "Internal server error" });
  }
};
