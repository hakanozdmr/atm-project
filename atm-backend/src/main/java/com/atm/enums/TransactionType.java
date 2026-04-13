package com.atm.enums;

/**
 * Types of ATM transactions.
 */
public enum TransactionType {
    DEPOSIT("Para Yatırma"),
    WITHDRAWAL("Para Çekme"),
    TRANSFER("Havale");

    private final String description;

    TransactionType(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }
}
