package com.jgroup.jtasks.commons;

public class InvalidOTPException extends RuntimeException {

    public InvalidOTPException(String message) {
        super(message);
    }
}