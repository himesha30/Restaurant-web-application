import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Clear user data from local storage
    localStorage.removeItem('user');
    
    // Show logout success message
    toast.success('You have been logged out successfully');
    
    // Redirect to the home page
    setTimeout(() => {
      navigate('/');
      window.location.reload();
    }, 2000);
  }, [navigate]);

  return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: "100vh", background: "linear-gradient(135deg, #f3e5f5, #e1bee7, #ede7f6)" }}>
      <div className="text-center p-5 bg-white rounded shadow-lg">
        <div className="spinner-border text-primary mb-4" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <h3>Logging out...</h3>
        <p>You will be redirected to the home page.</p>
      </div>
    </div>
  );
};

export default Logout;
