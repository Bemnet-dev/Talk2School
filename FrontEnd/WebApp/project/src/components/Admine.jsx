import React, { useState, useEffect } from "react";
import { MapPin, Users, X } from "lucide-react";
import { auth } from "../firebase/Config";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import "./Admine.css";
import API_BASE from "../../config";

function Admin() {
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchSchools() {
      try {
        const response = await fetch(`${API_BASE}/api/schools`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setSchools(data.schools || []);
      } catch (err) {
        console.error("Failed to fetch schools", err);
      } finally {
        setLoading(false);
      }
    }
    fetchSchools();
  }, []);

  const handleSchoolClick = (school) => {
    setSelectedSchool(school);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "none";
    const date = new Date(dateString);
    if (isNaN(date)) return "none";
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const calculateNextPaymentDate = (createdAt) => {
    if (!createdAt) return "none";
    const date = new Date(createdAt);
    if (isNaN(date)) return "none";
    const nextPayment = new Date(date);
    nextPayment.setFullYear(nextPayment.getFullYear() + 1);
    return nextPayment.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) return <p>Loading schools...</p>;

  return (
    <div className="admin-container">
      <h1 className="admin-title">Schools Management</h1>
      <div className="schools-grid">
        {schools.length === 0 && <p>No schools available.</p>}
        {schools.map((school) => (
          <div
            key={school.id || school.uid}
            className="school-card"
            onClick={() => handleSchoolClick(school)}
          >
            <div className="school-header">
              <h2 className="school-name">{school.schoolName || "none"}</h2>
              <p className="school-location">
                <MapPin size={16} className="inline-block mr-1" />
                {school.location || "none"}
              </p>
            </div>

            <div className="school-content">
              <div className="school-stats">
                <div className="stat-item">
                  <div className="stat-value">
                    <Users size={16} className="inline-block mr-1" />
                    {school.classCount ?? "none"}
                  </div>
                  <div className="stat-label">Total Classes</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value capitalize">
                    {school.status || "none"}
                  </div>
                  <div className="stat-label">Status</div>
                </div>
              </div>
            </div>

            <div className="school-footer">
              <div className="payment-status">Next Payment</div>
              <div className="payment-date">
                {calculateNextPaymentDate(school.createdAt)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedSchool && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">
                {selectedSchool.schoolName || "none"}
              </h2>
              <p className="text-white/90">
                {selectedSchool.location || "none"}
              </p>
              <button
                className="close-button"
                onClick={() => setSelectedSchool(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="info-grid">
                <div className="info-section">
                  <h3 className="info-title">School Information</h3>
                  <div className="info-list">
                    <div className="info-item">
                      <span className="info-label">Founded Year</span>
                      <span className="info-value">
                        {formatDate(selectedSchool.createdAt)}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Principal</span>
                      <span className="info-value">
                        {selectedSchool.schoolName || "none"}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Status</span>
                      <span className="info-value capitalize">
                        {selectedSchool.status || "none"}
                      </span>
                    </div>
                    {/* Website removed */}
                  </div>
                </div>

                <div className="info-section">
                  <h3 className="info-title">Contact Information</h3>
                  <div className="info-list">
                    <div className="info-item">
                      <span className="info-label">Email</span>
                      <span className="info-value">
                        {selectedSchool.email || "none"}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Phone</span>
                      <span className="info-value">
                        {selectedSchool.phoneNumber || "none"}
                      </span>
                    </div>
                    {/* Address removed */}
                  </div>
                </div>

                <div className="info-section">
                  <h3 className="info-title">Statistics</h3>
                  <div className="info-list">
                    <div className="info-item">
                      <span className="info-label">Total Classes</span>
                      <span className="info-value">
                        {selectedSchool.classCount ?? "none"}
                      </span>
                    </div>
                    {/* Total Teachers removed */}
                    <div className="info-item">
                      <span className="info-label">Next Payment</span>
                      <span className="info-value">
                        {calculateNextPaymentDate(selectedSchool.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="description-section">
                <h3 className="description-title">About School</h3>
                <p className="description-text">
                  {selectedSchool.description || "none"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Logout button */}
      <div style={{ marginTop: "2rem", textAlign: "center" }}>
        <button
          onClick={handleLogout}
          style={{
            padding: "10px 20px",
            fontSize: "1rem",
            cursor: "pointer",
            borderRadius: "5px",
            backgroundColor: "#e53e3e",
            color: "white",
            border: "none",
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Admin;
