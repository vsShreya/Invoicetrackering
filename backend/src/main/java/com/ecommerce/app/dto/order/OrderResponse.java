package com.ecommerce.app.dto.order;

import com.ecommerce.app.enums.OrderStatus;
import com.ecommerce.app.enums.PaymentMethod;
import com.ecommerce.app.enums.PaymentStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        OrderStatus status,
        String shippingAddress,
        BigDecimal totalAmount,
        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        String transactionId,
        LocalDateTime createdAt,
        List<OrderItemResponse> items
) {
}
