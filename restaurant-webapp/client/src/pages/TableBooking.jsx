import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Alert,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Spinner
} from "reactstrap";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { format, addDays } from "date-fns";
import axios from "axios";

const TableBooking = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [confirmModal, setConfirmModal] = useState(false);
  const [availableTables, setAvailableTables] = useState([
    { id: 1, seats: 2, position: { row: 0, col: 0 }, isAvailable: true },
    { id: 2, seats: 2, position: { row: 0, col: 1 }, isAvailable: true },
    { id: 3, seats: 4, position: { row: 1, col: 0 }, isAvailable: false },
    { id: 4, seats: 4, position: { row: 1, col: 1 }, isAvailable: true },
    { id: 5, seats: 6, position: { row: 2, col: 0 }, isAvailable: true },
    { id: 6, seats: 8, position: { row: 2, col: 1 }, isAvailable: true },
    { id: 7, seats: 2, position: { row: 3, col: 0 }, isAvailable: false },
    { id: 8, seats: 4, position: { row: 3, col: 1 }, isAvailable: true },
    { id: 9, seats: 6, position: { row: 4, col: 0 }, isAvailable: true },
    { id: 10, seats: 8, position: { row: 4, col: 1 }, isAvailable: true }
  ]);
  const [selectedTable, setSelectedTable] = useState(null);
  
  // Calculate date range (today to 5 days from today)
  const today = new Date();
  const maxDate = addDays(today, 5);
  
  const [formData, setFormData] = useState({
    date: format(today, "yyyy-MM-dd"),
    time: "",
    guestCount: 2,
    tablePreference: "any",
    specialRequests: "",
    phoneNumber: "",
    occasion: "none"
  });
  
  const [formErrors, setFormErrors] = useState({});
  
  const [availableTimes] = useState([
    "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", 
    "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"
  ]);
  
  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
    
    // Check if date and time are selected to fetch available tables
    if (formData.date && formData.time) {
      fetchAvailableTables();
    }
  }, [formData.date, formData.time]);
  
  // Replace the current fetchAvailableTables function with this:
