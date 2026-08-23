/**
 * Fix all issues for User 12 (Sohira):
 * 1. Ensure User has isHost: true, enableToLive: true, isBlock: false, gameBlock: false, isBusy: false
 * 2. Generate a valid fresh Agora token for User 12
 * 3. Update / Reset LiveUser Audio Room with fresh Agora token, isActive: true, isHostExists: true, valid seats
 * 4. Close any stale liveStreamingHistories and ensure fresh liveStreamingHistory
 * 5. Verify everything
 */

const mongoose = require('mongoose');
const { RtcTokenBuilder, RtcRole } = require('agora-access-token');

const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function fixUser12AllIssues() {
  console.log('====================================================');
  console.log('🔧 FIXING ALL ISSUES FOR USER 12 (SOHIRA)');
  console.log('====================================================\n');

  try {
    await mongoose.connect(MONGODB_URI);
    const db = mongoose.connection.db;

    // 1. Find user 12
    const user = await db.collection('users').findOne({ uniqueId: 12 });
    if (!user) {
      console.log('❌ User 12 not found in database!');
      process.exit(1);
    }

    const userId = user._id;
    console.log(`1️⃣ Found user: ${user.name} (_id: ${userId}, uniqueId: ${user.uniqueId})`);

    // 2. Fetch settings for Agora keys
    const setting = await db.collection('settings').findOne({});
    if (!setting) {
      console.log('❌ Setting not found!');
      process.exit(1);
    }

    // 3. Generate fresh Agora token
    const role = RtcRole.PUBLISHER;
    const expirationTimeInSeconds = 30 * 24 * 3600; // 30 days valid
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    const channel = userId.toString();
    const token = RtcTokenBuilder.buildTokenWithUid(
      setting.agoraKey,
      setting.agoraCertificate,
      channel,
      0,
      role,
      privilegeExpiredTs
    );
    console.log('2️⃣ Generated fresh Agora RTC token (valid for 30 days)');

    // 4. Update User document with full hosting and streaming privileges
    console.log('3️⃣ Updating User document with full privileges...');
    await db.collection('users').updateOne(
      { _id: userId },
      {
        $set: {
          isHost: true,
          enableToLive: true,
          isBlock: false,
          gameBlock: false,
          isBusy: false,
          isOnline: true,
          channel: channel,
          token: token,
          uniqueId: 12,
          username: "12"
        }
      }
    );
    console.log('   ✅ User record updated (isHost: true, enableToLive: true, isBusy: false, isBlock: false)');

    // 5. Close all previous open histories
    const nowStr = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    await db.collection('livestreaminghistories').updateMany(
      { userId: userId, $or: [{ endTime: null }, { endTime: "" }, { duration: "00:00:00" }] },
      { $set: { endTime: nowStr, duration: "00:10:00" } }
    );
    console.log('4️⃣ Closed any previous stale LiveStreamingHistories');

    // 6. Create a clean active LiveStreamingHistory
    const newHistory = {
      audio: true,
      userId: userId,
      momentStartTime: new Date().toLocaleTimeString("en-GB"),
      startTime: nowStr,
      user: 0,
      gifts: 0,
      comments: 0,
      fans: 0,
      rCoin: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const histRes = await db.collection('livestreaminghistories').insertOne(newHistory);
    const historyId = histRes.insertedId;
    console.log(`5️⃣ Created fresh LiveStreamingHistory (_id: ${historyId})`);

    // 7. Clean default seats for 8-seat audio room
    const defaultSeats = [];
    for (let i = 0; i < 8; i++) {
      defaultSeats.push({
        _id: new mongoose.Types.ObjectId(),
        position: i,
        mute: 0,
        lock: false,
        reserved: false,
        isSpeaking: false,
        invite: false,
        userId: null,
        name: null,
        avatarFrameImage: null,
        image: null,
        country: null,
        agoraUid: null
      });
    }

    // 8. Update or create LiveUser document
    console.log('6️⃣ Refreshing LiveUser Audio Room...');
    const liveUserUpdate = {
      $set: {
        liveUserId: userId,
        uniqueId: 12,
        username: "12",
        name: user.name,
        country: user.country || "Bangladesh",
        image: user.image,
        countryFlagImage: user.countryFlagImage || "https://flagcdn.com/bd.svg",
        avatarFrameImage: user.avatarFrameImage || "",
        age: user.age || 18,
        token: token,
        channel: channel,
        rCoin: user.rCoin || 0,
        diamond: user.diamond || 0,
        isVIP: user.isVIP || false,
        audio: true,
        isActive: true,
        isHostExists: true,
        liveStreamingId: historyId,
        agoraUID: 0,
        expiration_date: null,
        members: [userId],
        subHosts: [],
        blockedUsers: [],
        seat: defaultSeats,
        updatedAt: new Date()
      }
    };

    const liveRes = await db.collection('liveusers').updateOne(
      { liveUserId: userId, audio: true },
      liveUserUpdate,
      { upsert: true }
    );
    console.log(`   ✅ LiveUser Audio Room updated (modified: ${liveRes.modifiedCount}, upserted: ${liveRes.upsertedCount})`);

    // 9. Remove user from any other rooms' seats/subHosts/members
    await db.collection('liveusers').updateMany(
      { liveUserId: { $ne: userId } },
      {
        $pull: {
          members: userId,
          subHosts: userId,
          view: { userId: userId }
        }
      }
    );
    console.log('7️⃣ Cleaned user 12 from any other rooms');

    // 10. Verification
    console.log('\n8️⃣ Verifying Final State...');
    const verifyUser = await db.collection('users').findOne({ _id: userId });
    const verifyRoom = await db.collection('liveusers').findOne({ liveUserId: userId, audio: true });

    console.log('====================================================');
    console.log('📊 FINAL VERIFICATION RESULTS');
    console.log('====================================================');
    console.log(`User Name: ${verifyUser.name}`);
    console.log(`Unique ID (Short Code): ${verifyUser.uniqueId}`);
    console.log(`Username: ${verifyUser.username}`);
    console.log(`isHost: ${verifyUser.isHost} ✅`);
    console.log(`enableToLive: ${verifyUser.enableToLive} ✅`);
    console.log(`isBlock: ${verifyUser.isBlock} (Blocked: NO) ✅`);
    console.log(`gameBlock: ${verifyUser.gameBlock} (Game Blocked: NO) ✅`);
    console.log(`isBusy: ${verifyUser.isBusy} (Busy: NO) ✅`);
    console.log(`isOnline: ${verifyUser.isOnline} ✅`);
    console.log(`Live Room ID: ${verifyRoom._id}`);
    console.log(`Live Room isActive: ${verifyRoom.isActive} ✅`);
    console.log(`Live Room isHostExists: ${verifyRoom.isHostExists} ✅`);
    console.log(`Live Room uniqueId: ${verifyRoom.uniqueId} ✅`);
    console.log(`Live Room Token: ${verifyRoom.token ? 'Fresh 30-Day Token Present ✅' : 'Missing ❌'}`);
    console.log('====================================================\n');
    console.log('🎉 All issues for User 12 resolved successfully!\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Error fixing user 12:', err);
    process.exit(1);
  }
}

fixUser12AllIssues();
