# Ken

Put your money where your word is.

Ken is an onchain commitment device for Monad. A user stakes MON on a goal with a deadline and nominates a witness. The witness confirms or rejects completion onchain. Successful commitments return the stake, while failed or timed-out commitments fund a redemption pool for people who kept their word.

## Deployed Contract

- Network: Monad Testnet
- Contract: `0xbe2959F53e74D6fBd87f18F8D5D45B32cf0d4099`
- Deployment tx: `0x09d86490e3fce821ebc25e1740fc777697be9ba7f6de37a177e7ec844c370a2e`
- Explorer: `https://testnet.monadexplorer.com/address/0xbe2959F53e74D6fBd87f18F8D5D45B32cf0d4099`
- Sourcify full match: `https://monadvision.com/contracts/full_match/10143/0xbe2959F53e74D6fBd87f18F8D5D45B32cf0d4099/`

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- wagmi, viem, TanStack Query for wallet and contract interaction
- Solidity contracts developed with Hardhat
- Monad testnet

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.local.example .env.local
```

3. Fill in `.env.local`:

```bash
NEXT_PUBLIC_MONAD_RPC_URL=https://testnet-rpc.monad.xyz
NEXT_PUBLIC_CONTRACT_ADDRESS=0xbe2959F53e74D6fBd87f18F8D5D45B32cf0d4099
NEXT_PUBLIC_CHAIN_ID=10143
NEXT_PUBLIC_MONAD_EXPLORER_URL=https://testnet.monadexplorer.com
PRIVATE_KEY=
ETHERSCAN_API_KEY=
```

`PRIVATE_KEY` is only needed for deploying contracts. `ETHERSCAN_API_KEY` is only needed for Monadscan/Etherscan-style verification. Do not commit `.env.local`.

4. Run the app:

```bash
npm run dev
```

5. Compile contracts:

```bash
npm run compile
```

6. Run contract tests:

```bash
npm run test:contracts
```

## Deploying

Use a Monad testnet-funded deployer account in `.env.local`:

```bash
npm run deploy:monad
```

After deployment, update `NEXT_PUBLIC_CONTRACT_ADDRESS` and restart `npm run dev`.

## Verifying

The deployed Ken contract is already Sourcify verified on MonadVision. For a new deployment, run:

```bash
npm run verify:monad -- <contract-address>
```

Sourcify verification can succeed without an Etherscan API key. Monadscan/Etherscan-style verification needs `ETHERSCAN_API_KEY` in `.env.local`.

## Demo Flow

1. Connect creator wallet.
2. Open `/create` and create a commitment with MON stake, deadline, and witness address.
3. Copy the witness link from the success panel.
4. Open the witness link with the nominated witness wallet.
5. Confirm completion to refund the creator, or reject to send the stake to the redemption pool.
6. Open `/dashboard` to see commitments for the connected wallet.
7. Open `/pool` to view the current pool and claim a share if the connected wallet is eligible.

## Project Shape

- `app/` contains routes for landing, dashboard, create, commitment detail, witness action, and pool claim.
- `components/` contains wallet, layout, commitment, landing, and pool UI.
- `lib/` centralizes wagmi config, contract ABI/address, types, and formatting helpers.
- `contracts/` contains Solidity contracts.
- `test/` contains Hardhat tests.
- `scripts/` contains deployment scripts.

## Notes

- Every write action is a real wallet transaction.
- The app does not show fake success states; tx hashes are shown only after wallet submission.
- Dashboard reads directly from the contract for hackathon-scale usage. A future production version should use indexed events for large datasets.
