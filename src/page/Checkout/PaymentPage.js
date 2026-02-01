import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CreditCard, Smartphone, Building2, Wallet, HandCoins, AlertCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext/CartContext';
import { useUser } from '../../context/UserContext/UserContext';
import backendApi from '../../services/api/backendApi';
import { createOrder as createMockOrder } from '../../services/api/api';
import './PaymentPage.css';

const formatRupee = (amount) => {
  return `Rs. ${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const getPaymentIcon = (providerKey) => {
  switch (providerKey) {
    case 'jazzcash':
    case 'easypaisa':
    case 'nayapay':
    case 'sadapay':
      return Smartphone;
    case 'bank_transfer':
      return Building2;
    case 'card':
    case 'stripe_api':
      return CreditCard;
    case 'cod':
      return Wallet;
    case 'khatain':
      return HandCoins;
    default:
      return Wallet;
  }
};

const PaymentPage = () => {
  const { cartItems, clearCart } = useCart();
  const { user, isAuthenticated } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const shippingInfo = location.state?.shippingInfo || {};

  const [selectedMethod, setSelectedMethod] = useState(null);
  const [cardData, setCardData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: ''
  });
  const [walletData, setWalletData] = useState({
    mobileNumber: '',
    transactionId: ''
  });
  const [bankData, setBankData] = useState({
    bankName: '',
    accountNumber: '',
    transferDate: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [methodsLoading, setMethodsLoading] = useState(true);

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = cartItems.length > 0 ? 10.00 : 0;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  // Fetch enabled payment methods from backend
  useEffect(() => {
    // Redirect to login if not authenticated
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const fetchPaymentMethods = async () => {
      try {
        setMethodsLoading(true);
        const response = await fetch(`${process.env.REACT_APP_API_URL || 'https://mc-testing-wheat.vercel.app'}/payment-methods/enabled`);
        const data = await response.json();

        if (data.success && data.data && data.data.length > 0) {
          setPaymentMethods(data.data);
          // Set first method as selected by default
          setSelectedMethod(data.data[0]);
        } else {
          // No methods available - show fallback message
          setPaymentMethods([]);
        }
      } catch (err) {
        console.error('Error fetching payment methods:', err);
        setPaymentMethods([]);
      } finally {
        setMethodsLoading(false);
      }
    };

    fetchPaymentMethods();
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [isAuthenticated, cartItems, navigate]);

  const handleCardChange = (e) => {
    setCardData({
      ...cardData,
      [e.target.name]: e.target.value
    });
  };

  const handleWalletChange = (e) => {
    setWalletData({
      ...walletData,
      [e.target.name]: e.target.value
    });
  };

  const handleBankChange = (e) => {
    setBankData({
      ...bankData,
      [e.target.name]: e.target.value
    });
  };

  const getPaymentInstructions = (providerKey) => {
    const instructions = {
      'safepay': 'Secure online payment with SSL encryption. Supports all major credit and debit cards.',
      'stripe_api': 'Secure online payment with Stripe. Supports all major credit and debit cards.',
      'card': 'Enter your card details above. We accept Visa, Mastercard, and UnionPay.',
      'jazzcash': 'Send payment to: 0321-1234567 (JazzCash Account). Enter the transaction ID below.',
      'easypaisa': 'Send payment to: 0301-1234567 (EasyPaisa Account). Enter the transaction ID below.',
      'cod': 'Pay with cash when your order is delivered to your doorstep.',
      'bank_transfer': 'Transfer the amount to our bank account and enter the details below.\nBank: HBL\nAccount: 123456789012\nIBAN: PK92HABB000123456789012',
      'khatain': 'Buy now and pay later in easy installments. No upfront payment required.',
      'nayapay': 'Send payment to your NayaPay wallet. Enter transaction ID below.',
      'sadapay': 'Send payment to your Sadapay wallet. Enter transaction ID below.',
      'mobilepos': 'Our delivery person will bring a mobile POS machine to swipe your card.'
    };

    return instructions[providerKey] || 'Select this payment method to proceed.';
  };

  const validatePayment = () => {
    if (!selectedMethod) {
      setError('No payment method selected');
      return false;
    }

    const providerKey = selectedMethod.provider_key;

    if (providerKey === 'card' || providerKey === 'stripe_api') {
      if (!cardData.cardNumber || !cardData.cardName || !cardData.expiryDate || !cardData.cvv) {
        setError('Please fill in all card details');
        return false;
      }
    } else if (['jazzcash', 'easypaisa', 'nayapay', 'sadapay'].includes(providerKey)) {
      if (!walletData.mobileNumber || !walletData.transactionId) {
        setError('Please provide mobile number and transaction ID');
        return false;
      }
    } else if (providerKey === 'bank_transfer') {
      if (!bankData.bankName || !bankData.accountNumber || !bankData.transferDate) {
        setError('Please provide all bank transfer details');
        return false;
      }
    }
    return true;
  };

  const handlePlaceOrder = async () => {
    setError('');

    if (!validatePayment()) {
      return;
    }

    setLoading(true);

    try {
      // Validate payment method with backend before processing
      const validateResponse = await fetch(`${process.env.REACT_APP_API_URL || 'https://mc-testing-wheat.vercel.app'}/payment-methods/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ provider_key: selectedMethod.provider_key }),
      });

      const validateData = await validateResponse.json();

      if (!validateData.success) {
        setError(validateData.message || 'Payment method is not available');
        setLoading(false);
        return;
      }

      const orderData = {
        orderItems: cartItems.map(item => ({
          productId: item.productId || item.id,
          name: item.name || item.title,
          qty: item.quantity,
          price: item.price,
          image: item.image
        })),
        shippingAddress: {
          address: shippingInfo.address,
          city: shippingInfo.city,
          state: shippingInfo.state,
          postalCode: shippingInfo.zip,
          country: shippingInfo.country
        },
        paymentMethod: selectedMethod.provider_key,
        paymentMethodName: selectedMethod.display_name,
        itemsPrice: subtotal,
        shippingPrice: shipping,
        taxPrice: tax,
        totalPrice: total,
        isPaid: selectedMethod.provider_key === 'cod' ? false : true,
        paidAt: selectedMethod.provider_key === 'cod' ? null : new Date().toISOString()
      };

      // Try to create order with real backend first
      let orderResult;
      try {
        orderResult = await backendApi.createOrder(orderData);
      } catch (backendErr) {
        console.warn('Backend not available, using mock order creation');
        orderResult = await createMockOrder({
          ...orderData,
          userId: user._id || user.id
        });
      }

      clearCart();
      navigate('/orders', { state: { order: orderResult } });
    } catch (err) {
      setError('Failed to place order. Please try again.');
      console.error('Order error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (methodsLoading) {
    return (
      <div className="payment-page">
        <div className="payment-container">
          <h1 className="payment-heading">Payment</h1>
          <div className="loading-message">Loading payment methods...</div>
        </div>
      </div>
    );
  }

  if (paymentMethods.length === 0) {
    return (
      <div className="payment-page">
        <div className="payment-container">
          <h1 className="payment-heading">Payment</h1>
          <div className="no-methods-message">
            <AlertCircle size={48} />
            <h2>No Payment Methods Available</h2>
            <p>Please contact support; no payment methods are currently available.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <div className="payment-container">
        <h1 className="payment-heading">Payment</h1>

        {/* Shipping Summary */}
        <div className="shipping-summary">
          <h2>Shipping To:</h2>
          <p>{shippingInfo.firstName} {shippingInfo.lastName}</p>
          <p>{shippingInfo.address}</p>
          <p>{shippingInfo.city}, {shippingInfo.state} {shippingInfo.zip}</p>
          <p>{shippingInfo.country}</p>
          <p>Phone: {shippingInfo.phone}</p>
          <button
            className="edit-shipping-btn"
            onClick={() => navigate('/checkout')}
          >
            Edit
          </button>
        </div>

        {/* Order Summary */}
        <div className="order-summary">
          <h2>Order Summary</h2>
          <div className="summary-row">
            <span>Subtotal ({cartItems.length} items)</span>
            <span>{formatRupee(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>{formatRupee(shipping)}</span>
          </div>
          <div className="summary-row">
            <span>Tax (8%)</span>
            <span>{formatRupee(tax)}</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>{formatRupee(total)}</span>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        {/* Payment Methods */}
        <div className="payment-section">
          <h2 className="section-heading">Select Payment Method</h2>

          <div className="payment-methods-grid">
            {paymentMethods.map((method) => {
              const Icon = getPaymentIcon(method.provider_key);
              const isSelected = selectedMethod?.provider_key === method.provider_key;
              return (
                <div
                  key={method._id}
                  className={`payment-method-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedMethod(method)}
                >
                  <div className="payment-method-icon-wrapper">
                    {method.icon_url ? (
                      <img src={method.icon_url} alt={method.display_name} className="payment-method-img" />
                    ) : (
                      <span className="payment-method-icon"><Icon /></span>
                    )}
                  </div>
                  <span className="payment-method-name">{method.display_name}</span>
                </div>
              );
            })}
          </div>

          {selectedMethod && (
            <div className="selected-payment-info">
              <div className="payment-header">
                {(() => {
                  const Icon = getPaymentIcon(selectedMethod.provider_key);
                  return <Icon />;
                })()}
                <span>{selectedMethod.display_name}</span>
              </div>
              <p className="payment-description">
                {getPaymentInstructions(selectedMethod.provider_key)}
              </p>
            </div>
          )}

          {/* Card Details */}
          {(selectedMethod?.provider_key === 'card' || selectedMethod?.provider_key === 'stripe_api') && (
            <div className="card-details-section">
              <div className="form-group">
                <label className="form-label">Card Number</label>
                <input
                  type="text"
                  name="cardNumber"
                  className="form-input"
                  placeholder="1234 5678 9012 3456"
                  maxLength="19"
                  value={cardData.cardNumber}
                  onChange={handleCardChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Cardholder Name</label>
                <input
                  type="text"
                  name="cardName"
                  className="form-input"
                  placeholder="John Doe"
                  value={cardData.cardName}
                  onChange={handleCardChange}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Expiry Date</label>
                  <input
                    type="text"
                    name="expiryDate"
                    className="form-input"
                    placeholder="MM/YY"
                    maxLength="5"
                    value={cardData.expiryDate}
                    onChange={handleCardChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">CVV</label>
                  <input
                    type="text"
                    name="cvv"
                    className="form-input"
                    placeholder="123"
                    maxLength="4"
                    value={cardData.cvv}
                    onChange={handleCardChange}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Wallet Details */}
          {['jazzcash', 'easypaisa', 'nayapay', 'sadapay'].includes(selectedMethod?.provider_key) && (
            <div className="wallet-details-section">
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input
                  type="tel"
                  name="mobileNumber"
                  className="form-input"
                  placeholder="0300 1234567"
                  value={walletData.mobileNumber}
                  onChange={handleWalletChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Transaction ID</label>
                <input
                  type="text"
                  name="transactionId"
                  className="form-input"
                  placeholder="Enter transaction ID"
                  value={walletData.transactionId}
                  onChange={handleWalletChange}
                />
              </div>
            </div>
          )}

          {/* Bank Transfer Details */}
          {selectedMethod?.provider_key === 'bank_transfer' && (
            <div className="bank-details-section">
              <div className="form-group">
                <label className="form-label">Bank Name</label>
                <input
                  type="text"
                  name="bankName"
                  className="form-input"
                  placeholder="Enter bank name"
                  value={bankData.bankName}
                  onChange={handleBankChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Account Number</label>
                <input
                  type="text"
                  name="accountNumber"
                  className="form-input"
                  placeholder="Enter account number"
                  value={bankData.accountNumber}
                  onChange={handleBankChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Transfer Date</label>
                <input
                  type="date"
                  name="transferDate"
                  className="form-input"
                  value={bankData.transferDate}
                  onChange={handleBankChange}
                />
              </div>
            </div>
          )}
        </div>

        {/* Place Order Button */}
        <button
          className="place-order-btn"
          onClick={handlePlaceOrder}
          disabled={loading}
        >
          {loading ? 'Processing...' : `${formatRupee(total)} & Place Order`}
        </button>
      </div>
    </div>
  );
};

export default PaymentPage;
