package com.example.orderservice.controller;

import com.example.orderservice.dto.EmailMessage;
import com.example.orderservice.messaging.EmailProducer;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailProducer emailProducer;

    public AsyncDemoController(EmailProducer emailProducer) {
        this.emailProducer = emailProducer;
    }

    @PostMapping("/order")
    public String createOrder(@RequestBody(required = false) EmailMessage emailRequest) throws InterruptedException {
        System.out.println("[Order-Service] Bat dau xu ly don hang demo...");
        System.out.println("Request Thread: " + Thread.currentThread().getName());
        Thread.sleep(1000); // Mo phong xu ly don hang
        System.out.println("[Order-Service] Luu don hang thanh cong");

        EmailMessage message = emailRequest != null
                ? emailRequest
                : new EmailMessage("khachhang@vngcite.vn", "Xac nhan don hang VngCite", "Dat hang thanh cong!");

        emailProducer.sendMessage(message);
        System.out.println("[Order-Service] Tra Response cho Client ngay lap tuc");
        return "Đặt hàng thành công";
    }
}
