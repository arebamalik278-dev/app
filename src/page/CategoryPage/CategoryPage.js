import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard/ProductCard';
import { getProductsByCategory, getCategoryBySlug } from '../../services/api/api';
import './CategoryPage.css';

const CategoryPage = () => {
  const { slug } = useParams();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch category by slug directly
        const categoryData = await getCategoryBySlug(slug);

        if (categoryData) {
          setCategory(categoryData);
          // Fetch products by category name
          const productsData = await getProductsByCategory(categoryData.name);
          setProducts(productsData);
        } else {
          setError('Category not found');
        }
      } catch (err) {
        setError('Failed to load category products');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug]);

  if (loading) {
    return (
      <div className="category-page">
        <div className="category-page-container">
          <div className="category-loading">
            <p>Loading products...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="category-page">
        <div className="category-page-container">
          <div className="category-error">
            <h2>Category Not Found</h2>
            <p>{error}</p>
            <Link to="/" className="back-home-link">Back to Home</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="category-page">
      <div className="category-page-container">
        <div className="category-header">
          <h1>{category?.name || 'Products'}</h1>
          {category?.description && (
            <p className="category-description">{category.description}</p>
          )}
          <p className="product-count">{products.length} products found</p>
        </div>

        {products.length === 0 ? (
          <div className="no-products">
            <h3>No products found in this category</h3>
            <p>Check back later or browse other categories.</p>
            <Link to="/" className="back-home-link">Back to Home</Link>
          </div>
        ) : (
          <div className="products-grid">
            {products.map(product => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;
