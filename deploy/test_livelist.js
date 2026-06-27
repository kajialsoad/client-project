const { Client } = require('ssh2');
const conn = new Client();

// Call the live list API locally on the server and show roomLevel/frame/icon for the chhvvh room
const script = `curl -s "http://127.0.0.1:5000/liveUser?userId=69ce23bec66e1b4c7842fa6c&type=AudioLive&start=0&limit=30" | node -e '
let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{
  try{
    const j=JSON.parse(d);
    const users=j.users||[];
    console.log("total users:",users.length);
    users.forEach(u=>{
      if(String(u.uniqueId)==="10493481" || (u.roomName||"").length){
        console.log("---",u.roomName||u.name,"uniqueId",u.uniqueId,"roomLevel",u.roomLevel,"icon:",u.roomLevelIcon?"YES":"(empty)","frame:",u.roomLevelFrame?"YES":"(empty)");
      }
    });
  }catch(e){console.error("parse err",e.message,d.slice(0,200));}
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
}).connect({ host: '72.61.242.35', port: 22, username: 'root', password: 'Munna@301Vps' });
