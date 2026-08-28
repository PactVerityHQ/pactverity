use anchor_lang::{prelude::*, solana_program::program_option::COption};
use anchor_spl::{
    associated_token::AssociatedToken,
    token::{self, Mint, Token, TokenAccount, TransferChecked},
};

mod math;

use math::{checked_add, quote_tokens};

// Devnet audit-candidate program identity. Mainnet requires a separately
// generated program identity and a fresh verified build after external audit.
declare_id!("CeMivF2Rn4mNuXDVFu9FRFMLcT4st4QXZsigXFGoQs3V");

pub const CONFIG_SEED: &[u8] = b"sale-config";
pub const VAULT_SEED: &[u8] = b"sale-vault";
pub const BUYER_SEED: &[u8] = b"buyer-state";

pub const PVTY_DECIMALS: u8 = 9;
pub const PVTY_BASE_UNITS: u64 = 1_000_000_000;
pub const LAMPORTS_PER_SOL: u64 = 1_000_000_000;
pub const TOTAL_PVTY_SUPPLY: u64 = 50_000_000 * PVTY_BASE_UNITS;
/// Recommended first launch: 2% of the fixed PVTY supply.
pub const DEFAULT_CANARY_INVENTORY: u64 = 1_000_000 * PVTY_BASE_UNITS;
/// Historical safety ceiling: 5% of fixed supply. This is not an adopted
/// allocation, active sale or liquidity commitment.
pub const MAX_SALE_INVENTORY: u64 = 2_500_000 * PVTY_BASE_UNITS;
pub const MIN_SALE_DURATION_SECONDS: i64 = 3_600;
pub const MAX_SALE_DURATION_SECONDS: i64 = 90 * 24 * 3_600;

#[program]
pub mod pactverity_sale {
    use super::*;

    /// Creates one immutable sale configuration for the fixed PVTY mint.
    ///
    /// Treasury, admin, start/end timestamps and caps cannot be changed after
    /// this instruction. The sale starts paused and inactive; its rate is
    /// committed once during activation.
    pub fn initialize_sale(
        ctx: Context<InitializeSale>,
        inventory_cap: u64,
        per_wallet_cap: u64,
        start_ts: i64,
        end_ts: i64,
    ) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        let duration = end_ts
            .checked_sub(start_ts)
            .ok_or(SaleError::ArithmeticOverflow)?;

        require!(start_ts > now, SaleError::StartMustBeFuture);
        require!(end_ts > start_ts, SaleError::InvalidTimeWindow);
        require!(
            duration >= MIN_SALE_DURATION_SECONDS,
            SaleError::SaleDurationTooShort
        );
        require!(
            duration <= MAX_SALE_DURATION_SECONDS,
            SaleError::SaleDurationTooLong
        );
        require!(
            inventory_cap > 0 && inventory_cap <= MAX_SALE_INVENTORY,
            SaleError::InvalidInventoryCap
        );
        require!(
            per_wallet_cap > 0 && per_wallet_cap <= inventory_cap,
            SaleError::InvalidWalletCap
        );

        let config = &mut ctx.accounts.config;
        config.admin = ctx.accounts.admin.key();
        config.pvty_mint = ctx.accounts.pvty_mint.key();
        config.treasury = ctx.accounts.treasury.key();
        config.vault = ctx.accounts.vault.key();
        // The immutable rate is committed only during activation, after the
        // exact inventory is present in the PDA vault.
        config.token_base_units_per_lamport = 0;
        config.inventory_cap = inventory_cap;
        config.per_wallet_cap = per_wallet_cap;
        config.total_sold = 0;
        config.total_lamports_collected = 0;
        config.start_ts = start_ts;
        config.end_ts = end_ts;
        config.activated = false;
        config.paused = true;
        config.bump = ctx.bumps.config;
        config.vault_bump = ctx.bumps.vault;

        emit!(SaleInitialized {
            config: config.key(),
            admin: config.admin,
            pvty_mint: config.pvty_mint,
            treasury: config.treasury,
            vault: config.vault,
            inventory_cap: config.inventory_cap,
            per_wallet_cap,
            start_ts,
            end_ts,
        });

