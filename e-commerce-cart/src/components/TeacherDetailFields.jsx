import React from "react";
import { compressImageFile } from "../utils/imageUpload";

export const INITIAL_TEACHER_DETAILS = {
  date_of_birth: "",
  place_of_birth: "",
  nationality: "",
  address: "",
  fayida_fan_number: "",
  emergency_contact_name: "",
  emergency_contact_phone: "",
  qualification: "",
  specialization: "",
  university_graduated: "",
  graduation_year: "",
  years_of_experience: "",
  employment_type: "",
  hire_date: "",
  teacher_education_doc_image: "",
};

export function pickTeacherDetails(source = {}) {
  const result = {};
  for (const key of Object.keys(INITIAL_TEACHER_DETAILS)) {
    if (source[key] !== undefined) {
      result[key] = source[key] || null;
    }
  }
  return result;
}

const sectionBoxStyle = {
  marginTop: "14px",
  marginBottom: "14px",
  padding: "14px",
  backgroundColor: "#f8faff",
  border: "1px solid #e1e8f0",
  borderRadius: "8px",
};

const sectionTitleStyle = {
  margin: "0 0 12px",
  fontSize: "13px",
  fontWeight: "bold",
  color: "#042954",
  textTransform: "uppercase",
  borderBottom: "1px solid #dce5f2",
  paddingBottom: "6px",
};

function TeacherDetailFields({ values, onChange, inputStyle, labelStyle }) {
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      onChange("teacher_education_doc_image", dataUrl);
    } catch {
      alert("Could not read image file. Please try another image.");
    } finally {
      e.target.value = "";
    }
  };

  const docImg = values.teacher_education_doc_image;

  return (
    <>
      <div style={sectionBoxStyle}>
        <h4 style={sectionTitleStyle}>Personal & Identity Details</h4>
        <div className="uf-grid-2">
          <div>
            <label style={labelStyle}>Date of Birth</label>
            <input style={inputStyle} type="date" value={values.date_of_birth || ""} onChange={(e) => onChange("date_of_birth", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Place of Birth</label>
            <input style={inputStyle} placeholder="Region / City / Town" value={values.place_of_birth || ""} onChange={(e) => onChange("place_of_birth", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Nationality</label>
            <input style={inputStyle} placeholder="e.g. Ethiopian" value={values.nationality || ""} onChange={(e) => onChange("nationality", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Current Address</label>
            <input style={inputStyle} placeholder="City / Subcity / Kebele" value={values.address || ""} onChange={(e) => onChange("address", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Fayida Digital ID (FAN Number)</label>
            <input style={inputStyle} placeholder="Enter 16-digit FAN number" value={values.fayida_fan_number || ""} onChange={(e) => onChange("fayida_fan_number", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Emergency Contact Name</label>
            <input style={inputStyle} placeholder="Emergency contact person" value={values.emergency_contact_name || ""} onChange={(e) => onChange("emergency_contact_name", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Emergency Contact Phone</label>
            <input style={inputStyle} placeholder="Emergency phone number" value={values.emergency_contact_phone || ""} onChange={(e) => onChange("emergency_contact_phone", e.target.value)} />
          </div>
        </div>
      </div>

      <div style={sectionBoxStyle}>
        <h4 style={sectionTitleStyle}>Academic & Professional Qualifications</h4>
        <div className="uf-grid-2">
          <div>
            <label style={labelStyle}>Highest Qualification</label>
            <select style={inputStyle} value={values.qualification || ""} onChange={(e) => onChange("qualification", e.target.value)}>
              <option value="">Select qualification</option>
              <option value="Bachelor's Degree (BSc/BA)">Bachelor's Degree (BSc/BA)</option>
              <option value="Master's Degree (MSc/MA)">Master's Degree (MSc/MA)</option>
              <option value="Doctorate (PhD)">Doctorate (PhD)</option>
              <option value="Professor">Professor</option>
              <option value="Diploma / TVET">Diploma / TVET</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Field of Specialization</label>
            <input style={inputStyle} placeholder="e.g. Computer Science / Mathematics" value={values.specialization || ""} onChange={(e) => onChange("specialization", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Graduated University / Institution</label>
            <input style={inputStyle} placeholder="University or college name" value={values.university_graduated || ""} onChange={(e) => onChange("university_graduated", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Graduation Year</label>
            <input style={inputStyle} placeholder="e.g. 2020" value={values.graduation_year || ""} onChange={(e) => onChange("graduation_year", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Years of Experience</label>
            <input style={inputStyle} placeholder="e.g. 5 years" value={values.years_of_experience || ""} onChange={(e) => onChange("years_of_experience", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Employment Type</label>
            <select style={inputStyle} value={values.employment_type || ""} onChange={(e) => onChange("employment_type", e.target.value)}>
              <option value="">Select employment type</option>
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time</option>
              <option value="Visiting">Visiting</option>
              <option value="Contract">Contract</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Hire / Joining Date</label>
            <input style={inputStyle} type="date" value={values.hire_date || ""} onChange={(e) => onChange("hire_date", e.target.value)} />
          </div>
        </div>
      </div>

      <div style={sectionBoxStyle}>
        <h4 style={sectionTitleStyle}>Educational Document (Upload as Image)</h4>
        <div style={{ padding: "12px", backgroundColor: "white", border: "1px dashed #b0bec5", borderRadius: "8px" }}>
          <label style={labelStyle}>Degree / Educational Certificate / Transcript (Image)</label>
          {docImg ? (
            <div style={{ marginTop: "6px" }}>
              <img
                src={docImg}
                alt="Teacher Educational Document"
                style={{ width: "100%", maxHeight: "180px", objectFit: "contain", borderRadius: "6px", border: "1px solid #e0e0e0", backgroundColor: "#fafafa" }}
              />
              <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                <label style={{ flex: 1, padding: "7px 10px", backgroundColor: "#042954", color: "white", borderRadius: "4px", cursor: "pointer", fontSize: "12px", textAlign: "center" }}>
                  Replace Image
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageUpload} />
                </label>
                <button
                  type="button"
                  onClick={() => onChange("teacher_education_doc_image", "")}
                  style={{ padding: "7px 10px", backgroundColor: "#e53935", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <label style={{ display: "block", marginTop: "6px", padding: "12px", backgroundColor: "#eef3fb", color: "#042954", borderRadius: "6px", cursor: "pointer", fontSize: "13px", textAlign: "center", fontWeight: "bold" }}>
              📷 Upload Educational Document Image
              <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageUpload} />
            </label>
          )}
        </div>
      </div>
    </>
  );
}

export default TeacherDetailFields;
