package com.atm.service.interfaces;

import com.atm.dto.response.UserResponse;

/**
 * Customer profile service interface.
 */
public interface ICustomerService {

    UserResponse getProfile(String username);
}
