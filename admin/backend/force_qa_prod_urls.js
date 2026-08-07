const mongoose = require("mongoose");
const User = require("./server/user/user.model");

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

(async () => {
  await mongoose.connect(MONGODB_URI);
  await User.updateOne(
    { uniqueId: 880004 },
    {
      $set: {
        bdLoginString:
          "https://bd.luplive.com/?id=6a75c071aec34395d52751cd",
      },
    }
  );
  await User.updateOne(
    { uniqueId: 880007 },
    {
      $set: {
        resellerLoginString:
          "https://reseller.luplive.com/?id=6a75c071aec34395d52751d0",
      },
    }
  );
  await User.updateOne(
    { uniqueId: 880008 },
    {
      $set: {
        coinSellerLoginString:
          "https://coinseller.luplive.com/?id=6a75c072aec34395d52751da",
      },
    }
  );
  console.log("Forced production portal URLs for BD / Reseller / CoinSeller");
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
