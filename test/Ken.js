const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture, time } = require("@nomicfoundation/hardhat-network-helpers");

const Status = {
  Pending: 0n,
  Confirmed: 1n,
  Failed: 2n,
};

async function deployKenFixture() {
  const [creator, witness, otherCreator, otherWitness, stranger] =
    await ethers.getSigners();
  const Ken = await ethers.getContractFactory("Ken");
  const ken = await Ken.deploy();
  await ken.waitForDeployment();

  return { ken, creator, witness, otherCreator, otherWitness, stranger };
}

async function futureDeadline(secondsFromNow = 86_400) {
  return (await time.latest()) + secondsFromNow;
}

describe("Ken", function () {
  it("creates a commitment and lets the witness confirm it", async function () {
    const { ken, creator, witness } = await loadFixture(deployKenFixture);
    const stake = ethers.parseEther("1");
    const deadline = await futureDeadline();

    await expect(
      ken
        .connect(creator)
        .createCommitment("Finish the landing page", deadline, witness.address, {
          value: stake,
        }),
    )
      .to.emit(ken, "CommitmentCreated")
      .withArgs(1, creator.address, witness.address, stake, deadline, "Finish the landing page");

    await expect(ken.connect(witness).confirmComplete(1)).to.changeEtherBalances(
      [ken, creator],
      [-stake, stake],
    );

    const commitment = await ken.getCommitment(1);
    expect(commitment.status).to.equal(Status.Confirmed);
    expect(commitment.stake).to.equal(0n);
    expect(await ken.eligibleStake(creator.address)).to.equal(stake);
    expect(await ken.totalCommitments()).to.equal(1n);
    expect(await ken.totalStaked()).to.equal(stake);
  });

  it("routes a rejected commitment stake into the pool", async function () {
    const { ken, creator, witness } = await loadFixture(deployKenFixture);
    const stake = ethers.parseEther("1.25");
    const deadline = await futureDeadline();

    await ken
      .connect(creator)
      .createCommitment("Submit the proposal", deadline, witness.address, {
        value: stake,
      });

    await expect(ken.connect(witness).markFailed(1))
      .to.emit(ken, "CommitmentFailed")
      .withArgs(1, creator.address, witness.address, stake);

    const commitment = await ken.getCommitment(1);
    expect(commitment.status).to.equal(Status.Failed);
    expect(commitment.stake).to.equal(0n);
    expect(await ken.currentEpochPool()).to.equal(stake);
    expect(await ethers.provider.getBalance(await ken.getAddress())).to.equal(stake);
  });

  it("lets anyone settle a pending commitment after the deadline", async function () {
    const { ken, creator, witness, stranger } = await loadFixture(deployKenFixture);
    const stake = ethers.parseEther("0.75");
    const deadline = await futureDeadline(60);

    await ken
      .connect(creator)
      .createCommitment("Finish DSA set", deadline, witness.address, {
        value: stake,
      });

    await expect(ken.connect(stranger).settleTimeout(1)).to.be.revertedWithCustomError(
      ken,
      "DeadlineNotPassed",
    );

    await time.increaseTo(deadline + 1);

    await expect(ken.connect(stranger).settleTimeout(1))
      .to.emit(ken, "CommitmentSettled")
      .withArgs(1, creator.address, stake);

    const commitment = await ken.getCommitment(1);
    expect(commitment.status).to.equal(Status.Failed);
    expect(await ken.currentEpochPool()).to.equal(stake);
  });

  it("blocks non-witness callers from confirming or rejecting", async function () {
    const { ken, creator, witness, stranger } = await loadFixture(deployKenFixture);
    const deadline = await futureDeadline();

    await ken
      .connect(creator)
      .createCommitment("Record demo video", deadline, witness.address, {
        value: ethers.parseEther("1"),
      });

    await expect(ken.connect(stranger).confirmComplete(1)).to.be.revertedWithCustomError(
      ken,
      "OnlyWitness",
    );
    await expect(ken.connect(stranger).markFailed(1)).to.be.revertedWithCustomError(
      ken,
      "OnlyWitness",
    );
  });

  it("prevents claims when the wallet has no eligible reward", async function () {
    const { ken, stranger } = await loadFixture(deployKenFixture);

    await expect(ken.connect(stranger).claimPoolShare(0)).to.be.revertedWithCustomError(
      ken,
      "NothingToClaim",
    );
  });

  it("pays pool rewards to successful stakers and prevents immediate double-claim", async function () {
    const { ken, creator, witness, otherCreator, otherWitness } =
      await loadFixture(deployKenFixture);
    const failedStake = ethers.parseEther("1");
    const successfulStake = ethers.parseEther("2");

    await ken
      .connect(creator)
      .createCommitment("Missed goal", await futureDeadline(), witness.address, {
        value: failedStake,
      });
    await ken.connect(witness).markFailed(1);

    await ken
      .connect(otherCreator)
      .createCommitment("Kept goal", await futureDeadline(), otherWitness.address, {
        value: successfulStake,
      });
    await ken.connect(otherWitness).confirmComplete(2);

    expect(await ken.claimablePoolShare(otherCreator.address)).to.equal(failedStake);

    await expect(ken.connect(otherCreator).claimPoolShare(0)).to.changeEtherBalances(
      [ken, otherCreator],
      [-failedStake, failedStake],
    );

    expect(await ken.currentEpochPool()).to.equal(0n);
    await expect(ken.connect(otherCreator).claimPoolShare(0)).to.be.revertedWithCustomError(
      ken,
      "NothingToClaim",
    );
  });

  it("rejects invalid commitment creation inputs", async function () {
    const { ken, creator, witness } = await loadFixture(deployKenFixture);
    const deadline = await futureDeadline();

    await expect(
      ken.connect(creator).createCommitment("", deadline, witness.address, {
        value: ethers.parseEther("1"),
      }),
    ).to.be.revertedWithCustomError(ken, "EmptyDescription");

    await expect(
      ken.connect(creator).createCommitment("Zero stake", deadline, witness.address),
    ).to.be.revertedWithCustomError(ken, "InvalidStake");

    await expect(
      ken.connect(creator).createCommitment("Past deadline", await time.latest(), witness.address, {
        value: ethers.parseEther("1"),
      }),
    ).to.be.revertedWithCustomError(ken, "InvalidDeadline");

    await expect(
      ken.connect(creator).createCommitment("Self witness", deadline, creator.address, {
        value: ethers.parseEther("1"),
      }),
    ).to.be.revertedWithCustomError(ken, "InvalidWitness");
  });
});

