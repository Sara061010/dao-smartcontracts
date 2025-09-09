const { ethers } = require("hardhat");
require("dotenv").config();

async function main() {
  const admin = process.env.ADMIN_ADDRESS;
  if (!admin) throw new Error("Set ADMIN_ADDRESS in .env");

  // Deploy MindToken
  const Mind = await ethers.getContractFactory("MindToken");
  const mind = await Mind.deploy(admin);
  await mind.deployed();
  console.log("MIND deployed:", mind.address);

  // Deploy SBT
  const SBT = await ethers.getContractFactory("SkillSBT");
  const sbt = await SBT.deploy(admin);
  await sbt.deployed();
  console.log("SkillSBT deployed:", sbt.address);

  // Save addresses to disk (optional)
  const fs = require('fs');
  fs.writeFileSync('deployed.json', JSON.stringify({mind: mind.address, sbt: sbt.address}, null, 2));
}

main().catch(err => { console.error(err); process.exit(1); });
