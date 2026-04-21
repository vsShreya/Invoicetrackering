package com.ecommerce.app.dto.order;

import com.ecommerce.app.enums.PaymentMethod;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record OrderRequest(
        @NotBlank String shippingAddress,
        @NotNull PaymentMethod paymentMethod
) {
}
