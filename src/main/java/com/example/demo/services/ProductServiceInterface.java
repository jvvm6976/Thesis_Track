package com.example.demo.services;

import com.example.demo.exceptions.DataNotFoundException;
import com.example.demo.exceptions.InvalidParamException;
import com.example.demo.responses.ProductResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

import com.example.demo.dtos.ProductDTO;
import com.example.demo.dtos.ProductImageDTO;
import com.example.demo.model.Product;
import com.example.demo.model.ProductImage;

import java.util.List;

public interface ProductServiceInterface {
	Product createProduct(ProductDTO productDTO);

	Product getProductById(long id);

	List<ProductImage> getProductImagesByProductId(long productId);

	Page<ProductResponse> getAllProducts(String keywords, Long categoryId, PageRequest pageRequest);

	Product udpateProduct(long id, ProductDTO productDTO);

	void deleteProduct(long id);

	boolean existsByName(String name);
	
	ProductImage createProductImage(long productId, ProductImageDTO productImageDTO) throws DataNotFoundException, InvalidParamException;

	List<Product> findProductsByIds(List<Long> productIds);
}
