use anchor_lang::prelude::*;

use crate::state::{AgreementState, ResolutionDecision, TerminalReason};

#[event]
pub struct ConfigInitialized {
    pub admin: Pubkey,
}

#[event]
pub struct PauseChanged {
    pub admin: Pubkey,
    pub paused: bool,
}

#[event]
pub struct AdminProposed {
    pub current_admin: Pubkey,
    pub pending_admin: Pubkey,
}

#[event]
pub struct AdminAccepted {
    pub previous_admin: Pubkey,
    pub new_admin: Pubkey,
}

#[event]
pub struct MintPolicyCreated {
    pub mint: Pubkey,
    pub decimals: u8,
    pub enabled: bool,
}

#[event]
pub struct MintPolicyChanged {
    pub mint: Pubkey,
    pub enabled: bool,
}

#[event]
pub struct BuyerSequenceInitialized {
    pub buyer: Pubkey,
}

#[event]
pub struct AgreementCreated {
    pub agreement: Pubkey,
    pub agreement_id: u64,
    pub buyer: Pubkey,
    pub provider: Pubkey,
    pub resolver: Pubkey,
    pub mint: Pubkey,
    pub payment_amount: u64,
    pub bond_amount: u64,
    pub terms_digest: [u8; 32],
}

#[event]
pub struct AgreementTransitioned {
    pub agreement: Pubkey,
    pub agreement_id: u64,
    pub transition_nonce: u64,
    pub from: AgreementState,
    pub to: AgreementState,
    pub actor: Pubkey,
    pub timestamp: i64,
}

#[event]
pub struct FundsDeposited {
    pub agreement: Pubkey,
    pub actor: Pubkey,
    pub payment_amount: u64,
    pub bond_amount: u64,
}

#[event]
pub struct EvidenceCommitted {
    pub agreement: Pubkey,
    pub evidence_digest: [u8; 32],
    pub review_deadline: i64,
}

#[event]
pub struct ChallengeCommitted {
    pub agreement: Pubkey,
    pub challenge_digest: [u8; 32],
    pub resolution_deadline: i64,
}

#[event]
pub struct ChallengeResolved {
    pub agreement: Pubkey,
    pub resolver: Pubkey,
    pub decision: ResolutionDecision,
    pub resolution_digest: [u8; 32],
}

#[event]
pub struct AgreementTerminal {
    pub agreement: Pubkey,
    pub agreement_id: u64,
    pub state: AgreementState,
    pub reason: TerminalReason,
    pub payment_vault_distributed: u64,
    pub bond_vault_distributed: u64,
}

#[event]
pub struct AgreementClosed {
    pub agreement: Pubkey,
    pub agreement_id: u64,
    pub rent_recipient: Pubkey,
}

