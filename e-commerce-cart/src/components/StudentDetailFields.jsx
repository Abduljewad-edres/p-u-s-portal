import React from "react";

export const INITIAL_STUDENT_DETAILS = {
  date_of_birth: "",
  place_of_birth: "",
  nationality: "",
  address: "",
  fayida_fan_number: "",
  economic_status: "",
  emergency_contact_name: "",
  emergency_contact_phone: "",
  primary_school_name: "",
  primary_school_year: "",
  secondary_school_name: "",
  secondary_school_year: "",
  education_background: "",
  national_exam_score: "",
  father_name: "",
  father_phone: "",
  father_occupation: "",
  father_address: "",
  mother_name: "",
  mother_phone: "",
  mother_occupation: "",
  mother_address: "",
  transcript_9_12_image: "",
  national_exam_doc_image: "",
};

export function pickStudentDetails(source = {}) {
  const result = {};
  for (const key of Object.keys(INITIAL_STUDENT_DETAILS)) {
    if (source[key] !== undefined) {
      result[key] = source[key] || null;
    }
  }
  return result;
}

function compressDocumentImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.onload = (ev) => {
      const rawDataUrl = ev.target.result;
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 1200;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext("2d");
          if (!ctx) return resolve(rawDataUrl);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.85));
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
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

function StudentDetailFields({ values, onChange, inputStyle, labelStyle }) {
  const handleImageUpload = async (field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressDocumentImage(file);
      onChange(field, dataUrl);
    } catch {
      alert("Could not read image file. Please try another image.");
    } finally {
      e.target.value = "";
    }
  };

  const renderDocUpload = (field, title) => {
    const imgSrc = values[field];
    return (
      <div style={{ padding: "12px", backgroundColor: "white", border: "1px dashed #b0bec5", borderRadius: "8px" }}>
        <label style={labelStyle}>{title}</label>
        {imgSrc ? (
          <div style={{ marginTop: "6px" }}>
            <img
              src={imgSrc}
              alt={title}
              style={{ width: "100%", maxHeight: "150px", objectFit: "contain", borderRadius: "6px", border: "1px solid #e0e0e0", backgroundColor: "#fafafa" }}
            />
            <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
              <label style={{ flex: 1, padding: "7px 10px", backgroundColor: "#042954", color: "white", borderRadius: "4px", cursor: "pointer", fontSize: "12px", textAlign: "center" }}>
                Replace Image
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleImageUpload(field, e)} />
              </label>
              <button
                type="button"
                onClick={() => onChange(field, "")}
                style={{ padding: "7px 10px", backgroundColor: "#e53935", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}
              >
                Remove
              </button>
            </div>
          </div>
        ) : (
          <label style={{ display: "block", marginTop: "6px", padding: "12px", backgroundColor: "#eef3fb", color: "#042954", borderRadius: "6px", cursor: "pointer", fontSize: "13px", textAlign: "center", fontWeight: "bold" }}>
            📷 Upload Image
            <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleImageUpload(field, e)} />
          </label>
        )}
      </div>
    );
  };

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
            <input style={inputStyle} placeholder="Region / Zone / City / Town" value={values.place_of_birth || ""} onChange={(e) => onChange("place_of_birth", e.target.value)} />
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
            <label style={labelStyle}>Economic Status</label>
            <select style={inputStyle} value={values.economic_status || ""} onChange={(e) => onChange("economic_status", e.target.value)}>
              <option value="">Select economic status</option>
              <option value="Low Income">Low Income</option>
              <option value="Middle Income">Middle Income</option>
              <option value="High Income">High Income</option>
              <option value="Scholarship / Sponsored">Scholarship / Sponsored</option>
              <option value="Self-Sponsored">Self-Sponsored</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Emergency Contact Name</label>
            <input style={inputStyle} placeholder="Contact person full name" value={values.emergency_contact_name || ""} onChange={(e) => onChange("emergency_contact_name", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Emergency Contact Phone</label>
            <input style={inputStyle} placeholder="Emergency phone number" value={values.emergency_contact_phone || ""} onChange={(e) => onChange("emergency_contact_phone", e.target.value)} />
          </div>
        </div>
      </div>

      <div style={sectionBoxStyle}>
        <h4 style={sectionTitleStyle}>Educational Background</h4>
        <div className="uf-grid-2">
          <div>
            <label style={labelStyle}>Primary School Name</label>
            <input style={inputStyle} placeholder="Name of primary school" value={values.primary_school_name || ""} onChange={(e) => onChange("primary_school_name", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Primary Completion Year</label>
            <input style={inputStyle} placeholder="e.g. 2018" value={values.primary_school_year || ""} onChange={(e) => onChange("primary_school_year", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Secondary School Name</label>
            <input style={inputStyle} placeholder="Name of secondary / high school" value={values.secondary_school_name || ""} onChange={(e) => onChange("secondary_school_name", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Secondary Completion Year</label>
            <input style={inputStyle} placeholder="e.g. 2022" value={values.secondary_school_year || ""} onChange={(e) => onChange("secondary_school_year", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Previous Educational Background / Stream</label>
            <input style={inputStyle} placeholder="e.g. Natural Science / Social Science / TVET" value={values.education_background || ""} onChange={(e) => onChange("education_background", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>National Exam Score / Result</label>
            <input style={inputStyle} placeholder="e.g. 485 / 600" value={values.national_exam_score || ""} onChange={(e) => onChange("national_exam_score", e.target.value)} />
          </div>
        </div>
      </div>

      <div style={sectionBoxStyle}>
        <h4 style={sectionTitleStyle}>Family Information (Father & Mother)</h4>
        <div className="uf-grid-2">
          <div>
            <label style={labelStyle}>Father's Full Name</label>
            <input style={inputStyle} placeholder="Father's full name" value={values.father_name || ""} onChange={(e) => onChange("father_name", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Father's Phone</label>
            <input style={inputStyle} placeholder="Father's phone number" value={values.father_phone || ""} onChange={(e) => onChange("father_phone", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Father's Occupation</label>
            <input style={inputStyle} placeholder="Father's occupation" value={values.father_occupation || ""} onChange={(e) => onChange("father_occupation", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Father's Address</label>
            <input style={inputStyle} placeholder="Father's residential address" value={values.father_address || ""} onChange={(e) => onChange("father_address", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Mother's Full Name</label>
            <input style={inputStyle} placeholder="Mother's full name" value={values.mother_name || ""} onChange={(e) => onChange("mother_name", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Mother's Phone</label>
            <input style={inputStyle} placeholder="Mother's phone number" value={values.mother_phone || ""} onChange={(e) => onChange("mother_phone", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Mother's Occupation</label>
            <input style={inputStyle} placeholder="Mother's occupation" value={values.mother_occupation || ""} onChange={(e) => onChange("mother_occupation", e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Mother's Address</label>
            <input style={inputStyle} placeholder="Mother's residential address" value={values.mother_address || ""} onChange={(e) => onChange("mother_address", e.target.value)} />
          </div>
        </div>
      </div>

      <div style={sectionBoxStyle}>
        <h4 style={sectionTitleStyle}>Educational Documents (Upload as Image)</h4>
        <div className="uf-grid-2">
          {renderDocUpload("transcript_9_12_image", "Transcript of Grade 9–12 (Image)")}
          {renderDocUpload("national_exam_doc_image", "National Examination Document (Image)")}
        </div>
      </div>
    </>
  );
}

export default StudentDetailFields;
