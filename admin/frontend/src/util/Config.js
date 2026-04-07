// Automatically detect environment
const isDevelopment = process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost';

exports.baseURL = isDevelopment 
  ? "http://localhost:5000/" 
  : "https://admin.luplive.com/api/";

exports.key = "BS67Rfb0Tf";
exports.projectName = "LupLive"
