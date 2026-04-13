package com.atm.service.impl;

import com.atm.dto.request.LoginRequest;
import com.atm.dto.request.RegisterRequest;
import com.atm.dto.response.AuthResponse;
import com.atm.dto.response.UserResponse;
import com.atm.entity.Account;
import com.atm.entity.Admin;
import com.atm.entity.Customer;
import com.atm.enums.AccountStatus;
import com.atm.enums.Role;
import com.atm.exception.AccountBlockedException;
import com.atm.exception.AtmException;
import com.atm.repository.AdminRepository;
import com.atm.repository.CustomerRepository;
import com.atm.repository.UserRepository;
import com.atm.security.JwtTokenProvider;
import com.atm.security.UserPrincipal;
import com.atm.service.interfaces.IAuthService;
import com.atm.util.AccountNumberGenerator;
import com.atm.util.FileLogger;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Authentication service implementation.
 * Handles login (with 3-attempt block logic) and registration.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements IAuthService {

    private static final int MAX_LOGIN_ATTEMPTS = 3;

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final AccountNumberGenerator accountNumberGenerator;
    private final FileLogger fileLogger;

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request, String ipAddress) {
        // Check if user exists and is not blocked before trying Spring Security auth
        Optional<com.atm.entity.User> optionalUser = userRepository.findByUsername(request.getUsername());

        if (optionalUser.isPresent()) {
            com.atm.entity.User user = optionalUser.get();

            if (user.isBlocked()) {
                fileLogger.logLogin(request.getUsername(), false, ipAddress);
                throw new AccountBlockedException(
                        "Hesabınız bloke edilmiştir. " + MAX_LOGIN_ATTEMPTS +
                        " başarısız giriş denemesi. Lütfen bankanızla iletişime geçin.");
            }

            // Validate password manually to handle attempt counting
            if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                user.setLoginAttempts(user.getLoginAttempts() + 1);
                int remaining = MAX_LOGIN_ATTEMPTS - user.getLoginAttempts();

                if (user.getLoginAttempts() >= MAX_LOGIN_ATTEMPTS) {
                    user.setBlocked(true);
                    userRepository.save(user);
                    fileLogger.logLogin(request.getUsername(), false, ipAddress);
                    throw new AccountBlockedException(
                            "Hesabınız bloke edildi. Çok fazla başarısız giriş denemesi yaptınız.");
                }

                userRepository.save(user);
                fileLogger.logLogin(request.getUsername(), false, ipAddress);
                throw new AtmException(
                        "Şifre hatalı. Kalan deneme hakkı: " + remaining, HttpStatus.UNAUTHORIZED);
            }

            // Successful login - reset attempts
            user.setLoginAttempts(0);
            user.setLastLoginDate(LocalDateTime.now());
            userRepository.save(user);
        }

        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );

            String token = tokenProvider.generateToken(authentication);
            UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();

            fileLogger.logLogin(request.getUsername(), true, ipAddress);
            log.info("User logged in successfully: {}", request.getUsername());

            return AuthResponse.builder()
                    .token(token)
                    .tokenType("Bearer")
                    .userId(principal.getId())
                    .username(principal.getUsername())
                    .fullName(optionalUser.map(com.atm.entity.User::getFullName).orElse(""))
                    .role(principal.getRole())
                    .build();

        } catch (BadCredentialsException e) {
            fileLogger.logLogin(request.getUsername(), false, ipAddress);
            throw new AtmException("Kullanıcı adı veya şifre hatalı.", HttpStatus.UNAUTHORIZED);
        }
    }

    @Override
    @Transactional
    public UserResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new AtmException("Bu kullanıcı adı zaten kullanılmaktadır.", HttpStatus.CONFLICT);
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AtmException("Bu e-posta adresi zaten kayıtlıdır.", HttpStatus.CONFLICT);
        }

        // Get the default admin (bank) to assign the new customer to
        Admin admin = adminRepository.findAll().stream()
                .findFirst()
                .orElseThrow(() -> new AtmException("Sistem hatası: Admin bulunamadı.", HttpStatus.INTERNAL_SERVER_ERROR));

        // Create new customer
        Customer customer = new Customer();
        customer.setUsername(request.getUsername());
        customer.setEmail(request.getEmail());
        customer.setPassword(passwordEncoder.encode(request.getPassword())); // BCrypt masked
        customer.setFirstName(request.getFirstName());
        customer.setLastName(request.getLastName());
        customer.setPhoneNumber(request.getPhoneNumber());
        customer.setRole(Role.CUSTOMER);
        customer.setAdmin(admin);

        // Create account for the customer
        Account account = Account.builder()
                .accountNumber(accountNumberGenerator.generate())
                .balance(BigDecimal.ZERO)
                .status(AccountStatus.ACTIVE)
                .customer(customer)
                .build();

        customer.setAccount(account);
        admin.getCustomers().add(customer);

        customerRepository.save(customer);

        log.info("New customer registered: {}, account: {}", customer.getUsername(), account.getAccountNumber());

        return UserResponse.builder()
                .id(customer.getId())
                .username(customer.getUsername())
                .email(customer.getEmail())
                .firstName(customer.getFirstName())
                .lastName(customer.getLastName())
                .phoneNumber(customer.getPhoneNumber())
                .role(customer.getRole())
                .accountNumber(account.getAccountNumber())
                .balance("0.00")
                .accountStatus(account.getStatus().getDescription())
                .build();
    }
}
