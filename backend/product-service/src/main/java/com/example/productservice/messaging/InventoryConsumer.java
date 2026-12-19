package com.example.productservice.messaging;

import com.example.productservice.config.RabbitMQConfig;
import com.example.productservice.dto.OrderCreatedEvent;
import com.example.productservice.dto.OrderItemEvent;
import com.example.productservice.repository.ProductRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class InventoryConsumer {

    private final ProductRepository productRepository;

    public InventoryConsumer(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.INVENTORY_QUEUE)
    @Transactional
    public void handleOrderCreated(OrderCreatedEvent event) {
        if (event == null || event.items() == null || event.items().isEmpty()) {
            System.err.println("InventoryConsumer - Message khong hop le!");
            return;
        }

        System.out.println("InventoryConsumer - Nhan yeu cau tru ton kho cho don hang #" + event.orderId());
        for (OrderItemEvent item : event.items()) {
            if (item.productId() == null || item.quantity() == null || item.quantity() <= 0) {
                System.err.println("InventoryConsumer - Du lieu san pham khong hop le: " + item);
                continue;
            }
            productRepository.findById(item.productId()).ifPresentOrElse(product -> {
                int currentQty = product.getQuantity() != null ? product.getQuantity() : 0;
                int newQty = Math.max(0, currentQty - item.quantity());
                product.setQuantity(newQty);
                productRepository.save(product);
                System.out.println("InventoryConsumer - Da cap nhat ton kho SP #" + product.getId()
                        + " (" + product.getName() + "): " + currentQty + " -> " + newQty);
            }, () -> System.err.println("InventoryConsumer - Khong tim thay SP #" + item.productId()));
        }
    }

    @RabbitListener(queues = RabbitMQConfig.INVENTORY_RESTORE_QUEUE)
    @Transactional
    public void handleOrderCancelled(OrderCreatedEvent event) {
        if (event == null || event.items() == null || event.items().isEmpty()) {
            return;
        }
        System.out.println("InventoryConsumer - Hoan ton kho cho don hang da huy #" + event.orderId());
        for (OrderItemEvent item : event.items()) {
            if (item.productId() == null || item.quantity() == null || item.quantity() <= 0) {
                continue;
            }
            productRepository.findById(item.productId()).ifPresent(product -> {
                int currentQty = product.getQuantity() != null ? product.getQuantity() : 0;
                int newQty = currentQty + item.quantity();
                product.setQuantity(newQty);
                productRepository.save(product);
                System.out.println("InventoryConsumer - Da hoan ton kho SP #" + product.getId()
                        + ": " + currentQty + " -> " + newQty);
            });
        }
    }
}
