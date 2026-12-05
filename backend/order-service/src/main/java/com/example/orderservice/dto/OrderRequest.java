package com.example.orderservice.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record OrderRequest(
    String customerName,

    @Email(message = "Email không đúng định dạng")
    String customerEmail,

    @NotEmpty(message = "Đơn hàng phải có sản phẩm")
    List<@NotNull @Valid OrderItemRequest> items
) {}
