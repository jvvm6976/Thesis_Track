package com.example.demo.exceptions;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class ApiError extends ResponseStatusException {
    public ApiError(HttpStatus status, String message) {
        super(status, message);
    }

    public static ApiError missing() {
        return new ApiError(HttpStatus.NOT_FOUND, "Không tìm thấy dữ liệu.");
    }

    public static ApiError forbidden() {
        return new ApiError(HttpStatus.FORBIDDEN, "Bạn không có quyền thực hiện thao tác này.");
    }

    public static ApiError conflict(String message) {
        return new ApiError(HttpStatus.CONFLICT, message);
    }

    public static ApiError invalid(String message) {
        return new ApiError(HttpStatus.BAD_REQUEST, message);
    }
}
