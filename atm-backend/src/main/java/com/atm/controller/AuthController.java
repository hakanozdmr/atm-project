package com.atm.controller;

import com.atm.dto.request.LoginRequest;
import com.atm.dto.request.RegisterRequest;
import com.atm.dto.response.ApiResponse;
import com.atm.dto.response.AuthResponse;
import com.atm.dto.response.UserResponse;
import com.atm.service.interfaces.IAuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Authentication controller - login and register endpoints.
 * Public endpoints (no JWT required).
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Giriş ve kayıt işlemleri")
public class AuthController {

    private final IAuthService authService;

    @PostMapping("/login")
    @Operation(summary = "Kullanıcı girişi", description = "3 başarısız denemede hesap bloke olur.")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest) {

        String ipAddress = httpRequest.getRemoteAddr();
        AuthResponse response = authService.login(request, ipAddress);
        return ResponseEntity.ok(ApiResponse.success("Giriş başarılı.", response));
    }

    @PostMapping("/register")
    @Operation(summary = "Yeni müşteri kaydı", description = "Şifre BCrypt ile hashlenerek kaydedilir.")
    public ResponseEntity<ApiResponse<UserResponse>> register(
            @Valid @RequestBody RegisterRequest request) {

        UserResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Kayıt başarılı. Hoş geldiniz!", response));
    }
}
