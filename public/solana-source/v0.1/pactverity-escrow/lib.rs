#![allow(clippy::result_large_err)]

use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    token::{self, CloseAccount, Mint, Token, TokenAccount, TransferChecked},
};

pub mod constants;
pub mod errors;
pub mod events;
pub mod state;

use constants::*;
use errors::EscrowError;
use events::*;
use state::*;

declare_id!("94w1hmUSaDyJYNb2EJyA5wGcccEvpF2nfqVqaBAKqiLU");

#[program]
pub mod pactverity_escrow {
    use super::*;

    pub fn initialize_config(ctx: Context<InitializeConfig>) -> Result<()> {
        require_keys_eq!(
            ctx.accounts.admin.key(),
            BOOTSTRAP_ADMIN,
            EscrowError::Unauthorized
        );

        let config = &mut ctx.accounts.config;
        config.admin = ctx.accounts.admin.key();
        config.pending_admin = Pubkey::default();
        config.paused = true;
        config.bump = ctx.bumps.config;

        emit!(ConfigInitialized {
            admin: config.admin,
        });
        Ok(())
    }

    pub fn propose_admin(ctx: Context<AdminAction>, new_admin: Pubkey) -> Result<()> {
        require!(new_admin != Pubkey::default(), EscrowError::InvalidAdmin);
        require_keys_neq!(new_admin, ctx.accounts.config.admin, EscrowError::InvalidAdmin);
        ctx.accounts.config.pending_admin = new_admin;
        emit!(AdminProposed {
            current_admin: ctx.accounts.config.admin,
            pending_admin: new_admin,
        });
        Ok(())
    }

    pub fn accept_admin(ctx: Context<AcceptAdmin>) -> Result<()> {
        let config = &mut ctx.accounts.config;
        require!(
            config.pending_admin != Pubkey::default(),
            EscrowError::NoPendingAdmin
        );
        require_keys_eq!(
            ctx.accounts.pending_admin.key(),
            config.pending_admin,
            EscrowError::Unauthorized
        );
        let previous_admin = config.admin;
        config.admin = config.pending_admin;
        config.pending_admin = Pubkey::default();
        emit!(AdminAccepted {
            previous_admin,
            new_admin: config.admin,
        });
        Ok(())
    }

    pub fn set_pause(ctx: Context<AdminAction>, paused: bool) -> Result<()> {
        ctx.accounts.config.paused = paused;
        emit!(PauseChanged {
            admin: ctx.accounts.admin.key(),
            paused,
        });
        Ok(())
    }

    pub fn create_mint_policy(
        ctx: Context<CreateMintPolicy>,
        enabled: bool,
    ) -> Result<()> {
        let policy = &mut ctx.accounts.mint_policy;
        policy.mint = ctx.accounts.mint.key();
        policy.decimals = ctx.accounts.mint.decimals;
        policy.enabled = enabled;
        policy.bump = ctx.bumps.mint_policy;
        emit!(MintPolicyCreated {
            mint: policy.mint,
            decimals: policy.decimals,
            enabled,
        });
        Ok(())
    }

    pub fn set_mint_enabled(ctx: Context<SetMintEnabled>, enabled: bool) -> Result<()> {
        require_eq!(
            ctx.accounts.mint.decimals,
            ctx.accounts.mint_policy.decimals,
            EscrowError::MintDecimalsChanged
        );
        ctx.accounts.mint_policy.enabled = enabled;
        emit!(MintPolicyChanged {
            mint: ctx.accounts.mint.key(),
            enabled,
        });
        Ok(())
    }

    pub fn initialize_buyer_sequence(ctx: Context<InitializeBuyerSequence>) -> Result<()> {
        let sequence = &mut ctx.accounts.buyer_sequence;
        sequence.buyer = ctx.accounts.buyer.key();
        sequence.next_id = 0;
        sequence.bump = ctx.bumps.buyer_sequence;
        emit!(BuyerSequenceInitialized {
            buyer: sequence.buyer,
        });
        Ok(())
    }

    pub fn create_agreement(
        ctx: Context<CreateAgreement>,
        args: CreateAgreementArgs,
    ) -> Result<()> {
        require!(!ctx.accounts.config.paused, EscrowError::ProtocolPaused);
        require!(
            ctx.accounts.mint_policy.enabled,
            EscrowError::MintNotEnabled
        );
        require_eq!(
            ctx.accounts.mint.decimals,
            ctx.accounts.mint_policy.decimals,
            EscrowError::MintDecimalsChanged
        );
        require!(args.payment_amount > 0, EscrowError::ZeroAmount);
        require!(args.bond_amount > 0, EscrowError::ZeroBond);
        require!(args.terms_digest != ZERO_DIGEST, EscrowError::InvalidTermsDigest);

        let buyer = ctx.accounts.buyer.key();
        let provider = ctx.accounts.provider.key();
        let resolver = ctx.accounts.resolver.key();
        require!(
            buyer != Pubkey::default()
                && provider != Pubkey::default()
                && resolver != Pubkey::default()
                && buyer != provider
                && buyer != resolver
                && provider != resolver,
            EscrowError::InvalidRoles
        );

        let now = Clock::get()?.unix_timestamp;
        validate_deadlines(now, &args)?;

        let agreement_id = ctx.accounts.buyer_sequence.next_id;
        ctx.accounts.buyer_sequence.next_id = agreement_id
            .checked_add(1)
            .ok_or(EscrowError::MathOverflow)?;

        let agreement = &mut ctx.accounts.agreement;
        agreement.initialize();
        agreement.id = agreement_id;
        agreement.bump = ctx.bumps.agreement;
        agreement.buyer = buyer;
        agreement.provider = provider;
        agreement.resolver = resolver;
        agreement.mint = ctx.accounts.mint.key();
        agreement.buyer_payout = ctx.accounts.buyer_payout.key();
        agreement.provider_payout = ctx.accounts.provider_payout.key();
        agreement.payment_amount = args.payment_amount;
        agreement.bond_amount = args.bond_amount;
        agreement.created_at = now;
        agreement.funding_deadline = args.funding_deadline;
        agreement.activation_deadline = args.activation_deadline;
        agreement.service_deadline = args.service_deadline;
        agreement.review_period_seconds = args.review_period_seconds;
        agreement.resolution_period_seconds = args.resolution_period_seconds;
        agreement.evidence_submitted_at = 0;
        agreement.review_deadline = 0;
        agreement.challenged_at = 0;
        agreement.resolution_deadline = 0;
        agreement.terms_digest = args.terms_digest;
        agreement.evidence_digest = ZERO_DIGEST;
        agreement.challenge_digest = ZERO_DIGEST;
        agreement.resolution_digest = ZERO_DIGEST;

        emit!(AgreementCreated {
            agreement: agreement.key(),
            agreement_id,
            buyer,
            provider,
            resolver,
            mint: agreement.mint,
            payment_amount: agreement.payment_amount,
            bond_amount: agreement.bond_amount,
            terms_digest: agreement.terms_digest,
        });
        Ok(())
    }

