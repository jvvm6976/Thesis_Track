package com.example.demo.dtos;

import com.example.demo.model.Comment;
import com.example.demo.model.Review;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public final class Requests {
    private Requests() {}

    public record Login(@Email @NotBlank @Size(max=254) String email,
                        @NotBlank @Size(max=72) String password) {}

    public record TaskInput(@NotBlank @Size(max=200) String name,
                            @Size(max=2000) String description,
                            @NotNull @Positive @DecimalMax("100") @Digits(integer=3, fraction=2) BigDecimal weight,
                            @NotNull LocalDate deadline) {}

    public record Submit(@Positive @NotNull Long documentId) {}

    public record ReviewInput(@Positive @NotNull Long documentId,
                              @NotNull Review.Decision decision, @Size(max=2000) String content) {}

    public record NewComment(@NotBlank @Size(max=2000) String content, @Positive Long parentId,
                             @Size(max=2000) String selectedText, JsonNode anchorData) {
        public NewComment {
            if (anchorData != null && anchorData.isNull()) anchorData = null;
        }
    }

    public record EditComment(@Size(max=2000) String content, Comment.Status status) {}
}
