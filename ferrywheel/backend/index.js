// server.js (updated)

const createError = require("http-errors");
const express = require("express");
const path = require("path");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const mongoose = require("mongoose");

// Models
const FerryWheelLastHistory = require("./model/ferryWheelLastHistory.model");
const GameAdminCoin = require("./model/gameAdminCoin.model");
const User = require("./model/user.model");

// Config & services
const config = require("./config");
const {
  selectFrame,
  RandomResult,
  allUserHistory,
  createHistoryWinnerNumber,
  addBet,
  addUserBits,
  updateUser,
  createAdminCoin,
  historyRecord,
  todayProfit,
  addGameHistory,
} = require("./service");

// ───────────────────────────────────────────────────────────────────────────────
// App & HTTP
// ───────────────────────────────────────────────────────────────────────────────
const app = express();
const port = Number(config.PORT) || 5001;

app.use(cors({ origin: "*", methods: ["GET", "POST"] }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

// Single-page app fallback
app.get("/*", function (req, res) {
  res.status(200).sendFile(path.join(__dirname, "public", "index.html"));
});

// 404 -> error handler (kept after static & SPA route is fine here)
app.use(function (req, res, next) {
  next(createError(404));
});

const server = http.createServer(app);

// ───────────────────────────────────────────────────────────────────────────────
// Socket.io
// ───────────────────────────────────────────────────────────────────────────────
global.io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// ───────────────────────────────────────────────────────────────────────────────
// MongoDB Connection (single connect) + settings refresh
// ───────────────────────────────────────────────────────────────────────────────
const url = config.mongoDbConnectionString;

const refreshSettings = async () => {
  try {
    const nativeDb = mongoose.connection.db;
    if (!nativeDb) return;
    const settings = await nativeDb.collection("settings").findOne({});
    if (settings) {
      global.setting = settings;
    } else {
      console.log("No settings found in DB!");
      global.setting = {};
    }
  } catch (error) {
    console.error("Error refreshing settings:", error);
  }
};

mongoose
  .connect(url, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log("MongoDB connected successfully");
    await refreshSettings();

    // enable change streams if replica set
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
        console.log("Change streams are not supported (no replica set).");
      }
    } catch (e) {
      console.log("Could not enable change streams:", e.message);
    }
  })
  .catch((err) => console.error("Database connection error:", err));

// Optional: process-level unhandled rejection logging
process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED REJECTION:", err);
});

// ───────────────────────────────────────────────────────────────────────────────
// First-time bootstrap (leave as-is if you do want to (re)create on boot)
// ───────────────────────────────────────────────────────────────────────────────
createAdminCoin();
createHistoryWinnerNumber();

// ───────────────────────────────────────────────────────────────────────────────
/** GAME STATE */
// ───────────────────────────────────────────────────────────────────────────────
global.betG = [];
global.winnerUserArrayG = [];
global.highOrLowWinResult = [];
global.bitData = []; // was referenced but not defined in original

let time = 25;
let randomWinnerNumber;
let RandomResWithSelectedFrame;

global.currentGame = {
  UsersBits: [],
  frameBitCoin: [
    { selectFrame: 1, bit: 0, winner: false },
    { selectFrame: 2, bit: 0, winner: false },
    { selectFrame: 3, bit: 0, winner: false },
    { selectFrame: 4, bit: 0, winner: false },
    { selectFrame: 5, bit: 0, winner: false },
    { selectFrame: 6, bit: 0, winner: false },
    { selectFrame: 7, bit: 0, winner: false },
    { selectFrame: 8, bit: 0, winner: false },
  ],
};

