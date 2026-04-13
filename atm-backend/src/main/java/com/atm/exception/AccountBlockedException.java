package com.atm.exception;

import org.springframework.http.HttpStatus;

/**
 * Thrown when a blocked account or user attempts an operation.
 */
public class AccountBlockedException extends AtmException {

    public AccountBlockedException(String message) {
        super(message, HttpStatus.FORBIDDEN);
    }

    public AccountBlockedException() {
        super("Hesabınız bloke edilmiştir. Lütfen bankanızla iletişime geçin.", HttpStatus.FORBIDDEN);
    }
}
