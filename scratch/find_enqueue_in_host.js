const fs = require('fs');
const lines = fs.readFileSync('LupLiveas/app/src/main/java/com/live/luplive/live/activity/HostLiveAudioActivity.java', 'utf8').split('\n');
lines.forEach((line, idx) => {
  if (line.includes('showNextLuckyGift') || line.includes('enqueueLuckyGift')) {
    console.log(`${idx + 1}: ${line}`);
  }
});
