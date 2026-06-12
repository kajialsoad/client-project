const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const http = require('http');
const config = require('../admin/backend/config');
const Admin = require('../admin/backend/server/admin/admin.model');

async function test() {
  await mongoose.connect(config.MongoDb_Connection_String);
  console.log("Connected to MongoDB.");

  const admin = await Admin.findOne();
  if (!admin) {
    console.log("No admin found!");
    await mongoose.disconnect();
    return;
  }
  console.log(`Using admin: ${admin.email}`);

  const payload = {
    _id: admin._id,
    name: admin.name,
    email: admin.email,
    image: admin.image,
  };
  const token = jwt.sign(payload, config.JWT_SECRET, { expiresIn: "1h" });
  console.log("Generated token.");

  const endpoints = [
    '/setting',
    '/dashboard',
    '/admin/profile',
    '/dashboard/analytic?type=USER&startDate=ALL&endDate=ALL',
    '/validateLogin'
  ];

  for (const endpoint of endpoints) {
    await new Promise((resolve) => {
      console.log(`\nTesting endpoint: ${endpoint}`);
      const options = {
        hostname: '127.0.0.1',
        port: 5000,
        path: endpoint,
        method: 'GET',
        headers: {
          'Authorization': token,
          'key': 'BS67Rfb0Tf'
        }
      };

      const req = http.request(options, (res) => {
        console.log(`Status: ${res.statusCode}`);
        console.log(`Content-Type: ${res.headers['content-type']}`);
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          console.log(`Body (first 200 chars):`);
          console.log(data.substring(0, 200));
          try {
            JSON.parse(data);
            console.log("Verdict: Valid JSON");
          } catch (e) {
            console.log("Verdict: INVALID JSON! Error:", e.message);
          }
          resolve();
        });
      });

      req.on('error', (err) => {
        console.error("Request failed:", err.message);
        resolve();
      });

      req.end();
    });
  }

  await mongoose.disconnect();
}

test().catch(console.error);
