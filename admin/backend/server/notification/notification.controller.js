const User = require("../user/user.model");
const admin = require("../../util/privateKey");
const config = require("../../config");

// handle user notification true/false
exports.handleNotification = async (req, res) => {
  try {
    const user = await User.findById(req.body.userId).populate(
      "level liveJoinSvga avatarFrame"
    );

    if (!user)
      return res
        .status(200)
        .json({ status: false, message: "User does not Exist!", user: {} });

    if (req.body.type === "newFollow") {
      user.notification.newFollow = !user.notification.newFollow;
    }

    if (req.body.type === "favoriteLive") {
      user.notification.favoriteLive = !user.notification.favoriteLive;
    }

    if (req.body.type === "likeCommentShare") {
      user.notification.likeCommentShare = !user.notification.likeCommentShare;
    }

    if (req.body.type === "message") {
      user.notification.message = !user.notification.message;
    }

    await user.save();

    return res.status(200).json({ status: true, message: "Success!!", user });
  } catch (error) {
    console.log(error);
    return res.status(200).json({
      status: false,
      error: error.message || "Server Error",
      user: "",
    });
  }
};

exports.particularUserNotification = async (req, res) => {
  try {
    console.log("req.body", req.body);
    if (!req.body.userId) {
      return res
        .status(200)
        .send({ status: false, message: "Oops! Invalid details!!" });
    }

    const user = await User.findById(req.body.userId);
    if (!user) {
      return res
        .status(200)
        .send({ status: false, message: "User does not exist" });

    }

    console.log("User FCM Token:", user.fcmToken);
    

    const payload = {
      token: user.fcmToken,
      notification: {
        body: req.body.message,
        title: req.body.title,
        image: req.file ? config.baseURL + req.file.path : "",
      },
    };


    if (user && user.fcmToken) {
      try {
        const adminPromise = await admin;
        const response = await adminPromise.messaging().send(payload);
        console.log("Successfully sent message:", response);
      } catch (error) {
        console.log("Error sending message:", error);
      }
    }
    

    return res.status(200).json({ status: true, message: "Success" });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};


exports.allUserNotification = async (req, res) => {
  try {
    console.log("req.body", req.body);

    // Fetch all non-blocked user tokens
    let rawTokens = await User.find({
      isBlock: false,
      fcmToken: { $ne: null },
    }).distinct("fcmToken");

    // Filter out empty/invalid tokens and remove duplicates
    const userFCM = [
      ...new Set(rawTokens.filter((token) => token && token.trim() !== "")),
    ];

    console.log(`Total valid FCM tokens: ${userFCM.length}`);

    if (userFCM.length === 0) {
      return res
        .status(200)
        .json({ status: true, message: "No active FCM tokens found." });
    }

    const adminPromise = await admin;
    const chunkSize = 500; // FCM sendEachForMulticast limit is 500 tokens per call
    const totalChunks = Math.ceil(userFCM.length / chunkSize);

    // Send notifications in chunks to stay within FCM's 500-token limit
    for (let i = 0; i < userFCM.length; i += chunkSize) {
      const chunk = userFCM.slice(i, i + chunkSize);
      const chunkIndex = Math.floor(i / chunkSize) + 1;

      const payload = {
        tokens: chunk,
        notification: {
          title: req.body.title,
          body: req.body.message,
          image: req.file ? config.baseURL + req.file.path : "",
        },
      };

      adminPromise
        .messaging()
        .sendEachForMulticast(payload)
        .then((response) => {
          console.log(
            `Chunk ${chunkIndex}/${totalChunks} sent — success: ${response.successCount}, failed: ${response.failureCount}`
          );
        })
        .catch((error) => {
          console.error(`Error sending chunk ${chunkIndex}/${totalChunks}:`, error);
        });
    }

    return res.status(200).json({ status: true, message: "Success" });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};