const fetchAvailableTables = async () => {
    try {
      setLoading(true);
      
      // Make actual API call to get available tables
      const response = await axios.get(
        `http://localhost:5001/api/table/available/tables?date=${formData.date}&time=${formData.time}`
      );
      
      if (response.data.success) {
        // Map the response data to our table structure with position information
        const updatedTables = response.data.tables.map((table, index) => {
          const row = Math.floor(index / 2);
          const col = index % 2;
          
          return {
            id: table.id,
            seats: table.seats,
            position: { row, col },
            isAvailable: table.isAvailable
          };
        });
        
        setAvailableTables(updatedTables);
        
        // Reset selected table if it's no longer available
        if (selectedTable) {
          const isStillAvailable = updatedTables.find(t => t.id === selectedTable)?.isAvailable;
          if (!isStillAvailable) {
            setSelectedTable(null);
          }
        }
      } else {
        toast.error("Could not fetch available tables");
      }
    } catch (err) {
      console.error("Error fetching available tables:", err);
      toast.error("Error loading available tables");
    } finally {
      setLoading(false);
    }
  };
  
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
    
    // Clear error message when user types
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: ""
      });
    }
  };
  
  const handleTableSelect = (tableId) => {
    setSelectedTable(tableId);
    if (formErrors.table) {
      setFormErrors({
        ...formErrors,
        table: ""
      });
    }
  };
  
  const validateForm = () => {
    const errors = {};
    const phoneRegex = /^\d{10}$/;
    const selectedDate = new Date(formData.date);
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    if (!formData.date) errors.date = "Date is required";
    else if (selectedDate < currentDate) errors.date = "Booking date cannot be in the past";
    else if (selectedDate < maxDate) errors.date = "Booking date must be after 5 days from today";
    
    if (!formData.time) errors.time = "Time is required";
    
    if (!formData.phoneNumber.trim()) errors.phoneNumber = "Phone number is required";
    else if (!phoneRegex.test(formData.phoneNumber)) errors.phoneNumber = "Phone number must be 10 digits";
    
    if (formData.guestCount < 1 || formData.guestCount > 20) 
      errors.guestCount = "Guest count must be between 1 and 20";
      
    if (!selectedTable) errors.table = "Please select a table";
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  const toggleConfirmModal = () => {
    if (!confirmModal) {
      // Validate form before showing confirmation modal
      if (!validateForm()) return;
    }
    setConfirmModal(!confirmModal);
  };
  
  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    
    if (!user) {
      setError("You must be logged in to book a table");
      setLoading(false);
      return;
    }
    
    try {
      // Prepare booking data
      const bookingData = {
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        phoneNumber: formData.phoneNumber,
        date: formData.date,
        time: formData.time,
        guestCount: parseInt(formData.guestCount),
        tablePreference: formData.tablePreference,
        specialRequests: formData.specialRequests,
        occasion: formData.occasion,
        tableNumber: selectedTable
      };
      
      // Submit booking
      const response = await axios.post("http://localhost:5001/api/table", bookingData);
      
      if (response.data.success) {
        toggleConfirmModal();
        toast.success("Table booked successfully!");
        // Redirect to bookings page
        setTimeout(() => {
          navigate("/table-booking");
        }, 1500);
      }
    } catch (err) {
      console.error("Booking error:", err);
      setError(err.response?.data?.message || "Failed to book table. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Container className="py-5" style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f8f9fa, #e9ecef)" }}>
      <Row className="justify-content-center">
        <Col lg={10}>
          <Card className="shadow-lg" style={{ borderRadius: "15px", overflow: "hidden" }}>
            <div className="text-white text-center py-4" style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)" }}>
              <h2 className="mb-0">Book a Table</h2>
              <p className="mb-0 mt-2">Reserve your perfect dining experience at Flavour Hub</p>
            </div>
            
            <CardBody className="p-5">
              {error && <Alert color="danger">{error}</Alert>}
              
              {!user ? (
                <Alert color="warning">
                  <h5>Please log in to book a table</h5>
                  <p>You need to be logged in to make a reservation.</p>
                  <Button
                    color="primary"
                    onClick={() => navigate("/login")}
                    style={{
                      background: "linear-gradient(to right, #a4508b, #5f0a87)",
                      border: "none",
                      borderRadius: "10px"
                    }}
                  >
                    Log In
                  </Button>
                </Alert>
              ) : (
                <Form>
                  <Row>
                    <Col md={6}>
                      <h4 className="mb-4">Reservation Details</h4>
                      <Row>
                        <Col md={6}>
                          <FormGroup>
                            <Label for="date">Date* (Within 5 days)</Label>
                            <Input
                              type="date"
                              name="date"
                              id="date"
                              value={formData.date}
                              onChange={handleChange}
                              min={format(maxDate, "yyyy-MM-dd")}
                              invalid={!!formErrors.date}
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
                            />
                            {formErrors.guestCount && (
                              <div className="text-danger mt-1">{formErrors.guestCount}</div>
                            )}
                          </FormGroup>
                        </Col>
                        
                        <Col md={6}>
                          <FormGroup>
                            <Label for="tablePreference">Table Preference</Label>
                            <Input
                              type="select"
                              name="tablePreference"
                              id="tablePreference"
                              value={formData.tablePreference}
                              onChange={handleChange}
                            >
                              <option value="any">No Preference</option>
                              <option value="window">Window</option>
                              <option value="outdoor">Outdoor</option>
                              <option value="private">Private</option>
                              <option value="bar">Bar</option>
                            </Input>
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
                            />
                            {formErrors.phoneNumber && (
                              <div className="text-danger mt-1">{formErrors.phoneNumber}</div>
                            )}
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
                        />
                      </FormGroup>
                    </Col>
                    
                    <Col md={6}>
                      <h4 className="mb-4">Select Your Table</h4>
                      
                      {formErrors.table && (
                        <Alert color="danger" className="mb-3">
                          {formErrors.table}
                        </Alert>
                      )}
                      
                      {!formData.date || !formData.time ? (
                        <Alert color="info">
                          Please select a date and time to view available tables.
                        </Alert>
                      ) : (
                        <div className="table-map-container" style={{ 
                          border: "1px solid #ddd", 
                          borderRadius: "10px", 
                          backgroundColor: "#f8f8f8",
                          padding: "15px",
                          height: "450px",
                          backgroundImage: "url('/images/restaurant-layout.jpg')",
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                          position: "relative"
                        }}>
                          <div className="legend position-absolute" style={{ top: "10px", right: "10px", backgroundColor: "rgba(255, 255, 255, 0.8)", padding: "8px", borderRadius: "5px" }}>
                            <div className="d-flex align-items-center mb-2">
                              <div style={{ width: "15px", height: "15px", backgroundColor: "#28a745", marginRight: "8px" }}></div>
                              <small>Available</small>
                            </div>
                            <div className="d-flex align-items-center">
                              <div style={{ width: "15px", height: "15px", backgroundColor: "#dc3545", marginRight: "8px" }}></div>
                              <small>Unavailable</small>
                            </div>
                          </div>
                          
                          <div className="table-grid" style={{ 
                            display: "grid", 
                            gridTemplateColumns: "repeat(2, 1fr)", 
                            gridTemplateRows: "repeat(5, 1fr)",
                            gap: "15px",
                            height: "100%",
                            padding: "15px" 
                          }}>
                            {availableTables.map(table => (
                              <div 
                                key={table.id}
                                className={`table-seat d-flex align-items-center justify-content-center ${selectedTable === table.id ? 'selected-table' : ''}`}
                                style={{
                                  backgroundColor: table.isAvailable ? "#28a745" : "#dc3545",
                                  opacity: table.isAvailable ? 1 : 0.6,
                                  cursor: table.isAvailable ? "pointer" : "not-allowed",
                                  border: selectedTable === table.id ? "4px solid #007bff" : "1px solid #aaa",
                                  borderRadius: "4px",
                                  color: "white",
                                  fontWeight: "bold",
                                  transition: "all 0.2s ease",
                                  position: "relative",
                                  boxShadow: "0 2px 5px rgba(0,0,0,0.2)"
                                }}
                                onClick={() => table.isAvailable && handleTableSelect(table.id)}
                              >
                                <div style={{ textAlign: "center" }}>
                                  <div style={{ fontSize: "18px" }}>Table {table.id}</div>
                                  <div style={{ fontSize: "14px" }}>{table.seats} seats</div>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          {selectedTable && (
                            <div className="selected-info position-absolute" style={{ bottom: "10px", left: "50%", transform: "translateX(-50%)", backgroundColor: "#007bff", color: "white", padding: "5px 15px", borderRadius: "20px" }}>
                              Selected: Table {selectedTable}
                            </div>
                          )}
                        </div>
                      )}
                      
                      <Row className="mt-4">
                        <Col>
                          <div className="d-grid">
                            <Button
                              color="primary"
                              onClick={toggleConfirmModal}
                              disabled={loading}
                              size="lg"
                              style={{
                                background: "linear-gradient(to right, #a4508b, #5f0a87)",
                                border: "none",
                                borderRadius: "10px"
                              }}
                            >
                              {loading ? <Spinner size="sm" /> : "Book Now"}
                            </Button>
                          </div>
                        </Col>
                      </Row>
                    </Col>
                  </Row>
                </Form>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>
      
      {/* Confirmation Modal */}
      <Modal isOpen={confirmModal} toggle={toggleConfirmModal}>
        <ModalHeader toggle={toggleConfirmModal} style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
          Confirm Your Reservation
        </ModalHeader>
        <ModalBody>
          <h5 className="mb-4">Reservation Details</h5>
          <Row>
            <Col xs={6}>
              <p><strong>Date:</strong></p>
              <p><strong>Time:</strong></p>
              <p><strong>Guests:</strong></p>
              <p><strong>Table:</strong></p>
              <p><strong>Preference:</strong></p>
              <p><strong>Occasion:</strong></p>
            </Col>
            <Col xs={6}>
              <p>{format(new Date(formData.date), "EEEE, MMMM d, yyyy")}</p>
              <p>{formData.time}</p>
              <p>{formData.guestCount}</p>
              <p>Table {selectedTable}</p>
              <p style={{ textTransform: "capitalize" }}>{formData.tablePreference}</p>
              <p style={{ textTransform: "capitalize" }}>{formData.occasion !== "none" ? formData.occasion : "No special occasion"}</p>
            </Col>
          </Row>
          
          {formData.specialRequests && (
            <>
              <h6 className="mt-3">Special Requests:</h6>
              <div className="p-2 bg-light rounded">
                {formData.specialRequests}
              </div>
            </>
          )}
          
          <Alert color="info" className="mt-3">
            <p className="mb-0"><strong>Note:</strong> You can modify or cancel your reservation up to 2 hours before the reservation time.</p>
          </Alert>
        </ModalBody>
        <ModalFooter>
          <Button
            color="primary"
            onClick={handleSubmit}
            disabled={loading}
            style={{
              background: "linear-gradient(to right, #a4508b, #5f0a87)",
              border: "none",
              borderRadius: "10px"
            }}
          >
            {loading ? <Spinner size="sm" /> : "Confirm Booking"}
          </Button>
          <Button color="secondary" onClick={toggleConfirmModal} disabled={loading}>
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
    </Container>
  );
};

export default TableBooking;
