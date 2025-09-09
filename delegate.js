const { ethers } = require("hardhat");
const MindTokenArtifact = require("../artifacts/contracts/MindToken.sol/MindToken.json");

async function main() {
  const [deployer] = await ethers.getSigners();

  // ⚡ Replace with your deployed MindToken address
  const mindTokenAddress = "0x2151DEe672Ade02C5A5147DFec0D34A5fcf998c2"; 

  // ⚡ Replace with your EOA (the one that deployed or is testing)
  const delegateAddress = deployer.address;

  // Build contract instance manually
  const mindToken = new ethers.Contract(
    mindTokenAddress,
    MindTokenArtifact.abi,
    deployer
  );

  console.log(`Delegating votes to ${delegateAddress}...`);
  const tx = await mindToken.delegate(delegateAddress);
  await tx.wait();

  console.log(`✅ Votes successfully delegated to ${delegateAddress}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
