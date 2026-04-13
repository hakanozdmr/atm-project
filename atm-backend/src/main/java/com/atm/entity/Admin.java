package com.atm.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Admin (Bank) entity - manages multiple Customer accounts.
 * Relationship: Admin (1) ----< Customer (N)
 *
 * Design Pattern: Repository Pattern via AdminRepository.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@DiscriminatorValue("Admin")
public class Admin extends User {

    /**
     * One Admin manages many Customers.
     * Bidirectional: Customer has @ManyToOne Admin.
     */
    @OneToMany(mappedBy = "admin", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Customer> customers = new ArrayList<>();

    public void addCustomer(Customer customer) {
        customers.add(customer);
        customer.setAdmin(this);
    }

    public void removeCustomer(Customer customer) {
        customers.remove(customer);
        customer.setAdmin(null);
    }
}
