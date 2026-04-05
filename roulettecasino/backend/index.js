// server.js (updated)

const express = require("express");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const config = require("./config");

// Models
const User = require("./model/user.model");
const GameAdminCoin = require("./model/gameAdminCoin");
const RouletteLastHistory = require("./model/rouletteLastHistory.model");

// Services
const {
  selectFrame,
  RandomResult,
  addGameHistory,
  allUserHistory,
  createrouletteLastHistory,
  addBet,
  updateUser,
  coin,
  historyRecord,
} = require("./service");

const app = express();
const port = Number(config.PORT) || 5001;

// Middleware & static
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

// SPA fallback
app.get("/*", function (req, res) {
  res.status(200).sendFile(path.join(__dirname, "public", "index.html"));
});

const server = http.createServer(app);

// Socket.io
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Mongo
const url = config.mongoDbConnectionString;

// ---------- Settings refresh (single connect, change stream when possible) ----------
const refreshSettings = async () => {
  try {
    const nativeDb = mongoose.connection.db;
    if (!nativeDb) return;
    const settings = await nativeDb.collection("settings").findOne({});
    global.setting = settings || {};
  } catch (error) {
    console.error("Error fetching settings:", error);
  }
};

mongoose
  .connect(url, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log("MongoDB connected successfully");

    await refreshSettings();

    // Enable change streams if running as a replica set
    try {
      const nativeDb = mongoose.connection.db;
      const isMaster = await nativeDb.admin().command({ isMaster: 1 });
      if (isMaster.setName) {
        const changeStream = nativeDb.collection("settings").watch();
        changeStream.on("change", async () => {
          console.log("Settings updated in DB, refreshing global settings...");
          await refreshSettings();
        });
      } else {
        console.log("Change streams are not supported (MongoDB is not in a replica set).");
      }
    } catch (e) {
      console.log("Could not enable change streams:", e.message);
    }
  })
  .catch((err) => console.error("Database connection error:", err));

// Log unhandled rejections
process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED REJECTION:", err);
});

// ---------- One-time bootstrap ----------
coin();                    // Ensure RouletteGameAdminCoin exists
createrouletteLastHistory();

// ---------- Game loop state ----------
global.bet = [];                 // keep consistent and use this name everywhere
let time = 21;
let randomWinnerNumber;
global.highOrLowWinResult = [];
global.resultObj = null;
global.settingData = {};
global.currentGame = {
  Combinations: 9, // default combination
  UsersBits: [],
  cardBitCoin: [
    { selectFrame: 1, bit: 0, winner: false },
    { selectFrame: 2, bit: 0, winner: false },
    { selectFrame: 3, bit: 0, winner: false },
    { selectFrame: 4, bit: 0, winner: false },
    { selectFrame: 5, bit: 0, winner: false },
    { selectFrame: 6, bit: 0, winner: false },
    { selectFrame: 7, bit: 0, winner: false },
    { selectFrame: 8, bit: 0, winner: false },
  ],
  resultObj: { no: 34, color: "red", oddAndEven: "even" },
};

