import React, { useState, useEffect } from "react";
import api from "../services/api";
import DashboardLayout from "../components/DashboardLayout";
import ProfileTab from "../components/ProfileTab";

function calculateLetterGrade(totalVal) {
  if (totalVal === "" || totalVal === null || totalVal === undefined) return "";
  const total = Number(totalVal);
  if (!Number.isFinite(total)) return "";
  if (total > 90) return "A+";
  if (total >= 85) return "A";
  if (total >= 80) return "A-";
  if (total >= 75) return "B+";
  if (total >= 70) return "B";
  if (total >= 65) return "B-";
  if (total >= 60) return "C+";
  if (total >= 55) return "C";
  if (total >= 50) return "C-";
  if (total >= 45) return "D";
  if (total >= 40) return "Fx";
  return "F";
}

function TeacherDashboard() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user")) || { full_name: "Teacher" });
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats]         = useState({ courses: 0, attendancePct: 0, submissionPct: 0 });
  const [courses, setCourses]     = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [students, setStudents]   = useState([]);

  const [attendanceDate, setAttendanceDate]       = useState(new Date().toISOString().split("T")[0]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState([]);

  const [gradeList, setGradeList]     = useState([]);
  const [gradeInputs, setGradeInputs] = useState({});

  const [assignments, setAssignments]       = useState([]);
  const [newAssignment, setNewAssignment]   = useState({ title: "", description: "", due_date: "", file_data: null, file_name: "" });
  const [expandedAssignment, setExpandedAssignment]     = useState(null);
  const [assignmentSubmissions, setAssignmentSubmissions] = useState({});

  const [notices, setNotices] = useState([]);

  const fetchStats       = () => api.get(`/teacher/stats/${user.id}`).then(r => setStats(r.data)).catch(() => {});
  const fetchCourses     = () => api.get(`/teacher/courses/${user.id}`).then(r => setCourses(r.data)).catch(() => {});
  const fetchNotices     = () => api.get("/notices?audience=teacher").then(r => setNotices(r.data)).catch(() => {});

  const fetchStudents = (courseId) =>
    api.get(`/teacher/students/${courseId}`).then(r => {
      setStudents(r.data);
      setAttendanceRecords(r.data.map(s => ({ student_id: s.id, status: "present" })));
    }).catch(() => {});

  const fetchAttendanceSummary = (courseId) =>
    api.get(`/teacher/attendance-summary/${courseId}`).then(r => setAttendanceSummary(r.data)).catch(() => {});

  const fetchGrades = (courseId) =>
    api.get(`/teacher/grades/${courseId}`).then(r => setGradeList(r.data)).catch(() => {});

  const fetchAssignments = (courseId) =>
    api.get(`/teacher/assignments/${courseId}`).then(r => setAssignments(r.data)).catch(() => {});

  useEffect(() => {
    if (user?.id) {
      api.get(`/teacher/profile/${user.id}`).then(r => {
        const updated = { ...user, ...r.data };
        setUser(updated);
        localStorage.setItem("user", JSON.stringify(updated));
      }).catch(() => {});
    }
    fetchStats();
    fetchCourses();
    fetchNotices();
  }, []);

  useEffect(() => {
    if (!selectedCourse) return;
    if (activeTab === "students")    fetchStudents(selectedCourse);
    if (activeTab === "attendance")  { fetchStudents(selectedCourse); fetchAttendanceSummary(selectedCourse); }
    if (activeTab === "grades")      { fetchGrades(selectedCourse); fetchStudents(selectedCourse); }
    if (activeTab === "assignments") fetchAssignments(selectedCourse);
  }, [activeTab, selectedCourse]);

  useEffect(() => {
    if (courses.length > 0 && !selectedCourse) setSelectedCourse(String(courses[0].id));
  }, [courses]);

  const handleAttendanceChange = (studentId, status) => {
    setAttendanceRecords(prev => prev.map(r => r.student_id === studentId ? { ...r, status } : r));
  };

  const handleSaveAttendance = async () => {
    if (!selectedCourse) return alert("Select a course first");
    const check = await api.get("/settings/allow_attendance_marking").catch(() => ({ data: { enabled: true } }));
    if (!check.data.enabled) return alert("Attendance marking is currently closed by the administrator.");
    await api.post("/teacher/attendance", {
      records: attendanceRecords, course_id: selectedCourse,
      date: attendanceDate, marked_by: user.id
    });
    alert("Attendance saved!");
    fetchAttendanceSummary(selectedCourse);
    fetchStats();
  };

  const handleGradeChange = (studentId, field, value) => {
    setGradeInputs(prev => {
      const existing = gradeList.find(g => g.student_id === studentId) || {};
      const current = prev[studentId] || {
        mid: existing.mid ?? "", final: existing.final ?? "",
        assignment: existing.assignment ?? "", quiz: existing.quiz ?? "",
        total: existing.total ?? "", grade: existing.grade ?? "", remarks: existing.remarks ?? ""
      };
      const updated = { ...current, [field]: value };

      if (["mid", "final", "assignment", "quiz"].includes(field)) {
        const componentKeys = ["mid", "final", "assignment", "quiz"];
        const hasAny = componentKeys.some(k => updated[k] !== "" && updated[k] !== null && updated[k] !== undefined);
        if (hasAny) {
          const sum = componentKeys.reduce((acc, k) => {
            const n = Number(updated[k]);
            return acc + (updated[k] !== "" && Number.isFinite(n) ? n : 0);
          }, 0);
          const roundedTotal = Math.round(sum * 100) / 100;
          updated.total = String(roundedTotal);
          updated.grade = calculateLetterGrade(roundedTotal);
        } else {
          updated.total = "";
          updated.grade = "";
        }
      } else if (field === "total") {
        updated.grade = calculateLetterGrade(value);
      }

      return { ...prev, [studentId]: updated };
    });
  };

  const handleSaveGrade = async (studentId) => {
    const existing = gradeList.find(g => g.student_id === studentId) || {};
    const gi = gradeInputs[studentId] || {};
    const g = {
      mid: gi.mid !== undefined ? gi.mid : (existing.mid ?? ""),
      final: gi.final !== undefined ? gi.final : (existing.final ?? ""),
      assignment: gi.assignment !== undefined ? gi.assignment : (existing.assignment ?? ""),
      quiz: gi.quiz !== undefined ? gi.quiz : (existing.quiz ?? ""),
      total: gi.total !== undefined ? gi.total : (existing.total ?? ""),
      grade: gi.grade !== undefined ? gi.grade : (existing.grade ?? ""),
      remarks: gi.remarks !== undefined ? gi.remarks : (existing.remarks ?? ""),
    };
    if (!g.grade && g.total === "") return alert("Enter marks or a grade first");
    const finalGrade = g.grade || calculateLetterGrade(g.total);
    const check = await api.get("/settings/allow_grade_submission").catch(() => ({ data: { enabled: true } }));
    if (!check.data.enabled) return alert("Grade submission is currently closed by the administrator.");
    // Get year/semester from the selected course
    const course = courses.find(c => String(c.id) === String(selectedCourse));
    await api.post("/teacher/grades", {
      student_id: studentId, course_id: selectedCourse,
      mid: g.mid === "" ? null : Number(g.mid),
      final: g.final === "" ? null : Number(g.final),
      assignment: g.assignment === "" ? null : Number(g.assignment),
      quiz: g.quiz === "" ? null : Number(g.quiz),
      total: g.total === "" ? null : Number(g.total),
      grade: finalGrade,
      remarks: g.remarks || null,
      year_of_study: course?.year_of_study || null,
      semester: course?.semester || null,
    });
    fetchGrades(selectedCourse);
  };

  const handleAddAssignment = async () => {
    if (!newAssignment.title) return alert("Title is required");
    if (!selectedCourse) return alert("Please select a course first");
    // Warn if file is too large (>2MB base64 ~ 1.5MB file)
    if (newAssignment.file_data && newAssignment.file_data.length > 2 * 1024 * 1024) {
      return alert("File is too large. Please attach a file smaller than 1.5 MB.");
    }
    try {
      const res = await api.post("/teacher/assignments", {
        title: newAssignment.title,
        description: newAssignment.description,
        due_date: newAssignment.due_date || null,
        file_data: newAssignment.file_data || null,
        file_name: newAssignment.file_name || null,
        course_id: selectedCourse,
        teacher_id: user.id || user._id,
      });
      alert(res.data.message || "Assignment created!");
      setNewAssignment({ title: "", description: "", due_date: "", file_data: null, file_name: "" });
      fetchAssignments(selectedCourse);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to create assignment. Check server is running.");
    }
  };

  const sidebarItems = [
    { key: "dashboard",   icon: "\uD83D\uDCCA", label: "Dashboard" },
    { key: "students",    icon: "\uD83D\uDC65", label: "Students" },
    { key: "courses",     icon: "\uD83D\uDCDA", label: "My Courses" },
    { key: "assignments", icon: "\uD83D\uDCDD", label: "Assignments" },
    { key: "grades",      icon: "\uD83D\uDCAF", label: "Grade" },
    { key: "attendance",  icon: "\uD83D\uDCC5", label: "Attendance" },
    { key: "notices",     icon: "\uD83D\uDCE2", label: "Notices" },
    { key: "profile",     icon: "\uD83D\uDC64", label: "Profile" },
  ];

  const CourseSelector = () => (
    <div style={{ marginBottom: "20px" }}>
      <label style={{ fontSize: "13px", color: "#666", marginRight: "10px" }}>Select Course:</label>
      <select style={selectStyle} value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}>
        {courses.map(c => <option key={c.id} value={c.id}>{c.course_name} ({c.course_code})</option>)}
      </select>
    </div>
  );

  return (
    <DashboardLayout
      brand={<>UniFlow <span style={{ fontSize: "12px" }}>TEACHER</span></>}
      brandBg="#673ab7"
      brandColor="white"
      sidebarWidth="240px"
      itemBorderColor="#05366d"
      itemPadding="15px 25px"
      backgroundColor="#f0f1f3"
      sidebarItems={sidebarItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      topbarLeft={<h3 style={{ margin: 0, color: "#042954" }}>Instructor Dashboard</h3>}
      topbarRight={<span style={{ fontWeight: "bold" }}>{user.full_name}</span>}
    >

          {activeTab === "dashboard" && (
            <>
              <div className="uf-stats-row">
                <div style={{ ...statCard, backgroundColor: "#fff0da", borderTop: "5px solid #ff9800" }}>
                  <h3 style={{ color: "#ff9800", fontSize: "30px", margin: 0 }}>{stats.courses}</h3>
                  <p style={{ color: "#ff9800", margin: "5px 0" }}>Courses Assigned</p>
                </div>
                <div style={{ ...statCard, backgroundColor: "#fdeced", borderTop: "5px solid #e91e63" }}>
                  <h3 style={{ color: "#e91e63", fontSize: "30px", margin: 0 }}>{stats.attendancePct}%</h3>
                  <p style={{ color: "#e91e63", margin: "5px 0" }}>Today's Attendance</p>
                </div>
                <div style={{ ...statCard, backgroundColor: "#e2f8f9", borderTop: "5px solid #00bcd4" }}>
                  <h3 style={{ color: "#00bcd4", fontSize: "30px", margin: 0 }}>{stats.submissionPct}%</h3>
                  <p style={{ color: "#00bcd4", margin: "5px 0" }}>Assignment Submissions</p>
                </div>
                <div style={{ ...statCard, backgroundColor: "#ecfaed", borderTop: "5px solid #4caf50" }}>
                  <h3 style={{ color: "#4caf50", fontSize: "30px", margin: 0 }}>{courses.length}</h3>
                  <p style={{ color: "#4caf50", margin: "5px 0" }}>Total Courses</p>
                </div>
              </div>
              <div className="uf-row">
                <div style={{ ...panel, flex: 2, minWidth: 0 }}>
                  <h3 style={panelTitle}>My Assigned Courses</h3>
                  {courses.length === 0
                    ? <p style={emptyMsg}>No courses assigned yet.</p>
                    : courses.map(c => (
                      <div key={c.id} className="uf-flex-between" style={{ padding: "12px", backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "6px", marginBottom: "10px" }}>
                        <div>
                          <strong style={{ color: "#042954" }}>{c.course_name}</strong>
                          <span style={{ marginLeft: "10px", fontSize: "12px", color: "#888" }}>{c.course_code}</span>
                        </div>
                        <span style={{ fontSize: "12px", color: "#666" }}>Section: {c.section || "—"} | Credits: {c.credits}</span>
                      </div>
                    ))}
                </div>
                <div style={{ ...panel, flex: 1 }}>
                  <h3 style={panelTitle}>Latest Notices</h3>
                  {notices.slice(0, 3).map((n, i) => (
                    <div key={i} style={{ padding: "10px 0", borderBottom: "1px solid #f0f0f0" }}>
                      <div style={{ fontWeight: "bold", fontSize: "13px", color: "#042954" }}>{n.title}</div>
                      <small style={{ color: "#888" }}>{new Date(n.created_at).toLocaleDateString()}</small>
                    </div>
                  ))}
                  {notices.length === 0 && <p style={emptyMsg}>No notices.</p>}
                </div>
              </div>
            </>
          )}

          {activeTab === "students" && (
            <div style={panel}>
              <h3 style={panelTitle}>Enrolled Students</h3>
              <CourseSelector />
              {students.length === 0 ? (
                <p style={emptyMsg}>No students enrolled in this course yet.</p>
              ) : (
                Object.entries(
                  students.reduce((acc, s) => {
                    const sec = s.section || "No Section";
                    if (!acc[sec]) acc[sec] = [];
                    acc[sec].push(s);
                    return acc;
                  }, {})
                ).map(([section, sectionStudents]) => (
                  <div key={section} style={{ marginBottom: "25px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                      <span style={{ backgroundColor: "#673ab7", color: "white", padding: "4px 14px", borderRadius: "12px", fontSize: "13px", fontWeight: "bold" }}>
                        Section {section}
                      </span>
                      <span style={{ fontSize: "13px", color: "#888" }}>{sectionStudents.length} student(s)</span>
                    </div>
                    <div className="uf-auto-grid-sm">
                      {sectionStudents.map(s => (
                        <div key={s.id} style={{ padding: "15px", backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "8px", borderLeft: "4px solid #673ab7" }}>
                          <div style={{ fontWeight: "bold", color: "#042954", fontSize: "14px" }}>{s.full_name}</div>
                          <div style={{ fontSize: "12px", color: "#888", marginTop: "4px" }}>Roll: {s.roll_number}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "courses" && (
            <div style={panel}>
              <h3 style={panelTitle}>My Courses</h3>
              {courses.length === 0
                ? <p style={emptyMsg}>No courses assigned yet.</p>
                : <div className="uf-auto-grid">
                    {courses.map(c => (
                      <div key={c.id} style={{ padding: "20px", backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "8px", borderTop: "4px solid #673ab7" }}>
                        <h4 style={{ margin: "0 0 8px", color: "#042954" }}>{c.course_name}</h4>
                        <p style={{ margin: "4px 0", fontSize: "13px", color: "#666" }}>Code: {c.course_code}</p>
                        <p style={{ margin: "4px 0", fontSize: "13px", color: "#666" }}>Credits: {c.credits}</p>
                        <p style={{ margin: "4px 0", fontSize: "13px", color: "#666" }}>Section: {c.section || "—"}</p>
                      </div>
                    ))}
                  </div>}
            </div>
          )}

          {activeTab === "assignments" && (
            <div style={panel}>
              <h3 style={panelTitle}>Assignments</h3>
              <CourseSelector />
              <div className="uf-form-row">
                <input style={inputStyle} placeholder="Assignment Title *" value={newAssignment.title} onChange={e => setNewAssignment({...newAssignment, title: e.target.value})} />
                <input style={inputStyle} placeholder="Description" value={newAssignment.description} onChange={e => setNewAssignment({...newAssignment, description: e.target.value})} />
                <input style={inputStyle} type="date" value={newAssignment.due_date} onChange={e => setNewAssignment({...newAssignment, due_date: e.target.value})} />
                <label style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px", border: "1px solid #ddd", borderRadius: "4px", cursor: "pointer", backgroundColor: "#f8faff", fontSize: "13px", color: "#042954" }}>
                  📎 {newAssignment.file_name || "Attach File"}
                  <input type="file" style={{ display: "none" }} onChange={e => {
                    const file = e.target.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = ev => setNewAssignment(prev => ({ ...prev, file_data: ev.target.result, file_name: file.name }));
                    reader.readAsDataURL(file);
                  }} />
                </label>
                {newAssignment.file_name && (
                  <button onClick={() => setNewAssignment(prev => ({ ...prev, file_data: null, file_name: "" }))}
                    style={{ padding: "10px", backgroundColor: "#e53935", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}>✕ Remove</button>
                )}
                <button style={addBtn} onClick={handleAddAssignment}>+ Create</button>
              </div>
              {assignments.length === 0
                ? <p style={emptyMsg}>No assignments for this course yet.</p>
                : assignments.map(a => (
                  <div key={a.id} style={{ marginBottom: "16px", border: "1px solid #e1e8f0", borderRadius: "8px", overflow: "hidden" }}>
                    {/* Assignment row */}
                    <div className="uf-assignment-row">
                      <div>
                        <div style={{ fontWeight: "bold", color: "#042954" }}>{a.title}</div>
                        <div style={{ fontSize: "12px", color: "#888" }}>{a.description || ""}</div>
                      </div>
                      <div style={{ fontSize: "13px", color: "#666" }}>{a.due_date ? new Date(a.due_date).toLocaleDateString() : "No due date"}</div>
                      <div>
                        {a.has_file
                          ? <button onClick={async () => {
                              const r = await api.get(`/assignments/${a.id}/file`);
                              const link = document.createElement('a');
                              link.href = r.data.file_data; link.download = r.data.file_name; link.click();
                            }} style={{ background: "none", border: "none", color: "#042954", cursor: "pointer", fontSize: "13px" }}>
                              📎 {a.file_name}
                            </button>
                          : <span style={{ color: "#aaa", fontSize: "13px" }}>—</span>}
                      </div>
                      <div>
                        <button onClick={async () => {
                          if (expandedAssignment === a.id) { setExpandedAssignment(null); return; }
                          const r = await api.get(`/assignments/${a.id}/submissions`);
                          setAssignmentSubmissions(prev => ({ ...prev, [a.id]: r.data }));
                          setExpandedAssignment(a.id);
                        }} style={{ padding: "5px 12px", backgroundColor: expandedAssignment === a.id ? "#042954" : "#e3eaf6", color: expandedAssignment === a.id ? "white" : "#042954", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "13px" }}>
                          {a.submission_count} submitted {expandedAssignment === a.id ? "▲" : "▼"}
                        </button>
                      </div>
                      <div>
                        <button onClick={async () => {
                          if (!window.confirm(`Delete assignment "${a.title}"? This will also delete all student submissions.`)) return;
                          await api.delete(`/teacher/assignments/${a.id}`);
                          fetchAssignments(selectedCourse);
                          if (expandedAssignment === a.id) setExpandedAssignment(null);
                        }} style={{ padding: "5px 12px", backgroundColor: "#e53935", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "13px" }}>
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                    {/* Submissions panel */}
                    {expandedAssignment === a.id && (
                      <div style={{ padding: "12px 16px", borderTop: "1px solid #e1e8f0", backgroundColor: "white" }}>
                        {!assignmentSubmissions[a.id] || assignmentSubmissions[a.id].length === 0
                          ? <p style={{ color: "#999", fontSize: "13px", margin: 0 }}>No submissions yet.</p>
                          : <div className="uf-table-wrap"><table style={tableStyle}>
                              <thead><tr style={theadRow}>
                                <th style={th}>Student</th><th style={th}>Roll No</th>
                                <th style={th}>Submitted At</th><th style={th}>File</th>
                              </tr></thead>
                              <tbody>
                                {assignmentSubmissions[a.id].map(s => (
                                  <tr key={s.id}>
                                    <td style={td}>{s.student_name}</td>
                                    <td style={td}>{s.roll_number}</td>
                                    <td style={td}>{new Date(s.submitted_at).toLocaleString()}</td>
                                    <td style={td}>
                                      {s.has_file
                                        ? <button onClick={async () => {
                                            const r = await api.get(`/submissions/${s.id}/file`);
                                            const link = document.createElement('a');
                                            link.href = r.data.file_data; link.download = r.data.file_name; link.click();
                                          }} style={{ background: "none", border: "none", color: "#042954", cursor: "pointer", fontSize: "13px" }}>
                                            📥 {s.file_name}
                                          </button>
                                        : <span style={{ color: "#aaa", fontSize: "13px" }}>No file</span>}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table></div>}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}

          {activeTab === "grades" && (
            <div style={panel}>
              <CourseSelector />
              {/* Show course year/semester info */}
              {selectedCourse && (() => {
                const c = courses.find(x => String(x.id) === String(selectedCourse));
                return c?.year_of_study ? (
                  <div style={{ backgroundColor: "#e3f2fd", padding: "8px 14px", borderRadius: "6px", marginBottom: "16px", fontSize: "13px", color: "#042954" }}>
                    📅 Grading for: <strong>Year {c.year_of_study} — Semester {c.semester}</strong>
                  </div>
                ) : null;
              })()}
              <h3 style={panelTitle}>Upload Grades</h3>
              <div style={{ backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "6px", padding: "8px 12px", marginBottom: "14px", fontSize: "12px", color: "#555" }}>
                <strong>Auto-Grading Scale:</strong> &gt;90 = A+ · 85–90 = A · 80–85 = A- · 75–80 = B+ · 70–75 = B · 65–70 = B- · 60–65 = C+ · 55–60 = C · 50–55 = C- · 45–50 = D · 40–45 = Fx · &lt;40 = F / Drop
              </div>
              {students.length === 0
                ? <p style={emptyMsg}>No students found for this course.</p>
                : <div className="uf-table-wrap">
                    <table style={tableStyle}>
                      <thead><tr style={theadRow}>
                        <th style={th}>Name</th><th style={th}>Roll No</th>
                        <th style={th}>Mid</th><th style={th}>Final</th>
                        <th style={th}>Assign.</th><th style={th}>Quiz</th>
                        <th style={th}>Total</th><th style={th}>Grade</th>
                        <th style={th}>Remarks</th><th style={th}>Save</th>
                      </tr></thead>
                      <tbody>
                        {students.map(s => {
                          const ex = gradeList.find(g => g.student_id === s.id || g.roll_number === s.roll_number) || {};
                          const gi = gradeInputs[s.id] || {};
                          const val = (field) => gi[field] !== undefined ? gi[field] : (ex[field] ?? "");
                          return (
                            <tr key={s.id}>
                              <td style={td}>{s.full_name}</td>
                              <td style={td}>{s.roll_number}</td>
                              {["mid","final","assignment","quiz","total"].map(f => (
                                <td key={f} style={td}>
                                  <input
                                    style={{ ...smallInput, backgroundColor: f === "total" ? "#f4f7fb" : "white", fontWeight: f === "total" ? "bold" : "normal" }}
                                    type="number"
                                    placeholder="—"
                                    value={val(f)}
                                    onChange={e => handleGradeChange(s.id, f, e.target.value)}
                                  />
                                </td>
                              ))}
                              <td style={td}>
                                <input style={{...smallInput, width:"60px", fontWeight:"bold", color:"#042954"}} placeholder="A+"
                                  value={val("grade")}
                                  onChange={e => handleGradeChange(s.id, "grade", e.target.value)} />
                              </td>
                              <td style={td}>
                                <input style={{...smallInput, width:"100px"}} placeholder="Remarks"
                                  value={val("remarks")}
                                  onChange={e => handleGradeChange(s.id, "remarks", e.target.value)} />
                              </td>
                              <td style={td}><button onClick={() => handleSaveGrade(s.id)} style={saveBtn}>Save</button></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>}
            </div>
          )}

          {activeTab === "attendance" && (
            <div style={panel}>
              <h3 style={panelTitle}>Mark Attendance</h3>
              <div style={{ display: "flex", gap: "15px", alignItems: "center", marginBottom: "20px", flexWrap: "wrap" }}>
                <div>
                  <label style={{ fontSize: "13px", color: "#666", marginRight: "8px" }}>Course:</label>
                  <select style={selectStyle} value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.course_name} ({c.course_code})</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: "13px", color: "#666", marginRight: "8px" }}>Date:</label>
                  <input type="date" style={selectStyle} value={attendanceDate} onChange={e => setAttendanceDate(e.target.value)} />
                </div>
                <button style={addBtn} onClick={handleSaveAttendance}>Save Attendance</button>
              </div>
              {students.length === 0
                ? <p style={emptyMsg}>No students found for this course.</p>
                : <>
                    <div className="uf-table-wrap">
                    <table style={tableStyle}>
                      <thead><tr style={theadRow}>
                        <th style={th}>#</th><th style={th}>Name</th><th style={th}>Roll No</th><th style={th}>Status</th>
                      </tr></thead>
                      <tbody>
                        {students.map((s, i) => {
                          const rec = attendanceRecords.find(r => r.student_id === s.id);
                          return (
                            <tr key={s.id}>
                              <td style={td}>{i + 1}</td>
                              <td style={td}>{s.full_name}</td>
                              <td style={td}>{s.roll_number}</td>
                              <td style={td}>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                                  {["present", "absent", "late"].map(status => (
                                    <label key={status} style={{ fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap" }}>
                                      <input type="radio" name={`att-${s.id}`} value={status}
                                        checked={rec?.status === status}
                                        onChange={() => handleAttendanceChange(s.id, status)}
                                        style={{ marginRight: "4px" }} />
                                      {status.charAt(0).toUpperCase() + status.slice(1)}
                                    </label>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    </div>
                    {attendanceSummary.length > 0 && (
                      <>
                        <h4 style={{ marginTop: "30px", color: "#042954" }}>Overall Attendance Summary</h4>
                        <div className="uf-table-wrap">
                        <table style={tableStyle}>
                          <thead><tr style={theadRow}>
                            <th style={th}>Name</th><th style={th}>Roll No</th>
                            <th style={th}>Total</th><th style={th}>Present</th><th style={th}>%</th>
                          </tr></thead>
                          <tbody>
                            {attendanceSummary.map((a, i) => (
                              <tr key={i}>
                                <td style={td}>{a.full_name}</td>
                                <td style={td}>{a.roll_number}</td>
                                <td style={td}>{a.total}</td>
                                <td style={td}>{a.present}</td>
                                <td style={{ ...td, fontWeight: "bold", color: a.percentage >= 75 ? "#2e7d32" : "#c62828" }}>{a.percentage}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        </div>
                      </>
                    )}
                  </>}
            </div>
          )}

          {activeTab === "notices" && (
            <div style={panel}>
              <h3 style={panelTitle}>University Notices</h3>
              {notices.length === 0
                ? <p style={emptyMsg}>No notices posted yet.</p>
                : notices.map((n, i) => (
                  <div key={i} style={{ padding: "15px", backgroundColor: "#f8faff", border: "1px solid #e1e8f0", borderRadius: "8px", marginBottom: "12px" }}>
                    <div style={{ fontWeight: "bold", color: "#042954", fontSize: "15px" }}>{n.title}</div>
                    <p style={{ fontSize: "13px", color: "#444", margin: "8px 0" }}>{n.content}</p>
                    <small style={{ color: "#888" }}>{new Date(n.created_at).toLocaleDateString()}</small>
                  </div>
                ))}
            </div>
          )}

          {activeTab === "profile" && (
            <ProfileTab user={user} role="Teacher" fields={[
              ["Teacher ID", user.teacher_id_no || "—"],
              ["Full Name", user.full_name],
              ["Username", user.username],
              ["Department", user.department_name || "—"],
              ["Qualification", user.qualification || "—"],
              ["Specialization", user.specialization || "—"],
              ["Email", user.email || "—"],
              ["Contact", user.contact_no || "—"],
              ["Role", "Teacher"],
            ]} />
          )}

    </DashboardLayout>
  );
}

const panel       = { backgroundColor: "white", padding: "20px", borderRadius: "8px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)", marginBottom: "20px" };
const panelTitle  = { marginTop: 0, fontSize: "18px", color: "#042954", borderBottom: "2px solid #f0f1f3", paddingBottom: "12px" };
const statCard    = { flex: 1, padding: "20px", borderRadius: "8px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)", textAlign: "center" };
const addBtn      = { padding: "10px 20px", backgroundColor: "#042954", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", whiteSpace: "nowrap" };
const saveBtn     = { padding: "5px 12px", backgroundColor: "#4caf50", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" };
const inputStyle  = { flex: 1, padding: "10px", borderRadius: "4px", border: "1px solid #ddd", minWidth: "120px" };
const smallInput  = { padding: "6px 8px", borderRadius: "4px", border: "1px solid #ddd", width: "80px" };
const selectStyle = { padding: "8px 12px", borderRadius: "4px", border: "1px solid #ddd", fontSize: "13px" };
const emptyMsg    = { textAlign: "center", color: "#999", marginTop: "20px" };
const tableStyle  = { width: "100%", borderCollapse: "collapse" };
const theadRow    = { textAlign: "left", borderBottom: "2px solid #eee", backgroundColor: "#f9f9f9" };
const th          = { padding: "10px 12px", color: "#666", fontSize: "13px" };
const td          = { padding: "10px 12px", fontSize: "14px", borderBottom: "1px solid #f5f5f5" };

export default TeacherDashboard;
