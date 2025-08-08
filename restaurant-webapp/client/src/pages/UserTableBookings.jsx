import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Table,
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
  Spinner,
  Nav,
  NavItem,
  TabContent,
  TabPane
} from "reactstrap";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { format, parseISO } from "date-fns";
import { FaUser, FaShoppingBag, FaCalendarAlt, FaEdit, FaTimes, FaSearch, FaFilePdf, FaFilter } from "react-icons/fa";

const UserTableBookings = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("upcoming");
  
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailsModal, setDetailsModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);

  const [formData, setFormData] = useState({
    date: "",
    time: "",
    guestCount: 2,
    tablePreference: "any",
    specialRequests: "",
    phoneNumber: "",
    occasion: "none"
  });

  const [formErrors, setFormErrors] = useState({});
  const [availableTimes, setAvailableTimes] = useState([
    "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", 
    "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"
  ]);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user"));
    if (!userData || !userData.isLoggedIn) {
      navigate("/login");
      return;
    }
    setUser(userData);
    fetchBookings(userData.email);
  }, [navigate]);

  const fetchBookings = async (email) => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5001/api/table/user-email/${email}`);
      if (response.data.success) {
        setBookings(response.data.bookings);
      }
    } catch (err) {
      console.error("Error fetching bookings:", err);
      setError("Failed to load your bookings");
      toast.error("Failed to load your bookings");
    } finally {
      setLoading(false);
    }
  };

  const toggleTab = (tab) => {
    if (activeTab !== tab) setActiveTab(tab);
  };

  const toggleDetailsModal = (booking = null) => {
    setSelectedBooking(booking);
    setDetailsModal(!detailsModal);
  };

  const toggleEditModal = (booking = null) => {
    if (booking) {
      setSelectedBooking(booking);
      setFormData({
        date: format(new Date(booking.date), "yyyy-MM-dd"),
        time: booking.time,
        guestCount: booking.guestCount,
        tablePreference: booking.tablePreference,
        specialRequests: booking.specialRequests || "",
        phoneNumber: booking.phoneNumber,
        occasion: booking.occasion
      });
    }
    setEditModal(!editModal);
  };

  const toggleDeleteModal = (booking = null) => {
    setSelectedBooking(booking);
    setDeleteModal(!deleteModal);
  };

  const validateForm = () => {
    const errors = {};
    const phoneRegex = /^\d{10}$/;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(formData.date);

    if (!formData.date) errors.date = "Date is required";
    else if (selectedDate < today) errors.date = "Booking date cannot be in the past";
    
    if (!formData.time) errors.time = "Time is required";
    
    if (!formData.phoneNumber.trim()) errors.phoneNumber = "Phone number is required";
    else if (!phoneRegex.test(formData.phoneNumber)) errors.phoneNumber = "Phone number must be 10 digits";
    
    if (formData.guestCount < 1 || formData.guestCount > 20) 
      errors.guestCount = "Guest count must be between 1 and 20";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
    
    // Clear error when user edits field
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleUpdateBooking = async () => {
    if (!validateForm()) return;
    
    try {
      const response = await axios.put(
        `http://localhost:5001/api/table/${selectedBooking._id}`,
        formData
      );
      
      if (response.data.success) {
        // Update local bookings state
        setBookings(bookings.map(booking => 
          booking._id === selectedBooking._id ? response.data.booking : booking
        ));
        
        toggleEditModal();
        toast.success("Booking updated successfully");
      }
    } catch (err) {
      console.error("Update booking error:", err);
      toast.error(err.response?.data?.message || "Failed to update booking");
    }
  };

  const handleCancelBooking = async () => {
    try {
      const response = await axios.put(
        `http://localhost:5001/api/table/${selectedBooking._id}/cancel`
      );
      
      if (response.data.success) {
        // Update local bookings state
        setBookings(bookings.map(booking => 
            booking._id === selectedBooking._id ? response.data.booking : booking
          ));
          
          toggleDeleteModal();
          toast.success("Booking cancelled successfully");
        }
      } catch (err) {
        console.error("Cancel booking error:", err);
        toast.error(err.response?.data?.message || "Failed to cancel booking");
      }
    };
  
    const getStatusBadge = (status) => {
      switch (status) {
        case "pending":
          return <Badge color="warning" pill>Pending</Badge>;
        case "confirmed":
          return <Badge color="success" pill>Confirmed</Badge>;
        case "cancelled":
          return <Badge color="danger" pill>Cancelled</Badge>;
        case "completed":
          return <Badge color="info" pill>Completed</Badge>;
        default:
          return <Badge color="secondary" pill>{status}</Badge>;
      }
    };
  
    const formatDate = (dateString) => {
      try {
        return format(new Date(dateString), "MMM dd, yyyy");
      } catch (e) {
        return dateString;
      }
    };
    
    // Filter bookings based on active tab
    const filteredBookings = bookings.filter(booking => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const bookingDate = new Date(booking.date);
      
      if (activeTab === "upcoming") {
        return bookingDate >= today && booking.status !== "cancelled";
      } else if (activeTab === "past") {
        return bookingDate < today || booking.status === "completed";
      } else if (activeTab === "cancelled") {
        return booking.status === "cancelled";
      }
      return true; // All bookings
    });
  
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
                      to="/my-orders" 
                      className="nav-link py-3 d-flex align-items-center justify-content-center"
                      style={{ color: "#333" }}
                    >
                      <FaShoppingBag className="me-2" /> My Orders
                    </Link>
                  </NavItem>
                  <NavItem>
                    <Link 
                      to="/table-bookings" 
                      className="nav-link py-3 d-flex align-items-center justify-content-center"
                      style={{ 
                        background: "rgba(164, 80, 139, 0.1)",
                        fontWeight: "bold",
                        color: "#5f0a87"
                      }}
                    >
                      <FaCalendarAlt className="me-2" /> Table Bookings
                    </Link>
                  </NavItem>
                </Nav>
              </CardBody>
            </Card>
            
            <Card className="shadow-sm mb-4" style={{ borderRadius: "15px" }}>
              <CardBody className="text-center">
                <h5>Need a New Reservation?</h5>
                <Button
                  color="primary"
                  onClick={() => navigate("/table-booking")}
                  style={{
                    background: "linear-gradient(to right, #a4508b, #5f0a87)",
                    border: "none",
                    borderRadius: "10px",
                    padding: "10px 15px",
                    marginTop: "10px"
                  }}
                >
                  Book a Table
                </Button>
              </CardBody>
            </Card>
          </Col>
          
          {/* Main Content */}
          <Col md={9}>
            <Card className="shadow-lg" style={{ borderRadius: "15px", overflow: "hidden" }}>
              <div className="text-white text-center py-3" style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)" }}>
                <h3 className="mb-0">My Table Reservations</h3>
              </div>
              <CardBody className="p-4">
                {error && <Alert color="danger">{error}</Alert>}
                
                <Nav tabs className="mb-4">
                  <NavItem>
                    <Button 
                      color={activeTab === "upcoming" ? "primary" : "light"}
                      onClick={() => toggleTab("upcoming")}
                      className="mx-1"
                      style={{
                        borderRadius: "20px",
                        ...(activeTab === "upcoming" ? {
                          background: "linear-gradient(to right, #a4508b, #5f0a87)",
                          border: "none"
                        } : {})
                      }}
                    >
                      Upcoming
                    </Button>
                  </NavItem>
                  <NavItem>
                    <Button 
                      color={activeTab === "past" ? "primary" : "light"}
                      onClick={() => toggleTab("past")}
                      className="mx-1"
                      style={{
                        borderRadius: "20px",
                        ...(activeTab === "past" ? {
                          background: "linear-gradient(to right, #a4508b, #5f0a87)",
                          border: "none"
                        } : {})
                      }}
                    >
                      Past
                    </Button>
                  </NavItem>
                  <NavItem>
                    <Button 
                      color={activeTab === "cancelled" ? "primary" : "light"}
                      onClick={() => toggleTab("cancelled")}
                      className="mx-1"
                      style={{
                        borderRadius: "20px",
                        ...(activeTab === "cancelled" ? {
                          background: "linear-gradient(to right, #a4508b, #5f0a87)",
                          border: "none"
                        } : {})
                      }}
                    >
                      Cancelled
                    </Button>
                  </NavItem>
                  <NavItem>
                    <Button 
                      color={activeTab === "all" ? "primary" : "light"}
                      onClick={() => toggleTab("all")}
                      className="mx-1"
                      style={{
                        borderRadius: "20px",
                        ...(activeTab === "all" ? {
                          background: "linear-gradient(to right, #a4508b, #5f0a87)",
                          border: "none"
                        } : {})
                      }}
                    >
                      All Bookings
                    </Button>
                  </NavItem>
                </Nav>
                
                <TabContent activeTab={activeTab}>
                  <TabPane tabId={activeTab}>
                    {loading ? (
                      <div className="text-center p-5">
                        <Spinner color="primary" />
                        <p className="mt-3">Loading your reservations...</p>
                      </div>
                    ) : filteredBookings.length === 0 ? (
                      <Alert color="info" className="text-center">
                        <h5 className="mb-3">No {activeTab} reservations found.</h5>
                        {activeTab === "upcoming" && (
                          <Button
                            color="primary"
                            onClick={() => navigate("/table-booking")}
                            style={{
                              background: "linear-gradient(to right, #a4508b, #5f0a87)",
                              border: "none",
                              borderRadius: "10px"
                            }}
                          >
                            Book a Table Now
                          </Button>
                        )}
                      </Alert>
                    ) : (
                      <div className="table-responsive">
                        <Table hover className="align-middle">
                          <thead>
                            <tr>
                              <th>Date</th>
                              <th>Time</th>
                              <th>Table</th>
                              <th>Guests</th>
                              <th>Status</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredBookings.map(booking => (
                              <tr key={booking._id}>
                                <td>{formatDate(booking.date)}</td>
                                <td>{booking.time}</td>
                                <td>{booking.tableNumber ? `Table ${booking.tableNumber}` : "-"}</td>
                                <td>{booking.guestCount}</td>
                                <td>{getStatusBadge(booking.status)}</td>
                                <td>
                                  <div className="d-flex gap-2 flex-wrap">
                                    <Button
                                      color="info"
                                      size="sm"
                                      onClick={() => toggleDetailsModal(booking)}
                                    >
                                      View
                                    </Button>
                                    
                                    {booking.status === "pending" && (
                                      <>
                                        <Button
                                          color="primary"
                                          size="sm"
                                          onClick={() => toggleEditModal(booking)}
                                        >
                                          <FaEdit className="me-1" /> Edit
                                        </Button>
                                        <Button
                                          color="danger"
                                          size="sm"
                                          onClick={() => toggleDeleteModal(booking)}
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
                  </TabPane>
                </TabContent>
              </CardBody>
            </Card>
          </Col>
        </Row>
        
        {/* Booking Details Modal */}
        <Modal isOpen={detailsModal} toggle={() => toggleDetailsModal()} size="lg">
          <ModalHeader toggle={() => toggleDetailsModal()} style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
            Reservation Details
          </ModalHeader>
          <ModalBody>
            {selectedBooking && (
              <div>
                <Row>
                  <Col md={6}>
                    <h5 className="mb-3">Reservation Information</h5>
                    <p><strong>Date:</strong> {formatDate(selectedBooking.date)}</p>
                    <p><strong>Time:</strong> {selectedBooking.time}</p>
                    <p><strong>Status:</strong> {getStatusBadge(selectedBooking.status)}</p>
                    <p><strong>Number of Guests:</strong> {selectedBooking.guestCount}</p>
                    <p><strong>Table:</strong> {selectedBooking.tableNumber ? `Table ${selectedBooking.tableNumber}` : "Not assigned"}</p>
                    <p><strong>Table Preference:</strong> <span style={{ textTransform: "capitalize" }}>{selectedBooking.tablePreference}</span></p>
                    <p><strong>Occasion:</strong> <span style={{ textTransform: "capitalize" }}>{selectedBooking.occasion !== "none" ? selectedBooking.occasion : "No special occasion"}</span></p>
                  </Col>
                  <Col md={6}>
                    <h5 className="mb-3">Contact Information</h5>
                    <p><strong>Name:</strong> {selectedBooking.userName}</p>
                    <p><strong>Email:</strong> {selectedBooking.userEmail}</p>
                    <p><strong>Phone:</strong> {selectedBooking.phoneNumber}</p>
                    
                    {selectedBooking.specialRequests && (
                      <div className="mt-3">
                        <h5>Special Requests</h5>
                        <div className="p-3 bg-light rounded">
                          {selectedBooking.specialRequests}
                        </div>
                      </div>
                    )}
                  </Col>
                </Row>
                
                {selectedBooking.status === "pending" && (
                  <div className="d-flex justify-content-end mt-4 gap-2">
                    <Button
                      color="primary"
                      onClick={() => {
                        toggleDetailsModal();
                        toggleEditModal(selectedBooking);
                      }}
                      style={{
                        backgroundColor: "#a4508b",
                        border: "none"
                      }}
                    >
                      <FaEdit className="me-2" /> Edit Reservation
                    </Button>
                    <Button
                      color="danger"
                      onClick={() => {
                        toggleDetailsModal();
                        toggleDeleteModal(selectedBooking);
                      }}
                    >
                      Cancel Reservation
                    </Button>
                  </div>
                )}
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={() => toggleDetailsModal()}>Close</Button>
          </ModalFooter>
        </Modal>
        
        {/* Edit Booking Modal */}
        <Modal isOpen={editModal} toggle={() => toggleEditModal()} size="lg">
          <ModalHeader toggle={() => toggleEditModal()} style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
            Edit Reservation
          </ModalHeader>
          <ModalBody>
            {selectedBooking && (
              <Form>
                <Row>
                  <Col md={6}>
                    <FormGroup>
                      <Label for="date">Date*</Label>
                      <Input
                        type="date"
                        name="date"
                        id="date"
                        value={formData.date}
                        onChange={handleChange}
                        min={format(new Date(), "yyyy-MM-dd")}
                        invalid={!!formErrors.date}
                        style={{
                          borderRadius: "10px",
                          border: "1px solid #e1bee7",
                          backgroundColor: "#faf5fc",
                        }}
                      />
                      {formErrors.date && (
                        <div className="text-danger mt-1">{formErrors.date}</div>
                      )}
                    </FormGroup>
                  </Col>
                  
                  <Col md={6}>
                    <FormGroup>
                      <Label for="time">Time*</Label>
                      <Input
                      type="select"
                      name="time"
                      id="time"
                      value={formData.time}
                      onChange={handleChange}
                      invalid={!!formErrors.time}
                      style={{
                        borderRadius: "10px",
                        border: "1px solid #e1bee7",
                        backgroundColor: "#faf5fc",
                      }}
                    >
                      <option value="">Select a time</option>
                      {availableTimes.map(time => (
                        <option key={time} value={time}>{time}</option>
                      ))}
                    </Input>
                    {formErrors.time && (
                      <div className="text-danger mt-1">{formErrors.time}</div>
                    )}
                  </FormGroup>
                </Col>
              </Row>
              
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <Label for="phoneNumber">Phone Number*</Label>
                    <Input
                      type="text"
                      name="phoneNumber"
                      id="phoneNumber"
                      placeholder="10-digit phone number"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      invalid={!!formErrors.phoneNumber}
                      style={{
                        borderRadius: "10px",
                        border: "1px solid #e1bee7",
                        backgroundColor: "#faf5fc",
                      }}
                    />
                    {formErrors.phoneNumber && (
                      <div className="text-danger mt-1">{formErrors.phoneNumber}</div>
                    )}
                  </FormGroup>
                </Col>
                
                <Col md={6}>
                  <FormGroup>
                    <Label for="guestCount">Number of Guests*</Label>
                    <Input
                      type="number"
                      name="guestCount"
                      id="guestCount"
                      min="1"
                      max="20"
                      value={formData.guestCount}
                      onChange={handleChange}
                      invalid={!!formErrors.guestCount}
                      style={{
                        borderRadius: "10px",
                        border: "1px solid #e1bee7",
                        backgroundColor: "#faf5fc",
                      }}
                    />
                    {formErrors.guestCount && (
                      <div className="text-danger mt-1">{formErrors.guestCount}</div>
                    )}
                  </FormGroup>
                </Col>
              </Row>
              
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <Label for="tablePreference">Table Preference</Label>
                    <Input
                      type="select"
                      name="tablePreference"
                      id="tablePreference"
                      value={formData.tablePreference}
                      onChange={handleChange}
                      style={{
                        borderRadius: "10px",
                        border: "1px solid #e1bee7",
                        backgroundColor: "#faf5fc",
                      }}
                    >
                      <option value="any">No Preference</option>
                      <option value="window">Window</option>
                      <option value="outdoor">Outdoor</option>
                      <option value="private">Private</option>
                      <option value="bar">Bar</option>
                    </Input>
                  </FormGroup>
                </Col>
                
                <Col md={6}>
                  <FormGroup>
                    <Label for="occasion">Occasion</Label>
                    <Input
                      type="select"
                      name="occasion"
                      id="occasion"
                      value={formData.occasion}
                      onChange={handleChange}
                      style={{
                        borderRadius: "10px",
                        border: "1px solid #e1bee7",
                        backgroundColor: "#faf5fc",
                      }}
                    >
                      <option value="none">No Special Occasion</option>
                      <option value="birthday">Birthday</option>
                      <option value="anniversary">Anniversary</option>
                      <option value="business">Business Meeting</option>
                      <option value="other">Other</option>
                    </Input>
                  </FormGroup>
                </Col>
              </Row>
              
              <FormGroup>
                <Label for="specialRequests">Special Requests</Label>
                <Input
                  type="textarea"
                  name="specialRequests"
                  id="specialRequests"
                  placeholder="Any special requests or notes for your reservation"
                  value={formData.specialRequests}
                  onChange={handleChange}
                  rows="4"
                  style={{
                    borderRadius: "10px",
                    border: "1px solid #e1bee7",
                    backgroundColor: "#faf5fc",
                  }}
                />
              </FormGroup>
            </Form>
          )}
        </ModalBody>
        <ModalFooter>
          <Button 
            color="primary" 
            onClick={handleUpdateBooking}
            style={{
              backgroundColor: "#a4508b",
              border: "none",
              borderRadius: "10px"
            }}
          >
            Save Changes
          </Button>
          <Button 
            color="secondary" 
            onClick={() => toggleEditModal()}
            style={{
              borderRadius: "10px"
            }}
          >
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
      
      {/* Cancel Booking Modal */}
      <Modal isOpen={deleteModal} toggle={() => toggleDeleteModal()}>
        <ModalHeader toggle={() => toggleDeleteModal()} style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
          Cancel Reservation
        </ModalHeader>
        <ModalBody>
          <p>Are you sure you want to cancel your reservation for {selectedBooking && formatDate(selectedBooking.date)} at {selectedBooking && selectedBooking.time}?</p>
          <p><strong>Note:</strong> This action cannot be undone.</p>
        </ModalBody>
        <ModalFooter>
          <Button color="danger" onClick={handleCancelBooking}>
            Yes, Cancel Reservation
          </Button>
          <Button color="secondary" onClick={() => toggleDeleteModal()}>
            No, Keep Reservation
          </Button>
        </ModalFooter>
      </Modal>
    </Container>
  );
};

export default UserTableBookings;

