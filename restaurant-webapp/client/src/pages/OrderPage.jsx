import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Container,
  Row,
  Col,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardFooter,
  ListGroup,
  ListGroupItem,
  Alert,
} from "reactstrap";
import { toast } from "react-toastify";

function OrderPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cart, setCart] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  
  const [orderForm, setOrderForm] = useState({
    orderType: "dinein",
    name: "",
    email: "",
    address: "",
    city: "",
    postalCode: "",
    phoneNumber: "",
    notes: "",
  });
  
  const [formErrors, setFormErrors] = useState({});

  // Add these lines to the useEffect in OrderPage.jsx
  useEffect(() => {
    // Get cart items and total from location state
    if (location.state && location.state.cart && location.state.totalAmount) {
      setCart(location.state.cart);
      setTotalAmount(location.state.totalAmount);
      
      // If discount was applied, store it 
      if (location.state.discount) {
        setOrderForm(prevForm => ({
          ...prevForm,
          discountApplied: location.state.discount
        }));
      }
    } else {
      // Navigate back to menu if no cart items
      navigate("/menu");
    }

    // Get user details from localStorage if available but don't require it
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setOrderForm(prevForm => ({
        ...prevForm,
        name: parsedUser.name || "",
        email: parsedUser.email || "",
      }));
    }
  }, [location, navigate]);


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setOrderForm({
      ...orderForm,
      [name]: value,
    });
  };

  const validateForm = () => {
    const errors = {};
    
    // Basic validations
    if (!orderForm.name.trim()) errors.name = "Name is required";
    if (!orderForm.email.trim()) errors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(orderForm.email)) 
      errors.email = "Email is invalid";

    // Delivery validations
    if (orderForm.orderType === "delivery") {
      if (!orderForm.address.trim()) errors.address = "Address is required";
      if (!orderForm.city.trim()) errors.city = "City is required";
      if (!orderForm.postalCode.trim()) errors.postalCode = "Postal code is required";
      if (!orderForm.phoneNumber.trim()) errors.phoneNumber = "Phone number is required";
      else if (!/^\d{10}$/.test(orderForm.phoneNumber.replace(/\D/g, '')))
        errors.phoneNumber = "Please enter a valid 10-digit phone number";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Form validation
    if (!validateForm()) {
      toast.error("Please check the form for errors");
      return;
    }
    
    setLoading(true);
    setError("");
    
    try {
      // Prepare order data
      const orderItems = cart.map(item => ({
        menuItemId: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      }));
      
      const orderData = {
        items: orderItems,
        totalAmount,
        orderType: orderForm.orderType,
        userName: orderForm.name,
        userEmail: orderForm.email,
        discountApplied: orderForm.discountApplied || 0, 
        deliveryDetails: orderForm.orderType === "delivery" 
          ? {
              address: orderForm.address,
              city: orderForm.city,
              postalCode: orderForm.postalCode,
              phoneNumber: orderForm.phoneNumber
            } 
          : null,
        notes: orderForm.notes
      };

      
      // Send order to backend without token validation
      const response = await axios.post(
        "http://localhost:5001/api/orders", 
        orderData
      );
      
      // Clear cart
      localStorage.removeItem("cart");
      
      toast.success("Order placed successfully!");
      
      // Redirect to profile page
      navigate("/menu");
    } catch (err) {
      console.error("Order submission error:", err);
      setError(err.response?.data?.message || "Failed to place order. Please try again.");
      toast.error("Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  if (!cart.length) {
    return (
      <Container className="py-5">
        <Alert color="info">No items in your cart. Please add items before checking out.</Alert>
        <Button color="primary" onClick={() => navigate("/menu")}>
          Back to Menu
        </Button>
      </Container>
    );
  }

  return (
    <Container className="py-5" style={{ minHeight: "100vh" }}>
      <h2 className="text-center mb-4" style={{ color: "#5f0a87" }}>Complete Your Order</h2>
      
      {error && <Alert color="danger">{error}</Alert>}
      
      <Row>
        <Col md={7}>
          <Card className="shadow-sm mb-4">
            <CardHeader style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
              <h4 className="mb-0">Order Details</h4>
            </CardHeader>
            <CardBody>
              <Form onSubmit={handleSubmit}>
                <FormGroup>
                  <Label for="orderType">Order Type</Label>
                  <Input
                    type="select"
                    name="orderType"
                    id="orderType"
                    value={orderForm.orderType}
                    onChange={handleInputChange}
                  >
                    <option value="dinein">Dine In</option>
                    <option value="takeaway">Takeaway</option>
                    <option value="delivery">Delivery</option>
                  </Input>
                </FormGroup>

                <Row>
                  <Col md={6}>
                    <FormGroup>
                      <Label for="name">Name</Label>
                      <Input
                        type="text"
                        name="name"
                        id="name"
                        placeholder="Your name"
                        value={orderForm.name}
                        onChange={handleInputChange}
                        invalid={!!formErrors.name}
                      />
                      {formErrors.name && <div className="text-danger">{formErrors.name}</div>}
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <FormGroup>
                      <Label for="email">Email</Label>
                      <Input
                        type="email"
                        name="email"
                        id="email"
                        placeholder="Your email"
                        value={orderForm.email}
                        onChange={handleInputChange}
                        invalid={!!formErrors.email}
                      />
                      {formErrors.email && <div className="text-danger">{formErrors.email}</div>}
                    </FormGroup>
                  </Col>
                </Row>

                {orderForm.orderType === "delivery" && (
                  <div className="delivery-details">
                    <h5 className="mt-3 mb-3">Delivery Details</h5>
                    <FormGroup>
                      <Label for="address">Address</Label>
                      <Input
                        type="text"
                        name="address"
                        id="address"
                        placeholder="Street address"
                        value={orderForm.address}
                        onChange={handleInputChange}
                        invalid={!!formErrors.address}
                      />
                      {formErrors.address && <div className="text-danger">{formErrors.address}</div>}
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
                            value={orderForm.city}
                            onChange={handleInputChange}
                            invalid={!!formErrors.city}
                          />
                          {formErrors.city && <div className="text-danger">{formErrors.city}</div>}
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
                            value={orderForm.postalCode}
                            onChange={handleInputChange}
                            invalid={!!formErrors.postalCode}
                          />
                          {formErrors.postalCode && <div className="text-danger">{formErrors.postalCode}</div>}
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
                        value={orderForm.phoneNumber}
                        onChange={handleInputChange}
                        invalid={!!formErrors.phoneNumber}
                      />
                      {formErrors.phoneNumber && <div className="text-danger">{formErrors.phoneNumber}</div>}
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
                    value={orderForm.notes}
                    onChange={handleInputChange}
                    rows="3"
                  />
                </FormGroup>
                
                <Button
                  type="submit"
                  color="primary"
                  block
                  disabled={loading}
                  style={{
                    background: "linear-gradient(to right, #a4508b, #5f0a87)",
                    border: "none",
                    borderRadius: "30px",
                    padding: "0.6rem",
                    marginTop: "1rem"
                  }}
                >
                  {loading ? "Processing..." : "Place Order"}
                </Button>
                
                <Button
                  type="button"
                  color="secondary"
                  block
                  onClick={() => navigate("/menu")}
                  className="mt-2"
                  style={{
                    borderRadius: "30px",
                    padding: "0.6rem"
                  }}
                >
                  Back to Menu
                </Button>
              </Form>
            </CardBody>
          </Card>
        </Col>
        
        <Col md={5}>
          <Card className="shadow-sm">
            <CardHeader style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
              <h4 className="mb-0">Order Summary</h4>
            </CardHeader>
            <CardBody>
              <ListGroup flush>
                {cart.map((item, index) => (
                  <ListGroupItem key={index} className="d-flex justify-content-between align-items-center">
                    <div>
                      <span>{item.name}</span>
                      <small className="text-muted d-block">Quantity: {item.quantity}</small>
                    </div>
                    <span>Rs. {item.price * item.quantity}</span>
                  </ListGroupItem>
                ))}
              </ListGroup>
            </CardBody>
            <CardFooter className="bg-light">
              <div className="d-flex justify-content-between">
                <strong>Total Amount:</strong>
                <strong>Rs. {totalAmount}</strong>
              </div>
            </CardFooter>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default OrderPage;
