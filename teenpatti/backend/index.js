// server.js
const path = require("path");
const express = require("express");
const app = express();
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const { cardUpdateSplice, win, allUserHistory } = require("./service.js");
const { mongoDbConnectionString } = require("./config.js");
const User = require("./model/userSchema.js");

// -------------------- GLOBALS --------------------
global.highBitValue = 0;
global.midBitValue = 0;
global.lowBitValue = 0;

app.use(cors());

// HTTP + Socket
const server = http.createServer(app);
// ❗ FIX: use logical OR, not bitwise OR
const PORT = Number(process.env.PORT) || 5001;

const io = new Server(server, {
  cors: { methods: ["GET", "POST"] },
});

// -------------------- DB --------------------
mongoose
  .connect(mongoDbConnectionString, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MONGO: Connected successfully"))
  .catch((e) => console.error("MONGO error:", e));

// -------------------- EXPRESS ROUTES --------------------
const indexRoute = require("./routes/routeIndex.js");
app.use("/", indexRoute);

// -------------------- GAME STATE --------------------
let activeUsers = []; // [{ userId, User, SocketId }]
let time = 21;
let currentGame = {
  Combinations: [
    { combination: [40, 28, 7, "HighCard"], value: 59 },
    { combination: [15, 29, 4, "Sequence"], value: 36 },
    { combination: [20, 21, 19, "Pure"], value: 20 },
  ],
  UsersBits: [],
  cardBitCoin: [
    { selectFrame: 1, bit: 0, card: "", winner: false },
    { selectFrame: 2, bit: 0, card: "", winner: false },
    { selectFrame: 3, bit: 0, card: "", winner: false },
  ],
};
let bet = [];

// -------------------- TIMER LOOP --------------------
const updateTime = async () => {
  io.emit("time", time);
  time--;

  if (time === 0) {
    const winResult = await win(currentGame); // returns { combination, winnerIndex }
    currentGame.Combinations = winResult.combination;
    console.log("WIN COMBINATIONS:", currentGame.Combinations);
    allUserHistory(currentGame, winResult.winnerIndex);
  }

  if (time === -9) {
    currentGame.UsersBits = [];
    currentGame.cardBitCoin = [
      { selectFrame: 1, bit: 0, card: "", winner: false },
      { selectFrame: 2, bit: 0, card: "", winner: false },
      { selectFrame: 3, bit: 0, card: "", winner: false },
    ];
  }

  if (time === -11) {
    console.log(time, " --- NEW GAME START ---");
    time = 21;
    bet.splice(0, bet.length);
    currentGame.Combinations = await cardUpdateSplice();
    currentGame.UsersBits = [];
    currentGame.cardBitCoin = [
      { selectFrame: 1, bit: 0, card: "", winner: false },
      { selectFrame: 2, bit: 0, card: "", winner: false },
      { selectFrame: 3, bit: 0, card: "", winner: false },
    ];
  }

  getTop5Users();
  io.emit("game", currentGame);
};

setInterval(updateTime, 1000);

// -------------------- SOCKETS --------------------
io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  socket.data.user = null; // stash user on socket

  // --- Start game (fetch user HERE to avoid race) ---
  socket.on("startGame", async () => {
    try {
      if (!userId) {
        socket.emit("start", null);
        return;
      }

      const user = await User.findById(userId).lean();
      socket.data.user = user || null;

      if (!user) {
        socket.emit("start", null);
        return;
      }

      if (user.gameBlock) {
        console.log("BLOCKED USER:", user?.name);
        socket.emit("block", { gameBlock: true, ...user });
        socket.data.user = null;
        return;
      }

      // Track in activeUsers
      // update existing or push
      const idx = activeUsers.findIndex((u) => u.userId === String(user._id));
      if (idx >= 0) {
        activeUsers[idx] = { userId: String(user._id), User: user, SocketId: socket.id };
      } else {
        activeUsers.push({ userId: String(user._id), User: user, SocketId: socket.id });
      }

      socket.emit("start", user);
      getTop5Users();
      io.emit("game", currentGame);
    } catch (e) {
      console.error("startGame error:", e);
      socket.emit("start", null);
    }
  });

  // --- Final user update at -5 sec ---
  socket.on("user", async (obj) => {
    try {
      // obj = { User, winCoin }
      if (obj?.User?._id) {
        const finalUser = await finalUpdateUser(obj);
        // if changed on server, re-push to client
        if (finalUser && finalUser.diamond !== obj.User?.diamond) {
          socket.emit("start", finalUser);
          // also refresh activeUsers entry
          const idx = activeUsers.findIndex((u) => u.userId === String(finalUser._id));
          if (idx >= 0) {
            activeUsers[idx] = { userId: String(finalUser._id), User: finalUser.toObject?.() || finalUser, SocketId: socket.id };
          }
        }
      }
    } catch (e) {
      console.error("user(final update) error:", e);
    }
  });

  // --- Bet handler ---
  socket.on("bit", async (obj) => {
    try {
      // obj: { User, Bit, diamond(amount), SelectedFrame }
      await updateUser(obj);

      const userDb = await User.findById(obj.User._id);
      if (userDb && userDb.diamond < 0) {
        userDb.diamond = 0;
        await userDb.save();
        io.emit("start", userDb);
      }

      // accumulate frame pot
      const pot = currentGame.cardBitCoin.find((v) => v.selectFrame === obj.SelectedFrame);
      if (pot) pot.bit += obj.Bit;

      // record the user's coin on the board
      currentGame.UsersBits.push({
        UserId: obj.User._id,
        Bit: obj.Bit,
        SelectedFrame: obj.SelectedFrame,
        Left: Math.random() * 55 + 5,
        Top: Math.random() * 45 + 0,
      });

      addBet(obj.Bit, obj.User._id);
      io.emit("game", currentGame);
      io.emit("bit");

      // update admin pool (Mongoose version assumes a model; if you keep raw collection, use mongoose.connection.db)
      const db = mongoose.connection.db;
      await db
        .collection("gameadmincoins")
        .updateOne({}, { $inc: { coin: parseInt(obj.Bit, 10) } }, { upsert: true });

      // keep activeUsers fresh
      const idx = activeUsers.findIndex((u) => u.userId === String(obj.User._id));
      if (idx >= 0) {
        activeUsers[idx].User.diamond = userDb?.diamond ?? activeUsers[idx].User.diamond;
      }
    } catch (e) {
      console.error("bit error:", e);
    }
  });

  socket.on("disconnect", () => {
    const id = userId;
    console.log("disconnect socket:", id);
    activeUsers = activeUsers.filter((obj) => obj.SocketId !== socket.id);
    getTop5Users();
    io.emit("game", currentGame);
  });
});

