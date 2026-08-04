import { getCreateMetadataAccountV3InstructionDataSerializer } from "@metaplex-foundation/mpl-token-metadata";
import {
  AccountRole,
  address,
  assertIsFullySignedTransaction,
  assertIsTransactionWithinSizeLimit,
  blockhash,
  createDecoderThatConsumesEntireByteArray,
  decompileTransactionMessage,
  getAddressEncoder,
  getCompiledTransactionMessageDecoder,
  getTransactionDecoder,
  isSome,
  signature,
  type AccountMeta,
  type Instruction,
} from "@solana/kit";
import {
  getAllocateWithSeedInstructionDataEncoder,
  getAssignWithSeedInstructionDataEncoder,
  getCreateAccountWithSeedInstructionDataEncoder,
  getTransferSolInstructionDataEncoder,
  parseAllocateWithSeedInstruction,
  parseAssignWithSeedInstruction,
  parseCreateAccountWithSeedInstruction,
  parseTransferSolInstruction,
} from "@solana-program/system";
import {
  AuthorityType,
  getInitializeMint2InstructionDataEncoder,
  getMintToCheckedInstructionDataEncoder,
  getSetAuthorityInstructionDataEncoder,
  parseCreateAssociatedTokenIdempotentInstruction,
  parseInitializeMint2Instruction,
  parseMintToCheckedInstruction,
  parseSetAuthorityInstruction,
} from "@solana-program/token";
import { verifyAsync as verifyEd25519Strict } from "@noble/ed25519";
import { TOKEN_CONFIG } from "./token-config.ts";

export type PactRelaySpec = {
  owner: string;
  mint: string;
  treasuryAta: string;
  metadata: string;
  systemProgram: string;
  tokenProgram: string;
  associatedTokenProgram: string;
  metadataProgram: string;
  computeBudgetProgram: string;
  lighthouseProgram: string;
};

export const PACT_RELAY_SPEC: PactRelaySpec = {
  owner: TOKEN_CONFIG.ownerWallet,
  mint: TOKEN_CONFIG.canonicalMint,
  treasuryAta: "B9RmyGL2Q4YdknWbuJTq6RnbVaLzB9gxxEtmETWc4PgD",
  metadata: "7CbxwGgZmvCmbiJ76VLwzzi3DwpLDSWxoWWPg1eJiWLg",
  systemProgram: "11111111111111111111111111111111",
  tokenProgram: TOKEN_CONFIG.tokenProgram,
  associatedTokenProgram: "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
  metadataProgram: "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s",
  computeBudgetProgram: "ComputeBudget111111111111111111111111111111",
  lighthouseProgram: "L2TExMFKdjpN9kozasaurPirfHy9P8sbXoAN1qA3S95",
};

export const OWNER_RPC_METHODS = new Set([
  "getAccountInfo",
  "getBalance",
  "getBlockHeight",
  "getLatestBlockhash",
  "getMinimumBalanceForRentExemption",
  "getSignatureStatuses",
  "isBlockhashValid",
  "sendTransaction",
] as const);

export type OwnerRpcMethod = typeof OWNER_RPC_METHODS extends Set<infer T> ? T : never;

export type OwnerRpcEnvelope = {
  jsonrpc: "2.0";
  id: string | number;
  method: OwnerRpcMethod;
  params: unknown[];
};

export class OwnerRpcInputError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function assertBoundedJson(value: unknown, depth = 0, counter = { nodes: 0 }) {
  counter.nodes += 1;
  if (counter.nodes > 2_000 || depth > 10) {
    throw new OwnerRpcInputError(422, "RPC request structure exceeds the permitted bounds.");
  }
  if (typeof value === "string" && value.length > 4_096) {
    throw new OwnerRpcInputError(422, "RPC request contains an oversized string.");
  }
  if (Array.isArray(value)) {
    if (value.length > 64) throw new OwnerRpcInputError(422, "RPC request array is too large.");
    for (const item of value) assertBoundedJson(item, depth + 1, counter);
  } else if (isPlainObject(value)) {
    const keys = Object.keys(value);
    if (keys.length > 32) throw new OwnerRpcInputError(422, "RPC request object has too many fields.");
    for (const key of keys) {
      if (key === "__proto__" || key === "constructor" || key === "prototype") {
        throw new OwnerRpcInputError(422, "RPC request contains a forbidden field.");
      }
      assertBoundedJson(value[key], depth + 1, counter);
    }
  }
}

