import mongoose from 'mongoose';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '.env') });

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('MONGO_URI environment variable is required.');
  process.exit(1);
}

// ── SCHEMAS (same as index.js) ────────────────────────────────────────────────
const DepartmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true },
  created_at: { type: Date, default: Date.now }
});
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  full_name: { type: String, required: true },
  role: { type: String, enum: ['admin', 'teacher', 'student'], required: true },
  department_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
  roll_number: { type: String, default: null },
  section: { type: String, default: null },
  gender: { type: String, default: null },
  contact_no: { type: String, default: null },
  email: { type: String, default: null },
  year_of_study: { type: Number, default: 1 },
  semester: { type: Number, default: 1 },
  student_id_no: { type: String, default: null },
  created_at: { type: Date, default: Date.now }
});
const CourseSchema = new mongoose.Schema({
  course_name: { type: String, required: true },
  course_code: { type: String, required: true, unique: true },
  credits: { type: Number, default: 3 },
  department_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
  teacher_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  section: { type: String, default: null },
  created_at: { type: Date, default: Date.now }
});
const EnrollmentSchema = new mongoose.Schema({
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  enrolled_at: { type: Date, default: Date.now }
});
EnrollmentSchema.index({ student_id: 1, course_id: 1 }, { unique: true });

const AttendanceSchema = new mongoose.Schema({
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  date: { type: String, required: true },
  status: { type: String, enum: ['present', 'absent', 'late'], default: 'present' },
  marked_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
});
const FinancialSchema = new mongoose.Schema({
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['fee', 'fine', 'scholarship'], default: 'fee' },
  description: { type: String, default: null },
  status: { type: String, enum: ['paid', 'pending', 'overdue'], default: 'pending' },
  due_date: { type: String, default: null },
  receipt_image: { type: String, default: null },
  receipt_submitted: { type: Boolean, default: false },
  payment_message: { type: String, default: null },
  semester: { type: Number, default: null },
  year_of_study: { type: Number, default: null },
  created_at: { type: Date, default: Date.now }
});
const AnnouncementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  audience: { type: String, enum: ['all', 'student', 'teacher'], default: 'all' },
  posted_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  created_at: { type: Date, default: Date.now }
});
const SystemSettingSchema = new mongoose.Schema({
  setting_key: { type: String, required: true, unique: true },
  setting_value: { type: Number, default: 1 },
  label: { type: String },
  description: { type: String }
});

const Department    = mongoose.model('Department',    DepartmentSchema);
const User          = mongoose.model('User',          UserSchema);
const Course        = mongoose.model('Course',        CourseSchema);
const Enrollment    = mongoose.model('Enrollment',    EnrollmentSchema);
const Attendance    = mongoose.model('Attendance',    AttendanceSchema);
const Financial     = mongoose.model('Financial',     FinancialSchema);
const Announcement  = mongoose.model('Announcement',  AnnouncementSchema);
const SystemSetting = mongoose.model('SystemSetting', SystemSettingSchema);

