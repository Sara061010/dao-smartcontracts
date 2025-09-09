const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying TimelockController with account:", deployer.address);

  const minDelay = 3600; // 1 hour delay
  const proposers = [];
  const executors = [];

  // Replace with your SAFE address
  const safeAdmin = "0xAf5d6e81d7DB623CBe7C5FBde9c93a0eE97b9c0d";

  const Timelock = await ethers.getContractFactory("TimelockController");

  const timelock = await Timelock.deploy(
    minDelay,
    proposers,
    executors,
    ethers.getAddress(safeAdmin)  // ✅ ethers v6 version
  );

  await timelock.waitForDeployment();
  console.log("✅ TimelockController deployed at:", await timelock.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
