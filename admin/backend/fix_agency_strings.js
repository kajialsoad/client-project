const mongoose = require("mongoose");
const config = require("./config");
const User = require("./server/user/user.model");
const Agency = require("./server/agency/agency.model");
const ManagementAccount = require("./server/managementAccount/managementAccount.model");
const CoinSeller = require("./server/coinSeller/coinSeller.model");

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
      
      if (host.hostLoginString !== hostLoginString) {
        host.hostLoginString = hostLoginString;
        await host.save();
        console.log(`Updated Host ${host.name} (${host.uniqueId}) with Host Login String.`);
      }
    }

    // 3. Fix BD Login Strings
    console.log("\nChecking BD accounts...");
    const bds = await ManagementAccount.find({ roleType: "bd", isActive: true });
    console.log(`Found ${bds.length} active BDs.`);
    for (const bd of bds) {
      const loginString = config.BD_PATH + "?id=" + bd._id;
      if (bd.user) {
        await User.updateOne(
          { _id: bd.user },
          { $set: { isBD: true, bdLoginString: loginString } }
        );
        console.log(`Updated BD user for ${bd.name} (${bd.profileId}).`);
      }
    }

    // 4. Fix Coin Seller Login Strings
    console.log("\nChecking Coin Sellers...");
    const coinSellers = await CoinSeller.find();
    console.log(`Found ${coinSellers.length} Coin Sellers.`);
    for (const seller of coinSellers) {
      const loginString = config.COINSELLER_PATH + "?id=" + seller._id;
      if (seller.user) {
        await User.updateOne(
          { _id: seller.user },
          { $set: { isCoinSeller: true, coinSellerLoginString: loginString } }
        );
        console.log(`Updated Coin Seller user for ${seller.uniqueId}.`);
      }
    }

    // 5. Fix Reseller Login Strings
    console.log("\nChecking Resellers...");
    const resellers = await ManagementAccount.find({ roleType: "direct_seller", isActive: true });
    console.log(`Found ${resellers.length} active Resellers.`);
    for (const reseller of resellers) {
      const loginString = config.RESELLER_PATH + "?id=" + reseller._id;
      if (reseller.user) {
        await User.updateOne(
          { _id: reseller.user },
          { $set: { isReseller: true, resellerLoginString: loginString } }
        );
        console.log(`Updated Reseller user for ${reseller.name} (${reseller.profileId}).`);
      }
    }

    console.log("\nData fix complete.");
  } catch (error) {
    console.error("Error during fix:", error);
  } finally {
    mongoose.disconnect();
  }
});
