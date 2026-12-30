package com.example.demo.services;

import java.util.List;
import java.util.Optional;

import com.example.demo.responses.ProductResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import com.example.demo.dtos.*;
import com.example.demo.exceptions.*;
import com.example.demo.model.*;
import com.example.demo.repositories.*;

import lombok.*;

@Service
@RequiredArgsConstructor
public class ProductService implements ProductServiceInterface {
	private final ProductRepository productRepository;
	private final CategoryRepository categoryRepository;
	private final ProductImageRepository productImageRepository;

	@Override
	public Product createProduct(ProductDTO productDTO) {
		try {
			Category existingCategory = categoryRepository.findById(productDTO.getCategoryId()).orElseThrow(
					() -> new DataNotFoundException("Cannot find category with ID: " + productDTO.getCategoryId()));
			Product newProduct = Product.builder()
					.name(productDTO.getName())
					.price(productDTO.getPrice())
					.description(productDTO.getDescription())
					.thumbnail(productDTO.getThumbnail())
					.category(existingCategory).build();
			return productRepository.save(newProduct);
		} catch (Exception e) {
			return null;
		}
	}

	@Override
	public Product getProductById(long productId) {
		try {
			return productRepository.findById(productId)
					.orElseThrow(() -> new DataNotFoundException("Cannot find product with ID: " + productId));
		} catch (Exception e) {
			return null;
		}
	}

	@Override
	public List<ProductImage> getProductImagesByProductId(long productId) {
		return productImageRepository.findByProductId(productId);
	}

	@Override
	public Page<ProductResponse> getAllProducts(String keywords, Long categoryId, PageRequest pageRequest) {
		Page<Product> productsPage = productRepository.searchProducts(categoryId, keywords, pageRequest);
		return productsPage.map(ProductResponse::fromProduct);
	}

	@Override
	public Product udpateProduct(long id, ProductDTO productDTO) {
		Product existingProduct = getProductById(id);
		if (existingProduct != null) {
			Optional<Category> category = categoryRepository.findById(productDTO.getCategoryId());
			existingProduct.setName(productDTO.getName());
			existingProduct.setCategory(category.orElse(null));
			existingProduct.setPrice(productDTO.getPrice());
			existingProduct.setDescription(productDTO.getDescription());
			existingProduct.setThumbnail(productDTO.getThumbnail());
			return productRepository.save(existingProduct);
		}
		return null;
	}

	@Override
	public void deleteProduct(long id) {
		Optional<Product> optionalProduct = productRepository.findById(id);
        optionalProduct.ifPresent(productRepository::delete);
	}

	@Override
	public boolean existsByName(String name) {
		return productRepository.existsByName(name);
	}

	@Override
	public ProductImage createProductImage(long productId, ProductImageDTO productImageDTO) throws DataNotFoundException, InvalidParamException {
		Product existingProduct = productRepository.findById(productId)
				.orElseThrow(() -> new DataNotFoundException("Cannot find product with ID: " + productId));
		ProductImage newProductImage = ProductImage.builder().product(existingProduct)
				.imageUrl(productImageDTO.getImageUrl()).build();
		// Ko cho insert quá 5 ảnh
		int size = productImageRepository.findByProductId(productId).size();
		if (size >= ProductImage.MAXIMUM_IMAGES) {
			throw new InvalidParamException("Number of images must be <= "+ProductImage.MAXIMUM_IMAGES);
		}
		return productImageRepository.save(newProductImage);
	}

	@Override
	public List<Product> findProductsByIds(List<Long> productIds) {
		return productRepository.findProductsByIds(productIds);
	}
}
