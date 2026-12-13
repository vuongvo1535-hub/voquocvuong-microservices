package com.example.productservice.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public record StockReceiptRequest(
        @NotBlank(message = "Nhà cung cấp không được để trống")
        @Size(max = 150, message = "Tên nhà cung cấp tối đa 150 ký tự")
        String supplierName,

        @Size(max = 100, message = "Tên người lập phiếu tối đa 100 ký tự")
        String createdBy,

        @Size(max = 255, message = "Ghi chú tối đa 255 ký tự")
        String note,

        @NotEmpty(message = "Phiếu nhập phải có ít nhất 1 sản phẩm")
        @Valid
        List<StockReceiptItemRequest> items
) {
}
