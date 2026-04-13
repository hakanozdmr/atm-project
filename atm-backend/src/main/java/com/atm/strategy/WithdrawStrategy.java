package com.atm.strategy;

import com.atm.entity.Account;
import com.atm.entity.Transaction;
import com.atm.enums.TransactionType;
import com.atm.exception.InsufficientFundsException;
import com.atm.repository.AccountRepository;
import com.atm.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Withdraw strategy - removes money from the account.
 * Validates: account must have sufficient funds (SOLID - SRP for validation).
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class WithdrawStrategy implements TransactionStrategy {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    @Override
    public Transaction execute(Account account, BigDecimal amount, String targetAccountNumber) {
        log.info("Withdraw strategy executing: account={}, amount={}", account.getAccountNumber(), amount);

        if (!account.hasSufficientFunds(amount)) {
            throw new InsufficientFundsException(
                    String.format("Yetersiz bakiye. Mevcut bakiye: %.2f TL, Çekilmek istenen: %.2f TL",
                            account.getBalance(), amount)
            );
        }

        account.withdraw(amount);
        accountRepository.save(account);

        Transaction transaction = Transaction.builder()
                .transactionType(TransactionType.WITHDRAWAL)
                .amount(amount)
                .balanceAfter(account.getBalance())
                .description("Para çekme: " + amount + " TL")
                .account(account)
                .build();

        return transactionRepository.save(transaction);
    }
}