    pub fn fund_payment(ctx: Context<FundPayment>) -> Result<()> {
        require!(!ctx.accounts.config.paused, EscrowError::ProtocolPaused);
        ctx.accounts
            .agreement
            .require_state(AgreementState::Created)?;
        let now = Clock::get()?.unix_timestamp;
        require!(
            now <= ctx.accounts.agreement.funding_deadline,
            EscrowError::DeadlinePassed
        );

        let amount = ctx.accounts.agreement.payment_amount;
        transfer_from_user(
            ctx.accounts.token_program.to_account_info(),
            ctx.accounts.buyer_source.to_account_info(),
            ctx.accounts.mint.to_account_info(),
            ctx.accounts.payment_vault.to_account_info(),
            ctx.accounts.buyer.to_account_info(),
            amount,
            ctx.accounts.mint.decimals,
        )?;

        transition_and_emit(
            &mut ctx.accounts.agreement,
            AgreementState::Funded,
            ctx.accounts.buyer.key(),
            now,
        )?;
        emit!(FundsDeposited {
            agreement: ctx.accounts.agreement.key(),
            actor: ctx.accounts.buyer.key(),
            payment_amount: amount,
            bond_amount: 0,
        });
        Ok(())
    }

    pub fn activate(ctx: Context<Activate>) -> Result<()> {
        require!(!ctx.accounts.config.paused, EscrowError::ProtocolPaused);
        ctx.accounts
            .agreement
            .require_state(AgreementState::Funded)?;
        require!(
            ctx.accounts.payment_vault.amount >= ctx.accounts.agreement.payment_amount,
            EscrowError::VaultUnderfunded
        );
        let now = Clock::get()?.unix_timestamp;
        require!(
            now <= ctx.accounts.agreement.activation_deadline,
            EscrowError::DeadlinePassed
        );

        let amount = ctx.accounts.agreement.bond_amount;
        transfer_from_user(
            ctx.accounts.token_program.to_account_info(),
            ctx.accounts.provider_source.to_account_info(),
            ctx.accounts.mint.to_account_info(),
            ctx.accounts.bond_vault.to_account_info(),
            ctx.accounts.provider.to_account_info(),
            amount,
            ctx.accounts.mint.decimals,
        )?;

        transition_and_emit(
            &mut ctx.accounts.agreement,
            AgreementState::Active,
            ctx.accounts.provider.key(),
            now,
        )?;
        emit!(FundsDeposited {
            agreement: ctx.accounts.agreement.key(),
            actor: ctx.accounts.provider.key(),
            payment_amount: 0,
            bond_amount: amount,
        });
        Ok(())
    }

    pub fn submit_evidence(
        ctx: Context<ProviderAction>,
        evidence_digest: [u8; 32],
    ) -> Result<()> {
        let agreement = &mut ctx.accounts.agreement;
        agreement.require_state(AgreementState::Active)?;
        require!(
            evidence_digest != ZERO_DIGEST,
            EscrowError::InvalidEvidenceDigest
        );
        require!(
            agreement.evidence_digest == ZERO_DIGEST,
            EscrowError::InvalidState
        );
        let now = Clock::get()?.unix_timestamp;
        require!(now <= agreement.service_deadline, EscrowError::DeadlinePassed);
        let review_deadline = now
            .checked_add(agreement.review_period_seconds)
            .ok_or(EscrowError::MathOverflow)?;

        agreement.evidence_digest = evidence_digest;
        agreement.evidence_submitted_at = now;
        agreement.review_deadline = review_deadline;
        transition_and_emit(
            agreement,
            AgreementState::EvidenceSubmitted,
            ctx.accounts.provider.key(),
            now,
        )?;
        emit!(EvidenceCommitted {
            agreement: agreement.key(),
            evidence_digest,
            review_deadline,
        });
        Ok(())
    }

    pub fn accept_evidence(ctx: Context<BuyerAction>) -> Result<()> {
        let agreement = &mut ctx.accounts.agreement;
        agreement.require_state(AgreementState::EvidenceSubmitted)?;
        let now = Clock::get()?.unix_timestamp;
        require!(now <= agreement.review_deadline, EscrowError::DeadlinePassed);
        agreement.acceptance = AcceptanceKind::Buyer;
        transition_and_emit(
            agreement,
            AgreementState::Accepted,
            ctx.accounts.buyer.key(),
            now,
        )
    }

