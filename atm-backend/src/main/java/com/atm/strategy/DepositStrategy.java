package com.atm.strategy;

import com.atm.entity.Account;
import com.atm.entity.Transaction;
import com.atm.enums.TransactionType;
import com.atm.repository.AccountRepository;
import com.atm.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Deposit strategy - adds money to the account.
 * Strategy Pattern: concrete implementation of TransactionStrategy.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DepositStrategy implements TransactionStrategy {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    @Override
    public Transaction execute(Account account, BigDecimal amount, String targetAccountNumber) {
        log.info("Deposit strategy executing: account={}, amount={}", account.getAccountNumber(), amount);

        account.deposit(amount);
        accountRepository.save(account);

        Transaction transaction = Transaction.builder()
                .transactionType(TransactionType.DEPOSIT)
                .amount(amount)
                .balanceAfter(account.getBalance())
                .description("Para yatırma: " + amount + " TL")
                .account(account)
                .build();

        return transactionRepository.save(transaction);
    }
}
