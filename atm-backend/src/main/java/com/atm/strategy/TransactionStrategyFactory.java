package com.atm.strategy;

import com.atm.enums.TransactionType;
import com.atm.exception.AtmException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/**
 * Factory Pattern - returns the correct TransactionStrategy based on transaction type.
 *
 * Design Patterns used:
 * - Strategy: TransactionStrategy interface with multiple concrete implementations
 * - Factory: This class creates/returns the correct strategy
 */
@Component
@RequiredArgsConstructor
public class TransactionStrategyFactory {

    private final DepositStrategy depositStrategy;
    private final WithdrawStrategy withdrawStrategy;
    private final TransferStrategy transferStrategy;

    public TransactionStrategy getStrategy(TransactionType type) {
        return switch (type) {
            case DEPOSIT -> depositStrategy;
            case WITHDRAWAL -> withdrawStrategy;
            case TRANSFER -> transferStrategy;
            default -> throw new AtmException(
                    "Bilinmeyen işlem türü: " + type, HttpStatus.BAD_REQUEST);
        };
    }
}