// -------------------- HELPERS --------------------
const getTop5Users = () => {
  // sort by diamond desc
  activeUsers.sort((a, b) => (b?.User?.diamond || 0) - (a?.User?.diamond || 0));
  const topUsers = activeUsers.slice(0, 5);
  io.emit("topUsers", topUsers);
};

const updateUser = async (obj) => {
  try {
    // decrement user diamond by Bet amount (obj.Bit is denomination)
    await User.updateOne(
      { _id: obj.User._id },
      { $inc: { diamond: -parseInt(obj.Bit, 10) } },
      { new: true }
    );
    return 1;
  } catch (err) {
    console.log("updateUser error:", err);
    return 0;
  }
};

const finalUpdateUser = async (obj) => {
  const userDb = await User.findById(obj.User._id);
  return userDb;
};

const addBet = (diamond, id) => {
  const idx = bet.findIndex((e) => e.userId == id);
  if (idx !== -1) {
    bet[idx].amount += diamond;
  } else {
    bet.push({ amount: diamond, userId: id });
  }
};

// -------------------- STATIC (React build) --------------------
app.use(express.static(path.resolve(__dirname, "./public")));
app.get("*", (req, res) => {
  res.sendFile(path.resolve(__dirname, "./public", "index.html"));
});

// -------------------- START SERVER --------------------
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
