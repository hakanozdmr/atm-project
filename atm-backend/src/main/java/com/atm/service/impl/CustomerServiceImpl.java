package com.atm.service.impl;

import com.atm.dto.response.UserResponse;
import com.atm.entity.Customer;
import com.atm.exception.UserNotFoundException;
import com.atm.repository.CustomerRepository;
import com.atm.service.interfaces.ICustomerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Customer profile service implementation.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements ICustomerService {

    private final CustomerRepository customerRepository;

    @Override
    @Transactional(readOnly = true)
    public UserResponse getProfile(String username) {
        Customer customer = customerRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(username));

        return mapToResponse(customer);
    }

    public UserResponse mapToResponse(Customer customer) {
        return UserResponse.builder()
                .id(customer.getId())
                .username(customer.getUsername())
                .email(customer.getEmail())
                .firstName(customer.getFirstName())
                .lastName(customer.getLastName())
                .phoneNumber(customer.getPhoneNumber())
                .role(customer.getRole())
                .isBlocked(customer.isBlocked())
                .lastLoginDate(customer.getLastLoginDate())
                .createdAt(customer.getCreatedAt())
                .accountNumber(customer.getAccount().getAccountNumber())
                .balance(customer.getAccount().getBalance().toString())
                .accountStatus(customer.getAccount().getStatus().getDescription())
                .build();
    }
}
