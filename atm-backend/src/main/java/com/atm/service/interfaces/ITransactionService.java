package com.atm.service.interfaces;

import com.atm.dto.request.DepositRequest;
import com.atm.dto.request.TransferRequest;
import com.atm.dto.request.WithdrawRequest;
import com.atm.dto.response.PagedResponse;
import com.atm.dto.response.TransactionResponse;

/**
 * Transaction service interface for customer banking operations.
 */
public interface ITransactionService {

    TransactionResponse deposit(String username, DepositRequest request);

    TransactionResponse withdraw(String username, WithdrawRequest request);

    TransactionResponse transfer(String username, TransferRequest request);

    PagedResponse<TransactionResponse> getTransactionHistory(String username, int page, int size);
}
