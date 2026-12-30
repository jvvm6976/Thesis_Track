package com.example.demo.controllers;

import java.util.List;
import java.util.Locale;

import com.example.demo.responses.UpdateCategoryResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.http.*;
import org.springframework.validation.*;
//import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dtos.*;
import com.example.demo.model.*;
import com.example.demo.services.*;

import jakarta.validation.Valid;
import lombok.*;
import org.springframework.web.servlet.LocaleResolver;

@RestController
@RequestMapping("${api.prefix}/categories")
//@Validated
// Dependence Injection
@RequiredArgsConstructor
public class CategoryController {
	private final CategoryService categoryService;
	private final LocaleResolver localeResolver;
	private final MessageSource messageSource;

	@GetMapping("")
	public ResponseEntity<List<Category>> getAllCategories(@RequestParam("page") int page,
			@RequestParam("limit") int limit) {
		List<Category> categories = categoryService.getAllCategories();
		return ResponseEntity.ok(categories);
	}

	@PostMapping("")
	// Nếu tham số truyền vào là 1 object => Data Transfer Object = Request Object
	public ResponseEntity<?> insertCategory(@Valid @RequestBody CategoryDTO categoryDTO, BindingResult result) {
		if (result.hasErrors()) {
			List<String> errorMessages = result.getFieldErrors().stream().map(FieldError::getDefaultMessage).toList();
			return ResponseEntity.badRequest().body(errorMessages);
		}
		categoryService.createCategory(categoryDTO);
		return ResponseEntity.ok("Insert category successfully");
	}

	@PutMapping("/{id}")
	public ResponseEntity<UpdateCategoryResponse> updateCategory(@PathVariable long id, @Valid @RequestBody CategoryDTO categoryDTO, HttpServletRequest request) {
		categoryService.updateCategory(id, categoryDTO);
		Locale locale = localeResolver.resolveLocale(request);
		return ResponseEntity.ok(UpdateCategoryResponse.builder().message(messageSource.getMessage("category.update_category.update_successfully", null, locale)).build());
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteCategory(@PathVariable long id) {
		categoryService.deleteCategory(id);
		return ResponseEntity.ok("Delete category with ID: " + id + " successfully");
	}
}
