package com.atm.exception;

import org.springframework.http.HttpStatus;

/**
 * Base custom exception for ATM application.
 * All domain-specific exceptions extend this.
 */
public class AtmException extends RuntimeException {

    private final HttpStatus httpStatus;

    public AtmException(String message, HttpStatus httpStatus) {
        super(message);
        this.httpStatus = httpStatus;
    }

    public HttpStatus getHttpStatus() {
        return httpStatus;
    }
}
