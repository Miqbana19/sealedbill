import { spawn } from "node:child_process";
const srv = spawn("node", ["app/server.mjs"], {env:{...process.env, PORT:"4174"}, stdio:"pipe"});
const wait = ms => new Promise(r=>setTimeout(r,ms));
const B="http://127.0.0.1:4174";
for(let i=0;i<30;i++){try{await fetch(B+"/api/health");break}catch{await wait(500)}}
const post=async(p,b)=>{const r=await fetch(B+p,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b||{})});return{status:r.status,body:await r.json()}};
try{
  const health=await (await fetch(B+"/api/health")).json();
  const inv=await post("/api/invoice",{layanan:"Desain logo",jumlah:150,tempo:"2026-12-25"});
  const pub=await (await fetch(B+"/api/public/"+inv.body.id)).json();
  const pay=await post("/api/invoice/"+inv.body.id+"/pay-demo");
  const wrong=await post("/api/receipt/"+inv.body.id,{code:"SALAH"});
  const rec=await post("/api/receipt/"+inv.body.id,{code:pay.body.receiptCode});
  const reuse=await post("/api/receipt/"+inv.body.id,{code:pay.body.receiptCode});
  const checks={
    health:health.ok===true,
    payAddressValid:inv.body.valid===true,
    publicHidesAmount:!JSON.stringify(pub).includes("150"),
    paid:pay.body.status==="lunas",
    wrongCodeRejected:wrong.status===403,
    receiptAmount:rec.body.jumlah===150,
    commitmentVerified:rec.body.commitmentVerified===true,
    codeOneTime:reuse.status===403,
  };
  console.log(JSON.stringify(checks,null,2));
  if(Object.values(checks).some(v=>!v)) process.exitCode=1;
} finally { srv.kill(); }
