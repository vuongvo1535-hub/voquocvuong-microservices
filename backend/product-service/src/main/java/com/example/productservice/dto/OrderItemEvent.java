package com.example.productservice.dto;

public record OrderItemEvent(
    Long productId,
    Integer quantity
) {}
