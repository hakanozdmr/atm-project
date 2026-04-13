package com.atm.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Customer (Bank Client) entity.
 * Each customer belongs to one Admin (bank).
 * Each customer has exactly one Account.
 *
 * Relationship:
 *   Admin (1) ----< Customer (N)   --> @ManyToOne admin
 *   Customer (1) ---< Account (1)  --> @OneToOne account
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@DiscriminatorValue("Customer")
public class Customer extends User {

    /**
     * Many Customers belong to one Admin.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "admin_id")
    private Admin admin;

    /**
     * Each Customer has one Account.
     * cascade = ALL ensures account is persisted/removed with customer.
     */
    @OneToOne(mappedBy = "customer", cascade = CascadeType.ALL, fetch = FetchType.EAGER, optional = false)
    private Account account;
}
