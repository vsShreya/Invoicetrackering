package com.ecommerce.app.config;

import com.ecommerce.app.entity.Cart;
import com.ecommerce.app.entity.Product;
import com.ecommerce.app.entity.User;
import com.ecommerce.app.enums.Role;
import com.ecommerce.app.repository.CartRepository;
import com.ecommerce.app.repository.ProductRepository;
import com.ecommerce.app.repository.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedUsers();
        seedProducts();
    }

    private void seedUsers() {
        if (!userRepository.existsByEmail("admin@shopverse.com")) {
            User admin = new User();
            admin.setFullName("Shopverse Admin");
            admin.setEmail("admin@shopverse.com");
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setRoles(Set.of(Role.ROLE_ADMIN, Role.ROLE_USER));
            User savedAdmin = userRepository.save(admin);

            Cart cart = new Cart();
            cart.setUser(savedAdmin);
            cartRepository.save(cart);
        }

        if (!userRepository.existsByEmail("user@shopverse.com")) {
            User user = new User();
            user.setFullName("Demo User");
            user.setEmail("user@shopverse.com");
            user.setPassword(passwordEncoder.encode("User@123"));
            user.setRoles(Set.of(Role.ROLE_USER));
            User savedUser = userRepository.save(user);

            Cart cart = new Cart();
            cart.setUser(savedUser);
            cartRepository.save(cart);
        }
    }

    private void seedProducts() {
        if (productRepository.count() > 0) {
            return;
        }

        List<Product> products = List.of(
                createProduct("Noise Cancelling Headphones", "Premium over-ear headphones with immersive sound.", "Electronics", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e", new BigDecimal("12999.00"), 25),
                createProduct("Minimal Leather Backpack", "Durable everyday backpack with padded laptop compartment.", "Fashion", "https://images.unsplash.com/photo-1542291026-7eec264c27ff", new BigDecimal("3499.00"), 40),
                createProduct("Smart Fitness Watch", "AMOLED smartwatch with health tracking and GPS.", "Electronics", "https://images.unsplash.com/photo-1523275335684-37898b6baf30", new BigDecimal("8999.00"), 30),
                createProduct("Ceramic Coffee Set", "Elegant ceramic set for modern kitchen spaces.", "Home", "https://images.unsplash.com/photo-1514228742587-6b1558fcf93a", new BigDecimal("1999.00"), 60),
                createProduct("Ergonomic Office Chair", "Adjustable lumbar support and breathable mesh back.", "Furniture", "https://images.unsplash.com/photo-1505843513577-22bb7d21e455", new BigDecimal("14999.00"), 15),
                createProduct("Running Shoes Pro", "Lightweight performance shoes for everyday training.", "Sports", "https://images.unsplash.com/photo-1542291026-7eec264c27ff", new BigDecimal("4599.00"), 50)
        );
        productRepository.saveAll(products);
    }

    private Product createProduct(String name, String description, String category, String imageUrl, BigDecimal price, int stock) {
        Product product = new Product();
        product.setName(name);
        product.setDescription(description);
        product.setCategory(category);
        product.setImageUrl(imageUrl);
        product.setPrice(price);
        product.setStockQuantity(stock);
        product.setActive(true);
        return product;
    }
}
