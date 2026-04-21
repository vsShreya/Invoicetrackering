import { useEffect, useState } from 'react';
import { Alert, Button, Col, Container, Form, Row } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import LoadingState from '../components/LoadingState';
import { useCart } from '../context/CartContext';

function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance
      .get(`/products/${id}`)
      .then(({ data }) => setProduct(data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load product'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState label="Loading product details..." />;
  if (error) return <Container className="py-5"><Alert variant="danger">{error}</Alert></Container>;

  return (
    <Container className="py-5">
      <Row className="g-5 align-items-center">
        <Col md={6}>
          <img src={product.imageUrl} alt={product.name} className="detail-image w-100" />
        </Col>
        <Col md={6}>
          <p className="text-uppercase small text-muted">{product.category}</p>
          <h2>{product.name}</h2>
          <p className="lead">Rs. {Number(product.price).toLocaleString()}</p>
          <p className="text-muted">{product.description}</p>
          <p>Available stock: {product.stockQuantity}</p>
          <div className="d-flex gap-3">
            <Form.Control type="number" min="1" max={product.stockQuantity} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} style={{ maxWidth: 120 }} />
            <Button variant="dark" onClick={() => addToCart(product.id, quantity)}>Add to Cart</Button>
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default ProductDetailsPage;
