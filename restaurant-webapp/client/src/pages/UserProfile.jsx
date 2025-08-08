import React, { useState, useEffect } from "react";
import { Container, Row, Col, Form, FormGroup, Label, Input, Button, Card, CardBody, Alert, Modal, ModalHeader, ModalBody, ModalFooter, Nav, NavItem } from "reactstrap";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { FaUser, FaShoppingBag, FaCalendarAlt } from "react-icons/fa";
import "react-toastify/dist/ReactToastify.css";

function UserProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user"));
    if (!userData || !userData.isLoggedIn) {
      navigate("/login");
      return;
    }
    setUser(userData);
    setFormData({
      name: userData.name || "",
      email: userData.email || "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    });
    
    // Fetch fresh user data if we have an ID
    if (userData.id) {
      fetchUserData(userData.id);
    }
  }, [navigate]);
  
  // Add this function to UserProfile.jsx
  const fetchUserData = async (userId) => {
    try {
      const response = await axios.get(`http://localhost:5001/api/users/${userId}`);
      if (response.data.success) {
        // Update state with fresh user data
        const updatedUser = {
          ...response.data.user,
          id: response.data.user._id,
          isLoggedIn: true
        };
        
        // Update both state and localStorage
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
        
        // Update form data with fresh values
        setFormData({
          name: response.data.user.name || "",
          email: response.data.user.email || "",
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        });
      }
    } catch (err) {
      console.error("Error fetching user data:", err);
      toast.error("Failed to load user data");
    }
  };
  
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
  
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      setError("New passwords do not match");
      return;
    }
  
    try {
      // Using actual API to update user
      const userId = user.id;
      
      const updateData = {
        name: formData.name,
        email: formData.email
      };
      
      // Include password update if provided
      if (formData.currentPassword && formData.newPassword) {
        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }
      
      // Make API call
      const response = await axios.put(
        `http://localhost:5001/api/users/${userId}`, 
        updateData,
      );
      
      if (response.data.success) {
        // Get the updated user data from the response
        const updatedUser = {
          ...user,
          ...response.data.user,
          id: response.data.user._id,
          isLoggedIn: true
        };
        
        // Update both state and localStorage
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
        
        setEditMode(false);
        toast.success("Profile updated successfully!");
        
        // Reset password fields but keep updated user info
        setFormData({
          name: updatedUser.name || "",
          email: updatedUser.email || "",
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        });
      }
    } catch (err) {
      console.error("Update profile error:", err);
      setError(err.response?.data?.message || "Failed to update profile");
    }
  };
  
  const handleDeleteAccount = async () => {
    try {
      // Using actual API to delete user account
      const userId = user.id;
      
      await axios.delete(
        `http://localhost:5001/api/users/${userId}`);
      
      // Clear local storage
      localStorage.removeItem("user");
      
      toast.info("Account deleted successfully");
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (err) {
      console.error("Delete account error:", err);
      toast.error(err.response?.data?.message || "Failed to delete account");
    }
  };

  const toggleDeleteModal = () => setDeleteModalOpen(!deleteModalOpen);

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
                    style={{ 
                      background: "rgba(164, 80, 139, 0.1)",
                      fontWeight: "bold",
                      color: "#5f0a87"
                    }}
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
                    to="/my-bookings" 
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
            <div className="text-white text-center py-4" style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)" }}>
              <h2 className="mb-0">User Profile</h2>
            </div>
            <CardBody className="p-4">
              {error && <Alert color="danger">{error}</Alert>}
              
              {!editMode ? (
                <div>
                  <div className="text-center mb-4">
                    <div className="bg-light rounded-circle mx-auto d-flex align-items-center justify-content-center m-3" style={{ width: "100px", height: "100px" }}>
                      <span className="display-4 text-purple">{user.name ? user.name.charAt(0) : "U"}</span>
                    </div>
                    <h3 className="mb-1">{user.name || "User"}</h3>
                    <p className="text-muted">{user.email || ""}</p>
                    <p><span className="badge bg-primary px-3 py-2">{user.role || "Customer"}</span></p>
                  </div>
                  
                  <div className="d-grid gap-2">
                    <Button 
                      color="primary" 
                      onClick={() => setEditMode(true)}
                      style={{ 
                        backgroundColor: "#ba68c8", 
                        border: "none",
                        borderRadius: "10px"
                      }}
                    >
                      Edit Profile
                    </Button>
                    <Button 
                      color="danger" 
                      onClick={toggleDeleteModal}
                      style={{ 
                        borderRadius: "10px"
                      }}
                    >
                      Delete Account
                    </Button>
                  </div>
                </div>
              ) : (
                <Form onSubmit={handleSubmit}>
                  <FormGroup>
                    <Label for="name">Name</Label>
                    <Input
                      type="text"
                      name="name"
                      id="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      style={{
                        borderRadius: "10px",
                        border: "1px solid #e1bee7",
                        backgroundColor: "#faf5fc",
                      }}
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label for="email">Email</Label>
                    <Input
                      type="email"
                      name="email"
                      id="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      style={{
                        borderRadius: "10px",
                        border: "1px solid #e1bee7",
                        backgroundColor: "#faf5fc",
                      }}
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <Label for="currentPassword">Current Password</Label>
                    <Input
                      type="password"
                      name="currentPassword"
                      id="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleChange}
                      style={{
                        borderRadius: "10px",
                        border: "1px solid #e1bee7",
                        backgroundColor: "#faf5fc",
                      }}
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <Label for="newPassword">New Password</Label>
                    <Input
                      type="password"
                      name="newPassword"
                      id="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                      style={{
                        borderRadius: "10px",
                        border: "1px solid #e1bee7",
                        backgroundColor: "#faf5fc",
                      }}
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <Label for="confirmPassword">Confirm New Password</Label>
                    <Input
                      type="password"
                      name="confirmPassword"
                      id="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      style={{
                        borderRadius: "10px",
                        border: "1px solid #e1bee7",
                        backgroundColor: "#faf5fc",
                      }}
                    />
                  </FormGroup>
                  
                  <div className="d-grid gap-2">
                    <Button 
                      type="submit" 
                      color="primary"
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
                      onClick={() => setEditMode(false)}
                      style={{ 
                        borderRadius: "10px"
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </Form>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>
      
      {/* Delete Account Confirmation Modal */}
      <Modal isOpen={deleteModalOpen} toggle={toggleDeleteModal}>
        <ModalHeader toggle={toggleDeleteModal} style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>Confirm Delete</ModalHeader>
        <ModalBody>
          Are you sure you want to delete your account? This action cannot be undone.
        </ModalBody>
        <ModalFooter>
          <Button color="danger" onClick={handleDeleteAccount}>Yes, Delete</Button>{' '}
          <Button color="secondary" onClick={toggleDeleteModal}>Cancel</Button>
        </ModalFooter>
      </Modal>
    </Container>
  );
}

export default UserProfile;
