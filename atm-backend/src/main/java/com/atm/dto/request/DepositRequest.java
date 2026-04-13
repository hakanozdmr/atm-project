package com.atm.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DepositRequest {

    @NotNull(message = "Tutar boş olamaz.")
    @DecimalMin(value = "1.00", message = "Minimum para yatırma tutarı 1 TL'dir.")
    private BigDecimal amount;
}
