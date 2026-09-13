const PkBattleHistory = require("./pkBattleHistory.model");

const asId = (value) => (value ? String(value) : "");

const recordPkBattle = async (liveUser, endedBy = "TIMER") => {
  try {
    const pkId = liveUser?.pkIdentity?.pkId;
    const config = liveUser?.pkConfig;
    if (!pkId || !config?.host1Id || !config?.host2Id) {
      return null;
    }

    const host1Score = Number(config.localRank || 0);
    const host2Score = Number(config.remoteRank || 0);
    const isDraw = host1Score === host2Score;
    const winnerHostId = isDraw ? null : host1Score > host2Score ? config.host1Id : config.host2Id;

    await PkBattleHistory.updateOne(
      { pkId: String(pkId) },
      {
        $setOnInsert: {
          pkId: String(pkId),
          host1Id: config.host1Id,
          host2Id: config.host2Id,
          host1Name: config.host1Name || config.host1Details?.name || "",
          host2Name: config.host2Name || config.host2Details?.name || "",
          host1UniqueId: asId(config.host1UniqueId || config.host1Details?.uniqueId),
          host2UniqueId: asId(config.host2UniqueId || config.host2Details?.uniqueId),
          host1Image: config.host1Image || config.host1Details?.image || "",
          host2Image: config.host2Image || config.host2Details?.image || "",
          host1LiveStreamingId: asId(config.host1LiveId),
          host2LiveStreamingId: asId(config.host2LiveId),
          host1Score,
          host2Score,
          winnerHostId,
          isDraw,
          endedBy,
          endedAt: new Date(),
        },
      },
      { upsert: true }
    );
  } catch (error) {
    console.error("recordPkBattle failed:", error.message || error);
  }
};

const getHostPkRecord = (battle, hostId) => {
  const isHost1 = asId(battle.host1Id) === asId(hostId);
  const myScore = Number(isHost1 ? battle.host1Score : battle.host2Score);
  const opScore = Number(isHost1 ? battle.host2Score : battle.host1Score);
  const won = !battle.isDraw && asId(battle.winnerHostId) === asId(hostId);
  const result = battle.isDraw ? "DRAW" : won ? "VICTORY" : "DEFEAT";

  return {
    isHost1,
    myScore,
    opScore,
    won,
    result,
    vs: isHost1 ? battle.host2Name || "Opponent" : battle.host1Name || "Opponent",
    vsUniqueId: isHost1 ? battle.host2UniqueId || "" : battle.host1UniqueId || "",
    vsImage: isHost1 ? battle.host2Image || "" : battle.host1Image || "",
  };
};

module.exports = {
  recordPkBattle,
  getHostPkRecord,
};
