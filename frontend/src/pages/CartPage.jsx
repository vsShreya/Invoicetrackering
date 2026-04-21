import { Button, Card, Container, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function CartPage() {
  const { cart, updateCartItem, removeCartItem } = useCart();

  return (
    <Container className="py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Your Cart</h2>
          <p className="text-muted mb-0">Persistent cart per user with editable quantities.</p>
        </div>
        <Button as={Link} to="/checkout" variant="dark" disabled={!cart.items?.length}>Checkout</Button>
      </div>

      <Card className="border-0 shadow-sm">
        <Card.Body className="p-0">
          <Table responsive className="mb-0 align-middle">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Total</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {cart.items?.map((item) => (
                <tr key={item.itemId}>
                  <td>{item.productName}</td>
                  <td>Rs. {Number(item.unitPrice).toLocaleString()}</td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      style={{ maxWidth: 90 }}
                      value={item.quantity}
                      onChange={(e) => updateCartItem(item.itemId, item.productId, Number(e.target.value))}
                    />
                  </td>
                  <td>Rs. {Number(item.totalPrice).toLocaleString()}</td>
                  <td>
                    <Button variant="outline-danger" size="sm" onClick={() => removeCartItem(item.itemId)}>Remove</Button>
                  </td>
                </tr>
              ))}
              {!cart.items?.length && (
                <tr>
                  <td colSpan="5" className="text-center py-5">Your cart is empty.</td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <div className="text-end mt-4">
        <h4>Total: Rs. {Number(cart.totalAmount || 0).toLocaleString()}</h4>
      </div>
    </Container>
  );
}

export default CartPage;
