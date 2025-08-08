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
  Input,
  InputGroup
} from "reactstrap";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import "jspdf-autotable";

function UsersDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [deleteModal, setDeleteModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    // Check if user is admin
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setCurrentUser(parsedUser);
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

    // Fetch all users
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:5001/api/users");
      setUsers(response.data.users);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const toggleDeleteModal = (user = null) => {
    setSelectedUser(user);
    setDeleteModal(!deleteModal);
  };

  const deleteUser = async () => {
    if (!selectedUser) return;

    try {
      await axios.delete(`http://localhost:5001/api/users/${selectedUser._id}`);

      // Update users state
      setUsers(users.filter(user => user._id !== selectedUser._id));
      
      toast.success("User deleted successfully");
      toggleDeleteModal();
    } catch (err) {
      console.error("Failed to delete user:", err);
      toast.error("Failed to delete user");
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case "Admin": return "danger";
      case "Staff": return "warning";
      case "Customer": return "info";
      default: return "secondary";
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.text("Users Report", 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);
    
    // Create table with user data
    const tableColumn = ["#", "Name", "Email", "Role"];
    const tableRows = [];

    users.forEach((user, index) => {
      const userData = [
        index + 1,
        user.name,
        user.email,
        user.role
      ];
      tableRows.push(userData);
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
    doc.save("users-report.pdf");
    toast.success("PDF report generated successfully");
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Container fluid className="py-4">
      <h2 className="text-center mb-4" style={{ color: "#5f0a87" }}>User Management</h2>
      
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
            <div className="mb-3 d-flex justify-content-between align-items-center">
              <InputGroup style={{ maxWidth: "300px" }}>
                <Input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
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
                <h4 className="mb-0">All Users</h4>
              </CardHeader>
              <CardBody>
                {filteredUsers.length === 0 ? (
                  <Alert color="info">No users found.</Alert>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-striped">
                      <thead>
                        <tr>
                          <th>User ID</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map(user => (
                          <tr key={user._id}>
                            <td>{user._id.substr(-6).toUpperCase()}</td>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>
                              <Badge
                                color={getRoleBadgeColor(user.role)}
                              >
                                {user.role}
                              </Badge>
                            </td>
                            <td>
                              {currentUser && currentUser._id !== user._id && (
                                <Button
                                  color="danger"
                                  size="sm"
                                  onClick={() => toggleDeleteModal(user)}
                                >
                                  Delete
                                </Button>
                              )}
                              {currentUser && currentUser._id === user._id && (
                                <Badge color="secondary">Current User</Badge>
                              )}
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

      {/* Delete Confirmation Modal */}
      <Modal isOpen={deleteModal} toggle={() => toggleDeleteModal()}>
        <ModalHeader toggle={() => toggleDeleteModal()} style={{ background: "linear-gradient(to right, #a4508b, #5f0a87)", color: "white" }}>
          Confirm Delete
        </ModalHeader>
        <ModalBody>
          Are you sure you want to delete user <strong>{selectedUser?.name}</strong>? This action cannot be undone.
        </ModalBody>
        <ModalFooter>
          <Button color="danger" onClick={deleteUser}>Delete</Button>{' '}
          <Button color="secondary" onClick={() => toggleDeleteModal()}>Cancel</Button>
        </ModalFooter>
      </Modal>
    </Container>
  );
}

export default UsersDashboard;