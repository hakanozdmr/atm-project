package com.atm.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TransferRequest {

    @NotBlank(message = "Hedef hesap numarası boş olamaz.")
    private String targetAccountNumber;

    @NotNull(message = "Tutar boş olamaz.")
    @DecimalMin(value = "1.00", message = "Minimum havale tutarı 1 TL'dir.")
    private BigDecimal amount;
}
