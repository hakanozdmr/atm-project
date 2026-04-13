package com.atm.dto.response;

import com.atm.enums.Role;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserResponse {

    private Long id;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private Role role;
    private boolean isBlocked;
    private LocalDateTime lastLoginDate;
    private LocalDateTime createdAt;

    // Account info (for customers)
    private String accountNumber;
    private String balance;
    private String accountStatus;
}
