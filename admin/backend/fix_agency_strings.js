const mongoose = require("mongoose");
const config = require("./config");
const User = require("./server/user/user.model");
const Agency = require("./server/agency/agency.model");

mongoose.connect(config.MongoDb_Connection_String, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;

db.on("error", (err) => {
  console.error("MongoDB connection error:", err);
});

db.once("open", async () => {
  console.log("Connected to MongoDB.");

  try {
    // 1. Fix Agency Login Strings
    console.log("Checking agencies...");
    const agencies = await Agency.find({ isActive: true });
    console.log(`Found ${agencies.length} active agencies.`);

    for (const agency of agencies) {
      const loginString = config.AGENCY_PATH + "?id=" + agency._id;
      
      // Update User document
      const userUpdate = await User.findOneAndUpdate(
        { _id: agency.user, isAgency: true },
        { $set: { agencyLoginString: loginString, agency: agency._id } },
        { new: true }
      );

      if (userUpdate) {
        console.log(`Updated User ${userUpdate.name} (${userUpdate.uniqueId}) with Agency Login String.`);
      }

      // Ensure Agency document has loginString too
      if (agency.loginString !== loginString) {
          agency.loginString = loginString;
          await agency.save();
          console.log(`Updated Agency ${agency.name} document with loginString.`);
      }
    }

    // 2. Fix Host Login Strings
    console.log("\nChecking hosts...");
    const hosts = await User.find({ isHost: true });
    console.log(`Found ${hosts.length} hosts.`);

    for (const host of hosts) {
      const hostLoginString = config.HOST_PATH + "hostlogin?id=" + host._id;
      
      if (!host.hostLoginString || host.hostLoginString === "") {
        host.hostLoginString = hostLoginString;
        await host.save();
        console.log(`Updated Host ${host.name} (${host.uniqueId}) with Host Login String.`);
      }
    }

    console.log("\nData fix complete.");
  } catch (error) {
    console.error("Error during fix:", error);
  } finally {
    mongoose.disconnect();
  }
});
