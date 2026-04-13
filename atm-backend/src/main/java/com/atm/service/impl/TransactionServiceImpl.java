package com.atm.service.impl;

import com.atm.dto.request.DepositRequest;
import com.atm.dto.request.TransferRequest;
import com.atm.dto.request.WithdrawRequest;
import com.atm.dto.response.PagedResponse;
import com.atm.dto.response.TransactionResponse;
import com.atm.entity.Account;
import com.atm.entity.Customer;
import com.atm.entity.Transaction;
import com.atm.enums.TransactionType;
import com.atm.exception.AccountBlockedException;
import com.atm.exception.UserNotFoundException;
import com.atm.repository.CustomerRepository;
import com.atm.repository.TransactionRepository;
import com.atm.service.interfaces.ITransactionService;
import com.atm.strategy.TransactionStrategyFactory;
import com.atm.util.FileLogger;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Transaction service implementation.
 * Uses Strategy Pattern via TransactionStrategyFactory for deposit/withdraw/transfer.
 * Uses Stream API for mapping results.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class TransactionServiceImpl implements ITransactionService {

    private final CustomerRepository customerRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionStrategyFactory strategyFactory;
    private final FileLogger fileLogger;

    @Override
    @Transactional
    public TransactionResponse deposit(String username, DepositRequest request) {
        Customer customer = getActiveCustomer(username);
        Account account = customer.getAccount();

        Transaction transaction = strategyFactory
                .getStrategy(TransactionType.DEPOSIT)
                .execute(account, request.getAmount(), null);

        fileLogger.logTransaction(username, account.getAccountNumber(),
                "DEPOSIT", request.getAmount().toString(), account.getBalance().toString());

        return mapToResponse(transaction);
    }

    @Override
    @Transactional
    public TransactionResponse withdraw(String username, WithdrawRequest request) {
        Customer customer = getActiveCustomer(username);
        Account account = customer.getAccount();

        Transaction transaction = strategyFactory
                .getStrategy(TransactionType.WITHDRAWAL)
                .execute(account, request.getAmount(), null);

        fileLogger.logTransaction(username, account.getAccountNumber(),
                "WITHDRAWAL", request.getAmount().toString(), account.getBalance().toString());

        return mapToResponse(transaction);
    }

    @Override
    @Transactional
    public TransactionResponse transfer(String username, TransferRequest request) {
        Customer customer = getActiveCustomer(username);
        Account account = customer.getAccount();

        Transaction transaction = strategyFactory
                .getStrategy(TransactionType.TRANSFER)
                .execute(account, request.getAmount(), request.getTargetAccountNumber());

        fileLogger.logTransaction(username, account.getAccountNumber(),
                "TRANSFER->" + request.getTargetAccountNumber(),
                request.getAmount().toString(), account.getBalance().toString());

        return mapToResponse(transaction);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<TransactionResponse> getTransactionHistory(String username, int page, int size) {
        Customer customer = getActiveCustomer(username);
        Pageable pageable = PageRequest.of(page, size);

        Page<Transaction> transactionPage = transactionRepository
                .findByAccountIdOrderByCreatedAtDesc(customer.getAccount().getId(), pageable);

        // Stream API: map Transaction list to TransactionResponse list
        List<TransactionResponse> content = transactionPage.getContent().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        return PagedResponse.<TransactionResponse>builder()
                .content(content)
                .pageNumber(transactionPage.getNumber())
                .pageSize(transactionPage.getSize())
                .totalElements(transactionPage.getTotalElements())
                .totalPages(transactionPage.getTotalPages())
                .first(transactionPage.isFirst())
                .last(transactionPage.isLast())
                .build();
    }

    // -- Private helpers --

    private Customer getActiveCustomer(String username) {
        Customer customer = customerRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(username));

        if (customer.isBlocked()) {
            throw new AccountBlockedException();
        }

        return customer;
    }

    private TransactionResponse mapToResponse(Transaction t) {
        return TransactionResponse.builder()
                .id(t.getId())
                .transactionType(t.getTransactionType())
                .transactionTypeDescription(t.getTransactionType().getDescription())
                .amount(t.getAmount())
                .balanceAfter(t.getBalanceAfter())
                .description(t.getDescription())
                .targetAccountNumber(t.getTargetAccountNumber())
                .createdAt(t.getCreatedAt())
                .build();
    }
}
