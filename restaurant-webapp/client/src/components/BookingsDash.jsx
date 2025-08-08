import React, { useState, useEffect } from "react";
import {
  Row, Col, Card, CardBody, Table, Button, Badge, Alert, Modal, ModalHeader, 
  ModalBody, ModalFooter, Form, FormGroup, Label, Input, Spinner, Nav, NavItem,
  Dropdown, DropdownToggle, DropdownMenu, DropdownItem, Collapse
} from "reactstrap";
import { toast } from "react-toastify";
import axios from "axios";
import { format, addDays, differenceInDays } from "date-fns";
import { 
  FaCalendarAlt, FaUserClock, FaCheck, FaTimes, 
  FaTrash, FaEye, FaFilter, FaFilePdf, FaSearch
} from "react-icons/fa";

const TableBookingsDash = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("today");
  
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailsModal, setDetailsModal] = useState(false);
  const [statusModal, setStatusModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  
  // Filter states
  const [filterDropdown, setFilterDropdown] = useState(false);
  const [filterPanel, setFilterPanel] = useState(false);
  const [filterOptions, setFilterOptions] = useState({
    status: "",
    date: "",
    userName: ""
  });
  
  // Report generation states
  const [reportModal, setReportModal] = useState(false);
  const [reportOptions, setReportOptions] = useState({
    status: "",
    startDate: "",
    endDate: ""
  });
  
  useEffect(() => {
    fetchBookings();
  }, [activeTab]);
  
  const fetchBookings = async (filters = {}) => {
    setLoading(true);
    try {
      let dateFilter = "";
      const today = new Date();
      
      if (activeTab === "today") {
        dateFilter = format(today, "yyyy-MM-dd");
      } else if (activeTab === "tomorrow") {
        dateFilter = format(addDays(today, 1), "yyyy-MM-dd");
      } else if (activeTab === "thisWeek") {
        // No specific date filter for "this week" - we'll filter on the frontend
      }
      
      // Merge tab-based filters with explicit filters
      const queryParams = new URLSearchParams({
        ...(dateFilter && { date: dateFilter }),
        ...(filters.status && { status: filters.status }),
        ...(filters.userName && { userName: filters.userName })
      });
      
      const response = await axios.get(`http://localhost:5001/api/table?${queryParams}`);
      
      if (response.data.success) {
        // If we're viewing "this week", filter to next 7 days
        let filteredBookings = response.data.bookings;
        
        if (activeTab === "thisWeek" && !filters.date) {
          const nextWeek = addDays(today, 7);
          filteredBookings = filteredBookings.filter(booking => {
            const bookingDate = new Date(booking.date);
            return bookingDate >= today && bookingDate <= nextWeek;
          });
        }
        
        setBookings(filteredBookings);
      }
    } catch (err) {
      console.error("Error fetching bookings:", err);
      setError("Failed to load bookings");
      toast.error("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };
  
  const handleFilter = () => {
    fetchBookings(filterOptions);
    setFilterPanel(false);
  };
  
  const resetFilters = () => {
    setFilterOptions({
      status: "",
      date: "",
      userName: ""
    });
    fetchBookings();
    setFilterPanel(false);
  };
  
  const handleReportGeneration = async () => {
    try {
      // Construct query params for report filtering
      const queryParams = new URLSearchParams({
        ...(reportOptions.status && { status: reportOptions.status }),
        ...(reportOptions.startDate && { startDate: reportOptions.startDate }),
        ...(reportOptions.endDate && { endDate: reportOptions.endDate })
      });
      
      // Make API request to generate PDF
      window.open(`http://localhost:5001/api/table/report/pdf?${queryParams}`, '_blank');
      
      setReportModal(false);
      toast.success("Generating report...");
    } catch (err) {
      console.error("Error generating report:", err);
      toast.error("Failed to generate report");
    }
  };
  // Add this new function
const updateBookingStatusDirectly = async (bookingId, status) => {
    try {
      const response = await axios.put(
        `http://localhost:5001/api/table/${bookingId}/status`,
        { status }
      );
      
      if (response.data.success) {
        // Update local state
        setBookings(bookings.map(booking => 
          booking._id === bookingId ? {
            ...booking,
            status
          } : booking
        ));
        
        toast.success(`Booking status updated to ${status}`);
      }
    } catch (err) {
      console.error("Error updating booking status:", err);
      toast.error("Failed to update booking status");
    }
  };
  
  const toggleDetailsModal = (booking = null) => {
    setSelectedBooking(booking);
    setDetailsModal(!detailsModal);
  };
  
  const toggleStatusModal = (booking = null) => {
    setSelectedBooking(booking);
    setStatusModal(!statusModal);
  };
  
  const toggleDeleteModal = (booking = null) => {
    setSelectedBooking(booking);
    setDeleteModal(!deleteModal);
  };
  
  const toggleReportModal = () => {
    setReportModal(!reportModal);
  };
  
  const updateBookingStatus = async (status) => {
    try {
      const response = await axios.put(
        `http://localhost:5001/api/table/${selectedBooking._id}/status`,
        { status }
      );
      
      if (response.data.success) {
        // Update local state
        setBookings(bookings.map(booking => 
          booking._id === selectedBooking._id ? {
            ...booking,
            status
          } : booking
        ));
        
        setStatusModal(false);
        toast.success(`Booking status updated to ${status}`);
      }
    } catch (err) {
      console.error("Error updating booking status:", err);
      toast.error("Failed to update booking status");
    }
  };
  
  const deleteBooking = async () => {
    try {
      const response = await axios.delete(
        `http://localhost:5001/api/table/${selectedBooking._id}`
      );
      
      if (response.data.success) {
        // Remove from local state
        setBookings(bookings.filter(booking => booking._id !== selectedBooking._id));
        
        setDeleteModal(false);
        toast.success("Booking deleted successfully");
      }
    } catch (err) {
      console.error("Error deleting booking:", err);
      toast.error("Failed to delete booking");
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
  
  // Group bookings by date
  const groupedBookings = bookings.reduce((groups, booking) => {
    const date = formatDate(booking.date);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(booking);
    return groups;
  }, {});
  
  return (
    <div className="p-4">
      <h2 className="mb-4">Table Reservations Management</h2>
      
      {error && <Alert color="danger">{error}</Alert>}
      
      <Row className="mb-4">
        <Col>
          <Nav pills className="d-flex flex-wrap">
            <NavItem className="me-2 mb-2">
              <Button
                color={activeTab === "today" ? "primary" : "light"}
                onClick={() => setActiveTab("today")}
                style={{
                  borderRadius: "20px",
                  ...(activeTab === "today" ? {
                    background: "linear-gradient(to right, #a4508b, #5f0a87)",
                    border: "none"
                  } : {})
                }}
              >
                <FaCalendarAlt className="me-2" /> Today
              </Button>
            </NavItem>
            <NavItem className="me-2 mb-2">
              <Button
                color={activeTab === "tomorrow" ? "primary" : "light"}
                onClick={() => setActiveTab("tomorrow")}
                style={{
                  borderRadius: "20px",
                  ...(activeTab === "tomorrow" ? {
                    background: "linear-gradient(to right, #a4508b, #5f0a87)",
                    border: "none"
                  } : {})
                }}
              >
                <FaCalendarAlt className="me-2" /> Tomorrow
              </Button>
            </NavItem>
            <NavItem className="me-2 mb-2">
              <Button
                color={activeTab === "thisWeek" ? "primary" : "light"}
                onClick={() => setActiveTab("thisWeek")}
                style={{
                  borderRadius: "20px",
                  ...(activeTab === "thisWeek" ? {
                    background: "linear-gradient(to right, #a4508b, #5f0a87)",
                    border: "none"
                  } : {})
                }}
              >
                <FaCalendarAlt className="me-2" /> This Week
              </Button>
            </NavItem>
            <NavItem className="me-2 mb-2">
              <Button
                color={activeTab === "all" ? "primary" : "light"}
                onClick={() => setActiveTab("all")}
                style={{
                  borderRadius: "20px",
                  ...(activeTab === "all" ? {
                    background: "linear-gradient(to right, #a4508b, #5f0a87)",
                    border: "none"
                  } : {})
                }}
              >
                <FaCalendarAlt className="me-2" /> All Bookings
              </Button>
            </NavItem>
            
            <NavItem className="ms-auto mb-2">
              <Dropdown isOpen={filterDropdown} toggle={() => setFilterDropdown(!filterDropdown)}>
                <DropdownToggle caret color="light" style={{ borderRadius: "20px" }}>
                  <FaFilter className="me-2" /> Filters
                </DropdownToggle>
                <DropdownMenu end>
                  <DropdownItem onClick={() => setFilterPanel(!filterPanel)}>
                    Advanced Filters
                  </DropdownItem>
                  <DropdownItem divider />
                  <DropdownItem onClick={() => {
                    setFilterOptions({...filterOptions, status: "pending"});
                    fetchBookings({...filterOptions, status: "pending"});
                  }}>
                    Pending Bookings
                  </DropdownItem>
                  <DropdownItem onClick={() => {
                    setFilterOptions({...filterOptions, status: "confirmed"});
                    fetchBookings({...filterOptions, status: "confirmed"});
                  }}>
                    Confirmed Bookings
                  </DropdownItem>
                  <DropdownItem onClick={() => {
                    setFilterOptions({...filterOptions, status: "cancelled"});
                    fetchBookings({...filterOptions, status: "cancelled"});
                  }}>
                    Cancelled Bookings
                  </DropdownItem>
                  <DropdownItem divider />
                  <DropdownItem onClick={resetFilters}>
                    Reset Filters
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </NavItem>
            
            <NavItem className="mb-2 ms-2">
              <Button color="info" onClick={toggleReportModal} style={{ borderRadius: "20px" }}>
                <FaFilePdf className="me-2" /> Generate Report
              </Button>
            </NavItem>
          </Nav>
        </Col>
      </Row>
      
      {/* Advanced Filter Panel */}
      <Collapse isOpen={filterPanel}>
        <Card className="mb-4 shadow-sm">
          <CardBody>
            <h5 className="mb-3">Advanced Filters</h5>
            <Form>
              <Row>
                <Col md={4}>
                  <FormGroup>
                    <Label for="filterStatus">Status</Label>
                    <Input
                      type="select"
                      name="filterStatus"
                      id="filterStatus"
                      value={filterOptions.status}
                      onChange={(e) => setFilterOptions({...filterOptions, status: e.target.value})}
                    >
                      <option value="">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="completed">Completed</option>
                    </Input>
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <Label for="filterDate">Date</Label>
                    <Input
                      type="date"
                      name="filterDate"
                      id="filterDate"
                      value={filterOptions.date}
                      onChange={(e) => setFilterOptions({...filterOptions, date: e.target.value})}
                    />
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <Label for="filterName">Customer Name</Label>
                    <Input
                      type="text"
                      name="filterName"
                      id="filterName"
                      placeholder="Search by name"
                      value={filterOptions.userName}
                      onChange={(e) => setFilterOptions({...filterOptions, userName: e.target.value})}
                    />
                  </FormGroup>
                </Col>
              </Row>
              <div className="d-flex justify-content-end gap-2">
                <Button color="secondary" onClick={() => setFilterPanel(false)}>
                  Cancel
                </Button>
                <Button color="primary" onClick={handleFilter} style={{
                  background: "linear-gradient(to right, #a4508b, #5f0a87)",
                  border: "none"
                }}>
                  Apply Filters
                </Button>
                <Button color="light" onClick={resetFilters}>
                  Reset
                </Button>
              </div>
            </Form>
          </CardBody>
        </Card>
      </Collapse>
      
      {loading ? (
        <div className="text-center p-5">
          <Spinner color="primary" />
          <p className="mt-3">Loading reservations...</p>
        </div>
      ) : bookings.length === 0 ? (
        <Alert color="info" className="text-center">
          <h5 className="mb-0">No reservations found.</h5>
        </Alert>
      ) : (
        <>
          {Object.keys(groupedBookings).map(date => (
            <div key={date} className="mb-4">
              <h5 className="mb-3">
                <FaCalendarAlt className="me-2" />
                {date} 
                <Badge color="primary" pill className="ms-2">
                  {groupedBookings[date].length} bookings
                </Badge>
              </h5>
              <Card className="shadow-sm">
                <CardBody className="p-0">
                  <div className="table-responsive">
                    <Table hover className="mb-0">
                      <thead>
                        <tr>
                          <th>Time</th>
                          <th>Table</th>
                          <th>Customer</th>
                          <th>Guests</th>
                          <th>Phone</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {groupedBookings[date]
                          .sort((a, b) => a.time.localeCompare(b.time))
                          .map(booking => (
                          <tr key={booking._id}>
                            <td className="align-middle">{booking.time}</td>
                            <td className="align-middle">{booking.tableNumber ? `Table ${booking.tableNumber}` : "Not assigned"}</td>
                            <td className="align-middle">
                              <div>{booking.userName}</div>
                              <small className="text-muted">{booking.userEmail}</small>
                            </td>
                            <td className="align-middle">{booking.guestCount}</td>
                            <td className="align-middle">{booking.phoneNumber}</td>
                            <td className="align-middle">{getStatusBadge(booking.status)}</td>
                            <td className="align-middle">
                              <div className="d-flex gap-2 flex-wrap">
                                <Button
                                  color="info"
                                  size="sm"
                                  onClick={() => toggleDetailsModal(booking)}
                                >
                                  <FaEye />
                                </Button>
                                
                                {booking.status === "pending" && (
                                    <Button
                                        color="success"
                                        size="sm"
                                        onClick={() => {
                                        // Directly pass the booking ID instead of relying on state
                                        updateBookingStatusDirectly(booking._id, "confirmed");
                                        }}
                                        title="Confirm Booking"
                                    >
                                        <FaCheck />
                                    </Button>
                                )}
                                
                                <Button
                                  color="secondary"
                                  size="sm"
                                  onClick={() => toggleStatusModal(booking)}
                                  title="Update Status"
                                >
                                  <FaUserClock />
                                </Button>
                                
                                <Button
                                  color="danger"
                                  size="sm"
                                  onClick={() => toggleDeleteModal(booking)}
                                  title="Delete Booking"
                                >
                                  <FaTrash />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </CardBody>
              </Card>
            </div>
          ))}
        </>
      )}
      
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
                  <h5 className="mb-3">Customer Information</h5>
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
              
              <div className="d-flex justify-content-end mt-4 gap-2">
                {selectedBooking.status === "pending" && (
                  <Button
                    color="success"
                    onClick={() => {
                      toggleDetailsModal();
                      updateBookingStatus("confirmed");
                    }}
                  >
                    <FaCheck className="me-2" /> Confirm Booking
                  </Button>
                )}
                
                <Button
                  color="primary"
                  onClick={() => {
                    toggleDetailsModal();
                    toggleStatusModal(selectedBooking);
                  }}
                  style={{
                    backgroundColor: "#a4508b",
                    border: "none"
                  }}
                >
                  <FaUserClock className="me-2" /> Update Status
                </Button>
                
                <Button
                  color="danger"
                  onClick={() => {
                    toggleDetailsModal();
                    toggleDeleteModal(selectedBooking);
                  }}
                >
                  <FaTrash className="me-2" /> Delete Booking
                </Button>
              </div>
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => toggleDetailsModal()}>Close</Button>
        </ModalFooter>
      </Modal>
      
      {/* Status Update Modal */}
      <Modal isOpen={statusModal} toggle={() => toggleStatusModal()}>
        <ModalHeader toggle={() => toggleStatusModal()} style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
          Update Reservation Status
        </ModalHeader>
        <ModalBody>
          {selectedBooking && (
            <div>
              <p>
                Reservation for <strong>{selectedBooking.userName}</strong> on{" "}
                <strong>{formatDate(selectedBooking.date)}</strong> at <strong>{selectedBooking.time}</strong>
              </p>
              <p>Current status: {getStatusBadge(selectedBooking.status)}</p>
              
              <FormGroup>
                <Label for="bookingStatus">Select New Status</Label>
                <Input
                  type="select"
                  name="bookingStatus"
                  id="bookingStatus"
                  defaultValue={selectedBooking.status}
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="completed">Completed</option>
                </Input>
              </FormGroup>
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button
            color="primary"
            onClick={() => {
              const newStatus = document.getElementById("bookingStatus").value;
              updateBookingStatus(newStatus);
            }}
            style={{
              background: "linear-gradient(to right, #a4508b, #5f0a87)",
              border: "none"
            }}
            >
            Update Status
          </Button>
          <Button color="secondary" onClick={() => toggleStatusModal()}>
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
      
      {/* Delete Confirmation Modal */}
      <Modal isOpen={deleteModal} toggle={() => toggleDeleteModal()}>
        <ModalHeader toggle={() => toggleDeleteModal()} style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
          Delete Reservation
        </ModalHeader>
        <ModalBody>
          {selectedBooking && (
            <div>
              <p>Are you sure you want to delete the following reservation?</p>
              <ul className="list-unstyled">
                <li><strong>Customer:</strong> {selectedBooking.userName}</li>
                <li><strong>Date:</strong> {formatDate(selectedBooking.date)}</li>
                <li><strong>Time:</strong> {selectedBooking.time}</li>
                <li><strong>Status:</strong> {selectedBooking.status}</li>
              </ul>
              <Alert color="warning">
                <strong>Warning:</strong> This action cannot be undone.
              </Alert>
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button color="danger" onClick={deleteBooking}>
            Delete Permanently
          </Button>
          <Button color="secondary" onClick={() => toggleDeleteModal()}>
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
      
      {/* Report Generation Modal */}
      <Modal isOpen={reportModal} toggle={toggleReportModal}>
        <ModalHeader toggle={toggleReportModal} style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
          Generate Bookings Report
        </ModalHeader>
        <ModalBody>
          <Form>
            <FormGroup>
              <Label for="reportStatus">Booking Status</Label>
              <Input
                type="select"
                name="reportStatus"
                id="reportStatus"
                value={reportOptions.status}
                onChange={(e) => setReportOptions({...reportOptions, status: e.target.value})}
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
                <option value="completed">Completed</option>
              </Input>
            </FormGroup>
            
            <Row>
              <Col md={6}>
                <FormGroup>
                  <Label for="reportStartDate">Start Date</Label>
                  <Input
                    type="date"
                    name="reportStartDate"
                    id="reportStartDate"
                    value={reportOptions.startDate}
                    onChange={(e) => setReportOptions({...reportOptions, startDate: e.target.value})}
                  />
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="reportEndDate">End Date</Label>
                  <Input
                    type="date"
                    name="reportEndDate"
                    id="reportEndDate"
                    value={reportOptions.endDate}
                    onChange={(e) => setReportOptions({...reportOptions, endDate: e.target.value})}
                  />
                </FormGroup>
              </Col>
            </Row>
          </Form>
        </ModalBody>
        <ModalFooter>
          <Button
            color="primary"
            onClick={handleReportGeneration}
            style={{
              background: "linear-gradient(to right, #a4508b, #5f0a87)",
              border: "none"
            }}
          >
            Generate PDF Report
          </Button>
          <Button color="secondary" onClick={toggleReportModal}>
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default TableBookingsDash;

