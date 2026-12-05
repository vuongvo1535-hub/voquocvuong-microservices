package com.example.productservice.dto;

import java.util.List;

public record OrderCreatedEvent(
    Long orderId,
    List<OrderItemEvent> items
) {}
