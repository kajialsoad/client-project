/**
 * Room Level + Membership + Reward — integration smoke test
 * Run: node test_room_system.js
 */
require("dotenv").config();
const mongoose = require("mongoose");
const config = require("./config");
const Setting = require("./server/setting/setting.model");
const LiveUser = require("./server/liveUser/liveUser.model");

const BASE = `http://localhost:${config.PORT || 5000}`;

// ─── Same logic as socket.js ───
const getRoomLevelThreshold = (roomLevel, settingJSON) => {
  const thresholds = (settingJSON?.roomLevelThresholds || []).sort((a, b) => a.level - b.level);
  const effectiveLevel = roomLevel > 0 ? roomLevel : 1;
  return thresholds.find((t) => t.level === effectiveLevel) || thresholds.find((t) => t.level === 1) || null;
};

const calcRoomLevel = (roomTotalCoins, thresholds) => {
  const sorted = [...thresholds].sort((a, b) => a.coins - b.coins);
  let newLevel = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (roomTotalCoins >= sorted[i].coins) {
      newLevel = sorted[i].level;
      break;
    }
  }
  return newLevel;
};

const calcReward = (roomTotalCoins, pct, claimed = 0) => {
  const total = Math.floor((roomTotalCoins * pct) / 100);
  return { total, claimable: Math.max(0, total - claimed) };
};

let passed = 0;
let failed = 0;

