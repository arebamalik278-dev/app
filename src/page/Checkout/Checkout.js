import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext/CartContext';
import { useUser } from '../../context/UserContext/UserContext';
import backendApi from '../../services/api/backendApi';
import './Checkout.css';

const formatRupee = (amount) => {
  return `Rs. ${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const Checkout = () => {
  const { cartItems } = useCart();
  const { user, isAuthenticated } = useUser();
  const navigate = useNavigate();

  const [shippingInfo, setShippingInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'Pakistan'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch shipping info from user profile
  useEffect(() => {
    const fetchShippingInfo = async () => {
      if (!isAuthenticated) {
        navigate('/login');
        return;
      }

      try {
        setLoading(true);
        // Fetch user profile to get shipping info
        if (user) {
          setShippingInfo({
            firstName: user.name?.split(' ')[0] || '',
            lastName: user.name?.split(' ').slice(1).join(' ') || '',
            email: user.email || '',
            phone: user.phone || '',
            address: user.address?.street || '',
            city: user.address?.city || '',
            state: user.address?.state || '',
            zip: user.address?.zipCode || '',
            country: user.address?.country || 'Pakistan'
          });
        }
      } catch (err) {
        console.error('Error fetching shipping info:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchShippingInfo();
  }, [user, isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const addressField = name.split('.')[1];
      setShippingInfo(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [addressField]: value
        }
      }));
    } else {
      setShippingInfo(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSaveShipping = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      // Save shipping info to user profile
      const token = localStorage.getItem('shophub_token');
      const updateData = {
        name: `${shippingInfo.firstName} ${shippingInfo.lastName}`.trim(),
        phone: shippingInfo.phone,
        address: {
          street: shippingInfo.address,
          city: shippingInfo.city,
          state: shippingInfo.state,
          zipCode: shippingInfo.zip,
          country: shippingInfo.country
        }
      };

      await backendApi.updateUserProfile(token, updateData);
      setSuccess('Shipping information saved!');
    } catch (err) {
      setError(err.message || 'Failed to save shipping information');
    } finally {
      setSaving(false);
    }
  };

  const handleProceedToPayment = () => {
    // Navigate to payment page with shipping info
    navigate('/payment', { 
      state: { 
        shippingInfo: {
          firstName: shippingInfo.firstName,
          lastName: shippingInfo.lastName,
          email: shippingInfo.email,
          phone: shippingInfo.phone,
          address: shippingInfo.address,
          city: shippingInfo.city,
          state: shippingInfo.state,
          zip: shippingInfo.zip,
          country: shippingInfo.country
        }
      } 
    });
  };

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = cartItems.length > 0 ? 10.00 : 0;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  if (cartItems.length === 0) {
    return (
      <div className="checkout-page">
        <div className="checkout-container">
          <div className="empty-cart-message">
            <h2>Your cart is empty</h2>
            <p>Add some products to your cart before checking out.</p>
            <button onClick={() => navigate('/')} className="continue-shopping-btn">
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="checkout-page">
        <div className="checkout-container">
          <div className="loading-message">Loading shipping information...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <h1 className="checkout-heading">Checkout</h1>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {/* Order Summary */}
        <div className="order-summary-section">
          <h2 className="section-heading">Order Summary</h2>
          <div className="order-items">
            {cartItems.map((item) => (
              <div key={item._id || item.id} className="order-item">
                <img 
                  src={item.image || item.images?.[0] || '/placeholder.png'} 
                  alt={item.name || item.title}
                  className="order-item-image"
                />
                <div className="order-item-details">
                  <h3>{item.name || item.title}</h3>
                  <p>Qty: {item.quantity}</p>
                  <p className="order-item-price">{formatRupee(item.price * item.quantity)}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="order-totals">
            <div className="total-row">
              <span>Subtotal</span>
              <span>{formatRupee(subtotal)}</span>
            </div>
            <div className="total-row">
              <span>Shipping</span>
              <span>{formatRupee(shipping)}</span>
            </div>
            <div className="total-row">
              <span>Tax (8%)</span>
              <span>{formatRupee(tax)}</span>
            </div>
            <div className="total-row total-final">
              <span>Total</span>
              <span>{formatRupee(total)}</span>
            </div>
          </div>
        </div>

        {/* Shipping Information */}
        <div className="shipping-section">
          <h2 className="section-heading">Shipping Information</h2>

          <div className="shipping-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  className="form-input"
                  value={shippingInfo.firstName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  className="form-input"
                  value={shippingInfo.lastName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                className="form-input"
                value={shippingInfo.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                name="phone"
                className="form-input"
                value={shippingInfo.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Street Address</label>
              <input
                type="text"
                name="address"
                className="form-input"
                value={shippingInfo.address}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  name="city"
                  className="form-input"
                  value={shippingInfo.city}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">State/Province</label>
                <input
                  type="text"
                  name="state"
                  className="form-input"
                  value={shippingInfo.state}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">ZIP/Postal Code</label>
                <input
                  type="text"
                  name="zip"
                  className="form-input"
                  value={shippingInfo.zip}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Country</label>
                <select
                  name="country"
                  className="form-select"
                  value={shippingInfo.country}
                  onChange={handleChange}
                >
                  <option>Pakistan</option>
                  <option>United States</option>
                  <option>United Kingdom</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button 
                className="save-btn" 
                onClick={handleSaveShipping}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Shipping Info'}
              </button>
            </div>
          </div>
        </div>

        {/* Proceed to Payment Button */}
        <div className="proceed-section">
          <button 
            className="proceed-btn" 
            onClick={handleProceedToPayment}
          >
            Proceed to Payment - {formatRupee(total)}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
