package com.ecommerce.app.dto.user;

import java.math.BigDecimal;

public record AdminDashboardResponse(
        long totalUsers,
        long totalOrders,
        long totalProducts,
        BigDecimal revenue
) {
}