    pub fn accept_after_review_timeout(ctx: Context<KeeperAction>) -> Result<()> {
        let agreement = &mut ctx.accounts.agreement;
        agreement.require_state(AgreementState::EvidenceSubmitted)?;
        let now = Clock::get()?.unix_timestamp;
        require!(
            now > agreement.review_deadline,
            EscrowError::DeadlineNotReached
        );
        agreement.acceptance = AcceptanceKind::ReviewTimeout;
        transition_and_emit(
            agreement,
            AgreementState::Accepted,
            ctx.accounts.caller.key(),
            now,
        )
    }

    pub fn challenge(
        ctx: Context<BuyerAction>,
        challenge_digest: [u8; 32],
    ) -> Result<()> {
        let agreement = &mut ctx.accounts.agreement;
        agreement.require_state(AgreementState::EvidenceSubmitted)?;
        require!(
            challenge_digest != ZERO_DIGEST,
            EscrowError::InvalidChallengeDigest
        );
        require!(
            agreement.challenge_digest == ZERO_DIGEST,
            EscrowError::InvalidState
        );
        let now = Clock::get()?.unix_timestamp;
        require!(now <= agreement.review_deadline, EscrowError::DeadlinePassed);
        let resolution_deadline = now
            .checked_add(agreement.resolution_period_seconds)
            .ok_or(EscrowError::MathOverflow)?;

        agreement.challenge_digest = challenge_digest;
        agreement.challenged_at = now;
        agreement.resolution_deadline = resolution_deadline;
        transition_and_emit(
            agreement,
            AgreementState::Challenged,
            ctx.accounts.buyer.key(),
            now,
        )?;
        emit!(ChallengeCommitted {
            agreement: agreement.key(),
            challenge_digest,
            resolution_deadline,
        });
        Ok(())
    }

    pub fn cancel_created(ctx: Context<TerminalAction>) -> Result<()> {
        ctx.accounts
            .agreement
            .require_state(AgreementState::Created)?;
        require_keys_eq!(
            ctx.accounts.caller.key(),
            ctx.accounts.agreement.buyer,
            EscrowError::Unauthorized
        );
        let now = Clock::get()?.unix_timestamp;
        let payment_balance = ctx.accounts.payment_vault.amount;
        let bond_balance = ctx.accounts.bond_vault.amount;
        drain_vaults(
            &ctx.accounts.agreement,
            &ctx.accounts.mint,
            &ctx.accounts.payment_vault,
            &ctx.accounts.bond_vault,
            ctx.accounts.buyer_payout.to_account_info(),
            ctx.accounts.provider_payout.to_account_info(),
            ctx.accounts.token_program.to_account_info(),
        )?;
        mark_terminal(
            &mut ctx.accounts.agreement,
            AgreementState::Refunded,
            TerminalReason::BuyerCancelled,
            ctx.accounts.caller.key(),
            now,
            payment_balance,
            bond_balance,
        )
    }

    pub fn expire_unfunded(ctx: Context<TerminalAction>) -> Result<()> {
        ctx.accounts
            .agreement
            .require_state(AgreementState::Created)?;
        let now = Clock::get()?.unix_timestamp;
        require!(
            now > ctx.accounts.agreement.funding_deadline,
            EscrowError::DeadlineNotReached
        );
        let payment_balance = ctx.accounts.payment_vault.amount;
        let bond_balance = ctx.accounts.bond_vault.amount;
        drain_vaults(
            &ctx.accounts.agreement,
            &ctx.accounts.mint,
            &ctx.accounts.payment_vault,
            &ctx.accounts.bond_vault,
            ctx.accounts.buyer_payout.to_account_info(),
            ctx.accounts.provider_payout.to_account_info(),
            ctx.accounts.token_program.to_account_info(),
        )?;
        mark_terminal(
            &mut ctx.accounts.agreement,
            AgreementState::Refunded,
            TerminalReason::FundingExpired,
            ctx.accounts.caller.key(),
            now,
            payment_balance,
            bond_balance,
        )
    }

    pub fn refund_after_activation_timeout(ctx: Context<TerminalAction>) -> Result<()> {
        ctx.accounts
            .agreement
            .require_state(AgreementState::Funded)?;
        let now = Clock::get()?.unix_timestamp;
        require!(
            now > ctx.accounts.agreement.activation_deadline,
            EscrowError::DeadlineNotReached
        );
        require!(
            ctx.accounts.payment_vault.amount >= ctx.accounts.agreement.payment_amount,
            EscrowError::VaultUnderfunded
        );
        let payment_balance = ctx.accounts.payment_vault.amount;
        let bond_balance = ctx.accounts.bond_vault.amount;
        drain_vaults(
            &ctx.accounts.agreement,
            &ctx.accounts.mint,
            &ctx.accounts.payment_vault,
            &ctx.accounts.bond_vault,
            ctx.accounts.buyer_payout.to_account_info(),
            ctx.accounts.provider_payout.to_account_info(),
            ctx.accounts.token_program.to_account_info(),
        )?;
        mark_terminal(
            &mut ctx.accounts.agreement,
            AgreementState::Refunded,
            TerminalReason::ActivationExpired,
            ctx.accounts.caller.key(),
            now,
            payment_balance,
            bond_balance,
        )
    }

