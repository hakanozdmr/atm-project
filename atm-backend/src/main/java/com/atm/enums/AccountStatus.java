package com.atm.enums;

/**
 * Status of a bank account.
 */
public enum AccountStatus {
    ACTIVE("Aktif"),
    BLOCKED("Bloke"),
    CLOSED("Kapalı");

    private final String description;

    AccountStatus(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }
}
