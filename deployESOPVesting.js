// scripts/deployESOPVesting.js
const hre = require("hardhat");
require("dotenv").config();

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying from:", deployer.address);

  const mindTokenAddress = process.env.MIND_TOKEN_ADDRESS;
  const safeOwner = process.env.SAFE_OWNER_ADDRESS;

  if (!mindTokenAddress || !safeOwner) {
    throw new Error("Set MIND_TOKEN_ADDRESS and SAFE_OWNER_ADDRESS in .env");
  }

  // ✅ Load the ESOPVesting contract
  const Vesting = await hre.ethers.getContractFactory("ESOPVesting");

  // ✅ Deploy
  const vesting = await Vesting.deploy(mindTokenAddress, safeOwner);
  await vesting.waitForDeployment();

  console.log("ESOPVesting deployed to:", await vesting.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
