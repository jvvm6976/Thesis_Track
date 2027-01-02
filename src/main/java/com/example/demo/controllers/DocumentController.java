package com.example.demo.controllers;

import com.example.demo.components.Actor;
import com.example.demo.responses.Views.DocumentView;
import com.example.demo.responses.Views.PlanFileView;
import com.example.demo.services.DocumentService;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
class DocumentController {
    private final DocumentService documents;
    DocumentController(DocumentService documents) { this.documents = documents; }

    @GetMapping("/tasks/{id}/documents")
    List<DocumentView> list(@Actor Long actor, @PathVariable Long id) { return documents.list(actor, id); }

    @PostMapping(value="/tasks/{id}/documents", consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    DocumentView upload(@Actor Long actor, @PathVariable Long id, @RequestPart MultipartFile file) {
        return documents.upload(actor, id, file);
    }

    @PostMapping(value="/topics/{id}/plan", consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    PlanFileView replacePlan(@Actor Long actor, @PathVariable Long id, @RequestPart MultipartFile file) {
        return documents.replacePlan(actor, id, file);
    }

    @GetMapping("/topics/{id}/plan/file")
    ResponseEntity<InputStreamResource> planFile(@Actor Long actor, @PathVariable Long id) {
        return attachment(documents.downloadPlan(actor, id));
    }

    @GetMapping("/documents/{id}/file")
    ResponseEntity<InputStreamResource> file(@Actor Long actor, @PathVariable Long id) {
        return attachment(documents.download(actor, id));
    }

    private ResponseEntity<InputStreamResource> attachment(DocumentService.Download doc) {
        var disposition = ContentDisposition.attachment().filename(doc.name(), StandardCharsets.UTF_8).build();
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(doc.mime()))
            .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString()).contentLength(doc.size())
            .cacheControl(CacheControl.noStore()).body(new InputStreamResource(doc.stream()));
    }
}
