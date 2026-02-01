import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Share2 } from 'lucide-react';
import StarRating from '../../components/StarRating/StarRating';
import { useCart } from '../../context/CartContext/CartContext';
import { useWishlist } from '../../context/WishlistContext/WishlistContext';
import { useUser } from '../../context/UserContext/UserContext';
import backendApi from '../../services/api/backendApi';
import socketService from '../../services/socketService';
import './ProductPage.css';

const formatRupee = (amount) => {
  return `Rs. ${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated } = useUser();
  
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [selectedVariantData, setSelectedVariantData] = useState(null);
  const [variantSelections, setVariantSelections] = useState({});
  const [isProductInCart, setIsProductInCart] = useState(false);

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
        if (!value) return true; // Skip if no selection for this attribute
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
    setSelectedVariantData(matchingVariant || null);
    
    // Update images if variant has images
    if (matchingVariant?.images && matchingVariant.images.length > 0) {
      setSelectedImage(0);
    }
  };

  // Get current price (base price or variant price)
  const getCurrentPrice = () => {
    if (selectedVariantData?.price) {
      return selectedVariantData.discountPercentage > 0
        ? Math.round(selectedVariantData.price - (selectedVariantData.price * selectedVariantData.discountPercentage / 100))
        : selectedVariantData.price;
    }
    return product.price;
  };

  // Get current stock
  const getCurrentStock = () => {
    if (selectedVariantData?.stock !== undefined) {
      return selectedVariantData.stock;
    }
    return product.stock;
  };

  // Get current images
  const getCurrentImages = () => {
    if (selectedVariantData?.images && selectedVariantData.images.length > 0) {
      return selectedVariantData.images.map(img => img.url);
    }
    return product.images;
  };

  // Check if product is in stock
  const isInStock = () => getCurrentStock() > 0;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const data = await backendApi.getProductById(id);
        
        if (data) {
          // Transform backend data to match UI expectations
          setProduct({
            ...data,
            _id: data._id || data.id,
            title: data.name || data.title,
            description: data.description || 'Product description',
            images: data.images?.map(img => img.url) || [
              data.images?.[0]?.url || 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600',
              'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600',
              'https://images.unsplash.com/photo-1545127398-14699f92334b?w=600'
            ],
            inStock: data.stock > 0,
            // Original price from backend
            originalPrice: data.price,
            // Discount percentage from backend
            discountPercentage: data.discountPercentage || 0,
            // Calculate sale price from original price and discount percentage
            price: data.discountPercentage > 0 
              ? Math.round(data.price - (data.price * data.discountPercentage / 100))
              : data.price,
            videoUrl: data.videoUrl || '',
            variants: data.variants || [],
            reviewCount: Math.floor(Math.random() * 500) + 50,
            seller: {
              name: 'AF Mart Official Store',
              rating: 4.7,
              location: 'Karachi, Pakistan',
              positiveFeedback: 96
            },
            specifications: {
              'Brand': data.brand || 'AF Mart',
              'Model': 'AF-' + Math.floor(Math.random() * 1000),
              'Category': data.category || 'General',
              'Stock': data.stock || 10
            },
            reviews: [
              {
                id: 1,
                reviewer: 'John Doe',
                rating: 5,
                date: '2023-10-15',
                text: 'Great product! Exactly as described. Fast shipping and excellent quality.'
              },
              {
                id: 2,
                reviewer: 'Jane Smith',
                rating: 4,
                date: '2023-10-10',
                text: 'Good value for money. Works well, but packaging could be better.'
              },
              {
                id: 3,
                reviewer: 'Mike Johnson',
                rating: 5,
                date: '2023-10-05',
                text: 'Highly recommend! Will buy again. Customer service was helpful.'
              }
            ],
            qa: [
              {
                id: 1,
                question: 'Is this product waterproof?',
                answer: 'Yes, this product is waterproof and can be used in various weather conditions.',
                askedBy: 'Customer A',
                answeredBy: 'Seller'
              },
              {
                id: 2,
                question: 'What is the warranty period?',
                answer: 'This product comes with a 1-year manufacturer warranty.',
                askedBy: 'Customer B',
                answeredBy: 'Seller'
              }
            ],
            relatedProducts: [
              {
                id: Math.floor(Math.random() * 1000) + 100,
                title: 'Similar Product 1',
                price: Math.floor(Math.random() * 100) + 20,
                image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300',
                rating: { rate: 4.2, count: 45 },
                discount: 15
              },
              {
                id: Math.floor(Math.random() * 1000) + 200,
                title: 'Similar Product 2',
                price: Math.floor(Math.random() * 100) + 30,
                image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300',
                rating: { rate: 4.5, count: 67 },
                discount: 10
              },
              {
                id: Math.floor(Math.random() * 1000) + 300,
                title: 'Similar Product 3',
                price: Math.floor(Math.random() * 100) + 25,
                image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300',
                rating: { rate: 4.0, count: 32 },
                discount: 20
              }
            ]
          });
        }
      } catch (err) {
        setError('Failed to load product');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  // Check if product is in cart
  useEffect(() => {
    if (product && product._id) {
      setIsProductInCart(isInCart(product._id));
    }
  }, [product, isInCart]);

  // Socket.io real-time updates
  useEffect(() => {
    const connectSocket = async () => {
      try {
        await socketService.connect();
        
        // Listen for product updates
        socketService.on('PRODUCT_UPDATED', (updatedProduct) => {
          if (product && product._id === updatedProduct._id) {
            setProduct(prevProduct => ({
              ...prevProduct,
              ...updatedProduct
            }));
          }
        });

        socketService.on('PRODUCT_DELETED', (deletedProduct) => {
          if (product && product._id === deletedProduct._id) {
            navigate('/');
          }
        });
      } catch (error) {
        console.error('Failed to connect to socket:', error);
      }
    };

    connectSocket();

    // Cleanup
    return () => {
      socketService.disconnect();
    };
  }, [product, navigate]);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (product) {
      addToCart({
        id: product._id || product.id,
        productId: product._id || product.id,
        title: product.title || product.name,
        name: product.title || product.name,
        price: getCurrentPrice(),
        image: getCurrentImages()[0],
        variant: selectedVariantData || null,
        quantity: quantity
      });
    }
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/cart');
  };

  const handleWishlist = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (product) {
      const productToAdd = {
        id: product._id || product.id,
        productId: product._id || product.id,
        title: product.title || product.name,
        name: product.title || product.name,
        price: product.price,
        image: product.images?.[0]
      };
      if (isInWishlist(product._id || product.id)) {
        removeFromWishlist(product._id || product.id);
      } else {
        addToWishlist(productToAdd);
      }
    }
  };

  if (loading) {
    return (
      <div className="product-page">
        <div className="product-container">
          <p>Loading product...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-page">
        <div className="product-container">
          <p className="error-message">{error || 'Product not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="product-page">
      <div className="product-container">
        {/* Image Section */}
        <div className="product-images">
          <div className="main-image-wrapper">
            <img 
              src={getCurrentImages()[selectedImage]} 
              alt={product.title}
              className="main-image"
            />
          </div>
          <div className="thumbnail-list">
            {getCurrentImages().map((img, index) => (
              <button
                key={index}
                className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                onClick={() => setSelectedImage(index)}
              >
                <img src={img} alt={`${product.title} ${index + 1}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Details Section */}
        <div className="product-details-section">
          <h1 className="product-page-title">{product.title}</h1>
          
          {/* Featured Badge - Only shows when isFeatured is true */}
          {product?.isFeatured === true && (
            <div className="product-featured-badge">
              <span className="featured-badge">Featured</span>
            </div>
          )}
          
          <div className="product-rating-section">
            <StarRating rating={product.rating?.rate || product.rating || 0} />
            <span className="reviews-count">({product.reviewCount} Reviews)</span>
          </div>

          <div className="price-section">
            <span className="current-price">{formatRupee(getCurrentPrice())}</span>
            {(selectedVariantData?.discountPercentage || product.discountPercentage) > 0 && (
              <>
                <span className="original-price">{formatRupee(selectedVariantData?.price || product.originalPrice)}</span>
                <span className="discount-badge">-{selectedVariantData?.discountPercentage || product.discountPercentage}% OFF</span>
              </>
            )}
          </div>

          <div className="stock-status">
            {isInStock() ? (
              <span className="in-stock">In Stock ({getCurrentStock()} available)</span>
            ) : (
              <span className="out-of-stock">Out of Stock</span>
            )}
          </div>

          <div className="quantity-selector">
            <label className="quantity-label">Quantity:</label>
            <div className="quantity-controls">
              <button 
                className="qty-btn"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                -
              </button>
              <span className="qty-display">{quantity}</span>
              <button 
                className="qty-btn"
                onClick={() => setQuantity(quantity + 1)}
              >
                +
              </button>
            </div>
          </div>

          <div className="action-buttons">
            <button 
              className="add-to-cart-btn" 
              onClick={handleAddToCart}
              disabled={isProductInCart}
            >
              <ShoppingCart className="btn-icon" />
              {isProductInCart ? 'In Cart' : 'Add to Cart'}
            </button>
            <button className="buy-now-btn" onClick={handleBuyNow}>
              Buy Now
            </button>
            <button 
              className={`wishlist-btn ${isInWishlist(product._id || product.id) ? 'in-wishlist' : ''}`}
              onClick={handleWishlist}
            >
              <Heart className="btn-icon" />
            </button>
            <button className="share-btn">
              <Share2 className="btn-icon" />
            </button>
          </div>

          <div className="product-description">
            <h3 className="description-title">Description</h3>
            <p className="description-text">{product.description || product.title}</p>

            <h4 className="features-title">Category:</h4>
            <p className="category-text">{product.category?.name || product.category || 'General'}</p>
          </div>

          {/* Product Specifications */}
          {product.specifications && product.specifications.length > 0 && (
            <div className="product-specifications">
              <h3 className="section-title">Specifications</h3>
              <table className="specifications-table">
                <tbody>
                  {product.specifications.map((spec, index) => (
                    <tr key={index} className="specification-row">
                      <td className="spec-key">{spec.key}</td>
                      <td className="spec-value">{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Product Video */}
          {product.videoUrl && (
            <div className="product-video">
              <h3 className="section-title">Product Video</h3>
              <div className="video-container">
                <iframe
                  src={product.videoUrl}
                  title="Product Video"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {/* Product Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="product-variants">
              <h3 className="section-title">Select Options</h3>
              <div className="variants-dropdowns">
                {Object.entries(getVariantAttributes()).map(([attribute, values]) => (
                  <div key={attribute} className="variant-dropdown-group">
                    <label className="variant-dropdown-label">
                      {attribute.charAt(0).toUpperCase() + attribute.slice(1)}
                    </label>
                    <select
                      className="variant-dropdown"
                      value={variantSelections[attribute] || ''}
                      onChange={(e) => handleVariantChange(attribute, e.target.value)}
                    >
                      <option value="">Select {attribute}</option>
                      {values.map((value, idx) => (
                        <option key={idx} value={value}>{value}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
              
              {/* Selected Variant Details */}
              {selectedVariantData && (
                <div className="selected-variant-details">
                  <div className="variant-info-row">
                    <span className="variant-info-label">Selected:</span>
                    <span className="variant-info-value">
                      {Object.entries(variantSelections)
                        .filter(([_, value]) => value)
                        .map(([key, value]) => `${key}: ${value}`)
                        .join(', ') || 'No selection'}
                    </span>
                  </div>
                  <div className="variant-info-row">
                    <span className="variant-info-label">Price:</span>
                    <span className="variant-info-price">Rs {getCurrentPrice().toFixed(2)}</span>
                  </div>
                  <div className="variant-info-row">
                    <span className="variant-info-label">Stock:</span>
                    <span className={`${isInStock() ? 'variant-info-stock' : 'variant-info-out-of-stock'}`}>
                      {isInStock() ? `${getCurrentStock()} available` : 'Out of stock'}
                    </span>
                  </div>
                  {selectedVariantData.sku && (
                    <div className="variant-info-row">
                      <span className="variant-info-label">SKU:</span>
                      <span className="variant-info-sku">{selectedVariantData.sku}</span>
                    </div>
                  )}
                </div>
              )}
              
              {/* All Variants List */}
              <div className="all-variants-toggle">
                <button 
                  className="toggle-variants-btn"
                  onClick={() => document.getElementById('all-variants-list').scrollIntoView({ behavior: 'smooth' })}
                >
                  View all variants
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Product Specifications */}
        <div className="product-specifications">
          <h3 className="section-title">Product Specifications</h3>
          <table className="specs-table">
            <tbody>
              {Object.entries(product.specifications).map(([key, value]) => (
                <tr key={key}>
                  <td className="spec-key">{key}</td>
                  <td className="spec-value">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Customer Reviews */}
        <div className="customer-reviews">
          <h3 className="section-title">Customer Reviews</h3>
          <div className="reviews-summary">
            <StarRating rating={typeof product.rating === 'number' ? product.rating : (product.rating?.rate || 0)} />
            <span className="reviews-count">Based on {product.reviews.length} reviews</span>
          </div>
          <div className="reviews-list">
            {product.reviews.slice(0, showAllReviews ? product.reviews.length : 2).map((review) => (
              <div key={review.id} className="review-item">
                <div className="review-header">
                  <StarRating rating={review.rating} />
                  <span className="reviewer-name">{review.reviewer}</span>
                  <span className="review-date">{new Date(review.date).toLocaleDateString()}</span>
                </div>
                <p className="review-text">{review.text}</p>
              </div>
            ))}
          </div>
          {product.reviews.length > 2 && (
            <button
              className="show-more-btn"
              onClick={() => setShowAllReviews(!showAllReviews)}
            >
              {showAllReviews ? 'Show Less' : `Show All ${product.reviews.length} Reviews`}
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default ProductPage;

