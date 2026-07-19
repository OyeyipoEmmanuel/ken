# Ken — Product Requirements Document

**Tagline:** Put your money where your word is.

**Hackathon:** BuildAnything · Spark (Monad) — submissions close Jul 19, 11:59 PM UTC
**Author:** Emmanuel
**Status:** Draft v1

---

## 1. Problem

People say they'll do things — finish a project, hit the gym, submit an application, ship a feature — and then quietly don't, because there's no real cost to failing. Todo apps and habit trackers have zero teeth: checking a box is free, so skipping it is free too. Self-discipline apps that rely on self-reporting are gameable — you're both the judge and the defendant.

Personal version of this: I commit to things constantly (client deadlines, DSA grind, ship dates) and the only enforcement mechanism is my own guilt, which is an unreliable API.

## 2. Solution

**Ken** is an onchain commitment device. You stake MON on a goal with a deadline and a **witness** — a real person you choose, not an algorithm — who has to confirm onchain whether you actually did the thing. If they confirm: you get your stake back. If they don't confirm by the deadline, or they reject: your stake is forfeited to a **redemption pool** that pays out to people who *did* keep their word that cycle.

This makes the smart contract the actual enforcement layer, not a UI decoration. Money moves based on a real onchain action taken by a real second party. There's no self-reporting, no oracle needed, and no fake "success" toast — the witness step is unskippable and visible onchain.

