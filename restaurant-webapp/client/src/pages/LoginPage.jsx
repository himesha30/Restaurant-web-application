import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "bootstrap/dist/css/bootstrap.min.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [hover, setHover] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    try {
      // Special case for admin
      if (email === "admin@gmail.com" && password === "1234") {
        const adminUser = {
          name: "Admin",
          email: "admin@gmail.com",
          role: "Admin",
          isLoggedIn: true
        };
        localStorage.setItem("user", JSON.stringify(adminUser));
        toast.success("Admin logged in successfully!");
        setTimeout(() => {
          navigate("/admindash");
          window.location.reload(); // Refresh the browser
        }, 1500);
        return;
      }

      // Using the correct endpoint defined in server.js
      const res = await axios.post("http://localhost:5001/api/auth/login", {
        email,
        password
      });

      if (res.data.success) {
        // Store user info in localStorage with correct properties from response
        const userData = res.data.user;
        const user = {
          id: userData._id || userData.id,
          role: userData.role,
          isLoggedIn: true
        };
        localStorage.setItem("user", JSON.stringify(user));
        
        toast.success("Logged in successfully!");
        
        setTimeout(() => {
          // Navigate based on user role
          if (userData.role === "Admin") {
            navigate("/admindash");
          } else {
            navigate("/");
          }
          window.location.reload();
        }, 1500);
      } else {
        setError(res.data.message || "Invalid credentials");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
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
    height: '520px',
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
    opacity: loading ? 0.7 : 1,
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

  const errorStyle = {
    color: "red",
    marginBottom: "15px",
    padding: "8px",
    borderRadius: "5px",
    backgroundColor: "rgba(255, 0, 0, 0.1)"
  };

  return (
    <div style={wrapperStyle}>
      <div style={loginBoxStyle}>

        {/* Left Pane */}
        <div style={leftPaneStyle}>
          <h3 style={headingStyle}>Login</h3>
          {error && <p style={errorStyle}>{error}</p>}
          <form onSubmit={handleSubmit}>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                required
              />
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
                required
              />
            </div>

            <button
              type="submit"
              style={hover ? buttonHoverStyle : buttonStyle}
              onMouseEnter={() => setHover(true)}
              onMouseLeave={() => setHover(false)}
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            <div style={linkStyle}>
              Don't have an account? <a href="/signup">Sign up</a>
            </div>
          </form>
        </div>

        {/* Right Pane */}
        <div style={rightPaneStyle}>
          <div style={glassOverlayStyle}></div>
          <h2 style={{ fontSize: '36px', fontWeight: 'bold', zIndex: 1 }}>
            Hey 👋
          </h2>
          <p style={{ fontSize: '20px', marginTop: '10px', zIndex: 1 }}>
            Welcome back!<br /> Please login to continue.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
