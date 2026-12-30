package com.example.demo.services;

import java.util.*;

import org.springframework.stereotype.Service;

import com.example.demo.dtos.CategoryDTO;
import com.example.demo.model.Category;
import com.example.demo.repositories.CategoryRepository;

import lombok.*;

@Service
// Dependence Injection
@RequiredArgsConstructor
public class CategoryService implements CategoryServiceInterface {
	private final CategoryRepository categoryRepository;

	@Override
	public Category createCategory(CategoryDTO categoryDTO) {
		Category newCategory = Category.builder().name(categoryDTO.getName()).build();
		return categoryRepository.save(newCategory);
	}

	@Override
	public Category getCategoryById(long id) {
		return categoryRepository.findById(id).orElseThrow(() -> new RuntimeException("Category not found"));
	}

	@Override
	public List<Category> getAllCategories() {
		return categoryRepository.findAll();
	}

	@Override
	public Category updateCategory(long categoryId, CategoryDTO categoryDTO) {
		Category existingCategory = getCategoryById(categoryId);
		existingCategory.setName(categoryDTO.getName());
		categoryRepository.save(existingCategory);
		return existingCategory;
	}

	@Override
	public void deleteCategory(long categoryId) {
		categoryRepository.deleteById(categoryId);
	}

}
