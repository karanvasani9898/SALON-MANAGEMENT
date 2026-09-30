import { useEffect, useState } from "react";
import axios from "axios";
import "./Products.css";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Cart State (Persisted in localStorage)
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem("barber_cart");
    return saved ? JSON.parse(saved) : [];
  });
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState({ type: "", text: "" });

  const categories = ["All", "Hair Care", "Skin Care", "Beard Care", "Styling", "Tools"];

  useEffect(() => {
    localStorage.setItem("barber_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const url = selectedCategory === "All"
        ? "http://localhost:5001/api/products"
        : `http://localhost:5001/api/products?category=${encodeURIComponent(selectedCategory)}`;

      const res = await axios.get(url);
      if (res.data.success) {
        setProducts(res.data.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch products", error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product._id === product._id);
      const currentQty = existing ? existing.quantity : 0;

      if (currentQty + 1 > product.stockQuantity) {
        alert(`Sorry, only ${product.stockQuantity} items available in stock.`);
        return prevCart;
      }

      if (existing) {
        return prevCart.map((item) =>
          item.product._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
    setShowCartDrawer((prev) => {
      // Don't open drawer unnecessarily if we couldn't add it due to stock limit
      // But since we use setState inside setCart, there's no easy condition here unless we track success.
      // So we will just open it.
      return true;
    });
  };

  const updateQuantity = (productId, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.product._id === productId) {
            const newQty = item.quantity + delta;

            if (delta > 0 && newQty > item.product.stockQuantity) {
              alert(`Sorry, only ${item.product.stockQuantity} items available in stock.`);
              return item; // Do not increase
            }

            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.product._id !== productId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setCheckoutMessage({ type: "error", text: "Please log in to complete your product order." });
      return;
    }

    try {
      setCheckoutLoading(true);
      setCheckoutMessage({ type: "", text: "" });

      const payload = {
        items: cart.map((item) => ({
          product: item.product._id,
          quantity: item.quantity,
        })),
        shippingAddress: {
          street: "123 Main Street",
          city: "Metropolis",
          state: "NY",
          zipCode: "10001",
        },
      };

      const res = await axios.post("http://localhost:5001/api/orders", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setCheckoutMessage({ type: "success", text: "Order placed successfully! Check your dashboard for updates." });
        setCart([]);
        localStorage.removeItem("barber_cart");
      }
    } catch (error) {
      setCheckoutMessage({ type: "error", text: error.response?.data?.message || "Checkout failed. Please try again." });
    } finally {
      setCheckoutLoading(false);
    }
  };

  const getProductIcon = (category) => {
    switch (category) {
      case "Hair Care": return "🧴";
      case "Skin Care": return "🧼";
      case "Beard Care": return "🧔";
      case "Styling": return "🪮";
      case "Tools": return "✂️";
      default: return "💈";
    }
  };

  return (
    <div className="products-page">
      {/* Floating Cart Button */}
      <button className="cart-floating-btn" onClick={() => setShowCartDrawer(true)}>
        🛒 Cart <span className="cart-badge">{cartItemCount}</span>
      </button>

      <div className="products-hero">
        <h1>Grooming <span>Products</span> Store</h1>
        <p>Premium hair care, beard maintenance, and skin products used by top barbers.</p>
      </div>

      {/* Category Tabs */}
      <div className="category-tabs">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`category-tab ${selectedCategory === cat ? "active" : ""}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="products-loading">Loading grooming products...</div>
      ) : products.length === 0 ? (
        <div className="products-empty">No products available in this category currently.</div>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <div key={product._id} className="product-card">
              <div className="product-image-container">
                {product.image ? (
                  <img src={product.image} alt={product.name} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "cover" }} />
                ) : (
                  <span>{getProductIcon(product.category)}</span>
                )}
              </div>
              <div className="product-info">
                <span className="product-category">{product.category}</span>
                <h3 className="product-title">{product.name}</h3>
                <p className="product-description">{product.description || "High-quality salon grade product for everyday grooming."}</p>

                <div className="product-footer">
                  <span className="product-price">${Number(product.price).toFixed(2)}</span>
                  <button
                    className="buy-btn"
                    onClick={() => addToCart(product)}
                    disabled={product.stockQuantity <= 0}
                    style={{ background: product.stockQuantity <= 0 ? '#a3aed1' : '', cursor: product.stockQuantity <= 0 ? 'not-allowed' : 'pointer' }}
                  >
                    {product.stockQuantity <= 0 ? "Out of Stock" : "🛒 Add to Cart"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cart Drawer */}
      {showCartDrawer && (
        <div className="cart-drawer-overlay" onClick={() => setShowCartDrawer(false)}>
          <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="cart-drawer-header">
              <h3>Shopping Cart ({cartItemCount})</h3>
              <button className="close-drawer-btn" onClick={() => setShowCartDrawer(false)}>✕</button>
            </div>

            {checkoutMessage.text && (
              <div className={`cart-alert ${checkoutMessage.type}`}>
                {checkoutMessage.text}
              </div>
            )}

            {cart.length === 0 ? (
              <div className="empty-cart-msg">Your shopping cart is currently empty.</div>
            ) : (
              <div className="cart-items-list">
                {cart.map((item) => (
                  <div key={item.product._id} className="cart-item">
                    <div className="cart-item-details">
                      <h4>{item.product.name}</h4>
                      <p>${item.product.price.toFixed(2)} x {item.quantity}</p>
                    </div>
                    <div className="cart-item-controls">
                      <button onClick={() => updateQuantity(item.product._id, -1)}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product._id, 1)}>+</button>
                      <button className="remove-item-btn" onClick={() => removeFromCart(item.product._id)}>🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {cart.length > 0 && (
              <div className="cart-drawer-footer">
                <div className="cart-total-row">
                  <span>Total Amount:</span>
                  <strong>${cartTotal.toFixed(2)}</strong>
                </div>
                <button
                  className="checkout-btn"
                  onClick={handleCheckout}
                  disabled={checkoutLoading}
                >
                  {checkoutLoading ? "Processing Order..." : "Place Order Now ➔"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