function assertExactObject(value: unknown, allowedKeys: string[], label: string): Record<string, unknown> {
  if (!isPlainObject(value) || Object.keys(value).some((key) => !allowedKeys.includes(key))) {
    throw new OwnerRpcInputError(422, `${label} configuration is not permitted.`);
  }
  return value;
}

function assertCommitmentConfig(
  value: unknown,
  commitments: string[],
  options: { encoding?: string; allowHistory?: boolean } = {},
) {
  const keys = ["commitment"];
  if (options.encoding) keys.push("encoding");
  if (options.allowHistory) keys.push("searchTransactionHistory");
  const config = assertExactObject(value, keys, "RPC");
  if (config.commitment !== undefined && !commitments.includes(String(config.commitment))) {
    throw new OwnerRpcInputError(422, "RPC commitment is not permitted.");
  }
  if (options.encoding && config.encoding !== options.encoding) {
    throw new OwnerRpcInputError(422, "RPC encoding is not permitted.");
  }
  if (
    options.allowHistory &&
    config.searchTransactionHistory !== undefined &&
    typeof config.searchTransactionHistory !== "boolean"
  ) {
    throw new OwnerRpcInputError(422, "Signature-history option is invalid.");
  }
}

function assertReadParams(method: OwnerRpcMethod, params: unknown[]) {
  switch (method) {
    case "getAccountInfo": {
      if (
        params.length !== 2 ||
        typeof params[0] !== "string" ||
        ![PACT_RELAY_SPEC.mint, PACT_RELAY_SPEC.treasuryAta, PACT_RELAY_SPEC.metadata].includes(params[0])
      ) {
        throw new OwnerRpcInputError(403, "Account lookup is outside the PACT mint ceremony.");
      }
      assertCommitmentConfig(params[1], ["finalized"], { encoding: "base64" });
      return;
    }
    case "getBalance":
      if (params.length !== 2 || params[0] !== PACT_RELAY_SPEC.owner) {
        throw new OwnerRpcInputError(403, "Balance lookup is restricted to the published owner wallet.");
      }
      assertCommitmentConfig(params[1], ["confirmed"]);
      return;
    case "getMinimumBalanceForRentExemption":
      if ((params.length !== 1 && params.length !== 2) || params[0] !== 82) {
        throw new OwnerRpcInputError(403, "Rent lookup is restricted to the standard SPL mint size.");
      }
      if (params.length === 2) assertCommitmentConfig(params[1], ["finalized"]);
      return;
    case "getLatestBlockhash":
      if (params.length !== 1) throw new OwnerRpcInputError(422, "Latest-blockhash request is malformed.");
      assertCommitmentConfig(params[0], ["confirmed"]);
      return;
    case "getBlockHeight":
      if (params.length > 1) throw new OwnerRpcInputError(422, "Block-height request is malformed.");
      if (params.length === 1) assertCommitmentConfig(params[0], ["confirmed", "finalized"]);
      return;
    case "getSignatureStatuses": {
      if (params.length < 1 || params.length > 2 || !Array.isArray(params[0]) || params[0].length !== 1) {
        throw new OwnerRpcInputError(422, "Signature-status request is malformed.");
      }
      for (const candidate of params[0]) {
        if (typeof candidate !== "string") {
          throw new OwnerRpcInputError(422, "Transaction signature is invalid.");
        }
        try {
          signature(candidate);
        } catch {
          throw new OwnerRpcInputError(422, "Transaction signature is invalid.");
        }
      }
      if (params.length === 2 && params[1] !== null && params[1] !== undefined) {
        assertCommitmentConfig(params[1], [], { allowHistory: true });
      }
      return;
    }
    case "isBlockhashValid":
      if (
        (params.length !== 1 && params.length !== 2) ||
        typeof params[0] !== "string"
      ) {
        throw new OwnerRpcInputError(422, "Blockhash request is malformed.");
      }
      try {
        blockhash(params[0]);
      } catch {
        throw new OwnerRpcInputError(422, "Blockhash request is malformed.");
      }
      if (params.length === 2) assertCommitmentConfig(params[1], ["finalized"]);
      return;
    case "sendTransaction": {
      if (params.length !== 2) throw new OwnerRpcInputError(422, "Signed transaction request is malformed.");
      const config = assertExactObject(
        params[1],
        ["encoding", "preflightCommitment", "skipPreflight"],
        "Transaction",
      );
      if (
        config.encoding !== "base64" ||
        config.preflightCommitment !== "confirmed" ||
        config.skipPreflight !== false
      ) {
        throw new OwnerRpcInputError(422, "Transaction preflight settings are not permitted.");
      }
      return;
    }
  }
}

