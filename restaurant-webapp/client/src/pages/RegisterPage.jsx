import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "bootstrap/dist/css/bootstrap.min.css";

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [hover, setHover] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const navigate = useNavigate();

  const validateForm = () => {
    const errors = {};

    // Name validation
    if (name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters long";
    }
    if (name.trim().length > 50) {
      errors.name = "Name cannot exceed 50 characters";
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.email = "Please enter a valid email address";
    }

    // Password validation
    if (password.length < 8) {
      errors.password = "Password must be at least 8 characters long";
    }
    if (!/(?=.*[a-z])/.test(password)) {
      errors.password = "Password must contain at least one lowercase letter";
    }
    if (!/(?=.*[A-Z])/.test(password)) {
      errors.password = "Password must contain at least one uppercase letter";
    }
    if (!/(?=.*\d)/.test(password)) {
      errors.password = "Password must contain at least one number";
    }
    if (!/(?=.*[!@#$%^&*])/.test(password)) {
      errors.password = "Password must contain at least one special character";
    }

    // Confirm password validation
    if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setValidationErrors({});

    if (!validateForm()) {
      return;
    }

    try {
      const res = await axios.post("http://localhost:5001/api/users/register", {
        name,
        email,
        password,
        role: "Customer"
      });

      if (res.data.success) {
        toast.success("Registration successful!");
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        setError(res.data.message || "Registration failed");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Server error");
    }
  };

  // Styling
  const wrapperStyle = {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #f3e5f5, #e1bee7, #ede7f6)',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  };

  const loginBoxStyle = {
    display: 'flex',
    width: '900px',
    height: '620px',
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 10px 30px rgba(155, 89, 182, 0.2)',
  };

  const leftPaneStyle = {
    flex: 1,
    padding: '50px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  };

  const rightPaneStyle = {
    flex: 1,
    background: 'linear-gradient(to right, #a4508b, #5f0a87)',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '30px',
    textAlign: 'center',
    position: 'relative',
    overflow: 'hidden',
  };

  const glassOverlayStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backdropFilter: 'blur(8px)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    zIndex: 0,
  };

  const headingStyle = {
    fontWeight: 'bold',
    marginBottom: '30px',
    fontSize: '32px',
    color: '#8e24aa',
  };

  const formGroupStyle = {
    marginBottom: '20px',
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    color: '#9c27b0',
    fontWeight: 500,
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 14px',
    borderRadius: '10px',
    border: '1px solid #e1bee7',
    fontSize: '16px',
    backgroundColor: '#faf5fc',
    color: '#4a148c',
  };

  const errorMessageStyle = {
    color: '#f44336',
    fontSize: '12px',
    marginTop: '5px',
  };

  const buttonStyle = {
    width: '100%',
    padding: '14px',
    borderRadius: '10px',
    backgroundColor: '#ba68c8',
    color: 'white',
    border: 'none',
    fontSize: '17px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  };

  const buttonHoverStyle = {
    ...buttonStyle,
    backgroundColor: '#ab47bc',
  };

  const linkStyle = {
    marginTop: '15px',
    fontSize: '14px',
    textAlign: 'center',
    color: '#7b1fa2',
  };

  return (
    <div style={wrapperStyle}>
      <div style={loginBoxStyle}>
        {/* Left Pane */}
        <div style={leftPaneStyle}>
          <h3 style={headingStyle}>Sign Up</h3>
          {error && <p style={{ color: "red" }}>{error}</p>}
          <form onSubmit={handleSubmit} noValidate>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  validateForm();
                }}
                style={inputStyle}
              />
              {validationErrors.name && (
                <p style={errorMessageStyle}>{validationErrors.name}</p>
              )}
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  validateForm();
                }}
                style={inputStyle}
              />
              {validationErrors.email && (
                <p style={errorMessageStyle}>{validationErrors.email}</p>
              )}
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  validateForm();
                }}
                style={inputStyle}
              />
              {validationErrors.password && (
                <p style={errorMessageStyle}>{validationErrors.password}</p>
              )}
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  validateForm();
                }}
                style={inputStyle}
              />
              {validationErrors.confirmPassword && (
                <p style={errorMessageStyle}>{validationErrors.confirmPassword}</p>
              )}
            </div>

            <button
              type="submit"
              style={hover ? buttonHoverStyle : buttonStyle}
              onMouseEnter={() => setHover(true)}
              onMouseLeave={() => setHover(false)}
            >
              Sign Up
            </button>

            <div style={linkStyle}>
              Already have an account? <a href="/login">Login</a>
            </div>
          </form>
        </div>

        {/* Right Pane */}
        <div style={rightPaneStyle}>
          <div style={glassOverlayStyle}></div>
          <h2 style={{ fontSize: '36px', fontWeight: 'bold', zIndex: 1 }}>
            Join Us 🎉
          </h2>
          <p style={{ fontSize: '20px', marginTop: '10px', zIndex: 1 }}>
            Create an account to enjoy<br />exclusive offers and services.
          </p>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;