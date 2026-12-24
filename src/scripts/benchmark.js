// Measures transaction latency and gas on a local Ganache chain, and compares
// storing the full record on chain (`record`) with storing only a CID and hash (`RecordRef`).
// Run: truffle exec scripts/benchmark.js --network development --compile
const Record = artifacts.require("record");
const RecordRef = artifacts.require("RecordRef");

const RUNS = 20;

function stats(xs) {
  const s = [...xs].sort((a, b) => a - b);
  const pick = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  return { median: pick(0.5), p95: pick(0.95), mean: s.reduce((a, b) => a + b, 0) / s.length };
}

async function time(fn) {
  const t0 = process.hrtime.bigint();
  const out = await fn();
  return { ms: Number(process.hrtime.bigint() - t0) / 1e6, out };
}

module.exports = async function (callback) {
  try {
    const [patient, doctor] = await web3.eth.getAccounts();
    const full = await Record.new();
    const ref = await RecordRef.new();
    const hash = web3.utils.keccak256("encrypted file bytes");
    const res = { fullWrite: [], fullGas: [], refWrite: [], refGas: [], grant: [], read: [] };

    for (let i = 0; i < RUNS; i++) {
      const a = await time(() =>
        full.createEHR(`REC${i}`, "Patient Name", "Dr. Name", doctor, patient, 30, "Female",
          "Diagnosis text of typical length for a clinic visit note", "Prescription: drug, dose, duration",
          "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi", "doctor-signature", { from: patient }));
      res.fullWrite.push(a.ms); res.fullGas.push(a.out.receipt.gasUsed);

      const b = await time(() =>
        ref.addRecord("bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi", hash, doctor, { from: patient }));
      res.refWrite.push(b.ms); res.refGas.push(b.out.receipt.gasUsed);
    }
    for (let i = 0; i < RUNS; i++) {
      res.grant.push((await time(() => full.grantPermission(doctor, { from: patient }))).ms);
      res.read.push((await time(() => full.viewRecord(patient, { from: doctor }))).ms);
    }

    const f = (o) => `median ${o.median.toFixed(1)} ms, p95 ${o.p95.toFixed(1)} ms`;
    const gFull = stats(res.fullGas).mean, gRef = stats(res.refGas).mean;
    console.log(`\nLocal Ganache, ${RUNS} runs each`);
    console.log(`createEHR (full record on chain): ${f(stats(res.fullWrite))}, gas ${Math.round(gFull)}`);
    console.log(`addRecord (CID + hash only):      ${f(stats(res.refWrite))}, gas ${Math.round(gRef)}`);
    console.log(`grantPermission:                  ${f(stats(res.grant))}`);
    console.log(`viewRecord (read):                ${f(stats(res.read))}`);
    console.log(`Gas saved by storing only CID + hash: ${(100 * (1 - gRef / gFull)).toFixed(1)}%`);
    callback();
  } catch (e) {
    callback(e);
  }
};
