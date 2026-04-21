package com.ecommerce.app.dto.payment;

import com.ecommerce.app.enums.PaymentStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PaymentUpdateRequest(
        @NotNull PaymentStatus status,
        @NotBlank String transactionId,
        String providerReference
) {
}
