package com.atm.entity;

import com.atm.enums.TransactionType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

/**
 * Transaction entity - records every ATM operation.
 * Every deposit, withdrawal, and transfer is saved here.
 * Also logged to file via LoggingAspect + FileLogger.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "transactions")
public class Transaction extends BaseEntity {

    @Enumerated(EnumType.STRING)
    @Column(name = "transaction_type", nullable = false)
    private TransactionType transactionType;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Column(name = "balance_after", nullable = false, precision = 15, scale = 2)
    private BigDecimal balanceAfter;

    @Column(length = 500)
    private String description;

    /**
     * Optional: for transfer transactions - target account number.
     */
    @Column(name = "target_account_number")
    private String targetAccountNumber;

    /**
     * Many transactions belong to one Account.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false)
    private Account account;
}
