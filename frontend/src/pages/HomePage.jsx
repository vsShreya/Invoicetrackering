import { useEffect, useState } from 'react';
import { Alert, Button, Col, Container, Form, Pagination, Row } from 'react-bootstrap';
import axiosInstance from '../api/axiosInstance';
import ProductCard from '../components/ProductCard';
import LoadingState from '../components/LoadingState';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

function HomePage() {
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ totalPages: 0, number: 0 });
  const [filters, setFilters] = useState({ search: '', category: '', page: 0, sortBy: 'createdAt', direction: 'DESC' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const { data } = await axiosInstance.get('/products', { params: { ...filters, size: 8 } });
        setProducts(data.content);
        setMeta(data);
        setError('');
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [filters]);

  const handleAdd = async (productId) => {
    if (!isAuthenticated) {
      setError('Please login to add products to your cart.');
      return;
    }
    await addToCart(productId, 1);
  };

  return (
    <>
      <section className="hero-section">
        <Container>
          <div className="hero-panel">
            <p className="eyebrow">Modern Commerce Platform</p>
            <h1>Build momentum with a storefront that feels premium.</h1>
            <p className="hero-copy">
              Explore a secure catalog, persistent cart, admin tooling, and payment handling from one polished starter.
            </p>
          </div>
        </Container>
      </section>

      <Container className="pb-5">
        <div className="filter-bar">
          <Form.Control placeholder="Search products..." value={filters.search} onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value, page: 0 }))} />
          <Form.Control placeholder="Category" value={filters.category} onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value, page: 0 }))} />
          <Form.Select value={filters.sortBy} onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value }))}>
            <option value="createdAt">Newest</option>
            <option value="price">Price</option>
            <option value="name">Name</option>
          </Form.Select>
          <Button variant="dark" onClick={() => setFilters((prev) => ({ ...prev, direction: prev.direction === 'DESC' ? 'ASC' : 'DESC' }))}>
            {filters.direction === 'DESC' ? 'Desc' : 'Asc'}
          </Button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <LoadingState label="Loading product catalog..." />
        ) : (
          <>
            <Row className="g-4">
              {products.map((product) => (
                <Col md={6} lg={4} xl={3} key={product.id}>
                  <ProductCard product={product} onAddToCart={handleAdd} />
                </Col>
              ))}
            </Row>
            <Pagination className="justify-content-center mt-4">
              {Array.from({ length: meta.totalPages || 1 }, (_, index) => (
                <Pagination.Item key={index} active={index === meta.number} onClick={() => setFilters((prev) => ({ ...prev, page: index }))}>
                  {index + 1}
                </Pagination.Item>
              ))}
            </Pagination>
          </>
        )}
      </Container>
    </>
  );
}

export default HomePage;
