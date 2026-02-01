import { useState } from 'react';
import { ShoppingCart, Heart, Check } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext/CartContext';
import { useWishlist } from '../../context/WishlistContext/WishlistContext';
import { useUser } from '../../context/UserContext/UserContext';
import StarRating from '../StarRating/StarRating';
import './ProductCard.css';

const formatRupee = (amount) => {
  return `Rs. ${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const ProductCard = ({ product }) => {
  const { addToCart, isInCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated } = useUser();
  const navigate = useNavigate();
  
  // Handle both _id (backend) and id (mock API)
  const productId = product._id || product.id;
  const productName = product.name || product.title;
  const inCart = isInCart(productId);
  const inWishlist = isInWishlist(productId);
  
  // Variant selection state
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [variantSelections, setVariantSelections] = useState({});

  // Group variants by their attribute types (color, size, etc.)
  const getVariantAttributes = () => {
    if (!product?.variants || product.variants.length === 0) return {};
    
    const attributes = {};
    product.variants.forEach(variant => {
      if (variant.color) {
        if (!attributes.color) attributes.color = new Set();
        attributes.color.add(variant.color);
      }
      if (variant.size) {
        if (!attributes.size) attributes.size = new Set();
        attributes.size.add(variant.size);
      }
      if (variant.piece) {
        if (!attributes.piece) attributes.piece = new Set();
        attributes.piece.add(variant.piece);
      }
      if (variant.material) {
        if (!attributes.material) attributes.material = new Set();
        attributes.material.add(variant.material);
      }
    });
    
    // Convert Sets to Arrays
    Object.keys(attributes).forEach(key => {
      attributes[key] = Array.from(attributes[key]);
    });
    
    return attributes;
  };

  // Find matching variant based on selected attributes
  const findMatchingVariant = (selections) => {
    if (!product?.variants) return null;
    
    return product.variants.find(variant => {
      return Object.entries(selections).every(([key, value]) => {
        if (!value) return true;
        return variant[key] === value;
      });
    });
  };

  // Handle variant attribute selection
  const handleVariantChange = (attribute, value) => {
    const newSelections = { ...variantSelections, [attribute]: value };
    setVariantSelections(newSelections);
    
    // Find matching variant
    const matchingVariant = findMatchingVariant(newSelections);
    setSelectedVariant(matchingVariant || null);
  };

  // Get current price (base price or variant price)
  const getCurrentPrice = () => {
    if (selectedVariant?.price) {
      const variantDiscount = selectedVariant.discountPercentage || 0;
      return variantDiscount > 0
        ? Math.round(selectedVariant.price - (selectedVariant.price * variantDiscount / 100))
        : selectedVariant.price;
    }
    // Apply product-level discount
    const productDiscount = product.discountPercentage || 0;
    return productDiscount > 0
      ? Math.round(product.price - (product.price * productDiscount / 100))
      : (product.price || 0);
  };

  // Get current stock
  const getCurrentStock = () => {
    if (selectedVariant?.stock !== undefined) {
      return selectedVariant.stock;
    }
    return product.stock || 0;
  };

  // Check if product is in stock
  const isInStock = () => getCurrentStock() > 0;

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    const productToAdd = {
      ...product,
      id: productId,
      productId: productId,
      title: productName,
      name: productName,
      selectedVariant: selectedVariant || null
    };
    if (inWishlist) {
      removeFromWishlist(productId);
    } else {
      addToWishlist(productToAdd);
    }
  };

  // Calculate sale price from original price and discount percentage
  const originalPrice = product.price || 0;
  const discountPercentage = product.discountPercentage || 0;
  const salePrice = getCurrentPrice();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    addToCart({
      ...product,
      id: productId,
      productId: productId,
      title: productName,
      name: productName,
      price: salePrice,
      image: product.images?.[0]?.url || product.image,
      selectedVariant: selectedVariant || null,
      variantSelections: variantSelections
    });
  };

  const variantAttributes = getVariantAttributes();
  const hasVariants = product.variants && product.variants.length > 0 && Object.keys(variantAttributes).length > 0;

  return (
    <div className="product-card-wrapper">
      <Link to={`/product/${productId}`} className="product-card">
        <div className="product-image-wrapper">
          <img src={product.images?.[0]?.url || product.image} alt={productName} className="product-image" />
          {/* Featured Badge - Only shows when isFeatured is true */}
          {product.isFeatured === true && (
            <span className="product-featured">Featured</span>
          )}
          <button 
            className={`wishlist-button ${inWishlist ? 'in-wishlist' : ''}`} 
            onClick={handleWishlist}
          >
            <Heart className="wishlist-icon" />
          </button>
        </div>
        
        <div className="product-details">
          <h3 className="product-title">{productName}</h3>
          
          <div className="product-rating">
            <StarRating rating={product.rating?.rate || product.rating || 0} />
            <span className="product-reviews">
              ({product.rating?.count || product.reviews || 0})
            </span>
          </div>
          
          <div className="product-pricing">
            {(discountPercentage > 0 || (selectedVariant?.discountPercentage > 0)) ? (
              <>
                <span className="product-price">{formatRupee(salePrice)}</span>
                <span className="product-discount-badge">-{discountPercentage || selectedVariant?.discountPercentage}% OFF</span>
                <span className="product-original-price">{formatRupee(originalPrice)}</span>
              </>
            ) : (
              <span className="product-price">{formatRupee(salePrice)}</span>
            )}
          </div>
          
          {/* Variant Dropdowns */}
          {hasVariants && (
            <div className="product-card-variants">
              {Object.entries(variantAttributes).map(([attribute, values]) => (
                <select
                  key={attribute}
                  className="product-card-variant-dropdown"
                  value={variantSelections[attribute] || ''}
                  onChange={(e) => {
                    e.stopPropagation();
                    handleVariantChange(attribute, e.target.value);
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <option value="">Select {attribute}</option>
                  {values.map((value, idx) => (
                    <option key={idx} value={value}>{value}</option>
                  ))}
                </select>
              ))}
            </div>
          )}
          
          {/* Stock Status */}
          <div className={`product-card-stock ${isInStock() ? 'in-stock' : 'out-of-stock'}`}>
            {isInStock() ? `${getCurrentStock()} available` : 'Out of stock'}
          </div>
          
          <button 
            className={`add-to-cart-button ${inCart ? 'in-cart' : ''}`}
            onClick={handleAddToCart}
            disabled={!isInStock()}
          >
            {inCart ? (
              <>
                <Check className="cart-button-icon" />
                <span>In Cart</span>
              </>
            ) : (
              <>
                <ShoppingCart className="cart-button-icon" />
                <span>{isInStock() ? 'Add to Cart' : 'Out of Stock'}</span>
              </>
            )}
          </button>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
