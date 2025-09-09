const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const MindToken = await ethers.getContractFactory("MindToken");

  // Pass the initial supply as argument (example: 1 million tokens with 18 decimals)
  const initialSupply = ethers.parseUnits("1000000", 18);

  const token = await MindToken.deploy(initialSupply);

  await token.waitForDeployment();
  console.log("MindToken deployed to:", await token.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