**Why a witness instead of an oracle/AI verifier:** verifying "did you go to the gym" or "did you finish the report" onchain without a trusted human is either impossible or requires infrastructure way outside hackathon scope. A witness is the honest, buildable version of accountability — and it mirrors how commitment actually works in real life (you tell a friend so you can't quietly back out).

## 3. Target user

Anyone with a goal and a deadline and someone in their life who'd be willing to hold them to it. Framed for the demo around freelancers/students (my own use case: shipping client milestones, DSA practice, job applications) but genuinely general-purpose — gym, writing, quitting something, whatever.

## 4. Core user flows

### Flow A — Create a commitment
1. Connect wallet
2. Fill: title, description, stake amount (MON), deadline (date/time), witness wallet address (or ENS-style handle if we add lookup)
3. Confirm transaction → funds locked in contract, commitment created onchain
4. Witness gets a shareable link (and optionally a notification, see §7 stretch)

### Flow B — Witness confirms or rejects
1. Witness opens the link, connects **their** wallet (must match the nominated address)
2. Sees commitment details (what, by when, how much is staked)
3. Two buttons: **Confirm they did it** / **They didn't do it**
4. Confirm → stake released back to creator, onchain event fired
5. Reject → stake sent to redemption pool immediately
6. If witness does nothing and deadline passes → anyone can call a public "settle" function that routes the stake to the pool (prevents funds getting stuck forever)

### Flow C — Redemption pool
1. Every time a commitment is confirmed successful, the creator becomes eligible for a share of the pool for that cycle (e.g. weekly epoch)
2. Pool balance = sum of forfeited stakes in the current epoch
3. At epoch end (or via manual "claim" per epoch), successful completers can claim a proportional share based on their stake size
4. This turns "failure funds success" into a visible, demoable loop — not just a burn address

### Flow D — Dashboard
1. "My commitments" — active (with countdown), completed (refunded), failed (forfeited)
2. "I'm witnessing" — commitments where I'm the nominated witness, with pending action needed
3. Simple stats: success rate, total staked, total earned from pool

## 5. Non-goals (v1 hackathon scope)

- No AI/oracle-based verification of task completion — witness-only, by design
- No mobile app — responsive web only
- No multi-witness / voting — single witness per commitment
- No fiat on/off-ramp — MON testnet/mainnet only
- No notification infra beyond a shareable link (email/push is stretch, see §7)
- No goal categories/templates beyond free text (stretch)

## 6. Feature list — MVP (must ship)

| # | Feature | Notes |
|---|---|---|
| 1 | Wallet connect | wagmi/viem, Monad testnet + mainnet support |
| 2 | Create commitment (stake, deadline, witness) | Core contract write |
| 3 | Witness confirm/reject UI | Gated to witness address only |
| 4 | Public settle-on-timeout function | Anyone can trigger after deadline if witness inactive |
| 5 | Redemption pool + claim | Forfeits redistribute to successful stakers |
| 6 | Dashboard (mine / witnessing) | Reads from chain + cached metadata |
| 7 | Shareable witness link | `/witness/[commitmentId]` |
| 8 | Contract deployed + verified on Monad testnet (mainnet if time allows) | |

## 7. Stretch features (only after MVP is solid and demoable)

- ENS/Monad-name resolution for witness address input (better UX than pasting hex)
- Social share card auto-generated per commitment ("I staked 5 MON to finish X by Friday")
- Farcaster/X post integration for the "Most viral solution" prize
- Email/webhook nudge to witness near deadline
- Multiple witnesses with majority vote
- Goal templates (DSA streak, gym streak, ship-a-feature) as quick-start presets
- Public leaderboard of highest completion rates

**Discipline rule:** do not touch stretch features until Flow A–D work end-to-end with real testnet transactions. A polished MVP beats five half-built stretch features — this is explicitly what the judges penalize ("Build one real feature instead of five fake ones").

## 8. Smart contract spec

**Language:** Solidity, deployed via Monskills or Foundry/Hardhat per the official Monad deploy guide.

```solidity
struct Commitment {
    address creator;
    address witness;
    uint256 stake;
    uint256 deadline;
    string  description;   // or store hash + keep text in Supabase for gas savings
    Status  status;        // Pending, Confirmed, Failed, Settled
}

enum Status { Pending, Confirmed, Failed }

function createCommitment(string calldata description, uint256 deadline, address witness) external payable returns (uint256 id);

function confirmComplete(uint256 id) external;      // only witness, before/at deadline handling
function markFailed(uint256 id) external;            // only witness, explicit reject
function settleTimeout(uint256 id) external;          // anyone, only if deadline passed & still Pending

function claimPoolShare(uint256 epochId) external;    // successful completers claim proportional share
function currentEpochPool() external view returns (uint256);
```

Design notes:
- Keep `description` short onchain or store only a hash + keep full text off-chain (Supabase) to control gas — decide based on Monad gas costs, likely fine to just store it raw given Monad's low fees, but confirm.
- Epoch length: start simple — one rolling pool, claimable anytime proportionally, avoid overengineering epoch math under time pressure. Only add real epochs if time allows.
- Emit events for every state change (`CommitmentCreated`, `CommitmentConfirmed`, `CommitmentFailed`, `PoolClaimed`) — dashboard reads can lean on these instead of hammering RPC.

## 9. Tech stack

- **Frontend:** Next.js, Tailwind CSS, wagmi + viem for wallet/contract interaction
- **Contract:** Solidity, deployed on Monad testnet (mainnet as stretch if stable before deadline)
- **Off-chain metadata cache (optional):** Supabase — only for display speed (goal text, avatars), never for anything that affects fund movement
- **Deployment:** Vercel for frontend; Monskills-assisted deploy for contract
- **Agent tooling:** Monskills for contract deployment, Impeccable for UI polish/design vocabulary

## 10. UI/identity requirements (anti-"AI slop" checklist)

Per the hackathon's explicit warning, this matters as much as functionality:
- Custom visual identity for "Ken" — not a generic shadcn template look. Needs a distinct color/type identity (pick one strong accent, not five)
- Everything fits in viewport on first load — no scroll-to-discover-the-app
- Real, live data from testnet — no hardcoded "demo commitment" left in place at submission time
- Empty states designed on purpose (new user with zero commitments should still look intentional, not broken)
- No fake "success" toasts — every action must correspond to a real transaction with a real tx hash shown to the user

## 11. Demo script (for the 3-min video)

1. (0:00–0:20) Problem in one line — say it out loud like you'd say it to a friend, not read a slide
2. (0:20–1:00) Create a commitment live — real wallet, real stake, real deadline, real witness address
3. (1:00–1:50) Switch wallet/browser to witness view → confirm it → show stake returned onchain (tx hash visible)
4. (1:50–2:30) Show a second commitment where witness rejects / times out → forfeited stake lands in pool → show a successful staker claiming a pool share
5. (2:30–3:00) Dashboard tour + one sentence on why the witness mechanic matters ("this only works because someone else has to vouch for you onchain")

## 12. Submission checklist (map to hackathon requirements)

- [ ] Name: **Ken**
- [ ] Description (one-liner)
- [ ] Problem statement (from §1)
- [ ] Solution statement (from §2)
- [ ] Project URL (Vercel deploy)
- [ ] GitHub repo (public, with README + setup instructions — no "Mystery Box")
- [ ] Category: Monad Testnet (upgrade to Mainnet only if fully stable in time)
- [ ] Contract address (verified per Monad's verify-smart-contract guide)
- [ ] Demo video (≤3 min, public link)
- [ ] Post URL (social post for viral prize — stretch, §7)
- [ ] Repo has commit history that predates nothing before hackathon start, and reads as real incremental work, not one giant "final v2" commit

## 13. Build timeline (≈3d 20h remaining)

| Time block | Focus |
|---|---|
| Day 1 AM | Contract: write + unit test createCommitment/confirm/reject/settleTimeout locally |
| Day 1 PM | Deploy to Monad testnet, verify, wire up wagmi config |
| Day 2 AM | Frontend: wallet connect, create-commitment flow end-to-end |
| Day 2 PM | Witness flow (confirm/reject/settle) end-to-end |
| Day 3 AM | Dashboard + redemption pool claim flow |
| Day 3 PM | Visual identity pass (kill any template look), empty states, error states |
| Day 4 (buffer) | README, demo video, submission form, mainnet deploy if stable, social post |

## 14. Risks

- **Witness no-show:** mitigated by public `settleTimeout` — funds never get permanently stuck
- **Gas cost of storing text onchain:** verify Monad gas pricing early; fall back to hash+offchain-text if needed
- **Scope creep into stretch features before MVP is solid:** explicitly guarded against in §7
- **Looking like a template:** explicitly guarded against in §10 — budget real time for this, judges call it out by name

---

*End of PRD.*
