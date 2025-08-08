import React, { useState, useEffect } from "react";
import { Container, Row, Col, Button, Card, CardBody, Alert, Badge, Table, Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Nav, NavItem } from "reactstrap";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { format } from 'date-fns';
import { FaUser, FaShoppingBag, FaCalendarAlt, FaEdit } from "react-icons/fa";
import "react-toastify/dist/ReactToastify.css";
import OrderReceipt from "../components/OrderReceipt";

function UserOrders() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetailsModal, setOrderDetailsModal] = useState(false);
  const [editOrderModal, setEditOrderModal] = useState(false);
  const [editOrderForm, setEditOrderForm] = useState({
    orderType: "",
    address: "",
    city: "",
    postalCode: "",
    phoneNumber: "",
    notes: ""
  });

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user"));
    if (!userData || !userData.isLoggedIn) {
      navigate("/login");
      return;
    }
    setUser(userData);

    // Fetch user orders
    const fetchUserOrders = async () => {
      if (!userData || !userData.isLoggedIn) return;
      
      setLoadingOrders(true);
      try {
        const response = await axios.get(`http://localhost:5001/api/orders/user/${userData.email}`);
        setOrders(response.data);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
        setOrderError("Failed to load your orders");
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchUserOrders();
  }, [navigate]);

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

  const toggleOrderDetailsModal = (order = null) => {
    setSelectedOrder(order);
    setOrderDetailsModal(!orderDetailsModal);
  };

  const toggleEditOrderModal = (order = null) => {
    if (order) {
      setSelectedOrder(order);
      setEditOrderForm({
        orderType: order.orderType || "dinein",
        address: order.deliveryDetails?.address || "",
        city: order.deliveryDetails?.city || "",
        postalCode: order.deliveryDetails?.postalCode || "",
        phoneNumber: order.deliveryDetails?.phoneNumber || "",
        notes: order.notes || ""
      });
    }
    setEditOrderModal(!editOrderModal);
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditOrderForm({
      ...editOrderForm,
      [name]: value
    });
  };

  const handleCancelOrder = async (orderId) => {
    try {
      const response = await axios.put(
        `http://localhost:5001/api/orders/${orderId}/status`,
        { status: "cancelled" }
      );
      
      // Update the order in the state
      setOrders(orders.map(order => 
        order._id === orderId ? { ...order, status: "cancelled" } : order
      ));
      
      toast.success("Order cancelled successfully");
    } catch (err) {
      console.error("Cancel order error:", err);
      toast.error("Failed to cancel order");
    }
  };

  const handleSaveOrderChanges = async () => {
    if (!selectedOrder) return;
    
    try {
      const updateData = {
        orderType: editOrderForm.orderType,
        notes: editOrderForm.notes
      };
      
      // Add delivery details if order type is delivery
      if (editOrderForm.orderType === "delivery") {
        updateData.deliveryDetails = {
          address: editOrderForm.address,
          city: editOrderForm.city,
          postalCode: editOrderForm.postalCode,
          phoneNumber: editOrderForm.phoneNumber
        };
      }
      
      const response = await axios.put(
        `http://localhost:5001/api/orders/${selectedOrder._id}`,
        updateData
      );
      
      // Update order in state
      setOrders(orders.map(order => 
        order._id === selectedOrder._id ? { ...order, ...response.data } : order
      ));
      
      // Close modal
      setEditOrderModal(false);
      toast.success("Order updated successfully");
    } catch (err) {
      console.error("Update order error:", err);
      toast.error(err.response?.data?.message || "Failed to update order");
    }
  };
  
  if (!user) {
    return <div className="text-center mt-5">Loading...</div>;
  }

  return (
    <Container className="py-5" style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f8f9fa, #e9ecef)" }}>
      <Row>
        {/* Sidebar */}
        <Col md={3}>
          <Card className="shadow-lg mb-4" style={{ borderRadius: "15px", overflow: "hidden" }}>
            <div className="text-white text-center py-3" style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)" }}>
              <h4 className="mb-0">My Account</h4>
            </div>
            <CardBody className="p-0">
              <Nav vertical className="text-center">
                <NavItem className="border-bottom">
                  <Link 
                    to="/profile" 
                    className="nav-link py-3 d-flex align-items-center justify-content-center"
                    style={{ color: "#333" }}
                  >
                    <FaUser className="me-2" /> Profile
                  </Link>
                </NavItem>
                <NavItem className="border-bottom">
                  <Link 
                    to="/orders" 
                    className="nav-link py-3 d-flex align-items-center justify-content-center"
                    style={{ 
                      background: "rgba(164, 80, 139, 0.1)",
                      fontWeight: "bold",
                      color: "#5f0a87"
                    }}
                  >
                    <FaShoppingBag className="me-2" /> My Orders
                  </Link>
                </NavItem>
                <NavItem>
                  <Link 
                    to="/table-bookings" 
                    className="nav-link py-3 d-flex align-items-center justify-content-center"
                    style={{ color: "#333" }}
                  >
                    <FaCalendarAlt className="me-2" /> Table Bookings
                  </Link>
                </NavItem>
              </Nav>
            </CardBody>
          </Card>
        </Col>
        
        {/* Main Content */}
        <Col md={9}>
          <Card className="shadow-lg" style={{ borderRadius: "15px", overflow: "hidden" }}>
            <div className="text-white text-center py-3" style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)" }}>
              <h3 className="mb-0">My Orders</h3>
            </div>
            <CardBody className="p-4">
              {orderError && <Alert color="danger">{orderError}</Alert>}
              
              {loadingOrders ? (
                <div className="text-center p-4">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-2">Loading your orders...</p>
                </div>
              ) : orders.length === 0 ? (
                <Alert color="info" className="text-center">
                  You haven't placed any orders yet. 
                  <div className="mt-3">
                    <Button 
                      color="primary" 
                      onClick={() => navigate('/menu')}
                      style={{ 
                        backgroundColor: "#ba68c8", 
                        border: "none",
                        borderRadius: "10px"
                      }}
                    >
                      Browse Menu
                    </Button>
                  </div>
                </Alert>
              ) : (
                <div className="table-responsive">
                  <Table hover className="align-middle">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Date</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(order => (
                        <tr key={order._id}>
                          <td>{order._id.substr(-6).toUpperCase()}</td>
                          <td>{order.createdAt ? format(new Date(order.createdAt), 'MMM dd, yyyy') : 'N/A'}</td>
                          <td>
                            <Button
                              color="link"
                              className="p-0"
                              onClick={() => toggleOrderDetailsModal(order)}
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
                              className="px-3 py-2"
                            >
                              {order.status}
                            </Badge>
                          </td>
                          <td>
                            <div className="d-flex flex-wrap gap-2">
                              <Button
                                color="primary"
                                size="sm"
                                onClick={() => toggleOrderDetailsModal(order)}
                              >
                                View
                              </Button>
                              
                              {order.status === "pending" && (
                                <>
                                  <Button
                                    color="info"
                                    size="sm"
                                    onClick={() => toggleEditOrderModal(order)}
                                  >
                                    <FaEdit className="me-1" /> Edit
                                  </Button>
                                  
                                  <Button
                                    color="danger"
                                    size="sm"
                                    onClick={() => handleCancelOrder(order._id)}
                                  >
                                    Cancel
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>
      
      {/* Order Details Modal */}
      <Modal isOpen={orderDetailsModal} toggle={() => toggleOrderDetailsModal()} size="lg">
        <ModalHeader toggle={() => toggleOrderDetailsModal()} style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
          Order Details
        </ModalHeader>
        <ModalBody>
          {selectedOrder && (
            <div>
              <Row className="mb-4">
                <Col md={6}>
                  <h5>Order Information</h5>
                  <p><strong>Order ID:</strong> {selectedOrder._id}</p>
                  <p><strong>Date:</strong> {selectedOrder.createdAt ? format(new Date(selectedOrder.createdAt), 'PPpp') : 'N/A'}</p>
                  <p><strong>Status:</strong> <Badge color={getStatusBadgeColor(selectedOrder.status)} style={{textTransform: 'capitalize'}}>{selectedOrder.status}</Badge></p>
                  <p><strong>Order Type:</strong> <span style={{textTransform: 'capitalize'}}>{selectedOrder.orderType}</span></p>
                  
                  {/* Add the OrderReceipt component here */}
                  <OrderReceipt order={selectedOrder} />
                </Col>
                <Col md={6}>
                  <h5>Customer Information</h5>
                  <p><strong>Name:</strong> {selectedOrder.userName}</p>
                  <p><strong>Email:</strong> {selectedOrder.userEmail}</p>
                  
                  {selectedOrder.orderType === "delivery" && selectedOrder.deliveryDetails && (
                    <div>
                      <h5 className="mt-3">Delivery Details</h5>
                      <p><strong>Address:</strong> {selectedOrder.deliveryDetails.address}</p>
                      <p><strong>City:</strong> {selectedOrder.deliveryDetails.city}</p>
                      <p><strong>Postal Code:</strong> {selectedOrder.deliveryDetails.postalCode}</p>
                      <p><strong>Phone:</strong> {selectedOrder.deliveryDetails.phoneNumber}</p>
                    </div>
                  )}
                </Col>
              </Row>
              
              <h5>Order Items</h5>
              <Table bordered responsive>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Item</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items.map((item, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{item.name}</td>
                      <td>Rs. {item.price}</td>
                      <td>{item.quantity}</td>
                      <td>Rs. {item.price * item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="4" className="text-end"><strong>Total:</strong></td>
                    <td><strong>Rs. {selectedOrder.totalAmount}</strong></td>
                  </tr>
                </tfoot>
              </Table>
              
              {selectedOrder.notes && (
                <div className="mt-3">
                  <h5>Special Instructions</h5>
                  <div className="p-3 bg-light rounded">
                    {selectedOrder.notes}
                  </div>
                </div>
              )}
              
              <div className="d-flex justify-content-end mt-4 gap-2">
                {selectedOrder.status === "pending" && (
                  <>
                    <Button
                      color="info"
                      onClick={() => {
                        toggleOrderDetailsModal();
                        toggleEditOrderModal(selectedOrder);
                      }}
                    >
                      <FaEdit className="me-2" /> Edit Order
                    </Button>
                    <Button
                      color="danger"
                      onClick={() => {
                        handleCancelOrder(selectedOrder._id);
                        toggleOrderDetailsModal();
                      }}
                    >
                      Cancel Order
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => toggleOrderDetailsModal()}>Close</Button>
        </ModalFooter>
      </Modal>
      
      {/* Edit Order Modal */}
      <Modal isOpen={editOrderModal} toggle={() => toggleEditOrderModal()} size="lg">
        <ModalHeader toggle={() => toggleEditOrderModal()} style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
          Edit Order
        </ModalHeader>
        <ModalBody>
          {selectedOrder && (
            <Form>
              <FormGroup>
                <Label for="orderType">Order Type</Label>
                <Input
                  type="select"
                  name="orderType"
                  id="orderType"
                  value={editOrderForm.orderType}
                  onChange={handleEditFormChange}
                >
                  <option value="dinein">Dine In</option>
                  <option value="takeaway">Takeaway</option>
                  <option value="delivery">Delivery</option>
                </Input>
              </FormGroup>
              
              {/* Delivery details form fields - only shown when orderType is delivery */}
              {editOrderForm.orderType === "delivery" && (
                <div className="delivery-details">
                  <h5 className="mt-3 mb-3">Delivery Details</h5>
                  <FormGroup>
                  <Label for="address">Address</Label>
                    <Input
                      type="text"
                      name="address"
                      id="address"
                      placeholder="Street address"
                      value={editOrderForm.address}
                      onChange={handleEditFormChange}
                    />
                  </FormGroup>
                  
                  <Row>
                    <Col md={6}>
                      <FormGroup>
                        <Label for="city">City</Label>
                        <Input
                          type="text"
                          name="city"
                          id="city"
                          placeholder="City"
                          value={editOrderForm.city}
                          onChange={handleEditFormChange}
                        />
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup>
                        <Label for="postalCode">Postal Code</Label>
                        <Input
                          type="text"
                          name="postalCode"
                          id="postalCode"
                          placeholder="Postal code"
                          value={editOrderForm.postalCode}
                          onChange={handleEditFormChange}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  
                  <FormGroup>
                    <Label for="phoneNumber">Phone Number</Label>
                    <Input
                      type="text"
                      name="phoneNumber"
                      id="phoneNumber"
                      placeholder="Phone number"
                      value={editOrderForm.phoneNumber}
                      onChange={handleEditFormChange}
                    />
                  </FormGroup>
                </div>
              )}
              
              <FormGroup>
                <Label for="notes">Special Instructions</Label>
                <Input
                  type="textarea"
                  name="notes"
                  id="notes"
                  placeholder="Any special requests or notes for your order"
                  value={editOrderForm.notes}
                  onChange={handleEditFormChange}
                  rows="3"
                />
              </FormGroup>
            </Form>
          )}
        </ModalBody>
        <ModalFooter>
          <Button 
            color="primary" 
            onClick={handleSaveOrderChanges}
            style={{ 
              backgroundColor: "#ba68c8", 
              border: "none",
              borderRadius: "10px"
            }}
          >
            Save Changes
          </Button>
          <Button 
            color="secondary" 
            onClick={() => toggleEditOrderModal()}
            style={{ 
              borderRadius: "10px"
            }}
          >
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
    </Container>
  );
}

export default UserOrders;

