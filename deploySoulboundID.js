// scripts/deploySoulboundID.js
const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying SoulboundID with account:", deployer.address);

  const SoulboundID = await hre.ethers.getContractFactory("SoulboundID");
  const soulbound = await SoulboundID.deploy();

  await soulbound.waitForDeployment();

  console.log("SoulboundID deployed to:", await soulbound.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
