const RecordRef = artifacts.require("RecordRef");

contract("RecordRef", (accounts) => {
  const [patient, doctor, stranger] = accounts;
  const hash = web3.utils.keccak256("encrypted file bytes");
  let ref;

  beforeEach(async () => {
    ref = await RecordRef.new();
  });

  it("stores only the CID, hash and doctor", async () => {
    await ref.addRecord("bafy-example-cid", hash, doctor, { from: patient });
    const recs = await ref.getRecords(patient, { from: patient });
    assert.equal(recs.length, 1);
    assert.equal(recs[0].cid, "bafy-example-cid");
    assert.equal(recs[0].contentHash, hash);
    assert.equal(recs[0].doctor, doctor);
  });

  it("lets a doctor read only after the patient grants access", async () => {
    await ref.addRecord("bafy-example-cid", hash, doctor, { from: patient });
    try {
      await ref.getRecords(patient, { from: stranger });
      assert.fail("stranger should not read records");
    } catch (e) {
      assert.include(e.message, "Not authorized");
    }
    await ref.grantPermission(doctor, { from: patient });
    const recs = await ref.getRecords(patient, { from: doctor });
    assert.equal(recs.length, 1);
    await ref.revokePermission(doctor, { from: patient });
    assert.equal(await ref.canView(patient, doctor), false);
  });
});
