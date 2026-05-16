import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // 1. Deploy UpLiftNFT
  const UpLiftNFT = await ethers.getContractFactory("UpLiftNFT");
  const nft = await UpLiftNFT.deploy(deployer.address);
  await nft.waitForDeployment();
  const nftAddress = await nft.getAddress();
  console.log("UpLiftNFT deployed to:", nftAddress);

  // 2. Deploy UpLiftProtocol
  const UpLiftProtocol = await ethers.getContractFactory("UpLiftProtocol");
  const protocol = await UpLiftProtocol.deploy(nftAddress);
  await protocol.waitForDeployment();
  const protocolAddress = await protocol.getAddress();
  console.log("UpLiftProtocol deployed to:", protocolAddress);

  // 3. Transfer Ownership of NFT to Protocol
  // This allows the Protocol to call safeMint
  const transferTx = await nft.transferOwnership(protocolAddress);
  await transferTx.wait();
  console.log("Ownership of UpLiftNFT transferred to UpLiftProtocol");

  console.log("\nDeployment complete!");
  console.log("-------------------");
  console.log("NFT Address:", nftAddress);
  console.log("Protocol Address:", protocolAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
