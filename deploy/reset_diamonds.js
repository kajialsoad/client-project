const mongoose = require("mongoose");

const MongoDb_Connection_String = "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

const userSchema = new mongoose.Schema({
  diamond: { type: Number, default: 0 },
});

const User = mongoose.model("User", userSchema);

const resetDiamonds = async () => {
  try {
    await mongoose.connect(MongoDb_Connection_String);
    console.log("Connected to MongoDB successfully.");

    const result = await User.updateMany({}, { $set: { diamond: 100 } });
    console.log(`Successfully updated ${result.modifiedCount} users' diamonds to 100.`);

    process.exit(0);
  } catch (error) {
    console.error("Error resetting diamonds:", error);
    process.exit(1);
  }
};

resetDiamonds();
