const fs = require('fs');
const lines = fs.readFileSync('LupLiveas/app/src/main/java/com/live/luplive/live/activity/WatchAudioLiveActivity.java', 'utf8').split('\n');
lines.forEach((line, idx) => {
  if (line.includes('onCreate')) {
    console.log(`${idx + 1}: ${line}`);
  }
});
