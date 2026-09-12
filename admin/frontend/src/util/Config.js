// Automatically detect environment
const isDevelopment = process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost';

exports.baseURL = isDevelopment 
  ? "http://localhost:5000/" 
  : "https://admin.luplive.com/api/";

// SECURITY: This key must match backend SECRET_KEY
// For production, load from build-time environment variable
exports.key = process.env.REACT_APP_API_KEY || "89cd2771c024e239b8394eae307003b755c75e42acd2da41d9280a884d0846e0";
exports.projectName = "LupLive"

