package com.atm.dto.response;

import com.atm.enums.TransactionType;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransactionResponse {

    private Long id;
    private TransactionType transactionType;
    private String transactionTypeDescription;
    private BigDecimal amount;
    private BigDecimal balanceAfter;
    private String description;
    private String targetAccountNumber;
    private LocalDateTime createdAt;
}
