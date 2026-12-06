import React, { useState, useEffect } from "react";
import api from "../services/api";

function ProfileTab({ user, role, fields }) {
  const storageKey = `profile_photo_${user?.id || role}`;
  const [photo, setPhoto] = useState(() => localStorage.getItem(storageKey) || null);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      localStorage.setItem(storageKey, ev.target.result);
      setPhoto(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = () => {
    localStorage.removeItem(storageKey);
    setPhoto(null);
  };

  return (
    <div style={{ backgroundColor: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", marginBottom: "20px" }}>
      <h3 style={{ marginTop: 0, fontSize: "18px", color: "#042954", borderBottom: "2px solid #f0f1f3", paddingBottom: "12px" }}>👤 My Profile</h3>
      <div style={{ display: "flex", gap: "30px", alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "120px", height: "120px", borderRadius: "50%", border: "3px solid #042954", overflow: "hidden", backgroundColor: "#f0f1f3", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {photo
              ? <img src={photo} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : <span style={{ fontSize: "48px" }}>👤</span>}
          </div>
          <label style={{ padding: "8px 16px", backgroundColor: "#042954", color: "white", borderRadius: "4px", cursor: "pointer", fontSize: "13px" }}>
            {photo ? "Change Photo" : "Upload Photo"}
            <input type="file" accept="image/*" onChange={handlePhoto} style={{ display: "none" }} />
          </label>
          {photo && (
            <button onClick={handleRemove} style={{ padding: "6px 14px", backgroundColor: "#e53935", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}>
              Remove
            </button>
          )}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", flex: 1, minWidth: "260px" }}>
          {fields.map(([label, value]) => (
            <div key={label} style={{ padding: "12px", backgroundColor: "#f8faff", borderRadius: "6px", border: "1px solid #e1e8f0" }}>
              <p style={{ margin: 0, fontSize: "11px", color: "#888", textTransform: "uppercase" }}>{label}</p>
              <p style={{ margin: "4px 0 0", fontWeight: "bold", color: "#042954" }}>{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StudentDashboard() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user")) || { full_name: "Student", roll_number: "#0000" });
  const [activeTab, setActiveTab] = useState("dashboard");

  const [notices, setNotices]               = useState([]);
  const [performance, setPerformance]       = useState([]);
  const [attendance, setAttendance]         = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [assignments, setAssignments]       = useState([]);
  const [submitFiles, setSubmitFiles]       = useState({});
  const [evalTeachers, setEvalTeachers]     = useState([]);
  const [evalForm, setEvalForm]             = useState({});
  const [evalSent, setEvalSent]             = useState({});
  const [financial, setFinancial]           = useState([]);

  const [report, setReport] = useState({ category: "Class Issue", subject: "", message: "" });
  const [reportSent, setReportSent] = useState(false);

  const [receiptModal, setReceiptModal] = useState(null);
  const [receiptImage, setReceiptImage] = useState(null);
  const [paymentMessages, setPaymentMessages] = useState([]);

  // Semester transition payment gate
  const [enrollmentEligibility, setEnrollmentEligibility] = useState({ can_enroll: true, blocking_fee: null });

  const [showCalendar, setShowCalendar] = useState(false);
  const [calMonth, setCalMonth] = useState(new Date());

  const fetchNotices          = () => api.get("/notices?audience=student").then(r => setNotices(r.data)).catch(() => {});
  const fetchPerformance      = () => api.get(`/student/performance/${user.id}`).then(r => setPerformance(r.data)).catch(() => {});
  const fetchAttendance       = () => api.get(`/student/attendance/${user.id}`).then(r => setAttendance(r.data)).catch(() => {});
  const fetchEnrolledCourses  = () => api.get(`/student/enrolled-courses/${user.id}`).then(r => setEnrolledCourses(r.data)).catch(() => {});
  const fetchAvailableCourses = () => api.get(`/student/available-courses/${user.id}`).then(r => setAvailableCourses(r.data)).catch(() => {});
  const fetchAssignments      = () => api.get(`/student/assignments/${user.id}`).then(r => setAssignments(r.data)).catch(() => {});
  const fetchEvalTeachers     = () => api.get(`/student/evaluation-teachers/${user.id}`).then(r => setEvalTeachers(r.data)).catch(() => {});
  const fetchFinancial = () => api.get(`/student/financial/${user.id}`).then(r => {
    setFinancial(r.data);
    setPaymentMessages(r.data.filter(f => f.status === 'paid' && f.payment_message));
  }).catch(() => {});
  const fetchEnrollmentEligibility = () => api.get(`/student/enrollment-eligibility/${user.id}`)
    .then(r => setEnrollmentEligibility(r.data))
    .catch(() => setEnrollmentEligibility({ can_enroll: true, blocking_fee: null }));

  // Refresh user profile from server on mount so year/semester is always up-to-date
  useEffect(() => {
    if (!user.id) return;
    api.get(`/student/profile/${user.id}`).then(r => {
      const updated = { ...user, ...r.data };
      setUser(updated);
      localStorage.setItem("user", JSON.stringify(updated));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    fetchNotices();
    if (activeTab === "dashboard")    { fetchPerformance(); fetchAttendance(); fetchEnrolledCourses(); fetchFinancial(); }
    if (activeTab === "courses")      { fetchEnrollmentEligibility(); fetchEnrolledCourses(); fetchAvailableCourses(); }
    if (activeTab === "assignments")  fetchAssignments();
    if (activeTab === "grades")       fetchPerformance();
    if (activeTab === "attendance")   fetchAttendance();
    if (activeTab === "financial")    fetchFinancial();
    if (activeTab === "evaluation")   fetchEvalTeachers();
  }, [activeTab]);

  const handleSubmitAssignment = async (assignment_id, file_data, file_name) => {
    const check = await api.get("/settings/allow_assignment_submit").catch(() => ({ data: { enabled: true } }));
    if (!check.data.enabled) return alert("Assignment submission is currently closed by the administrator.");
    if (!file_data) return alert("Please attach a file before submitting.");
    await api.post("/student/submit-assignment", { assignment_id, student_id: user.id, file_data, file_name });
    setSubmitFiles(prev => { const n = {...prev}; delete n[assignment_id]; return n; });
    fetchAssignments();
  };

  const handleEnroll = async (course_id) => {
    const check = await api.get("/settings/allow_course_enrollment").catch(() => ({ data: { enabled: true } }));
    if (!check.data.enabled) return alert("Course enrollment is currently closed by the administrator.");
    // Check semester transition payment gate
    if (!enrollmentEligibility.can_enroll) return alert("You must pay your semester fee first before enrolling in courses.");
    await api.post("/student/enroll", { student_id: user.id, course_id });
    fetchEnrolledCourses(); fetchAvailableCourses();
  };

  const handleUnenroll = async (course_id) => {
    const check = await api.get("/settings/allow_course_enrollment").catch(() => ({ data: { enabled: true } }));
    if (!check.data.enabled) return alert("Course enrollment changes are currently closed by the administrator.");
    if (!window.confirm("Drop this course?")) return;
    await api.delete("/student/unenroll", { data: { student_id: user.id, course_id } });
    fetchEnrolledCourses(); fetchAvailableCourses();
  };

  const overallAttendance = attendance.length > 0
    ? Math.round(attendance.reduce((sum, a) => sum + parseFloat(a.percentage || 0), 0) / attendance.length)
    : 0;

  const handleReceiptSubmit = async () => {
    if (!receiptImage) return alert("Please upload a receipt image first.");
    await api.put(`/student/financial/${receiptModal.id}/receipt`, { receipt_image: receiptImage });
    setReceiptModal(null); setReceiptImage(null);
    fetchFinancial();
    alert("Receipt submitted! Awaiting admin confirmation.");
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!report.subject.trim() || !report.message.trim()) return alert("Subject and message are required.");
    try {
      await api.post("/student/report", {
        student_id: user.id,
        student_name: user.full_name,
        roll_number: user.roll_number,
        category: report.category,
        subject: report.subject,
        message: report.message,
      });
      setReport({ category: "Class Issue", subject: "", message: "" });
      setReportSent(true);
      setTimeout(() => setReportSent(false), 4000);
    } catch { alert("Failed to send report. Please try again."); }
  };

  const sidebarItems = [
    { key: "dashboard",   icon: "📊", label: "Dashboard" },
    { key: "courses",     icon: "📚", label: "My Courses" },
    { key: "assignments", icon: "📝", label: "Assignments" },
    { key: "grades",      icon: "💯", label: "My Grades" },
    { key: "attendance",  icon: "📅", label: "Attendance" },
    { key: "notices",     icon: "📢", label: "Notice Board" },
    { key: "financial",   icon: "💰", label: "My Fees" },
    { key: "evaluation",  icon: "⭐", label: "Teacher Evaluation" },
    { key: "report",      icon: "🚨", label: "Report Issue" },
    { key: "profile",     icon: "👤", label: "Profile" },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "Arial", backgroundColor: "#f0f1f3" }}>

      {/* SIDEBAR */}
      <div style={{ width: "240px", backgroundColor: "#042954", color: "white", flexShrink: 0 }}>
        <div style={{ padding: "20px", backgroundColor: "#ffc107", color: "#042954", fontWeight: "bold", textAlign: "center", fontSize: "20px" }}>
          UniFlow <span style={{ fontSize: "12px" }}>STUDENT</span>
        </div>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {sidebarItems.map(item => (
            <li key={item.key} onClick={() => setActiveTab(item.key)} style={{
              padding: "15px 25px", cursor: "pointer", borderBottom: "1px solid #05366d",
              fontSize: "14px", display: "flex", alignItems: "center", gap: "10px",
              backgroundColor: activeTab === item.key ? "#001f3f" : "transparent",
              color: activeTab === item.key ? "#ffc107" : "white",
              fontWeight: activeTab === item.key ? "bold" : "normal"
            }}>
              {item.icon} {item.label}
            </li>
          ))}
        </ul>
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, overflow: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 30px", backgroundColor: "white", boxShadow: "0 2px 5px rgba(0,0,0,0.08)" }}>
          <div>
            <h2 style={{ margin: 0, color: "#042954" }}>Welcome, {user.full_name}!</h2>
            <p style={{ margin: 0, color: "#888", fontSize: "13px" }}>Roll No: {user.roll_number} | Section: {user.section || "—"}</p>
          </div>
          <div style={{ position: "relative" }}>
            <button style={portalBtn} onClick={() => setShowCalendar(v => !v)}>
              📅 University Calendar
            </button>
            {showCalendar && (() => {
              const year  = calMonth.getFullYear();
              const month = calMonth.getMonth();
              const firstDay = new Date(year, month, 1).getDay();
              const daysInMonth = new Date(year, month + 1, 0).getDate();
              const today = new Date();
              const isToday = (d) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
              const cells = [];
              for (let i = 0; i < firstDay; i++) cells.push(null);
              for (let d = 1; d <= daysInMonth; d++) cells.push(d);
              const monthName = calMonth.toLocaleString("default", { month: "long", year: "numeric" });
              return (
                <div style={{ position: "absolute", right: 0, top: "44px", zIndex: 999, backgroundColor: "white", borderRadius: "10px", boxShadow: "0 8px 30px rgba(0,0,0,0.15)", padding: "16px", width: "280px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                    <button onClick={() => setCalMonth(new Date(year, month - 1, 1))} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "18px", color: "#042954" }}>‹</button>
                    <span style={{ fontWeight: "bold", color: "#042954", fontSize: "14px" }}>{monthName}</span>
                    <button onClick={() => setCalMonth(new Date(year, month + 1, 1))} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "18px", color: "#042954" }}>›</button>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px", textAlign: "center" }}>
                    {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d => (
                      <div key={d} style={{ fontSize: "11px", fontWeight: "bold", color: "#888", padding: "4px 0" }}>{d}</div>
                    ))}
                    {cells.map((d, i) => (
                      <div key={i} style={{
                        padding: "6px 0", fontSize: "13px", borderRadius: "50%",
                        backgroundColor: d && isToday(d) ? "#042954" : "transparent",
                        color: d && isToday(d) ? "white" : d ? "#333" : "transparent",
                        fontWeight: d && isToday(d) ? "bold" : "normal",
                      }}>{d || ""}</div>
                    ))}
                  </div>
                  <div style={{ marginTop: "12px", borderTop: "1px solid #f0f0f0", paddingTop: "10px" }}>
                    <div style={{ fontSize: "12px", fontWeight: "bold", color: "#042954", marginBottom: "6px" }}>Academic Events</div>
                    {[
                      { label: "Mid-Term Exams",    date: "Week 8"  },
                      { label: "Final Exams",        date: "Week 16" },
                      { label: "Result Declaration", date: "Week 18" },
                      { label: "Semester Break",     date: "Week 19" },
                    ].map(ev => (
                      <div key={ev.label} style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#555", padding: "3px 0" }}>
                        <span>📌 {ev.label}</span>
                        <span style={{ color: "#888" }}>{ev.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        <div style={{ padding: "30px" }}>

          {/* DASHBOARD */}
          {activeTab === "dashboard" && (
            <>
              <div style={{ display: "flex", gap: "20px", marginBottom: "25px" }}>
                <div style={{ ...metricCard, borderLeft: "6px solid #4caf50" }}>
                  <p style={cardLabel}>Overall Attendance</p>
                  <h3 style={cardValue}>{overallAttendance}%</h3>
                  <span style={{ color: overallAttendance >= 75 ? "#4caf50" : "#e53935", fontSize: "12px" }}>
                    {overallAttendance >= 75 ? "Good Standing" : "Below Minimum"}
                  </span>
                </div>
                <div style={{ ...metricCard, borderLeft: "6px solid #2196f3" }}>
                  <p style={cardLabel}>Courses Enrolled</p>
                  <h3 style={cardValue}>{enrolledCourses.length}</h3>
                  <span style={{ color: "#2196f3", fontSize: "12px" }}>Current Semester</span>
                </div>
                <div style={{ ...metricCard, borderLeft: "6px solid #ff9800" }}>
                  <p style={cardLabel}>Grades Recorded</p>
                  <h3 style={cardValue}>{performance.length}</h3>
                  <span style={{ color: "#ff9800", fontSize: "12px" }}>Subjects graded</span>
                </div>
                <div style={{ ...metricCard, borderLeft: "6px solid #9c27b0" }}>
                  <p style={cardLabel}>Pending Fees</p>
                  <h3 style={cardValue}>{financial.filter(f => f.status === "pending").length}</h3>
                  <span style={{ color: "#9c27b0", fontSize: "12px" }}>Unpaid invoices</span>
                </div>
              </div>

              <div style={{ display: "flex", gap: "25px" }}>
                <div style={{ ...panel, flex: 1.5 }}>
                  <h3 style={panelTitle}>📢 Latest Notices</h3>
                  {notices.length === 0
                    ? <p style={emptyMsg}>No announcements yet.</p>
                    : notices.slice(0, 3).map((n, i) => (
                      <div key={i} style={noticeCard}>
                        <div style={{ fontWeight: "bold", color: "#042954" }}>{n.title}</div>
                        <p style={{ fontSize: "13px", color: "#444", margin: "5px 0" }}>{n.content}</p>
                        <small style={{ color: "#888" }}>{new Date(n.created_at).toLocaleDateString()}</small>
                      </div>
                    ))}
                </div>
                <div style={{ ...panel, flex: 1 }}>
                  <h3 style={panelTitle}>📝 Recent Grades</h3>
                  {performance.length === 0
                    ? <p style={emptyMsg}>No grades yet.</p>
                    : performance.slice(0, 5).map((p, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f0f0f0" }}>
                        <span style={{ fontSize: "14px" }}>{p.course_name}</span>
                        <span style={{ fontWeight: "bold", color: "#042954" }}>{p.grade}</span>
                      </div>
                    ))}
                </div>
              </div>
            </>
          )}

          {/* MY COURSES */}
          {activeTab === "courses" && (
            <>
              {/* ── Semester Transition Payment Gate ── */}
              {!enrollmentEligibility.can_enroll && (
                <div style={{ backgroundColor: "#fff3e0", border: "2px solid #ffa726", borderRadius: "10px", padding: "24px 28px", marginBottom: "20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                    <span style={{ fontSize: "28px" }}>🔒</span>
                    <div>
                      <div style={{ fontWeight: "bold", fontSize: "17px", color: "#e65100" }}>Enrollment Locked — Pay Your Semester Fee First</div>
                      <div style={{ fontSize: "13px", color: "#bf360c", marginTop: "3px" }}>
                        Pay your payment first to enroll courses
                      </div>
                    </div>
                  </div>
                  {enrollmentEligibility.blocking_fee && (
                    <div style={{ backgroundColor: "white", border: "1px solid #ffe0b2", borderRadius: "8px", padding: "14px 18px", marginBottom: "14px" }}>
                      <div style={{ fontSize: "14px", color: "#555" }}>
                        <strong>Pending Fee:</strong> {enrollmentEligibility.blocking_fee.description || "Semester Fee"}
                        &nbsp;—&nbsp; <strong>ETB {enrollmentEligibility.blocking_fee.amount}</strong>
                        &nbsp;(Year {enrollmentEligibility.blocking_fee.year_of_study}, Semester {enrollmentEligibility.blocking_fee.semester})
                      </div>
                      <div style={{ marginTop: "8px", fontSize: "13px" }}>
                        {enrollmentEligibility.blocking_fee.receipt_submitted
                          ? <span style={{ color: "#f57f17", fontWeight: "bold" }}>⏳ Receipt submitted — awaiting admin approval</span>
                          : <span style={{ color: "#e53935" }}>Receipt not yet uploaded</span>}
                      </div>
                    </div>
                  )}
                  <div style={{ fontSize: "13px", color: "#666" }}>
                    Go to <strong>My Fees</strong> to upload your payment receipt. Once the admin approves it, you will be able to enroll in courses for the new semester.
                    <button onClick={() => setActiveTab("financial")}
                      style={{ marginLeft: "10px", padding: "6px 16px", backgroundColor: "#e65100", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "13px", fontWeight: "bold" }}>
                      Go to My Fees →
                    </button>
                  </div>
                </div>
              )}

              <div style={panel}>
                <h3 style={panelTitle}>✅ Enrolled Courses ({enrolledCourses.length})</h3>
                {enrolledCourses.length === 0
                  ? <p style={emptyMsg}>You haven't enrolled in any courses yet. Browse available courses below.</p>
                  : <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "15px" }}>
                      {enrolledCourses.map(c => (
                        <div key={c.id} style={{ padding: "20px", backgroundColor: "#f0fff4", border: "1px solid #a5d6a7", borderRadius: "8px", borderTop: "4px solid #4caf50" }}>
                          <h4 style={{ margin: "0 0 8px", color: "#042954" }}>{c.course_name}</h4>
                          <p style={{ margin: "4px 0", fontSize: "13px", color: "#666" }}>Code: {c.course_code}</p>
                          <p style={{ margin: "4px 0", fontSize: "13px", color: "#666" }}>Credits: {c.credits}</p>
                          <p style={{ margin: "4px 0", fontSize: "13px", color: "#666" }}>Teacher: {c.teacher_name || "TBA"}</p>
                          <p style={{ margin: "4px 0", fontSize: "13px", color: "#666" }}>Section: {c.section || "—"}</p>
                          <button onClick={() => handleUnenroll(c.id)}
                            style={{ marginTop: "10px", padding: "6px 14px", backgroundColor: "#e53935", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}>
                            Drop Course
                          </button>
                        </div>
                      ))}
                    </div>}
              </div>

              <div style={panel}>
                <h3 style={panelTitle}>📚 Available Courses</h3>
                {!enrollmentEligibility.can_enroll ? (
                  <div style={{ textAlign: "center", padding: "30px", color: "#e65100" }}>
                    <div style={{ fontSize: "40px", marginBottom: "10px" }}>🔒</div>
                    <div style={{ fontWeight: "bold", fontSize: "16px" }}>Pay your payment first to enroll courses</div>
                    <div style={{ fontSize: "13px", color: "#999", marginTop: "6px" }}>
                      After the admin approves your payment, courses will be visible here.
                    </div>
                  </div>
                ) : availableCourses.length === 0
                  ? <p style={emptyMsg}>No more courses available to enroll in for your current Year/Semester.</p>
                  : <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "15px" }}>
                      {availableCourses.map(c => (
                        <div key={c.id} style={{ padding: "20px", backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "8px", borderTop: "4px solid #042954" }}>
                          <h4 style={{ margin: "0 0 8px", color: "#042954" }}>{c.course_name}</h4>
                          <p style={{ margin: "4px 0", fontSize: "13px", color: "#666" }}>Code: {c.course_code}</p>
                          <p style={{ margin: "4px 0", fontSize: "13px", color: "#666" }}>Credits: {c.credits}</p>
                          <p style={{ margin: "4px 0", fontSize: "13px", color: "#666" }}>Teacher: {c.teacher_name || "TBA"}</p>
                          <p style={{ margin: "4px 0", fontSize: "13px", color: "#666" }}>Section: {c.section || "—"}</p>
                          {c.year_of_study && <p style={{ margin: "4px 0", fontSize: "12px", color: "#1976d2", fontWeight: "bold" }}>📅 Year {c.year_of_study} — Semester {c.semester}</p>}
                          <button onClick={() => handleEnroll(c.id)}
                            style={{ marginTop: "10px", padding: "6px 14px", backgroundColor: "#042954", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}>
                            Enroll
                          </button>
                        </div>
                      ))}
                    </div>}
              </div>
            </>
          )}

          {/* ASSIGNMENTS */}
          {activeTab === "assignments" && (
            <div style={panel}>
              <h3 style={panelTitle}>📝 Assignments</h3>
              {assignments.length === 0
                ? <p style={emptyMsg}>No assignments posted yet.</p>
                : <table style={tableStyle}>
                    <thead><tr style={theadRow}>
                      <th style={th}>Title</th><th style={th}>Course</th>
                      <th style={th}>Due Date</th><th style={th}>Assignment File</th>
                      <th style={th}>Status</th><th style={th}>Action</th>
                    </tr></thead>
                    <tbody>
                      {assignments.map(a => (
                        <tr key={a.id}>
                          <td style={td}>{a.title}</td>
                          <td style={td}>{a.course_name}</td>
                          <td style={td}>{a.due_date ? new Date(a.due_date).toLocaleDateString() : "—"}</td>
                          <td style={td}>
                            {a.has_file
                              ? <button onClick={async () => {
                                  const res = await api.get(`/assignments/${a.id}/file`);
                                  const link = document.createElement('a');
                                  link.href = res.data.file_data;
                                  link.download = res.data.file_name;
                                  link.click();
                                }} style={{ background: "none", border: "none", color: "#042954", cursor: "pointer", fontSize: "13px" }}>
                                  📎 {a.file_name}
                                </button>
                              : <span style={{ color: "#aaa", fontSize: "12px" }}>No file</span>}
                          </td>
                          <td style={td}>
                            <span style={{ padding: "3px 8px", borderRadius: "4px", fontSize: "12px",
                              backgroundColor: a.submitted ? "#e8f5e9" : "#fff8e1",
                              color: a.submitted ? "#2e7d32" : "#f57f17" }}>
                              {a.submitted ? `Submitted${a.submission_file_name ? ` (${a.submission_file_name})` : ""}` : "Pending"}
                            </span>
                          </td>
                          <td style={td}>
                            {!a.submitted && (
                              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                                <label style={{ padding: "6px 10px", border: "1px solid #ddd", borderRadius: "4px", cursor: "pointer", backgroundColor: "#f8faff", fontSize: "12px", color: "#042954", textAlign: "center" }}>
                                  📎 {submitFiles[a.id]?.file_name || "Attach File"}
                                  <input type="file" style={{ display: "none" }} onChange={e => {
                                    const file = e.target.files[0];
                                    if (!file) return;
                                    const reader = new FileReader();
                                    reader.onload = ev => setSubmitFiles(prev => ({ ...prev, [a.id]: { file_data: ev.target.result, file_name: file.name } }));
                                    reader.readAsDataURL(file);
                                  }} />
                                </label>
                                <button
                                  onClick={() => handleSubmitAssignment(a.id, submitFiles[a.id]?.file_data, submitFiles[a.id]?.file_name)}
                                  style={submitBtn}>
                                  Submit
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>}
            </div>
          )}

          {/* MY GRADES */}
          {activeTab === "grades" && (
            <div style={panel}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 style={{ ...panelTitle, margin: 0 }}>💯 My Grades</h3>
                {performance.length > 0 && (
                  <button onClick={() => {
                    const w = window.open('', '_blank');
                    const grouped = performance.reduce((acc, p) => {
                      const key = `Year ${p.year_of_study || '?'} — Semester ${p.semester || '?'}`;
                      if (!acc[key]) acc[key] = [];
                      acc[key].push(p);
                      return acc;
                    }, {});
                    const rows = Object.entries(grouped).map(([label, grades]) => `
                      <h3 style="color:#042954;background:#e3f2fd;padding:8px 14px;border-radius:6px;margin:20px 0 10px">${label}</h3>
                      <table border="1" cellpadding="8" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:13px">
                        <thead style="background:#042954;color:white"><tr><th>Course</th><th>Code</th><th>Mid</th><th>Final</th><th>Assign.</th><th>Quiz</th><th>Total</th><th>Grade</th><th>Remarks</th></tr></thead>
                        <tbody>${grades.map(p => `<tr><td>${p.course_name||'—'}</td><td>${p.course_code||'—'}</td><td>${p.mid??'—'}</td><td>${p.final??'—'}</td><td>${p.assignment??'—'}</td><td>${p.quiz??'—'}</td><td><b>${p.total??'—'}</b></td><td><b style="color:#042954">${p.grade||'—'}</b></td><td>${p.remarks||'—'}</td></tr>`).join('')}</tbody>
                      </table>`).join('');
                    w.document.write(`<!DOCTYPE html><html><head><title>Grade Report — ${user.full_name}</title><style>body{font-family:Arial,sans-serif;padding:30px}th,td{border:1px solid #ddd;padding:8px}</style></head><body>
                      <div style="text-align:center;margin-bottom:24px"><h1 style="color:#042954;margin:0">UniFlow University</h1><h2 style="margin:6px 0">Official Grade Report</h2>
                      <p><b>Student:</b> ${user.full_name} | <b>Roll No:</b> ${user.roll_number} | <b>Section:</b> ${user.section||'—'}</p><p style="color:#888;font-size:13px">Printed: ${new Date().toLocaleDateString()}</p><hr></div>
                      ${rows}<script>window.onload=()=>{window.print();}</script></body></html>`);
                    w.document.close();
                  }} style={{ padding: "8px 18px", backgroundColor: "#042954", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "bold" }}>
                    🖨️ Print All Grades
                  </button>
                )}
              </div>
              {performance.length === 0
                ? <p style={emptyMsg}>No grades recorded yet.</p>
                : (() => {
                    const grouped = performance.reduce((acc, p) => {
                      const key = `Year ${p.year_of_study || '?'} — Semester ${p.semester || '?'}`;
                      if (!acc[key]) acc[key] = [];
                      acc[key].push(p);
                      return acc;
                    }, {});
                    return Object.entries(grouped).map(([label, grades]) => (
                      <div key={label} style={{ marginBottom: "24px" }}>
                        {/* Semester header with its own print button */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: "#e3f2fd", padding: "8px 14px", borderRadius: "6px", marginBottom: "10px" }}>
                          <h4 style={{ color: "#042954", margin: 0, fontSize: "14px" }}>📅 {label}</h4>
                          <button onClick={() => {
                            const w = window.open('', '_blank');
                            w.document.write(`<!DOCTYPE html><html><head><title>${label} — ${user.full_name}</title><style>body{font-family:Arial,sans-serif;padding:30px}th,td{border:1px solid #ddd;padding:8px}table{width:100%;border-collapse:collapse}</style></head><body>
                              <div style="text-align:center;margin-bottom:20px">
                                <h1 style="color:#042954;margin:0">UniFlow University</h1>
                                <h2 style="margin:6px 0">${label} — Grade Report</h2>
                                <p><b>Student:</b> ${user.full_name} &nbsp;|&nbsp; <b>Roll No:</b> ${user.roll_number} &nbsp;|&nbsp; <b>Section:</b> ${user.section||'—'}</p>
                                <p style="color:#888;font-size:13px">Printed: ${new Date().toLocaleDateString()}</p><hr>
                              </div>
                              <table border="1" cellpadding="8" cellspacing="0">
                                <thead style="background:#042954;color:white"><tr><th>Course</th><th>Code</th><th>Mid</th><th>Final</th><th>Assign.</th><th>Quiz</th><th>Total</th><th>Grade</th><th>Remarks</th></tr></thead>
                                <tbody>${grades.map(p => `<tr><td>${p.course_name||'—'}</td><td>${p.course_code||'—'}</td><td>${p.mid??'—'}</td><td>${p.final??'—'}</td><td>${p.assignment??'—'}</td><td>${p.quiz??'—'}</td><td><b>${p.total??'—'}</b></td><td><b style="color:#042954;font-size:15px">${p.grade||'—'}</b></td><td>${p.remarks||'—'}</td></tr>`).join('')}</tbody>
                              </table>
                              <script>window.onload=()=>{window.print();}</script>
                            </body></html>`);
                            w.document.close();
                          }} style={{ padding: "5px 14px", backgroundColor: "#042954", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}>
                            🖨️ Print
                          </button>
                        </div>
                        <table style={tableStyle}>
                          <thead><tr style={theadRow}>
                            <th style={th}>Course</th><th style={th}>Code</th>
                            <th style={th}>Mid</th><th style={th}>Final</th>
                            <th style={th}>Assign.</th><th style={th}>Quiz</th>
                            <th style={th}>Total</th><th style={th}>Grade</th><th style={th}>Remarks</th>
                          </tr></thead>
                          <tbody>
                            {grades.map((p, i) => (
                              <tr key={i}>
                                <td style={td}>{p.course_name}</td>
                                <td style={td}>{p.course_code}</td>
                                <td style={td}>{p.mid ?? "—"}</td>
                                <td style={td}>{p.final ?? "—"}</td>
                                <td style={td}>{p.assignment ?? "—"}</td>
                                <td style={td}>{p.quiz ?? "—"}</td>
                                <td style={{ ...td, fontWeight: "bold" }}>{p.total ?? "—"}</td>
                                <td style={{ ...td, fontWeight: "bold", color: "#042954", fontSize: "15px" }}>{p.grade || "—"}</td>
                                <td style={td}>{p.remarks || "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ));
                  })()}
            </div>
          )}

          {/* ATTENDANCE */}
          {activeTab === "attendance" && (
            <div style={panel}>
              <h3 style={panelTitle}>📅 My Attendance</h3>
              {attendance.length === 0
                ? <p style={emptyMsg}>No attendance records yet.</p>
                : <>
                    <div style={{ display: "flex", gap: "15px", marginBottom: "20px" }}>
                      <div style={{ ...metricCard, borderLeft: "6px solid #4caf50", flex: "none", width: "180px" }}>
                        <p style={cardLabel}>Overall</p>
                        <h3 style={cardValue}>{overallAttendance}%</h3>
                      </div>
                    </div>
                    <table style={tableStyle}>
                      <thead><tr style={theadRow}>
                        <th style={th}>Course</th><th style={th}>Total Classes</th>
                        <th style={th}>Present</th><th style={th}>Percentage</th><th style={th}>Status</th>
                      </tr></thead>
                      <tbody>
                        {attendance.map((a, i) => (
                          <tr key={i}>
                            <td style={td}>{a.course_name}</td>
                            <td style={td}>{a.total}</td>
                            <td style={td}>{a.present}</td>
                            <td style={{ ...td, fontWeight: "bold" }}>{a.percentage}%</td>
                            <td style={td}>
                              <span style={{ padding: "3px 8px", borderRadius: "4px", fontSize: "12px",
                                backgroundColor: a.percentage >= 75 ? "#e8f5e9" : "#fdecea",
                                color: a.percentage >= 75 ? "#2e7d32" : "#c62828" }}>
                                {a.percentage >= 75 ? "Good" : "Low"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>}
            </div>
          )}

          {/* NOTICE BOARD */}
          {activeTab === "notices" && (
            <div style={panel}>
              <h3 style={panelTitle}>📢 University Notice Board</h3>
              {notices.length === 0
                ? <p style={emptyMsg}>No announcements today.</p>
                : notices.map((n, i) => (
                  <div key={i} style={noticeCard}>
                    <div style={{ fontWeight: "bold", color: "#042954", fontSize: "15px" }}>{n.title}</div>
                    <p style={{ fontSize: "13px", color: "#444", margin: "8px 0" }}>{n.content}</p>
                    <small style={{ color: "#888" }}>{new Date(n.created_at).toLocaleDateString()}</small>
                  </div>
                ))}
            </div>
          )}

          {/* MY FEES */}
          {activeTab === "financial" && (
            <div style={panel}>
              <h3 style={panelTitle}>💰 My Fee Records</h3>

              {/* Transition fee alert banner */}
              {financial.filter(f => f.is_transition_fee && f.status !== 'paid').map(f => (
                <div key={f.id} style={{ backgroundColor: "#fff3e0", border: "2px solid #ffa726", borderRadius: "10px", padding: "18px 22px", marginBottom: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: "bold", color: "#e65100", fontSize: "15px" }}>
                        ⚠️ Semester Fee Required — {f.description}
                      </div>
                      <div style={{ fontSize: "13px", color: "#bf360c", marginTop: "4px" }}>
                        Amount: <strong>ETB {f.amount}</strong>
                        &nbsp;— You must pay this fee and get admin approval before enrolling in next semester courses.
                      </div>
                      {f.receipt_submitted && f.status !== 'paid' && (
                        <div style={{ marginTop: "6px", fontSize: "13px", color: "#f57f17", fontWeight: "bold" }}>⏳ Receipt submitted — awaiting admin approval</div>
                      )}
                    </div>
                    {!f.receipt_submitted && (
                      <button onClick={() => { setReceiptModal(f); setReceiptImage(null); }}
                        style={{ padding: "8px 18px", backgroundColor: "#e65100", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "13px", whiteSpace: "nowrap" }}>
                        💳 Pay Now
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {paymentMessages.map(f => (
                <div key={f.id} id={`pmsg-${f.id}`} style={{ backgroundColor: "#e8f5e9", border: "1px solid #a5d6a7", borderRadius: "8px", padding: "16px 20px", marginBottom: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: "bold", color: "#2e7d32", fontSize: "15px" }}>✅ Payment Confirmed by Admin</div>
                      <div style={{ fontSize: "13px", color: "#444", marginTop: "6px" }}>{f.payment_message}</div>
                      <div style={{ fontSize: "12px", color: "#888", marginTop: "4px" }}>Amount: <strong>ETB {f.amount}</strong> — {f.description || f.type}</div>
                    </div>
                    <button onClick={() => {
                      const w = window.open('', '_blank');
                      w.document.write(`<html><body style="font-family:Arial;padding:30px">
                        <h2 style="color:#042954">UniFlow — Payment Receipt</h2>
                        <p><strong>Student:</strong> ${user.full_name}</p>
                        <p><strong>Roll No:</strong> ${user.roll_number}</p>
                        <p><strong>Amount:</strong> ${f.amount}</p>
                        <p><strong>Description:</strong> ${f.description || f.type}</p>
                        <p><strong>Message:</strong> ${f.payment_message}</p>
                        <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
                        <p style="color:green;font-weight:bold">STATUS: PAID ✅</p>
                        <script>window.print();window.close();</script>
                      </body></html>`);
                      w.document.close();
                    }} style={{ padding: "8px 16px", backgroundColor: "#042954", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "13px", whiteSpace: "nowrap" }}>
                      🖨️ Print Receipt
                    </button>
                  </div>
                </div>
              ))}

              {financial.length === 0
                ? <p style={emptyMsg}>No financial records found.</p>
                : <table style={tableStyle}>
                    <thead><tr style={theadRow}>
                      <th style={th}>Description</th><th style={th}>Amount</th>
                      <th style={th}>Type</th><th style={th}>Due Date</th><th style={th}>Status</th><th style={th}>Action</th>
                    </tr></thead>
                    <tbody>
                      {financial.map(f => (
                        <tr key={f.id} style={{ backgroundColor: f.is_transition_fee && f.status !== 'paid' ? "#fff8f0" : "transparent" }}>
                          <td style={td}>
                            {f.is_transition_fee && f.status !== 'paid' && (
                              <span style={{ backgroundColor: "#ff6f00", color: "white", fontSize: "10px", padding: "2px 6px", borderRadius: "3px", marginRight: "6px", fontWeight: "bold" }}>
                                REQUIRED
                              </span>
                            )}
                            {f.description || "—"}
                          </td>
                          <td style={td}>ETB {f.amount}</td>
                          <td style={td}>{f.type}</td>
                          <td style={td}>{f.due_date ? new Date(f.due_date).toLocaleDateString() : "—"}</td>
                          <td style={td}>
                            <span style={{ padding: "3px 8px", borderRadius: "4px", fontSize: "12px",
                              backgroundColor: f.status === "paid" ? "#e8f5e9" : f.status === "overdue" ? "#fdecea" : "#fff8e1",
                              color: f.status === "paid" ? "#2e7d32" : f.status === "overdue" ? "#c62828" : "#f57f17" }}>
                              {f.status}
                            </span>
                          </td>
                          <td style={td}>
                            {f.status !== "paid" && !f.receipt_submitted && (
                              <button onClick={() => { setReceiptModal(f); setReceiptImage(null); }}
                                style={{ padding: "5px 12px", backgroundColor: f.is_transition_fee ? "#e65100" : "#1976d2", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}>
                                {f.is_transition_fee ? "💳 Pay & Upload Receipt" : "Pay / Upload Receipt"}
                              </button>
                            )}
                            {f.receipt_submitted && f.status !== "paid" && (
                              <span style={{ fontSize: "12px", color: "#f57f17", fontWeight: "bold" }}>⏳ Awaiting Confirmation</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>}

              {receiptModal && (
                <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ backgroundColor: "white", borderRadius: "10px", padding: "28px", width: "420px", boxShadow: "0 10px 40px rgba(0,0,0,0.2)" }}>
                    <h3 style={{ margin: "0 0 6px", color: "#042954" }}>🔎 Upload Payment Receipt</h3>
                    <p style={{ fontSize: "13px", color: "#666", margin: "0 0 18px" }}>
                      Amount due: <strong>ETB {receiptModal.amount}</strong> — {receiptModal.description || receiptModal.type}
                    </p>
                    <div style={{ border: "2px dashed #ccc", borderRadius: "8px", padding: "20px", textAlign: "center", marginBottom: "16px", backgroundColor: "#f8faff" }}>
                      {receiptImage
                        ? <img src={receiptImage} alt="Receipt" style={{ maxWidth: "100%", maxHeight: "200px", borderRadius: "6px" }} />
                        : <p style={{ color: "#999", margin: 0 }}>No image selected</p>}
                    </div>
                    <label style={{ display: "block", padding: "10px", backgroundColor: "#042954", color: "white", borderRadius: "6px", textAlign: "center", cursor: "pointer", marginBottom: "12px", fontSize: "14px" }}>
                      📷 Choose Receipt Image
                      <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
                        const file = e.target.files[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = ev => setReceiptImage(ev.target.result);
                        reader.readAsDataURL(file);
                      }} />
                    </label>
                    <div style={{ display: "flex", gap: "10px" }}>
                      <button onClick={handleReceiptSubmit} style={{ flex: 1, padding: "11px", backgroundColor: "#4caf50", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" }}>
                        ✅ Submit Payment
                      </button>
                      <button onClick={() => setReceiptModal(null)} style={{ flex: 1, padding: "11px", backgroundColor: "#e53935", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "14px" }}>
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TEACHER EVALUATION */}
          {activeTab === "evaluation" && (
            <div style={panel}>
              <h3 style={panelTitle}>⭐ Teacher Evaluation</h3>
              <p style={{ color: "#666", fontSize: "14px", marginBottom: "20px" }}>
                Rate your teachers for the courses you are enrolled in. Each teacher can be evaluated once per course.
              </p>
              {evalTeachers.length === 0
                ? <p style={emptyMsg}>No teachers available for evaluation, or you are not enrolled in any courses with assigned teachers.</p>
                : evalTeachers.map(t => {
                  const key = `${t.teacher_id}_${t.course_id}`;
                  const form = evalForm[key] || { teaching_quality: 0, communication: 0, punctuality: 0, course_content: 0, overall: 0, comments: "" };
                  const setField = (field, val) => setEvalForm(prev => ({ ...prev, [key]: { ...form, [field]: val } }));

                  const StarRating = ({ field, label }) => (
                    <div style={{ marginBottom: "14px" }}>
                      <div style={{ fontSize: "13px", color: "#555", marginBottom: "6px" }}>{label}</div>
                      <div style={{ display: "flex", gap: "6px" }}>
                        {[1,2,3,4,5].map(n => (
                          <span key={n} onClick={() => setField(field, n)}
                            style={{ fontSize: "26px", cursor: "pointer", color: n <= (form[field] || 0) ? "#ffc107" : "#ddd", transition: "color 0.1s" }}>
                            ★
                          </span>
                        ))}
                        <span style={{ fontSize: "13px", color: "#888", alignSelf: "center", marginLeft: "6px" }}>
                          {form[field] ? `${form[field]}/5` : "Not rated"}
                        </span>
                      </div>
                    </div>
                  );

                  return (
                    <div key={key} style={{ backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "10px", padding: "20px", marginBottom: "20px", borderLeft: "4px solid #673ab7" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                        <div>
                          <div style={{ fontWeight: "bold", color: "#042954", fontSize: "16px" }}>👨‍🏫 {t.teacher_name}</div>
                          <div style={{ fontSize: "13px", color: "#888", marginTop: "3px" }}>📚 {t.course_name}</div>
                        </div>
                        {t.already_evaluated && (
                          <span style={{ backgroundColor: "#e8f5e9", color: "#2e7d32", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "bold" }}>
                            ✅ Already Evaluated
                          </span>
                        )}
                      </div>

                      {t.already_evaluated ? (
                        <p style={{ color: "#888", fontSize: "13px" }}>You have already submitted your evaluation for this teacher in this course.</p>
                      ) : evalSent[key] ? (
                        <div style={{ backgroundColor: "#e8f5e9", border: "1px solid #a5d6a7", borderRadius: "6px", padding: "12px", color: "#2e7d32", fontWeight: "bold" }}>
                          ✅ Evaluation submitted successfully!
                        </div>
                      ) : (
                        <>
                          <StarRating field="teaching_quality" label="Teaching Quality" />
                          <StarRating field="communication"    label="Communication Skills" />
                          <StarRating field="punctuality"      label="Punctuality" />
                          <StarRating field="course_content"   label="Course Content" />
                          <StarRating field="overall"          label="Overall Rating" />
                          <div style={{ marginBottom: "16px" }}>
                            <div style={{ fontSize: "13px", color: "#555", marginBottom: "6px" }}>Comments (optional)</div>
                            <textarea value={form.comments} onChange={e => setField("comments", e.target.value)}
                              placeholder="Share your thoughts about this teacher..."
                              style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ddd", fontSize: "13px", resize: "vertical", height: "80px", boxSizing: "border-box" }} />
                          </div>
                          <button onClick={async () => {
                            const f = evalForm[key] || {};
                            if (!f.teaching_quality || !f.communication || !f.punctuality || !f.course_content || !f.overall)
                              return alert("Please rate all 5 criteria before submitting.");
                            const check = await api.get("/settings/allow_evaluation").catch(() => ({ data: { enabled: false } }));
                            if (!check.data.enabled) return alert("Teacher evaluation is currently closed by the administrator.");
                            try {
                              await api.post("/student/evaluation", {
                                student_id: user.id, teacher_id: t.teacher_id, course_id: t.course_id,
                                teaching_quality: f.teaching_quality, communication: f.communication,
                                punctuality: f.punctuality, course_content: f.course_content,
                                overall: f.overall, comments: f.comments || "",
                              });
                              setEvalSent(prev => ({ ...prev, [key]: true }));
                              fetchEvalTeachers();
                            } catch (err) { alert(err.response?.data?.error || "Failed to submit evaluation."); }
                          }} style={{ padding: "10px 24px", backgroundColor: "#673ab7", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" }}>
                            Submit Evaluation
                          </button>
                        </>
                      )}
                    </div>
                  );
                })}
            </div>
          )}

          {/* REPORT ISSUE */}
          {activeTab === "report" && (
            <div style={panel}>
              <h3 style={panelTitle}>🚨 Report an Issue to Admin</h3>
              <p style={{ color: "#666", fontSize: "14px", marginBottom: "20px" }}>
                Use this form to report any problem — class issues, teaching concerns, facilities, or anything else. Your message goes directly to the admin.
              </p>
              {reportSent && (
                <div style={{ backgroundColor: "#e8f5e9", border: "1px solid #a5d6a7", borderRadius: "6px", padding: "12px 16px", marginBottom: "20px", color: "#2e7d32", fontWeight: "bold", fontSize: "14px" }}>
                  ✅ Your report has been sent to the admin successfully!
                </div>
              )}
              <form onSubmit={handleSubmitReport}>
                <div style={{ marginBottom: "16px" }}>
                  <label style={formLabel}>Category</label>
                  <select style={formInput} value={report.category} onChange={e => setReport({ ...report, category: e.target.value })}>
                    <option>Class Issue</option>
                    <option>Teaching Method</option>
                    <option>Facilities</option>
                    <option>Grading Concern</option>
                    <option>Attendance Dispute</option>
                    <option>Harassment / Misconduct</option>
                    <option>Other</option>
                  </select>
                </div>
                <div style={{ marginBottom: "16px" }}>
                  <label style={formLabel}>Subject *</label>
                  <input style={formInput} placeholder="Brief title of your issue" value={report.subject}
                    onChange={e => setReport({ ...report, subject: e.target.value })} />
                </div>
                <div style={{ marginBottom: "20px" }}>
                  <label style={formLabel}>Message *</label>
                  <textarea style={{ ...formInput, height: "140px", resize: "vertical" }}
                    placeholder="Describe the issue in detail..."
                    value={report.message}
                    onChange={e => setReport({ ...report, message: e.target.value })} />
                </div>
                <button type="submit" style={{ padding: "11px 28px", backgroundColor: "#042954", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "15px", fontWeight: "bold" }}>
                  Send Report
                </button>
              </form>
            </div>
          )}

          {/* PROFILE */}
          {activeTab === "profile" && (
            <ProfileTab user={user} role="Student" fields={[
              ["Full Name", user.full_name],
              ["Username", user.username],
              ["Roll Number", user.roll_number],
              ["Section", user.section || "—"],
              ["Department", user.department_name || "—"],
              ["Year of Study", user.year_of_study ? `Year ${user.year_of_study}` : "—"],
              ["Semester", user.semester ? `Semester ${user.semester}` : "—"],
              ["Email", user.email || "—"],
              ["Contact", user.contact_no || "—"],
            ]} />
          )}

        </div>
      </div>
    </div>
  );
}

// Styles
const panel      = { backgroundColor: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", marginBottom: "20px" };
const panelTitle = { marginTop: 0, fontSize: "18px", color: "#042954", borderBottom: "2px solid #f0f1f3", paddingBottom: "12px" };
const metricCard = { flex: 1, backgroundColor: "white", padding: "15px 20px", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" };
const cardLabel  = { margin: 0, color: "#888", fontSize: "12px", fontWeight: "bold", textTransform: "uppercase" };
const cardValue  = { margin: "5px 0", fontSize: "24px", color: "#333" };
const portalBtn  = { padding: "10px 15px", backgroundColor: "white", color: "#042954", border: "1px solid #042954", borderRadius: "5px", cursor: "pointer", fontSize: "13px" };
const noticeCard = { padding: "15px", backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "8px", marginBottom: "12px" };
const emptyMsg   = { textAlign: "center", color: "#999", marginTop: "20px" };
const submitBtn  = { padding: "5px 12px", backgroundColor: "#042954", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" };
const tableStyle = { width: "100%", borderCollapse: "collapse" };
const theadRow   = { textAlign: "left", borderBottom: "2px solid #eee", backgroundColor: "#f9f9f9" };
const th         = { padding: "10px 12px", color: "#666", fontSize: "13px" };
const td         = { padding: "10px 12px", fontSize: "14px", borderBottom: "1px solid #f5f5f5" };
const formLabel  = { display: "block", fontSize: "12px", fontWeight: "bold", color: "#555", marginBottom: "6px", textTransform: "uppercase" };
const formInput  = { display: "block", width: "100%", padding: "10px 12px", borderRadius: "6px", border: "1px solid #ddd", fontSize: "14px", boxSizing: "border-box", fontFamily: "Arial" };

export default StudentDashboard;
