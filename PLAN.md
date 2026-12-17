# BNB Privacy Hackathon — AnomaPay $10,000 — PLAN
Deadline submit: 15 Jan 2027 23:59 UTC (16 Jan 06:59 WIB). Judging s.d. 22 Jan 2027.
Sumber: blog BNB Chain 15 Des 2026; docs.anoma.net (Build a Simple App, Getting Started); HackQuest archive (cek kompetitor).

## Syarat submit (terverifikasi blog resmi)
- Register HackQuest, pilih track AnomaPay "Onchain Privacy Made Easy": pakai AnomaPay bikin privacy gampang dipakai/dipahami. Technical, LLM-assisted, non-code diterima.
- Submit: link codebase, website app, post X pengenalan produk, video pitch.
- Kriteria per-track ada di HackQuest (belum terbaca detail tanpa akun — JANGAN daftar tanpa izin tuan; verifikasi saat register).
- Post X bentrok aturan POST @fortunecoomies: perlu izin eksplisit tuan khusus hackathon ini.

## API/SDK AnomaPay (docs resmi)
- Paket: @anomaorg/anoma-app-sdk (+ wagmi, viem), Node >=22, initWasm() sekali.
- Chain didukung allSupportedChains: Base, Ethereum, Ethereum Sepolia, BSC. BSC = jalur BNB.
- Alur: keyring (passkey WebAuthn / createUserKeyring) -> Pay Address (encodePayAddress) -> register discovery key ke Indexer -> mint/deposit ERC-20 ke shielded pool (Permit2) -> private transfer ke Pay Address -> burn/withdraw ke wallet EVM. Poll backend transactionStatus sampai Proven.
- Endpoint contoh docs: backend.anoma.money, indexer.anoma.money, envio.anoma.money/v1/graphql.
- BLOCKER: docs bilang akses backend/indexer/Envio perlu kredensial dari Heliax. Tanpa itu transfer shielded real tidak terbukti jalan. Sepolia ada, BSC testnet TIDAK disebut. Jadi demo tanpa dana real = mode demo jujur + kripto lokal SDK asli (keyring, Pay Address, validasi), bukan klaim transfer mainnet.

## Kompetitor terlihat di HackQuest archive (hindari tabrakan ide)
VeilSplit (split bill), ArisanRahasia/KasRahasia (arisan/kas komunitas), Veil Agent Pay/CloakAgent/VeilAllowance (agent budget), Confidential Payroll, ShieldLens (explainer), AnomaEnvelope, Stipend, VeilCard. Ide split/arisan/payroll/agent-allowance SUDAH ramai.

## Ide dipilih: SealedBill — invoice privat + bukti bayar selektif buat freelancer/UMKM
Masalah awam: freelancer Indonesia dibayar klien crypto, tapi invoice + jumlah + penghasilan kebuka publik di explorer; akuntan/pajak butuh bukti, publik tidak.
Produk (bahasa Indonesia, mobile-first):
1. Buat invoice: nama layanan, jumlah USDT, jatuh tempo -> link + QR berisi Pay Address AnomaPay asli (SDK generate keyring lokal) + commitment hash invoice (jumlah tidak tampil di link publik).
2. Klien bayar shielded (mode demo berlabel jelas; jalur SDK mint/transfer siap dihubungkan begitu kredensial Heliax ada).
3. Bukti selektif: merchant generate "receipt view" — hanya jumlah+tanggal+status lunas yang dibuka ke akuntan via kode sekali pakai; identitas klien dan saldo lain tetap tertutup. Tabel "siapa lihat apa": publik / klien / merchant / akuntan.
4. Edukasi 60 detik di dalam app: explorer publik vs shielded, bahasa awam.
Kenapa beda: bukan split/arisan/payroll/agent; fokus selective disclosure invoice, use-case lokal nyata, privacy "gampang dipahami" persis brief track.

## Build plan mus sendiri, tanpa dana real (estimasi 4-6 sesi)
1. Scaffold web app statis (HTML/JS atau React ringan), deploy Vercel (connector ada).
2. Integrasi SDK lokal: initWasm, createUserKeyring, encodePayAddress, isValidPayAddress — kripto asli, tanpa backend.
3. Invoice + commitment (SHA-256), QR, receipt selektif, mode demo ledger berlabel "DEMO — bukan transfer onchain".
4. README + diagram user journey (Mermaid) + arsitektur; repo publik.
5. Video pitch 2 menit (screen record + voiceover), draft post X menunggu izin tuan.
Install SDK = perlu izin tuan dulu (aturan install). Register HackQuest = perlu izin/akun tuan.

## Merit screen vs kriteria juri
- Brief track (privacy gampang dipakai/dipahami): KUAT — invoice awam + tabel siapa-lihat-apa + edukasi in-app.
- Usability: KUAT — 3 langkah, bahasa Indonesia, mobile.
- Technical: SEDANG — SDK kripto asli lokal, tapi transfer shielded belum live (kredensial Heliax). Risiko utama: juri teknis bisa nilai demo kurang dalam. Mitigasi: jujur label demo, kode jalur mint/transfer lengkap siap sambung, minta kredensial Heliax sejak awal lewat channel hackathon.
- Inovasi: SEDANG-KUAT — selective disclosure invoice belum terlihat di kompetitor archive.
- Peluang jujur: masuk akal sebagai entry LLM-assisted; menang butuh demo mulus + video bagus. Biaya: token build 4-6 sesi, $0 dana. Stop condition: kalau SDK WASM gagal jalan lokal dalam 1 sesi uji, pivot non-code explainer atau berhenti dan lapor.

## Status 18 Des 2026 04:24 WIB
- App lokal sempurna: invoice privat, public view tanpa jumlah, pay-demo berlabel, receipt code sekali pakai (hash), commitment terverifikasi, tabel siapa-lihat-apa, README Inggris.
- Uji nyata test-app.mjs: 8/8 true, exit 0.
- Belum: deploy, repo publik, video, post X (izin tuan), kredensial Heliax.
