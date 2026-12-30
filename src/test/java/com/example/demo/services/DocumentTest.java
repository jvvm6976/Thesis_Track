package com.example.demo.services;

import com.example.demo.dtos.Requests.NewComment;
import com.example.demo.exceptions.ApiError;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

class DocumentTest {
    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void verifiesExtensionMimeSignatureAndFilename() {
        byte[] docx = DemoData.word("Tên đề tài", "Tiêu đề", "Nội dung");
        assertThat(Upload.validate("đồ án.docx", Upload.DOCX, docx).bytes()).isEqualTo(docx);
        assertThatThrownBy(() -> Upload.validate("../tệp.docx", Upload.DOCX, docx)).isInstanceOf(ApiError.class);
        assertThatThrownBy(() -> Upload.validate("file.pdf", Upload.PDF, docx)).isInstanceOf(ApiError.class);
        assertThatThrownBy(() -> Upload.validate("file.docx", Upload.PDF, docx)).isInstanceOf(ApiError.class);
        assertThatThrownBy(() -> Upload.validate("file.docx", Upload.DOCX, new byte[16])).isInstanceOf(ApiError.class);
    }

    @Test
    void handlesCommentsWithoutSelection() throws Exception {
        var input = mapper.readValue("""
            {"content":"Nội dung","anchorData":null}
            """, NewComment.class);
        CommentService.validateAnchor(Upload.DOCX, input);
    }

    @Test
    void anchorMustReferToTheCorrectDocumentType() throws Exception {
        var text = mapper.readTree("""
            {"type":"text","start":1,"end":4,"prefix":"a","suffix":"b"}
            """);
        var input = new NewComment("Nhận xét", null, "abc", text);
        CommentService.validateAnchor(Upload.DOCX, input);
        assertThatThrownBy(() -> CommentService.validateAnchor(Upload.PDF, input)).isInstanceOf(ApiError.class);
    }

    @Test
    void rejectsPixelCoordinates() throws Exception {
        var pdf = mapper.readTree("""
            {"type":"pdf","page":1,"rects":[{"x":400,"y":0.1,"w":0.2,"h":0.1}]}
            """);
        var input = new NewComment("Nhận xét", null, "abc", pdf);
        assertThatThrownBy(() -> CommentService.validateAnchor(Upload.PDF, input)).isInstanceOf(ApiError.class);
    }
}
