const LuckyGiftCoinSlab = require("./luckyGiftCoinSlab.model");

//add luckyGiftCoin
exports.store = async (req, res) => {
  try {
    if (!req.body.name || !req.body.minCoin || !req.body.maxCoin || !req.body.targetCoin) {
      return res.status(200).send({ status: false, message: "Invalid details" });
    }

    const luckyGiftCoin = await LuckyGiftCoinSlab.create({
      name: req?.body?.name,
      minCoin: req?.body?.minCoin,
      maxCoin: req?.body?.maxCoin,
      targetCoin: req?.body?.targetCoin,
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
    if (!req.query.luckyGiftCoinSlabId) {
      return res.status(200).send({ status: false, message: "Invalid details" });
    }

    const luckyGiftCoin = await LuckyGiftCoinSlab.findById(req.query.luckyGiftCoinSlabId);
    if (!luckyGiftCoin) {
      return res.status(200).send({ status: false, message: "data not found" });
    }

    luckyGiftCoin.name = req?.body?.name || luckyGiftCoin.name;
    luckyGiftCoin.minCoin = req?.body?.minCoin || luckyGiftCoin.minCoin;
    luckyGiftCoin.maxCoin = req?.body?.maxCoin || luckyGiftCoin.maxCoin;
    luckyGiftCoin.targetCoin = req?.body?.targetCoin || luckyGiftCoin.targetCoin;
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
    const luckyGiftCoin = await LuckyGiftCoinSlab.find().sort({ upperCoin: 1 });

    return res.status(200).send({ status: true, message: "success", data: luckyGiftCoin });
  } catch (error) {
    console.log(error);
    return res.status(500).send({ status: false, message: "Internal server error" });
  }
};

//delete commission
exports.delete = async (req, res) => {
  try {
    if (!req.query.luckyGiftCoinSlabId) {
      return res.status(200).send({ status: false, message: "Invalid details" });
    }

    const [luckyGiftCoin, total] = await Promise.all([
      LuckyGiftCoinSlab.findById(req.query.luckyGiftCoinSlabId),
      LuckyGiftCoinSlab.countDocuments(),
    ]);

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
