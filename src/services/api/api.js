const API_BASE_URL = 'https://mc-testing-wheat.vercel.app';

const fetchData = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    if (response.ok) {
      const data = await response.json();
      return data;
    }
    // Handle 404 and other errors
    if (response.status === 404) {
      throw new Error(`Endpoint not found: ${endpoint}`);
    }
    if (response.status >= 500) {
      throw new Error('Server error - please try again later');
    }
    throw new Error('Backend API request failed');
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      console.warn(`API request to ${endpoint} failed - server may be unavailable`);
      // Return empty data structure for graceful degradation
      return { success: false, data: [], message: 'Server unavailable' };
    }
    throw error;
  }
};

export const getAllProducts = async () => {
  return await fetchData('/products');
};

export const getProductById = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/products/${id}`);
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Product not found');
  } catch (error) {
    console.error('Error fetching product:', error.message);
    throw error;
  }
};

export const getProductsByCategory = async (category) => {
  try {
    const response = await fetch(`${API_BASE_URL}/products/category/${encodeURIComponent(category)}`);
    if (response.ok) {
      const data = await response.json();
      return data.data; // Backend returns { success: true, count: x, data: [products] }
    }
    throw new Error('Failed to fetch products by category');
  } catch (error) {
    console.error('Error fetching products by category:', error.message);
    throw error;
  }
};

export const getCategories = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/categories`);
    if (response.ok) {
      const data = await response.json();
      return data.data || [];
    }
    // If 404, the endpoint might not exist - return empty array
    if (response.status === 404) {
      console.warn('/categories endpoint not found - using fallback');
      return getFallbackCategories();
    }
    throw new Error('Failed to fetch categories');
  } catch (error) {
    console.warn('Error fetching categories:', error.message);
    return getFallbackCategories();
  }
};

// Fallback categories when API is unavailable
const getFallbackCategories = () => {
  return [
    { _id: '1', name: 'Electronics', slug: 'electronics', icon: '📱' },
    { _id: '2', name: 'Clothing', slug: 'clothing', icon: '👕' },
    { _id: '3', name: 'Home & Garden', slug: 'home-garden', icon: '🏠' },
    { _id: '4', name: 'Sports', slug: 'sports', icon: '⚽' },
    { _id: '5', name: 'Books', slug: 'books', icon: '📚' },
  ];
};

export const getCategoryBySlug = async (slug) => {
  try {
    const response = await fetch(`${API_BASE_URL}/categories/slug/${slug}`);
    if (response.ok) {
      const data = await response.json();
      return data.data; // Backend returns { success: true, data: category }
    }
    throw new Error('Failed to fetch category');
  } catch (error) {
    console.error('Error fetching category:', error.message);
    throw error;
  }
};

export const getHomepageDeals = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/deals/homepage`);
    if (response.ok) {
      const data = await response.json();
      return data.data; // Backend returns { success: true, data: groupedDeals }
    }
    throw new Error('Failed to fetch homepage deals');
  } catch (error) {
    console.error('Error fetching homepage deals:', error.message);
    throw error;
  }
};

export const getFlashDeals = async (limit = 4) => {
  try {
    const response = await fetch(`${API_BASE_URL}/deals/type/flash?limit=${limit}`);
    if (response.ok) {
      const data = await response.json();
      return data.data; // Backend returns { success: true, count: x, data: [deals] }
    }
    throw new Error('Failed to fetch flash deals');
  } catch (error) {
    console.error('Error fetching flash deals:', error.message);
    throw error;
  }
};

export const getLimitedProducts = async (limit = 10) => {
  const products = await fetchData('/products');
  return products.slice(0, limit);
};

export const getSortedProducts = async (sort = 'asc') => {
  const products = await fetchData('/products');
  return products.sort((a, b) => sort === 'asc' ? a.price - b.price : b.price - a.price);
};

export const loginUser = async (credentials) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id: 1,
        email: credentials.email,
        name: 'John Doe',
        token: 'fake_jwt_token_' + Date.now()
      });
    }, 1000);
  });
};

export const registerUser = async (userData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id: Date.now(),
        email: userData.email,
        name: userData.name,
        token: 'fake_jwt_token_' + Date.now()
      });
    }, 1000);
  });
};

export const createOrder = async (orderData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id: '#ORD-' + Date.now(),
        ...orderData,
        paymentMethod: orderData.paymentMethod || 'card',
        status: 'processing',
        isPaid: orderData.paymentMethod === 'cod' ? false : true,
        createdAt: new Date().toISOString()
      });
    }, 1000);
  });
};

// Payment Methods Available in Pakistan (fetched from backend)
export const getPaymentMethods = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/settings/payment-methods/enabled`);
    if (response.ok) {
      const data = await response.json();
      return data.data; // Backend returns { success: true, data: [paymentMethods] }
    }
    throw new Error('Failed to fetch payment methods');
  } catch (error) {
    console.error('Error fetching payment methods:', error.message);
    throw error;
  }
};

// Fallback payment methods (for offline use or if API fails)
export const PAYMENT_METHODS = [
  { id: 'safepay', name: 'SafePay', icon: '🛡️', popular: true, description: 'Secure Online Payment with SSL Encryption' },
  { id: 'card', name: 'Credit / Debit Card', icon: '💳', popular: true, description: 'Visa, Mastercard, UnionPay' },
  { id: 'jazzcash', name: 'JazzCash', icon: '📱', popular: true, description: 'Mobile Wallet - *786#' },
  { id: 'easypaisa', name: 'EasyPaisa', icon: '📱', popular: true, description: 'Mobile Wallet - *786#' },
  { id: 'cod', name: 'Cash on Delivery', icon: '💵', popular: true, description: 'Pay when you receive' },
  { id: 'bank_transfer', name: 'Bank Transfer (IBFT)', icon: '🏦', popular: false, description: 'Interbank Fund Transfer' },
  { id: 'khatain', name: 'Khatain (BNPL)', icon: '🛒', popular: false, description: 'Buy Now, Pay Later' },
  { id: 'nayapay', name: 'NayaPay', icon: '📱', popular: false, description: 'Digital Wallet' },
  { id: 'sadapay', name: 'Sadapay', icon: '📱', popular: false, description: 'Digital Wallet' },
  { id: 'paypro', name: 'PayPro', icon: '💳', popular: false, description: 'Payment Gateway' },
  { id: 'mobilepos', name: 'Mobile POS', icon: '📟', popular: false, description: 'Card on Delivery' },
];

export const getUserOrders = async (userId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          id: '#ORD-2024-001',
          date: 'Jan 5, 2026',
          status: 'delivered',
          total: 204.38,
          items: [
            {
              id: 1,
              image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg',
              title: 'Product Name',
              quantity: 2,
              price: 89.99
            }
          ]
        }
      ]);
    }, 1000);
  });
};