    pub fn refund_after_service_timeout(ctx: Context<TerminalAction>) -> Result<()> {
        ctx.accounts
            .agreement
            .require_state(AgreementState::Active)?;
        let now = Clock::get()?.unix_timestamp;
        require!(
            now > ctx.accounts.agreement.service_deadline,
            EscrowError::DeadlineNotReached
        );
        require_obligations_funded(
            &ctx.accounts.agreement,
            &ctx.accounts.payment_vault,
            &ctx.accounts.bond_vault,
        )?;
        let payment_balance = ctx.accounts.payment_vault.amount;
        let bond_balance = ctx.accounts.bond_vault.amount;
        drain_vaults(
            &ctx.accounts.agreement,
            &ctx.accounts.mint,
            &ctx.accounts.payment_vault,
            &ctx.accounts.bond_vault,
            ctx.accounts.buyer_payout.to_account_info(),
            ctx.accounts.buyer_payout.to_account_info(),
            ctx.accounts.token_program.to_account_info(),
        )?;
        mark_terminal(
            &mut ctx.accounts.agreement,
            AgreementState::Refunded,
            TerminalReason::ServiceExpired,
            ctx.accounts.caller.key(),
            now,
            payment_balance,
            bond_balance,
        )
    }

    pub fn release(ctx: Context<TerminalAction>) -> Result<()> {
        ctx.accounts
            .agreement
            .require_state(AgreementState::Accepted)?;
        require_obligations_funded(
            &ctx.accounts.agreement,
            &ctx.accounts.payment_vault,
            &ctx.accounts.bond_vault,
        )?;
        let reason = match ctx.accounts.agreement.acceptance {
            AcceptanceKind::Buyer => TerminalReason::BuyerAccepted,
            AcceptanceKind::ReviewTimeout => TerminalReason::ReviewExpiredAccepted,
            AcceptanceKind::None => return err!(EscrowError::InvalidState),
        };
        let now = Clock::get()?.unix_timestamp;
        let payment_balance = ctx.accounts.payment_vault.amount;
        let bond_balance = ctx.accounts.bond_vault.amount;
        drain_vaults(
            &ctx.accounts.agreement,
            &ctx.accounts.mint,
            &ctx.accounts.payment_vault,
            &ctx.accounts.bond_vault,
            ctx.accounts.provider_payout.to_account_info(),
            ctx.accounts.provider_payout.to_account_info(),
            ctx.accounts.token_program.to_account_info(),
        )?;
        mark_terminal(
            &mut ctx.accounts.agreement,
            AgreementState::Settled,
            reason,
            ctx.accounts.caller.key(),
            now,
            payment_balance,
            bond_balance,
        )
    }

    pub fn resolve_challenge(
        ctx: Context<ResolveChallenge>,
        decision: ResolutionDecision,
        resolution_digest: [u8; 32],
    ) -> Result<()> {
        ctx.accounts
            .agreement
            .require_state(AgreementState::Challenged)?;
        require!(
            resolution_digest != ZERO_DIGEST,
            EscrowError::InvalidResolutionDigest
        );
        require!(
            ctx.accounts.agreement.resolution_digest == ZERO_DIGEST,
            EscrowError::InvalidState
        );
        let now = Clock::get()?.unix_timestamp;
        require!(
            now <= ctx.accounts.agreement.resolution_deadline,
            EscrowError::DeadlinePassed
        );
        require_obligations_funded(
            &ctx.accounts.agreement,
            &ctx.accounts.payment_vault,
            &ctx.accounts.bond_vault,
        )?;

        let payment_balance = ctx.accounts.payment_vault.amount;
        let bond_balance = ctx.accounts.bond_vault.amount;
        let (next_state, reason, payment_destination, bond_destination) = match decision {
            ResolutionDecision::Release => (
                AgreementState::Settled,
                TerminalReason::ResolverReleased,
                ctx.accounts.provider_payout.to_account_info(),
                ctx.accounts.provider_payout.to_account_info(),
            ),
            ResolutionDecision::Refund => (
                AgreementState::Refunded,
                TerminalReason::ResolverRefunded,
                ctx.accounts.buyer_payout.to_account_info(),
                ctx.accounts.buyer_payout.to_account_info(),
            ),
        };
        drain_vaults(
            &ctx.accounts.agreement,
            &ctx.accounts.mint,
            &ctx.accounts.payment_vault,
            &ctx.accounts.bond_vault,
            payment_destination,
            bond_destination,
            ctx.accounts.token_program.to_account_info(),
        )?;
        ctx.accounts.agreement.resolution_digest = resolution_digest;
        emit!(ChallengeResolved {
            agreement: ctx.accounts.agreement.key(),
            resolver: ctx.accounts.resolver.key(),
            decision,
            resolution_digest,
        });
        mark_terminal(
            &mut ctx.accounts.agreement,
            next_state,
            reason,
            ctx.accounts.resolver.key(),
            now,
            payment_balance,
            bond_balance,
        )
    }

    pub fn refund_after_resolution_timeout(ctx: Context<TerminalAction>) -> Result<()> {
        ctx.accounts
            .agreement
            .require_state(AgreementState::Challenged)?;
        let now = Clock::get()?.unix_timestamp;
        require!(
            now > ctx.accounts.agreement.resolution_deadline,
            EscrowError::DeadlineNotReached
        );
        require_obligations_funded(
            &ctx.accounts.agreement,
            &ctx.accounts.payment_vault,
            &ctx.accounts.bond_vault,
        )?;
        let payment_balance = ctx.accounts.payment_vault.amount;
        let bond_balance = ctx.accounts.bond_vault.amount;
        // Resolver silence is not proof of provider fault. Payment returns to the
        // buyer while the provider's bond is returned to the provider.
        drain_vaults(
            &ctx.accounts.agreement,
            &ctx.accounts.mint,
            &ctx.accounts.payment_vault,
            &ctx.accounts.bond_vault,
            ctx.accounts.buyer_payout.to_account_info(),
            ctx.accounts.provider_payout.to_account_info(),
            ctx.accounts.token_program.to_account_info(),
        )?;
        mark_terminal(
            &mut ctx.accounts.agreement,
            AgreementState::Refunded,
            TerminalReason::ResolverExpired,
            ctx.accounts.caller.key(),
            now,
            payment_balance,
            bond_balance,
        )
    }

