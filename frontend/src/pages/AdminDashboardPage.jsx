import { useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row, Table } from 'react-bootstrap';
import axiosInstance from '../api/axiosInstance';

const emptyProduct = {
  name: '',
  description: '',
  category: '',
  price: '',
  stockQuantity: '',
  imageUrl: '',
  active: true,
};

function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  const loadDashboard = async () => {
    const [analyticsRes, ordersRes, productsRes] = await Promise.all([
      axiosInstance.get('/admin/dashboard'),
      axiosInstance.get('/admin/orders'),
      axiosInstance.get('/products', { params: { page: 0, size: 20 } }),
    ]);
    setAnalytics(analyticsRes.data);
    setOrders(ordersRes.data);
    setProducts(productsRes.data.content);
  };

  useEffect(() => {
    loadDashboard().catch(() => setMessage('Failed to load dashboard'));
  }, []);

  const submitProduct = async (e) => {
    e.preventDefault();
    const payload = {
      ...productForm,
      price: Number(productForm.price),
      stockQuantity: Number(productForm.stockQuantity),
    };
    if (editingId) {
      await axiosInstance.put(`/admin/products/${editingId}`, payload);
      setMessage('Product updated successfully');
    } else {
      await axiosInstance.post('/admin/products', payload);
      setMessage('Product created successfully');
    }
    setProductForm(emptyProduct);
    setEditingId(null);
    await loadDashboard();
  };

  const editProduct = (product) => {
    setEditingId(product.id);
    setProductForm(product);
  };

  const deleteProduct = async (productId) => {
    await axiosInstance.delete(`/admin/products/${productId}`);
    setMessage('Product deleted successfully');
    await loadDashboard();
  };

  const updateStatus = async (orderId, status) => {
    await axiosInstance.put(`/admin/orders/${orderId}/status`, null, { params: { status } });
    await loadDashboard();
  };

  return (
    <Container className="py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Admin Dashboard</h2>
          <p className="text-muted mb-0">Manage products, orders, and core analytics.</p>
        </div>
      </div>
      {message && <Alert variant="info">{message}</Alert>}
      <Row className="g-4 mb-4">
        {analytics && [
          ['Users', analytics.totalUsers],
          ['Orders', analytics.totalOrders],
          ['Products', analytics.totalProducts],
          ['Revenue', `Rs. ${Number(analytics.revenue).toLocaleString()}`],
        ].map(([label, value]) => (
          <Col md={6} lg={3} key={label}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body>
                <p className="text-muted mb-1">{label}</p>
                <h3>{value}</h3>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Row className="g-4">
        <Col lg={5}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-4">
              <h4>{editingId ? 'Edit Product' : 'Create Product'}</h4>
              <Form onSubmit={submitProduct}>
                {['name', 'category', 'imageUrl', 'price', 'stockQuantity'].map((field) => (
                  <Form.Group className="mb-3" key={field}>
                    <Form.Label>{field}</Form.Label>
                    <Form.Control value={productForm[field]} onChange={(e) => setProductForm((prev) => ({ ...prev, [field]: e.target.value }))} />
                  </Form.Group>
                ))}
                <Form.Group className="mb-3">
                  <Form.Label>Description</Form.Label>
                  <Form.Control as="textarea" rows={4} value={productForm.description} onChange={(e) => setProductForm((prev) => ({ ...prev, description: e.target.value }))} />
                </Form.Group>
                <Form.Check className="mb-3" type="switch" label="Active" checked={productForm.active} onChange={(e) => setProductForm((prev) => ({ ...prev, active: e.target.checked }))} />
                <div className="d-flex gap-2">
                  <Button type="submit" variant="dark">{editingId ? 'Update' : 'Create'}</Button>
                  {editingId && <Button variant="outline-secondary" onClick={() => { setEditingId(null); setProductForm(emptyProduct); }}>Cancel</Button>}
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={7}>
          <Card className="border-0 shadow-sm mb-4">
            <Card.Body>
              <h4 className="mb-3">Products</h4>
              <Table responsive hover>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>Rs. {Number(product.price).toLocaleString()}</td>
                      <td className="text-end">
                        <Button size="sm" variant="outline-dark" className="me-2" onClick={() => editProduct(product)}>Edit</Button>
                        <Button size="sm" variant="outline-danger" onClick={() => deleteProduct(product.id)}>Delete</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>

          <Card className="border-0 shadow-sm">
            <Card.Body>
              <h4 className="mb-3">Orders</h4>
              <Table responsive hover>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Total</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.status}</td>
                      <td>{order.paymentStatus}</td>
                      <td>Rs. {Number(order.totalAmount).toLocaleString()}</td>
                      <td>
                        <Form.Select size="sm" value={order.status} onChange={(e) => updateStatus(order.id, e.target.value)}>
                          {['PENDING', 'CONFIRMED', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </Form.Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default AdminDashboardPage;
