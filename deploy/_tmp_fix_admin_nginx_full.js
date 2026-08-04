const { Client } = require('ssh2');
const conn = new Client();
const apiLine = "    location ~ ^/(user|admin|badge|tag|liveUser|history|currency|dashboard|chatTopic|chat|post|video|favorite|comment|svga|gift|setting|getStreamingSummary|banner|reaction|coinPlan|vipPlan|giftCategory|fakeComment|location|song|hashtag|level|relationLevel|relationship|complain|advertisement|theme|paymentMethod|redeem|report|gameAdminCoin|sticker|pkGiftHistory|follower|notification|agency|coinSeller|coinSellerHistory|hostRequest|host|commission|hostSettlement|agencySettlement|agencyRedeem|accessRole|staff|auditHistory|block|suggestedMessage|wallet|avatarFrame|fansRanking|purchase|validateLogin|checkUserLiveOrNot|getFakeLiveList|liveStreamingHistory)(/|$) {";
const cmd = `FILE=/etc/nginx/sites-available/default
BACKUP=/etc/nginx/sites-available/default.backup.fullroutes_$(date +%Y%m%d_%H%M%S)
cp "$FILE" "$BACKUP"
echo "Backup: $BACKUP"
LINE_NO=$(grep -n 'location ~ \^/(' "$FILE" | head -1 | cut -d: -f1)
if [ -z "$LINE_NO" ]; then
  echo "Could not find nginx mobile API regex line" >&2
  exit 1
fi
awk -v target="$LINE_NO" -v newline='${apiLine}' 'NR==target{$0=newline} {print}' "$FILE" > /tmp/admin_default && mv /tmp/admin_default "$FILE"
echo "Updated line:"
sed -n "\${LINE_NO}p" "$FILE"
nginx -t
systemctl reload nginx
echo "\n=== Live Tests ==="
curl -s -D - "https://admin.luplive.com/relationship/summary?userId=69d67445526ee263d2ed79b9&key=BS67Rfb0Tf" | head -n 15
printf "\n---\n"
curl -s -D - "https://admin.luplive.com/relationLevel?type=couple&key=BS67Rfb0Tf" | head -n 15
printf "\n---\n"
curl -s -D - "https://admin.luplive.com/hashtag?value=test&key=BS67Rfb0Tf" | head -n 15`;
conn.on('ready', () => {
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end()).on('data', d => process.stdout.write(d.toString())).stderr.on('data', d => process.stderr.write(d.toString()));
  });
}).connect({ host:'72.61.242.35', port:22, username:'root', password:'LupAdmin@2024#Secure#' });
