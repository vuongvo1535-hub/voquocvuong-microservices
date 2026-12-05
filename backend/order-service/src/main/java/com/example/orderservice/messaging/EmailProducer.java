package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.EmailMessage;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class EmailProducer {

    private final RabbitTemplate rabbitTemplate;

    public EmailProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendMessage(EmailMessage message) {
        rabbitTemplate.convertAndSend(RabbitMQConfig.EMAIL_QUEUE, message);
        System.out.println("Producer - Đã gửi EmailMessage JSON: " + message);
    }
}