    pub fn close_terminal(ctx: Context<CloseTerminal>) -> Result<()> {
        require!(
            ctx.accounts.agreement.is_terminal()
                && ctx.accounts.payment_vault.amount == 0
                && ctx.accounts.bond_vault.amount == 0,
            EscrowError::AgreementNotClosable
        );

        let buyer_key = ctx.accounts.agreement.buyer;
        let id_bytes = ctx.accounts.agreement.id.to_le_bytes();
        let bump = [ctx.accounts.agreement.bump];
        let seeds: &[&[u8]] = &[
            AGREEMENT_SEED,
            buyer_key.as_ref(),
            id_bytes.as_ref(),
            bump.as_ref(),
        ];
        let signer_seeds: &[&[&[u8]]] = &[seeds];

        close_vault(
            ctx.accounts.token_program.to_account_info(),
            ctx.accounts.payment_vault.to_account_info(),
            ctx.accounts.buyer.to_account_info(),
            ctx.accounts.agreement.to_account_info(),
            signer_seeds,
        )?;
        close_vault(
            ctx.accounts.token_program.to_account_info(),
            ctx.accounts.bond_vault.to_account_info(),
            ctx.accounts.buyer.to_account_info(),
            ctx.accounts.agreement.to_account_info(),
            signer_seeds,
        )?;
        emit!(AgreementClosed {
            agreement: ctx.accounts.agreement.key(),
            agreement_id: ctx.accounts.agreement.id,
            rent_recipient: ctx.accounts.buyer.key(),
        });
        Ok(())
    }
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Debug)]
pub struct CreateAgreementArgs {
    pub payment_amount: u64,
    pub bond_amount: u64,
    pub funding_deadline: i64,
    pub activation_deadline: i64,
    pub service_deadline: i64,
    pub review_period_seconds: i64,
    pub resolution_period_seconds: i64,
    pub terms_digest: [u8; 32],
}

#[derive(Accounts)]
pub struct InitializeConfig<'info> {
    #[account(
        init,
        payer = admin,
        space = 8 + GlobalConfig::INIT_SPACE,
        seeds = [CONFIG_SEED],
        bump
    )]
    pub config: Account<'info, GlobalConfig>,
    #[account(mut)]
    pub admin: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct AdminAction<'info> {
    #[account(
        mut,
        seeds = [CONFIG_SEED],
        bump = config.bump,
        has_one = admin @ EscrowError::Unauthorized
    )]
    pub config: Account<'info, GlobalConfig>,
    pub admin: Signer<'info>,
}

#[derive(Accounts)]
pub struct AcceptAdmin<'info> {
    #[account(mut, seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, GlobalConfig>,
    pub pending_admin: Signer<'info>,
}

#[derive(Accounts)]
pub struct CreateMintPolicy<'info> {
    #[account(
        seeds = [CONFIG_SEED],
        bump = config.bump,
        has_one = admin @ EscrowError::Unauthorized
    )]
    pub config: Account<'info, GlobalConfig>,
    #[account(mut)]
    pub admin: Signer<'info>,
    pub mint: Account<'info, Mint>,
    #[account(
        init,
        payer = admin,
        space = 8 + MintPolicy::INIT_SPACE,
        seeds = [MINT_POLICY_SEED, mint.key().as_ref()],
        bump
    )]
    pub mint_policy: Account<'info, MintPolicy>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct SetMintEnabled<'info> {
    #[account(
        seeds = [CONFIG_SEED],
        bump = config.bump,
        has_one = admin @ EscrowError::Unauthorized
    )]
    pub config: Account<'info, GlobalConfig>,
    pub admin: Signer<'info>,
    pub mint: Account<'info, Mint>,
    #[account(
        mut,
        seeds = [MINT_POLICY_SEED, mint.key().as_ref()],
        bump = mint_policy.bump,
        has_one = mint @ EscrowError::InvalidMint
    )]
    pub mint_policy: Account<'info, MintPolicy>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct InitializeBuyerSequence<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,
    #[account(
        init,
        payer = buyer,
        space = 8 + BuyerSequence::INIT_SPACE,
        seeds = [BUYER_SEQUENCE_SEED, buyer.key().as_ref()],
        bump
    )]
    pub buyer_sequence: Account<'info, BuyerSequence>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(args: CreateAgreementArgs)]