// ---------- Sockets ----------
io.on("connection", async (socket) => {
  console.log("connection...............................", socket.id);

  const { globalRoom } = socket?.handshake?.query; // user id

  // Start game — fetch user HERE (prevents start:null race)
  socket.on("startGame", async () => {
    try {
      const isValidUser = !!globalRoom && mongoose.isValidObjectId(globalRoom);
      const user = isValidUser ? await User.findById(globalRoom).lean() : null;

      if (!user) {
        socket.emit("start", null);
        return;
      }

      console.log(
        "------------------------------ user in game start -------------------------------",
        user?.diamond
      );

      socket.emit("start", user);
      console.log("--user--", user.name);

      io.emit("game", global.currentGame);

      const rouletteLastHistory = await RouletteLastHistory.findOne();
      if (rouletteLastHistory) {
        socket.emit("gameNumberHistory", rouletteLastHistory.winnerNumber);
      } else {
        // Ensure collection exists so the client doesn't stall
        socket.emit("gameNumberHistory", []);
      }
    } catch (e) {
      console.error("startGame error:", e);
      socket.emit("start", null);
    }
  });

  // User places a bet
  socket.on("bit", async (obj) => {
    try {
      const userDb = await updateUser(obj); // decrement balance by obj.Bit
      console.log("BIT ==============");

      if (userDb && userDb.diamond < 0) {
        userDb.diamond = 0;
        await userDb.save();
        io.emit("start", userDb);
      }

      const pot = global.currentGame.cardBitCoin.find(
        (val) => val.selectFrame === obj.SelectedFrame
      );
      if (pot) {
        pot.bit += obj.Bit;
      }

      const bitData = {
        UserId: obj.User._id,
        Bit: obj.Bit,
        SelectedFrame: obj.SelectedFrame,
        position: obj.position,
      };
      global.currentGame.UsersBits.push(bitData);

      addBet(obj.Bit, obj.User._id);

      await GameAdminCoin.updateOne(
        {},
        { $inc: { coin: obj.Bit } },
        { upsert: true }
      );

      io.emit("bit", bitData);
    } catch (e) {
      console.error("bit error:", e);
    }
  });

  // History record (user-specific)
  socket.on("historyRecord", async () => {
    try {
      console.log("historyRecord listen");
      if (!globalRoom || !mongoose.isValidObjectId(globalRoom)) {
        socket.emit("historyRecord", []);
        return;
      }
      const historyRecordResult = await historyRecord(globalRoom);
      console.log("historyRecord emit", historyRecordResult?.length || 0);
      socket.emit("historyRecord", historyRecordResult || []);
    } catch (e) {
      console.error("historyRecord error:", e);
      socket.emit("historyRecord", []);
    }
  });

  // Get user (sync with DB state near result time)
  socket.on("user", async (obj) => {
    try {
      if (obj?.User?._id && mongoose.isValidObjectId(obj.User._id)) {
        const userDb = await User.findById(obj.User._id);
        if (userDb && userDb.diamond !== obj.User?.diamond) {
          socket.emit("start", userDb);
        }
      }
    } catch (e) {
      console.error("user refresh error:", e);
    }
  });

  socket.on("disconnect", () => {
    console.log("disconnect socket", socket.id);
  });
});

// ---------- Timer loop ----------
const updateTime = async () => {
  io.emit("time", time);
  time--;

  if (time === -1) {
    // pick a random winner and compute results
    randomWinnerNumber = await RandomResult();
    console.log("Random winner number selected:", randomWinnerNumber);

    global.resultObj = await selectFrame(randomWinnerNumber);
    await addGameHistory(global.resultObj);
  }

  if (time === -2) {
    global.currentGame.Combinations = randomWinnerNumber;
    io.emit("randomWinnerNumber", randomWinnerNumber);
  }

  if (time === -7) {
    // publish result object & update last history
    if (global.resultObj && global.resultObj.resultObj) {
      global.currentGame.resultObj = global.resultObj.resultObj;
    }
    io.emit("game", global.currentGame);

    const rouletteLastHistory = await RouletteLastHistory.findOne();
    if (rouletteLastHistory) {
      rouletteLastHistory.winnerNumber.unshift(global.resultObj?.resultObj);
      if (rouletteLastHistory.winnerNumber.length > 20) {
        rouletteLastHistory.winnerNumber.pop();
      }
      await rouletteLastHistory.save();
      io.emit("gameNumberHistory", rouletteLastHistory.winnerNumber);
    } else {
      io.emit("gameNumberHistory", [global.resultObj?.resultObj].filter(Boolean));
    }
  }

  if (time === -5) {
    console.log("allUserHistory function call");
    allUserHistory(global.currentGame, global.resultObj);
  }

  if (time === -13) {
    global.currentGame.UsersBits = [];
    global.currentGame.cardBitCoin = [
      { selectFrame: 1, bit: 0, winner: false },
      { selectFrame: 2, bit: 0, winner: false },
      { selectFrame: 3, bit: 0, winner: false },
      { selectFrame: 4, bit: 0, winner: false },
      { selectFrame: 5, bit: 0, winner: false },
      { selectFrame: 6, bit: 0, winner: false },
      { selectFrame: 7, bit: 0, winner: false },
      { selectFrame: 8, bit: 0, winner: false },
    ];
    io.emit("game", global.currentGame);
  }

  if (time === -16) {
    time = 21;
    global.bet.splice(0, global.bet.length);
    console.log("New game starting.");
  }
};

setInterval(updateTime, 1000);

// ---------- Start server ----------
server.listen(port, () => {
  console.log(`magic happen on ${port}`);
});
