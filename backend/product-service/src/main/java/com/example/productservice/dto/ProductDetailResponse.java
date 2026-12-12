package com.example.productservice.dto;

import java.util.List;

public record ProductDetailResponse(
        ProductResponse product,
        List<ProductResponse> relatedProducts
) {
}
