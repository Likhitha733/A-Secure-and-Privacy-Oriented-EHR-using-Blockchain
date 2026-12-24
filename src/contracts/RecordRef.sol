// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// Proposed privacy-preserving version of `record`: only a pointer to the
/// encrypted record on IPFS and a hash of its contents go on chain, so no
/// medical details are readable from the blockchain.
contract RecordRef {
    struct Ref {
        string cid;          // IPFS CID of the encrypted record
        bytes32 contentHash; // keccak256 of the encrypted file, to detect tampering
        address doctor;
        uint64 createdAt;
    }

    mapping(address => Ref[]) private refs;
    mapping(address => mapping(address => bool)) private doctorPermissions;

    event RecordAdded(address indexed patient, address indexed doctor, uint256 index);

    function addRecord(string calldata cid, bytes32 contentHash, address doctor) external {
        refs[msg.sender].push(Ref(cid, contentHash, doctor, uint64(block.timestamp)));
        emit RecordAdded(msg.sender, doctor, refs[msg.sender].length - 1);
    }

    function grantPermission(address doctor) external {
        doctorPermissions[msg.sender][doctor] = true;
    }

    function revokePermission(address doctor) external {
        doctorPermissions[msg.sender][doctor] = false;
    }

    function canView(address patient, address doctor) public view returns (bool) {
        return doctorPermissions[patient][doctor];
    }

    function getRecords(address patient) external view returns (Ref[] memory) {
        require(patient == msg.sender || canView(patient, msg.sender), "Not authorized");
        return refs[patient];
    }
}