        Ok(())
    }

    /// Transfers already-minted PVTY into the program vault. Funding is only
    /// possible before activation and cannot exceed the configured allocation.
    pub fn fund_sale(ctx: Context<FundSale>, amount: u64) -> Result<()> {
        require!(!ctx.accounts.config.activated, SaleError::AlreadyActivated);
        require!(amount > 0, SaleError::InvalidAmount);

        let new_balance = checked_add(ctx.accounts.vault.amount, amount)?;
        require!(
            new_balance <= ctx.accounts.config.inventory_cap,
            SaleError::InventoryCapExceeded
        );

        let cpi_accounts = TransferChecked {
            from: ctx.accounts.source.to_account_info(),
            mint: ctx.accounts.pvty_mint.to_account_info(),
            to: ctx.accounts.vault.to_account_info(),
            authority: ctx.accounts.admin.to_account_info(),
        };
        token::transfer_checked(
            CpiContext::new(ctx.accounts.token_program.to_account_info(), cpi_accounts),
            amount,
            PVTY_DECIMALS,
        )?;

        emit!(InventoryFunded {
            config: ctx.accounts.config.key(),
            funder: ctx.accounts.admin.key(),
            amount,
            vault_balance: new_balance,
        });

        Ok(())
    }

    /// Permanently marks the sale activated and unpauses it. Inventory at least
    /// equal to the cap is required, so the advertised amount is deliverable.
    /// Permissionless excess deposits never raise the recorded sale cap.
    pub fn activate_sale(
        ctx: Context<AdminWithVault>,
        token_base_units_per_lamport: u64,
    ) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        let config = &mut ctx.accounts.config;

        require!(!config.activated, SaleError::AlreadyActivated);
        require!(now < config.end_ts, SaleError::SaleEnded);
        require!(
            token_base_units_per_lamport > 0
                && token_base_units_per_lamport <= config.inventory_cap,
            SaleError::InvalidPrice
        );
        require!(
            ctx.accounts.vault.amount >= config.inventory_cap,
            SaleError::SaleNotFullyFunded
        );

        config.token_base_units_per_lamport = token_base_units_per_lamport;
        config.activated = true;
        config.paused = false;

        emit!(SaleActivated {
            config: config.key(),
            activated_at: now,
            token_base_units_per_lamport,
        });

        Ok(())
    }

    /// Emergency circuit breaker. Unpausing is impossible until activation.
    pub fn set_paused(ctx: Context<AdminOnly>, paused: bool) -> Result<()> {
        require!(
            ctx.accounts.config.activated || paused,
            SaleError::NotActivated
        );
        require!(
            ctx.accounts.config.paused != paused,
            SaleError::PauseStateUnchanged
        );

        ctx.accounts.config.paused = paused;
        emit!(PauseChanged {
            config: ctx.accounts.config.key(),
            paused,
            changed_at: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Atomically transfers an exact SOL input to the immutable treasury and
    /// sends the quoted PVTY output from the PDA vault to the buyer's ATA.
    pub fn buy_exact_in(
        ctx: Context<BuyExactIn>,
        lamports_in: u64,
        min_tokens_out: u64,
    ) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        let config = &ctx.accounts.config;

        require!(config.activated, SaleError::NotActivated);
        require!(!config.paused, SaleError::SalePaused);
        require!(now >= config.start_ts, SaleError::SaleNotStarted);
        require!(now < config.end_ts, SaleError::SaleEnded);
        require!(min_tokens_out > 0, SaleError::InvalidMinimumOutput);

        let tokens_out = quote_tokens(lamports_in, config.token_base_units_per_lamport)?;
        require!(tokens_out >= min_tokens_out, SaleError::SlippageExceeded);

        let new_total_sold = checked_add(config.total_sold, tokens_out)?;
        require!(
            new_total_sold <= config.inventory_cap,
            SaleError::TotalCapExceeded
        );
        require!(
            ctx.accounts.vault.amount >= tokens_out,
            SaleError::InsufficientInventory
        );

        let buyer_state = &ctx.accounts.buyer_state;
        let prior_buyer_total = if buyer_state.buyer == Pubkey::default() {
            0
        } else {
            require_keys_eq!(
                buyer_state.buyer,
                ctx.accounts.buyer.key(),
                SaleError::BuyerStateMismatch
            );
            require_keys_eq!(
                buyer_state.config,
                config.key(),
                SaleError::BuyerStateMismatch
            );
            buyer_state.tokens_purchased
        };
        let new_buyer_total = checked_add(prior_buyer_total, tokens_out)?;
        require!(
            new_buyer_total <= config.per_wallet_cap,
            SaleError::WalletCapExceeded
        );

        // Both CPIs are in the same Solana transaction. Any later error rolls
        // back the SOL transfer as well as every prior state change.
        anchor_lang::system_program::transfer(
            CpiContext::new(
                ctx.accounts.system_program.to_account_info(),
                anchor_lang::system_program::Transfer {
                    from: ctx.accounts.buyer.to_account_info(),
                    to: ctx.accounts.treasury.to_account_info(),
                },
            ),
            lamports_in,
        )?;

        let mint_key = ctx.accounts.pvty_mint.key();
        let config_bump = [ctx.accounts.config.bump];
        let signer_seeds: &[&[u8]] = &[CONFIG_SEED, mint_key.as_ref(), &config_bump];
        let signer = &[signer_seeds];
        token::transfer_checked(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                TransferChecked {
                    from: ctx.accounts.vault.to_account_info(),
                    mint: ctx.accounts.pvty_mint.to_account_info(),
                    to: ctx.accounts.buyer_token_account.to_account_info(),
                    authority: ctx.accounts.config.to_account_info(),
                },
                signer,
            ),
            tokens_out,
            PVTY_DECIMALS,
        )?;

        let config = &mut ctx.accounts.config;
        config.total_sold = new_total_sold;
        config.total_lamports_collected =
            checked_add(config.total_lamports_collected, lamports_in)?;

        let buyer_state = &mut ctx.accounts.buyer_state;
        if buyer_state.buyer == Pubkey::default() {
            buyer_state.buyer = ctx.accounts.buyer.key();
            buyer_state.config = config.key();
            buyer_state.bump = ctx.bumps.buyer_state;
        }
        buyer_state.tokens_purchased = new_buyer_total;
        buyer_state.lamports_spent = checked_add(buyer_state.lamports_spent, lamports_in)?;

        emit!(Purchase {
            config: config.key(),
            buyer: ctx.accounts.buyer.key(),
            lamports_in,
            tokens_out,
            buyer_tokens_purchased: buyer_state.tokens_purchased,
            total_sold: config.total_sold,
            purchased_at: now,
        });

        Ok(())
    }

    /// Recovers all tokens still in the vault after the immutable sale end.
    /// Purchases never create a claim, so no buyer funds or tokens are pending.
    pub fn withdraw_unsold(ctx: Context<WithdrawUnsold>) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        require!(now >= ctx.accounts.config.end_ts, SaleError::SaleNotEnded);

        let amount = ctx.accounts.vault.amount;
        require!(amount > 0, SaleError::NothingToWithdraw);

        let mint_key = ctx.accounts.pvty_mint.key();
        let config_bump = [ctx.accounts.config.bump];
        let signer_seeds: &[&[u8]] = &[CONFIG_SEED, mint_key.as_ref(), &config_bump];
        let signer = &[signer_seeds];
        token::transfer_checked(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                TransferChecked {
                    from: ctx.accounts.vault.to_account_info(),
                    mint: ctx.accounts.pvty_mint.to_account_info(),
                    to: ctx.accounts.destination.to_account_info(),
                    authority: ctx.accounts.config.to_account_info(),
                },
                signer,
            ),
            amount,
            PVTY_DECIMALS,
        )?;

        emit!(UnsoldWithdrawn {
            config: ctx.accounts.config.key(),
            admin: ctx.accounts.admin.key(),
            destination: ctx.accounts.destination.key(),
            amount,
            withdrawn_at: now,
        });

        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializeSale<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,
    /// Immutable destination for all buyer SOL.
    pub treasury: SystemAccount<'info>,
    #[account(
        constraint = pvty_mint.decimals == PVTY_DECIMALS @ SaleError::InvalidMintDecimals,
        constraint = pvty_mint.supply == TOTAL_PVTY_SUPPLY @ SaleError::InvalidMintSupply,
        constraint = pvty_mint.mint_authority == COption::None @ SaleError::MintAuthorityNotRevoked,
        constraint = pvty_mint.freeze_authority == COption::None @ SaleError::FreezeAuthorityNotRevoked,
    )]
    pub pvty_mint: Account<'info, Mint>,
    #[account(
        init,
        payer = admin,
        space = 8 + SaleConfig::INIT_SPACE,
        seeds = [CONFIG_SEED, pvty_mint.key().as_ref()],
        bump,
    )]
    pub config: Account<'info, SaleConfig>,
    #[account(
        init,
        payer = admin,
        seeds = [VAULT_SEED, config.key().as_ref()],
        bump,
        token::mint = pvty_mint,
        token::authority = config,
    )]
    pub vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct FundSale<'info> {
    #[account(
        seeds = [CONFIG_SEED, pvty_mint.key().as_ref()],
        bump = config.bump,
        has_one = admin,
        has_one = pvty_mint,
        has_one = vault,
    )]
    pub config: Account<'info, SaleConfig>,
    pub admin: Signer<'info>,
    #[account(address = config.pvty_mint)]
    pub pvty_mint: Account<'info, Mint>,
    #[account(
        mut,
        constraint = source.mint == pvty_mint.key() @ SaleError::TokenAccountMintMismatch,
        constraint = source.owner == admin.key() @ SaleError::TokenAccountOwnerMismatch,
    )]
    pub source: Account<'info, TokenAccount>,
    #[account(
        mut,
        address = config.vault,
        token::mint = pvty_mint,
        token::authority = config,
    )]
    pub vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct AdminWithVault<'info> {
    #[account(
        mut,
        seeds = [CONFIG_SEED, config.pvty_mint.as_ref()],
        bump = config.bump,
        has_one = admin,
        has_one = vault,
    )]
    pub config: Account<'info, SaleConfig>,
    pub admin: Signer<'info>,
    #[account(
        address = config.vault,
        token::authority = config,
    )]
    pub vault: Account<'info, TokenAccount>,
}

