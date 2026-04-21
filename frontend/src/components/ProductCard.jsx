import { Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function ProductCard({ product, onAddToCart }) {
  return (
    <Card className="h-100 border-0 shadow-sm product-card">
      <Card.Img variant="top" src={product.imageUrl} className="product-image" />
      <Card.Body className="d-flex flex-column">
        <div className="text-uppercase small text-muted mb-2">{product.category}</div>
        <Card.Title>{product.name}</Card.Title>
        <Card.Text className="text-muted flex-grow-1">{product.description}</Card.Text>
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div className="fw-bold">Rs. {Number(product.price).toLocaleString()}</div>
          <div className="d-flex gap-2">
            <Button as={Link} to={`/products/${product.id}`} variant="outline-dark" size="sm">View</Button>
            {onAddToCart && <Button variant="dark" size="sm" onClick={() => onAddToCart(product.id)}>Add</Button>}
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}

export default ProductCard;