pub struct CreateAgreement<'info> {
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Box<Account<'info, GlobalConfig>>,
    #[account(mut)]
    pub buyer: Signer<'info>,
    /// CHECK: Role identity only; the key is bound into the agreement and its ATA.
    pub provider: UncheckedAccount<'info>,
    /// CHECK: Role identity only; this signer is required only during resolution.
    pub resolver: UncheckedAccount<'info>,
    pub mint: Box<Account<'info, Mint>>,
    #[account(
        seeds = [MINT_POLICY_SEED, mint.key().as_ref()],
        bump = mint_policy.bump,
        has_one = mint @ EscrowError::InvalidMint
    )]
    pub mint_policy: Box<Account<'info, MintPolicy>>,
    #[account(
        mut,
        seeds = [BUYER_SEQUENCE_SEED, buyer.key().as_ref()],
        bump = buyer_sequence.bump,
        has_one = buyer @ EscrowError::Unauthorized
    )]
    pub buyer_sequence: Box<Account<'info, BuyerSequence>>,
    #[account(
        init,
        payer = buyer,
        space = 8 + Agreement::INIT_SPACE,
        seeds = [
            AGREEMENT_SEED,
            buyer.key().as_ref(),
            &buyer_sequence.next_id.to_le_bytes()
        ],
        bump
    )]
    pub agreement: Box<Account<'info, Agreement>>,
    #[account(
        init,
        payer = buyer,
        seeds = [PAYMENT_VAULT_SEED, agreement.key().as_ref()],
        bump,
        token::mint = mint,
        token::authority = agreement,
        token::token_program = token_program
    )]
    pub payment_vault: Box<Account<'info, TokenAccount>>,
    #[account(
        init,
        payer = buyer,
        seeds = [BOND_VAULT_SEED, agreement.key().as_ref()],
        bump,
        token::mint = mint,
        token::authority = agreement,
        token::token_program = token_program
    )]
    pub bond_vault: Box<Account<'info, TokenAccount>>,
    #[account(
        init_if_needed,
        payer = buyer,
        associated_token::mint = mint,
        associated_token::authority = buyer,
        associated_token::token_program = token_program
    )]
    pub buyer_payout: Box<Account<'info, TokenAccount>>,
    #[account(
        init_if_needed,
        payer = buyer,
        associated_token::mint = mint,
        associated_token::authority = provider,
        associated_token::token_program = token_program
    )]
    pub provider_payout: Box<Account<'info, TokenAccount>>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct FundPayment<'info> {
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, GlobalConfig>,
    #[account(mut)]
    pub buyer: Signer<'info>,
    #[account(address = agreement.mint @ EscrowError::InvalidMint)]
    pub mint: Account<'info, Mint>,
    #[account(
        mut,
        seeds = [AGREEMENT_SEED, agreement.buyer.as_ref(), &agreement.id.to_le_bytes()],
        bump = agreement.bump,
        has_one = buyer @ EscrowError::Unauthorized,
        has_one = mint @ EscrowError::InvalidMint
    )]
    pub agreement: Account<'info, Agreement>,
    #[account(
        mut,
        constraint = buyer_source.owner == buyer.key() @ EscrowError::InvalidTokenOwner,
        constraint = buyer_source.mint == mint.key() @ EscrowError::InvalidTokenAccountMint
    )]
    pub buyer_source: Account<'info, TokenAccount>,
    #[account(
        mut,
        seeds = [PAYMENT_VAULT_SEED, agreement.key().as_ref()],
        bump,
        constraint = payment_vault.owner == agreement.key() @ EscrowError::InvalidTokenOwner,
        constraint = payment_vault.mint == mint.key() @ EscrowError::InvalidTokenAccountMint
    )]
    pub payment_vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct Activate<'info> {
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, GlobalConfig>,
    #[account(mut)]
    pub provider: Signer<'info>,
    #[account(address = agreement.mint @ EscrowError::InvalidMint)]
    pub mint: Account<'info, Mint>,
    #[account(
        mut,
        seeds = [AGREEMENT_SEED, agreement.buyer.as_ref(), &agreement.id.to_le_bytes()],
        bump = agreement.bump,
        has_one = provider @ EscrowError::Unauthorized,
        has_one = mint @ EscrowError::InvalidMint
    )]
    pub agreement: Account<'info, Agreement>,
    #[account(
        mut,
        constraint = provider_source.owner == provider.key() @ EscrowError::InvalidTokenOwner,
        constraint = provider_source.mint == mint.key() @ EscrowError::InvalidTokenAccountMint
    )]
    pub provider_source: Account<'info, TokenAccount>,
    #[account(
        seeds = [PAYMENT_VAULT_SEED, agreement.key().as_ref()],
        bump,
        constraint = payment_vault.owner == agreement.key() @ EscrowError::InvalidTokenOwner,
        constraint = payment_vault.mint == mint.key() @ EscrowError::InvalidTokenAccountMint
    )]
    pub payment_vault: Account<'info, TokenAccount>,
    #[account(
        mut,
        seeds = [BOND_VAULT_SEED, agreement.key().as_ref()],
        bump,
        constraint = bond_vault.owner == agreement.key() @ EscrowError::InvalidTokenOwner,
        constraint = bond_vault.mint == mint.key() @ EscrowError::InvalidTokenAccountMint
    )]
    pub bond_vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct ProviderAction<'info> {
    pub provider: Signer<'info>,
    #[account(
        mut,
        seeds = [AGREEMENT_SEED, agreement.buyer.as_ref(), &agreement.id.to_le_bytes()],
        bump = agreement.bump,
        has_one = provider @ EscrowError::Unauthorized
    )]
    pub agreement: Account<'info, Agreement>,
}

#[derive(Accounts)]
pub struct BuyerAction<'info> {
    pub buyer: Signer<'info>,
    #[account(
        mut,
        seeds = [AGREEMENT_SEED, agreement.buyer.as_ref(), &agreement.id.to_le_bytes()],
        bump = agreement.bump,
        has_one = buyer @ EscrowError::Unauthorized
    )]
    pub agreement: Account<'info, Agreement>,
}

#[derive(Accounts)]
pub struct KeeperAction<'info> {
    pub caller: Signer<'info>,
    #[account(
        mut,
        seeds = [AGREEMENT_SEED, agreement.buyer.as_ref(), &agreement.id.to_le_bytes()],
        bump = agreement.bump
    )]
    pub agreement: Account<'info, Agreement>,
}

