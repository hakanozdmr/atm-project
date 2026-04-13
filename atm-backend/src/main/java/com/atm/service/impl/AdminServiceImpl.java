package com.atm.service.impl;

import com.atm.dto.response.PagedResponse;
import com.atm.dto.response.UserResponse;
import com.atm.entity.Admin;
import com.atm.entity.Customer;
import com.atm.exception.AtmException;
import com.atm.exception.UserNotFoundException;
import com.atm.repository.AdminRepository;
import com.atm.repository.CustomerRepository;
import com.atm.repository.UserRepository;
import com.atm.service.interfaces.IAdminService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Admin service implementation.
 * Admin can view all customers, track today's logins, and manage accounts.
 * Uses Stream API for list transformations.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements IAdminService {

    private final CustomerRepository customerRepository;
    private final AdminRepository adminRepository;
    private final UserRepository userRepository;
    private final CustomerServiceImpl customerService;

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<UserResponse> getAllCustomers(String adminUsername, int page, int size) {
        Admin admin = getAdmin(adminUsername);

        Page<Customer> customerPage = customerRepository
                .findByAdminIdWithAccount(admin.getId(), PageRequest.of(page, size));

        // Stream API: map to DTO
        List<UserResponse> content = customerPage.getContent().stream()
                .map(customerService::mapToResponse)
                .collect(Collectors.toList());

        return PagedResponse.<UserResponse>builder()
                .content(content)
                .pageNumber(customerPage.getNumber())
                .pageSize(customerPage.getSize())
                .totalElements(customerPage.getTotalElements())
                .totalPages(customerPage.getTotalPages())
                .first(customerPage.isFirst())
                .last(customerPage.isLast())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCustomerDetail(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new UserNotFoundException(customerId));
        return customerService.mapToResponse(customer);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getTodayLoggedInCustomers() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);

        // Stream API: filter + map using Optional pattern
        return customerRepository
                .findCustomersLoggedInBetween(startOfDay, endOfDay)
                .stream()
                .map(customerService::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> searchCustomers(String adminUsername, String query) {
        Admin admin = getAdmin(adminUsername);

        return customerRepository.searchCustomers(admin.getId(), query)
                .stream()
                .map(customerService::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UserResponse toggleCustomerBlock(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new UserNotFoundException(customerId));

        customer.setBlocked(!customer.isBlocked());
        if (!customer.isBlocked()) {
            customer.setLoginAttempts(0); // Reset attempts when unblocking
        }

        customerRepository.save(customer);
        log.info("Customer {} {} by admin", customer.getUsername(),
                customer.isBlocked() ? "BLOCKED" : "UNBLOCKED");

        return customerService.mapToResponse(customer);
    }

    private Admin getAdmin(String adminUsername) {
        return adminRepository.findByUsername(adminUsername)
                .orElseThrow(() -> new AtmException(
                        "Admin bulunamadı: " + adminUsername, HttpStatus.NOT_FOUND));
    }
}
