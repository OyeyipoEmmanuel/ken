export type CommitmentStatus = "Pending" | "Confirmed" | "Failed";

export type Commitment = {
  id: bigint;
  creator: `0x${string}`;
  witness: `0x${string}`;
  stake: bigint;
  deadline: bigint;
  description: string;
  status: CommitmentStatus;
};

