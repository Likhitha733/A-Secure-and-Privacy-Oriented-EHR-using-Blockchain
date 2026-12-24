# Secure, Privacy-Oriented EHR using Blockchain

A decentralised Electronic Health Record (EHR) system where patients own their medical records. Records are stored on IPFS, and Ethereum smart contracts control who can create, view and pay against them. Patients, doctors and insurers each have their own portal, and every access needs the patient's permission.

**Stack:** Solidity, Truffle, Ganache, Ethereum, IPFS (Pinata), React, Web3.js, MetaMask, Tailwind CSS

## ✨ Features

- **Role-based portals** for patients, doctors and insurers, with registration and MetaMask login
- **Patient-controlled access:** patients grant or revoke a doctor's permission to create or view their records
- **EHR creation:** doctors upload a record file to IPFS; only its content hash is stored on-chain
- **Appointments:** patients book doctor slots; doctors see their schedule
- **Insurance claims:** patients raise claims, insurers review the linked records, process claims and mark them paid

## 🧱 Smart contracts (`src/contracts`)

| Contract | What it does |
|---|---|
| `PatientRegistry` | Registers patients and stores which doctors may create records for them |
| `DoctorRegistration` | Registers doctors and looks up their details |
| `InsurerRegistry` | Registers insurers |
| `record` | Creates EHR entries (IPFS hashes), grants, revokes and checks view permission |
| `DoctorAppointment` | Books, lists and removes appointments |
| `InsuranceClaims` | Creates claims and tracks processed and paid status |

Each contract has Truffle tests in `src/test` (25 test cases in total).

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
truffle test                 # optional: run the contract tests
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
