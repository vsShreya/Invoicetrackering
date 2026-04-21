package com.ecommerce.app.service.impl;

import com.ecommerce.app.dto.user.AdminDashboardResponse;
import com.ecommerce.app.enums.PaymentStatus;
import com.ecommerce.app.repository.OrderRepository;
import com.ecommerce.app.repository.ProductRepository;
import com.ecommerce.app.repository.UserRepository;
import com.ecommerce.app.service.AdminService;
import java.math.BigDecimal;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    @Override
    public AdminDashboardResponse getDashboardAnalytics() {
        BigDecimal revenue = orderRepository.findAll().stream()
                .filter(order -> order.getPayment() != null && order.getPayment().getStatus() == PaymentStatus.SUCCESS)
                .map(order -> order.getTotalAmount() == null ? BigDecimal.ZERO : order.getTotalAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new AdminDashboardResponse(
                userRepository.count(),
                orderRepository.count(),
                productRepository.count(),
                revenue
        );
    }
}
