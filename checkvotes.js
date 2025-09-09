require("dotenv").config();
const { ethers } = require("hardhat");

async function main() {
  const mindTokenAddr = process.env.MIND_TOKEN_ADDRESS;  // must not be null
  if (!mindTokenAddr) {
    throw new Error("❌ MINDTOKEN_ADDRESS not set in .env");
  }

  const [deployer] = await ethers.getSigners();
  console.log("Checking votes for:", deployer.address);

  const token = await ethers.getContractAt("MindToken", mindTokenAddr);
  const votes = await token.getVotes(deployer.address);

  console.log(`✅ Votes for ${deployer.address}:`, votes.toString());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
