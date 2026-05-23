const mongoose = require("mongoose");
const RelationLevel = require("./server/relationLevel/relationLevel.model");
require("dotenv").config();

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");
    const levels = await RelationLevel.find({});
    console.log("All Relation Levels in DB:");
    console.log(JSON.stringify(levels, null, 2));
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
