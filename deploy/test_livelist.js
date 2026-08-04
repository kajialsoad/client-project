const { Client } = require('ssh2');
const conn = new Client();

// Call the live list API locally on the server and show roomLevel/frame/icon for the chhvvh room
const script = `curl -s "http://127.0.0.1:5000/liveUser?userId=69ce23bec66e1b4c7842fa6c&type=All&start=0&limit=30" | node -e '
let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{
  try{
    const j=JSON.parse(d);
    const users=j.users||[];
    console.log("status:",j.status,"total users:",users.length);
    users.forEach(u=>{
      console.log("---",(u.roomName||u.name||"?"),"| audio:",u.audio,"| roomLevel:",u.roomLevel,"| icon:",u.roomLevelIcon||"(EMPTY)","| frame:",(u.roomLevelFrame?"set":"(empty)"));
    });
  }catch(e){console.error("parse err",e.message,d.slice(0,300));}
});
'`;

conn.on('ready', () => {
  console.log('✅ Connected');
  conn.exec(script, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end())
      .on('data', d => process.stdout.write(d.toString()))
      .stderr.on('data', d => process.stderr.write(d.toString()));
  });
}).connect({ host: '72.61.242.35', port: 22, username: 'root', password: 'LupAdmin@2024#Secure#' });
