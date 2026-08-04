use anchor_lang::prelude::*;

#[error_code]
pub enum EscrowError {
    #[msg("The signer is not authorized for this action")]
    Unauthorized,
    #[msg("The protocol is paused for new risk-increasing actions")]
    ProtocolPaused,
    #[msg("The stablecoin mint is not enabled for new agreements")]
    MintNotEnabled,
    #[msg("The supplied mint does not match the agreement")]
    InvalidMint,
    #[msg("Only the legacy SPL Token program is supported")]
    InvalidTokenProgram,
    #[msg("A token account has the wrong authority")]
    InvalidTokenOwner,
    #[msg("A token account has the wrong mint")]
    InvalidTokenAccountMint,
    #[msg("The token amount must be greater than zero")]
    ZeroAmount,
    #[msg("The provider bond must be greater than zero")]
    ZeroBond,
    #[msg("Buyer, provider, and resolver must be different non-default keys")]
    InvalidRoles,
    #[msg("The terms digest must be a non-zero SHA-256 digest")]
    InvalidTermsDigest,
    #[msg("The evidence digest must be a non-zero SHA-256 digest")]
    InvalidEvidenceDigest,
    #[msg("The challenge digest must be a non-zero SHA-256 digest")]
    InvalidChallengeDigest,
    #[msg("The resolution digest must be a non-zero SHA-256 digest")]
    InvalidResolutionDigest,
    #[msg("Agreement deadlines are invalid or outside protocol bounds")]
    InvalidDeadlines,
    #[msg("The requested action is invalid in the agreement's current state")]
    InvalidState,
    #[msg("The required deadline has already passed")]
    DeadlinePassed,
    #[msg("The required deadline has not passed")]
    DeadlineNotReached,
    #[msg("The vault balance is below the agreement obligation")]
    VaultUnderfunded,
    #[msg("An arithmetic operation overflowed")]
    MathOverflow,
    #[msg("A pending administrator has not been proposed")]
    NoPendingAdmin,
    #[msg("The proposed administrator is invalid")]
    InvalidAdmin,
    #[msg("The mint policy decimals no longer match the mint")]
    MintDecimalsChanged,
    #[msg("Only terminal agreements with empty vaults may be closed")]
    AgreementNotClosable,
}

