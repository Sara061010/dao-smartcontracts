const { ethers } = require("hardhat");
require("dotenv").config();
const fs = require('fs');

async function main() {
  const deployed = JSON.parse(fs.readFileSync('deployed.json'));
  const mindAddr = deployed.mind;
  const [deployer] = await ethers.getSigners();

  const Mind = await ethers.getContractFactory("MindToken");
  const mind = Mind.attach(mindAddr);

  const DECIMALS = ethers.BigNumber.from("1000000000000000000"); // 1e18
  const total = ethers.BigNumber.from("100000000").mul(DECIMALS); // 100,000,000 * 1e18

  // mint total supply to deployer/admin (requires MINTER_ROLE)
  // we assume deployer has MINTER_ROLE (if not, admin must grant)
  console.log("Minting total supply to deployer...");
  const mintTx = await mind.mint(deployer.address, total);
  await mintTx.wait();

  // Tokenomics allocation numbers (from your Tokenomics Sheet):
  // DAO Treasury 35% -> 35,000,000
  // Student Rewards 25% -> 25,000,000
  // Core Team + Advisors 15% -> 15,000,000 (vesting)
  // Educator Grants 10% -> 10,000,000
  // Strategic Partners 5% -> 5,000,000
  // LP / Liquidity 5% -> 5,000,000
  // Airdrop 5% -> 5,000,000

  function pct(amount) { return ethers.BigNumber.from(amount).mul(DECIMALS); }

  const allocations = {
    daoTreasury: {amount: pct(35000000), desc: "DAO Treasury"},
    studentRewards: {amount: pct(25000000), desc: "Student Rewards"},
    coreTeam: {amount: pct(15000000), desc: "Core Team + Advisors"},
    educatorGrants: {amount: pct(10000000), desc: "Educator Grants"},
    strategic: {amount: pct(5000000), desc: "Strategic Partners"},
    liquidity: {amount: pct(5000000), desc: "Liquidity"},
    airdrop: {amount: pct(5000000), desc: "Airdrop"}
  };

  // Helper: deploy VestingWallet for allocations that need vesting:
  const VestingWallet = await ethers.getContractFactory("@openzeppelin/contracts/finance/VestingWallet.sol:VestingWallet");

  // 1) DAO treasury: transfer to multisig (Gnosis Safe address)
  const gnosisSafe = process.env.GNOSIS_SAFE_ADDRESS; // set this in .env
  if (!gnosisSafe) throw new Error("Set GNOSIS_SAFE_ADDRESS in .env");
  await mind.transfer(gnosisSafe, allocations.daoTreasury.amount);
  console.log("DAO Treasury funded:", allocations.daoTreasury.amount.toString());

  // 2) Student rewards: leave on deployer or a rewards contract (we'll transfer to a reward contract address later)
  const rewardsPoolAddr = process.env.REWARDS_POOL_ADDRESS || deployer.address;
  await mind.transfer(rewardsPoolAddr, allocations.studentRewards.amount);
  console.log("Student Rewards allocated");

  // 3) Core team: vesting 4 years with 1-year cliff (setup VestingWallet)
  const now = Math.floor(Date.now() / 1000);
  const coreVestingStart = now + 60; // now + 1 minute (adjust to real start)
  const coreVestingDuration = 4 * 365 * 24 * 60 * 60; // ~4 years in seconds
  const coreVesting = await VestingWallet.deploy(deployer.address, coreVestingStart, coreVestingDuration);
  await coreVesting.deployed();
  await mind.transfer(coreVesting.address, allocations.coreTeam.amount);
  console.log("Core team vesting deployed at:", coreVesting.address);

  // 4) Educator Grants: linear emission, transfer to educator grants contract or Gnosis safe
  await mind.transfer(gnosisSafe, allocations.educatorGrants.amount);

  // 5) Strategic Partners: deploy 12-month linear vesting (example)
  const strategicVestingStart = now + 60;
  const strategicDuration = 365 * 24 * 60 * 60; // 1 year
  const strategicVesting = await VestingWallet.deploy(deployer.address, strategicVestingStart, strategicDuration);
  await strategicVesting.deployed();
  await mind.transfer(strategicVesting.address, allocations.strategic.amount);
  console.log("Strategic vesting at:", strategicVesting.address);

  // 6) Liquidity + Airdrop
  // Liquidity to deployer temporarily
  await mind.transfer(deployer.address, allocations.liquidity.amount);
  await mind.transfer(deployer.address, allocations.airdrop.amount);

  console.log("Allocation complete. Check balances.");
}

main().catch(err => { console.error(err); process.exit(1); });