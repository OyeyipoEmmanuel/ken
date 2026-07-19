import { zeroAddress } from "viem";

export const kenContractAddress = (
  process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || zeroAddress
) as `0x${string}`;

export const monadExplorerUrl = (
  process.env.NEXT_PUBLIC_MONAD_EXPLORER_URL || "https://testnet.monadexplorer.com"
).replace(/\/$/, "");

export const isKenContractConfigured = kenContractAddress !== zeroAddress;

export function getExplorerTxUrl(hash: `0x${string}`) {
  return `${monadExplorerUrl}/tx/${hash}`;
}

export const kenAbi = [
  {
    type: "function",
    name: "createCommitment",
    stateMutability: "payable",
    inputs: [
      { name: "description", type: "string" },
      { name: "deadline", type: "uint256" },
      { name: "witness", type: "address" },
    ],
    outputs: [{ name: "id", type: "uint256" }],
  },
  {
    type: "function",
    name: "confirmComplete",
    stateMutability: "nonpayable",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "markFailed",
    stateMutability: "nonpayable",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "settleTimeout",
    stateMutability: "nonpayable",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "claimPoolShare",
    stateMutability: "nonpayable",
    inputs: [{ name: "epochId", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "currentEpochPool",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "claimablePoolShare",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "getCommitment",
    stateMutability: "view",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [
      {
        name: "commitment",
        type: "tuple",
        components: [
          { name: "creator", type: "address" },
          { name: "witness", type: "address" },
          { name: "stake", type: "uint256" },
          { name: "deadline", type: "uint256" },
          { name: "description", type: "string" },
          { name: "status", type: "uint8" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "commitments",
    stateMutability: "view",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [
      { name: "creator", type: "address" },
      { name: "witness", type: "address" },
      { name: "stake", type: "uint256" },
      { name: "deadline", type: "uint256" },
      { name: "description", type: "string" },
      { name: "status", type: "uint8" },
    ],
  },
  {
    type: "function",
    name: "eligibleStake",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "nextCommitmentId",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "totalCommitments",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "totalStaked",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "event",
    name: "CommitmentCreated",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "creator", type: "address", indexed: true },
      { name: "witness", type: "address", indexed: true },
      { name: "stake", type: "uint256", indexed: false },
      { name: "deadline", type: "uint256", indexed: false },
      { name: "description", type: "string", indexed: false },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "CommitmentConfirmed",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "creator", type: "address", indexed: true },
      { name: "witness", type: "address", indexed: true },
      { name: "stake", type: "uint256", indexed: false },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "CommitmentFailed",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "creator", type: "address", indexed: true },
      { name: "witness", type: "address", indexed: true },
      { name: "stake", type: "uint256", indexed: false },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "CommitmentSettled",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "creator", type: "address", indexed: true },
      { name: "stake", type: "uint256", indexed: false },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "PoolClaimed",
    inputs: [
      { name: "account", type: "address", indexed: true },
      { name: "epochId", type: "uint256", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
    anonymous: false,
  },
] as const;

export const kenContractConfig = {
  address: kenContractAddress,
  abi: kenAbi,
} as const;
