import { useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { useCart } from '../context/CartContext';

function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, refreshCart } = useCart();
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('MOCK');
  const [error, setError] = useState('');

  const placeOrder = async () => {
    try {
      const { data } = await axiosInstance.post('/orders', { shippingAddress, paymentMethod });
      if (paymentMethod === 'RAZORPAY') {
        await axiosInstance.put(`/payments/${data.id}`, {
          status: 'SUCCESS',
          transactionId: `RZP-${Date.now()}`,
          providerReference: 'razorpay-demo-success',
        });
      }
      await refreshCart();
      navigate('/orders');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to place order');
    }
  };

  return (
    <Container className="py-5">
      <Row className="g-4">
        <Col lg={7}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-4">
              <h3>Checkout</h3>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form.Group className="mb-3">
                <Form.Label>Shipping Address</Form.Label>
                <Form.Control as="textarea" rows={4} value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} />
              </Form.Group>
              <Form.Group>
                <Form.Label>Payment Method</Form.Label>
                <Form.Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option value="MOCK">Mock Payment</option>
                  <option value="RAZORPAY">Razorpay (simulated callback)</option>
                </Form.Select>
              </Form.Group>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={5}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-4">
              <h4>Order Summary</h4>
              {cart.items?.map((item) => (
                <div key={item.itemId} className="d-flex justify-content-between py-2 border-bottom">
                  <span>{item.productName} x {item.quantity}</span>
                  <strong>Rs. {Number(item.totalPrice).toLocaleString()}</strong>
                </div>
              ))}
              <div className="d-flex justify-content-between pt-3">
                <span>Total</span>
                <strong>Rs. {Number(cart.totalAmount || 0).toLocaleString()}</strong>
              </div>
              <Button className="w-100 mt-4" variant="dark" onClick={placeOrder} disabled={!cart.items?.length}>Place Order</Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default CheckoutPage;
