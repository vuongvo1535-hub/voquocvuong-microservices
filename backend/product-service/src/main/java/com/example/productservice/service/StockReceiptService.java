package com.example.productservice.service;

import com.example.productservice.dto.StockReceiptItemRequest;
import com.example.productservice.dto.StockReceiptItemResponse;
import com.example.productservice.dto.StockReceiptRequest;
import com.example.productservice.dto.StockReceiptResponse;
import com.example.productservice.entity.Product;
import com.example.productservice.entity.StockReceipt;
import com.example.productservice.entity.StockReceiptItem;
import com.example.productservice.exception.ResourceNotFoundException;
import com.example.productservice.repository.ProductRepository;
import com.example.productservice.repository.StockReceiptRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class StockReceiptService {

    private static final Logger log = LoggerFactory.getLogger(StockReceiptService.class);

    private final StockReceiptRepository receiptRepository;
    private final ProductRepository productRepository;

    public StockReceiptService(StockReceiptRepository receiptRepository, ProductRepository productRepository) {
        this.receiptRepository = receiptRepository;
        this.productRepository = productRepository;
    }

    private StockReceiptResponse toResponse(StockReceipt receipt) {
        List<StockReceiptItemResponse> itemResponses = receipt.getItems().stream()
                .map(i -> new StockReceiptItemResponse(
                        i.getId(),
                        i.getProductId(),
                        i.getProductName(),
                        i.getQuantity(),
                        i.getImportPrice(),
                        i.getLineTotal()
                ))
                .toList();

        return new StockReceiptResponse(
                receipt.getId(),
                receipt.getReceiptCode(),
                receipt.getSupplierName(),
                receipt.getCreatedBy(),
                receipt.getNote(),
                receipt.getTotalQuantity(),
                receipt.getTotalCost(),
                receipt.getCreatedAt(),
                itemResponses
        );
    }

    public List<StockReceiptResponse> getAll() {
        return receiptRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    public StockReceiptResponse getById(Long id) {
        StockReceipt receipt = receiptRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu nhập kho: " + id));
        return toResponse(receipt);
    }

    @Transactional
    public StockReceiptResponse create(StockReceiptRequest request) {
        StockReceipt receipt = new StockReceipt();
        String timePart = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss"));
        receipt.setReceiptCode("PN-" + timePart);
        receipt.setSupplierName(request.supplierName().trim());
        receipt.setCreatedBy(
                request.createdBy() != null && !request.createdBy().isBlank()
                        ? request.createdBy().trim()
                        : "Võ Quốc Vương (Admin)"
        );
        receipt.setNote(request.note() != null ? request.note().trim() : "");
        receipt.setCreatedAt(LocalDateTime.now());

        int totalQty = 0;
        BigDecimal totalCost = BigDecimal.ZERO;

        for (StockReceiptItemRequest itemReq : request.items()) {
            Product product = productRepository.findById(itemReq.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm ID: " + itemReq.productId()));

            int currentQty = product.getQuantity() != null ? product.getQuantity() : 0;
            product.setQuantity(currentQty + itemReq.quantity());
            productRepository.save(product);

            BigDecimal lineTotal = itemReq.importPrice().multiply(BigDecimal.valueOf(itemReq.quantity()));
            StockReceiptItem receiptItem = new StockReceiptItem(
                    product.getId(),
                    product.getName(),
                    itemReq.quantity(),
                    itemReq.importPrice(),
                    lineTotal
            );
            receipt.addItem(receiptItem);

            totalQty += itemReq.quantity();
            totalCost = totalCost.add(lineTotal);
        }

        receipt.setTotalQuantity(totalQty);
        receipt.setTotalCost(totalCost);

        StockReceipt saved = receiptRepository.save(receipt);
        log.info("Đã lập phiếu nhập kho {} từ NCC '{}' - Tổng SL: {}, Tổng vốn: {}",
                saved.getReceiptCode(), saved.getSupplierName(), saved.getTotalQuantity(), saved.getTotalCost());
        return toResponse(saved);
    }
}
