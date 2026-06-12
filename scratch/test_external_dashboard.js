const https = require('https');

function testEndpoint(url) {
  return new Promise((resolve) => {
    console.log(`\nTesting: ${url}`);
    const req = https.get(url, (res) => {
      console.log(`Status Code: ${res.statusCode}`);
      console.log('Headers:');
      console.log(res.headers);
      
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        console.log(`Body (first 100 chars): ${data.substring(0, 100)}`);
        resolve();
      });
    });

    req.on('error', (err) => {
      console.error('Error:', err.message);
      resolve();
    });
  });
}

async function main() {
  await testEndpoint('https://admin.luplive.com/api/setting');
  await testEndpoint('https://admin.luplive.com/api/dashboard');
}

main();
