const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

describe("MilestoneEscrow", function () {
  async function deployFixture() {
    const [deployer, client, contractor, outsider] = await ethers.getSigners();
    const amount = ethers.parseUnits("1000", 18);

    const MockToken = await ethers.getContractFactory("MockToken");
    const token = await MockToken.deploy(client.address, amount * 10n);

    const MilestoneEscrow = await ethers.getContractFactory("MilestoneEscrow");
    const escrow = await MilestoneEscrow.deploy(
      await token.getAddress(),
      client.address,
      contractor.address,
      amount
    );

    return { client, contractor, outsider, token, escrow, amount };
  }

  async function fundedFixture() {
    const fixture = await deployFixture();
    const { client, token, escrow, amount } = fixture;
    await token.connect(client).approve(await escrow.getAddress(), amount);
    await escrow.connect(client).fund();
    return fixture;
  }

  it("funds the agreed amount and emits an event", async function () {
    const { client, token, escrow, amount } = await deployFixture();
    await token.connect(client).approve(await escrow.getAddress(), amount);

    await expect(escrow.connect(client).fund())
      .to.emit(escrow, "Funded")
      .withArgs(client.address, amount);

    expect(await token.balanceOf(await escrow.getAddress())).to.equal(amount);
    expect(await escrow.state()).to.equal(1);
  });

  it("releases payment only after the contractor marks delivery", async function () {
    const { client, contractor, token, escrow, amount } = await fundedFixture();

    await expect(escrow.connect(client).approveAndRelease())
      .to.be.revertedWithCustomError(escrow, "InvalidState")
      .withArgs(2, 1);

    await expect(escrow.connect(contractor).markDelivered())
      .to.emit(escrow, "DeliveryMarked")
      .withArgs(contractor.address);

    await expect(escrow.connect(client).approveAndRelease())
      .to.emit(escrow, "PaymentReleased")
      .withArgs(contractor.address, amount);

    expect(await token.balanceOf(contractor.address)).to.equal(amount);
    expect(await escrow.state()).to.equal(3);
  });

  it("allows the client to cancel and receive a refund before delivery", async function () {
    const { client, token, escrow, amount } = await fundedFixture();
    const balanceBefore = await token.balanceOf(client.address);

    await expect(escrow.connect(client).cancel())
      .to.emit(escrow, "Cancelled")
      .withArgs(client.address, amount);

    expect(await token.balanceOf(client.address)).to.equal(balanceBefore + amount);
    expect(await escrow.state()).to.equal(4);
  });

  it("rejects unauthorized state transitions", async function () {
    const { client, contractor, outsider, token, escrow, amount } = await deployFixture();
    await token.connect(client).approve(await escrow.getAddress(), amount);

    await expect(escrow.connect(outsider).fund()).to.be.revertedWithCustomError(
      escrow,
      "Unauthorized"
    );

    await escrow.connect(client).fund();

    await expect(escrow.connect(client).markDelivered()).to.be.revertedWithCustomError(
      escrow,
      "Unauthorized"
    );

    await expect(escrow.connect(contractor).cancel()).to.be.revertedWithCustomError(
      escrow,
      "Unauthorized"
    );
  });

  it("prevents cancellation after delivery is marked", async function () {
    const { client, contractor, escrow } = await fundedFixture();
    await escrow.connect(contractor).markDelivered();

    await expect(escrow.connect(client).cancel())
      .to.be.revertedWithCustomError(escrow, "InvalidState")
      .withArgs(1, 2);
  });
});
