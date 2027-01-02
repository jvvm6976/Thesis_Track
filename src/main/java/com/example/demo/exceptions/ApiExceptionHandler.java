package com.example.demo.exceptions;

import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

@RestControllerAdvice
class ApiExceptionHandler {
    record ErrorBody(String message) {}

    @ExceptionHandler(ApiError.class)
    ResponseEntity<ErrorBody> api(ApiError error) {
        return ResponseEntity.status(error.getStatusCode()).body(new ErrorBody(error.getReason()));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    ResponseEntity<ErrorBody> tooLarge() {
        return ResponseEntity.status(413).body(new ErrorBody("Dung lượng tối đa là 30 MB mỗi tệp."));
    }

    @ExceptionHandler({MethodArgumentNotValidException.class, HttpMessageNotReadableException.class,
            MissingServletRequestPartException.class, MultipartException.class, MethodArgumentTypeMismatchException.class})
    ResponseEntity<ErrorBody> invalid() {
        return ResponseEntity.badRequest().body(new ErrorBody("Dữ liệu chưa đầy đủ hoặc không hợp lệ."));
    }
}
