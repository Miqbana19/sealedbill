import * as sdk from "@anomaorg/anoma-app-sdk";
console.log("exports:", Object.keys(sdk).filter(k=>/keyring|PayAddress|Wasm/i.test(k)).join(","));
try {
  if (sdk.initWasm) { await sdk.initWasm(); console.log("initWasm OK"); }
  const kr = await sdk.createUserKeyring();
  console.log("keyring created:", typeof kr, Object.keys(kr||{}).join(","));
  const addr = sdk.getPayAddressFromKeyring ? sdk.getPayAddressFromKeyring(kr) : null;
  console.log("payAddress:", String(addr).slice(0,40)+"...");
  console.log("isValid:", sdk.isValidPayAddress(addr));
} catch(e){ console.log("ERR:", e.message); }
