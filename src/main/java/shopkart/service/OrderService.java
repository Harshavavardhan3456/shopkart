
package shopkart.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import shopkart.entity.Order;
import shopkart.entity.OrderItem;
import shopkart.entity.Product;

import shopkart.repository.OrderRepository;
import shopkart.repository.ProductRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderService(
            OrderRepository orderRepository,
            ProductRepository productRepository) {

        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    // Save order and automatically reduce product stock
    @Transactional
    public Order saveOrder(Order order) {

        if (order.getItems() == null || order.getItems().isEmpty()) {
            throw new IllegalArgumentException("Order must contain products");
        }

        double totalAmount = 0;

        for (OrderItem item : order.getItems()) {

            Product product = productRepository.findById(item.getProductId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Product not found"));

            if (item.getQuantity() <= 0) {
                throw new IllegalArgumentException("Invalid quantity");
            }

            if (product.getQuantity() < item.getQuantity()) {
                throw new IllegalArgumentException(
                        "Insufficient stock for " + product.getName());
            }

            // Reduce product stock
            product.setQuantity(
                    product.getQuantity() - item.getQuantity()
            );

            productRepository.save(product);

            // Use actual product details from database
            item.setProductName(product.getName());
            item.setPrice(product.getPrice());

            item.setOrder(order);

            totalAmount += product.getPrice() * item.getQuantity();
        }

        order.setTotalAmount(totalAmount);
        order.setOrderDate(LocalDateTime.now());
        order.setStatus("PLACED");

        return orderRepository.save(order);
    }

    // Get all orders
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    // Get order by ID
    public Order getOrderById(Long id) {
        return orderRepository.findById(id).orElse(null);
    }
}

