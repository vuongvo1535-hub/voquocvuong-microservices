package com.example.orderservice.dto;

import java.util.List;

public record OrderCreatedEvent(
    Long orderId,
    List<OrderItemRequest> items
) {}
