
import './App.css';
import { useState, useEffect } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081';

function App() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('shopkart-cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  const [address, setAddress] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Fetch products
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/products`)
      .then(response => {
        if (!response.ok) throw new Error('Products fetch failed');
        return response.json();
      })
      .then(data => setProducts(data))
      .catch(error => console.error('Product Error:', error));
  }, []);

  // Fetch orders
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/orders`)
      .then(response => {
        if (!response.ok) throw new Error('Orders fetch failed');
        return response.json();
      })
      .then(data => setOrders(data))
      .catch(error => console.error('Order Error:', error));
  }, []);

  // Save cart in localStorage
  useEffect(() => {
    localStorage.setItem('shopkart-cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    const existingProduct = cart.find(item => item.id === product.id);

    if (existingProduct) {
      setCart(cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1
      }]);
    }

    setOrderPlaced(false);
  };

  const increaseQuantity = (id) => {
    setCart(cart.map(item =>
      item.id === id
        ? { ...item, quantity: item.quantity + 1 }
        : item
    ));
  };

  const decreaseQuantity = (id) => {
    setCart(cart
      .map(item =>
        item.id === id
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
      .filter(item => item.quantity > 0)
    );
  };

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const placeOrder = async () => {
    if (!address.trim()) {
      alert('Please enter your delivery address');
      return;
    }

    if (cart.length === 0) {
      alert('Your cart is empty');
      return;
    }

    const orderData = {
      customerAddress: address,
      totalAmount: total,
      items: cart.map(item => ({
        productId: item.id,
        productName: item.name,
        quantity: item.quantity,
        price: item.price
      }))
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      });

      if (!response.ok) throw new Error('Order failed');

      const savedOrder = await response.json();

      setOrders(prevOrders => [...prevOrders, savedOrder]);
      setOrderPlaced(true);
      setCart([]);
      setAddress('');

      alert('Order placed successfully!');

    } catch (error) {
      console.error('Order Error:', error);
      alert('Unable to place order. Please try again.');
    }
  };

  return (
    <div>
      <h1>ShopKart</h1>
      <p>Welcome to ShopKart - Your Online Shopping Store!</p>

      <nav>
        <a href="/">Home</a> |
        <a href="#products">Products</a> |
        <a href="#cart">
          Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
        </a>
      </nav>

      <h2 id="products">Featured Products</h2>

      {products.length === 0 ? (
        <p>No products found. Please check your database.</p>
      ) : (
        products.map(product => (
          <div key={product.id}>
            <h3>{product.name}</h3>
            <p>Price: ₹{product.price.toLocaleString('en-IN')}</p>
            <button onClick={() => addToCart(product)}>
              Add to Cart
            </button>
          </div>
        ))
      )}

      <h2>My Orders</h2>

      {orders.length === 0 ? (
        <p>No orders found</p>
      ) : (
        orders.map(order => (
          <div key={order.id}>
            <h3>Order ID: {order.id}</h3>
            <p>Address: {order.customerAddress}</p>
            <p>Total: ₹{order.totalAmount?.toLocaleString('en-IN')}</p>
            <p>Status: {order.status}</p>
            <p>Order Date: {new Date(order.orderDate).toLocaleString()}</p>

            {order.items?.map(item => (
              <p key={item.id}>
                {item.productName} - Quantity: {item.quantity}
              </p>
            ))}
          </div>
        ))
      )}

      <h2 id="cart">My Cart</h2>

      {cart.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <div>
          {cart.map(item => (
            <div key={item.id}>
              <h3>{item.name}</h3>
              <p>Price: ₹{item.price.toLocaleString('en-IN')}</p>

              <button onClick={() => decreaseQuantity(item.id)}>−</button>
              <span> {item.quantity} </span>
              <button onClick={() => increaseQuantity(item.id)}>+</button>

              <p>
                Subtotal: ₹{(item.price * item.quantity).toLocaleString('en-IN')}
              </p>
            </div>
          ))}

          <h2>Total: ₹{total.toLocaleString('en-IN')}</h2>

          <h2>Delivery Address</h2>

          <textarea
            value={address}
            onChange={e => setAddress(e.target.value)}
            placeholder="Enter your delivery address"
            rows="4"
          />

          <br />

          <button onClick={placeOrder}>Place Order</button>
        </div>
      )}

      {orderPlaced && (
        <div>
          <h2>Order Placed Successfully!</h2>
          <p>Thank you for shopping with ShopKart!</p>
        </div>
      )}
    </div>
  );
}

export default App;
