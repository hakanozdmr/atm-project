package com.atm.util;

import com.atm.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Random;

/**
 * Utility for generating unique bank account numbers.
 * Format: TR + 16 digits (e.g., TR1234567890123456)
 */
@Component
@RequiredArgsConstructor
public class AccountNumberGenerator {

    private final AccountRepository accountRepository;
    private static final Random RANDOM = new Random();

    public String generate() {
        String accountNumber;
        do {
            accountNumber = "TR" + generateDigits(16);
        } while (accountRepository.existsByAccountNumber(accountNumber));
        return accountNumber;
    }

    private String generateDigits(int length) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < length; i++) {
            sb.append(RANDOM.nextInt(10));
        }
        return sb.toString();
    }
}
