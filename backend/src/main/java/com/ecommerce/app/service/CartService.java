package com.ecommerce.app.service;

import com.ecommerce.app.dto.cart.CartItemRequest;
import com.ecommerce.app.dto.cart.CartResponse;

public interface CartService {

    CartResponse getCurrentUserCart();

    CartResponse addToCart(CartItemRequest request);

    CartResponse updateCartItem(Long itemId, CartItemRequest request);

    CartResponse removeCartItem(Long itemId);

    void clearCart(Long userId);
}
