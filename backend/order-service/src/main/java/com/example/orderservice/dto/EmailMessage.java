package com.example.orderservice.dto;

public record EmailMessage(
    String to,
    String subject,
    String body
) {}
