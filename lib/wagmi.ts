import { defineChain, http } from "viem";
import { createConfig, injected } from "wagmi";

const chainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID ?? 10143);
const rpcUrl =
  process.env.NEXT_PUBLIC_MONAD_RPC_URL ?? "https://testnet-rpc.monad.xyz";
const explorerUrl =
  process.env.NEXT_PUBLIC_MONAD_EXPLORER_URL ??
  "https://testnet.monadexplorer.com";

export const monadTestnet = defineChain({
  id: chainId,
  name: "Monad Testnet",
  nativeCurrency: {
    name: "MON",
    symbol: "MON",
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [rpcUrl],
    },
  },
  blockExplorers: {
    default: {
      name: "Monad Explorer",
      url: explorerUrl,
    },
  },
});

export const wagmiConfig = createConfig({
  chains: [monadTestnet],
  connectors: [
    injected({
      shimDisconnect: true,
      target: "metaMask",
    }),
    injected({
      shimDisconnect: true,
    }),
  ],
  ssr: true,
  transports: {
    [monadTestnet.id]: http(rpcUrl),
  },
});
