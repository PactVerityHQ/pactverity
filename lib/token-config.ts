export const TOKEN_CONFIG = {
  name: "PactLayer",
  symbol: "PACT",
  network: "Solana mainnet-beta",
  tokenProgram: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
  decimals: 9,
  totalSupply: "50,000,000",
  totalSupplyRaw: "50000000000000000",
  ownerWallet: "6bEMS52m1Ue4wb3feKx8b8hSnvijracVN2ad1tA5mpck",
  mainnetMintEnabled: false,
  mainnetMintBlocker:
    "End-to-end Wallet Standard rehearsal on devnet and a production RPC endpoint are still pending.",
  metadataUri:
    "https://pactlayer.satoshishibatoken.chatgpt.site/token/metadata.json",
  mint: null,
  purchase: {
    state: "blocked",
    quoteAsset: "SOL",
    referenceUsdPrice: "$0.01",
    mechanism: "Atomic fixed-rate PACT-for-SOL offer",
  },
} as const;

export type TokenConfig = typeof TOKEN_CONFIG;