function ok(name, cond, detail = "") {
  if (cond) {
    passed++;
    console.log(`  ✅ ${name}${detail ? ` — ${detail}` : ""}`);
  } else {
    failed++;
    console.log(`  ❌ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

async function testLevelLogic(thresholds) {
  console.log("\n📊 1. Room Level Calculation (gift coins → level)");
  ok("0 coins → level 0", calcRoomLevel(0, thresholds) === 0);
  ok("Level 1 threshold", calcRoomLevel(thresholds[0].coins, thresholds) === 1, `${thresholds[0].coins} coins`);
  if (thresholds[1]) {
    ok("Level 2 threshold", calcRoomLevel(thresholds[1].coins, thresholds) === 2, `${thresholds[1].coins} coins`);
  }
  if (thresholds[2]) {
    ok("Just below L2 stays L1", calcRoomLevel(thresholds[1].coins - 1, thresholds) === 1);
  }
  ok("roomLevel 0 uses L1 limits", getRoomLevelThreshold(0, { roomLevelThresholds: thresholds })?.maxMembers === thresholds[0].maxMembers);
}

async function testRewardLogic(pct) {
  console.log("\n💰 2. Owner Reward Calculation");
  const r = calcReward(1_000_000, pct, 0);
  ok("20% of 1M = 200k claimable", r.claimable === 200_000, `got ${r.claimable}`);
  ok("Partial claimed", calcReward(1_000_000, pct, 50_000).claimable === 150_000);
}

async function testDbSettings() {
  console.log("\n⚙️  3. Admin Settings (DB)");
  const setting = await Setting.findOne().lean();
  ok("Setting document exists", !!setting);
  ok("roomLevelEnabled", setting?.roomLevelEnabled !== false);
  ok("roomRewardEnabled", setting?.roomRewardEnabled !== false);
  ok("roomLevelThresholds array", Array.isArray(setting?.roomLevelThresholds) && setting.roomLevelThresholds.length > 0,
    `${setting?.roomLevelThresholds?.length || 0} levels`);
  const l1 = setting?.roomLevelThresholds?.find((t) => t.level === 1);
  ok("Level 1 has maxMembers", l1?.maxMembers > 0, `maxMembers=${l1?.maxMembers}`);
  ok("Level 1 has maxAdmin", l1?.maxAdmin > 0, `maxAdmin=${l1?.maxAdmin}`);
  return setting;
}

async function testLiveUsers(thresholds, pct) {
  console.log("\n🏠 4. Live Audio Rooms (DB sample)");
  const audioRooms = await LiveUser.find({ audio: true })
    .select("liveStreamingId liveUserId roomTotalCoins roomLevel members adminPermissions name")
    .sort({ updatedAt: -1 })
    .limit(5)
    .lean();

  ok("Audio rooms found in DB", audioRooms.length > 0, `count=${audioRooms.length}`);

  for (const room of audioRooms.slice(0, 3)) {
    const expectedLevel = calcRoomLevel(room.roomTotalCoins || 0, thresholds);
    const levelMatch = (room.roomLevel || 0) === expectedLevel;
    const th = getRoomLevelThreshold(room.roomLevel || 0, { roomLevelThresholds: thresholds });
    const memberCount = (room.members || []).length;
    const adminCount = (room.adminPermissions || []).length;
    const ownerInMembers = (room.members || []).some((m) => m.toString() === room.liveUserId?.toString());

    console.log(`\n   Room: ${room.name || "?"} | stream=${room.liveStreamingId}`);
    console.log(`   coins=${room.roomTotalCoins || 0} level=${room.roomLevel || 0} (expected ${expectedLevel})`);
    console.log(`   members=${memberCount}/${th?.maxMembers} admins=${adminCount}/${th?.maxAdmin}`);

    ok(`  Level matches coins`, levelMatch, `DB=${room.roomLevel} calc=${expectedLevel}`);
    ok(`  members[] field exists`, Array.isArray(room.members));
    ok(`  owner in members (if any members)`, memberCount === 0 || ownerInMembers);
  }

  return audioRooms[0] || null;
}

async function testHttpApi() {
  console.log("\n🌐 5. Backend HTTP");
  try {
    const res = await fetch(BASE + "/");
    ok("Server responds", res.ok, `status=${res.status}`);
  } catch (e) {
    ok("Server responds", false, e.message);
  }
}

async function testSocket(sampleRoom) {
  console.log("\n🔌 6. Socket Events (getRoomInfo + joinRoomMember validation)");
  let io;
  try {
    io = require("socket.io-client");
  } catch {
    console.log("  ⚠️  socket.io-client not installed — skip socket tests");
    console.log("     Run: npm install socket.io-client --no-save");
    return;
  }

  if (!sampleRoom?.liveStreamingId) {
    console.log("  ⚠️  No sample room — skip socket tests");
    return;
  }

  const fakeUserId = new mongoose.Types.ObjectId().toString();
  const socket = io(BASE, {
    transports: ["websocket"],
    query: { globalRoom: `globalRoom:${fakeUserId}` },
  });

  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("socket connect timeout")), 8000);
    socket.on("connect", () => {
      clearTimeout(t);
      resolve();
    });
    socket.on("connect_error", (err) => {
      clearTimeout(t);
      reject(err);
    });
  });
  ok("Socket connected", socket.connected);

  const roomInfo = await new Promise((resolve) => {
    socket.emit("getRoomInfo", { liveStreamingId: sampleRoom.liveStreamingId }, (ack) => resolve(ack));
    setTimeout(() => resolve(null), 5000);
  });
  ok("getRoomInfo ack", roomInfo?.status === true, `level=${roomInfo?.roomLevel} coins=${roomInfo?.roomTotalCoins}`);
  ok("getRoomInfo returns maxMembers", roomInfo?.maxMembers > 0, String(roomInfo?.maxMembers));
  ok("getRoomInfo returns maxAdmin", roomInfo?.maxAdmin > 0, String(roomInfo?.maxAdmin));
  ok("getRoomInfo returns members array", Array.isArray(roomInfo?.members));

  const joinAck = await new Promise((resolve) => {
    socket.emit("joinRoomMember", { liveStreamingId: sampleRoom.liveStreamingId, userId: fakeUserId }, (ack) => resolve(ack));
    setTimeout(() => resolve(null), 5000);
  });
  ok("joinRoomMember ack", joinAck?.status === true || joinAck?.isMember === true, JSON.stringify(joinAck)?.slice(0, 80));

  // Non-owner admin promote should fail
  const ownerId = sampleRoom.liveUserId?.toString();
  const memberId = fakeUserId;
  let adminError = null;
  socket.on("adminPermissionError", (e) => { adminError = e; });

  await new Promise((resolve) => {
    socket.emit("adminPermissionUpdate", {
      liveStreamingId: sampleRoom.liveStreamingId,
      userId: memberId,
      isAdmin: true,
      permissions: ["mute"],
    });
    setTimeout(resolve, 2000);
  });
  ok("Non-owner admin promote blocked", !!adminError?.message, adminError?.message || "no error");

  socket.disconnect();
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  LupLive Room System — Smoke Test");
  console.log("═══════════════════════════════════════════");

  await mongoose.connect(config.MongoDb_Connection_String);
  console.log("MongoDB connected\n");

  const setting = await testDbSettings();
  const thresholds = setting?.roomLevelThresholds || [];
  const pct = setting?.roomRewardPercentage || 20;

  await testLevelLogic(thresholds);
  await testRewardLogic(pct);
  const sampleRoom = await testLiveUsers(thresholds, pct);
  await testHttpApi();
  await testSocket(sampleRoom);

  console.log("\n═══════════════════════════════════════════");
  console.log(`  RESULT: ${passed} passed, ${failed} failed`);
  const pctOk = passed + failed > 0 ? Math.round((passed / (passed + failed)) * 100) : 0;
  console.log(`  Coverage estimate: ~${pctOk}% checks OK`);
  console.log("═══════════════════════════════════════════\n");

  await mongoose.disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