export function parseOwnerRpcEnvelope(value: unknown): OwnerRpcEnvelope {
  if (!isPlainObject(value)) throw new OwnerRpcInputError(400, "A single JSON-RPC request object is required.");
  const keys = Object.keys(value);
  if (keys.some((key) => !["jsonrpc", "id", "method", "params"].includes(key))) {
    throw new OwnerRpcInputError(422, "RPC request contains an unsupported field.");
  }
  if (value.jsonrpc !== "2.0") throw new OwnerRpcInputError(422, "JSON-RPC version must be 2.0.");
  if (
    !(
      (typeof value.id === "number" && Number.isSafeInteger(value.id)) ||
      (typeof value.id === "string" && value.id.length > 0 && value.id.length <= 64)
    )
  ) {
    throw new OwnerRpcInputError(422, "RPC id must be a short string or safe integer.");
  }
  if (typeof value.method !== "string" || !OWNER_RPC_METHODS.has(value.method as OwnerRpcMethod)) {
    throw new OwnerRpcInputError(403, "RPC method is not enabled for the owner mint console.");
  }
  const params = value.params === undefined ? [] : value.params;
  if (!Array.isArray(params) || params.length > 4) {
    throw new OwnerRpcInputError(422, "RPC params must be a bounded array.");
  }
  assertBoundedJson(params);

  if (value.method === "sendTransaction") {
    const encoded = params[0];
    if (typeof encoded !== "string" || encoded.length < 80 || encoded.length > 3_000) {
      throw new OwnerRpcInputError(422, "Signed transaction encoding is outside Solana bounds.");
    }
  }
  assertReadParams(value.method as OwnerRpcMethod, params);

  return {
    jsonrpc: "2.0",
    id: value.id as string | number,
    method: value.method as OwnerRpcMethod,
    params,
  };
}

function base64TransactionBytes(value: string) {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value)) {
    throw new OwnerRpcInputError(422, "Signed transaction is not valid base64.");
  }
  let binary: string;
  try {
    binary = atob(value);
  } catch {
    throw new OwnerRpcInputError(422, "Signed transaction is not valid base64.");
  }
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  if (bytes.length === 0 || bytes.length > 1_232) {
    throw new OwnerRpcInputError(422, "Signed transaction exceeds Solana's wire-size limit.");
  }
  return bytes;
}

type CeremonyInstruction = Instruction & {
  accounts: readonly AccountMeta[];
  data: Uint8Array;
};

function instructionShape(instructions: readonly { programAddress: unknown; data?: Uint8Array }[]) {
  return instructions.map((instruction) => ({
    program: String(instruction.programAddress),
    opcode: String(instruction.programAddress) === PACT_RELAY_SPEC.systemProgram
      ? instruction.data && instruction.data.length >= 4
        ? new DataView(instruction.data.buffer, instruction.data.byteOffset, instruction.data.byteLength).getUint32(0, true)
        : -1
      : instruction.data?.[0] ?? -1,
  }));
}

const MAX_PRIORITY_FEE_LAMPORTS = 5_000_000n;

function encodeComputeUnitLimit(units: number) {
  const data = new Uint8Array(5);
  data[0] = 2;
  new DataView(data.buffer).setUint32(1, units, true);
  return data;
}

function encodeComputeUnitPrice(microLamports: bigint) {
  const data = new Uint8Array(9);
  data[0] = 3;
  new DataView(data.buffer).setBigUint64(1, microLamports, true);
  return data;
}