#[derive(Accounts)]
pub struct TerminalAction<'info> {
    pub caller: Signer<'info>,
    #[account(address = agreement.mint @ EscrowError::InvalidMint)]
    pub mint: Box<Account<'info, Mint>>,
    #[account(
        mut,
        seeds = [AGREEMENT_SEED, agreement.buyer.as_ref(), &agreement.id.to_le_bytes()],
        bump = agreement.bump,
        has_one = mint @ EscrowError::InvalidMint,
        has_one = buyer_payout @ EscrowError::InvalidTokenOwner,
        has_one = provider_payout @ EscrowError::InvalidTokenOwner
    )]
    pub agreement: Box<Account<'info, Agreement>>,
    #[account(
        mut,
        seeds = [PAYMENT_VAULT_SEED, agreement.key().as_ref()],
        bump,
        constraint = payment_vault.owner == agreement.key() @ EscrowError::InvalidTokenOwner,
        constraint = payment_vault.mint == mint.key() @ EscrowError::InvalidTokenAccountMint
    )]
    pub payment_vault: Box<Account<'info, TokenAccount>>,
    #[account(
        mut,
        seeds = [BOND_VAULT_SEED, agreement.key().as_ref()],
        bump,
        constraint = bond_vault.owner == agreement.key() @ EscrowError::InvalidTokenOwner,
        constraint = bond_vault.mint == mint.key() @ EscrowError::InvalidTokenAccountMint
    )]
    pub bond_vault: Box<Account<'info, TokenAccount>>,
    #[account(
        mut,
        address = agreement.buyer_payout @ EscrowError::InvalidTokenOwner,
        constraint = buyer_payout.owner == agreement.buyer @ EscrowError::InvalidTokenOwner,
        constraint = buyer_payout.mint == mint.key() @ EscrowError::InvalidTokenAccountMint
    )]
    pub buyer_payout: Box<Account<'info, TokenAccount>>,
    #[account(
        mut,
        address = agreement.provider_payout @ EscrowError::InvalidTokenOwner,
        constraint = provider_payout.owner == agreement.provider @ EscrowError::InvalidTokenOwner,
        constraint = provider_payout.mint == mint.key() @ EscrowError::InvalidTokenAccountMint
    )]
    pub provider_payout: Box<Account<'info, TokenAccount>>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct ResolveChallenge<'info> {
    pub resolver: Signer<'info>,
    #[account(address = agreement.mint @ EscrowError::InvalidMint)]
    pub mint: Box<Account<'info, Mint>>,
    #[account(
        mut,
        seeds = [AGREEMENT_SEED, agreement.buyer.as_ref(), &agreement.id.to_le_bytes()],
        bump = agreement.bump,
        has_one = resolver @ EscrowError::Unauthorized,
        has_one = mint @ EscrowError::InvalidMint,
        has_one = buyer_payout @ EscrowError::InvalidTokenOwner,
        has_one = provider_payout @ EscrowError::InvalidTokenOwner
    )]
    pub agreement: Box<Account<'info, Agreement>>,
    #[account(
        mut,
        seeds = [PAYMENT_VAULT_SEED, agreement.key().as_ref()],
        bump,
        constraint = payment_vault.owner == agreement.key() @ EscrowError::InvalidTokenOwner,
        constraint = payment_vault.mint == mint.key() @ EscrowError::InvalidTokenAccountMint
    )]
    pub payment_vault: Box<Account<'info, TokenAccount>>,
    #[account(
        mut,
        seeds = [BOND_VAULT_SEED, agreement.key().as_ref()],
        bump,
        constraint = bond_vault.owner == agreement.key() @ EscrowError::InvalidTokenOwner,
        constraint = bond_vault.mint == mint.key() @ EscrowError::InvalidTokenAccountMint
    )]
    pub bond_vault: Box<Account<'info, TokenAccount>>,
    #[account(
        mut,
        address = agreement.buyer_payout @ EscrowError::InvalidTokenOwner,
        constraint = buyer_payout.owner == agreement.buyer @ EscrowError::InvalidTokenOwner,
        constraint = buyer_payout.mint == mint.key() @ EscrowError::InvalidTokenAccountMint
    )]
    pub buyer_payout: Box<Account<'info, TokenAccount>>,
    #[account(
        mut,
        address = agreement.provider_payout @ EscrowError::InvalidTokenOwner,
        constraint = provider_payout.owner == agreement.provider @ EscrowError::InvalidTokenOwner,
        constraint = provider_payout.mint == mint.key() @ EscrowError::InvalidTokenAccountMint
    )]
    pub provider_payout: Box<Account<'info, TokenAccount>>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct CloseTerminal<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,
    #[account(
        mut,
        close = buyer,
        seeds = [AGREEMENT_SEED, agreement.buyer.as_ref(), &agreement.id.to_le_bytes()],
        bump = agreement.bump,
        has_one = buyer @ EscrowError::Unauthorized
    )]
    pub agreement: Account<'info, Agreement>,
    #[account(
        mut,
        seeds = [PAYMENT_VAULT_SEED, agreement.key().as_ref()],
        bump,
        constraint = payment_vault.owner == agreement.key() @ EscrowError::InvalidTokenOwner
    )]
    pub payment_vault: Account<'info, TokenAccount>,
    #[account(
        mut,
        seeds = [BOND_VAULT_SEED, agreement.key().as_ref()],
        bump,
        constraint = bond_vault.owner == agreement.key() @ EscrowError::InvalidTokenOwner
    )]
    pub bond_vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

