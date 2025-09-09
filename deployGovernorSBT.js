const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying Governor with account:", deployer.address);

  const tokenAddress = process.env.MIND_TOKEN_ADDRESS;
  const timelockAddress = process.env.TIMELOCK_ADDRESS;

  const GovernorSBT = await ethers.getContractFactory("GovernorSBT");
  const governor = await GovernorSBT.deploy(tokenAddress, timelockAddress);

  await governor.waitForDeployment(); // ethers v6 style

  console.log("✅ Governor deployed at:", await governor.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