function stripAndValidateComputeBudget(
  instructions: CeremonyInstruction[],
  spec: PactRelaySpec,
) {
  if (instructions.length < 2) {
    throw new OwnerRpcInputError(403, "The fixed PACT priority-fee prefix is missing. Refresh the launch console.");
  }
  const [limitInstruction, priceInstruction] = instructions;
  const expectedLimit = encodeComputeUnitLimit(TOKEN_CONFIG.computeUnitLimit);
  const expectedPrice = encodeComputeUnitPrice(BigInt(TOKEN_CONFIG.computeUnitPriceMicroLamports));
  if (
    String(limitInstruction.programAddress) !== spec.computeBudgetProgram ||
    limitInstruction.accounts.length !== 0
  ) {
    throw new OwnerRpcInputError(403, "The fixed compute-unit limit instruction is missing or malformed.");
  }
  if (
    String(priceInstruction.programAddress) !== spec.computeBudgetProgram ||
    priceInstruction.accounts.length !== 0
  ) {
    throw new OwnerRpcInputError(403, "The fixed priority-price instruction is missing or malformed.");
  }
  assertData(limitInstruction.data, expectedLimit, "Compute-unit limit");
  assertData(priceInstruction.data, expectedPrice, "Compute-unit price");
  const computeUnitLimit = BigInt(TOKEN_CONFIG.computeUnitLimit);
  const computeUnitPrice = BigInt(TOKEN_CONFIG.computeUnitPriceMicroLamports);
  const priorityFee = (computeUnitLimit * computeUnitPrice + 999_999n) / 1_000_000n;
  if (priorityFee > MAX_PRIORITY_FEE_LAMPORTS) {
    throw new OwnerRpcInputError(403, "Configured priority fee exceeds the 0.005 SOL safety cap.");
  }
  const ceremony = instructions.slice(2);
  if (ceremony.some((instruction) => String(instruction.programAddress) === spec.computeBudgetProgram)) {
    throw new OwnerRpcInputError(403, "Priority-fee instructions must appear before the mint ceremony.");
  }
  return ceremony;
}

function stripAndValidateLighthouse(
  instructions: CeremonyInstruction[],
  spec: PactRelaySpec,
) {
  const lastInstruction = instructions.at(-1);
  if (!lastInstruction || String(lastInstruction.programAddress) !== spec.lighthouseProgram) {
    if (instructions.some((instruction) => String(instruction.programAddress) === spec.lighthouseProgram)) {
      throw new OwnerRpcInputError(403, "A Phantom Lighthouse guard may appear only after the PACT ceremony.");
    }
    return instructions;
  }

  if (
    lastInstruction.accounts.length !== 1 ||
    String(lastInstruction.accounts[0]?.address) !== spec.owner ||
    lastInstruction.accounts[0]?.role !== AccountRole.WRITABLE_SIGNER
  ) {
    throw new OwnerRpcInputError(403, "The Phantom Lighthouse guard must protect only the published owner wallet.");
  }

  const data = lastInstruction.data;
  const zeroDataLength = data.length === 26 && data.slice(17, 25).every((byte) => byte === 0);
  const minimumLamports = data.length === 26
    ? new DataView(data.buffer, data.byteOffset, data.byteLength).getBigUint64(4, true)
    : 0n;
  if (
    !zeroDataLength ||
    data[0] !== 6 ||
    (data[1] !== 4 && data[1] !== 5) ||
    data[2] !== 3 ||
    data[3] !== 0 ||
    minimumLamports <= 0n ||
    data[12] !== 4 ||
    data[13] !== 3 ||
    data[14] !== 0 ||
    data[15] !== 0 ||
    data[16] !== 1 ||
    data[25] !== 0
  ) {
    throw new OwnerRpcInputError(403, "The Phantom Lighthouse payer guard does not match its canonical read-only form.");
  }

  const ceremony = instructions.slice(0, -1);
  if (ceremony.some((instruction) => String(instruction.programAddress) === spec.lighthouseProgram)) {
    throw new OwnerRpcInputError(403, "Only one final Phantom Lighthouse payer guard is permitted.");
  }
  return ceremony;
}

function isExactMintCeremonyShape(shape: { program: string; opcode: number }[], spec: PactRelaySpec) {
  const normalCreate = [
    { program: spec.systemProgram, opcode: 3 },
    { program: spec.tokenProgram, opcode: 20 },
    { program: spec.metadataProgram, opcode: 33 },
  ];
  const prefundedCreate = [
    { program: spec.systemProgram, opcode: 9 },
    { program: spec.systemProgram, opcode: 10 },
    { program: spec.tokenProgram, opcode: 20 },
    { program: spec.metadataProgram, opcode: 33 },
  ];
  const toppedUpCreate = [
    { program: spec.systemProgram, opcode: 2 },
    ...prefundedCreate,
  ];
  const finalise = [
    { program: spec.associatedTokenProgram, opcode: 1 },
    { program: spec.tokenProgram, opcode: 14 },
    { program: spec.tokenProgram, opcode: 6 },
  ];
  const finaliseWithFreezeRemoval = [...finalise, { program: spec.tokenProgram, opcode: 6 }];
  return [normalCreate, prefundedCreate, toppedUpCreate, finalise, finaliseWithFreezeRemoval].some(
    (expected) =>
      expected.length === shape.length &&
      expected.every((item, index) => item.program === shape[index].program && item.opcode === shape[index].opcode),
  );
}

