package com.atm.exception;

import org.springframework.http.HttpStatus;

public class UserNotFoundException extends AtmException {

    public UserNotFoundException(String username) {
        super("Kullanıcı bulunamadı: " + username, HttpStatus.NOT_FOUND);
    }

    public UserNotFoundException(Long id) {
        super("Kullanıcı bulunamadı. ID: " + id, HttpStatus.NOT_FOUND);
    }
}
