package com.atm.repository;

import com.atm.entity.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Optional<Customer> findByUsername(String username);

    /**
     * Admin tracks customers who logged in today.
     * SQL INNER JOIN: users JOIN accounts ON customer_id
     */
    @Query("SELECT c FROM Customer c JOIN FETCH c.account a " +
           "WHERE c.lastLoginDate >= :startOfDay AND c.lastLoginDate < :endOfDay")
    List<Customer> findCustomersLoggedInBetween(
            @Param("startOfDay") LocalDateTime startOfDay,
            @Param("endOfDay") LocalDateTime endOfDay
    );

    /**
     * Paginated customer list for admin dashboard.
     * Uses SQL INNER JOIN to fetch account info alongside customer.
     */
    @Query("SELECT c FROM Customer c JOIN FETCH c.account WHERE c.admin.id = :adminId")
    Page<Customer> findByAdminIdWithAccount(@Param("adminId") Long adminId, Pageable pageable);

    /**
     * Search customers by name or username (for admin filter).
     */
    @Query("SELECT c FROM Customer c JOIN FETCH c.account a " +
           "WHERE c.admin.id = :adminId " +
           "AND (LOWER(c.firstName) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(c.lastName) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(c.username) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Customer> searchCustomers(@Param("adminId") Long adminId, @Param("query") String query);
}