function asCeremonyInstruction(instruction: Instruction): CeremonyInstruction {
  if (!instruction.data) {
    throw new OwnerRpcInputError(403, "Every PACT ceremony instruction must have explicit data.");
  }
  return {
    ...instruction,
    accounts: instruction.accounts ?? [],
    data: new Uint8Array(instruction.data),
  } as CeremonyInstruction;
}

function assertAccounts(instruction: CeremonyInstruction, expected: string[], label: string) {
  if (
    instruction.accounts.length !== expected.length ||
    expected.some((account, index) => String(instruction.accounts[index]?.address) !== account)
  ) {
    throw new OwnerRpcInputError(403, `${label} account order does not match the PACT specification.`);
  }
}

function assertData(actual: Uint8Array, expected: ArrayLike<number>, label: string) {
  if (actual.length !== expected.length || actual.some((byte, index) => byte !== expected[index])) {
    throw new OwnerRpcInputError(403, `${label} data does not match the PACT specification.`);
  }
}

function assertOwnerRole(message: ReturnType<typeof decompileTransactionMessage>, spec: PactRelaySpec) {
  for (const instruction of message.instructions) {
    for (const account of instruction.accounts ?? []) {
      if (String(account.address) === spec.owner && account.role !== AccountRole.WRITABLE_SIGNER) {
        throw new OwnerRpcInputError(403, "The PACT owner must remain the writable transaction signer.");
      }
    }
  }
}

function assertRentAmount(amount: bigint) {
  if (amount <= 0n || amount > 5_000_000n) {
    throw new OwnerRpcInputError(403, "Mint-account rent funding is outside the PACT ceremony limit.");
  }
}

function assertInitializeMint(instruction: CeremonyInstruction, spec: PactRelaySpec) {
  const parsed = parseInitializeMint2Instruction(instruction);
  assertAccounts(instruction, [spec.mint], "InitializeMint2");
  if (
    parsed.data.decimals !== TOKEN_CONFIG.decimals ||
    String(parsed.data.mintAuthority) !== spec.owner ||
    isSome(parsed.data.freezeAuthority)
  ) {
    throw new OwnerRpcInputError(403, "PACT mint decimals or authorities do not match the fixed specification.");
  }
  assertData(
    instruction.data,
    getInitializeMint2InstructionDataEncoder().encode({
      decimals: TOKEN_CONFIG.decimals,
      mintAuthority: address(spec.owner),
      freezeAuthority: null,
    }),
    "InitializeMint2",
  );
}

function assertMetadata(instruction: CeremonyInstruction, spec: PactRelaySpec) {
  assertAccounts(
    instruction,
    [spec.metadata, spec.mint, spec.owner, spec.owner, spec.owner, spec.systemProgram],
    "Metaplex metadata",
  );
  assertData(
    instruction.data,
    getCreateMetadataAccountV3InstructionDataSerializer().serialize({
      data: {
        name: TOKEN_CONFIG.name,
        symbol: TOKEN_CONFIG.symbol,
        uri: TOKEN_CONFIG.metadataUri,
        sellerFeeBasisPoints: 0,
        creators: null,
        collection: null,
        uses: null,
      },
      isMutable: true,
      collectionDetails: null,
    }),
    "Metaplex metadata",
  );
}

function assertNormalCreate(instructions: CeremonyInstruction[], spec: PactRelaySpec) {
  const create = parseCreateAccountWithSeedInstruction(instructions[0]);
  assertAccounts(instructions[0], [spec.owner, spec.mint, spec.owner], "CreateAccountWithSeed");
  assertRentAmount(create.data.amount);
  if (
    String(create.data.base) !== spec.owner ||
    create.data.seed !== TOKEN_CONFIG.canonicalMintSeed ||
    create.data.space !== 82n ||
    String(create.data.programAddress) !== spec.tokenProgram
  ) {
    throw new OwnerRpcInputError(403, "CreateAccountWithSeed data does not match the canonical PACT mint.");
  }
  assertData(
    instructions[0].data,
    getCreateAccountWithSeedInstructionDataEncoder().encode({
      base: address(spec.owner),
      seed: TOKEN_CONFIG.canonicalMintSeed,
      amount: create.data.amount,
      space: 82n,
      programAddress: address(spec.tokenProgram),
    }),
    "CreateAccountWithSeed",
  );
  assertInitializeMint(instructions[1], spec);
  assertMetadata(instructions[2], spec);
}

