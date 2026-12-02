package shopkart.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import shopkart.entity.Order;

public interface OrderRepository extends JpaRepository<Order, Long> {

}