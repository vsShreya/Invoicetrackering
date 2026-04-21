package com.ecommerce.app.controller;

import com.ecommerce.app.dto.order.OrderResponse;
import com.ecommerce.app.dto.payment.PaymentUpdateRequest;
import com.ecommerce.app.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PutMapping("/{orderId}")
    public ResponseEntity<OrderResponse> updatePayment(@PathVariable Long orderId,
                                                       @Valid @RequestBody PaymentUpdateRequest request) {
        return ResponseEntity.ok(paymentService.updatePayment(orderId, request));
    }
}
