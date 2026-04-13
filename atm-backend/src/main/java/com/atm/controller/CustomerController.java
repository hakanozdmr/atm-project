package com.atm.controller;

import com.atm.dto.request.DepositRequest;
import com.atm.dto.request.TransferRequest;
import com.atm.dto.request.WithdrawRequest;
import com.atm.dto.response.ApiResponse;
import com.atm.dto.response.PagedResponse;
import com.atm.dto.response.TransactionResponse;
import com.atm.dto.response.UserResponse;
import com.atm.service.interfaces.ICustomerService;
import com.atm.service.interfaces.ITransactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/**
 * Customer controller - banking operations for authenticated customers.
 * All endpoints require ROLE_CUSTOMER.
 */
@RestController
@RequestMapping("/api/customer")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Customer", description = "Müşteri işlemleri: para yatırma, çekme, havale")
@SecurityRequirement(name = "bearerAuth")
public class CustomerController {

    private final ITransactionService transactionService;
    private final ICustomerService customerService;

    @GetMapping("/profile")
    @Operation(summary = "Müşteri profili ve bakiye bilgisi")
    public ResponseEntity<ApiResponse<UserResponse>> getProfile(
            @AuthenticationPrincipal UserDetails userDetails) {

        UserResponse profile = customerService.getProfile(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PostMapping("/deposit")
    @Operation(summary = "Para yatırma")
    public ResponseEntity<ApiResponse<TransactionResponse>> deposit(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody DepositRequest request) {

        TransactionResponse response = transactionService.deposit(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Para yatırma işlemi başarılı.", response));
    }

    @PostMapping("/withdraw")
    @Operation(summary = "Para çekme", description = "Bakiye yetersizse işlem reddedilir.")
    public ResponseEntity<ApiResponse<TransactionResponse>> withdraw(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody WithdrawRequest request) {

        TransactionResponse response = transactionService.withdraw(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Para çekme işlemi başarılı.", response));
    }

    @PostMapping("/transfer")
    @Operation(summary = "Havale", description = "Başka hesaba para transferi.")
    public ResponseEntity<ApiResponse<TransactionResponse>> transfer(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody TransferRequest request) {

        TransactionResponse response = transactionService.transfer(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Havale işlemi başarılı.", response));
    }

    @GetMapping("/transactions")
    @Operation(summary = "İşlem geçmişi (sayfalı)")
    public ResponseEntity<ApiResponse<PagedResponse<TransactionResponse>>> getTransactionHistory(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        PagedResponse<TransactionResponse> history =
                transactionService.getTransactionHistory(userDetails.getUsername(), page, size);
        return ResponseEntity.ok(ApiResponse.success(history));
    }
}
