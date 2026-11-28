package com.example.productservice.service;

import com.example.productservice.entity.Product;
import com.example.productservice.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    public List<Product> getAll() {
        return repository.findAll();
    }

    public Optional<Product> getById(Long id) {
        return repository.findById(id);
    }

    public Product create(Product product) {
        return repository.save(product);
    }

    public Optional<Product> update(Long id, Product productDetails) {
        return repository.findById(id).map(existing -> {
            existing.setName(productDetails.getName());
            existing.setPrice(productDetails.getPrice());
            existing.setQuantity(productDetails.getQuantity());
            existing.setDescription(productDetails.getDescription());
            if (productDetails.getCategory() != null) {
                existing.setCategory(productDetails.getCategory());
            }
            return repository.save(existing);
        });
    }

    public boolean delete(Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return true;
        }
        return false;
    }
}