// ── SEED DATA (from MySQL export) ─────────────────────────────────────────────
async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB. Starting seed...');

  // Clear all collections
  await Promise.all([
    Department.deleteMany({}),
    User.deleteMany({}),
    Course.deleteMany({}),
    Enrollment.deleteMany({}),
    Attendance.deleteMany({}),
    Financial.deleteMany({}),
    Announcement.deleteMany({}),
    SystemSetting.deleteMany({}),
  ]);
  console.log('Cleared all collections.');

  // 1. DEPARTMENTS
  const depts = await Department.insertMany([
    { name: 'Computer Science',        code: 'CS',   created_at: new Date('2026-10-13T18:08:02Z') },
    { name: 'Business Administration', code: 'BA',   created_at: new Date('2026-10-13T18:08:02Z') },
    { name: 'Electrical Engineering',  code: 'EE',   created_at: new Date('2026-10-13T18:08:02Z') },
    { name: 'Mathematics',             code: 'MATH', created_at: new Date('2026-10-13T18:08:02Z') },
    { name: 'Physics',                 code: 'PHY',  created_at: new Date('2026-10-13T18:08:02Z') },
  ]);
  // Map old MySQL IDs to new ObjectIds
  const deptMap = {
    1: depts[0]._id, // CS
    2: depts[1]._id, // BA
    3: depts[2]._id, // EE
    4: depts[3]._id, // MATH
    5: depts[4]._id, // PHY
  };
  console.log('Departments seeded.');

  // 2. USERS
  const users = await User.insertMany([
    // id=1: admin
    { username: 'admin',   password: '123', full_name: 'Administrator', role: 'admin',   department_id: null, created_at: new Date('2026-10-13T18:08:02Z') },
    // id=2: default teacher
    { username: 'teacher', password: '123', full_name: 'Prof. Mark',    role: 'teacher', department_id: deptMap[1], created_at: new Date('2026-10-13T18:08:02Z') },
    // id=3: default student
    { username: 'student', password: '123', full_name: 'Richi Hassan',  role: 'student', department_id: deptMap[1], roll_number: 'CS-001', section: 'A', created_at: new Date('2026-10-13T18:08:02Z') },
    // id=4: student (from enrollments/financial data)
    { username: 'std4',    password: '123', full_name: 'Student 4',     role: 'student', department_id: deptMap[3], roll_number: 'EE-001', section: 'B', created_at: new Date('2026-10-13T18:08:02Z') },
    // id=5: teacher (assigned to course 27)
    { username: 'teacher2',password: '123', full_name: 'Prof. Smith',   role: 'teacher', department_id: deptMap[3], created_at: new Date('2026-10-13T18:08:02Z') },
  ]);
  // Map old MySQL user IDs to ObjectIds
  const userMap = {
    1: users[0]._id, // admin
    2: users[1]._id, // teacher
    3: users[2]._id, // student
    4: users[3]._id, // std4
    5: users[4]._id, // teacher2
  };
  console.log('Users seeded.');

  // 3. COURSES
  const courseData = [
    // CS dept (id=1)
    { course_name: 'Programming Fundamentals',  course_code: 'CS101',   credits: 3, department_id: deptMap[1], teacher_id: null,        section: 'A' },
    { course_name: 'Data Structures',           course_code: 'CS102',   credits: 3, department_id: deptMap[1], teacher_id: null,        section: 'A' },
    { course_name: 'Database Systems',          course_code: 'CS103',   credits: 3, department_id: deptMap[1], teacher_id: null,        section: 'A' },
    { course_name: 'Operating Systems',         course_code: 'CS104',   credits: 3, department_id: deptMap[1], teacher_id: null,        section: 'B' },
    { course_name: 'Computer Networks',         course_code: 'CS105',   credits: 3, department_id: deptMap[1], teacher_id: null,        section: 'B' },
    { course_name: 'Software Engineering',      course_code: 'CS106',   credits: 3, department_id: deptMap[1], teacher_id: null,        section: 'B' },
    // BA dept (id=2)
    { course_name: 'Principles of Management',  course_code: 'BA101',   credits: 3, department_id: deptMap[2], teacher_id: null,        section: 'A' },
    { course_name: 'Business Communication',    course_code: 'BA102',   credits: 3, department_id: deptMap[2], teacher_id: null,        section: 'A' },
    { course_name: 'Financial Accounting',      course_code: 'BA103',   credits: 3, department_id: deptMap[2], teacher_id: null,        section: 'A' },
    { course_name: 'Marketing Management',      course_code: 'BA104',   credits: 3, department_id: deptMap[2], teacher_id: null,        section: 'B' },
    { course_name: 'Human Resource Management', course_code: 'BA105',   credits: 3, department_id: deptMap[2], teacher_id: null,        section: 'B' },
    // EE dept (id=3)
    { course_name: 'Circuit Analysis',          course_code: 'EE101',   credits: 3, department_id: deptMap[3], teacher_id: null,        section: 'A' },
    { course_name: 'Digital Electronics',       course_code: 'EE102',   credits: 3, department_id: deptMap[3], teacher_id: null,        section: 'A' },
    { course_name: 'Signals & Systems',         course_code: 'EE103',   credits: 3, department_id: deptMap[3], teacher_id: null,        section: 'A' },
    { course_name: 'Power Systems',             course_code: 'EE104',   credits: 3, department_id: deptMap[3], teacher_id: null,        section: 'B' },
    { course_name: 'Control Systems',           course_code: 'EE105',   credits: 3, department_id: deptMap[3], teacher_id: null,        section: 'B' },
    // MATH dept (id=4)
    { course_name: 'Calculus I',                course_code: 'MATH101', credits: 3, department_id: deptMap[4], teacher_id: null,        section: 'A' },
    { course_name: 'Linear Algebra',            course_code: 'MATH102', credits: 3, department_id: deptMap[4], teacher_id: null,        section: 'A' },
    { course_name: 'Discrete Mathematics',      course_code: 'MATH103', credits: 3, department_id: deptMap[4], teacher_id: null,        section: 'A' },
    { course_name: 'Probability & Statistics',  course_code: 'MATH104', credits: 3, department_id: deptMap[4], teacher_id: null,        section: 'B' },
    { course_name: 'Numerical Methods',         course_code: 'MATH105', credits: 3, department_id: deptMap[4], teacher_id: null,        section: 'B' },
    // PHY dept (id=5)
    { course_name: 'Mechanics',                 course_code: 'PHY101',  credits: 3, department_id: deptMap[5], teacher_id: null,        section: 'A' },
    { course_name: 'Thermodynamics',            course_code: 'PHY102',  credits: 3, department_id: deptMap[5], teacher_id: null,        section: 'A' },
    { course_name: 'Electromagnetism',          course_code: 'PHY103',  credits: 3, department_id: deptMap[5], teacher_id: null,        section: 'A' },
    { course_name: 'Quantum Physics',           course_code: 'PHY104',  credits: 3, department_id: deptMap[5], teacher_id: null,        section: 'B' },
    { course_name: 'Optics',                    course_code: 'PHY105',  credits: 3, department_id: deptMap[5], teacher_id: null,        section: 'B' },
    // Custom course (id=27 in MySQL)
    { course_name: 'power system',              course_code: '1122',    credits: 3, department_id: deptMap[3], teacher_id: userMap[5],  section: 'B', created_at: new Date('2026-10-13T18:22:12Z') },
  ];
  const courses = await Course.insertMany(courseData);
  // Map old MySQL course IDs (1-27) to ObjectIds
  const courseMap = {};
  for (let i = 0; i < 27; i++) {
    courseMap[i + 1] = courses[i]._id;
  }
  console.log('Courses seeded.');

  // 4. ENROLLMENTS (student_id=4 enrolled in course_ids 12,16,13,14,15,27)
  await Enrollment.insertMany([
    { student_id: userMap[4], course_id: courseMap[12], enrolled_at: new Date('2026-10-13T18:10:56Z') },
    { student_id: userMap[4], course_id: courseMap[16], enrolled_at: new Date('2026-10-13T18:10:59Z') },
    { student_id: userMap[4], course_id: courseMap[13], enrolled_at: new Date('2026-10-13T18:11:00Z') },
    { student_id: userMap[4], course_id: courseMap[14], enrolled_at: new Date('2026-10-13T18:11:02Z') },
    { student_id: userMap[4], course_id: courseMap[15], enrolled_at: new Date('2026-10-13T18:11:04Z') },
    { student_id: userMap[4], course_id: courseMap[27], enrolled_at: new Date('2026-10-13T18:23:43Z') },
  ]);
  console.log('Enrollments seeded.');

  // 5. ATTENDANCE (student_id=4, course_id=27, date=2026-10-13, present, marked_by=5)
  await Attendance.insertMany([
    { student_id: userMap[4], course_id: courseMap[27], date: '2026-10-13', status: 'present', marked_by: userMap[5] },
  ]);
  console.log('Attendance seeded.');

  // 6. FINANCIAL RECORDS (student_id=4, amount=2000, fee, sem fee, paid)
  await Financial.insertMany([
    {
      student_id: userMap[4],
      amount: 2000,
      type: 'fee',
      description: 'sem fee',
      status: 'paid',
      due_date: '2026-10-13',
      receipt_submitted: true,
      payment_message: null,
      semester: null,
      year_of_study: null,
      created_at: new Date('2026-10-13T18:13:52Z'),
    },
  ]);
  console.log('Financial records seeded.');

  // 7. ANNOUNCEMENTS
  await Announcement.insertMany([
    { title: 'Welcome to UniFlow',     content: 'The new semester has started. Check your schedules.',         audience: 'all',     posted_by: userMap[1], created_at: new Date('2026-10-13T18:08:02Z') },
    { title: 'Exam Schedule Released', content: 'Mid-term exams begin on the 15th. Check the portal.',         audience: 'student', posted_by: userMap[1], created_at: new Date('2026-10-13T18:08:02Z') },
    { title: 'Faculty Meeting',        content: 'All teachers must attend the faculty meeting on Friday 3pm.', audience: 'teacher', posted_by: userMap[1], created_at: new Date('2026-10-13T18:08:02Z') },
    { title: 'payment',                content: 'sem fee',                                                     audience: 'student', posted_by: userMap[1], created_at: new Date('2026-10-13T18:17:08Z') },
  ]);
  console.log('Announcements seeded.');

  // 8. SYSTEM SETTINGS
  await SystemSetting.insertMany([
    { setting_key: 'allow_course_enrollment',  setting_value: 1, label: 'Course Enrollment',    description: 'Allow students to enroll/drop courses' },
    { setting_key: 'allow_assignment_submit',  setting_value: 1, label: 'Assignment Submission', description: 'Allow students to submit assignments' },
    { setting_key: 'allow_attendance_marking', setting_value: 1, label: 'Attendance Marking',   description: 'Allow teachers to mark attendance' },
    { setting_key: 'allow_grade_submission',   setting_value: 1, label: 'Grade Submission',     description: 'Allow teachers to submit grades' },
    { setting_key: 'allow_registration',       setting_value: 1, label: 'Student Registration', description: 'Allow students to self-register' },
  ]);
  console.log('System settings seeded.');

  console.log('\nSeed complete! All MySQL data migrated to MongoDB.');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
