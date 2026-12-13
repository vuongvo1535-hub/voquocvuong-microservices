package com.example.productservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record StockReceiptResponse(
        Long id,
        String receiptCode,
        String supplierName,
        String createdBy,
        String note,
        Integer totalQuantity,
        BigDecimal totalCost,
        LocalDateTime createdAt,
        List<StockReceiptItemResponse> items
) {
}
