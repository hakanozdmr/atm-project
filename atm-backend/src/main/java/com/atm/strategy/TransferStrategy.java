package com.atm.strategy;

import com.atm.entity.Account;
import com.atm.entity.Transaction;
import com.atm.enums.TransactionType;
import com.atm.exception.AtmException;
import com.atm.exception.InsufficientFundsException;
import com.atm.repository.AccountRepository;
import com.atm.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Transfer strategy - moves money between accounts.
 * Both source and target accounts are updated in one operation.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class TransferStrategy implements TransactionStrategy {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    @Override
    public Transaction execute(Account sourceAccount, BigDecimal amount, String targetAccountNumber) {
        log.info("Transfer strategy executing: from={}, to={}, amount={}",
                sourceAccount.getAccountNumber(), targetAccountNumber, amount);

        if (!sourceAccount.hasSufficientFunds(amount)) {
            throw new InsufficientFundsException(
                    String.format("Yetersiz bakiye. Mevcut: %.2f TL, Havale edilmek istenen: %.2f TL",
                            sourceAccount.getBalance(), amount)
            );
        }

        Account targetAccount = accountRepository.findByAccountNumber(targetAccountNumber)
                .orElseThrow(() -> new AtmException(
                        "Hedef hesap bulunamadı: " + targetAccountNumber, HttpStatus.NOT_FOUND));

        if (sourceAccount.getAccountNumber().equals(targetAccountNumber)) {
            throw new AtmException("Kendi hesabınıza havale yapamazsınız.", HttpStatus.BAD_REQUEST);
        }

        // Debit source
        sourceAccount.withdraw(amount);
        accountRepository.save(sourceAccount);

        // Credit target
        targetAccount.deposit(amount);
        accountRepository.save(targetAccount);

        // Record outgoing transfer
        Transaction outgoing = Transaction.builder()
                .transactionType(TransactionType.TRANSFER)
                .amount(amount)
                .balanceAfter(sourceAccount.getBalance())
                .description("Havale gönderildi -> " + targetAccountNumber + " | " + amount + " TL")
                .targetAccountNumber(targetAccountNumber)
                .account(sourceAccount)
                .build();

        // Record incoming transfer on target
        Transaction incoming = Transaction.builder()
                .transactionType(TransactionType.DEPOSIT)
                .amount(amount)
                .balanceAfter(targetAccount.getBalance())
                .description("Havale alındı <- " + sourceAccount.getAccountNumber() + " | " + amount + " TL")
                .targetAccountNumber(sourceAccount.getAccountNumber())
                .account(targetAccount)
                .build();

        transactionRepository.save(incoming);
        return transactionRepository.save(outgoing);
    }
}