// ───────────────────────────────────────────────────────────────────────────────
/** SOCKET HANDLERS */
// ───────────────────────────────────────────────────────────────────────────────
io.on("connection", async (socket) => {
  const { globalRoom } = socket?.handshake?.query; // user id
  console.log("globalRoom connect =====", globalRoom);

  // Start game — fetch user HERE to avoid race / start:null
  socket.on("startGame", async () => {
    try {
      const valid = !!globalRoom && mongoose.isValidObjectId(globalRoom);
      const user = valid ? await User.findById(globalRoom).lean() : null;

      if (!user) {
        socket.emit("start", null);
        return;
      }

      const profit = await todayProfit(globalRoom);

      socket.emit("start", user);
      console.log("--user--", user.name);

      // Broadcast the current game state to everyone
      io.emit("game", currentGame);

      // Last histories / round count to just this socket
      const last = await FerryWheelLastHistory.findOne();
      if (last) {
        socket.emit("lastHistories", last.winnerNumber);
        socket.emit("gameRound", last.totalRound);
      }

      socket.emit(
        "todayProfit",
        Number.isFinite(parseInt(profit)) ? parseInt(profit) : 0
      );

      if (time < 2 && typeof randomWinnerNumber !== "undefined") {
        io.emit("randomWinnerNumber", randomWinnerNumber); // keep behavior consistent with your original
      }
    } catch (e) {
      console.error("startGame error:", e);
      socket.emit("start", null);
    }
  });

  // Place a bet
  socket.on("bit", async (obj) => {
    try {
      const userDb = await updateUser(obj); // dec balance by obj.Bit
      console.log("BIT ==============  obj.SelectedFrame", obj.SelectedFrame);

      if (userDb?.diamond < 0) {
        userDb.diamond = 0;
        await userDb.save();
        io.emit("start", userDb);
      }

      const pot = currentGame.frameBitCoin.find(
        (v) => v.selectFrame === obj.SelectedFrame
      );
      if (pot) pot.bit += obj.Bit;

      addUserBits(obj.Bit, obj.SelectedFrame, obj.User._id);
      addBet(obj.Bit, obj.User._id);

      await GameAdminCoin.updateOne(
        {},
        { $inc: { coin: obj.Bit } },
        { upsert: true }
      );

      // (you commented out io.emit('bit', bitData) in original)
      // If needed, you can emit a "bit" ping/event here
      // io.emit('bit', { ... });
    } catch (e) {
      console.error("bit error:", e);
    }
  });

  // User refresh request from client (e.g., at -5s)
  socket.on("user", async () => {
    try {
      console.log("user listen ============== ", time, winnerUserArrayG);
      if (!globalRoom || !mongoose.isValidObjectId(globalRoom)) return;

      const freshUser = await User.findById(globalRoom);
      socket.emit("user", freshUser);

      const profit = await todayProfit(globalRoom);
      socket.emit(
        "todayProfit",
        Number.isFinite(parseInt(profit)) ? parseInt(profit) : 0
      );
    } catch (e) {
      console.error("user refresh error:", e);
    }
  });

  // Detailed history record
  socket.on("historyRecord", async (data) => {
    try {
      if (!data?._id || !mongoose.isValidObjectId(data._id)) return;
      const record = await historyRecord(data._id);
      socket.emit("historyRecord", record);
    } catch (e) {
      console.error("historyRecord error:", e);
    }
  });

  socket.on("disconnect", () => {
    console.log("disconnect socket");
  });
});

// ───────────────────────────────────────────────────────────────────────────────
/** TIMER LOOP */
// ───────────────────────────────────────────────────────────────────────────────
const updateTime = async () => {
  io.emit("time", time);
  time--;

  if (time === -7) {
    RandomResWithSelectedFrame = await RandomResult();
    randomWinnerNumber = RandomResWithSelectedFrame?.number;
    console.log("RandomResWithSelectedFrame:", RandomResWithSelectedFrame);
  }

  if (time === -9) {
    // Make a random winner & store round
    let sum = 0;
    for (const item of currentGame.frameBitCoin) sum += item.bit;

    await addGameHistory(
      RandomResWithSelectedFrame?.number,
      sum,
      RandomResWithSelectedFrame?.winCoinPercent,
      RandomResWithSelectedFrame?.winnerNumberTimes
    );

    if (typeof randomWinnerNumber !== "undefined") {
      io.emit("randomWinnerNumber", randomWinnerNumber);
    }
  }

  // -12 result declare in frontend side (per your note)

  if (time === -11) {
    if (typeof randomWinnerNumber !== "undefined") {
      allUserHistory(currentGame, randomWinnerNumber);
    }
  }

  if (time === 2) {
    io.emit("game", currentGame);
  }

  if (time === -13) {
    const sortedArray = winnerUserArrayG.sort(
      (a, b) => b.userWinCoin - a.userWinCoin
    );
    const resultTopUserArray = sortedArray.map((element, index) => ({
      ...element,
      number: index + 1,
    }));
    io.emit("winnerUserArray", {
      winnerUserArray: resultTopUserArray,
      winnerNumber: randomWinnerNumber,
    });
  }

  if (time === -14) {
    const last = await FerryWheelLastHistory.findOne();
    if (last) {
      last.winnerNumber.unshift(randomWinnerNumber);
      if (last.winnerNumber.length > 15) last.winnerNumber.pop();
      last.totalRound += 1;
      await last.save();
      io.emit("lastHistories", last.winnerNumber);
    }
  }

  if (time === -15) {
    // reset for new round
    currentGame.UsersBits = [];
    global.bitData = [];
    global.winnerUserArrayG = [];
    currentGame.frameBitCoin = [
      { selectFrame: 1, bit: 0, winner: false },
      { selectFrame: 2, bit: 0, winner: false },
      { selectFrame: 3, bit: 0, winner: false },
      { selectFrame: 4, bit: 0, winner: false },
      { selectFrame: 5, bit: 0, winner: false },
      { selectFrame: 6, bit: 0, winner: false },
      { selectFrame: 7, bit: 0, winner: false },
      { selectFrame: 8, bit: 0, winner: false },
    ];
    io.emit("game", currentGame);

    time = 25;
    betG?.splice(0, betG?.length);

    const last = await FerryWheelLastHistory.findOne();
    if (last) {
      io.emit("gameRound", last.totalRound);
    }

    await refreshSettings();
  }
};

// Kick off the game loop
setInterval(updateTime, 1000);

// ───────────────────────────────────────────────────────────────────────────────
// Start server
// ───────────────────────────────────────────────────────────────────────────────
server.listen(port, () => {
  console.log(`magic happen on ${port}`);
});
