const fs = require('fs');
const lines = fs.readFileSync('admin/backend/socket.js', 'utf8').split('\n');
lines.forEach((line, idx) => {
  if (line.includes('connection') || line.includes('globalRoom') || line.includes('join(')) {
    console.log(`${idx + 1}: ${line}`);
  }
});