fn validate_deadlines(now: i64, args: &CreateAgreementArgs) -> Result<()> {
    let min_funding = now
        .checked_add(MIN_DEADLINE_LEAD_SECONDS)
        .ok_or(EscrowError::MathOverflow)?;
    let max_service = now
        .checked_add(MAX_AGREEMENT_LIFETIME_SECONDS)
        .ok_or(EscrowError::MathOverflow)?;
    require!(
        args.funding_deadline >= min_funding
            && args.funding_deadline < args.activation_deadline
            && args.activation_deadline < args.service_deadline
            && args.service_deadline <= max_service
            && (MIN_REVIEW_PERIOD_SECONDS..=MAX_REVIEW_PERIOD_SECONDS)
                .contains(&args.review_period_seconds)
            && (MIN_RESOLUTION_PERIOD_SECONDS..=MAX_RESOLUTION_PERIOD_SECONDS)
                .contains(&args.resolution_period_seconds),
        EscrowError::InvalidDeadlines
    );
    Ok(())
}

fn transfer_from_user<'info>(
    token_program: AccountInfo<'info>,
    from: AccountInfo<'info>,
    mint: AccountInfo<'info>,
    to: AccountInfo<'info>,
    authority: AccountInfo<'info>,
    amount: u64,
    decimals: u8,
) -> Result<()> {
    token::transfer_checked(
        CpiContext::new(
            token_program,
            TransferChecked {
                from,
                mint,
                to,
                authority,
            },
        ),
        amount,
        decimals,
    )
}

fn drain_vaults<'info>(
    agreement: &Account<'info, Agreement>,
    mint: &Account<'info, Mint>,
    payment_vault: &Account<'info, TokenAccount>,
    bond_vault: &Account<'info, TokenAccount>,
    payment_destination: AccountInfo<'info>,
    bond_destination: AccountInfo<'info>,
    token_program: AccountInfo<'info>,
) -> Result<()> {
    let buyer_key = agreement.buyer;
    let id_bytes = agreement.id.to_le_bytes();
    let bump = [agreement.bump];
    let seeds: &[&[u8]] = &[
        AGREEMENT_SEED,
        buyer_key.as_ref(),
        id_bytes.as_ref(),
        bump.as_ref(),
    ];
    let signer_seeds: &[&[&[u8]]] = &[seeds];

    transfer_from_agreement(
        token_program.clone(),
        payment_vault.to_account_info(),
        mint.to_account_info(),
        payment_destination,
        agreement.to_account_info(),
        payment_vault.amount,
        mint.decimals,
        signer_seeds,
    )?;
    transfer_from_agreement(
        token_program,
        bond_vault.to_account_info(),
        mint.to_account_info(),
        bond_destination,
        agreement.to_account_info(),
        bond_vault.amount,
        mint.decimals,
        signer_seeds,
    )
}

#[allow(clippy::too_many_arguments)]
fn transfer_from_agreement<'info>(
    token_program: AccountInfo<'info>,
    from: AccountInfo<'info>,
    mint: AccountInfo<'info>,
    to: AccountInfo<'info>,
    authority: AccountInfo<'info>,
    amount: u64,
    decimals: u8,
    signer_seeds: &[&[&[u8]]],
) -> Result<()> {
    if amount == 0 {
        return Ok(());
    }
    token::transfer_checked(
        CpiContext::new_with_signer(
            token_program,
            TransferChecked {
                from,
                mint,
                to,
                authority,
            },
            signer_seeds,
        ),
        amount,
        decimals,
    )
}

fn close_vault<'info>(
    token_program: AccountInfo<'info>,
    account: AccountInfo<'info>,
    destination: AccountInfo<'info>,
    authority: AccountInfo<'info>,
    signer_seeds: &[&[&[u8]]],
) -> Result<()> {
    token::close_account(CpiContext::new_with_signer(
        token_program,
        CloseAccount {
            account,
            destination,
            authority,
        },
        signer_seeds,
    ))
}

fn require_obligations_funded(
    agreement: &Agreement,
    payment_vault: &TokenAccount,
    bond_vault: &TokenAccount,
) -> Result<()> {
    require!(
        payment_vault.amount >= agreement.payment_amount
            && bond_vault.amount >= agreement.bond_amount,
        EscrowError::VaultUnderfunded
    );
    Ok(())
}

fn transition_and_emit(
    agreement: &mut Account<Agreement>,
    next: AgreementState,
    actor: Pubkey,
    timestamp: i64,
) -> Result<()> {
    let from = agreement.state;
    let transition_nonce = agreement.transition(next)?;
    emit!(AgreementTransitioned {
        agreement: agreement.key(),
        agreement_id: agreement.id,
        transition_nonce,
        from,
        to: next,
        actor,
        timestamp,
    });
    Ok(())
}

#[allow(clippy::too_many_arguments)]
fn mark_terminal(
    agreement: &mut Account<Agreement>,
    state: AgreementState,
    reason: TerminalReason,
    actor: Pubkey,
    timestamp: i64,
    payment_distributed: u64,
    bond_distributed: u64,
) -> Result<()> {
    require!(
        matches!(state, AgreementState::Settled | AgreementState::Refunded),
        EscrowError::InvalidState
    );
    transition_and_emit(agreement, state, actor, timestamp)?;
    agreement.terminal_reason = reason;
    emit!(AgreementTerminal {
        agreement: agreement.key(),
        agreement_id: agreement.id,
        state,
        reason,
        payment_vault_distributed: payment_distributed,
        bond_vault_distributed: bond_distributed,
    });
    Ok(())
}
