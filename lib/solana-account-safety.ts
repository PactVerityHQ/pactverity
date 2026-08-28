export type MinimalSolanaAccount = {
  owner: unknown;
  space: bigint;
  executable: boolean;
};

/**
 * A deterministic PDA can be grief-funded before its intended program creates it.
 * This narrow state is recoverable: the System Program still owns an empty,
 * non-executable account, so the destination program can allocate and assign it.
 */
export function isRecoverablePrefundedSystemAccount(
  account: MinimalSolanaAccount,
  systemProgramAddress: string,
) {
  return (
    String(account.owner) === systemProgramAddress &&
    account.space === 0n &&
    !account.executable
  );
}
