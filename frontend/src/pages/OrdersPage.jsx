import { useEffect, useState } from 'react';
import { Badge, Card, Col, Container, Row } from 'react-bootstrap';
import axiosInstance from '../api/axiosInstance';
import LoadingState from '../components/LoadingState';

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get('/orders').then(({ data }) => setOrders(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Loading your orders..." />;

  return (
    <Container className="py-5">
      <h2 className="mb-4">Order History</h2>
      <Row className="g-4">
        {orders.map((order) => (
          <Col lg={6} key={order.id}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h5 className="mb-1">Order #{order.id}</h5>
                    <p className="text-muted mb-0">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <Badge bg="dark">{order.status}</Badge>
                </div>
                {order.items.map((item) => (
                  <div key={item.productId} className="d-flex justify-content-between border-bottom py-2">
                    <span>{item.productName} x {item.quantity}</span>
                    <span>Rs. {Number(item.totalPrice).toLocaleString()}</span>
                  </div>
                ))}
                <div className="d-flex justify-content-between mt-3">
                  <span>Payment: {order.paymentStatus}</span>
                  <strong>Rs. {Number(order.totalAmount).toLocaleString()}</strong>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
        {!orders.length && <div className="text-center py-5">No orders yet.</div>}
      </Row>
    </Container>
  );
}

export default OrdersPage;
