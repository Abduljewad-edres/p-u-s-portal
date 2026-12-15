import React, { useState, useEffect } from "react";
import api from "../services/api";
import DashboardLayout from "../components/DashboardLayout";
import StudentDetailFields, { INITIAL_STUDENT_DETAILS, pickStudentDetails } from "../components/StudentDetailFields";
import TeacherDetailFields, { INITIAL_TEACHER_DETAILS, pickTeacherDetails } from "../components/TeacherDetailFields";

function BarChart({ data, color }) {
  if (!data || data.length === 0) return <p style={{ color:"#999", textAlign:"center", padding:"20px" }}>No data yet.</p>;
  const max = Math.max(...data.map(d => Number(d.count)), 1);
  return (
    <div style={{ display:"flex", alignItems:"flex-end", gap:"6px", height:"130px", padding:"10px 0 0" }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
          <span style={{ fontSize: "11px", fontWeight: "bold", color: "#042954" }}>{d.count}</span>
          <div style={{ width: "100%", backgroundColor: color || "#042954", borderRadius: "4px 4px 0 0",
            height: `${Math.max((Number(d.count) / max) * 100, 4)}px`, transition: "height 0.4s ease" }} />
          <span style={{ fontSize: "9px", color: "#666", textAlign: "center", wordBreak: "break-word", maxWidth: "55px", lineHeight: "1.2" }}>
            {d.label}
          </span>
        </div>
      ))}
    </div>
  );
}

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const user = JSON.parse(localStorage.getItem("user")) || {};

  const [stats, setStats] = useState({ students: 0, teachers: 0, courses: 0, departments: 0, invoices: 0, deptChart: [], sectionChart: [], genderChart: [], yearChart: [], semChart: [], payChart: [] });
  const [departments, setDepartments] = useState([]);
  const [newDept, setNewDept] = useState({ name: "", code: "" });
  const [studentList, setStudentList] = useState([]);
  const [newStudent, setNewStudent] = useState({ name: "", roll: "", sec: "", username: "", password: "123", department_id: "", gender: "", year_of_study: "1", semester: "1", student_id_no: "", email: "", contact_no: "", ...INITIAL_STUDENT_DETAILS });
  const [editStudent, setEditStudent] = useState(null); // student being edited
  const [viewStudent, setViewStudent] = useState(null); // student details modal
  const [showAddDetails, setShowAddDetails] = useState(true);
  const [sectionFilter, setSectionFilter] = useState("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [teacherList, setTeacherList] = useState([]);
  const [newTeacher, setNewTeacher] = useState({ username: "", full_name: "", password: "123", email: "", contact_no: "", gender: "", department_id: "", teacher_id_no: "", ...INITIAL_TEACHER_DETAILS });
  const [editTeacher, setEditTeacher] = useState(null);
  const [viewTeacher, setViewTeacher] = useState(null);
  const [showAddTeacherDetails, setShowAddTeacherDetails] = useState(true);
  const [courseList, setCourseList] = useState([]);
  const [newCourse, setNewCourse] = useState({ course_name: "", course_code: "", credits: 3, section: "", teacher_id: "", department_id: "", year_of_study: "", semester: "" });
  const [gradeList, setGradeList] = useState([]);
  const [selectedStudentGrades, setSelectedStudentGrades] = useState(null);
  const [financialList, setFinancialList] = useState([]);
  const [newFinancial, setNewFinancial] = useState({ amount: "", type: "fee", description: "", due_date: "", semester: "", year_of_study: "" });
  const [finDept, setFinDept] = useState("");
  const [finYearFilter, setFinYearFilter] = useState("all");
  const [finSemFilter, setFinSemFilter] = useState("all");
  const [selectedFinStudents, setSelectedFinStudents] = useState([]);
  const [notices, setNotices] = useState([]);
  const [newNotice, setNewNotice] = useState({ title: "", content: "", audience: "all" });
  const [noticeAudienceFilter, setNoticeAudienceFilter] = useState("all");
  const [systemSettings, setSystemSettings] = useState([]);
  const [studentReports, setStudentReports] = useState([]);
  const [paymentStatus, setPaymentStatus] = useState({ paid: [], unpaid: [] });
  const [evaluations, setEvaluations] = useState([]);

  const fetchStats = () => api.get("/admin/stats").then(r => {
    const d = r.data || {};
    setStats({
      students: Number(d.students || 0),
      teachers: Number(d.teachers || 0),
      courses: Number(d.courses || 0),
      departments: Number(d.departments || 0),
      invoices: Number(d.invoices || 0),
      deptChart:    Array.isArray(d.deptChart)    ? d.deptChart    : [],
      sectionChart: Array.isArray(d.sectionChart) ? d.sectionChart : [],
      genderChart:  Array.isArray(d.genderChart)  ? d.genderChart  : [],
      yearChart:    Array.isArray(d.yearChart)    ? d.yearChart    : [],
      semChart:     Array.isArray(d.semChart)     ? d.semChart     : [],
      payChart:     Array.isArray(d.payChart)     ? d.payChart     : [],
    });
  });

  const fetchDepts = () => api.get("/departments").then(r => setDepartments(r.data || []));
  const fetchStudents = () => api.get("/admin/students").then(r => setStudentList(r.data || []));
  const fetchTeachers = () => api.get("/admin/teachers").then(r => setTeacherList(r.data || []));
  const fetchCourses = () => api.get("/admin/courses").then(r => setCourseList(r.data || []));
  const fetchGrades = () => api.get("/admin/grades").then(r => setGradeList(r.data || []));
  const fetchFinancial = () => api.get("/admin/financial").then(r => setFinancialList(r.data || []));
  const fetchNotices = () => api.get("/notices").then(r => setNotices(r.data || []));
  const fetchSettings = () => api.get("/admin/settings").then(r => setSystemSettings(r.data || []));
  const fetchReports  = () => api.get("/admin/reports").then(r => setStudentReports(r.data || [])).catch(() => {});
  const fetchPaymentStatus = () => api.get("/admin/payment-status").then(r => setPaymentStatus(r.data || { paid: [], unpaid: [] })).catch(() => {});
  const fetchEvaluations = () => api.get("/admin/evaluations").then(r => setEvaluations(r.data || [])).catch(() => {});

  useEffect(() => {
    fetchDepts();
    fetchStats();
    if (activeTab === "students") fetchStudents();
    if (activeTab === "teachers") fetchTeachers();
    if (activeTab === "courses") { fetchCourses(); fetchTeachers(); }
    if (activeTab === "grades") fetchGrades();
    if (activeTab === "financial") { fetchFinancial(); fetchStudents(); }
    if (activeTab === "notices")     fetchNotices();
    if (activeTab === "departments") fetchDepts();
    if (activeTab === "profiles")    { fetchTeachers(); fetchStudents(); }
    if (activeTab === "reports")     fetchReports();
    if (activeTab === "payments")    fetchPaymentStatus();
    if (activeTab === "settings")    fetchSettings();
    if (activeTab === "evaluations") fetchEvaluations();
  }, [activeTab]);

  const handleAddDept = async () => {
    if (!newDept.name || !newDept.code) return alert("Name and code required");
    await api.post("/departments", newDept).catch(e => alert(e.response?.data?.error || "Error"));
    setNewDept({ name: "", code: "" }); fetchDepts(); fetchStats();
  };
  const handleDeleteDept = async (id) => {
    if (!window.confirm("Delete department?")) return;
    await api.delete(`/departments/${id}`);
    fetchDepts(); fetchStats();
  };
  const handleAddStudent = async () => {
    if (!newStudent.name || !newStudent.roll) return alert("Name and Roll Number required");
    const res = await api.post("/admin/add-student", {
      full_name: newStudent.name, roll_number: newStudent.roll, section: newStudent.sec,
      username: newStudent.username || newStudent.roll, password: newStudent.password,
      department_id: newStudent.department_id || null,
      gender: newStudent.gender || null,
      year_of_study: newStudent.year_of_study || 1,
      semester: newStudent.semester || 1,
      student_id_no: newStudent.student_id_no || null,
      email: newStudent.email || null,
      contact_no: newStudent.contact_no || null,
      ...pickStudentDetails(newStudent),
    }).catch(e => { alert(e.response?.data?.error || "Error"); return null; });
    if (!res) return;
    if (res.data?.student_id_no) {
      alert(`✅ Student registered! Auto-generated Student ID: ${res.data.student_id_no}`);
    }
    setNewStudent({ name: "", roll: "", sec: "", username: "", password: "123", department_id: "", gender: "", year_of_study: "1", semester: "1", student_id_no: "", email: "", contact_no: "", ...INITIAL_STUDENT_DETAILS });
    fetchStudents(); fetchStats();
  };
  const openViewStudent = async (s) => {
    setViewStudent(s);
    try {
      const r = await api.get(`/admin/students/${s.id}/details`);
      setViewStudent(r.data);
    } catch { /* keep summary if details fetch fails */ }
  };
  const openEditStudent = async (s) => {
    setEditStudent(s);
    try {
      const r = await api.get(`/admin/students/${s.id}/details`);
      setEditStudent(r.data);
    } catch { /* keep summary if details fetch fails */ }
  };
  const handleDeleteStudent = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    await api.delete(`/admin/students/${id}`);
    fetchStudents(); fetchStats();
  };
  const handleSaveEditStudent = async () => {
    if (!editStudent) return;
    const res = await api.put(`/admin/students/${editStudent.id}`, {
      full_name: editStudent.full_name, roll_number: editStudent.roll_number,
      section: editStudent.section, department_id: editStudent.department_id,
      gender: editStudent.gender, email: editStudent.email,
      contact_no: editStudent.contact_no,
      year_of_study: editStudent.year_of_study,
      semester: editStudent.semester,
      student_id_no: editStudent.student_id_no,
      ...pickStudentDetails(editStudent),
    }).catch(e => { alert(e.response?.data?.error || "Error"); return null; });
    setEditStudent(null);
    fetchStudents();
    if (res?.data?.transition_fee_created) {
      alert("✅ Student semester updated!\n\nA semester fee has been automatically generated under Financial Records.\nThe student must pay it and get your approval before enrolling in the new semester courses.");
    }
  };
  const handleAddTeacher = async () => {
    if (!newTeacher.full_name || !newTeacher.username) return alert("Username and Name required");
    const res = await api.post("/admin/add-teacher", {
      username: newTeacher.username,
      full_name: newTeacher.full_name,
      password: newTeacher.password,
      email: newTeacher.email || null,
      contact_no: newTeacher.contact_no || null,
      gender: newTeacher.gender || null,
      department_id: newTeacher.department_id || null,
      teacher_id_no: newTeacher.teacher_id_no || null,
      ...pickTeacherDetails(newTeacher),
    }).catch(e => { alert(e.response?.data?.error || "Error"); return null; });
    if (!res) return;
    if (res.data?.teacher_id_no) {
      alert(`✅ Teacher created! Auto-generated Teacher ID: ${res.data.teacher_id_no}`);
    }
    setNewTeacher({ username: "", full_name: "", password: "123", email: "", contact_no: "", gender: "", department_id: "", teacher_id_no: "", ...INITIAL_TEACHER_DETAILS });
    fetchTeachers(); fetchStats();
  };
  const openViewTeacher = async (t) => {
    setViewTeacher(t);
    try {
      const r = await api.get(`/admin/teachers/${t.id}/details`);
      setViewTeacher(r.data);
    } catch { /* keep summary if details fetch fails */ }
  };
  const openEditTeacher = async (t) => {
    setEditTeacher(t);
    try {
      const r = await api.get(`/admin/teachers/${t.id}/details`);
      setEditTeacher(r.data);
    } catch { /* keep summary if details fetch fails */ }
  };
  const handleSaveEditTeacher = async () => {
    if (!editTeacher) return;
    const res = await api.put(`/admin/teachers/${editTeacher.id}`, {
      full_name: editTeacher.full_name,
      email: editTeacher.email,
      contact_no: editTeacher.contact_no,
      gender: editTeacher.gender,
      department_id: editTeacher.department_id,
      teacher_id_no: editTeacher.teacher_id_no,
      ...pickTeacherDetails(editTeacher),
    }).catch(e => { alert(e.response?.data?.error || "Error"); return null; });
    if (!res) return;
    setEditTeacher(null);
    fetchTeachers();
  };
  const handleDeleteTeacher = async (id) => {
    if (!window.confirm("Delete this teacher?")) return;
    await api.delete(`/admin/teachers/${id}`);
    fetchTeachers(); fetchStats();
  };
  const handleAddCourse = async () => {
    if (!newCourse.course_name || !newCourse.course_code) return alert("Course name and code required");
    await api.post("/admin/add-course", newCourse).catch(e => alert(e.response?.data?.error || "Error"));
    setNewCourse({ course_name: "", course_code: "", credits: 3, section: "", teacher_id: "", department_id: "", year_of_study: "", semester: "" });
    fetchCourses(); fetchStats();
  };
  const handleDeleteCourse = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    await api.delete(`/admin/courses/${id}`);
    fetchCourses(); fetchStats();
  };
  const handleAddFinancial = async () => {
    if (selectedFinStudents.length === 0 || !newFinancial.amount) {
      return alert("Select at least one student and enter an amount.");
    }
    const res = await api.post("/admin/financial", {
      ...newFinancial,
      student_ids: selectedFinStudents,
    }).catch(e => { alert(e.response?.data?.error || "Error"); return null; });
    if (!res) return;
    setNewFinancial({ amount: "", type: "fee", description: "", due_date: "", semester: "", year_of_study: "" });
    setSelectedFinStudents([]);
    fetchFinancial();
    alert(`✅ Added ${res.data?.count || selectedFinStudents.length} financial record(s)!`);
  };
  const handleMarkPaid = async (id, msg) => {
    const res = await api.put(`/admin/financial/${id}`, { status: "paid", payment_message: msg || "Your payment has been confirmed. Thank you!" });
    fetchFinancial();
    fetchStudents();
    fetchStats();
    if (res?.data?.promoted_to) {
      alert(`✅ Payment approved! Student promoted to Year ${res.data.promoted_to.year_of_study}, Semester ${res.data.promoted_to.semester} and unlocked for course enrollment.`);
    }
  };
  const handlePostNotice = async () => {
    if (!newNotice.title || !newNotice.content) return alert("Title and content required");
    await api.post("/notices", { ...newNotice, posted_by: user.id });
    setNewNotice({ title: "", content: "", audience: "all" }); fetchNotices();
  };
  const handleDeleteNotice = async (id) => {
    await api.delete(`/notices/${id}`); fetchNotices();
  };
  const handleToggleSetting = async (key, currentVal) => {
    await api.put(`/admin/settings/${key}`, { value: currentVal ? 0 : 1 });
    fetchSettings();
  };

  // Group students by dept → section
  const groupedStudents = studentList.reduce((acc, s) => {
    const dept = s.department_name || "No Department";
    const sec = s.section || "No Section";
    if (!acc[dept]) acc[dept] = {};
    if (!acc[dept][sec]) acc[dept][sec] = [];
    acc[dept][sec].push(s);
    return acc;
  }, {});

  const filteredStudents = studentList.filter(s =>
    (deptFilter === "all" || s.department_name === deptFilter) &&
    (sectionFilter === "all" || (s.section || "No Section") === sectionFilter)
  );
  const allSections = [...new Set(studentList.map(s => s.section || "No Section"))].sort();
  const allDeptNames = [...new Set(studentList.map(s => s.department_name || "No Department"))].sort();
  const filteredNotices = notices.filter(n => noticeAudienceFilter === "all" || n.audience === noticeAudienceFilter || n.audience === "all");

  const sidebarItems = [
    { key: "dashboard",   icon: "📊", label: "Dashboard" },
    { key: "departments", icon: "🏛️",  label: "Departments" },
    { key: "students",    icon: "👥", label: "Manage Students" },
    { key: "teachers",    icon: "👨‍🏫", label: "Teacher Management" },
    { key: "courses",     icon: "📚", label: "Course Management" },
    { key: "grades",      icon: "💯", label: "Grade Reports" },
    { key: "financial",   icon: "💰", label: "Financial Records" },
    { key: "payments",    icon: "🧾", label: "Payment Status" },
    { key: "notices",     icon: "📢", label: "Notice Board" },
    { key: "profiles",    icon: "🪪", label: "User Profiles" },
    { key: "reports",     icon: "🚨", label: "Student Reports" },
    { key: "evaluations", icon: "⭐", label: "Evaluations" },
    { key: "settings",    icon: "⚙️", label: "System Settings" },
  ];

  return (
    <DashboardLayout
      brand="UniFlow ADMIN"
      brandBg="#ffc107"
      brandColor="#042954"
      sidebarWidth="260px"
      itemBorderColor="#1a3a5a"
      itemPadding="15px 20px"
      backgroundColor="#f4f7f6"
      sidebarItems={sidebarItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      topbarLeft={<h3 style={{ color: "#042954", margin: 0 }}>Admin Control Center</h3>}
      topbarRight={<div style={{ fontWeight: "bold" }}>👤 {user.full_name || "Administrator"}</div>}
    >

          {/* ── DASHBOARD ── */}
          {activeTab === "dashboard" && (
            <>
              <div className="uf-stats-row">
                {[
                  { label: "Departments", value: stats.departments, color: "#ff9800" },
                  { label: "Students", value: stats.students, color: "#2196f3" },
                  { label: "Teachers", value: stats.teachers, color: "#e91e63" },
                  { label: "Courses", value: stats.courses, color: "#4caf50" },
                  { label: "Pending Fees ($)", value: Number(stats.invoices || 0).toFixed(0), color: "#673ab7" },
                ].map(c => (
                  <div key={c.label} style={{ backgroundColor: c.color, color: "white", padding: "20px", borderRadius: "8px", textAlign: "right" }}>
                    <h2 style={{ margin: 0, fontSize: "28px" }}>{c.value}</h2>
                    <p style={{ margin: "4px 0 0", fontSize: "13px" }}>{c.label}</p>
                  </div>
                ))}
              </div>

              <div className="uf-row">
                <div style={whiteBox}>
                  <h4 style={boxHeader}>Students per Department</h4>
                  <BarChart data={stats.deptChart} color="#2196f3" />
                </div>
                <div style={whiteBox}>
                  <h4 style={boxHeader}>Students per Section</h4>
                  <BarChart data={stats.sectionChart} color="#4caf50" />
                </div>
              </div>

              <div className="uf-row">
                <div style={whiteBox}>
                  <h4 style={boxHeader}>Students by Gender</h4>
                  <BarChart data={stats.genderChart} color="#e91e63" />
                </div>
                <div style={whiteBox}>
                  <h4 style={boxHeader}>Students by Year</h4>
                  <BarChart data={stats.yearChart} color="#ff9800" />
                </div>
                <div style={whiteBox}>
                  <h4 style={boxHeader}>Students by Semester</h4>
                  <BarChart data={stats.semChart} color="#9c27b0" />
                </div>
                <div style={whiteBox}>
                  <h4 style={boxHeader}>Payment Status</h4>
                  <BarChart data={stats.payChart} color="#00bcd4" />
                </div>
              </div>

              <div className="uf-row">
                <div style={whiteBox}>
                  <h4 style={boxHeader}>Quick Operations</h4>
                  <div className="uf-grid-3">
                    {[["Departments","departments"],["Add Student","students"],["Teachers","teachers"],
                      ["Courses","courses"],["Financials","financial"],["Notices","notices"]].map(([label, tab]) => (
                      <button key={tab} onClick={() => setActiveTab(tab)} style={opBtn}>{label}</button>
                    ))}
                  </div>
                </div>
                <div style={whiteBox}>
                  <h4 style={boxHeader}>System Status</h4>
                  <div style={{ color: "green", fontSize: "14px", marginBottom: "8px" }}>● Database Connected</div>
                  <div style={{ color: "green", fontSize: "14px", marginBottom: "8px" }}>● Server Online</div>
                  <div style={{ fontSize: "13px", color: "#555", marginTop: "10px", lineHeight: "1.8" }}>
                    <div>Departments: <strong>{stats.departments}</strong></div>
                    <div>Total Students: <strong>{stats.students}</strong></div>
                    <div>Total Teachers: <strong>{stats.teachers}</strong></div>
                    <div>Total Courses: <strong>{stats.courses}</strong></div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ── DEPARTMENTS ── */}
          {activeTab === "departments" && (
            <div style={whiteBox}>
              <h3 style={boxHeader}>🏛️ Department Management</h3>
              <div className="uf-form-row">
                <input style={inputStyle} placeholder="Department Name *" value={newDept.name} onChange={e => setNewDept({...newDept, name: e.target.value})} />
                <input style={{...inputStyle, maxWidth:"120px"}} placeholder="Code * e.g. CS" value={newDept.code} onChange={e => setNewDept({...newDept, code: e.target.value})} />
                <button style={addBtn} onClick={handleAddDept}>+ Add Department</button>
              </div>
              <div className="uf-auto-grid-sm">
                {departments.length === 0
                  ? <p style={{ color: "#999" }}>No departments yet.</p>
                  : departments.map(d => (
                    <div key={d.id} style={{ padding: "20px", backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "8px", borderTop: "4px solid #042954" }}>
                      <h4 style={{ margin: "0 0 6px", color: "#042954" }}>{d.name}</h4>
                      <p style={{ margin: "0 0 12px", fontSize: "13px", color: "#888" }}>Code: <strong>{d.code}</strong></p>
                      <button onClick={() => handleDeleteDept(d.id)} style={delBtn}>Delete</button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ── STUDENTS ── */}
          {activeTab === "students" && (
            <div style={whiteBox}>
              <h3 style={boxHeader}>👥 Student Management</h3>

              {/* View Student Full Details Modal */}
              {viewStudent && (
                <div className="uf-modal-overlay">
                  <div className="uf-modal" style={{ maxWidth: "760px" }}>
                    <div className="uf-flex-between" style={{ marginBottom: "16px", borderBottom: "2px solid #042954", paddingBottom: "10px" }}>
                      <h3 style={{ margin: 0, color: "#042954" }}>🎓 Student Registration Details — {viewStudent.full_name}</h3>
                      <button onClick={() => setViewStudent(null)} style={delBtn}>✕ Close</button>
                    </div>

                    {[
                      {
                        title: "Academic & Account Info",
                        items: [
                          ["Full Name", viewStudent.full_name],
                          ["Student ID No", viewStudent.student_id_no],
                          ["Roll Number", viewStudent.roll_number],
                          ["Username", viewStudent.username],
                          ["Department", viewStudent.department_name],
                          ["Section", viewStudent.section],
                          ["Year / Semester", `Year ${viewStudent.year_of_study || 1} — Semester ${viewStudent.semester || 1}`],
                          ["Gender", viewStudent.gender],
                          ["Email", viewStudent.email],
                          ["Contact No", viewStudent.contact_no],
                        ],
                      },
                      {
                        title: "Personal & Identity Details",
                        items: [
                          ["Date of Birth", viewStudent.date_of_birth],
                          ["Place of Birth", viewStudent.place_of_birth],
                          ["Nationality", viewStudent.nationality],
                          ["Current Address", viewStudent.address],
                          ["Fayida Digital ID (FAN)", viewStudent.fayida_fan_number],
                          ["Economic Status", viewStudent.economic_status],
                          ["Emergency Contact Name", viewStudent.emergency_contact_name],
                          ["Emergency Contact Phone", viewStudent.emergency_contact_phone],
                        ],
                      },
                      {
                        title: "Educational Background",
                        items: [
                          ["Primary School Name", viewStudent.primary_school_name],
                          ["Primary Completion Year", viewStudent.primary_school_year],
                          ["Secondary School Name", viewStudent.secondary_school_name],
                          ["Secondary Completion Year", viewStudent.secondary_school_year],
                          ["Educational Background / Stream", viewStudent.education_background],
                          ["National Exam Score", viewStudent.national_exam_score],
                        ],
                      },
                      {
                        title: "Family Information (Father & Mother)",
                        items: [
                          ["Father's Full Name", viewStudent.father_name],
                          ["Father's Phone", viewStudent.father_phone],
                          ["Father's Occupation", viewStudent.father_occupation],
                          ["Father's Address", viewStudent.father_address],
                          ["Mother's Full Name", viewStudent.mother_name],
                          ["Mother's Phone", viewStudent.mother_phone],
                          ["Mother's Occupation", viewStudent.mother_occupation],
                          ["Mother's Address", viewStudent.mother_address],
                        ],
                      },
                    ].map(section => (
                      <div key={section.title} style={{ marginBottom: "16px", padding: "14px", backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "8px" }}>
                        <h4 style={{ margin: "0 0 10px", fontSize: "13px", color: "#042954", textTransform: "uppercase", borderBottom: "1px solid #dce5f2", paddingBottom: "6px" }}>
                          {section.title}
                        </h4>
                        <div className="uf-grid-2">
                          {section.items.map(([lbl, val]) => (
                            <div key={lbl} style={{ backgroundColor: "white", padding: "8px 10px", borderRadius: "6px", border: "1px solid #eceff5" }}>
                              <div style={labelSm}>{lbl}</div>
                              <div style={{ fontSize: "13px", fontWeight: "bold", color: "#222", wordBreak: "break-word" }}>{val || "—"}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div style={{ marginBottom: "16px", padding: "14px", backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "8px" }}>
                      <h4 style={{ margin: "0 0 10px", fontSize: "13px", color: "#042954", textTransform: "uppercase", borderBottom: "1px solid #dce5f2", paddingBottom: "6px" }}>
                        Uploaded Educational Documents
                      </h4>
                      <div className="uf-grid-2">
                        {[
                          ["Transcript of Grade 9–12", viewStudent.transcript_9_12_image, `transcript_9_12_${viewStudent.roll_number || viewStudent.id}.jpg`],
                          ["National Examination Document", viewStudent.national_exam_doc_image, `national_exam_${viewStudent.roll_number || viewStudent.id}.jpg`],
                        ].map(([docLabel, imgData, fileName]) => (
                          <div key={docLabel} style={{ backgroundColor: "white", padding: "12px", borderRadius: "6px", border: "1px solid #dce5f2" }}>
                            <div style={labelSm}>{docLabel}</div>
                            {imgData ? (
                              <>
                                <img
                                  src={imgData}
                                  alt={docLabel}
                                  onClick={() => window.open(imgData, "_blank")}
                                  style={{ width: "100%", maxHeight: "220px", objectFit: "contain", borderRadius: "6px", border: "1px solid #e0e0e0", cursor: "pointer", marginTop: "6px", backgroundColor: "#fafafa" }}
                                />
                                <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                                  <button type="button" onClick={() => window.open(imgData, "_blank")} style={{ ...opBtn, flex: 1, backgroundColor: "#1976d2" }}>
                                    🔍 Open Full
                                  </button>
                                  <a href={imgData} download={fileName} style={{ ...opBtn, flex: 1, backgroundColor: "#042954", textAlign: "center", textDecoration: "none" }}>
                                    📥 Download
                                  </a>
                                </div>
                              </>
                            ) : (
                              <div style={{ padding: "20px", textAlign: "center", color: "#999", fontSize: "13px" }}>
                                Not uploaded
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "10px" }}>
                      <button onClick={() => { const s = viewStudent; setViewStudent(null); openEditStudent(s); }} style={{ ...addBtn, flex: 1 }}>
                        ✏️ Edit Student
                      </button>
                      <button onClick={() => setViewStudent(null)} style={{ flex: 1, padding: "10px", backgroundColor: "#607d8b", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Edit Modal */}
              {editStudent && (
                <div className="uf-modal-overlay">
                  <div className="uf-modal" style={{ maxWidth: "740px" }}>
                    <h3 style={{ margin:"0 0 20px", color:"#042954" }}>✏️ Edit Student — {editStudent.full_name}</h3>
                    <div className="uf-grid-2">
                      <div><label style={labelSm}>Full Name</label><input style={inputStyle} value={editStudent.full_name||""} onChange={e=>setEditStudent({...editStudent,full_name:e.target.value})} /></div>
                      <div><label style={labelSm}>Roll Number</label><input style={inputStyle} value={editStudent.roll_number||""} onChange={e=>setEditStudent({...editStudent,roll_number:e.target.value})} /></div>
                      <div><label style={labelSm}>Student ID No</label><input style={inputStyle} value={editStudent.student_id_no||""} onChange={e=>setEditStudent({...editStudent,student_id_no:e.target.value})} /></div>
                      <div><label style={labelSm}>Section</label><input style={inputStyle} value={editStudent.section||""} onChange={e=>setEditStudent({...editStudent,section:e.target.value})} /></div>
                      <div><label style={labelSm}>Email</label><input style={inputStyle} value={editStudent.email||""} onChange={e=>setEditStudent({...editStudent,email:e.target.value})} /></div>
                      <div><label style={labelSm}>Contact No</label><input style={inputStyle} value={editStudent.contact_no||""} onChange={e=>setEditStudent({...editStudent,contact_no:e.target.value})} /></div>
                      <div><label style={labelSm}>Department</label>
                        <select style={inputStyle} value={editStudent.department_id||""} onChange={e=>setEditStudent({...editStudent,department_id:e.target.value})}>
                          <option value="">Select</option>{departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                      </div>
                      <div><label style={labelSm}>Gender</label>
                        <select style={inputStyle} value={editStudent.gender||""} onChange={e=>setEditStudent({...editStudent,gender:e.target.value})}>
                          <option value="">—</option><option value="Male">Male</option><option value="Female">Female</option>
                        </select>
                      </div>
                      <div><label style={labelSm}>Year of Study</label>
                        <select style={inputStyle} value={editStudent.year_of_study||1} onChange={e=>setEditStudent({...editStudent,year_of_study:Number(e.target.value)})}>
                          <option value={1}>Year 1</option><option value={2}>Year 2</option><option value={3}>Year 3</option><option value={4}>Year 4</option>
                        </select>
                      </div>
                      <div><label style={labelSm}>Semester</label>
                        <select style={inputStyle} value={editStudent.semester||1} onChange={e=>setEditStudent({...editStudent,semester:Number(e.target.value)})}>
                          <option value={1}>Semester 1</option><option value={2}>Semester 2</option>
                        </select>
                      </div>
                    </div>
                    <StudentDetailFields
                      values={editStudent}
                      onChange={(field, val) => setEditStudent(prev => ({ ...prev, [field]: val }))}
                      inputStyle={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}
                      labelStyle={labelSm}
                    />
                    <div style={{ display:"flex", gap:"10px", marginTop:"20px" }}>
                      <button onClick={handleSaveEditStudent} style={{...addBtn, flex:1}}>💾 Save Changes</button>
                      <button onClick={()=>setEditStudent(null)} style={{ flex:1, padding:"10px", backgroundColor:"#e53935", color:"white", border:"none", borderRadius:"4px", cursor:"pointer" }}>Cancel</button>
                    </div>
                  </div>
                </div>
              )}

              {/* Add form */}
              <div style={{ marginBottom: "20px", padding: "15px", backgroundColor: "#f8faff", borderRadius: "8px", border: "1px solid #e1e8f0" }}>
                <div className="uf-flex-between" style={{ marginBottom: "12px" }}>
                  <strong style={{ color: "#042954", fontSize: "14px" }}>➕ Register New Student</strong>
                  <button
                    type="button"
                    onClick={() => setShowAddDetails(v => !v)}
                    style={{ padding: "5px 12px", backgroundColor: "#e3eaf6", color: "#042954", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "bold" }}
                  >
                    {showAddDetails ? "▲ Hide Detailed Info & Documents" : "▼ Show Detailed Info & Documents"}
                  </button>
                </div>
                <div className="uf-form-row" style={{ marginBottom: showAddDetails ? "10px" : "0" }}>
                  <input style={inputStyle} placeholder="Full Name *" value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} />
                  <input style={inputStyle} placeholder="Roll Number *" value={newStudent.roll} onChange={e => setNewStudent({...newStudent, roll: e.target.value})} />
                  <input style={inputStyle} placeholder="Student ID (auto e.g. 0001/26 if blank)" value={newStudent.student_id_no} onChange={e => setNewStudent({...newStudent, student_id_no: e.target.value})} />
                  <input style={inputStyle} placeholder="Section e.g. A" value={newStudent.sec} onChange={e => setNewStudent({...newStudent, sec: e.target.value})} />
                  <input style={inputStyle} placeholder="Username (default: roll no)" value={newStudent.username} onChange={e => setNewStudent({...newStudent, username: e.target.value})} />
                  <input style={inputStyle} placeholder="Password" value={newStudent.password} onChange={e => setNewStudent({...newStudent, password: e.target.value})} />
                  <input style={inputStyle} placeholder="Email" type="email" value={newStudent.email} onChange={e => setNewStudent({...newStudent, email: e.target.value})} />
                  <input style={inputStyle} placeholder="Contact No" value={newStudent.contact_no} onChange={e => setNewStudent({...newStudent, contact_no: e.target.value})} />
                  <select style={inputStyle} value={newStudent.department_id} onChange={e => setNewStudent({...newStudent, department_id: e.target.value})}>
                    <option value="">Select Department</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                  <select style={inputStyle} value={newStudent.gender} onChange={e => setNewStudent({...newStudent, gender: e.target.value})}>
                    <option value="">Gender</option>
                    <option value="Male">Male (M)</option>
                    <option value="Female">Female (F)</option>
                  </select>
                  <select style={inputStyle} value={newStudent.year_of_study} onChange={e => setNewStudent({...newStudent, year_of_study: e.target.value})}>
                    <option value="1">Year 1</option><option value="2">Year 2</option><option value="3">Year 3</option><option value="4">Year 4</option>
                  </select>
                  <select style={inputStyle} value={newStudent.semester} onChange={e => setNewStudent({...newStudent, semester: e.target.value})}>
                    <option value="1">Semester 1</option><option value="2">Semester 2</option>
                  </select>
                </div>
                {showAddDetails && (
                  <StudentDetailFields
                    values={newStudent}
                    onChange={(field, val) => setNewStudent(prev => ({ ...prev, [field]: val }))}
                    inputStyle={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}
                    labelStyle={labelSm}
                  />
                )}
                <button style={addBtn} onClick={handleAddStudent}>+ Add Student</button>
              </div>

              <div style={{ display: "flex", gap: "12px", marginBottom: "20px", alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ fontSize: "13px", color: "#666" }}>Filter:</span>
                <select style={selectSm} value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
                  <option value="all">All Departments</option>
                  {allDeptNames.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <select style={selectSm} value={sectionFilter} onChange={e => setSectionFilter(e.target.value)}>
                  <option value="all">All Sections</option>
                  {allSections.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <span style={{ fontSize: "13px", color: "#888" }}>{filteredStudents.length} student(s)</span>
              </div>

              {deptFilter === "all" && sectionFilter === "all" ? (
                Object.keys(groupedStudents).length === 0
                  ? <p style={emptyTd}>No students yet.</p>
                  : Object.entries(groupedStudents).map(([dept, sections]) => (
                    <div key={dept} style={{ marginBottom: "25px" }}>
                      <h4 style={{ color: "#042954", borderBottom: "2px solid #ffc107", paddingBottom: "6px", marginBottom: "12px" }}>🏛️ {dept}</h4>
                      {Object.entries(sections).map(([sec, students]) => (
                        <div key={sec} style={{ marginBottom: "15px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                            <span style={{ backgroundColor: "#042954", color: "white", padding: "3px 10px", borderRadius: "12px", fontSize: "12px" }}>Section {sec}</span>
                            <span style={{ fontSize: "12px", color: "#888" }}>{students.length} student(s)</span>
                          </div>
                          <div className="uf-table-wrap">
                          <table style={tableStyle}>
                            <thead><tr style={theadRow}>
                              <th style={th}>#</th><th style={th}>Name</th><th style={th}>Roll No</th>
                              <th style={th}>Fayida FAN</th><th style={th}>Year/Sem</th><th style={th}>Docs</th><th style={th}>Email</th><th style={th}>Actions</th>
                            </tr></thead>
                            <tbody>
                              {students.map((s, i) => (
                                <tr key={s.id}>
                                  <td style={td}>{i+1}</td><td style={td}>{s.full_name}</td>
                                  <td style={td}>{s.roll_number}</td>
                                  <td style={td}>{s.fayida_fan_number || "—"}</td>
                                  <td style={td}>
                                    Y{s.year_of_study||1}/S{s.semester||1}
                                    {s.semester_transition_pending && (
                                      <span style={{ marginLeft: "6px", backgroundColor: "#ff9800", color: "white", fontSize: "10px", padding: "1px 5px", borderRadius: "3px", fontWeight: "bold" }}>
                                        FEE PENDING
                                      </span>
                                    )}
                                  </td>
                                  <td style={td}>
                                    <span style={{ fontSize: "12px", color: (s.has_transcript_9_12 && s.has_national_exam_doc) ? "#2e7d32" : "#666", fontWeight: "bold" }}>
                                      {(s.has_transcript_9_12 ? 1 : 0) + (s.has_national_exam_doc ? 1 : 0)}/2
                                    </span>
                                  </td>
                                  <td style={td}>{s.email || "—"}</td>
                                  <td style={{ ...td, whiteSpace: "nowrap" }}>
                                    <button onClick={() => openViewStudent(s)} style={{...opBtn, backgroundColor:"#042954", marginRight:"6px"}}>👁️ View</button>
                                    <button onClick={() => openEditStudent(s)} style={{...opBtn, backgroundColor:"#1976d2", marginRight:"6px"}}>✏️ Edit</button>
                                    <button onClick={() => handleDeleteStudent(s.id)} style={delBtn}>Delete</button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))
              ) : (
                filteredStudents.length === 0
                  ? <p style={emptyTd}>No students match the filter.</p>
                  : (
                    <div className="uf-table-wrap">
                    <table style={tableStyle}>
                      <thead><tr style={theadRow}>
                        <th style={th}>#</th><th style={th}>Name</th><th style={th}>Roll No</th>
                        <th style={th}>Department</th><th style={th}>Fayida FAN</th><th style={th}>Year/Sem</th><th style={th}>Docs</th><th style={th}>Actions</th>
                      </tr></thead>
                      <tbody>
                        {filteredStudents.map((s, i) => (
                          <tr key={s.id}>
                            <td style={td}>{i+1}</td><td style={td}>{s.full_name}</td>
                            <td style={td}>{s.roll_number}</td><td style={td}>{s.department_name || "—"}</td>
                            <td style={td}>{s.fayida_fan_number || "—"}</td>
                            <td style={td}>
                              Y{s.year_of_study||1}/S{s.semester||1}
                              {s.semester_transition_pending && (
                                <span style={{ marginLeft: "6px", backgroundColor: "#ff9800", color: "white", fontSize: "10px", padding: "1px 5px", borderRadius: "3px", fontWeight: "bold" }}>
                                  FEE PENDING
                                </span>
                              )}
                            </td>
                            <td style={td}>
                              <span style={{ fontSize: "12px", color: (s.has_transcript_9_12 && s.has_national_exam_doc) ? "#2e7d32" : "#666", fontWeight: "bold" }}>
                                {(s.has_transcript_9_12 ? 1 : 0) + (s.has_national_exam_doc ? 1 : 0)}/2
                              </span>
                            </td>
                            <td style={{ ...td, whiteSpace: "nowrap" }}>
                              <button onClick={() => openViewStudent(s)} style={{...opBtn, backgroundColor:"#042954", marginRight:"6px"}}>👁️ View</button>
                              <button onClick={() => openEditStudent(s)} style={{...opBtn, backgroundColor:"#1976d2", marginRight:"6px"}}>✏️ Edit</button>
                              <button onClick={() => handleDeleteStudent(s.id)} style={delBtn}>Delete</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  )
              )}
            </div>
          )}

          {/* ── TEACHERS ── */}
          {activeTab === "teachers" && (
            <div style={whiteBox}>
              <h3 style={boxHeader}>👨‍🏫 Teacher Management</h3>

              {/* View Teacher Details Modal */}
              {viewTeacher && (
                <div className="uf-modal-overlay">
                  <div className="uf-modal" style={{ maxWidth: "760px" }}>
                    <div className="uf-flex-between" style={{ marginBottom: "16px", borderBottom: "2px solid #673ab7", paddingBottom: "10px" }}>
                      <h3 style={{ margin: 0, color: "#042954" }}>👨‍🏫 Teacher Details — {viewTeacher.full_name}</h3>
                      <button onClick={() => setViewTeacher(null)} style={delBtn}>✕ Close</button>
                    </div>

                    {[
                      {
                        title: "Account & Employment Info",
                        items: [
                          ["Full Name", viewTeacher.full_name],
                          ["Teacher ID No", viewTeacher.teacher_id_no],
                          ["Username", viewTeacher.username],
                          ["Department", viewTeacher.department_name],
                          ["Gender", viewTeacher.gender],
                          ["Email", viewTeacher.email],
                          ["Contact No", viewTeacher.contact_no],
                          ["Employment Type", viewTeacher.employment_type],
                          ["Hire Date", viewTeacher.hire_date],
                        ],
                      },
                      {
                        title: "Personal & Identity Details",
                        items: [
                          ["Date of Birth", viewTeacher.date_of_birth],
                          ["Place of Birth", viewTeacher.place_of_birth],
                          ["Nationality", viewTeacher.nationality],
                          ["Current Address", viewTeacher.address],
                          ["Fayida Digital ID (FAN)", viewTeacher.fayida_fan_number],
                          ["Emergency Contact Name", viewTeacher.emergency_contact_name],
                          ["Emergency Contact Phone", viewTeacher.emergency_contact_phone],
                        ],
                      },
                      {
                        title: "Academic & Professional Qualifications",
                        items: [
                          ["Highest Qualification", viewTeacher.qualification],
                          ["Specialization", viewTeacher.specialization],
                          ["Graduated University", viewTeacher.university_graduated],
                          ["Graduation Year", viewTeacher.graduation_year],
                          ["Years of Experience", viewTeacher.years_of_experience],
                        ],
                      },
                    ].map(section => (
                      <div key={section.title} style={{ marginBottom: "16px", padding: "14px", backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "8px" }}>
                        <h4 style={{ margin: "0 0 10px", fontSize: "13px", color: "#042954", textTransform: "uppercase", borderBottom: "1px solid #dce5f2", paddingBottom: "6px" }}>
                          {section.title}
                        </h4>
                        <div className="uf-grid-2">
                          {section.items.map(([lbl, val]) => (
                            <div key={lbl} style={{ backgroundColor: "white", padding: "8px 10px", borderRadius: "6px", border: "1px solid #eceff5" }}>
                              <div style={labelSm}>{lbl}</div>
                              <div style={{ fontSize: "13px", fontWeight: "bold", color: "#222", wordBreak: "break-word" }}>{val || "—"}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div style={{ marginBottom: "16px", padding: "14px", backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "8px" }}>
                      <h4 style={{ margin: "0 0 10px", fontSize: "13px", color: "#042954", textTransform: "uppercase", borderBottom: "1px solid #dce5f2", paddingBottom: "6px" }}>
                        Educational Document
                      </h4>
                      {viewTeacher.teacher_education_doc_image ? (
                        <div style={{ backgroundColor: "white", padding: "12px", borderRadius: "6px", border: "1px solid #dce5f2" }}>
                          <img
                            src={viewTeacher.teacher_education_doc_image}
                            alt="Teacher Educational Document"
                            onClick={() => window.open(viewTeacher.teacher_education_doc_image, "_blank")}
                            style={{ width: "100%", maxHeight: "260px", objectFit: "contain", borderRadius: "6px", border: "1px solid #e0e0e0", cursor: "pointer", backgroundColor: "#fafafa" }}
                          />
                          <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                            <button type="button" onClick={() => window.open(viewTeacher.teacher_education_doc_image, "_blank")} style={{ ...opBtn, flex: 1, backgroundColor: "#1976d2" }}>
                              🔍 Open Full
                            </button>
                            <a href={viewTeacher.teacher_education_doc_image} download={`teacher_doc_${viewTeacher.teacher_id_no || viewTeacher.id}.jpg`} style={{ ...opBtn, flex: 1, backgroundColor: "#042954", textAlign: "center", textDecoration: "none" }}>
                              📥 Download
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div style={{ padding: "20px", textAlign: "center", color: "#999", fontSize: "13px", backgroundColor: "white", borderRadius: "6px" }}>
                          Not uploaded
                        </div>
                      )}
                    </div>

                    <div style={{ display: "flex", gap: "10px" }}>
                      <button onClick={() => { const t = viewTeacher; setViewTeacher(null); openEditTeacher(t); }} style={{ ...addBtn, flex: 1 }}>
                        ✏️ Edit Teacher
                      </button>
                      <button onClick={() => setViewTeacher(null)} style={{ flex: 1, padding: "10px", backgroundColor: "#607d8b", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Edit Teacher Modal */}
              {editTeacher && (
                <div className="uf-modal-overlay">
                  <div className="uf-modal" style={{ maxWidth: "740px" }}>
                    <h3 style={{ margin: "0 0 20px", color: "#042954" }}>✏️ Edit Teacher — {editTeacher.full_name}</h3>
                    <div className="uf-grid-2">
                      <div><label style={labelSm}>Full Name</label><input style={inputStyle} value={editTeacher.full_name || ""} onChange={e => setEditTeacher({ ...editTeacher, full_name: e.target.value })} /></div>
                      <div><label style={labelSm}>Teacher ID No</label><input style={inputStyle} value={editTeacher.teacher_id_no || ""} onChange={e => setEditTeacher({ ...editTeacher, teacher_id_no: e.target.value })} /></div>
                      <div><label style={labelSm}>Email</label><input style={inputStyle} value={editTeacher.email || ""} onChange={e => setEditTeacher({ ...editTeacher, email: e.target.value })} /></div>
                      <div><label style={labelSm}>Contact No</label><input style={inputStyle} value={editTeacher.contact_no || ""} onChange={e => setEditTeacher({ ...editTeacher, contact_no: e.target.value })} /></div>
                      <div><label style={labelSm}>Department</label>
                        <select style={inputStyle} value={editTeacher.department_id || ""} onChange={e => setEditTeacher({ ...editTeacher, department_id: e.target.value })}>
                          <option value="">Select</option>{departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                      </div>
                      <div><label style={labelSm}>Gender</label>
                        <select style={inputStyle} value={editTeacher.gender || ""} onChange={e => setEditTeacher({ ...editTeacher, gender: e.target.value })}>
                          <option value="">—</option><option value="Male">Male</option><option value="Female">Female</option>
                        </select>
                      </div>
                    </div>
                    <TeacherDetailFields
                      values={editTeacher}
                      onChange={(field, val) => setEditTeacher(prev => ({ ...prev, [field]: val }))}
                      inputStyle={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}
                      labelStyle={labelSm}
                    />
                    <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                      <button onClick={handleSaveEditTeacher} style={{ ...addBtn, flex: 1 }}>💾 Save Changes</button>
                      <button onClick={() => setEditTeacher(null)} style={{ flex: 1, padding: "10px", backgroundColor: "#e53935", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Cancel</button>
                    </div>
                  </div>
                </div>
              )}

              {/* Add Teacher Form */}
              <div style={{ marginBottom: "20px", padding: "15px", backgroundColor: "#f8faff", borderRadius: "8px", border: "1px solid #e1e8f0" }}>
                <div className="uf-flex-between" style={{ marginBottom: "12px" }}>
                  <strong style={{ color: "#042954", fontSize: "14px" }}>➕ Register New Teacher</strong>
                  <button
                    type="button"
                    onClick={() => setShowAddTeacherDetails(v => !v)}
                    style={{ padding: "5px 12px", backgroundColor: "#e3eaf6", color: "#042954", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "bold" }}
                  >
                    {showAddTeacherDetails ? "▲ Hide Detailed Info & Document" : "▼ Show Detailed Info & Document"}
                  </button>
                </div>
                <div className="uf-form-row" style={{ marginBottom: showAddTeacherDetails ? "10px" : "0" }}>
                  <input style={inputStyle} placeholder="Username *" value={newTeacher.username} onChange={e => setNewTeacher({...newTeacher, username: e.target.value})} />
                  <input style={inputStyle} placeholder="Full Name *" value={newTeacher.full_name} onChange={e => setNewTeacher({...newTeacher, full_name: e.target.value})} />
                  <input style={inputStyle} placeholder="Teacher ID (auto e.g. 0001/26 if blank)" value={newTeacher.teacher_id_no} onChange={e => setNewTeacher({...newTeacher, teacher_id_no: e.target.value})} />
                  <input style={inputStyle} placeholder="Email" value={newTeacher.email} onChange={e => setNewTeacher({...newTeacher, email: e.target.value})} />
                  <input style={inputStyle} placeholder="Contact No" value={newTeacher.contact_no} onChange={e => setNewTeacher({...newTeacher, contact_no: e.target.value})} />
                  <input style={inputStyle} placeholder="Password" value={newTeacher.password} onChange={e => setNewTeacher({...newTeacher, password: e.target.value})} />
                  <select style={inputStyle} value={newTeacher.gender} onChange={e => setNewTeacher({...newTeacher, gender: e.target.value})}>
                    <option value="">Gender</option>
                    <option value="Male">Male (M)</option>
                    <option value="Female">Female (F)</option>
                  </select>
                  <select style={inputStyle} value={newTeacher.department_id} onChange={e => setNewTeacher({...newTeacher, department_id: e.target.value})}>
                    <option value="">Select Department</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                {showAddTeacherDetails && (
                  <TeacherDetailFields
                    values={newTeacher}
                    onChange={(field, val) => setNewTeacher(prev => ({ ...prev, [field]: val }))}
                    inputStyle={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}
                    labelStyle={labelSm}
                  />
                )}
                <button style={addBtn} onClick={handleAddTeacher}>+ Add Teacher</button>
              </div>
              <div className="uf-table-wrap">
              <table style={tableStyle}>
                <thead><tr style={theadRow}>
                  <th style={th}>#</th><th style={th}>Name</th><th style={th}>Teacher ID</th><th style={th}>Username</th>
                  <th style={th}>Department</th><th style={th}>Qualification</th><th style={th}>Doc</th><th style={th}>Email</th><th style={th}>Actions</th>
                </tr></thead>
                <tbody>
                  {teacherList.length === 0
                    ? <tr><td colSpan="9" style={emptyTd}>No teachers yet.</td></tr>
                    : teacherList.map((t, i) => (
                      <tr key={t.id}>
                        <td style={td}>{i+1}</td><td style={td}>{t.full_name}</td>
                        <td style={{ ...td, fontWeight: "bold", color: "#673ab7" }}>{t.teacher_id_no || "—"}</td>
                        <td style={td}>{t.username}</td><td style={td}>{t.department_name || "—"}</td>
                        <td style={td}>{t.qualification || "—"}</td>
                        <td style={td}>
                          <span style={{ fontSize: "12px", color: t.has_education_doc ? "#2e7d32" : "#666", fontWeight: "bold" }}>
                            {t.has_education_doc ? "1/1" : "0/1"}
                          </span>
                        </td>
                        <td style={td}>{t.email || "—"}</td>
                        <td style={{ ...td, whiteSpace: "nowrap" }}>
                          <button onClick={() => openViewTeacher(t)} style={{ ...opBtn, backgroundColor: "#042954", marginRight: "6px" }}>👁️ View</button>
                          <button onClick={() => openEditTeacher(t)} style={{ ...opBtn, backgroundColor: "#1976d2", marginRight: "6px" }}>✏️ Edit</button>
                          <button onClick={() => handleDeleteTeacher(t.id)} style={delBtn}>Delete</button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              </div>
            </div>
          )}

          {/* ── COURSES ── */}
          {activeTab === "courses" && (
            <div style={whiteBox}>
              <h3 style={boxHeader}>📚 Course Management</h3>
              <div className="uf-form-row">
                <input style={inputStyle} placeholder="Course Name *" value={newCourse.course_name} onChange={e => setNewCourse({...newCourse, course_name: e.target.value})} />
                <input style={inputStyle} placeholder="Course Code *" value={newCourse.course_code} onChange={e => setNewCourse({...newCourse, course_code: e.target.value})} />
                <input style={{...inputStyle, maxWidth:"80px"}} placeholder="Credits" type="number" value={newCourse.credits} onChange={e => setNewCourse({...newCourse, credits: e.target.value})} />
                <input style={inputStyle} placeholder="Section" value={newCourse.section} onChange={e => setNewCourse({...newCourse, section: e.target.value})} />
                <select style={inputStyle} value={newCourse.year_of_study} onChange={e => setNewCourse({...newCourse, year_of_study: e.target.value})}>
                  <option value="">Year *</option>
                  <option value="1">Year 1</option><option value="2">Year 2</option><option value="3">Year 3</option><option value="4">Year 4</option>
                </select>
                <select style={inputStyle} value={newCourse.semester} onChange={e => setNewCourse({...newCourse, semester: e.target.value})}>
                  <option value="">Semester *</option>
                  <option value="1">Semester 1</option><option value="2">Semester 2</option>
                </select>
                <select style={inputStyle} value={newCourse.department_id} onChange={e => setNewCourse({...newCourse, department_id: e.target.value})}>
                  <option value="">Department *</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <select style={inputStyle} value={newCourse.teacher_id} onChange={e => setNewCourse({...newCourse, teacher_id: e.target.value})}>
                  <option value="">Assign Teacher</option>
                  {teacherList.map(t => <option key={t.id} value={t.id}>{t.full_name}</option>)}
                </select>
                <button style={addBtn} onClick={handleAddCourse}>+ Add Course</button>
              </div>
              <div className="uf-table-wrap">
              <table style={tableStyle}>
                <thead><tr style={theadRow}>
                  <th style={th}>#</th><th style={th}>Course</th><th style={th}>Code</th>
                  <th style={th}>Year/Sem</th><th style={th}>Dept</th><th style={th}>Credits</th><th style={th}>Section</th><th style={th}>Teacher</th><th style={th}>Action</th>
                </tr></thead>
                <tbody>
                  {courseList.length === 0
                    ? <tr><td colSpan="9" style={emptyTd}>No courses yet.</td></tr>
                    : courseList.map((c, i) => (
                      <tr key={c.id}>
                        <td style={td}>{i+1}</td><td style={td}>{c.course_name}</td>
                        <td style={td}>{c.course_code}</td>
                        <td style={td}>{c.year_of_study ? `Y${c.year_of_study}/S${c.semester}` : "—"}</td>
                        <td style={td}>{c.department_name || "—"}</td>
                        <td style={td}>{c.credits}</td><td style={td}>{c.section || "—"}</td>
                        <td style={td}>{c.teacher_name || "Unassigned"}</td>
                        <td style={td}><button onClick={() => handleDeleteCourse(c.id)} style={delBtn}>Delete</button></td>
                      </tr>
                    ))}
                </tbody>
              </table>
              </div>
            </div>
          )}

          {/* ── GRADES ── */}
          {activeTab === "grades" && (() => {
            const groupGradesBySemester = (grades) => {
              const sorted = [...grades].sort((a, b) => {
                if ((a.year_of_study || 0) !== (b.year_of_study || 0)) return (a.year_of_study || 0) - (b.year_of_study || 0);
                if ((a.semester || 0) !== (b.semester || 0)) return (a.semester || 0) - (b.semester || 0);
                return (a.course_name || "").localeCompare(b.course_name || "");
              });
              const groups = {};
              for (const g of sorted) {
                const key = `Year ${g.year_of_study || "?"} — Semester ${g.semester || "?"}`;
                if (!groups[key]) groups[key] = [];
                groups[key].push(g);
              }
              return Object.entries(groups);
            };

            const printStudentGradeReport = (student, semesterEntries) => {
              const w = window.open("", "_blank");
              if (!w) return;
              const isSingle = semesterEntries.length === 1;
              const titleSuffix = isSingle ? semesterEntries[0][0] : "All Semesters";
              const tablesHtml = semesterEntries.map(([semLabel, semGrades]) => `
                <h3 style="color:#042954;background:#e3f2fd;padding:8px 14px;border-radius:6px;margin:20px 0 10px">${semLabel}</h3>
                <table border="1" cellpadding="7" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:12px">
                  <thead style="background:#042954;color:white">
                    <tr><th>#</th><th>Course</th><th>Code</th><th>Mid</th><th>Final</th><th>Assign.</th><th>Quiz</th><th>Total</th><th>Grade</th><th>Remarks</th></tr>
                  </thead>
                  <tbody>
                    ${semGrades.map((g, i) => `<tr style="background:${i % 2 === 0 ? "white" : "#f9f9f9"}">
                      <td>${i + 1}</td><td>${g.course_name || "—"}</td><td>${g.course_code || "—"}</td>
                      <td>${g.mid ?? "—"}</td><td>${g.final ?? "—"}</td>
                      <td>${g.assignment ?? "—"}</td><td>${g.quiz ?? "—"}</td>
                      <td><b>${g.total ?? "—"}</b></td>
                      <td><b style="color:#042954">${g.grade || "—"}</b></td>
                      <td>${g.remarks || "—"}</td>
                    </tr>`).join("")}
                  </tbody>
                </table>`).join("");
              w.document.write(`<!DOCTYPE html><html><head><title>${student.full_name} — ${titleSuffix}</title>
                <style>body{font-family:Arial,sans-serif;padding:30px;color:#333}th,td{border:1px solid #ccc;padding:7px}@media print{body{padding:15px}}</style>
              </head><body>
                <div style="text-align:center;margin-bottom:20px">
                  <h1 style="color:#042954;margin:0">UniFlow University</h1>
                  <h2 style="color:#555;margin:6px 0">Student Grade Report — ${titleSuffix}</h2>
                  <p style="margin:6px 0;font-size:13px"><b>Student:</b> ${student.full_name || "—"} &nbsp;|&nbsp; <b>ID:</b> ${student.student_id_no || "—"} &nbsp;|&nbsp; <b>Roll No:</b> ${student.roll_number || "—"} &nbsp;|&nbsp; <b>Dept:</b> ${student.department_name || "—"}</p>
                  <p style="color:#888;font-size:12px">Generated: ${new Date().toLocaleString()} &nbsp;|&nbsp; Admin: ${user.full_name || "Administrator"}</p>
                  <hr style="margin:14px 0">
                </div>
                ${tablesHtml}
                <script>window.onload=()=>{window.print();}</script>
              </body></html>`);
              w.document.close();
            };

            const byDept = gradeList.reduce((acc, g) => {
              const key = g.department_name || "—";
              if (!acc[key]) acc[key] = [];
              acc[key].push(g);
              return acc;
            }, {});

            const groupStudentsInDept = (rows) => {
              const map = new Map();
              for (const g of rows) {
                const key = g.student_id || `${g.roll_number || ""}_${g.full_name || ""}`;
                if (!map.has(key)) {
                  map.set(key, {
                    studentKey: key,
                    student_id: g.student_id,
                    full_name: g.full_name || "—",
                    student_id_no: g.student_id_no || "—",
                    roll_number: g.roll_number || "—",
                    section: g.section || "—",
                    department_name: g.department_name || "—",
                    grades: [],
                  });
                }
                map.get(key).grades.push(g);
              }
              return Array.from(map.values()).map((st) => ({
                ...st,
                semesters: groupGradesBySemester(st.grades),
              }));
            };

            return (
            <div style={whiteBox}>
              <div className="uf-flex-between" style={{ marginBottom: "16px" }}>
                <h3 style={{ ...boxHeader, margin: 0, border: 0, padding: 0 }}>💯 Global Grade Report</h3>
                {gradeList.length > 0 && (
                  <button onClick={() => {
                    const w = window.open("", "_blank");
                    const sections = Object.entries(byDept).map(([dept, rows]) => `
                      <h2 style="color:white;background:#042954;padding:10px 16px;border-radius:6px;margin:24px 0 0">🏛️ ${dept}</h2>
                      <table border="1" cellpadding="7" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:8px">
                        <thead style="background:#1a3a5a;color:white">
                          <tr><th>#</th><th>Student</th><th>Stu. ID</th><th>Roll No</th><th>Course</th><th>Y/S</th><th>Mid</th><th>Final</th><th>Assign.</th><th>Quiz</th><th>Total</th><th>Grade</th><th>Remarks</th></tr>
                        </thead>
                        <tbody>
                          ${rows.map((g, i) => `<tr style="background:${i % 2 === 0 ? "white" : "#f9f9f9"}">
                            <td>${i + 1}</td><td>${g.full_name || "—"}</td><td>${g.student_id_no || "—"}</td>
                            <td>${g.roll_number || "—"}</td><td>${g.course_name || "—"}</td>
                            <td>${g.year_of_study ? `Y${g.year_of_study}/S${g.semester}` : "—"}</td>
                            <td>${g.mid ?? "—"}</td><td>${g.final ?? "—"}</td>
                            <td>${g.assignment ?? "—"}</td><td>${g.quiz ?? "—"}</td>
                            <td><b>${g.total ?? "—"}</b></td>
                            <td><b style="color:#042954">${g.grade || "—"}</b></td>
                            <td>${g.remarks || "—"}</td>
                          </tr>`).join("")}
                        </tbody>
                      </table>`).join("");
                    w.document.write(`<!DOCTYPE html><html><head><title>UniFlow Grade Reports</title>
                      <style>body{font-family:Arial,sans-serif;padding:30px;color:#333}th,td{border:1px solid #ccc;padding:7px}@media print{body{padding:15px}}</style>
                    </head><body>
                      <div style="text-align:center;margin-bottom:20px">
                        <h1 style="color:#042954;margin:0">UniFlow University</h1>
                        <h2 style="color:#555;margin:6px 0">Global Grade Report — All Departments</h2>
                        <p style="color:#888;font-size:13px">Generated: ${new Date().toLocaleString()} &nbsp;|&nbsp; Admin: ${user.full_name || "Administrator"}</p>
                        <hr style="margin:14px 0">
                      </div>
                      ${sections}
                      <script>window.onload=()=>{window.print();}</script>
                    </body></html>`);
                    w.document.close();
                  }} style={{ padding: "8px 18px", backgroundColor: "#042954", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "bold" }}>
                    🖨️ Print All Grades
                  </button>
                )}
              </div>

              {selectedStudentGrades && (
                <div className="uf-modal-overlay">
                  <div className="uf-modal" style={{ maxWidth: "860px" }}>
                    <div className="uf-flex-between" style={{ marginBottom: "14px", borderBottom: "2px solid #042954", paddingBottom: "10px" }}>
                      <div>
                        <h3 style={{ margin: 0, color: "#042954" }}>🎓 {selectedStudentGrades.full_name} — Grade Report</h3>
                        <div style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>
                          ID: <strong>{selectedStudentGrades.student_id_no}</strong> &nbsp;|&nbsp; Roll No: <strong>{selectedStudentGrades.roll_number}</strong> &nbsp;|&nbsp; Dept: <strong>{selectedStudentGrades.department_name}</strong>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <button
                          onClick={() => printStudentGradeReport(selectedStudentGrades, selectedStudentGrades.semesters)}
                          style={{ padding: "7px 14px", backgroundColor: "#042954", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "bold" }}
                        >
                          🖨️ Print All Semesters
                        </button>
                        <button onClick={() => setSelectedStudentGrades(null)} style={delBtn}>✕ Close</button>
                      </div>
                    </div>

                    {selectedStudentGrades.semesters.map(([semLabel, semGrades]) => (
                      <div key={semLabel} style={{ marginBottom: "20px", border: "1px solid #dce5f2", borderRadius: "8px", overflow: "hidden" }}>
                        <div className="uf-flex-between" style={{ backgroundColor: "#e3f2fd", padding: "10px 14px" }}>
                          <h4 style={{ margin: 0, color: "#042954", fontSize: "14px" }}>📅 {semLabel}</h4>
                          <button
                            onClick={() => printStudentGradeReport(selectedStudentGrades, [[semLabel, semGrades]])}
                            style={{ padding: "5px 12px", backgroundColor: "#042954", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "bold" }}
                          >
                            🖨️ Print Semester
                          </button>
                        </div>
                        <div className="uf-table-wrap">
                          <table style={tableStyle}>
                            <thead><tr style={theadRow}>
                              <th style={th}>#</th>
                              <th style={th}>Course</th><th style={th}>Code</th>
                              <th style={th}>Mid</th><th style={th}>Final</th>
                              <th style={th}>Assign.</th><th style={th}>Quiz</th>
                              <th style={th}>Total</th><th style={th}>Grade</th><th style={th}>Remarks</th>
                            </tr></thead>
                            <tbody>
                              {semGrades.map((g, idx) => (
                                <tr key={g.id} style={{ backgroundColor: idx % 2 === 0 ? "white" : "#fafafa" }}>
                                  <td style={td}>{idx + 1}</td>
                                  <td style={td}>{g.course_name || "—"}</td>
                                  <td style={td}>{g.course_code || "—"}</td>
                                  <td style={td}>{g.mid ?? "—"}</td>
                                  <td style={td}>{g.final ?? "—"}</td>
                                  <td style={td}>{g.assignment ?? "—"}</td>
                                  <td style={td}>{g.quiz ?? "—"}</td>
                                  <td style={{ ...td, fontWeight: "bold" }}>{g.total ?? "—"}</td>
                                  <td style={{ ...td, fontWeight: "bold", color: "#042954" }}>{g.grade || "—"}</td>
                                  <td style={td}>{g.remarks || "—"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {gradeList.length === 0
                ? <p style={emptyTd}>No grades recorded yet.</p>
                : Object.entries(byDept).map(([dept, rows]) => {
                    const deptStudents = groupStudentsInDept(rows);
                    return (
                      <div key={dept} style={{ marginBottom: "30px" }}>
                        <div className="uf-flex-between" style={{ backgroundColor: "#042954", color: "white", padding: "10px 16px", borderRadius: "6px 6px 0 0" }}>
                          <span style={{ fontWeight: "bold", fontSize: "15px" }}>🏛️ {dept} ({deptStudents.length} student{deptStudents.length === 1 ? "" : "s"})</span>
                          <button onClick={() => {
                            const w = window.open("", "_blank");
                            w.document.write(`<!DOCTYPE html><html><head><title>Grade Report — ${dept}</title><style>body{font-family:Arial,sans-serif;padding:30px}th,td{border:1px solid #ccc;padding:7px}table{width:100%;border-collapse:collapse}</style></head><body>
                              <div style="text-align:center;margin-bottom:20px">
                                <h1 style="color:#042954;margin:0">UniFlow University</h1>
                                <h2 style="margin:6px 0">Grade Report — ${dept}</h2>
                                <p style="color:#888;font-size:13px">Generated: ${new Date().toLocaleString()}</p><hr>
                              </div>
                              <table border="1" cellpadding="7" cellspacing="0">
                                <thead style="background:#042954;color:white"><tr><th>#</th><th>Student</th><th>Stu. ID</th><th>Roll No</th><th>Course</th><th>Y/S</th><th>Mid</th><th>Final</th><th>Assign.</th><th>Quiz</th><th>Total</th><th>Grade</th><th>Remarks</th></tr></thead>
                                <tbody>${rows.map((g, i) => `<tr style="background:${i % 2 === 0 ? "white" : "#f9f9f9"}"><td>${i + 1}</td><td>${g.full_name || "—"}</td><td>${g.student_id_no || "—"}</td><td>${g.roll_number || "—"}</td><td>${g.course_name || "—"}</td><td>${g.year_of_study ? `Y${g.year_of_study}/S${g.semester}` : "—"}</td><td>${g.mid ?? "—"}</td><td>${g.final ?? "—"}</td><td>${g.assignment ?? "—"}</td><td>${g.quiz ?? "—"}</td><td><b>${g.total ?? "—"}</b></td><td><b style="color:#042954">${g.grade || "—"}</b></td><td>${g.remarks || "—"}</td></tr>`).join("")}</tbody>
                              </table>
                              <script>window.onload=()=>{window.print();}</script>
                            </body></html>`);
                            w.document.close();
                          }} style={{ padding: "5px 14px", backgroundColor: "white", color: "#042954", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "bold" }}>
                            🖨️ Print
                          </button>
                        </div>
                        <div className="uf-table-wrap">
                        <table style={{ ...tableStyle, borderRadius: "0 0 6px 6px" }}>
                          <thead><tr style={theadRow}>
                            <th style={th}>#</th>
                            <th style={th}>Student</th>
                            <th style={th}>Student ID</th>
                            <th style={th}>Roll No</th>
                            <th style={th}>Semesters</th>
                            <th style={th}>Total Courses</th>
                            <th style={th}>Action</th>
                          </tr></thead>
                          <tbody>
                            {deptStudents.map((st, i) => (
                              <tr key={st.studentKey} style={{ backgroundColor: i % 2 === 0 ? "white" : "#fafafa" }}>
                                <td style={td}>{i + 1}</td>
                                <td style={td}>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedStudentGrades(st)}
                                    style={{ background: "none", border: "none", padding: 0, color: "#042954", fontWeight: "bold", cursor: "pointer", textDecoration: "underline", fontSize: "14px", textAlign: "left" }}
                                  >
                                    {st.full_name}
                                  </button>
                                </td>
                                <td style={td}>{st.student_id_no}</td>
                                <td style={td}>{st.roll_number}</td>
                                <td style={td}>{st.semesters.length}</td>
                                <td style={td}>{st.grades.length}</td>
                                <td style={td}>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedStudentGrades(st)}
                                    style={{ ...opBtn, backgroundColor: "#042954" }}
                                  >
                                    📊 View Grades
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        </div>
                      </div>
                    );
                  })}
            </div>
            );
          })()}

          {/* ── FINANCIAL ── */}
          {activeTab === "financial" && (() => {
            const deptGroups = studentList.reduce((acc, s) => {
              const deptName = s.department_name || "No Department";
              if (!acc[deptName]) acc[deptName] = [];
              acc[deptName].push(s);
              return acc;
            }, {});
            const deptNames = Object.keys(deptGroups).sort((a, b) => a.localeCompare(b));
            const activeDept = (finDept && deptGroups[finDept]) ? finDept : (deptNames[0] || "");
            const activeDeptStudents = (deptGroups[activeDept] || []).filter(s => {
              if (finYearFilter !== "all" && String(s.year_of_study || 1) !== finYearFilter) return false;
              if (finSemFilter !== "all" && String(s.semester || 1) !== finSemFilter) return false;
              return true;
            });

            const ysGroups = activeDeptStudents.reduce((acc, s) => {
              const y = s.year_of_study || 1;
              const sem = s.semester || 1;
              const key = `${y}_${sem}`;
              if (!acc[key]) acc[key] = { year: y, semester: sem, label: `Year ${y} — Semester ${sem}`, students: [] };
              acc[key].students.push(s);
              return acc;
            }, {});
            const sortedYsGroups = Object.values(ysGroups).sort((a, b) => (a.year - b.year) || (a.semester - b.semester));

            const selectedSet = new Set(selectedFinStudents);
            const toggleStudentId = (id) => {
              setSelectedFinStudents(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
            };
            const toggleGroupIds = (ids) => {
              const allSelected = ids.length > 0 && ids.every(id => selectedSet.has(id));
              if (allSelected) {
                const removeSet = new Set(ids);
                setSelectedFinStudents(prev => prev.filter(id => !removeSet.has(id)));
              } else {
                setSelectedFinStudents(prev => [...new Set([...prev, ...ids])]);
              }
            };
            const activeDeptIds = activeDeptStudents.map(s => s.id);
            const allInDeptSelected = activeDeptIds.length > 0 && activeDeptIds.every(id => selectedSet.has(id));

            return (
            <div style={whiteBox}>
              <h3 style={boxHeader}>💰 Financial Records</h3>

              <div style={{ padding: "16px", backgroundColor: "#f8faff", borderRadius: "8px", border: "1px solid #e1e8f0", marginBottom: "20px" }}>
                <div style={{ fontWeight: "bold", color: "#042954", fontSize: "14px", marginBottom: "10px" }}>
                  1. Record Details
                </div>
                <div className="uf-form-row" style={{ marginBottom: "16px" }}>
                  <input style={inputStyle} placeholder="Amount *" type="number" value={newFinancial.amount} onChange={e => setNewFinancial({...newFinancial, amount: e.target.value})} />
                  <select style={inputStyle} value={newFinancial.type} onChange={e => setNewFinancial({...newFinancial, type: e.target.value})}>
                    <option value="fee">Fee</option><option value="fine">Fine</option><option value="scholarship">Scholarship</option>
                  </select>
                  <input style={inputStyle} placeholder="Description" value={newFinancial.description} onChange={e => setNewFinancial({...newFinancial, description: e.target.value})} />
                  <input style={inputStyle} type="date" value={newFinancial.due_date} onChange={e => setNewFinancial({...newFinancial, due_date: e.target.value})} />
                  <select style={inputStyle} value={newFinancial.year_of_study || ""} onChange={e => setNewFinancial({...newFinancial, year_of_study: e.target.value})}>
                    <option value="">Year</option><option value="1">Year 1</option><option value="2">Year 2</option><option value="3">Year 3</option><option value="4">Year 4</option>
                  </select>
                  <select style={inputStyle} value={newFinancial.semester || ""} onChange={e => setNewFinancial({...newFinancial, semester: e.target.value})}>
                    <option value="">Semester</option><option value="1">Semester 1</option><option value="2">Semester 2</option>
                  </select>
                </div>

                <div className="uf-flex-between" style={{ marginBottom: "10px" }}>
                  <div style={{ fontWeight: "bold", color: "#042954", fontSize: "14px" }}>
                    2. Select Students by Department, Year & Semester
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "12px", fontWeight: "bold", color: selectedFinStudents.length > 0 ? "#2e7d32" : "#666", backgroundColor: selectedFinStudents.length > 0 ? "#e8f5e9" : "#eee", padding: "4px 10px", borderRadius: "12px" }}>
                      {selectedFinStudents.length} student(s) selected
                    </span>
                    {selectedFinStudents.length > 0 && (
                      <button type="button" onClick={() => setSelectedFinStudents([])} style={{ ...delBtn, padding: "4px 10px" }}>
                        Clear All
                      </button>
                    )}
                  </div>
                </div>

                {deptNames.length === 0 ? (
                  <p style={{ color: "#999", fontSize: "13px", margin: "8px 0" }}>No students registered yet.</p>
                ) : (
                  <>
                    {/* Department selector buttons */}
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
                      {deptNames.map(dept => {
                        const isActive = dept === activeDept;
                        const deptCount = deptGroups[dept].length;
                        const deptSelectedCount = deptGroups[dept].filter(s => selectedSet.has(s.id)).length;
                        return (
                          <button
                            key={dept}
                            type="button"
                            onClick={() => { setFinDept(dept); setFinYearFilter("all"); setFinSemFilter("all"); }}
                            style={{
                              padding: "8px 14px",
                              borderRadius: "6px",
                              border: isActive ? "2px solid #042954" : "1px solid #cfd8dc",
                              backgroundColor: isActive ? "#042954" : "white",
                              color: isActive ? "#ffc107" : "#042954",
                              fontWeight: "bold",
                              fontSize: "13px",
                              cursor: "pointer",
                            }}
                          >
                            🏛️ {dept} ({deptCount}){deptSelectedCount > 0 ? ` · ${deptSelectedCount} ✓` : ""}
                          </button>
                        );
                      })}
                    </div>

                    {/* Year & Semester filter + Select All inside chosen department */}
                    <div className="uf-flex-between" style={{ marginBottom: "12px", padding: "10px 12px", backgroundColor: "white", borderRadius: "6px", border: "1px solid #dce5f2" }}>
                      <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                        <span style={{ fontSize: "12px", color: "#555", fontWeight: "bold" }}>Filter {activeDept}:</span>
                        <select style={selectSm} value={finYearFilter} onChange={e => setFinYearFilter(e.target.value)}>
                          <option value="all">All Years</option>
                          <option value="1">Year 1</option><option value="2">Year 2</option>
                          <option value="3">Year 3</option><option value="4">Year 4</option>
                        </select>
                        <select style={selectSm} value={finSemFilter} onChange={e => setFinSemFilter(e.target.value)}>
                          <option value="all">All Semesters</option>
                          <option value="1">Semester 1</option><option value="2">Semester 2</option>
                        </select>
                      </div>
                      {activeDeptIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => toggleGroupIds(activeDeptIds)}
                          style={{
                            padding: "6px 12px",
                            backgroundColor: allInDeptSelected ? "#e53935" : "#1976d2",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontSize: "12px",
                            fontWeight: "bold",
                          }}
                        >
                          {allInDeptSelected ? `Deselect All (${activeDeptIds.length})` : `Select All in ${activeDept} (${activeDeptIds.length})`}
                        </button>
                      )}
                    </div>

                    {/* Students separated by Year & Semester */}
                    {sortedYsGroups.length === 0 ? (
                      <p style={{ color: "#999", fontSize: "13px", textAlign: "center", padding: "14px 0" }}>
                        No students in {activeDept} match the selected Year/Semester filter.
                      </p>
                    ) : (
                      sortedYsGroups.map(grp => {
                        const grpIds = grp.students.map(s => s.id);
                        const allGrpSelected = grpIds.every(id => selectedSet.has(id));
                        return (
                          <div key={grp.label} style={{ marginBottom: "12px", backgroundColor: "white", border: "1px solid #dce5f2", borderRadius: "6px", overflow: "hidden" }}>
                            <div className="uf-flex-between" style={{ padding: "8px 12px", backgroundColor: "#e3f2fd" }}>
                              <span style={{ fontWeight: "bold", color: "#042954", fontSize: "13px" }}>
                                📅 {grp.label} ({grp.students.length} student{grp.students.length === 1 ? "" : "s"})
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleGroupIds(grpIds)}
                                style={{
                                  padding: "4px 10px",
                                  backgroundColor: allGrpSelected ? "#e53935" : "#042954",
                                  color: "white",
                                  border: "none",
                                  borderRadius: "4px",
                                  cursor: "pointer",
                                  fontSize: "11px",
                                  fontWeight: "bold",
                                }}
                              >
                                {allGrpSelected ? "Deselect Group" : `Select All Y${grp.year}/S${grp.semester}`}
                              </button>
                            </div>
                            <div className="uf-auto-grid-sm" style={{ padding: "10px 12px" }}>
                              {grp.students.map(s => {
                                const checked = selectedSet.has(s.id);
                                return (
                                  <label
                                    key={s.id}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "8px",
                                      padding: "8px 10px",
                                      borderRadius: "6px",
                                      border: checked ? "2px solid #042954" : "1px solid #e1e8f0",
                                      backgroundColor: checked ? "#eef4ff" : "#fafafa",
                                      cursor: "pointer",
                                      fontSize: "13px",
                                    }}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => toggleStudentId(s.id)}
                                    />
                                    <div style={{ minWidth: 0 }}>
                                      <div style={{ fontWeight: "bold", color: "#042954", wordBreak: "break-word" }}>{s.full_name}</div>
                                      <div style={{ fontSize: "11px", color: "#666" }}>Roll: {s.roll_number || "—"} | ID: {s.student_id_no || "—"}</div>
                                    </div>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </>
                )}

                <button style={{ ...addBtn, marginTop: "6px" }} onClick={handleAddFinancial}>
                  + Add Record{selectedFinStudents.length > 1 ? `s (${selectedFinStudents.length} Students)` : ""}
                </button>
              </div>
              <div className="uf-table-wrap">
              <table style={tableStyle}>
                <thead><tr style={theadRow}>
                  <th style={th}>Student</th><th style={th}>Roll No</th><th style={th}>Amount</th>
                  <th style={th}>Type</th><th style={th}>Sem/Year</th><th style={th}>Status</th><th style={th}>Receipt</th><th style={th}>Action</th>
                </tr></thead>
                <tbody>
                  {financialList.length === 0
                    ? <tr><td colSpan="8" style={emptyTd}>No records yet.</td></tr>
                    : financialList.map(f => (
                      <tr key={f.id} style={{ backgroundColor: f.is_transition_fee && f.status !== 'paid' ? "#fff8f0" : "transparent" }}>
                        <td style={td}>{f.full_name}</td><td style={td}>{f.roll_number}</td>
                        <td style={td}>ETB {f.amount}</td>
                        <td style={td}>
                          {f.is_transition_fee && (
                            <span style={{ backgroundColor: "#e65100", color: "white", fontSize: "10px", padding: "2px 6px", borderRadius: "3px", marginRight: "5px", fontWeight: "bold" }}>
                              TRANSITION
                            </span>
                          )}
                          {f.type}
                        </td>
                        <td style={td}>{f.semester ? `S${f.semester}/Y${f.year_of_study}` : "—"}</td>
                        <td style={td}>
                          <span style={{ padding:"3px 8px", borderRadius:"4px", fontSize:"12px",
                            backgroundColor: f.status==="paid"?"#e8f5e9":f.status==="overdue"?"#fdecea":"#fff8e1",
                            color: f.status==="paid"?"#2e7d32":f.status==="overdue"?"#c62828":"#f57f17" }}>
                            {f.status}
                          </span>
                        </td>
                        <td style={td}>
                          {f.receipt_submitted && f.receipt_image
                            ? <img src={f.receipt_image} alt="receipt" style={{ width: "60px", height: "50px", objectFit: "cover", borderRadius: "4px", cursor: "pointer" }}
                                onClick={() => window.open(f.receipt_image, '_blank')} />
                            : f.receipt_submitted
                              ? <span style={{ fontSize: "12px", color: "#f57f17", fontWeight: "bold" }}>⏳ Submitted (no image)</span>
                              : <span style={{ fontSize: "12px", color: "#aaa" }}>None</span>}
                        </td>
                        <td style={td}>
                          {f.status !== "paid" && f.receipt_submitted && (
                            <button onClick={() => {
                              const msg = prompt("Enter confirmation message to student:", f.is_transition_fee
                                ? "Your semester fee has been confirmed. You can now enroll in next semester courses."
                                : "Your payment has been confirmed. Thank you!");
                              if (msg !== null) handleMarkPaid(f.id, msg);
                            }} style={{...opBtn, fontSize:"11px", padding:"5px 10px", backgroundColor: f.is_transition_fee ? "#e65100" : "#4caf50"}}>
                              ✅ {f.is_transition_fee ? "Approve & Unlock" : "Confirm Paid"}
                            </button>
                          )}
                          {f.status !== "paid" && !f.receipt_submitted && (
                            <button onClick={() => handleMarkPaid(f.id, "Your payment has been confirmed by admin.")}
                              style={{...opBtn, fontSize:"11px", padding:"5px 10px"}}>Mark Paid</button>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              </div>
            </div>
            );
          })()}

          {/* ── PAYMENT STATUS ── */}
          {activeTab === "payments" && (
            <div>
              <div style={whiteBox}>
                <h3 style={boxHeader}>✅ Paid Students</h3>
                {paymentStatus.paid.length === 0
                  ? <p style={{ color: "#999", textAlign: "center" }}>No paid records yet.</p>
                  : <div className="uf-table-wrap"><table style={tableStyle}>
                      <thead><tr style={theadRow}>
                        <th style={th}>Student ID</th><th style={th}>Name</th><th style={th}>Roll No</th>
                        <th style={th}>Department</th><th style={th}>Amount</th><th style={th}>Sem/Year</th><th style={th}>Date</th>
                      </tr></thead>
                      <tbody>
                        {paymentStatus.paid.map((p, i) => (
                          <tr key={i}>
                            <td style={td}>{p.student_id_no || "—"}</td>
                            <td style={td}>{p.full_name}</td>
                            <td style={td}>{p.roll_number}</td>
                            <td style={td}>{p.department_name || "—"}</td>
                            <td style={td}>ETB {p.amount}</td>
                            <td style={td}>{p.semester ? `S${p.semester}/Y${p.year_of_study}` : "—"}</td>
                            <td style={td}>{new Date(p.created_at).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table></div>}
              </div>
              <div style={whiteBox}>
                <h3 style={boxHeader}>⏳ Unpaid Students</h3>
                {paymentStatus.unpaid.length === 0
                  ? <p style={{ color: "#999", textAlign: "center" }}>All students have paid!</p>
                  : <div className="uf-table-wrap"><table style={tableStyle}>
                      <thead><tr style={theadRow}>
                        <th style={th}>Student ID</th><th style={th}>Name</th><th style={th}>Roll No</th>
                        <th style={th}>Department</th><th style={th}>Amount</th><th style={th}>Sem/Year</th><th style={th}>Due Date</th>
                      </tr></thead>
                      <tbody>
                        {paymentStatus.unpaid.map((p, i) => (
                          <tr key={i}>
                            <td style={td}>{p.student_id_no || "—"}</td>
                            <td style={td}>{p.full_name}</td>
                            <td style={td}>{p.roll_number}</td>
                            <td style={td}>{p.department_name || "—"}</td>
                            <td style={{ ...td, color: "#c62828", fontWeight: "bold" }}>ETB {p.amount}</td>
                            <td style={td}>{p.semester ? `S${p.semester}/Y${p.year_of_study}` : "—"}</td>
                            <td style={td}>{p.due_date ? new Date(p.due_date).toLocaleDateString() : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table></div>}
              </div>
            </div>
          )}

          {/* ── NOTICES ── */}
          {activeTab === "notices" && (
            <div style={whiteBox}>
              <h3 style={boxHeader}>📢 Notice Board</h3>
              <div className="uf-form-row" style={{ padding: "15px", backgroundColor: "#f8faff", borderRadius: "8px", border: "1px solid #e1e8f0" }}>
                <input style={{...inputStyle, flex:2}} placeholder="Notice Title *" value={newNotice.title} onChange={e => setNewNotice({...newNotice, title: e.target.value})} />
                <input style={{...inputStyle, flex:3}} placeholder="Content *" value={newNotice.content} onChange={e => setNewNotice({...newNotice, content: e.target.value})} />
                <select style={{...inputStyle, flex:1}} value={newNotice.audience} onChange={e => setNewNotice({...newNotice, audience: e.target.value})}>
                  <option value="all">📣 Everyone</option>
                  <option value="student">🎓 Students Only</option>
                  <option value="teacher">👨‍🏫 Teachers Only</option>
                </select>
                <button style={addBtn} onClick={handlePostNotice}>+ Post</button>
              </div>
              <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
                {[["all","All"],["student","Students"],["teacher","Teachers"]].map(([val, label]) => (
                  <button key={val} onClick={() => setNoticeAudienceFilter(val)} style={{
                    padding: "7px 18px", border: "none", borderRadius: "20px", cursor: "pointer", fontSize: "13px",
                    backgroundColor: noticeAudienceFilter === val ? "#042954" : "#eee",
                    color: noticeAudienceFilter === val ? "white" : "#555"
                  }}>{label}</button>
                ))}
              </div>
              {filteredNotices.length === 0
                ? <p style={{ color: "#999", textAlign: "center" }}>No notices for this audience.</p>
                : filteredNotices.map(n => (
                  <div key={n.id} className="uf-flex-between" style={{ padding: "15px", backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "8px", marginBottom: "12px", alignItems: "flex-start" }}>
                    <div style={{ flex: "1 1 220px", minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px", flexWrap: "wrap" }}>
                        <span style={{ fontWeight: "bold", color: "#042954" }}>{n.title}</span>
                        <span style={{ padding: "2px 8px", borderRadius: "10px", fontSize: "11px",
                          backgroundColor: n.audience==="student"?"#e3f2fd":n.audience==="teacher"?"#f3e5f5":"#e8f5e9",
                          color: n.audience==="student"?"#1565c0":n.audience==="teacher"?"#6a1b9a":"#2e7d32" }}>
                          {n.audience === "all" ? "Everyone" : n.audience === "student" ? "Students" : "Teachers"}
                        </span>
                      </div>
                      <p style={{ fontSize: "13px", color: "#444", margin: "5px 0" }}>{n.content}</p>
                      <small style={{ color: "#888" }}>{new Date(n.created_at).toLocaleDateString()}</small>
                    </div>
                    <button onClick={() => handleDeleteNotice(n.id)} style={delBtn}>Delete</button>
                  </div>
                ))}
            </div>
          )}

          {/* ── SYSTEM SETTINGS ── */}
          {activeTab === "settings" && (
            <div style={whiteBox}>
              <h3 style={boxHeader}>⚙️ System Settings</h3>
              <p style={{ color: "#666", marginBottom: "20px", fontSize: "14px" }}>
                Control what is allowed in the system. Toggle any feature on or off instantly.
              </p>
              {systemSettings.length === 0
                ? <p style={{ color: "#999", textAlign: "center" }}>No settings found. Make sure you ran the system_settings SQL.</p>
                : systemSettings.map(s => (
                  <div key={s.setting_key} className="uf-flex-between" style={{
                    padding: "16px 20px", marginBottom: "10px", backgroundColor: "#f8faff",
                    border: "1px solid #e1e8f0", borderRadius: "8px",
                    borderLeft: `4px solid ${s.setting_value ? "#4caf50" : "#e53935"}`
                  }}>
                    <div style={{ flex: "1 1 220px", minWidth: 0 }}>
                      <div style={{ fontWeight: "bold", color: "#042954", fontSize: "15px" }}>{s.label}</div>
                      <div style={{ fontSize: "12px", color: "#888", marginTop: "3px" }}>{s.description}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <span style={{ fontSize: "12px", fontWeight: "bold", color: s.setting_value ? "#4caf50" : "#e53935" }}>
                        {s.setting_value ? "ON" : "OFF"}
                      </span>
                      <div onClick={() => handleToggleSetting(s.setting_key, s.setting_value)} style={{
                        width: "50px", height: "26px", borderRadius: "13px", cursor: "pointer",
                        backgroundColor: s.setting_value ? "#4caf50" : "#ccc",
                        position: "relative", transition: "background-color 0.3s", flexShrink: 0
                      }}>
                        <div style={{
                          width: "20px", height: "20px", borderRadius: "50%", backgroundColor: "white",
                          position: "absolute", top: "3px",
                          left: s.setting_value ? "27px" : "3px",
                          transition: "left 0.3s", boxShadow: "0 1px 3px rgba(0,0,0,0.3)"
                        }} />
                      </div>
                    </div>
                  </div>
                ))}
              <hr style={{ border: "0.5px solid #eee", margin: "20px 0" }} />
              <p style={{ color: "#888", fontSize: "13px" }}>Logged in as: <strong>{user.full_name}</strong> — UniFlow v1.0</p>
            </div>
          )}

          {/* ── USER PROFILES ── */}
          {activeTab === "profiles" && (
            <div>
              {/* Print styles injected into head */}
              <style>{`
                @media print {
                  body * { visibility: hidden !important; }
                  .id-card-print, .id-card-print * { visibility: visible !important; }
                  .id-card-print {
                    position: fixed !important; left: 50% !important; top: 50% !important;
                    transform: translate(-50%, -50%) !important;
                    width: 340px !important; box-shadow: none !important;
                  }
                }
              `}</style>

              {/* TEACHER ID CARDS */}
              <div style={whiteBox}>
                <div className="uf-flex-between" style={{ marginBottom: "15px", borderBottom: "1px solid #eee", paddingBottom: "10px" }}>
                  <h3 style={{ margin: 0 }}>👨‍🏫 Teacher ID Cards</h3>
                  <button
                    onClick={() => { fetchTeachers(); fetchStudents(); }}
                    style={{ padding: "6px 14px", backgroundColor: "#042954", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "bold" }}
                  >
                    🔄 Refresh Photos
                  </button>
                </div>
                {teacherList.length === 0
                  ? <p style={{ color: "#999", textAlign: "center" }}>No teachers found.</p>
                  : <div className="uf-id-grid">
                      {teacherList.map(t => {
                        const photo = t.profile_photo || localStorage.getItem(`profile_photo_${t.id}`);
                        return (
                          <div key={t.id}>
                            {/* ID CARD */}
                            <div className="id-card-print uf-id-card" style={{
                              borderRadius: "12px", overflow: "hidden",
                              boxShadow: "0 4px 16px rgba(0,0,0,0.15)", fontFamily: "Arial",
                              border: "1px solid #ddd"
                            }}>
                              {/* Header */}
                              <div style={{ backgroundColor: "#673ab7", padding: "14px 18px", display: "flex", alignItems: "center", gap: "12px" }}>
                                <div style={{ fontSize: "22px" }}>🏛️</div>
                                <div>
                                  <div style={{ color: "white", fontWeight: "bold", fontSize: "15px" }}>UniFlow University</div>
                                  <div style={{ color: "#e1bee7", fontSize: "11px" }}>FACULTY IDENTIFICATION CARD</div>
                                </div>
                              </div>
                              {/* Body */}
                              <div style={{ backgroundColor: "white", padding: "16px 18px", display: "flex", gap: "14px" }}>
                                {/* Photo */}
                                <div style={{ flexShrink: 0 }}>
                                  <div style={{ width: "80px", height: "80px", borderRadius: "8px", border: "3px solid #673ab7", overflow: "hidden", backgroundColor: "#f0f0f0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                    {photo
                                      ? <img src={photo} alt={t.full_name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                      : <span style={{ fontSize: "36px" }}>👤</span>}
                                  </div>
                                </div>
                                {/* Info */}
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ fontWeight: "bold", fontSize: "15px", color: "#042954", marginBottom: "6px" }}>{t.full_name}</div>
                                  <div style={{ fontSize: "12px", color: "#555", lineHeight: "1.8" }}>
                                    <div><span style={{ color: "#888" }}>ID:</span> <strong style={{ color: "#673ab7" }}>{t.teacher_id_no || "—"}</strong></div>
                                    <div><span style={{ color: "#888" }}>Role:</span> Faculty / Teacher</div>
                                    <div><span style={{ color: "#888" }}>Dept:</span> {t.department_name || "—"}</div>
                                    <div><span style={{ color: "#888" }}>Email:</span> {t.email || "—"}</div>
                                    <div><span style={{ color: "#888" }}>Contact:</span> {t.contact_no || "—"}</div>
                                  </div>
                                </div>
                              </div>
                              {/* Footer */}
                              <div style={{ backgroundColor: "#f3e5f5", padding: "8px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontSize: "10px", color: "#888" }}>Issue: {new Date().getFullYear()}</span>
                                <span style={{ fontSize: "10px", color: "#673ab7", fontWeight: "bold" }}>UNIFLOW UNIVERSITY</span>
                              </div>
                            </div>
                            {/* Print Button */}
                            <button onClick={() => {
                              const w = window.open('', '_blank', 'width=420,height=600');
                              w.document.write(`<!DOCTYPE html><html><head><title>ID Card - ${t.full_name}</title>
                                <style>
                                  body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #f0f0f0; font-family: Arial, sans-serif; }
                                  .card { width: 340px; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.2); }
                                  .header { background: #673ab7; padding: 14px 18px; display: flex; align-items: center; gap: 12px; color: white; }
                                  .body { background: white; padding: 16px 18px; display: flex; gap: 14px; }
                                  .photo { width: 80px; height: 80px; border-radius: 8px; border: 3px solid #673ab7; overflow: hidden; background: #f0f0f0; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
                                  .photo img { width: 100%; height: 100%; object-fit: cover; }
                                  .info { flex: 1; font-size: 12px; line-height: 1.8; color: #555; }
                                  .name { font-weight: bold; font-size: 15px; color: #042954; margin-bottom: 6px; }
                                  .footer { background: #f3e5f5; padding: 8px 18px; display: flex; justify-content: space-between; font-size: 10px; }
                                  @media print { body { background: white; } .card { box-shadow: none; } }
                                </style>
                              </head><body>
                                <div class="card">
                                  <div class="header"><span style="font-size:22px">🏛️</span><div><div style="font-weight:bold;font-size:15px">UniFlow University</div><div style="font-size:11px;color:#e1bee7">FACULTY IDENTIFICATION CARD</div></div></div>
                                  <div class="body">
                                    <div class="photo">${photo ? `<img src="${photo}" alt="photo"/>` : '<span style="font-size:36px">👤</span>'}</div>
                                    <div class="info">
                                      <div class="name">${t.full_name}</div>
                                      <div><span style="color:#888">ID:</span> <strong style="color:#673ab7">${t.teacher_id_no || '—'}</strong></div>
                                      <div><span style="color:#888">Role:</span> Faculty / Teacher</div>
                                      <div><span style="color:#888">Dept:</span> ${t.department_name || '—'}</div>
                                      <div><span style="color:#888">Email:</span> ${t.email || '—'}</div>
                                      <div><span style="color:#888">Contact:</span> ${t.contact_no || '—'}</div>
                                    </div>
                                  </div>
                                  <div class="footer"><span>Issue: ${new Date().getFullYear()}</span><span style="color:#673ab7;font-weight:bold">UNIFLOW UNIVERSITY</span></div>
                                </div>
                                <script>window.onload=()=>{window.print();}</script>
                              </body></html>`);
                              w.document.close();
                            }} className="uf-id-print-btn" style={{ marginTop: "8px", padding: "8px", backgroundColor: "#673ab7", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }}>
                              🖨️ Print ID Card
                            </button>
                          </div>
                        );
                      })}
                    </div>}
              </div>

              {/* STUDENT ID CARDS */}
              <div style={whiteBox}>
                <h3 style={boxHeader}>👥 Student ID Cards</h3>
                {studentList.length === 0
                  ? <p style={{ color: "#999", textAlign: "center" }}>No students found.</p>
                  : <div className="uf-id-grid">
                      {studentList.map(s => {
                        const photo = s.profile_photo || localStorage.getItem(`profile_photo_${s.id}`);
                        return (
                          <div key={s.id}>
                            {/* ID CARD */}
                            <div className="uf-id-card" style={{
                              borderRadius: "12px", overflow: "hidden",
                              boxShadow: "0 4px 16px rgba(0,0,0,0.15)", fontFamily: "Arial",
                              border: "1px solid #ddd"
                            }}>
                              {/* Header */}
                              <div style={{ backgroundColor: "#042954", padding: "14px 18px", display: "flex", alignItems: "center", gap: "12px" }}>
                                <div style={{ fontSize: "22px" }}>🏛️</div>
                                <div>
                                  <div style={{ color: "white", fontWeight: "bold", fontSize: "15px" }}>UniFlow University</div>
                                  <div style={{ color: "#90caf9", fontSize: "11px" }}>STUDENT IDENTIFICATION CARD</div>
                                </div>
                              </div>
                              {/* Body */}
                              <div style={{ backgroundColor: "white", padding: "16px 18px", display: "flex", gap: "14px" }}>
                                <div style={{ flexShrink: 0 }}>
                                  <div style={{ width: "80px", height: "80px", borderRadius: "8px", border: "3px solid #042954", overflow: "hidden", backgroundColor: "#f0f0f0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                    {photo
                                      ? <img src={photo} alt={s.full_name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                      : <span style={{ fontSize: "36px" }}>👤</span>}
                                  </div>
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ fontWeight: "bold", fontSize: "15px", color: "#042954", marginBottom: "6px" }}>{s.full_name}</div>
                                  <div style={{ fontSize: "12px", color: "#555", lineHeight: "1.8" }}>
                                    <div><span style={{ color: "#888" }}>ID:</span> <strong style={{ color: "#042954" }}>{s.student_id_no || "—"}</strong></div>
                                    <div><span style={{ color: "#888" }}>Roll No:</span> {s.roll_number || "—"}</div>
                                    <div><span style={{ color: "#888" }}>Dept:</span> {s.department_name || "—"}</div>
                                    <div><span style={{ color: "#888" }}>Section:</span> {s.section || "—"} &nbsp;|&nbsp; <span style={{ color: "#888" }}>Year:</span> {s.year_of_study || "—"} &nbsp;|&nbsp; <span style={{ color: "#888" }}>Sem:</span> {s.semester || "—"}</div>
                                    <div><span style={{ color: "#888" }}>Gender:</span> {s.gender || "—"}</div>
                                  </div>
                                </div>
                              </div>
                              {/* Footer */}
                              <div style={{ backgroundColor: "#e3f2fd", padding: "8px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontSize: "10px", color: "#888" }}>Issue: {new Date().getFullYear()}</span>
                                <span style={{ fontSize: "10px", color: "#042954", fontWeight: "bold" }}>UNIFLOW UNIVERSITY</span>
                              </div>
                            </div>
                            {/* Print Button */}
                            <button onClick={() => {
                              const w = window.open('', '_blank', 'width=420,height=600');
                              w.document.write(`<!DOCTYPE html><html><head><title>ID Card - ${s.full_name}</title>
                                <style>
                                  body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #f0f0f0; font-family: Arial, sans-serif; }
                                  .card { width: 340px; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.2); }
                                  .header { background: #042954; padding: 14px 18px; display: flex; align-items: center; gap: 12px; color: white; }
                                  .body { background: white; padding: 16px 18px; display: flex; gap: 14px; }
                                  .photo { width: 80px; height: 80px; border-radius: 8px; border: 3px solid #042954; overflow: hidden; background: #f0f0f0; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
                                  .photo img { width: 100%; height: 100%; object-fit: cover; }
                                  .info { flex: 1; font-size: 12px; line-height: 1.8; color: #555; }
                                  .name { font-weight: bold; font-size: 15px; color: #042954; margin-bottom: 6px; }
                                  .footer { background: #e3f2fd; padding: 8px 18px; display: flex; justify-content: space-between; font-size: 10px; }
                                  @media print { body { background: white; } .card { box-shadow: none; } }
                                </style>
                              </head><body>
                                <div class="card">
                                  <div class="header"><span style="font-size:22px">🏛️</span><div><div style="font-weight:bold;font-size:15px">UniFlow University</div><div style="font-size:11px;color:#90caf9">STUDENT IDENTIFICATION CARD</div></div></div>
                                  <div class="body">
                                    <div class="photo">${photo ? `<img src="${photo}" alt="photo"/>` : '<span style="font-size:36px">👤</span>'}</div>
                                    <div class="info">
                                      <div class="name">${s.full_name}</div>
                                      <div><span style="color:#888">ID:</span> <strong style="color:#042954">${s.student_id_no || '—'}</strong></div>
                                      <div><span style="color:#888">Roll No:</span> ${s.roll_number || '—'}</div>
                                      <div><span style="color:#888">Dept:</span> ${s.department_name || '—'}</div>
                                      <div><span style="color:#888">Section:</span> ${s.section || '—'} | Year: ${s.year_of_study || '—'} | Sem: ${s.semester || '—'}</div>
                                      <div><span style="color:#888">Gender:</span> ${s.gender || '—'}</div>
                                    </div>
                                  </div>
                                  <div class="footer"><span>Issue: ${new Date().getFullYear()}</span><span style="color:#042954;font-weight:bold">UNIFLOW UNIVERSITY</span></div>
                                </div>
                                <script>window.onload=()=>{window.print();}</script>
                              </body></html>`);
                              w.document.close();
                            }} className="uf-id-print-btn" style={{ marginTop: "8px", padding: "8px", backgroundColor: "#042954", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }}>
                              🖨️ Print ID Card
                            </button>
                          </div>
                        );
                      })}
                    </div>}
              </div>
            </div>
          )}

          {/* ── STUDENT REPORTS ── */}
          {activeTab === "reports" && (
            <div style={whiteBox}>
              <h3 style={boxHeader}>🚨 Student Reports</h3>
              {studentReports.length === 0
                ? <p style={{ color: "#999", textAlign: "center", padding: "30px 0" }}>No reports submitted yet.</p>
                : studentReports.map(r => (
                  <div key={r.id} style={{
                    padding: "18px 20px", marginBottom: "12px", borderRadius: "8px",
                    border: "1px solid #e1e8f0", backgroundColor: r.status === "unread" ? "#fffde7" : "#f8faff",
                    borderLeft: `5px solid ${r.status === "unread" ? "#ffc107" : "#4caf50"}`
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "8px" }}>
                      <div>
                        <span style={{ fontSize: "11px", fontWeight: "bold", textTransform: "uppercase", color: "#888", marginRight: "10px" }}>{r.category}</span>
                        <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "10px", backgroundColor: r.status === "unread" ? "#fff8e1" : "#e8f5e9", color: r.status === "unread" ? "#f57f17" : "#2e7d32", fontWeight: "bold" }}>
                          {r.status === "unread" ? "● New" : "✓ Read"}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        {r.status === "unread" && (
                          <button onClick={async () => { await api.put(`/admin/reports/${r.id}/read`); fetchReports(); }}
                            style={{ padding: "4px 12px", backgroundColor: "#4caf50", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}>
                            Mark Read
                          </button>
                        )}
                        <button onClick={async () => { if (window.confirm("Delete this report?")) { await api.delete(`/admin/reports/${r.id}`); fetchReports(); } }}
                          style={{ padding: "4px 12px", backgroundColor: "#e53935", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}>
                          Delete
                        </button>
                      </div>
                    </div>
                    <div style={{ fontWeight: "bold", color: "#042954", fontSize: "15px", margin: "10px 0 4px" }}>{r.subject}</div>
                    <p style={{ margin: "0 0 10px", fontSize: "14px", color: "#444", lineHeight: "1.6" }}>{r.message}</p>
                    <div style={{ fontSize: "12px", color: "#888" }}>
                      From: <strong>{r.student_name || "Unknown"}</strong> (Roll: {r.roll_number || "—"}) &nbsp;·&nbsp; {new Date(r.created_at).toLocaleString()}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* ── EVALUATIONS ── */}
          {activeTab === "evaluations" && (
            <div style={whiteBox}>
              <h3 style={boxHeader}>⭐ Teacher Evaluations</h3>
              {evaluations.length === 0
                ? <p style={{ color: "#999", textAlign: "center", padding: "30px 0" }}>No evaluations submitted yet.</p>
                : (() => {
                    // Group by teacher
                    const byTeacher = evaluations.reduce((acc, e) => {
                      const key = e.teacher_name || "Unknown";
                      if (!acc[key]) acc[key] = [];
                      acc[key].push(e);
                      return acc;
                    }, {});
                    return Object.entries(byTeacher).map(([teacher, evals]) => {
                      const avg = field => (evals.reduce((s, e) => s + (e[field] || 0), 0) / evals.length).toFixed(1);
                      const stars = n => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));
                      return (
                        <div key={teacher} style={{ marginBottom: "28px", border: "1px solid #e1e8f0", borderRadius: "10px", overflow: "hidden" }}>
                          {/* Teacher summary header */}
                          <div className="uf-flex-between" style={{ backgroundColor: "#673ab7", padding: "14px 20px" }}>
                            <div style={{ color: "white", fontWeight: "bold", fontSize: "16px" }}>👨‍🏫 {teacher}</div>
                            <div style={{ color: "#e1bee7", fontSize: "13px" }}>{evals.length} evaluation(s)</div>
                          </div>
                          {/* Averages */}
                          <div style={{ backgroundColor: "#f3e5f5", padding: "12px 20px", display: "flex", gap: "20px", flexWrap: "wrap" }}>
                            {[
                              ["Teaching Quality", "teaching_quality"],
                              ["Communication",    "communication"],
                              ["Punctuality",      "punctuality"],
                              ["Course Content",   "course_content"],
                              ["Overall",          "overall"],
                            ].map(([label, field]) => (
                              <div key={field} style={{ textAlign: "center" }}>
                                <div style={{ fontSize: "11px", color: "#7b1fa2", textTransform: "uppercase", marginBottom: "2px" }}>{label}</div>
                                <div style={{ color: "#ffc107", fontSize: "18px", letterSpacing: "2px" }}>{stars(avg(field))}</div>
                                <div style={{ fontSize: "13px", fontWeight: "bold", color: "#042954" }}>{avg(field)}</div>
                              </div>
                            ))}
                          </div>
                          {/* Individual evaluations */}
                          <div className="uf-table-wrap">
                          <table style={tableStyle}>
                            <thead><tr style={theadRow}>
                              <th style={th}>Student</th><th style={th}>Course</th>
                              <th style={th}>TQ</th><th style={th}>Comm</th>
                              <th style={th}>Punct</th><th style={th}>Content</th>
                              <th style={th}>Overall</th><th style={th}>Comments</th><th style={th}>Date</th>
                            </tr></thead>
                            <tbody>
                              {evals.map(e => (
                                <tr key={e.id}>
                                  <td style={td}>{e.student_name}<br/><span style={{ fontSize: "11px", color: "#888" }}>{e.roll_number}</span></td>
                                  <td style={td}>{e.course_name}</td>
                                  <td style={{ ...td, textAlign: "center", color: "#f57f17", fontWeight: "bold" }}>{e.teaching_quality}★</td>
                                  <td style={{ ...td, textAlign: "center", color: "#f57f17", fontWeight: "bold" }}>{e.communication}★</td>
                                  <td style={{ ...td, textAlign: "center", color: "#f57f17", fontWeight: "bold" }}>{e.punctuality}★</td>
                                  <td style={{ ...td, textAlign: "center", color: "#f57f17", fontWeight: "bold" }}>{e.course_content}★</td>
                                  <td style={{ ...td, textAlign: "center", color: "#673ab7", fontWeight: "bold", fontSize: "15px" }}>{e.overall}★</td>
                                  <td style={{ ...td, maxWidth: "180px", fontSize: "12px", color: "#555" }}>{e.comments || "—"}</td>
                                  <td style={{ ...td, fontSize: "11px", color: "#888" }}>{new Date(e.created_at).toLocaleDateString()}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          </div>
                        </div>
                      );
                    });
                  })()}
            </div>
          )}

    </DashboardLayout>
  );
}

const whiteBox = { backgroundColor: "white", padding: "20px", borderRadius: "8px", boxShadow: "0 2px 5px rgba(0,0,0,0.05)", marginBottom: "20px", flex: 1, minWidth: 0 };
const boxHeader = { marginTop: 0, marginBottom: "15px", borderBottom: "1px solid #eee", paddingBottom: "10px" };
const opBtn = { padding: "10px", backgroundColor: "#4caf50", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" };
const addBtn = { padding: "10px 20px", backgroundColor: "#042954", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", whiteSpace: "nowrap" };
const delBtn = { padding: "5px 12px", backgroundColor: "#e53935", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" };
const inputStyle = { flex: 1, padding: "10px", borderRadius: "4px", border: "1px solid #ddd", minWidth: "120px" };
const selectSm = { padding: "8px 10px", borderRadius: "4px", border: "1px solid #ddd", fontSize: "13px" };
const tableStyle = { width: "100%", borderCollapse: "collapse" };
const theadRow = { textAlign: "left", borderBottom: "2px solid #eee", backgroundColor: "#f9f9f9" };
const th = { padding: "10px 12px", color: "#666", fontSize: "13px" };
const td = { padding: "10px 12px", fontSize: "14px", borderBottom: "1px solid #f5f5f5" };
const emptyTd = { padding: "20px", textAlign: "center", color: "#999" };
const labelSm = { display: "block", fontSize: "11px", color: "#888", marginBottom: "4px", textTransform: "uppercase" };

export default AdminDashboard;
