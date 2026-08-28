use anchor_lang::prelude::*;

use crate::SaleError;

/// Returns PVTY base units for an exact lamport input.
///
/// The immutable rate is an integer number of PVTY base units per lamport.
pub fn quote_tokens(lamports_in: u64, token_base_units_per_lamport: u64) -> Result<u64> {
    require!(lamports_in > 0, SaleError::InvalidAmount);
    require!(
        token_base_units_per_lamport > 0,
        SaleError::InvalidPrice
    );

    let numerator = (lamports_in as u128)
        .checked_mul(token_base_units_per_lamport as u128)
        .ok_or(SaleError::ArithmeticOverflow)?;
    u64::try_from(numerator).map_err(|_| error!(SaleError::ArithmeticOverflow))
}

pub fn checked_add(left: u64, right: u64) -> Result<u64> {
    left.checked_add(right)
        .ok_or_else(|| error!(SaleError::ArithmeticOverflow))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn exact_sol_quote() {
        let rate = 15_000;
        assert_eq!(
            quote_tokens(crate::LAMPORTS_PER_SOL, rate).unwrap(),
            15_000 * crate::PVTY_BASE_UNITS
        );
    }

    #[test]
    fn one_lamport_can_quote_one_base_unit() {
        assert_eq!(quote_tokens(1, 1).unwrap(), 1);
    }

    #[test]
    fn checked_add_rejects_overflow() {
        assert!(checked_add(u64::MAX, 1).is_err());
    }
}
