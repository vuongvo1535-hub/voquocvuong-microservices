package com.example.productservice.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String ORDER_EXCHANGE = "order.exchange";
    public static final String INVENTORY_QUEUE = "inventory.queue";
    public static final String ORDER_CREATED_ROUTING_KEY = "order.created";
    public static final String INVENTORY_RESTORE_QUEUE = "inventory.restore.queue";
    public static final String ORDER_CANCELLED_ROUTING_KEY = "order.cancelled";

    @Bean
    public DirectExchange orderExchange() {
        return new DirectExchange(ORDER_EXCHANGE);
    }

    @Bean
    public Queue inventoryQueue() {
        return new Queue(INVENTORY_QUEUE, true);
    }

    @Bean
    public Binding inventoryBinding(Queue inventoryQueue, DirectExchange orderExchange) {
        return BindingBuilder.bind(inventoryQueue).to(orderExchange).with(ORDER_CREATED_ROUTING_KEY);
    }

    @Bean
    public Queue inventoryRestoreQueue() {
        return new Queue(INVENTORY_RESTORE_QUEUE, true);
    }

    @Bean
    public Binding inventoryRestoreBinding(Queue inventoryRestoreQueue, DirectExchange orderExchange) {
        return BindingBuilder.bind(inventoryRestoreQueue).to(orderExchange).with(ORDER_CANCELLED_ROUTING_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new JacksonJsonMessageConverter();
    }
}