#[derive(Accounts)]
pub struct AdminOnly<'info> {
    #[account(
        mut,
        seeds = [CONFIG_SEED, config.pvty_mint.as_ref()],
        bump = config.bump,
        has_one = admin,
    )]
    pub config: Account<'info, SaleConfig>,
    pub admin: Signer<'info>,
}

#[derive(Accounts)]
pub struct BuyExactIn<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,
    #[account(
        mut,
        seeds = [CONFIG_SEED, pvty_mint.key().as_ref()],
        bump = config.bump,
        has_one = pvty_mint,
        has_one = treasury,
        has_one = vault,
    )]
    pub config: Account<'info, SaleConfig>,
    #[account(mut, address = config.treasury)]
    pub treasury: SystemAccount<'info>,
    #[account(address = config.pvty_mint)]
    pub pvty_mint: Account<'info, Mint>,
    #[account(
        mut,
        address = config.vault,
        token::mint = pvty_mint,
        token::authority = config,
    )]
    pub vault: Account<'info, TokenAccount>,
    #[account(
        init_if_needed,
        payer = buyer,
        associated_token::mint = pvty_mint,
        associated_token::authority = buyer,
    )]
    pub buyer_token_account: Account<'info, TokenAccount>,
    #[account(
        init_if_needed,
        payer = buyer,
        space = 8 + BuyerState::INIT_SPACE,
        seeds = [BUYER_SEED, config.key().as_ref(), buyer.key().as_ref()],
        bump,
    )]
    pub buyer_state: Account<'info, BuyerState>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct WithdrawUnsold<'info> {
    #[account(
        seeds = [CONFIG_SEED, pvty_mint.key().as_ref()],
        bump = config.bump,
        has_one = admin,
        has_one = pvty_mint,
        has_one = vault,
    )]
    pub config: Account<'info, SaleConfig>,
    pub admin: Signer<'info>,
    #[account(address = config.pvty_mint)]
    pub pvty_mint: Account<'info, Mint>,
    #[account(
        mut,
        address = config.vault,
        token::mint = pvty_mint,
        token::authority = config,
    )]
    pub vault: Account<'info, TokenAccount>,
    #[account(
        mut,
        constraint = destination.mint == pvty_mint.key() @ SaleError::TokenAccountMintMismatch,
        constraint = destination.owner == admin.key() @ SaleError::TokenAccountOwnerMismatch,
    )]
    pub destination: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[account]
