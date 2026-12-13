package com.example.productservice.dto;

import java.math.BigDecimal;

public record StockReceiptItemResponse(
        Long id,
        Long productId,
        String productName,
        Integer quantity,
        BigDecimal importPrice,
        BigDecimal lineTotal
) {
}
