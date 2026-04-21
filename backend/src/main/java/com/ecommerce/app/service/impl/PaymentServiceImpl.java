package com.ecommerce.app.service.impl;

import com.ecommerce.app.dto.order.OrderResponse;
import com.ecommerce.app.dto.payment.PaymentUpdateRequest;
import com.ecommerce.app.entity.Order;
import com.ecommerce.app.entity.Payment;
import com.ecommerce.app.enums.OrderStatus;
import com.ecommerce.app.enums.PaymentStatus;
import com.ecommerce.app.exception.BadRequestException;
import com.ecommerce.app.exception.ResourceNotFoundException;
import com.ecommerce.app.repository.OrderRepository;
import com.ecommerce.app.repository.PaymentRepository;
import com.ecommerce.app.service.PaymentService;
import com.ecommerce.app.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final OrderServiceImpl orderService;

    @Override
    @Transactional
    public OrderResponse updatePayment(Long orderId, PaymentUpdateRequest request) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        String currentUsername = SecurityUtils.getCurrentUsername();
        boolean isOwner = payment.getOrder().getUser().getEmail().equals(currentUsername);
        boolean isAdmin = org.springframework.security.core.context.SecurityContextHolder.getContext()
                .getAuthentication()
                .getAuthorities()
                .stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"));

        if (!isOwner && !isAdmin) {
            throw new BadRequestException("You are not allowed to update this payment");
        }

        payment.setStatus(request.status());
        payment.setTransactionId(request.transactionId());
        payment.setProviderReference(request.providerReference());
        paymentRepository.save(payment);

        Order order = payment.getOrder();
        order.setStatus(request.status() == PaymentStatus.SUCCESS ? OrderStatus.PAID : OrderStatus.CANCELLED);
        orderRepository.save(order);

        return orderService.toResponse(order);
    }
}