#[derive(InitSpace)]
pub struct SaleConfig {
    pub admin: Pubkey,
    pub pvty_mint: Pubkey,
    pub treasury: Pubkey,
    pub vault: Pubkey,
    pub token_base_units_per_lamport: u64,
    pub inventory_cap: u64,
    pub per_wallet_cap: u64,
    pub total_sold: u64,
    pub total_lamports_collected: u64,
    pub start_ts: i64,
    pub end_ts: i64,
    pub activated: bool,
    pub paused: bool,
    pub bump: u8,
    pub vault_bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct BuyerState {
    pub buyer: Pubkey,
    pub config: Pubkey,
    pub tokens_purchased: u64,
    pub lamports_spent: u64,
    pub bump: u8,
}

#[event]
pub struct SaleInitialized {
    pub config: Pubkey,
    pub admin: Pubkey,
    pub pvty_mint: Pubkey,
    pub treasury: Pubkey,
    pub vault: Pubkey,
    pub inventory_cap: u64,
    pub per_wallet_cap: u64,
    pub start_ts: i64,
    pub end_ts: i64,
}

#[event]
pub struct InventoryFunded {
    pub config: Pubkey,
    pub funder: Pubkey,
    pub amount: u64,
    pub vault_balance: u64,
}

#[event]
pub struct SaleActivated {
    pub config: Pubkey,
    pub activated_at: i64,
    pub token_base_units_per_lamport: u64,
}

#[event]
pub struct PauseChanged {
    pub config: Pubkey,
    pub paused: bool,
    pub changed_at: i64,
}

#[event]
pub struct Purchase {
    pub config: Pubkey,
    pub buyer: Pubkey,
    pub lamports_in: u64,
    pub tokens_out: u64,
    pub buyer_tokens_purchased: u64,
    pub total_sold: u64,
    pub purchased_at: i64,
}

#[event]
pub struct UnsoldWithdrawn {
    pub config: Pubkey,
    pub admin: Pubkey,
    pub destination: Pubkey,
    pub amount: u64,
    pub withdrawn_at: i64,
}

#[error_code]
pub enum SaleError {
    #[msg("The sale start and end timestamps are invalid")]
    InvalidTimeWindow,
    #[msg("The sale start timestamp must be in the future")]
    StartMustBeFuture,
    #[msg("The sale duration is shorter than the minimum")]
    SaleDurationTooShort,
    #[msg("The sale duration exceeds the maximum")]
    SaleDurationTooLong,
    #[msg("The configured PVTY-base-units-per-lamport rate is invalid")]
    InvalidPrice,
    #[msg("The per-wallet cap is invalid")]
    InvalidWalletCap,
    #[msg("The inventory cap must be between one base unit and 2,500,000 PVTY")]
    InvalidInventoryCap,
    #[msg("The amount must be greater than zero")]
    InvalidAmount,
    #[msg("The minimum token output must be greater than zero")]
    InvalidMinimumOutput,
    #[msg("The buyer's minimum output would not be met")]
    SlippageExceeded,
    #[msg("An arithmetic operation overflowed")]
    ArithmeticOverflow,
    #[msg("The sale has not been activated")]
    NotActivated,
    #[msg("The sale has already been activated")]
    AlreadyActivated,
    #[msg("The sale is paused")]
    SalePaused,
    #[msg("The sale has not started")]
    SaleNotStarted,
    #[msg("The sale has ended")]
    SaleEnded,
    #[msg("The sale has not ended")]
    SaleNotEnded,
    #[msg("The sale vault has not been funded to its configured cap")]
    SaleNotFullyFunded,
    #[msg("The fixed inventory cap would be exceeded")]
    InventoryCapExceeded,
    #[msg("The total sale cap would be exceeded")]
    TotalCapExceeded,
    #[msg("The buyer's per-wallet cap would be exceeded")]
    WalletCapExceeded,
    #[msg("The vault does not contain enough PVTY")]
    InsufficientInventory,
    #[msg("The requested pause state is already set")]
    PauseStateUnchanged,
    #[msg("The PVTY mint must use nine decimals")]
    InvalidMintDecimals,
    #[msg("The PVTY mint supply must equal exactly 50,000,000 PVTY")]
    InvalidMintSupply,
    #[msg("The PVTY mint authority must be permanently revoked")]
    MintAuthorityNotRevoked,
    #[msg("The PVTY freeze authority must be permanently revoked")]
    FreezeAuthorityNotRevoked,
    #[msg("The token account uses the wrong mint")]
    TokenAccountMintMismatch,
    #[msg("The token account uses the wrong owner")]
    TokenAccountOwnerMismatch,
    #[msg("The buyer state PDA does not match the signing buyer and sale")]
    BuyerStateMismatch,
    #[msg("No tokens remain in the sale vault")]
    NothingToWithdraw,
}
