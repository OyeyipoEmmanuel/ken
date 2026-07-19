// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Ken {
    enum Status {
        Pending,
        Confirmed,
        Failed
    }

    struct Commitment {
        address creator;
        address witness;
        uint256 stake;
        uint256 deadline;
        string description;
        Status status;
    }

    uint256 private constant REWARD_SCALE = 1e27;

    uint256 public nextCommitmentId = 1;
    uint256 public totalCommitments;
    uint256 public totalStaked;
    uint256 public totalEligibleStake;
    uint256 public rewardPerEligibleStake;
    uint256 public undistributedPool;

    mapping(uint256 id => Commitment commitment) public commitments;
    mapping(address account => uint256 stake) public eligibleStake;
    mapping(address account => uint256 rewardDebt) public rewardDebt;
    mapping(address account => uint256 rewardsAccrued) public rewardsAccrued;

    uint256 private poolBalance;

    event CommitmentCreated(
        uint256 indexed id,
        address indexed creator,
        address indexed witness,
        uint256 stake,
        uint256 deadline,
        string description
    );
    event CommitmentConfirmed(uint256 indexed id, address indexed creator, address indexed witness, uint256 stake);
    event CommitmentFailed(uint256 indexed id, address indexed creator, address indexed witness, uint256 stake);
    event CommitmentSettled(uint256 indexed id, address indexed creator, uint256 stake);
    event PoolClaimed(address indexed account, uint256 indexed epochId, uint256 amount);

    error EmptyDescription();
    error InvalidDeadline();
    error InvalidStake();
    error InvalidWitness();
    error CommitmentNotFound();
    error CommitmentNotPending();
    error DeadlinePassed();
    error DeadlineNotPassed();
    error OnlyWitness();
    error NothingToClaim();
    error TransferFailed();

    function createCommitment(
        string calldata description,
        uint256 deadline,
        address witness
    ) external payable returns (uint256 id) {
        if (bytes(description).length == 0) revert EmptyDescription();
        if (msg.value == 0) revert InvalidStake();
        if (deadline <= block.timestamp) revert InvalidDeadline();
        if (witness == address(0) || witness == msg.sender) revert InvalidWitness();

        id = nextCommitmentId++;
        commitments[id] = Commitment({
            creator: msg.sender,
            witness: witness,
            stake: msg.value,
            deadline: deadline,
            description: description,
            status: Status.Pending
        });

        totalCommitments += 1;
        totalStaked += msg.value;

        emit CommitmentCreated(id, msg.sender, witness, msg.value, deadline, description);
    }

    function confirmComplete(uint256 id) external {
        Commitment storage commitment = _pendingCommitment(id);
        if (msg.sender != commitment.witness) revert OnlyWitness();
        if (block.timestamp > commitment.deadline) revert DeadlinePassed();

        commitment.status = Status.Confirmed;
        _addEligibleStake(commitment.creator, commitment.stake);

        uint256 stake = commitment.stake;
        commitment.stake = 0;

        emit CommitmentConfirmed(id, commitment.creator, msg.sender, stake);
        _sendValue(commitment.creator, stake);
    }

    function markFailed(uint256 id) external {
        Commitment storage commitment = _pendingCommitment(id);
        if (msg.sender != commitment.witness) revert OnlyWitness();

        commitment.status = Status.Failed;
        uint256 stake = commitment.stake;
        commitment.stake = 0;

        _fundPool(stake);

        emit CommitmentFailed(id, commitment.creator, msg.sender, stake);
    }

    function settleTimeout(uint256 id) external {
        Commitment storage commitment = _pendingCommitment(id);
        if (block.timestamp <= commitment.deadline) revert DeadlineNotPassed();

        commitment.status = Status.Failed;
        uint256 stake = commitment.stake;
        commitment.stake = 0;

        _fundPool(stake);

        emit CommitmentSettled(id, commitment.creator, stake);
    }

    function claimPoolShare(uint256 epochId) external {
        _syncRewards(msg.sender);

        uint256 amount = rewardsAccrued[msg.sender];
        if (amount == 0) revert NothingToClaim();

        rewardsAccrued[msg.sender] = 0;
        poolBalance -= amount;

        emit PoolClaimed(msg.sender, epochId, amount);
        _sendValue(msg.sender, amount);
    }

    function currentEpochPool() external view returns (uint256) {
        return poolBalance;
    }

    function claimablePoolShare(address account) external view returns (uint256) {
        return rewardsAccrued[account] + _pendingRewards(account);
    }

    function getCommitment(uint256 id) external view returns (Commitment memory commitment) {
        commitment = commitments[id];
        if (commitment.creator == address(0)) revert CommitmentNotFound();
    }

    function _pendingCommitment(uint256 id) private view returns (Commitment storage commitment) {
        commitment = commitments[id];
        if (commitment.creator == address(0)) revert CommitmentNotFound();
        if (commitment.status != Status.Pending) revert CommitmentNotPending();
    }

    function _fundPool(uint256 amount) private {
        poolBalance += amount;

        if (totalEligibleStake == 0) {
            undistributedPool += amount;
            return;
        }

        rewardPerEligibleStake += (amount * REWARD_SCALE) / totalEligibleStake;
    }

    function _addEligibleStake(address account, uint256 amount) private {
        _syncRewards(account);

        totalEligibleStake += amount;
        eligibleStake[account] += amount;
        rewardDebt[account] = (eligibleStake[account] * rewardPerEligibleStake) / REWARD_SCALE;

        if (undistributedPool > 0) {
            uint256 amountToDistribute = undistributedPool;
            undistributedPool = 0;
            rewardPerEligibleStake += (amountToDistribute * REWARD_SCALE) / totalEligibleStake;
        }
    }

    function _syncRewards(address account) private {
        uint256 pending = _pendingRewards(account);
        if (pending > 0) {
            rewardsAccrued[account] += pending;
        }

        rewardDebt[account] = (eligibleStake[account] * rewardPerEligibleStake) / REWARD_SCALE;
    }

    function _pendingRewards(address account) private view returns (uint256) {
        uint256 accumulated = (eligibleStake[account] * rewardPerEligibleStake) / REWARD_SCALE;
        uint256 debt = rewardDebt[account];

        if (accumulated <= debt) {
            return 0;
        }

        return accumulated - debt;
    }

    function _sendValue(address recipient, uint256 amount) private {
        (bool success, ) = payable(recipient).call{value: amount}("");
        if (!success) revert TransferFailed();
    }
}
