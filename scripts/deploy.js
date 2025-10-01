const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting deployment...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  // Get the contract factory
  const VotingSystem = await ethers.getContractFactory("VotingSystem");
  
  // Deploy the contract
  console.log("Deploying VotingSystem contract...");
  const votingSystem = await VotingSystem.deploy();
  
  // Wait for deployment to complete
  await votingSystem.waitForDeployment();
  
  const contractAddress = await votingSystem.getAddress();
  console.log("VotingSystem deployed to:", contractAddress);
  
  // Save deployment info for frontend
  const deploymentInfo = {
    address: contractAddress,
    deployer: deployer.address,
    network: "localhost",
    chainId: 31337,
    deploymentTime: new Date().toISOString()
  };

  // Create the frontend contracts directory if it doesn't exist
  const contractsDir = path.join(__dirname, "..", "frontend", "src", "contracts");
  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
  }

  // Write deployment info
  fs.writeFileSync(
    path.join(contractsDir, "deployment.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("\n=== Deployment Summary ===");
  console.log("Contract Address:", deploymentInfo.address);
  console.log("Deployer:", deploymentInfo.deployer);
  console.log("Network:", deploymentInfo.network);
  console.log("Chain ID:", deploymentInfo.chainId);
  console.log("Deployment Time:", deploymentInfo.deploymentTime);
  console.log("Deployment info saved to frontend/src/contracts/deployment.json");
  
  // Create sample polls for testing
  console.log("\nCreating sample polls for testing...");

  try {
    await votingSystem.createPoll(
      "Favorite Programming Language",
      "Which programming language do you prefer for web development?",
      ["JavaScript", "Python", "TypeScript", "Go"],
      60, // 1 hour
      1, // TECHNOLOGY category
      ["programming", "web-dev"],
      false // public poll
    );
    console.log("✓ Sample poll 1 created: Favorite Programming Language");

    await votingSystem.createPoll(
      "Best Frontend Framework",
      "What's your favorite frontend framework?",
      ["React", "Vue", "Angular", "Svelte"],
      120, // 2 hours
      1, // TECHNOLOGY category
      ["frontend", "javascript"],
      false // public poll
    );
    console.log("✓ Sample poll 2 created: Best Frontend Framework");

    await votingSystem.createPoll(
      "Preferred Development Environment",
      "Which development environment do you use most?",
      ["VS Code", "IntelliJ", "Vim/Neovim", "Sublime Text"],
      180, // 3 hours
      1, // TECHNOLOGY category
      ["tools", "ide"],
      false // public poll
    );
    console.log("✓ Sample poll 3 created: Preferred Development Environment");

    // Add more diverse polls to showcase categories
    await votingSystem.createPoll(
      "Best Streaming Platform",
      "Which streaming platform do you use most for entertainment?",
      ["Netflix", "Disney+", "Amazon Prime", "YouTube", "Hulu"],
      240, // 4 hours
      3, // ENTERTAINMENT category
      ["streaming", "movies", "tv-shows"],
      false // public poll
    );
    console.log("✓ Sample poll 4 created: Best Streaming Platform");

    await votingSystem.createPoll(
      "Favorite Sport to Watch",
      "What's your favorite sport to watch?",
      ["Football", "Basketball", "Soccer", "Baseball", "Tennis"],
      300, // 5 hours
      4, // SPORTS category
      ["sports", "entertainment"],
      false // public poll
    );
    console.log("✓ Sample poll 5 created: Favorite Sport to Watch");

    await votingSystem.createPoll(
      "Climate Change Priority",
      "What should be the top priority in fighting climate change?",
      ["Renewable Energy", "Carbon Tax", "Electric Vehicles", "Reforestation"],
      480, // 8 hours
      8, // ENVIRONMENT category
      ["climate", "environment", "policy"],
      false // public poll
    );
    console.log("✓ Sample poll 6 created: Climate Change Priority");

    console.log("\n✅ All sample polls created successfully!");
  } catch (error) {
    console.error("❌ Error creating sample polls:", error.message);
  }

  console.log("\n🎉 Deployment completed successfully!");
  console.log("Contract address:", contractAddress);
  console.log("Network: Hardhat Local Network (localhost:8545)");
  console.log("Chain ID: 31337");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });