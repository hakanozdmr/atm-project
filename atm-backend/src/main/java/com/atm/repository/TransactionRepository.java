package com.atm.repository;

import com.atm.entity.Transaction;
import com.atm.enums.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    /**
     * Paginated transaction history for a specific account.
     */
    Page<Transaction> findByAccountIdOrderByCreatedAtDesc(Long accountId, Pageable pageable);

    /**
     * Filter transactions by type for an account.
     */
    List<Transaction> findByAccountIdAndTransactionType(Long accountId, TransactionType type);

    /**
     * Total deposited amount for an account.
     */
    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.account.id = :accountId AND t.transactionType = 'DEPOSIT'")
    BigDecimal sumDepositsByAccountId(@Param("accountId") Long accountId);

    /**
     * Total withdrawn amount for an account.
     */
    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.account.id = :accountId AND t.transactionType = 'WITHDRAWAL'")
    BigDecimal sumWithdrawalsByAccountId(@Param("accountId") Long accountId);
}
