package com.atm.strategy;

import com.atm.entity.Account;
import com.atm.entity.Transaction;

import java.math.BigDecimal;

/**
 * Strategy Pattern - Interface for transaction strategies.
 * Concrete strategies: DepositStrategy, WithdrawStrategy, TransferStrategy.
 *
 * Satisfies:
 * - OCP: New transaction types can be added without modifying existing strategies.
 * - DIP: Services depend on this abstraction, not concrete implementations.
 * - ISP: Single method per strategy type.
 */
public interface TransactionStrategy {

    /**
     * Execute the transaction operation on the given account.
     *
     * @param account             the source account
     * @param amount              the transaction amount
     * @param targetAccountNumber optional target account (for transfers), null otherwise
     * @return the Transaction record saved to the database
     */
    Transaction execute(Account account, BigDecimal amount, String targetAccountNumber);
}
