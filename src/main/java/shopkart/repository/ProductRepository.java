
package shopkart.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import shopkart.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

}
