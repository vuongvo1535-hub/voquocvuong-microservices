package com.example.productservice.repository;

import com.example.productservice.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByCategoryIdAndIdNot(Long categoryId, Long id);
    List<Product> findByBrandIdAndIdNot(Long brandId, Long id);
    List<Product> findByIdNot(Long id);
}
