package com.example.demo.controllers;

import com.example.demo.components.Actor;
import com.example.demo.dtos.Requests.*;
import com.example.demo.responses.Views.*;
import com.example.demo.services.TeamService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
class TeamController {
    private final TeamService teams;

    TeamController(TeamService teams) { this.teams = teams; }

    @GetMapping("/students/available")
    List<UserView> available(@Actor Long actor) {
        return teams.available(actor);
    }

    @PostMapping("/students")
    @ResponseStatus(HttpStatus.CREATED)
    UserView createStudent(@Actor Long actor, @Valid @RequestBody NewStudent input) {
        return teams.createStudent(actor, input);
    }

    @PostMapping("/topics")
    @ResponseStatus(HttpStatus.CREATED)
    TopicView createTopic(@Actor Long actor, @Valid @RequestBody NewTopic input) {
        return teams.createTopic(actor, input);
    }

    @PostMapping("/topics/{id}/students")
    TopicView addStudents(@Actor Long actor, @PathVariable Long id, @Valid @RequestBody AddStudents input) {
        return teams.addStudents(actor, id, input);
    }
}
