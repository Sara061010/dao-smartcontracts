import { ethers } from "hardhat";

async function main() {
  const MindToken = await ethers.getContractFactory("MindToken");
  const token = await MindToken.deploy();
  await token.deployed();
  console.log("MindToken deployed to:", token.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
