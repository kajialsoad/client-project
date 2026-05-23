const mongoose = require("mongoose");
const RelationLevel = require("./server/relationLevel/relationLevel.model");
require("dotenv").config();

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    // Clear existing
    await RelationLevel.deleteMany({});
    console.log("Cleared existing relation levels");

    const levels = [
      // --- COUPLE LEVELS ---
      {
        name: "Lv. 1",
        target: 100,
        validity: 30,
        type: "couple",
        image: "/storage/levels/lvl1.png",
        coupleBox: "/storage/coupleBoxes/box1.png",
        gifts: [
          { type: "Anti Effect", image: "/storage/gifts/heart1.png", validity: "30" }
        ]
      },
      {
        name: "Lv. 2",
        target: 500,
        validity: 30,
        type: "couple",
        image: "/storage/levels/lvl2.png",
        coupleBox: "/storage/coupleBoxes/box2.png",
        gifts: [
          { type: "Anti Effect", image: "/storage/gifts/heart1.png", validity: "30" },
          { type: "Anti Effect", image: "/storage/gifts/heart2.png", validity: "30" },
          { type: "Anti Effect", image: "/storage/gifts/heart3.png", validity: "30" },
          { type: "Frame", image: "/storage/gifts/frame1.png", validity: "30" },
          { type: "Medal", image: "/storage/gifts/medal1.png", validity: "30" }
        ]
      },

      // --- FRIEND LEVELS ---
      {
        name: "Lv. 1",
        target: 100,
        validity: 30,
        type: "friend",
        image: "/storage/levels/lvl1.png",
        gifts: [
          { type: "Broadcast", image: "/storage/gifts/broadcast.png", validity: "30" },
          { type: "Gift", image: "/storage/gifts/exclusive_gift.png", validity: "30" }
        ]
      },
      {
        name: "Lv. 2",
        target: 500,
        validity: 30,
        type: "friend",
        image: "/storage/levels/lvl2.png",
        gifts: [
          { type: "Broadcast", image: "/storage/gifts/broadcast.png", validity: "30" },
          { type: "Friend Background", image: "/storage/gifts/background.png", validity: "30" },
          { type: "Gift", image: "/storage/gifts/exclusive_gift.png", validity: "30" },
          { type: "Friend Emoji", image: "/storage/gifts/emoji.png", validity: "30" },
          { type: "Special Icon", image: "/storage/gifts/icon1.png", validity: "30" },
          { type: "Special Icon", image: "/storage/gifts/icon2.png", validity: "30" },
          { type: "Frame", image: "/storage/gifts/frame.png", validity: "30" }
        ]
      }
    ];

    await RelationLevel.insertMany(levels);
    console.log("Successfully seeded 2 levels for Couple and 2 levels for Friend!");

  } catch (err) {
    console.error("Seeding error:", err);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

run();
