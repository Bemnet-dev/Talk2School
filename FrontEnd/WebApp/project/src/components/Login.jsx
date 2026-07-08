import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase/Config";
import { signInWithEmailAndPassword } from "firebase/auth";
import "./Login.css";
import API_BASE from "../../config";
import logo from "../../../project/public/main.png";
import ForgotPassword from "./ForgotPassword";

function Login({ onCreateAccount }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // 1. Sign in with Firebase
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      // 2. Store UID in localStorage
      localStorage.setItem("schoolId", user.uid);

      // 3. Get token and verify with backend
      const idToken = await user.getIdToken();
      const response = await fetch(`${API_BASE}/api/auth/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });

      if (!response.ok) {
        throw new Error("verification failed");
      }

      const userData = await response.json();
      console.log("User verified:", userData);

      // 4. Check if user is the admin
      if (user.email === import.meta.env.VITE_ADMIN_EMAIL) {
        navigate("/admine");
      } else {
        navigate("/home");
      }
    } catch (err) {
      setError(
        <span style={{ color: "red" }}>
          Failed to log in. Please try again.
        </span>
      );
    }
  };

  if (showForgotPassword) {
    return (
      <ForgotPassword
        onBackToLogin={() => setShowForgotPassword(false)}
        onOtpSent={(email) => {
          // Optionally handle OTP sent (show reset password step)
        }}
      />
    );
  }

  return (
    <div className="start-container">
      <div className="start-content">
        <div className="illustration">
          <img src={logo} alt="Logo" />
        </div>
        <div className="login-section">
          <div className="login-header">
            <h1 className="login-title">
              Welcome to Talk<sup>2</sup>School
            </h1>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            {error && <p className="error-message">{error}</p>}

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                type="email"
                id="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type="password"
                id="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div style={{ textAlign: "right", marginBottom: "1rem" }}>
              <button
                type="button"
                className="forgot-password-link"
                style={{
                  background: "none",
                  border: "none",
                  color: "#24786d",
                  cursor: "pointer",
                  fontSize: "0.95rem",
                  textDecoration: "underline",
                  padding: 0,
                }}
                onClick={() => setShowForgotPassword(true)}
              >
                Forgot Password?
              </button>
            </div>

            <button type="submit" className="submit-button">
              Login
            </button>

            <p className="create-account-link">
              Don't have an account?{" "}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  onCreateAccount();
                }}
              >
                Create account
              </a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
