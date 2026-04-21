package com.ecommerce.app.service;

import com.ecommerce.app.dto.product.ProductRequest;
import com.ecommerce.app.dto.product.ProductResponse;
import org.springframework.data.domain.Page;

public interface ProductService {

    ProductResponse createProduct(ProductRequest request);

    ProductResponse updateProduct(Long productId, ProductRequest request);

    void deleteProduct(Long productId);

    ProductResponse getProduct(Long productId);

    Page<ProductResponse> getProducts(String search, String category, int page, int size, String sortBy, String direction);
}
