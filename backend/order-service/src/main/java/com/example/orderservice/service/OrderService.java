package com.example.orderservice.service;

import com.example.orderservice.client.ProductClient;
import com.example.orderservice.dto.*;
import com.example.orderservice.entity.Order;
import com.example.orderservice.entity.OrderItem;
import com.example.orderservice.exception.ResourceNotFoundException;
import com.example.orderservice.messaging.OrderEventProducer;
import com.example.orderservice.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    private final OrderRepository repository;
    private final ProductClient productClient;
    private final OrderEventProducer orderEventProducer;

    public OrderService(OrderRepository repository, ProductClient productClient, OrderEventProducer orderEventProducer) {
        this.repository = repository;
        this.productClient = productClient;
        this.orderEventProducer = orderEventProducer;
    }

    private OrderResponse toResponse(Order order) {
        List<OrderItemResponse> itemResponses = order.getItems().stream()
                .map(i -> new OrderItemResponse(
                        i.getId(),
                        i.getProductId(),
                        i.getProductName(),
                        i.getPrice(),
                        i.getQuantity()
                ))
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getCustomerName(),
                order.getCustomerEmail(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getOrderDate(),
                itemResponses
        );
    }

    public List<OrderResponse> getAll() {
        return repository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public OrderResponse getById(Long id) {
        Order order = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));
        return toResponse(order);
    }

    public ProductResponse getProduct(Long productId) {
        return productClient.getById(productId);
    }

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        Order order = new Order();
        String name = (request.customerName() != null && !request.customerName().isBlank())
                ? request.customerName().trim()
                : "Khách lẻ VngCite";
        order.setCustomerName(name);
        order.setCustomerEmail(request.customerEmail());
        order.setStatus("PENDING");

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (OrderItemRequest itemReq : request.items()) {
            // Gọi Product Service lấy thông tin & đơn giá chuẩn
            ProductResponse product = productClient.getById(itemReq.productId());
            if (product == null || product.price() == null) {
                throw new ResourceNotFoundException("Không tìm thấy sản phẩm: " + itemReq.productId());
            }

            BigDecimal amount = product.price().multiply(BigDecimal.valueOf(itemReq.quantity()));
            totalAmount = totalAmount.add(amount);

            OrderItem orderItem = new OrderItem(
                    product.id(),
                    product.name(),
                    product.price(),
                    itemReq.quantity()
            );
            order.addItem(orderItem);
        }

        order.setTotalAmount(totalAmount);
        Order saved = repository.save(order);

        // Gửi sự kiện bất đồng bộ sang Product Service qua RabbitMQ để trừ tồn kho
        orderEventProducer.sendOrderCreatedEvent(new OrderCreatedEvent(saved.getId(), request.items()));

        return toResponse(saved);
    }

    public OrderResponse updateStatus(Long id, String status) {
        Order existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));
        if (status != null && !status.isBlank()) {
            existing.setStatus(status);
        }
        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id);
        }
        repository.deleteById(id);
    }

    @Transactional
    public OrderResponse cancelOrder(Long id) {
        Order existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));
        if ("COMPLETED".equalsIgnoreCase(existing.getStatus())) {
            throw new IllegalStateException("Đơn hàng đã hoàn tất, không thể hủy!");
        }
        if ("CANCELLED".equalsIgnoreCase(existing.getStatus())) {
            return toResponse(existing);
        }
        existing.setStatus("CANCELLED");
        Order saved = repository.save(existing);

        List<OrderItemRequest> restoreItems = existing.getItems().stream()
                .map(i -> new OrderItemRequest(i.getProductId(), i.getQuantity()))
                .toList();
        if (!restoreItems.isEmpty()) {
            orderEventProducer.sendOrderCancelledEvent(new OrderCreatedEvent(saved.getId(), restoreItems));
        }
        log.info("Đã hủy đơn hàng #{} và gửi yêu cầu hoàn tồn kho", id);
        return toResponse(saved);
    }
}
