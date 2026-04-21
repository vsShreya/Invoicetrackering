package com.ecommerce.app.service;

import com.ecommerce.app.dto.order.OrderRequest;
import com.ecommerce.app.dto.order.OrderResponse;
import com.ecommerce.app.enums.OrderStatus;
import java.util.List;

public interface OrderService {

    OrderResponse placeOrder(OrderRequest request);

    List<OrderResponse> getCurrentUserOrders();

    List<OrderResponse> getAllOrders();

    OrderResponse updateStatus(Long orderId, OrderStatus status);
}
