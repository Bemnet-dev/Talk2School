import React, { useEffect, useState } from "react";
import { FileText, Download } from "lucide-react";
import "./Materials.css";
import API_BASE from "../../config";

function Materials() {
  const [activeClassName, setActiveClassName] = useState("");
  const [files, setFiles] = useState([]);
  const [homeroomTeacher, setHomeroomTeacher] = useState("");
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState("");
  const schoolId = localStorage.getItem("schoolId");

  // Get active class and section from localStorage
  useEffect(() => {
    const storedClassName = localStorage.getItem("activeClassName");
    const storedSectionId = localStorage.getItem("activeSectionId");
    if (storedClassName) setActiveClassName(storedClassName);
    if (storedSectionId) setSelectedSection(storedSectionId);
  }, []);

  // Fetch classId and then materials
  useEffect(() => {
    if (!activeClassName || !schoolId) return;

    fetch(`${API_BASE}/api/schools/${schoolId}/classes`)
      .then((res) => res.json())
      .then((data) => {
        const classObj = data.classes.find((c) => c.name === activeClassName);
        if (!classObj) throw new Error("Class not found");

        console.log("Fetching materials with classId:", classObj.id);

        return fetch(`${API_BASE}/api/materials/${classObj.id}`);
      })
      .then((res) => res.json())
      .then((data) => {
        setFiles(data.files || []);
      })
      .catch((err) => {
        console.error("Error fetching materials:", err);
        setFiles([]);
      });
  }, [activeClassName, schoolId]);

  // Optional: fetch homeroom teacher for display
  useEffect(() => {
    if (!selectedSection || !activeClassName || !schoolId) return;

    fetch(`${API_BASE}/api/schools/${schoolId}/classes`)
      .then((res) => res.json())
      .then((data) => {
        const classObj = data.classes.find((c) => c.name === activeClassName);
        if (!classObj) throw new Error("Class not found");

        return fetch(
          `${API_BASE}/api/schools/${schoolId}/classes/${classObj.id}/sections/${selectedSection}/teachers`
        );
      })
      .then((res) => res.json())
      .then((data) => {
        const homeroom = (data.teachers || []).find((t) => t.isHomeroom);
        setHomeroomTeacher(homeroom ? homeroom.name : "");
      })
      .catch(() => setHomeroomTeacher(""));
  }, [selectedSection, activeClassName, schoolId]);

  return (
    <div className="materials-container">
      <h1 className="materials-title">Materials</h1>

      <div className="section-header">
        <div className="section-info">
          <div className="section-avatar">
            <span>
              {activeClassName ? activeClassName[0].toUpperCase() : "--"}
            </span>
          </div>
          <div className="section-details">
            <h2>{activeClassName || "No Class Selected"}</h2>
            <p>{homeroomTeacher || "No Homeroom Teacher"}</p>
          </div>
        </div>
      </div>

      <div className="documents-list">
        {files.length > 0 ? (
          files.map((file, index) => (
            <div key={index} className="document-item">
              <div className="document-icon">
                <FileText size={20} color="#24786d" />
              </div>
              <div className="document-info">
                <p className="document-name">{file.name}</p>
              </div>
              <div className="document-actions">
                <a href={file.url} target="_blank" rel="noopener noreferrer">
                  <button className="action-button download-button">
                    <Download size={20} color="#24786d" />
                  </button>
                </a>
              </div>
            </div>
          ))
        ) : (
          <p>No materials found for this class.</p>
        )}
      </div>
    </div>
  );
}

export default Materials;
