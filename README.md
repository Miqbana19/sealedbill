# SealedBill — Private Invoices with Selective Disclosure

**BNB Chain Privacy Hackathon · AnomaPay track ("Onchain Privacy Made Easy")**

Freelancers and small businesses in Indonesia get paid in crypto, but every invoice amount and income stream is permanently public on a block explorer. Accountants and tax offices need proof; the whole internet does not.

SealedBill makes privacy understandable in three steps:

1. **Create a private invoice** — service, amount, due date. The app generates a real AnomaPay Pay Address locally with `@anomaorg/anoma-app-sdk` (`createUserKeyring`, `getPayAddressFromKeyring`, `isValidPayAddress`) and a salted SHA-256 commitment. The public view shows only the invoice id, commitment, and status — never the amount.
2. **Client pays shielded** — demo mode, clearly labeled. The shielded mint/transfer path needs Heliax backend/indexer credentials, which the AnomaPay docs gate; the code is structured to connect it without changing the UX.
3. **Selective disclosure receipt** — after payment, the merchant gets a one-time receipt code (stored only as a hash). The accountant opens exactly amount, currency, due date, paid date, status, and a verified commitment — not the client's identity, not other balances. The code works once.

## Who sees what

| | Public | Client | Merchant | Accountant |
|---|---|---|---|---|
| Amount | ❌ | ✅ | ✅ | ✅ |
| Client identity | ❌ | ✅ | ✅ | ❌ |
| Other balances | ❌ | ❌ | ✅ | ❌ |
| Paid status | ❌ | ✅ | ✅ | ✅ |

Private does not mean hidden from tax — the proof exists, it is just not for everyone.

## Honest demo boundary

**DEMO — not an onchain transfer.** Pay Addresses are real SDK cryptography generated locally. Shielded transfers are simulated until Heliax backend/indexer credentials are available; BSC is a supported AnomaPay chain, BSC testnet is not documented. No real funds are touched.

## Run locally

```bash
npm install   # @anomaorg/anoma-app-sdk
node app/server.mjs
# open http://localhost:4173
node test-app.mjs   # end-to-end check
```

## Architecture

```mermaid
flowchart LR
  M[Merchant] -->|create invoice| A[SealedBill]
  A -->|SDK keyring| P[AnomaPay Pay Address]
  A -->|salted SHA-256| C[Commitment]
  K[Client] -->|shielded pay - demo| A
  A -->|one-time code, hash stored| R[Receipt]
  R -->|amount + date + status only| AK[Accountant]
  A -->|id + commitment + status only| PUB[Public]
```
