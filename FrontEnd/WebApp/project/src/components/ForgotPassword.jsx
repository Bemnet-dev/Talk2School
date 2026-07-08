import React, { useState } from "react";
import "./ForgotPassword.css";
import API_BASE from "../../config";

function SchoolForgotPassword({ onBackToLogin }) {
  const [step, setStep] = useState(1); // 1 = enter email, 2 = verify OTP
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Step 1: Request OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/auth/school/request-reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");

      setSuccess("OTP sent to your email. Please check your inbox.");
      setStep(2); // Move to OTP verification step
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP and reset password
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/auth/school/verify-reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reset password");

      setSuccess("Password reset successful! You can now log in.");
      setStep(1);
      setEmail("");
      setOtp("");
      setNewPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="forgot-password-container">
      <div className="forgot-password-content">
        <div className="illustration">
          <img src="src/assets/main.png" alt="School Illustration" />
        </div>
        <div className="reset-section">
          {step === 1 && (
            <>
              <div className="reset-header">
                <h1 className="reset-title">Forgot Password?</h1>
                <p className="reset-description">
                  Enter your email address and we'll send you an OTP to reset
                  your password.
                </p>
              </div>
              <form className="reset-form" onSubmit={handleRequestOtp}>
                <div className="form-group">
                  <label htmlFor="email" className="form-label">
                    Email address
                  </label>
                  <input
                    type="email"
                    id="email"
                    className="form-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                  />
                </div>
                {error && <div className="error-text">{error}</div>}
                {success && <div className="success-text">{success}</div>}
                <button
                  type="submit"
                  className="reset-button"
                  disabled={isLoading}
                >
                  {isLoading ? "Sending..." : "Send OTP"}
                </button>
              </form>
            </>
          )}

          {step === 2 && (
            <>
              <div className="reset-header">
                <h1 className="reset-title">Verify OTP & Reset Password</h1>
                <p className="reset-description">
                  Enter the OTP sent to your email and your new password.
                </p>
              </div>
              <form className="reset-form" onSubmit={handleVerifyOtp}>
                <div className="form-group">
                  <label htmlFor="otp" className="form-label">
                    OTP
                  </label>
                  <input
                    type="text"
                    id="otp"
                    className="form-input"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter OTP"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="newPassword" className="form-label">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    className="form-input"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    minLength={6}
                    required
                  />
                </div>
                {error && <div className="error-text">{error}</div>}
                {success && <div className="success-text">{success}</div>}
                <button
                  type="submit"
                  className="reset-button"
                  disabled={isLoading}
                >
                  {isLoading ? "Resetting..." : "Reset Password"}
                </button>
              </form>
              {/* <button
                className="back-to-email"
                onClick={() => {
                  setStep(1);
                  setError("");
                  setSuccess("");
                }}
                disabled={isLoading}
              >
                Back to Email Entry
              </button> */}
            </>
          )}

          <a
            href="#"
            className="back-to-login"
            onClick={(e) => {
              e.preventDefault();
              if (onBackToLogin) onBackToLogin();
            }}
          >
            Back to Login
          </a>
        </div>
      </div>
    </div>
  );
}

export default SchoolForgotPassword;
