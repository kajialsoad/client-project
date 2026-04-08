require('dotenv').config();

module.exports = {
  //Port
  PORT: process.env.PORT || 5000,

  //Project Name
  projectName: process.env.PROJECT_NAME || "LupLive",

  //Gmail credentials for send email
  EMAIL: process.env.EMAIL || "LupLive@luplive.com",

  //Secret key for jwt
  JWT_SECRET: process.env.JWT_SECRET || "BS67Rfb0Tf",

  //Secret key for API
  secretKey: process.env.SECRET_KEY || "BS67Rfb0Tf",

  //baseURL
  baseURL: process.env.BASE_URL || "https://admin.luplive.com/",

  //agency path
  AGENCY_PATH: process.env.AGENCY_PATH || "https://agency.luplive.com/",

  //host path
  HOST_PATH: process.env.HOST_PATH || "https://host.luplive.com/",

  //Mongodb string
  MongoDb_Connection_String: process.env.MONGODB_URI || "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin"
};
