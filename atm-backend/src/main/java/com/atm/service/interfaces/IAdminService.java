package com.atm.service.interfaces;

import com.atm.dto.response.PagedResponse;
import com.atm.dto.response.UserResponse;

import java.util.List;

/**
 * Admin service interface for bank management operations.
 */
public interface IAdminService {

    /**
     * Get all customers with pagination.
     */
    PagedResponse<UserResponse> getAllCustomers(String adminUsername, int page, int size);

    /**
     * Get customer detail by ID (includes account & transaction info).
     */
    UserResponse getCustomerDetail(Long customerId);

    /**
     * Get customers who logged in today.
     */
    List<UserResponse> getTodayLoggedInCustomers();

    /**
     * Search customers by name/username.
     */
    List<UserResponse> searchCustomers(String adminUsername, String query);

    /**
     * Block/unblock a customer account.
     */
    UserResponse toggleCustomerBlock(Long customerId);
}
