import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

const Cart = () => {
  const { cart, removeFromCart, user } = useContext(AppContext);
  const navigate = useNavigate();

  const [checkoutMode, setCheckoutMode] = useState(false);
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [success, setSuccess] = useState(false);

  const total = cart.reduce((sum, item) => sum + Number(item.price), 0);

  const handleCheckoutClick = () => {
    if (!user) {
      alert("Please login or register to checkout!");
      navigate('/login');
      return;
    }
    setCustomerName(user.name || '');
    setCheckoutMode(true);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    const orderPayload = {
      email: user.email,
      customerInfo: { name: customerName, address, phone },
      items: cart,
      total
    };

    try {
      const res = await fetch('http://localhost:5000/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        // We'd ideally clear cart in context, but for simplicity let's just show success
        // Since cart is not cleared in context here easily without a function, let's just do it manual
        cart.forEach((_, i) => removeFromCart(0)); // quick hack to clear
        setTimeout(() => {
          window.location.href = "/";
        }, 3000);
      } else {
        alert("Failed to place order.");
      }
    } catch (err) {
      alert("Server error. Cannot place order right now.");
    }
  };

  if (success) {
    return (
      <div className="cart-page" style={{ display: 'flex', justifyContent: 'center', marginTop: '10vh' }}>
        <div style={{ textAlign: 'center', padding: '40px', background: 'white', borderRadius: '12px', border: '1px solid #ddd' }}>
          <h1 style={{ color: 'var(--success)', marginBottom: '10px' }}>Order Placed Successfully! 🎉</h1>
          <p>Your items will be shipped via Cash on Delivery.</p>
          <p style={{ marginTop: '20px', color: '#666', fontSize: '0.9rem' }}>Redirecting to home...</p>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="cart-page" style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
          <h2>Your Cart is Empty</h2>
          <p style={{ marginTop: '10px', color: '#666' }}>Go to the shop to add some amazing clothes!</p>
          <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={() => navigate('/')}>Browse Products</button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-items-section">
        <h2>Shopping Cart</h2>
        <div style={{ marginTop: '20px' }}>
          {cart.map((item, index) => (
            <div key={index} className="cart-item">
              <img src={item.image} alt={item.name} className="cart-img" />
              <div className="cart-details">
                <h3>{item.name}</h3>
                <p style={{ color: '#666', fontSize: '0.9rem' }}>{item.category}</p>
                <div className="product-price" style={{ marginTop: '10px', fontSize: '1.2rem' }}>${item.price}</div>
              </div>
              <button className="btn btn-danger" onClick={() => removeFromCart(index)}>
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="checkout-section">
        <h3>Order Summary</h3>
        <p style={{ marginTop: '10px', color: '#666' }}>Items: {cart.length}</p>
        <div className="cart-total">
          Total: ${total.toFixed(2)}
        </div>

        {!checkoutMode ? (
          <button className="btn btn-primary" style={{ width: '100%', padding: '15px' }} onClick={handleCheckoutClick}>
            Proceed to Checkout
          </button>
        ) : (
          <form onSubmit={handlePlaceOrder} style={{ marginTop: '20px', borderTop: '1px solid #ddd', paddingTop: '20px' }}>
            <h4 style={{ marginBottom: '10px', color: 'var(--primary)' }}>Cash on Delivery Details</h4>
            <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '15px' }}>Please enter your details below. Payment will be collected upon delivery.</p>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                placeholder="John Doe"
              />
            </div>
            <div className="form-group">
              <label>Delivery Address</label>
              <textarea
                required
                rows="3"
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="123 Main St, Apartment 4B"
              />
            </div>
            <div className="form-group">
              <label>Phone Number (10 Digits)</label>
              <input
                type="text"
                required
                pattern="[0-9]{10}"
                title="Please enter exactly 10 digits"
                maxLength="10"
                value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="1234567890"
              />
            </div>
            <button type="submit" className="btn btn-success" style={{ width: '100%', padding: '15px' }}>
              Confirm Order (COD)
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Cart;
