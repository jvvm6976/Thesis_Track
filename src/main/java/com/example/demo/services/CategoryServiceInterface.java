package com.example.demo.services;

import com.example.demo.dtos.CategoryDTO;
import com.example.demo.model.Category;
import java.util.*;

public interface CategoryServiceInterface {
	Category createCategory(CategoryDTO categoryDTO);

	Category getCategoryById(long id);

	List<Category> getAllCategories();

	Category updateCategory(long categoryId, CategoryDTO categoryDTO);

	void deleteCategory(long categoryId);
}