function assertPrefundedCreate(instructions: CeremonyInstruction[], spec: PactRelaySpec, hasTopUp: boolean) {
  let index = 0;
  if (hasTopUp) {
    const transfer = parseTransferSolInstruction(instructions[index]);
    assertAccounts(instructions[index], [spec.owner, spec.mint], "Mint rent top-up");
    assertRentAmount(transfer.data.amount);
    assertData(
      instructions[index].data,
      getTransferSolInstructionDataEncoder().encode({ amount: transfer.data.amount }),
      "Mint rent top-up",
    );
    index += 1;
  }
  const allocate = parseAllocateWithSeedInstruction(instructions[index]);
  assertAccounts(instructions[index], [spec.mint, spec.owner], "AllocateWithSeed");
  if (
    String(allocate.data.base) !== spec.owner ||
    allocate.data.seed !== TOKEN_CONFIG.canonicalMintSeed ||
    allocate.data.space !== 82n ||
    String(allocate.data.programAddress) !== spec.tokenProgram
  ) {
    throw new OwnerRpcInputError(403, "AllocateWithSeed data does not match the canonical PACT mint.");
  }
  assertData(
    instructions[index].data,
    getAllocateWithSeedInstructionDataEncoder().encode({
      base: address(spec.owner),
      seed: TOKEN_CONFIG.canonicalMintSeed,
      space: 82n,
      programAddress: address(spec.tokenProgram),
    }),
    "AllocateWithSeed",
  );
  index += 1;

  const assign = parseAssignWithSeedInstruction(instructions[index]);
  assertAccounts(instructions[index], [spec.mint, spec.owner], "AssignWithSeed");
  if (
    String(assign.data.base) !== spec.owner ||
    assign.data.seed !== TOKEN_CONFIG.canonicalMintSeed ||
    String(assign.data.programAddress) !== spec.tokenProgram
  ) {
    throw new OwnerRpcInputError(403, "AssignWithSeed data does not match the canonical PACT mint.");
  }
  assertData(
    instructions[index].data,
    getAssignWithSeedInstructionDataEncoder().encode({
      base: address(spec.owner),
      seed: TOKEN_CONFIG.canonicalMintSeed,
      programAddress: address(spec.tokenProgram),
    }),
    "AssignWithSeed",
  );
  assertInitializeMint(instructions[index + 1], spec);
  assertMetadata(instructions[index + 2], spec);
}

function assertFinalise(instructions: CeremonyInstruction[], spec: PactRelaySpec) {
  parseCreateAssociatedTokenIdempotentInstruction(instructions[0]);
  assertAccounts(
    instructions[0],
    [spec.owner, spec.treasuryAta, spec.owner, spec.mint, spec.systemProgram, spec.tokenProgram],
    "Associated token account",
  );
  assertData(instructions[0].data, new Uint8Array([1]), "Associated token account");

  const mint = parseMintToCheckedInstruction(instructions[1]);
  assertAccounts(instructions[1], [spec.mint, spec.treasuryAta, spec.owner], "MintToChecked");
  if (mint.data.amount !== 50_000_000_000_000_000n || mint.data.decimals !== TOKEN_CONFIG.decimals) {
    throw new OwnerRpcInputError(403, "Transaction does not mint exactly 50,000,000 PACT at nine decimals.");
  }
  assertData(
    instructions[1].data,
    getMintToCheckedInstructionDataEncoder().encode({
      amount: 50_000_000_000_000_000n,
      decimals: TOKEN_CONFIG.decimals,
    }),
    "MintToChecked",
  );

  const mintAuthority = parseSetAuthorityInstruction(instructions[2]);
  assertAccounts(instructions[2], [spec.mint, spec.owner], "Mint-authority removal");
  if (mintAuthority.data.authorityType !== AuthorityType.MintTokens || isSome(mintAuthority.data.newAuthority)) {
    throw new OwnerRpcInputError(403, "Transaction does not permanently remove PACT mint authority.");
  }
  assertData(
    instructions[2].data,
    getSetAuthorityInstructionDataEncoder().encode({
      authorityType: AuthorityType.MintTokens,
      newAuthority: null,
    }),
    "Mint-authority removal",
  );

  if (instructions.length === 4) {
    const freezeAuthority = parseSetAuthorityInstruction(instructions[3]);
    assertAccounts(instructions[3], [spec.mint, spec.owner], "Freeze-authority removal");
    if (freezeAuthority.data.authorityType !== AuthorityType.FreezeAccount || isSome(freezeAuthority.data.newAuthority)) {
      throw new OwnerRpcInputError(403, "Transaction does not permanently remove PACT freeze authority.");
    }
    assertData(
      instructions[3].data,
      getSetAuthorityInstructionDataEncoder().encode({
        authorityType: AuthorityType.FreezeAccount,
        newAuthority: null,
      }),
      "Freeze-authority removal",
    );
  }
}

