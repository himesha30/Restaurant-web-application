// App.js - with user authentication and profile features

import React, { useState, useEffect } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import { Routes, Route, Link } from 'react-router-dom';
import { FaUtensils, FaHome, FaConciergeBell, FaInfoCircle, FaEnvelope, FaSignInAlt, FaUser } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { Dropdown, DropdownToggle, DropdownMenu, DropdownItem } from 'reactstrap';
import Container from 'react-bootstrap/Container';
import Navbar from 'react-bootstrap/Navbar';
import Nav from 'react-bootstrap/Nav';
import RegisterPage from './pages/RegisterPage'
import Header from './components/Header';
import AboutUsSection from './components/AboutUsSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import Menu from './components/Menu';
import Home from './components/Home';
import UserOrders from './pages/UserOrders'
import UserTableBookings from './pages/UserTableBookings'
import OrderPage from './pages/OrderPage';
import AdminDash from "./components/AdminDash";//admin
import MenuDash from "./components/MenuDash"; //admin
import OrderDashboard from './components/OrderDashboard'; //admin
import UserDashboard from './components/UsersDashboard'
import LoginPage from './pages/LoginPage';
import Logout from './pages/Logout';
import UserProfile from './pages/UserProfile';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import TableBookings from "./pages/TableBooking";
import Bookings from './components/BookingsDash';

function App() {
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Function to fetch complete user data from the API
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
      }
    } catch (err) {
      console.error("Error fetching user data:", err);
      // Don't show toast here since this is running in the background
    }
  };

  useEffect(() => {
    // Check for user in localStorage on mount
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      // If we have a user ID, fetch complete user data
      if (parsedUser.id) {
        fetchUserData(parsedUser.id);
      }
    }
  }, []);

  const toggle = () => setDropdownOpen(prevState => !prevState);

  return (
    <div>
      <Navbar expand='lg' className='fixed-top shadow' style={{
        background: 'linear-gradient(to right, #a4508b, #5f0a87)',
        padding: '0.8rem 1rem'
      }}>
        <Container>
          <Navbar.Brand as={Link} to='/' className='d-flex align-items-center text-white'>
            <FaUtensils size={28} style={{ color: '#ff9a44' }} />
            <span className='ms-3 lh-1 fw-semibold'>
              Flavour Hub<br />Restaurant
            </span>
          </Navbar.Brand>

          <Navbar.Toggle aria-controls='basic-navbar-nav' className='bg-light' />
          <Navbar.Collapse id='basic-navbar-nav'>
            <Nav className='ms-auto text-center align-items-center'>
              <motion.div whileHover={{ scale: 1.1 }} className='mx-2'>
                <Link to='/' className='nav-link text-white fw-semibold d-flex align-items-center'>
                  <FaHome className='me-1' /> Home
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.1 }} className='mx-2'>
                <Link to='/menu' className='nav-link text-white fw-semibold d-flex align-items-center'>
                  <FaConciergeBell className='me-1' /> Menu
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.1 }} className='mx-2'>
                <Link to='/about' className='nav-link text-white fw-semibold d-flex align-items-center'>
                  <FaInfoCircle className='me-1' /> About
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.1 }} className='mx-2'>
                <Link to='/contact' className='nav-link text-white fw-semibold d-flex align-items-center'>
                  <FaEnvelope className='me-1' /> Contact
                </Link>
              </motion.div>

              {/* Conditional rendering based on authentication status */}
              {user && user.isLoggedIn ? (
                <Dropdown isOpen={dropdownOpen} toggle={toggle}>
                  <DropdownToggle 
                    caret 
                    color="transparent" 
                    className="text-white border-0 d-flex align-items-center"
                    style={{ 
                      background: 'rgba(255, 255, 255, 0.2)',
                      borderRadius: '25px',
                      padding: '0.5rem 1rem'
                    }}
                  >
                    <FaUser className="me-2" /> {user.name || "User"}
                  </DropdownToggle>
                  <DropdownMenu end>
                    <DropdownItem header>{user.role || "Customer"}</DropdownItem>
                    <DropdownItem divider />
                    {user.role !== "Admin" && (
                      <DropdownItem tag={Link} to="/profile">
                        Profile
                      </DropdownItem>
                    )}
                    {user.role === "Admin" && (
                      <DropdownItem tag={Link} to="/admindash">
                        Admin Dashboard
                      </DropdownItem>
                    )}
                    <DropdownItem divider />
                    <DropdownItem tag={Link} to="/logout">
                      Logout
                    </DropdownItem>
                  </DropdownMenu>                </Dropdown>
              ) : (
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className='mx-2'>
                  <Link to='/login'>
                    <button className='btn text-white fw-semibold' style={{
                      background: 'linear-gradient(to right, #fc6076, #ff9a44)',
                      border: 'none',
                      borderRadius: '30px',
                      padding: '0.5rem 1.2rem'
                    }}>
                      <FaSignInAlt className='me-2' /> Log in / Sign up
                    </button>
                  </Link>
                </motion.div>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Ensure this isn't accidentally inside the navbar */}
      <div style={{ paddingTop: '75px' }}>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/menu' element={<Menu />} />
          <Route path='/about' element={<AboutUsSection />} />
          <Route path='/contact' element={<ContactSection />} />
          <Route path='/login' element={<LoginPage />} />
          <Route path='/logout' element={<Logout />} />
          <Route path='/admindash' element={<AdminDash />} />
          <Route path='/menudash' element={<MenuDash />} />
          <Route path='/signup' element={<RegisterPage />} />
          <Route path='/profile' element={<UserProfile />} />
          <Route path='/checkout' element={<OrderPage />} />
          <Route path='/orders' element={<OrderDashboard />} />
          <Route path='/users' element={<UserDashboard />} />
          <Route path='/my-bookings' element={<UserTableBookings />} />
          <Route path='/my-orders' element={<UserOrders />} />
          <Route path='/table-booking' element={<TableBookings />} />
          <Route path='/bookings' element={<Bookings />} />

        </Routes>
      </div>

      <ToastContainer position="bottom-right" autoClose={3000} />

      <Footer />
    </div>
  );
}

export default App;
