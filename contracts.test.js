const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MindToken + SoulboundID", function () {
  let Mind, Soulbound, owner, addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();

    // Deploy MindToken (no args)
    const MindToken = await ethers.getContractFactory("MindToken");
    Mind = await MindToken.deploy();
    await Mind.waitForDeployment();

    // Deploy SoulboundID (needs 1 arg: initialOwner)
    const SoulboundID = await ethers.getContractFactory("SoulboundID");
    Soulbound = await SoulboundID.deploy([owner.address]); // ✅ wrap arg in []
    await Soulbound.waitForDeployment();
  });

  it("Should mint initial supply to owner", async function () {
    const balance = await Mind.balanceOf(owner.address);
    expect(balance).to.be.gt(0);
  });

  it("Should mint a SoulboundID NFT", async function () {
    await Soulbound.mint(addr1.address);
    expect(await Soulbound.ownerOf(1)).to.equal(addr1.address);
  });
});
