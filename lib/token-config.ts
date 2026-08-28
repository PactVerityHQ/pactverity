export const TOKEN_CONFIG = {
  name: "PactVerity",
  symbol: "PVTY",
  network: "Solana mainnet-beta",
  tokenProgram: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
  decimals: 9,
  totalSupply: "50,000,000",
  totalSupplyRaw: "50000000000000000",
  ownerWallet: "6bEMS52m1Ue4wb3feKx8b8hSnvijracVN2ad1tA5mpck",
  // Immutable legacy seed: changing it would derive a different mint address.
  canonicalMintSeed: "pactlayer-pact-v1",
  canonicalMint: "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML",
  computeUnitLimit: 200_000,
  computeUnitPriceMicroLamports: "10000",
  mainnetMintEnabled: false,
  mainnetMintBlocker:
    "PVTY is already finalized at its canonical mint. No further minting is permitted; market swaps use independent DEX liquidity.",
  metadataUri:
    "https://pactverity.com/token/metadata.json?v=20260828",
  mint: "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML",
  purchase: {
    state: "independent_dex_gateway_live",
    quoteAsset: "SOL",
    referenceUsdPrice: "market quote",
    mechanism: "Independent Jupiter or Raydium liquidity route",
  },
} as const;

export type TokenConfig = typeof TOKEN_CONFIG;
