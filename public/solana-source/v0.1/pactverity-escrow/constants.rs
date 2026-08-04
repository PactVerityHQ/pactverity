use anchor_lang::prelude::*;

pub const CONFIG_SEED: &[u8] = b"config";
pub const MINT_POLICY_SEED: &[u8] = b"mint-policy";
pub const BUYER_SEQUENCE_SEED: &[u8] = b"buyer-sequence";
pub const AGREEMENT_SEED: &[u8] = b"agreement";
pub const PAYMENT_VAULT_SEED: &[u8] = b"payment-vault";
pub const BOND_VAULT_SEED: &[u8] = b"bond-vault";

pub const AGREEMENT_VERSION: u8 = 1;
pub const MIN_DEADLINE_LEAD_SECONDS: i64 = 60;
pub const MAX_AGREEMENT_LIFETIME_SECONDS: i64 = 366 * 24 * 60 * 60;
pub const MIN_REVIEW_PERIOD_SECONDS: i64 = 5 * 60;
pub const MAX_REVIEW_PERIOD_SECONDS: i64 = 30 * 24 * 60 * 60;
pub const MIN_RESOLUTION_PERIOD_SECONDS: i64 = 60 * 60;
pub const MAX_RESOLUTION_PERIOD_SECONDS: i64 = 30 * 24 * 60 * 60;
pub const ZERO_DIGEST: [u8; 32] = [0; 32];

// This blocks initialization squatting after deployment. Replace only through an
// audited source change before the production program id is frozen.
pub const BOOTSTRAP_ADMIN: Pubkey =
    pubkey!("6bEMS52m1Ue4wb3feKx8b8hSnvijracVN2ad1tA5mpck");
