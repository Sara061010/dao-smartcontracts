const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying from:", deployer.address);

  const MIND_ADDRESS = process.env.MIND_TOKEN_ADDRESS; // put your deployed MindToken here or set in .env
  const SAFE_OWNER = process.env.SAFE_OWNER_ADDRESS;    // Gnosis Safe owner address

  if (!MIND_ADDRESS || !SAFE_OWNER) {
    throw new Error("Set MIND_TOKEN_ADDRESS and SAFE_OWNER_ADDRESS in .env");
  }

  const Staking = await hre.ethers.getContractFactory("MindStaking");
  const staking = await Staking.deploy(MIND_ADDRESS, SAFE_OWNER);
  await staking.waitForDeployment();

  console.log("MindStaking deployed to:", await staking.getAddress());

  // OPTIONAL: prime reward rate (units: tokens/sec scaled 1e18 / token)
  // e.g. 1e14 ~ 0.0001 MIND per second per staked token (tune later)
  // const tx = await staking.connect(deployer).setRewardRate("100000000000000");
  // await tx.wait();
}

main().catch((e) => { console.error(e); process.exit(1); });
