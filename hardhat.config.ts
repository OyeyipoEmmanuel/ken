import { config as loadEnv } from "dotenv";
import "@nomicfoundation/hardhat-toolbox";
import type { HardhatUserConfig } from "hardhat/config";

loadEnv({ path: ".env.local" });
loadEnv();

const privateKey = process.env.PRIVATE_KEY?.trim() || "";
const etherscanApiKey = process.env.ETHERSCAN_API_KEY?.trim() || "";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
      metadata: {
        bytecodeHash: "ipfs",
      },
    },
  },
  networks: {
    monadTestnet: {
      url: process.env.NEXT_PUBLIC_MONAD_RPC_URL || "",
      chainId: Number(process.env.NEXT_PUBLIC_CHAIN_ID || 10143),
      accounts: privateKey ? [privateKey] : [],
    },
  },
  sourcify: {
    enabled: true,
    apiUrl: "https://sourcify-api-monad.blockvision.org",
    browserUrl: "https://monadvision.com",
  },
  etherscan: {
    enabled: true,
    apiKey: {
      monadTestnet: etherscanApiKey,
    },
    customChains: [
      {
        network: "monadTestnet",
        chainId: 10143,
        urls: {
          apiURL: "https://api.etherscan.io/v2/api?chainid=10143",
          browserURL: "https://testnet.monadscan.com",
        },
      },
    ],
  },
};

export default config;
