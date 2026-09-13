// Automatically detect environment
const isDevelopment = process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost';

exports.baseURL = isDevelopment 
  ? "http://localhost:5000/" 
  : "https://admin.luplive.com/api/";

// SECURITY: This key must match backend SECRET_KEY
// For production, load from build-time environment variable
exports.key = process.env.REACT_APP_API_KEY || "BS67Rfb0Tf";
exports.projectName = "LupLive"

