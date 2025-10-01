const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VotingSystem", function () {
  let VotingSystem;
  let votingSystem;
  let owner;
  let addr1;
  let addr2;
  let addr3;

  beforeEach(async function () {
    // Get the ContractFactory and Signers here.
    VotingSystem = await ethers.getContractFactory("VotingSystem");
    [owner, addr1, addr2, addr3] = await ethers.getSigners();

    // Deploy a new VotingSystem contract for each test
    votingSystem = await VotingSystem.deploy();
    await votingSystem.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await votingSystem.owner()).to.equal(owner.address);
    });

    it("Should start with zero polls", async function () {
      expect(await votingSystem.getTotalPolls()).to.equal(0);
    });
  });

  describe("Poll Creation", function () {
    it("Should create a poll successfully", async function () {
      const title = "Test Poll";
      const description = "This is a test poll";
      const options = ["Option 1", "Option 2", "Option 3"];
      const duration = 3600; // 1 hour

      const tx = await votingSystem.createPoll(title, description, options, duration, 0, [], false); // GENERAL category, no tags, public
      const receipt = await tx.wait();
      const block = await ethers.provider.getBlock(receipt.blockNumber);
      
      await expect(tx)
        .to.emit(votingSystem, "PollCreated")
        .withArgs(1, owner.address, title, block.timestamp, block.timestamp + duration * 60, 0, []);

      expect(await votingSystem.getTotalPolls()).to.equal(1);
    });

    it("Should fail to create poll with empty title", async function () {
      const title = "";
      const description = "This is a test poll";
      const options = ["Option 1", "Option 2"];
      const duration = 3600;

      await expect(votingSystem.createPoll(title, description, options, duration, 0, [], false))
        .to.be.revertedWith("Title cannot be empty");
    });

    it("Should fail to create poll with less than 2 options", async function () {
      const title = "Test Poll";
      const description = "This is a test poll";
      const options = ["Option 1"];
      const duration = 3600;

      await expect(votingSystem.createPoll(title, description, options, duration, 0, [], false))
        .to.be.revertedWith("Must have at least 2 options");
    });

    it("Should fail to create poll with more than 10 options", async function () {
      const title = "Test Poll";
      const description = "This is a test poll";
      const options = Array.from({ length: 11 }, (_, i) => `Option ${i + 1}`);
      const duration = 3600;

      await expect(votingSystem.createPoll(title, description, options, duration, 0, [], false))
        .to.be.revertedWith("Cannot have more than 10 options");
    });
  });

  describe("Voting", function () {
    beforeEach(async function () {
      // Create a test poll
      const title = "Test Poll";
      const description = "This is a test poll";
      const options = ["Option 1", "Option 2", "Option 3"];
      const duration = 3600;

      await votingSystem.createPoll(title, description, options, duration, 0, [], false);
    });

    it("Should allow voting on active poll", async function () {
      await expect(votingSystem.connect(addr1).vote(1, 0))
        .to.emit(votingSystem, "VoteCast")
        .withArgs(1, addr1.address, 0);

      expect(await votingSystem.hasUserVoted(1, addr1.address)).to.be.true;
      expect(await votingSystem.getUserVoteChoice(1, addr1.address)).to.equal(0);
    });

    it("Should prevent double voting", async function () {
      await votingSystem.connect(addr1).vote(1, 0);

      await expect(votingSystem.connect(addr1).vote(1, 1))
        .to.be.revertedWith("You have already voted");
    });

    it("Should fail voting on non-existent poll", async function () {
      await expect(votingSystem.connect(addr1).vote(999, 0))
        .to.be.revertedWith("Poll does not exist");
    });

    it("Should fail voting with invalid option index", async function () {
      await expect(votingSystem.connect(addr1).vote(1, 5))
        .to.be.revertedWith("Invalid option index");
    });

    it("Should update vote counts correctly", async function () {
      await votingSystem.connect(addr1).vote(1, 0);
      await votingSystem.connect(addr2).vote(1, 1);
      await votingSystem.connect(addr3).vote(1, 0);

      const poll = await votingSystem.getPoll(1);
      expect(poll.votes[0]).to.equal(2);
      expect(poll.votes[1]).to.equal(1);
      expect(poll.votes[2]).to.equal(0);
      expect(poll.totalVotes).to.equal(3);
    });
  });

  describe("Poll Management", function () {
    beforeEach(async function () {
      const title = "Test Poll";
      const description = "This is a test poll";
      const options = ["Option 1", "Option 2"];
      const duration = 3600;

      await votingSystem.createPoll(title, description, options, duration, 0, [], false);
    });

    it("Should allow creator to end poll", async function () {
      await expect(votingSystem.endPoll(1))
        .to.emit(votingSystem, "PollEnded")
        .withArgs(1);

      const poll = await votingSystem.getPoll(1);
      expect(poll.isActive).to.be.false;
    });

    it("Should allow owner to end poll", async function () {
      await expect(votingSystem.connect(owner).endPoll(1))
        .to.emit(votingSystem, "PollEnded")
        .withArgs(1);
    });

    it("Should prevent non-creator/non-owner from ending poll", async function () {
      await expect(votingSystem.connect(addr1).endPoll(1))
        .to.be.revertedWith("Only creator or owner can end poll");
    });

    it("Should prevent voting on ended poll", async function () {
      await votingSystem.endPoll(1);

      await expect(votingSystem.connect(addr1).vote(1, 0))
        .to.be.revertedWith("Poll is not active");
    });
  });

  describe("Poll Queries", function () {
    beforeEach(async function () {
      // Create multiple polls
      await votingSystem.createPoll("Poll 1", "Description 1", ["A", "B"], 3600, 0, [], false);
      await votingSystem.createPoll("Poll 2", "Description 2", ["X", "Y"], 3600, 1, ["tech"], false); // TECHNOLOGY category with tag
      await votingSystem.connect(addr1).createPoll("Poll 3", "Description 3", ["1", "2"], 3600, 2, ["politics"], false); // POLITICS category
    });

    it("Should return correct poll information", async function () {
      const poll = await votingSystem.getPoll(1);
      expect(poll.title).to.equal("Poll 1");
      expect(poll.description).to.equal("Description 1");
      expect(poll.options).to.deep.equal(["A", "B"]);
      expect(poll.creator).to.equal(owner.address);
    });

    it("Should return user's created polls", async function () {
      const ownerPolls = await votingSystem.getUserPolls(owner.address);
      const addr1Polls = await votingSystem.getUserPolls(addr1.address);

      expect(ownerPolls).to.deep.equal([1, 2]);
      expect(addr1Polls).to.deep.equal([3]);
    });

    it("Should return user's voted polls", async function () {
      await votingSystem.connect(addr1).vote(1, 0);
      await votingSystem.connect(addr1).vote(2, 1);

      const addr1Votes = await votingSystem.getUserVotes(addr1.address);
      expect(addr1Votes).to.deep.equal([1, 2]);
    });

    it("Should return active polls", async function () {
      await votingSystem.endPoll(2);

      const activePolls = await votingSystem.getActivePolls();
      expect(activePolls).to.deep.equal([1, 3]);
    });
  });

  // Helper function to get current block timestamp
  async function getBlockTimestamp() {
    const block = await ethers.provider.getBlock("latest");
    return block.timestamp;
  }
});