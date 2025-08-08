import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Container,
  Row,
  Col,
  Card,
  CardHeader,
  CardBody,
  Button,
  Badge,
  Alert,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  FormGroup,
  Label,
  Input,
  InputGroup
} from "reactstrap";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import "jspdf-autotable";

function OrderDashboard() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusModal, setStatusModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    // Check if user is admin
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      if (parsedUser.role !== "Admin") {
        setError("You do not have permission to access this page");
        setLoading(false);
        return;
      }
    } else {
      setError("You must be logged in to access this page");
      setLoading(false);
      return;
    }

    // Fetch all orders
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const response = await axios.get("http://localhost:5001/api/orders");
        setOrders(response.data);
        setFilteredOrders(response.data);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
        setError("Failed to load orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const toggleStatusModal = (order = null) => {
    setSelectedOrder(order);
    if (order) {
      setNewStatus(order.status);
    }
    setStatusModal(!statusModal);
  };

  const toggleDeleteModal = (order = null) => {
    setSelectedOrder(order);
    setDeleteModal(!deleteModal);
  };

  const updateOrderStatus = async () => {
    if (!selectedOrder || !newStatus) return;

    try {
      const response = await axios.put(
        `http://localhost:5001/api/orders/${selectedOrder._id}/status`,
        { status: newStatus }
      );

      // Update orders state
      const updatedOrders = orders.map(order => 
        order._id === selectedOrder._id ? { ...order, status: newStatus } : order
      );
      setOrders(updatedOrders);
      
      // Update filtered orders
      const updatedFilteredOrders = filteredOrders.map(order => 
        order._id === selectedOrder._id ? { ...order, status: newStatus } : order
      );
      setFilteredOrders(updatedFilteredOrders);
      
      toast.success(`Order status updated to ${newStatus}`);
      toggleStatusModal();
    } catch (err) {
      console.error("Failed to update order status:", err);
      toast.error("Failed to update order status");
    }
  };

  const deleteOrder = async () => {
    if (!selectedOrder) return;

    try {
      await axios.delete(`http://localhost:5001/api/orders/${selectedOrder._id}`);

      // Update orders state
      const updatedOrders = orders.filter(order => order._id !== selectedOrder._id);
      setOrders(updatedOrders);
      
      // Update filtered orders
      const updatedFilteredOrders = filteredOrders.filter(order => order._id !== selectedOrder._id);
      setFilteredOrders(updatedFilteredOrders);
      
      toast.success("Order deleted successfully");
      toggleDeleteModal();
    } catch (err) {
      console.error("Failed to delete order:", err);
      toast.error("Failed to delete order");
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "pending": return "warning";
      case "accepted": return "info";
      case "ready": return "primary";
      case "dispatched": return "success";
      case "completed": return "success";
      case "cancelled": return "danger";
      default: return "secondary";
    }
  };

  // Search functionality
  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    
    if (term.trim() === "") {
      setFilteredOrders(orders);
    } else {
      const results = orders.filter(
        order => 
          order._id.toLowerCase().includes(term) ||
          order.userName.toLowerCase().includes(term) ||
          order.status.toLowerCase().includes(term) ||
          order.orderType.toLowerCase().includes(term)
      );
      setFilteredOrders(results);
    }
  };

  // Generate PDF report
  const generatePDF = () => {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.text("Orders Report", 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);
    
    // Create table with order data
    const tableColumn = ["Order ID", "Date", "Customer", "Total (Rs.)", "Type", "Status"];
    const tableRows = [];

    filteredOrders.forEach(order => {
      const orderData = [
        order._id.substr(-6).toUpperCase(),
        new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        order.userName,
        order.totalAmount.toString(),
        order.orderType,
        order.status
      ];
      tableRows.push(orderData);
    });

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      theme: 'grid',
      styles: {
        fontSize: 10
      },
      headerStyles: {
        fillColor: [95, 10, 135],
        textColor: [255, 255, 255]
      }
    });

    // Save the PDF
    doc.save("orders-report.pdf");
    toast.success("Orders report generated successfully");
  };

  return (
    <Container fluid className="py-4">
      <h2 className="text-center mb-4" style={{ color: "#5f0a87" }}>Order Management</h2>
      
      {error ? (
        <Alert color="danger">{error}</Alert>
      ) : loading ? (
        <div className="text-center p-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <Row>
          <Col>
            <div className="d-flex justify-content-between align-items-center mb-3">
              {/* Search Bar */}
              <InputGroup style={{ maxWidth: "400px" }}>
                <Input
                  type="text"
                  placeholder="Search orders by ID, customer, status, or type..."
                  value={searchTerm}
                  onChange={handleSearch}
                />
              </InputGroup>
              
              {/* PDF Generate Button */}
              <Button 
                color="primary" 
                onClick={generatePDF}
                style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)" }}
              >
                Generate PDF Report
              </Button>
            </div>
            
            <Card className="shadow">
              <CardHeader style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
                <h4 className="mb-0">All Orders {filteredOrders.length !== orders.length && `(${filteredOrders.length} results)`}</h4>
              </CardHeader>
              <CardBody>
                {filteredOrders.length === 0 ? (
                  <Alert color="info">
                    {searchTerm ? "No orders match your search criteria." : "No orders found."}
                  </Alert>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-striped">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Date</th>
                          <th>Customer</th>
                          <th>Items</th>
                          <th>Total</th>
                          <th>Type</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map(order => (
                          <tr key={order._id}>
                            <td>{order._id.substr(-6).toUpperCase()}</td>
                            <td>{new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}</td>
                            <td>{order.userName}</td>
                            <td>
                              <Button
                                color="link"
                                size="sm"
                                onClick={() => {
                                  setSelectedOrder(order);
                                  // Open order details modal - you can add this feature
                                }}
                              >
                                {order.items.length} items
                              </Button>
                            </td>
                            <td>Rs. {order.totalAmount}</td>
                            <td style={{textTransform: 'capitalize'}}>{order.orderType}</td>
                            <td>
                              <Badge
                                color={getStatusBadgeColor(order.status)}
                                style={{textTransform: 'capitalize'}}
                              >
                                {order.status}
                              </Badge>
                            </td>
                            <td>
                              <Button
                                color="info"
                                size="sm"
                                className="me-2"
                                onClick={() => toggleStatusModal(order)}
                              >
                                Update Status
                              </Button>
                              <Button
                                color="danger"
                                size="sm"
                                onClick={() => toggleDeleteModal(order)}
                              >
                                Delete
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardBody>
            </Card>
          </Col>
        </Row>
      )}

      {/* Update Status Modal */}
      <Modal isOpen={statusModal} toggle={() => toggleStatusModal()}>
        <ModalHeader toggle={() => toggleStatusModal()} style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
          Update Order Status
        </ModalHeader>
        <ModalBody>
          {selectedOrder && (
            <Form>
              <FormGroup>
                <Label for="status">New Status</Label>
                <Input
                  type="select"
                  name="status"
                  id="status"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="accepted">Accepted</option>
                  <option value="ready">Ready</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </Input>
              </FormGroup>
            </Form>
          )}
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onClick={updateOrderStatus}>Update</Button>{' '}
          <Button color="secondary" onClick={() => toggleStatusModal()}>Cancel</Button>
        </ModalFooter>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={deleteModal} toggle={() => toggleDeleteModal()}>
        <ModalHeader toggle={() => toggleDeleteModal()} style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
          Confirm Delete
        </ModalHeader>
        <ModalBody>
          Are you sure you want to delete this order? This action cannot be undone.
        </ModalBody>
        <ModalFooter>
          <Button color="danger" onClick={deleteOrder}>Delete</Button>{' '}
          <Button color="secondary" onClick={() => toggleDeleteModal()}>Cancel</Button>
        </ModalFooter>
      </Modal>
    </Container>
  );
}

export default OrderDashboard;
