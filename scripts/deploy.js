const { ethers } = require("hardhat");

async function main() {
  const [deployer, client, contractor] = await ethers.getSigners();
  const amount = ethers.parseUnits("1000", 18);

  const MockToken = await ethers.getContractFactory("MockToken");
  const token = await MockToken.deploy(client.address, amount * 10n);
  await token.waitForDeployment();

  const MilestoneEscrow = await ethers.getContractFactory("MilestoneEscrow");
  const escrow = await MilestoneEscrow.deploy(
    await token.getAddress(),
    client.address,
    contractor.address,
    amount
  );
  await escrow.waitForDeployment();

  console.log("Deployer:", deployer.address);
  console.log("Client:", client.address);
  console.log("Contractor:", contractor.address);
  console.log("MockToken:", await token.getAddress());
  console.log("MilestoneEscrow:", await escrow.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
