package com.atm.exception;

import org.springframework.http.HttpStatus;

/**
 * Thrown when a customer tries to withdraw more than their balance.
 */
public class InsufficientFundsException extends AtmException {

    public InsufficientFundsException(String message) {
        super(message, HttpStatus.BAD_REQUEST);
    }

    public InsufficientFundsException() {
        super("Yetersiz bakiye. Lütfen çekmek istediğiniz tutarı kontrol edin.", HttpStatus.BAD_REQUEST);
    }
}
