package com.atm.controller;

import com.atm.dto.response.ApiResponse;
import com.atm.dto.response.PagedResponse;
import com.atm.dto.response.UserResponse;
import com.atm.service.interfaces.IAdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Admin controller - bank management operations.
 * All endpoints require ROLE_ADMIN.
 * Admin can view all customers, track daily logins, and manage accounts.
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin", description = "Banka yönetim işlemleri")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    private final IAdminService adminService;

    @GetMapping("/customers")
    @Operation(summary = "Tüm müşteriler (sayfalı)",
               description = "Admin paneli - tüm müşterileri listeler (SQL INNER JOIN)")
    public ResponseEntity<ApiResponse<PagedResponse<UserResponse>>> getAllCustomers(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        PagedResponse<UserResponse> customers =
                adminService.getAllCustomers(userDetails.getUsername(), page, size);
        return ResponseEntity.ok(ApiResponse.success(customers));
    }

    @GetMapping("/customers/{id}")
    @Operation(summary = "Müşteri detayı",
               description = "Belirtilen müşterinin bilgileri ve bakiyesi")
    public ResponseEntity<ApiResponse<UserResponse>> getCustomerDetail(@PathVariable Long id) {
        UserResponse customer = adminService.getCustomerDetail(id);
        return ResponseEntity.ok(ApiResponse.success(customer));
    }

    @GetMapping("/customers/today-logins")
    @Operation(summary = "Bugün giriş yapan müşteriler",
               description = "Admin gün içinde sisteme giren müşterileri takip eder")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getTodayLogins() {
        List<UserResponse> customers = adminService.getTodayLoggedInCustomers();
        return ResponseEntity.ok(
                ApiResponse.success("Bugün " + customers.size() + " müşteri giriş yaptı.", customers));
    }

    @GetMapping("/customers/search")
    @Operation(summary = "Müşteri arama")
    public ResponseEntity<ApiResponse<List<UserResponse>>> searchCustomers(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam String query) {

        List<UserResponse> customers = adminService.searchCustomers(userDetails.getUsername(), query);
        return ResponseEntity.ok(ApiResponse.success(customers));
    }

    @PutMapping("/customers/{id}/toggle-block")
    @Operation(summary = "Müşteri bloke/aktif et")
    public ResponseEntity<ApiResponse<UserResponse>> toggleBlock(@PathVariable Long id) {
        UserResponse customer = adminService.toggleCustomerBlock(id);
        String msg = customer.isBlocked() ? "Müşteri bloke edildi." : "Müşteri bloke kaldırıldı.";
        return ResponseEntity.ok(ApiResponse.success(msg, customer));
    }
}
