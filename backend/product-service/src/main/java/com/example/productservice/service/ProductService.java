package com.example.productservice.service;

import com.example.productservice.dto.ProductDetailResponse;
import com.example.productservice.dto.ProductRequest;
import com.example.productservice.dto.ProductResponse;
import com.example.productservice.entity.Brand;
import com.example.productservice.entity.Category;
import com.example.productservice.entity.Product;
import com.example.productservice.exception.ResourceNotFoundException;
import com.example.productservice.repository.BrandRepository;
import com.example.productservice.repository.CategoryRepository;
import com.example.productservice.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ProductService {

    private final ProductRepository repository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;

    public ProductService(
            ProductRepository repository,
            CategoryRepository categoryRepository,
            BrandRepository brandRepository
    ) {
        this.repository = repository;
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
    }

    private ProductResponse toResponse(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getPrice(),
                product.getQuantity(),
                product.getDescription(),
                product.getCategory() != null ? product.getCategory().getId() : null,
                product.getCategory() != null ? product.getCategory().getName() : null,
                product.getBrand() != null ? product.getBrand().getId() : null,
                product.getBrand() != null ? product.getBrand().getName() : null
        );
    }

    public List<ProductResponse> getAll() {
        return repository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public ProductResponse getById(Long id) {
        Product product = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm: " + id));
        return toResponse(product);
    }

    public List<ProductResponse> getRelatedProducts(Long id, int limit) {
        Product product = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm: " + id));

        Map<Long, Product> relatedMap = new LinkedHashMap<>();

        if (product.getCategory() != null) {
            for (Product p : repository.findByCategoryIdAndIdNot(product.getCategory().getId(), id)) {
                relatedMap.putIfAbsent(p.getId(), p);
            }
        }
        if (product.getBrand() != null) {
            for (Product p : repository.findByBrandIdAndIdNot(product.getBrand().getId(), id)) {
                relatedMap.putIfAbsent(p.getId(), p);
            }
        }
        if (relatedMap.size() < limit) {
            for (Product p : repository.findByIdNot(id)) {
                relatedMap.putIfAbsent(p.getId(), p);
                if (relatedMap.size() >= limit) break;
            }
        }

        return relatedMap.values().stream()
                .limit(limit)
                .map(this::toResponse)
                .toList();
    }

    public ProductDetailResponse getDetailById(Long id) {
        Product product = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm: " + id));
        List<ProductResponse> related = getRelatedProducts(id, 4);
        return new ProductDetailResponse(toResponse(product), related);
    }

    public ProductResponse create(ProductRequest request) {
        Category category = null;
        if (request.categoryId() != null) {
            category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục: " + request.categoryId()));
        }
        Brand brand = null;
        if (request.brandId() != null) {
            brand = brandRepository.findById(request.brandId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thương hiệu: " + request.brandId()));
        }
        Product product = new Product(
                request.name(),
                request.price(),
                request.quantity(),
                request.description(),
                category
        );
        product.setBrand(brand);
        return toResponse(repository.save(product));
    }

    public ProductResponse update(Long id, ProductRequest request) {
        Product existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm: " + id));
        existing.setName(request.name());
        existing.setPrice(request.price());
        existing.setQuantity(request.quantity());
        existing.setDescription(request.description());
        if (request.categoryId() != null) {
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục: " + request.categoryId()));
            existing.setCategory(category);
        } else {
            existing.setCategory(null);
        }
        if (request.brandId() != null) {
            Brand brand = brandRepository.findById(request.brandId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thương hiệu: " + request.brandId()));
            existing.setBrand(brand);
        } else {
            existing.setBrand(null);
        }
        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy sản phẩm: " + id);
        }
        repository.deleteById(id);
    }
}
