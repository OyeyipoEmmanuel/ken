import hre from "hardhat";

const { ethers } = hre;

async function main() {
  const [deployer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);

  console.log(`Deploying Ken from ${deployer.address}`);
  console.log(`Deployer balance: ${ethers.formatEther(balance)} MON`);

  const Ken = await ethers.getContractFactory("Ken");
  const ken = await Ken.deploy();
  await ken.waitForDeployment();

  const address = await ken.getAddress();
  const tx = ken.deploymentTransaction();

  console.log(`Ken deployed to: ${address}`);
  if (tx) {
    console.log(`Deployment tx: ${tx.hash}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