function assertCeremonyInstructions(rawInstructions: readonly Instruction[], spec: PactRelaySpec) {
  const instructions = stripAndValidateLighthouse(
    stripAndValidateComputeBudget(
      rawInstructions.map(asCeremonyInstruction),
      spec,
    ),
    spec,
  );
  const shape = instructionShape(instructions);
  if (!isExactMintCeremonyShape(shape, spec)) {
    throw new OwnerRpcInputError(403, "Transaction instructions do not match the PACT mint ceremony.");
  }
  if (shape[0].opcode === 3) {
    assertNormalCreate(instructions, spec);
  } else if (shape[0].opcode === 9) {
    assertPrefundedCreate(instructions, spec, false);
  } else if (shape[0].opcode === 2) {
    assertPrefundedCreate(instructions, spec, true);
  } else {
    assertFinalise(instructions, spec);
  }
}

export async function assertOwnerMintTransaction(
  encoded: string,
  spec: PactRelaySpec = PACT_RELAY_SPEC,
) {
  try {
    const transaction = createDecoderThatConsumesEntireByteArray(getTransactionDecoder())
      .decode(base64TransactionBytes(encoded));
    assertIsTransactionWithinSizeLimit(transaction);
    assertIsFullySignedTransaction(transaction);
    const signerEntries = Object.entries(transaction.signatures);
    if (
      signerEntries.length !== 1 ||
      signerEntries[0][0] !== spec.owner ||
      signerEntries[0][1] === null
    ) {
      throw new OwnerRpcInputError(403, "Transaction must be signed only by the published owner wallet.");
    }
    const signatureBytes = signerEntries[0][1];
    const signatureValid = await verifyEd25519Strict(
      signatureBytes,
      new Uint8Array(transaction.messageBytes),
      getAddressEncoder().encode(address(spec.owner)),
      { zip215: false },
    );
    if (!signatureValid) throw new OwnerRpcInputError(403, "Owner transaction signature is invalid.");

    const compiled = createDecoderThatConsumesEntireByteArray(getCompiledTransactionMessageDecoder())
      .decode(transaction.messageBytes);
    if (compiled.version !== "legacy") {
      throw new OwnerRpcInputError(403, "Only the published legacy mint transaction format is accepted.");
    }
    const message = decompileTransactionMessage(compiled);
    if (String(message.feePayer.address) !== spec.owner) {
      throw new OwnerRpcInputError(403, "The published owner must be the transaction fee payer.");
    }
    assertOwnerRole(message, spec);
    const allowedAddresses = new Set(Object.values(spec));
    for (const instruction of message.instructions) {
      if (!allowedAddresses.has(String(instruction.programAddress))) {
        throw new OwnerRpcInputError(
          403,
          `Transaction invokes unapproved program ${String(instruction.programAddress)}.`,
        );
      }
      for (const account of instruction.accounts ?? []) {
        if (!allowedAddresses.has(String(account.address))) {
          throw new OwnerRpcInputError(403, "Transaction references an account outside the PACT mint ceremony.");
        }
      }
    }
    assertCeremonyInstructions(message.instructions, spec);
  } catch (error) {
    if (error instanceof OwnerRpcInputError) throw error;
    throw new OwnerRpcInputError(422, "Signed transaction could not be decoded or verified.");
  }
}
