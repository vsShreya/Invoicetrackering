package com.ecommerce.app.service;

import com.ecommerce.app.dto.order.OrderResponse;
import com.ecommerce.app.dto.payment.PaymentUpdateRequest;

public interface PaymentService {

    OrderResponse updatePayment(Long orderId, PaymentUpdateRequest request);
}
