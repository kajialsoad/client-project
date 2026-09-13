const Follower = require("../follower/follower.model");
const admin = require("../../util/privateKey");

const toStringRecord = (data = {}) =>
  Object.entries(data).reduce((acc, [key, value]) => {
    if (value === undefined || value === null) return acc;
    acc[key] =
      typeof value === "string" ? value : JSON.stringify(value);
    return acc;
  }, {});

const getFavoriteLiveRecipients = async (hostUserId) => {
  const followers = await Follower.find({ toUserId: hostUserId }).populate({
    path: "fromUserId",
    select: "name fcmToken isBlock notification",
  });

  return followers
    .filter(
      (item) =>
        item?.fromUserId &&
        !item.fromUserId.isBlock &&
        item.fromUserId.notification?.favoriteLive
    )
    .map((item) => item.fromUserId);
};

const sendFavoriteLiveNotification = async ({
  hostUserId,
  title,
  body = "",
  data = {},
}) => {
  const recipients = await getFavoriteLiveRecipients(hostUserId);
  const tokens = recipients
    .map((user) =>
      typeof user?.fcmToken === "string" ? user.fcmToken.trim() : ""
    )
    .filter(Boolean);

  if (!tokens.length) {
    return {
      followerCount: recipients.length,
      sentTokenCount: 0,
      failureCount: 0,
    };
  }

  const adminInstance = await admin;
  const payloadData = toStringRecord(data);
  let failureCount = 0;

  for (let i = 0; i < tokens.length; i += 1000) {
    const batchTokens = tokens.slice(i, i + 1000);
    const payload = {
      tokens: batchTokens,
      notification: body ? { title, body } : { title },
    };

    if (Object.keys(payloadData).length) {
      payload.data = payloadData;
    }

    const response = await adminInstance
      .messaging()
      .sendEachForMulticast(payload);

    failureCount += Number(response.failureCount || 0);

    if (response.failureCount > 0) {
      response.responses.forEach((result, index) => {
        if (!result.success) {
          console.error(
            `Favorite live notification error for token ${batchTokens[index]}:`,
            result.error?.message
          );
        }
      });
    }
  }

  return {
    followerCount: recipients.length,
    sentTokenCount: tokens.length,
    failureCount,
  };
};

module.exports = {
  getFavoriteLiveRecipients,
  sendFavoriteLiveNotification,
};
