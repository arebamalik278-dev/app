import { Search, ShoppingCart, Menu, X, User, Heart, MapPin, ChevronDown, Package } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext/CartContext';
import { useUser } from '../../context/UserContext/UserContext';
import { useWishlist } from '../../context/WishlistContext/WishlistContext';
import { getCategories } from '../../services/api/api';
import './Navbar.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [userLocation, setUserLocation] = useState('Detecting...');
  const [geolocationError, setGeolocationError] = useState(null);
  const { getCartCount } = useCart();
  const { user, isAuthenticated, logout } = useUser();
  const { getWishlistCount } = useWishlist();
  const navigate = useNavigate();
  const accountDropdownRef = useRef(null);
  const accountMenuRef = useRef(null);

  const cartItemCount = getCartCount();
  const wishlistCount = getWishlistCount();

  // Geolocation detection using browser's Geolocation API
  useEffect(() => {
    const detectLocation = async () => {
      // First, try browser's Geolocation API
      if (navigator.geolocation) {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 5000,
              maximumAge: 0
            });
          });
          
          const { latitude, longitude } = position.coords;
          
          // Reverse geocoding to get city name
          try {
            const response = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
            );
            const data = await response.json();
            const city = data.city || data.locality || data.principalSubdivision || 'Your Location';
            setUserLocation(city);
            setGeolocationError(null);
          } catch (geoError) {
            // Fallback to IP-based geolocation
            await fallbackGeolocation();
          }
        } catch (geoError) {
          // Geolocation permission denied or unavailable, fallback to IP-based
          await fallbackGeolocation();
        }
      } else {
        // Geolocation not supported, use IP-based
        await fallbackGeolocation();
      }
    };

    // IP-based geolocation fallback
    const fallbackGeolocation = async () => {
      try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        const city = data.city || data.region || 'Your Location';
        setUserLocation(city);
        setGeolocationError(null);
      } catch (error) {
        console.warn('IP-based geolocation failed:', error);
        setUserLocation('Your Location');
        setGeolocationError('Location unavailable');
      }
    };

    detectLocation();
  }, []);

  // Close account dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if click is outside both the account button and the dropdown menu
      if (accountDropdownRef.current && !accountDropdownRef.current.contains(event.target)) {
        if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
          setIsAccountOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch categories from database
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data || []);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
    setIsAccountOpen(false);
  };

  const handleAccountClick = () => {
    if (!isAuthenticated) {
      // Redirect to login if not authenticated
      navigate('/login');
    } else {
      // Toggle dropdown if authenticated
      setIsAccountOpen(!isAccountOpen);
    }
  };

  return (
    <nav className="navbar">
      {/* Top Bar */}
      <div className="navbar-top">
        <div className="navbar-container">
          <div className="navbar-top-content">
            <div className="navbar-location">
              <MapPin className="location-icon" />
              <span className="location-label">Ship to</span>
              <span className={`location-text ${geolocationError ? 'location-error' : ''}`}>
                {userLocation}
              </span>
            </div>
            <div className="navbar-top-links">
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="navbar-main">
        <div className="navbar-container">
          <div className="navbar-main-content">
            {/* Logo */}
            <div className="navbar-logo">
              <Link to="/" className="logo-link">
                <img src="/logo.ico" alt="AF Mart Logo" className="logo-image" />
                <span className="logo-brand">AF Mart</span>
              </Link>
            </div>

            {/* Category Dropdown - Desktop */}
            <div className="category-dropdown-wrapper">
              <button 
                className="category-button"
                onClick={() => setIsCategoryOpen(!isCategoryOpen)}
              >
                <Menu className="category-icon" />
                <span>All Categories</span>
                <ChevronDown className="chevron-icon" />
              </button>
              {isCategoryOpen && (
                <div className="category-dropdown">
                  {categories.map((category) => (
                    <Link 
                      key={category._id} 
                      to={`/search?category=${encodeURIComponent(category.slug || category.name)}`} 
                      className="category-item"
                      onClick={() => setIsCategoryOpen(false)}
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Search Bar */}
            <div className="search-bar">
              <form onSubmit={handleSearch} className="search-wrapper">
                <input
                  type="text"
                  placeholder="Search for products, brands and more..."
                  className="search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="search-button">
                  <Search className="search-icon" />
                </button>
              </form>
            </div>

            {/* Right Actions */}
            <div className="navbar-actions">
              {/* Account - Always show, redirect to login if not authenticated */}
              <div className="account-dropdown" ref={accountDropdownRef}>
                <button 
                  className="action-link" 
                  onClick={handleAccountClick}
                  aria-expanded={isAccountOpen}
                  aria-haspopup="true"
                >
                  <User className="action-icon" />
                  <div className="action-text">
                    <span className="action-label">{isAuthenticated ? `Hello, ${user?.name?.split(' ')[0] || 'User'}` : 'Sign in'}</span>
                    <span className="action-title">Account</span>
                  </div>
                </button>
                {isAuthenticated && isAccountOpen && (
                  <div className="account-menu" ref={accountMenuRef}>
                    <Link to="/profile" className="account-menu-item" onClick={() => setIsAccountOpen(false)}>My Profile</Link>
                    <Link to="/orders" className="account-menu-item" onClick={() => setIsAccountOpen(false)}>My Orders</Link>
                    <Link to="/wishlist" className="account-menu-item" onClick={() => setIsAccountOpen(false)}>Wishlist</Link>
                    <button onClick={handleLogout} className="account-menu-item logout">
                      Logout
                    </button>
                  </div>
                )}
              </div>

              {/* Orders - Always show */}
              <Link to="/orders" className="action-link action-link-simple">
                <Package className="action-icon" />
                <div className="action-text">  
                  <span className="action-title">Orders</span>
                </div>
              </Link>

              {/* Wishlist - Always show */}
              <Link to="/wishlist" className="action-link-icon">
                <div className="icon-wrapper">
                  <Heart className="action-icon" />
                  {isAuthenticated && wishlistCount > 0 && (
                    <span className="badge">{wishlistCount}</span>
                  )}
                </div>
                <span className="action-title-mobile">Wishlist</span>
              </Link>

              {/* Cart - Always show */}
              <Link to="/cart" className="cart-link">
                <div className="cart-icon-wrapper">
                  <ShoppingCart className="cart-icon" />
                  {isAuthenticated && cartItemCount > 0 && (
                    <span className="cart-badge">{cartItemCount}</span>
                  )}
                </div>
                <span className="cart-text">Cart</span>
              </Link>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="mobile-menu-toggle"
            >
              {isMenuOpen ? <X className="menu-icon" /> : <Menu className="menu-icon" />}
            </button>
          </div>
        </div>
      </div>

      {/* Categories Bar - Desktop */}
      <div className="navbar-categories">
        <div className="navbar-container">
          <div className="categories-scroll">
            <Link to="/deals" className="category-link">Today's Deals</Link>
            {categories.slice(0, 6).map((category) => (
              <Link 
                key={category._id} 
                to={`/search?category=${encodeURIComponent(category.slug || category.name)}`} 
                className="category-link"
              >
                {category.name}
              </Link>
            ))}
            <Link to="/flash-sale" className="category-link category-highlight">Flash Sale</Link>
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="search-mobile">
        <div className="navbar-container">
          <form onSubmit={handleSearch} className="search-wrapper">
            <input
              type="text"
              placeholder="Search products..."
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="search-button">
              <Search className="search-icon" />
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="mobile-menu">
          <div className="navbar-container">
            <div className="mobile-menu-content">
              {/* Mobile User Section - Always show */}
              <div className="mobile-user-section">
                <User className="mobile-user-icon" />
                <div>
                  <p className="mobile-user-greeting">{isAuthenticated ? `Hello, ${user?.name?.split(' ')[0] || 'User'}` : 'Welcome, Guest'}</p>
                  <p className="mobile-user-name" onClick={handleAccountClick} style={{ cursor: 'pointer' }}>
                    {isAuthenticated ? 'My Account' : 'Sign in / Register'}
                  </p>
                </div>
              </div>

              {/* Mobile Categories */}
              <div className="mobile-section">
                <h3 className="mobile-section-title">Shop by Category</h3>
                {categories.map((category) => (
                  <Link 
                    key={category._id} 
                    to={`/search?category=${encodeURIComponent(category.slug || category.name)}`} 
                    className="mobile-menu-link" 
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {category.name}
                  </Link>
                ))}
              </div>

              {/* Mobile Quick Links */}
              <div className="mobile-section">
                <h3 className="mobile-section-title">Quick Links</h3>
                <Link to="/deals" className="mobile-menu-link" onClick={() => setIsMenuOpen(false)}>Today's Deals</Link>
                <Link to="/flash-sale" className="mobile-menu-link" onClick={() => setIsMenuOpen(false)}>Flash Sale</Link>
                {!isAuthenticated ? (
                  <Link to="/login" className="mobile-menu-link" onClick={() => setIsMenuOpen(false)}>Login / Register</Link>
                ) : (
                  <>
                    <Link to="/orders" className="mobile-menu-link" onClick={() => setIsMenuOpen(false)}>Track Order</Link>
                    <Link to="/profile" className="mobile-menu-link" onClick={() => setIsMenuOpen(false)}>My Profile</Link>
                    <Link to="/wishlist" className="mobile-menu-link" onClick={() => setIsMenuOpen(false)}>Wishlist</Link>
                    <button onClick={handleLogout} className="mobile-menu-link logout-mobile">
                      Logout
                    </button>
                  </>
                )}
                <Link to="/customer-service" className="mobile-menu-link" onClick={() => setIsMenuOpen(false)}>Customer Service</Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
