package com.example.demo.dtos;

import com.example.demo.model.Comment;
import com.example.demo.model.Review;
import com.example.demo.model.Topic;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

public final class Requests {
    private Requests() {}

    public record Login(@Email @NotBlank @Size(max=254) String email,
                        @NotBlank @Size(max=72) String password) {}

    public record NewStudent(@NotBlank @Size(max=160) String fullName,
                             @NotBlank @Email @Size(max=254) String email,
                             @NotBlank @Size(min=8, max=72) String password) {
        public NewStudent {
            if (fullName != null) fullName = fullName.strip();
            if (email != null) email = email.strip().toLowerCase(Locale.ROOT);
        }
    }

    public record NewTopic(@NotBlank @Size(max=500) String name,
                           @NotEmpty @Size(max=Topic.MAX_STUDENTS) List<@NotNull @Positive Long> studentIds) {}

    public record AddStudents(@NotEmpty @Size(max=Topic.MAX_STUDENTS) List<@NotNull @Positive Long> studentIds) {}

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
