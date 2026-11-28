package com.example.orderservice.service;

import com.example.orderservice.entity.Order;
import com.example.orderservice.entity.OrderItem;
import com.example.orderservice.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Optional;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final RestClient restClient;

    public OrderService(OrderRepository orderRepository, RestClient.Builder restClientBuilder) {
        this.orderRepository = orderRepository;
        this.restClient = restClientBuilder
                .baseUrl("http://localhost:8081")
                .build();
    }

    public List<Order> getAll() {
        return orderRepository.findAll();
    }

    public Optional<Order> getById(Long id) {
        return orderRepository.findById(id);
    }

    public Order create(Order order) {
        if (order.getItems() != null) {
            for (OrderItem item : order.getItems()) {
                item.setOrder(order);
            }
        }
        return orderRepository.save(order);
    }

    public Optional<Order> update(Long id, Order orderDetails) {
        return orderRepository.findById(id).map(existing -> {
            existing.setCustomerName(orderDetails.getCustomerName());
            existing.setCustomerEmail(orderDetails.getCustomerEmail());
            existing.setTotalAmount(orderDetails.getTotalAmount());
            existing.setStatus(orderDetails.getStatus());
            return orderRepository.save(existing);
        });
    }

    public boolean delete(Long id) {
        if (orderRepository.existsById(id)) {
            orderRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public Optional<String> getProductFromProductService(Long productId) {
        try {
            String productJson = restClient.get()
                    .uri("/api/products/{id}", productId)
                    .retrieve()
                    .body(String.class);
            return Optional.ofNullable(productJson);
        } catch (HttpClientErrorException.NotFound e) {
            return Optional.empty();
        }
    }
}
