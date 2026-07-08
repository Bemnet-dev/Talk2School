import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./RegisterSuccess.css";

function RegisterSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  const query = new URLSearchParams(location.search);
  const sessionId = query.get("session_id");

  // Auto-redirect to /login after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/login");
    }, 6000);

    return () => clearTimeout(timer); // Clean up on unmount
  }, [navigate]);

  return (
    <div className="register-success-container">
      <h1>Registration Successful!</h1>
      <p>Thank you for registering. Your payment was successful.</p>
      <p>You will be redirected to login shortly...</p>

      <button className="home-button" onClick={() => navigate("/login")}>
        Press to Login
      </button>
    </div>
  );
}

export default RegisterSuccess;
