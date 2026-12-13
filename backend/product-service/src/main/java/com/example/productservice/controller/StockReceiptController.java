package com.example.productservice.controller;

import com.example.productservice.dto.StockReceiptRequest;
import com.example.productservice.dto.StockReceiptResponse;
import com.example.productservice.service.StockReceiptService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stock-receipts")
public class StockReceiptController {

    private final StockReceiptService service;

    public StockReceiptController(StockReceiptService service) {
        this.service = service;
    }

    @GetMapping
    public List<StockReceiptResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public StockReceiptResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public ResponseEntity<StockReceiptResponse> create(@Valid @RequestBody StockReceiptRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }
}
