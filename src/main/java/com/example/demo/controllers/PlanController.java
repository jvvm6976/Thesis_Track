package com.example.demo.controllers;

import com.example.demo.components.Actor;
import com.example.demo.dtos.Requests.*;
import com.example.demo.responses.Views.*;
import com.example.demo.services.PlanService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
class PlanController {
    private final PlanService plans;
    PlanController(PlanService plans) { this.plans = plans; }

    @GetMapping("/topics")
    List<TopicView> topics(@Actor Long actor) { return plans.list(actor); }

    @GetMapping("/topics/{id}")
    TopicView topic(@Actor Long actor, @PathVariable Long id) { return plans.topic(actor, id); }

    @GetMapping("/topics/{id}/tasks")
    List<TaskView> tasks(@Actor Long actor, @PathVariable Long id) { return plans.topic(actor, id).tasks(); }

    @PostMapping("/topics/{id}/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    TaskView add(@Actor Long actor, @PathVariable Long id, @Valid @RequestBody TaskInput input) {
        return plans.add(actor, id, input);
    }

    @PatchMapping("/tasks/{id}")
    TaskView edit(@Actor Long actor, @PathVariable Long id, @Valid @RequestBody TaskInput input) {
        return plans.edit(actor, id, input);
    }

    @DeleteMapping("/tasks/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@Actor Long actor, @PathVariable Long id) { plans.delete(actor, id); }

    @PostMapping("/tasks/{id}/submit")
    TaskView submit(@Actor Long actor, @PathVariable Long id, @Valid @RequestBody Submit input) {
        return plans.submit(actor, id, input);
    }

    @PostMapping("/tasks/{id}/review")
    TaskView review(@Actor Long actor, @PathVariable Long id, @Valid @RequestBody ReviewInput input) {
        return plans.review(actor, id, input);
    }
}
