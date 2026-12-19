package com.example.orderservice.service;

import org.springframework.stereotype.Service;

@Service
public class EmailService {

    // @Async // Đã chuyển sang dùng RabbitMQ Consumer ở Câu C
    public void sendEmail() throws InterruptedException {
        System.out.println("Bat dau gui Email...");
        System.out.println("Email Thread: " + Thread.currentThread().getName());
        Thread.sleep(5000);
        System.out.println("Gui Email thanh cong!");
    }
}
