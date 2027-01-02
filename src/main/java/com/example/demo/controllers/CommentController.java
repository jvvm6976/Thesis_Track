package com.example.demo.controllers;

import com.example.demo.components.Actor;
import com.example.demo.dtos.Requests.*;
import com.example.demo.responses.Views.CommentView;
import com.example.demo.services.CommentService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
class CommentController {
    private final CommentService comments;
    CommentController(CommentService comments) { this.comments = comments; }

    @GetMapping("/documents/{id}/comments")
    List<CommentView> list(@Actor Long actor, @PathVariable Long id) { return comments.list(actor, id); }

    @PostMapping("/documents/{id}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    CommentView add(@Actor Long actor, @PathVariable Long id, @Valid @RequestBody NewComment input) {
        return comments.add(actor, id, input);
    }

    @PatchMapping("/comments/{id}")
    CommentView update(@Actor Long actor, @PathVariable Long id, @Valid @RequestBody EditComment input) {
        return comments.update(actor, id, input);
    }
}
