# Secure, Privacy-Oriented EHR using Blockchain

A decentralised Electronic Health Record (EHR) system where patients own their medical records. Records are stored on IPFS, and Ethereum smart contracts control who can create, view and pay against them. Patients, doctors and insurers each have their own portal, and every access needs the patient's permission.

**Stack:** Solidity, Truffle, Ganache, Ethereum, IPFS (Pinata), React, Web3.js, MetaMask, Tailwind CSS

## ✨ Features

- **Role-based portals** for patients, doctors and insurers, with registration and MetaMask login
- **Patient-controlled access:** patients grant or revoke a doctor's permission to create or view their records
- **EHR creation:** doctors upload a record file to IPFS and sign its CID; the record's details and the CID are stored on-chain (see Privacy below)
- **Appointments:** patients book doctor slots; doctors see their schedule
- **Insurance claims:** patients raise claims, insurers review the linked records, process claims and mark them paid

## 🧱 Smart contracts (`src/contracts`)

| Contract | What it does |
|---|---|
| `PatientRegistry` | Registers patients and stores which doctors may create records for them |
| `DoctorRegistration` | Registers doctors and looks up their details |
| `InsurerRegistry` | Registers insurers |
| `record` | Creates EHR entries (patient details, diagnosis, prescription, IPFS CID), grants, revokes and checks view permission |
| `RecordRef` | Privacy-first version of `record`: stores only the IPFS CID, a content hash and the doctor on-chain (not yet used by the app) |
| `DoctorAppointment` | Books, lists and removes appointments |
| `InsuranceClaims` | Creates claims and tracks processed and paid status |

Each contract has Truffle tests in `src/test` (27 test cases in total). GitHub Actions runs them, and the benchmark below, on every push.

## 📊 Measured performance

`src/scripts/benchmark.js` times each call on a local Ganache chain (20 runs each) and reads the gas used:

| Operation | Median | 95th percentile | Gas |
|---|---|---|---|
| `createEHR` (full record on-chain) | 83 ms | 216 ms | 422,416 |
| `RecordRef.addRecord` (CID + hash only) | 40 ms | 53 ms | 144,494 |
| `grantPermission` | 79 ms | 91 ms | |
| `viewRecord` (read) | 265 ms | 326 ms | |

Storing only the CID and hash uses **66% less gas** per record. These figures come from a local test chain on a GitHub Actions runner; a public testnet will be slower and costs real gas.

```bash
cd src
truffle exec scripts/benchmark.js --network development --compile
```

## 🔒 Privacy: what is and isn't protected

- The `record` contract the app uses today writes the patient's name, age, gender, diagnosis and prescription to the chain as plain text. Marking a variable `private` in Solidity only hides it from other contracts: anyone with a copy of the chain can read it. Use this version with test data only.
- `RecordRef` keeps those details off-chain and stores only a pointer and a tamper check. To make records truly private, the app should encrypt the record file before uploading it to IPFS and share the key only with doctors the patient approves. That step is not built yet.
- Files pinned to IPFS through Pinata are public to anyone who has the CID.
- The record form asks the doctor to paste a wallet private key so the app can sign the CID. The field is masked and the key is not logged, but a real deployment should have the doctor sign in their own wallet (MetaMask) instead.

## 🚀 Getting started

### Prerequisites
- Node.js 16 or later and npm
- [Truffle](https://trufflesuite.com/) and [Ganache](https://trufflesuite.com/ganache/) (local chain on port 7545)
- MetaMask browser extension connected to Ganache
- A Pinata account (for IPFS uploads)

### 1. Deploy the contracts
```bash
cd src
truffle migrate --reset      # deploys to Ganache at 127.0.0.1:7545
truffle test                 # optional: run the contract tests (27)
```
The compiled contract files land in `src/build/contracts`, which the React app imports.

### 2. Configure the app
Copy `.env.example` to `.env` in the project root and add your own Pinata JWT (and a web3.storage token if you use the record viewer).

### 3. Run the React app
```bash
npm install
npm start
```
Open http://localhost:3000 and connect MetaMask to the Ganache network.

## 📁 Project structure

```
├── public/              # React static files
├── src/
│   ├── components/      # Patient, doctor and insurer pages
│   ├── contracts/       # Solidity smart contracts
│   ├── migrations/      # Truffle deployment scripts
│   ├── test/            # Truffle contract tests
│   ├── scripts/         # Latency and gas benchmark
│   ├── build/contracts/ # Compiled contract ABIs used by the app
│   ├── CSS/, big_css/   # Styles
│   ├── BrowseRouter.js  # App routes
│   └── truffle-config.js
├── .env.example
└── package.json
```

## 👤 Author

**Sai Likhitha Bollu**, [GitHub @Likhitha733](https://github.com/Likhitha733)

## 📝 License

MIT. See [LICENSE](LICENSE).
