use anchor_lang::prelude::*;

use crate::{constants::AGREEMENT_VERSION, errors::EscrowError};

#[account]
#[derive(InitSpace)]
pub struct GlobalConfig {
    pub admin: Pubkey,
    pub pending_admin: Pubkey,
    pub paused: bool,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct MintPolicy {
    pub mint: Pubkey,
    pub decimals: u8,
    pub enabled: bool,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct BuyerSequence {
    pub buyer: Pubkey,
    pub next_id: u64,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct Agreement {
    pub version: u8,
    pub id: u64,
    pub bump: u8,
    pub transition_nonce: u64,

    pub buyer: Pubkey,
    pub provider: Pubkey,
    pub resolver: Pubkey,
    pub mint: Pubkey,
    pub buyer_payout: Pubkey,
    pub provider_payout: Pubkey,

    pub payment_amount: u64,
    pub bond_amount: u64,

    pub created_at: i64,
    pub funding_deadline: i64,
    pub activation_deadline: i64,
    pub service_deadline: i64,
    pub review_period_seconds: i64,
    pub resolution_period_seconds: i64,
    pub evidence_submitted_at: i64,
    pub review_deadline: i64,
    pub challenged_at: i64,
    pub resolution_deadline: i64,

    pub terms_digest: [u8; 32],
    pub evidence_digest: [u8; 32],
    pub challenge_digest: [u8; 32],
    pub resolution_digest: [u8; 32],

    pub state: AgreementState,
    pub acceptance: AcceptanceKind,
    pub terminal_reason: TerminalReason,
}

impl Agreement {
    pub fn initialize(&mut self) {
        self.version = AGREEMENT_VERSION;
        self.transition_nonce = 0;
        self.state = AgreementState::Created;
        self.acceptance = AcceptanceKind::None;
        self.terminal_reason = TerminalReason::None;
    }

    pub fn require_state(&self, expected: AgreementState) -> Result<()> {
        require!(self.state == expected, EscrowError::InvalidState);
        Ok(())
    }

    pub fn transition(&mut self, next: AgreementState) -> Result<u64> {
        self.transition_nonce = self
            .transition_nonce
            .checked_add(1)
            .ok_or(EscrowError::MathOverflow)?;
        self.state = next;
        Ok(self.transition_nonce)
    }

    pub fn is_terminal(&self) -> bool {
        matches!(
            self.state,
            AgreementState::Settled | AgreementState::Refunded
        )
    }
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, Debug, PartialEq, Eq, InitSpace)]
pub enum AgreementState {
    Created,
    Funded,
    Active,
    EvidenceSubmitted,
    Accepted,
    Challenged,
    Settled,
    Refunded,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, Debug, PartialEq, Eq, InitSpace)]
pub enum AcceptanceKind {
    None,
    Buyer,
    ReviewTimeout,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, Debug, PartialEq, Eq, InitSpace)]
pub enum TerminalReason {
    None,
    BuyerCancelled,
    FundingExpired,
    ActivationExpired,
    ServiceExpired,
    BuyerAccepted,
    ReviewExpiredAccepted,
    ResolverReleased,
    ResolverRefunded,
    ResolverExpired,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, Debug, PartialEq, Eq)]
pub enum ResolutionDecision {
    Release,
    Refund,
}
