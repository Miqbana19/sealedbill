import http from "node:http";
import crypto from "node:crypto";
import { readFile } from "node:fs/promises";
import { createUserKeyring, getPayAddressFromKeyring, isValidPayAddress } from "@anomaorg/anoma-app-sdk";

const invoices = new Map();
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const json = (res, code, obj) => { res.writeHead(code, {"content-type":"application/json"}); res.end(JSON.stringify(obj)); };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  try {
    if (url.pathname === "/api/health") return json(res, 200, {ok:true, app:"SealedBill", mode:"DEMO"});
    if (url.pathname === "/api/invoice" && req.method === "POST") {
      let body = ""; for await (const c of req) body += c;
      const {layanan, jumlah, tempo} = JSON.parse(body || "{}");
      if (!layanan || !(Number(jumlah) > 0) || !tempo) return json(res, 400, {error:"layanan, jumlah>0, tempo wajib"});
      const kr = await createUserKeyring();
      const pay = getPayAddressFromKeyring(kr);
      const id = crypto.randomUUID().slice(0, 8);
      const salt = crypto.randomBytes(16).toString("hex");
      const commitment = sha(`${id}|${layanan}|${jumlah}|${tempo}|${salt}`);
      invoices.set(id, {id, layanan, jumlah:Number(jumlah), tempo, pay, commitment, salt, status:"belum lunas", receiptHash:null, paidAt:null});
      return json(res, 200, {id, commitment, payAddress:pay, valid:isValidPayAddress(pay), publicView:{id, commitment, status:"belum lunas"}});
    }
    const payMatch = url.pathname.match(/^\/api\/invoice\/([\w-]+)\/pay-demo$/);
    if (payMatch && req.method === "POST") {
      const inv = invoices.get(payMatch[1]);
      if (!inv) return json(res, 404, {error:"tidak ditemukan"});
      inv.status = "lunas"; inv.paidAt = new Date().toISOString();
      const code = crypto.randomBytes(6).toString("hex").toUpperCase();
      inv.receiptHash = sha(code);
      return json(res, 200, {id:inv.id, status:inv.status, paidAt:inv.paidAt, receiptCode:code, note:"DEMO — bukan transfer onchain. Kode bukti sekali pakai untuk akuntan."});
    }
    const pubMatch = url.pathname.match(/^\/api\/public\/([\w-]+)$/);
    if (pubMatch) {
      const inv = invoices.get(pubMatch[1]);
      if (!inv) return json(res, 404, {error:"tidak ditemukan"});
      return json(res, 200, {id:inv.id, commitment:inv.commitment, status:inv.status});
    }
    const recMatch = url.pathname.match(/^\/api\/receipt\/([\w-]+)$/);
    if (recMatch && req.method === "POST") {
      let body = ""; for await (const c of req) body += c;
      const {code} = JSON.parse(body || "{}");
      const inv = invoices.get(recMatch[1]);
      if (!inv || !inv.receiptHash || sha(String(code||"").toUpperCase()) !== inv.receiptHash)
        return json(res, 403, {error:"kode bukti salah atau sudah dipakai"});
      inv.receiptHash = null; // sekali pakai
      const verified = sha(`${inv.id}|${inv.layanan}|${inv.jumlah}|${inv.tempo}|${inv.salt}`) === inv.commitment;
      return json(res, 200, {jumlah:inv.jumlah, mataUang:"USDT", tempo:inv.tempo, paidAt:inv.paidAt, status:inv.status, commitment:inv.commitment, commitmentVerified:verified});
    }
    const html = await readFile(new URL("./index.html", import.meta.url));
    res.writeHead(200, {"content-type":"text/html; charset=utf-8"}); res.end(html);
  } catch (e) { json(res, 500, {error:String(e.message || e)}); }
});
server.listen(process.env.PORT || 4173, () => console.log("SealedBill http://localhost:" + (process.env.PORT || 4173)));
