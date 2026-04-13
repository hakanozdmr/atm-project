package com.atm.service.interfaces;

import com.atm.dto.request.LoginRequest;
import com.atm.dto.request.RegisterRequest;
import com.atm.dto.response.AuthResponse;
import com.atm.dto.response.UserResponse;

/**
 * Authentication service interface.
 * Dependency Inversion Principle: controllers depend on this abstraction.
 */
public interface IAuthService {

    AuthResponse login(LoginRequest request, String ipAddress);

    UserResponse register(RegisterRequest request);
}
