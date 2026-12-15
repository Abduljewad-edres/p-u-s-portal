import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { config } from 'dotenv';
import { existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '.env') });

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ── CONNECT ───────────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('MONGO_URI environment variable is required.');
  process.exit(1);
}
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB!');
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`UniFlow server listening on port ${port}`));
    seedDefaults();
  })
  .catch(err => { console.error('DB connection failed:', err.message); process.exit(1); });

// ── SCHEMAS ───────────────────────────────────────────────────────────────────
const DepartmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true },
  created_at: { type: Date, default: Date.now }
});

const UserSchema = new mongoose.Schema({
  username:      { type: String, required: true, unique: true },
  password:      { type: String, required: true },
  full_name:     { type: String, required: true },
  role:          { type: String, enum: ['admin', 'teacher', 'student'], required: true },
  department_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
  roll_number:   { type: String, default: null },
  section:       { type: String, default: null },
  gender:        { type: String, default: null },
  contact_no:    { type: String, default: null },
  email:         { type: String, default: null },
  year_of_study: { type: Number, default: 1 },
  semester:      { type: Number, default: 1 },
  student_id_no: { type: String, default: null },
  teacher_id_no: { type: String, default: null },
  profile_photo: { type: String, default: null },
  // Detailed student registration information
  date_of_birth:           { type: String, default: null },
  place_of_birth:          { type: String, default: null },
  nationality:             { type: String, default: null },
  address:                 { type: String, default: null },
  fayida_fan_number:       { type: String, default: null },
  economic_status:         { type: String, default: null },
  emergency_contact_name:  { type: String, default: null },
  emergency_contact_phone: { type: String, default: null },
  // Educational background
  primary_school_name:     { type: String, default: null },
  primary_school_year:     { type: String, default: null },
  secondary_school_name:   { type: String, default: null },
  secondary_school_year:   { type: String, default: null },
  education_background:    { type: String, default: null },
  national_exam_score:     { type: String, default: null },
  // Family details (father & mother)
  father_name:             { type: String, default: null },
  father_phone:            { type: String, default: null },
  father_occupation:       { type: String, default: null },
  father_address:          { type: String, default: null },
  mother_name:             { type: String, default: null },
  mother_phone:            { type: String, default: null },
  mother_occupation:       { type: String, default: null },
  mother_address:          { type: String, default: null },
  // Educational documents (base64 images)
  transcript_9_12_image:   { type: String, default: null },
  national_exam_doc_image: { type: String, default: null },
  // Teacher professional & educational details
  qualification:             { type: String, default: null },
  specialization:            { type: String, default: null },
  university_graduated:      { type: String, default: null },
  graduation_year:           { type: String, default: null },
  years_of_experience:       { type: String, default: null },
  employment_type:           { type: String, default: null },
  hire_date:                 { type: String, default: null },
  teacher_education_doc_image: { type: String, default: null },
  // Tracks if a semester transition fee is pending approval before enrolling in the new semester
  semester_transition_pending: { type: Boolean, default: false },
  created_at:    { type: Date, default: Date.now }
});

const CourseSchema = new mongoose.Schema({
  course_name:   { type: String, required: true },
  course_code:   { type: String, required: true, unique: true },
  credits:       { type: Number, default: 3 },
  department_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
  teacher_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  section:       { type: String, default: null },
  year_of_study: { type: Number, default: null },
  semester:      { type: Number, default: null },
  created_at:    { type: Date, default: Date.now }
});

const EnrollmentSchema = new mongoose.Schema({
  student_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  enrolled_at:  { type: Date, default: Date.now }
});
EnrollmentSchema.index({ student_id: 1, course_id: 1 }, { unique: true });

const AttendanceSchema = new mongoose.Schema({
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course_id:  { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  date:       { type: String, required: true },
  status:     { type: String, enum: ['present', 'absent', 'late'], default: 'present' },
  marked_by:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
});
AttendanceSchema.index({ student_id: 1, course_id: 1, date: 1 }, { unique: true });

const GradeSchema = new mongoose.Schema({
  student_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  year_of_study:{ type: Number, default: null },
  semester:     { type: Number, default: null },
  mid:          { type: Number, default: null },
  final:        { type: Number, default: null },
  assignment:   { type: Number, default: null },
  quiz:         { type: Number, default: null },
  total:        { type: Number, default: null },
  grade:        { type: String, default: null },
  remarks:      { type: String, default: null },
  updated_at:   { type: Date, default: Date.now }
});
// Unique per student + course + year + semester so grades don't overwrite across semesters
GradeSchema.index({ student_id: 1, course_id: 1, year_of_study: 1, semester: 1 }, { unique: true });

const AssignmentSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String, default: null },
  course_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  teacher_id:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  due_date:    { type: String, default: null },
  file_data:   { type: String, default: null },   // base64 file
  file_name:   { type: String, default: null },
  created_at:  { type: Date, default: Date.now }
});

const SubmissionSchema = new mongoose.Schema({
  assignment_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  student_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  submitted_at:  { type: Date, default: Date.now },
  status:        { type: String, enum: ['submitted', 'late', 'missing'], default: 'submitted' },
  file_data:     { type: String, default: null },  // base64 file
  file_name:     { type: String, default: null },
});
SubmissionSchema.index({ assignment_id: 1, student_id: 1 }, { unique: true });

const AnnouncementSchema = new mongoose.Schema({
  title:      { type: String, required: true },
  content:    { type: String, required: true },
  audience:   { type: String, enum: ['all', 'student', 'teacher'], default: 'all' },
  posted_by:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  created_at: { type: Date, default: Date.now }
});

const FinancialSchema = new mongoose.Schema({
  student_id:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount:            { type: Number, required: true },
  type:              { type: String, enum: ['fee', 'fine', 'scholarship'], default: 'fee' },
  description:       { type: String, default: null },
  status:            { type: String, enum: ['paid', 'pending', 'overdue'], default: 'pending' },
  due_date:          { type: String, default: null },
  receipt_image:     { type: String, default: null },
  receipt_submitted: { type: Boolean, default: false },
  payment_message:   { type: String, default: null },
  semester:          { type: Number, default: null },
  year_of_study:     { type: Number, default: null },
  // True when this fee was auto-generated on semester transition and must be paid before next semester enrollment
  is_transition_fee: { type: Boolean, default: false },
  created_at:        { type: Date, default: Date.now }
});

const SystemSettingSchema = new mongoose.Schema({
  setting_key:   { type: String, required: true, unique: true },
  setting_value: { type: Number, default: 1 },
  label:         { type: String },
  description:   { type: String }
});

const StudentReportSchema = new mongoose.Schema({
  student_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  student_name: { type: String, default: null },
  roll_number:  { type: String, default: null },
  category:     { type: String, default: 'General' },
  subject:      { type: String, required: true },
  message:      { type: String, required: true },
  status:       { type: String, enum: ['unread', 'read'], default: 'unread' },
  created_at:   { type: Date, default: Date.now }
});

const EvaluationSchema = new mongoose.Schema({
  student_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  teacher_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  // Ratings 1-5
  teaching_quality:   { type: Number, min: 1, max: 5, required: true },
  communication:      { type: Number, min: 1, max: 5, required: true },
  punctuality:        { type: Number, min: 1, max: 5, required: true },
  course_content:     { type: Number, min: 1, max: 5, required: true },
  overall:            { type: Number, min: 1, max: 5, required: true },
  comments:           { type: String, default: '' },
  created_at:         { type: Date, default: Date.now }
});
EvaluationSchema.index({ student_id: 1, teacher_id: 1, course_id: 1 }, { unique: true });

// ── MODELS ────────────────────────────────────────────────────────────────────
const Department    = mongoose.model('Department',    DepartmentSchema);
const User          = mongoose.model('User',          UserSchema);
const Course        = mongoose.model('Course',        CourseSchema);
const Enrollment    = mongoose.model('Enrollment',    EnrollmentSchema);
const Attendance    = mongoose.model('Attendance',    AttendanceSchema);
const Grade         = mongoose.model('Grade',         GradeSchema);
const Assignment    = mongoose.model('Assignment',    AssignmentSchema);
const Submission    = mongoose.model('Submission',    SubmissionSchema);
const Announcement  = mongoose.model('Announcement',  AnnouncementSchema);
const Financial     = mongoose.model('Financial',     FinancialSchema);
const SystemSetting = mongoose.model('SystemSetting', SystemSettingSchema);
const StudentReport = mongoose.model('StudentReport', StudentReportSchema);
const Evaluation    = mongoose.model('Evaluation',    EvaluationSchema);

// ── SEED DEFAULTS ─────────────────────────────────────────────────────────────
async function seedDefaults() {
  // Drop old grade index if it exists (migration: changed from student+course to student+course+year+sem)
  try {
    await mongoose.connection.collection('grades').dropIndex('student_id_1_course_id_1');
    console.log('Dropped old grades index.');
  } catch (_) { /* index may not exist, that is fine */ }

  // Departments
  const deptData = [
    { name: 'Computer Science',        code: 'CS' },
    { name: 'Business Administration', code: 'BA' },
    { name: 'Electrical Engineering',  code: 'EE' },
    { name: 'Mathematics',             code: 'MATH' },
    { name: 'Physics',                 code: 'PHY' },
  ];
  for (const d of deptData) {
    await Department.findOneAndUpdate({ code: d.code }, d, { upsert: true });
  }

  // Default admin
  const exists = await User.findOne({ username: 'admin' });
  if (!exists) {
    await User.create({ username: 'admin', password: '123', full_name: 'Administrator', role: 'admin' });
  }

  // System settings
  const settings = [
    { setting_key: 'allow_course_enrollment',   setting_value: 1, label: 'Course Enrollment',    description: 'Allow students to enroll/drop courses' },
    { setting_key: 'allow_assignment_submit',    setting_value: 1, label: 'Assignment Submission', description: 'Allow students to submit assignments' },
    { setting_key: 'allow_attendance_marking',   setting_value: 1, label: 'Attendance Marking',   description: 'Allow teachers to mark attendance' },
    { setting_key: 'allow_grade_submission',     setting_value: 1, label: 'Grade Submission',     description: 'Allow teachers to submit grades' },
    { setting_key: 'allow_registration',         setting_value: 1, label: 'Student Registration', description: 'Allow students to self-register' },
    { setting_key: 'allow_evaluation',            setting_value: 0, label: 'Teacher Evaluation',   description: 'Allow students to evaluate their teachers' },
  ];
  for (const s of settings) {
    await SystemSetting.findOneAndUpdate({ setting_key: s.setting_key }, s, { upsert: true });
  }
}

// ── HELPER ────────────────────────────────────────────────────────────────────
// Flatten a Mongoose doc to a plain object with id as integer-like string for frontend compat
const plain = doc => doc ? { ...doc.toObject(), id: doc._id.toString(), _id: undefined } : null;
const plainAll = docs => docs.map(plain);

const STUDENT_DETAIL_FIELDS = [
  'date_of_birth', 'place_of_birth', 'nationality', 'address',
  'fayida_fan_number', 'economic_status', 'emergency_contact_name', 'emergency_contact_phone',
  'primary_school_name', 'primary_school_year', 'secondary_school_name', 'secondary_school_year',
  'education_background', 'national_exam_score',
  'father_name', 'father_phone', 'father_occupation', 'father_address',
  'mother_name', 'mother_phone', 'mother_occupation', 'mother_address',
  'transcript_9_12_image', 'national_exam_doc_image',
];

function extractStudentDetails(body) {
  const details = {};
  for (const field of STUDENT_DETAIL_FIELDS) {
    if (body[field] !== undefined) {
      details[field] = body[field] || null;
    }
  }
  return details;
}

function pickStudentDetailResponse(u) {
  const out = {};
  for (const field of STUDENT_DETAIL_FIELDS) {
    if (field === 'transcript_9_12_image' || field === 'national_exam_doc_image') continue;
    out[field] = u[field] || null;
  }
  return out;
}

const TEACHER_DETAIL_FIELDS = [
  'date_of_birth', 'place_of_birth', 'nationality', 'address',
  'fayida_fan_number', 'emergency_contact_name', 'emergency_contact_phone',
  'qualification', 'specialization', 'university_graduated', 'graduation_year',
  'years_of_experience', 'employment_type', 'hire_date',
  'teacher_education_doc_image',
];

function extractTeacherDetails(body) {
  const details = {};
  for (const field of TEACHER_DETAIL_FIELDS) {
    if (body[field] !== undefined) {
      details[field] = body[field] || null;
    }
  }
  return details;
}

function pickTeacherDetailResponse(u) {
  const out = {};
  for (const field of TEACHER_DETAIL_FIELDS) {
    if (field === 'teacher_education_doc_image') continue;
    out[field] = u[field] || null;
  }
  return out;
}

async function generateSequentialId(role) {
  const idField = role === 'teacher' ? 'teacher_id_no' : 'student_id_no';
  const yearSuffix = String(new Date().getFullYear()).slice(-2);
  const pattern = new RegExp(`^(\\d{4})\\/${yearSuffix}$`);
  const docs = await User.find({ role, [idField]: pattern }).select(idField);

  let maxNum = 0;
  for (const doc of docs) {
    const match = (doc[idField] || '').match(pattern);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }

  let nextNum = maxNum + 1;
  while (true) {
    const candidate = `${String(nextNum).padStart(4, '0')}/${yearSuffix}`;
    const existing = await User.exists({ [idField]: candidate });
    if (!existing) return candidate;
    nextNum += 1;
  }
}

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// ── AUTH ──────────────────────────────────────────────────────────────────────
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const u = await User.findOne({ username, password }).populate('department_id', 'name');
    if (!u) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const user = u.toObject();
    user.id = u._id.toString();
    user.department_name = u.department_id?.name || null;
    user.department_id   = u.department_id?._id?.toString() || null;
    user.semester_transition_pending = u.semester_transition_pending || false;
    user.profile_photo = u.profile_photo || null;
    delete user._id;
    res.json({ success: true, user });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// ── DEPARTMENTS ───────────────────────────────────────────────────────────────
app.get('/departments', async (_req, res) => {
  try {
    const docs = await Department.find().sort({ name: 1 });
    res.json(docs.map(d => ({ ...d.toObject(), id: d._id.toString(), _id: undefined })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/departments', async (req, res) => {
  const { name, code } = req.body;
  if (!name || !code) return res.status(400).json({ error: 'name and code required' });
  try {
    const d = await Department.create({ name, code });
    res.json({ message: 'Department created!', id: d._id.toString() });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/departments/:id', async (req, res) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    res.json({ message: 'Department deleted.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── ADMIN STATS ───────────────────────────────────────────────────────────────
app.get('/admin/stats', async (_req, res) => {
  try {
    const [students, teachers, courses, departments] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'teacher' }),
      Course.countDocuments(),
      Department.countDocuments(),
    ]);

    const pendingAgg = await Financial.aggregate([
      { $match: { status: 'pending' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const invoices = pendingAgg[0]?.total || 0;

    // dept chart
    const depts = await Department.find();
    const deptChart = await Promise.all(depts.map(async d => {
      const count = await User.countDocuments({ role: 'student', department_id: d._id });
      return { label: d.name, count };
    }));

    // section chart
    const sectionAgg = await User.aggregate([
      { $match: { role: 'student' } },
      { $group: { _id: { $ifNull: ['$section', 'None'] }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const sectionChart = sectionAgg.map(x => ({ label: x._id, count: x.count }));

    // gender chart
    const genderAgg = await User.aggregate([
      { $match: { role: 'student' } },
      { $group: { _id: { $ifNull: ['$gender', 'Unknown'] }, count: { $sum: 1 } } }
    ]);
    const genderChart = genderAgg.map(x => ({ label: x._id, count: x.count }));

    // year chart
    const yearAgg = await User.aggregate([
      { $match: { role: 'student' } },
      { $group: { _id: { $ifNull: ['$year_of_study', 1] }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const yearChart = yearAgg.map(x => ({ label: `Year ${x._id}`, count: x.count }));

    // semester chart
    const semAgg = await User.aggregate([
      { $match: { role: 'student' } },
      { $group: { _id: { $ifNull: ['$semester', 1] }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const semChart = semAgg.map(x => ({ label: `Sem ${x._id}`, count: x.count }));

    // pay chart
    const payAgg = await Financial.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const payChart = payAgg.map(x => ({ label: x._id, count: x.count }));

    res.json({ students, teachers, courses, departments, invoices, deptChart, sectionChart, genderChart, yearChart, semChart, payChart });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── ADMIN STUDENTS ────────────────────────────────────────────────────────────
app.get('/admin/students', async (_req, res) => {
  try {
    const [docs, transcriptIds, examDocIds] = await Promise.all([
      User.find({ role: 'student' })
        .select('-transcript_9_12_image -national_exam_doc_image -password')
        .populate('department_id', 'name')
        .sort({ full_name: 1 }),
      User.find({ role: 'student', transcript_9_12_image: { $nin: [null, ''] } }).distinct('_id'),
      User.find({ role: 'student', national_exam_doc_image: { $nin: [null, ''] } }).distinct('_id'),
    ]);
    const hasTranscriptSet = new Set(transcriptIds.map(id => id.toString()));
    const hasExamDocSet = new Set(examDocIds.map(id => id.toString()));

    res.json(docs.map(u => {
      const id = u._id.toString();
      return {
        id, username: u.username, full_name: u.full_name,
        roll_number: u.roll_number, section: u.section, gender: u.gender,
        contact_no: u.contact_no, email: u.email, created_at: u.created_at,
        year_of_study: u.year_of_study, semester: u.semester,
        student_id_no: u.student_id_no || null,
        department_name: u.department_id?.name || null,
        department_id: u.department_id?._id?.toString() || null,
        semester_transition_pending: u.semester_transition_pending || false,
        profile_photo: u.profile_photo || null,
        ...pickStudentDetailResponse(u),
        has_transcript_9_12: hasTranscriptSet.has(id),
        has_national_exam_doc: hasExamDocSet.has(id),
      };
    }));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/admin/students/:id/details', async (req, res) => {
  try {
    const u = await User.findOne({ _id: req.params.id, role: 'student' })
      .select('-password')
      .populate('department_id', 'name');
    if (!u) return res.status(404).json({ error: 'Student not found' });
    res.json({
      id: u._id.toString(),
      username: u.username,
      full_name: u.full_name,
      roll_number: u.roll_number,
      section: u.section,
      gender: u.gender,
      contact_no: u.contact_no,
      email: u.email,
      created_at: u.created_at,
      year_of_study: u.year_of_study,
      semester: u.semester,
      student_id_no: u.student_id_no || null,
      department_name: u.department_id?.name || null,
      department_id: u.department_id?._id?.toString() || null,
      semester_transition_pending: u.semester_transition_pending || false,
      profile_photo: u.profile_photo || null,
      ...pickStudentDetailResponse(u),
      transcript_9_12_image: u.transcript_9_12_image || null,
      national_exam_doc_image: u.national_exam_doc_image || null,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/admin/add-student', async (req, res) => {
  const { username, full_name, password, roll_number, section, department_id, gender, contact_no, email, year_of_study, semester, student_id_no } = req.body;
  if (!full_name || !roll_number) return res.status(400).json({ error: 'full_name and roll_number required' });
  try {
    const assignedId = (student_id_no && String(student_id_no).trim()) || await generateSequentialId('student');
    const u = await User.create({
      username: username || roll_number, password: password || '123',
      full_name, role: 'student',
      department_id: department_id || null,
      roll_number, section: section || null, gender: gender || null,
      contact_no: contact_no || null, email: email || null,
      year_of_study: year_of_study || 1, semester: semester || 1,
      student_id_no: assignedId,
      ...extractStudentDetails(req.body),
    });
    res.json({ message: 'Student added!', id: u._id.toString(), student_id_no: u.student_id_no });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/admin/students/:id', async (req, res) => {
  try {
    await User.findOneAndDelete({ _id: req.params.id, role: 'student' });
    res.json({ message: 'Deleted.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Edit student (year, semester, section, department, etc.)
app.put('/admin/students/:id', async (req, res) => {
  const { full_name, roll_number, section, department_id, gender, email, contact_no, year_of_study, semester, student_id_no } = req.body;
  try {
    // Load existing student to detect semester/year change
    const existing = await User.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Student not found' });

    const oldYear = existing.year_of_study || 1;
    const oldSem  = existing.semester || 1;
    const newYear = year_of_study || 1;
    const newSem  = semester || 1;

    const isTransition = (oldYear !== newYear || oldSem !== newSem);

    const u = await User.findByIdAndUpdate(req.params.id, {
      full_name, roll_number, section: section || null,
      department_id: department_id || null,
      gender: gender || null, email: email || null,
      contact_no: contact_no || null,
      year_of_study: newYear,
      semester: newSem,
      student_id_no: student_id_no || undefined,
      ...extractStudentDetails(req.body),
      // If semester changed, mark transition pending so student must pay before enrolling
      ...(isTransition ? { semester_transition_pending: true } : {}),
    }, { new: true });

    // Auto-generate the ending semester fee when admin moves student to next semester/year
    if (isTransition) {
      await Financial.create({
        student_id: req.params.id,
        amount: 5000,  // default tuition amount — admin can adjust in Financial Records
        type: 'fee',
        description: `Semester Fee — Year ${oldYear} Semester ${oldSem}`,
        status: 'pending',
        due_date: null,
        semester: oldSem,
        year_of_study: oldYear,
        is_transition_fee: true,
      });
    }

    res.json({ message: 'Student updated!', transition_fee_created: isTransition });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── ADMIN TEACHERS ────────────────────────────────────────────────────────────
app.get('/admin/teachers', async (_req, res) => {
  try {
    const [docs, docIds] = await Promise.all([
      User.find({ role: 'teacher' })
        .select('-teacher_education_doc_image -password')
        .populate('department_id', 'name')
        .sort({ full_name: 1 }),
      User.find({ role: 'teacher', teacher_education_doc_image: { $nin: [null, ''] } }).distinct('_id'),
    ]);
    const hasDocSet = new Set(docIds.map(id => id.toString()));

    res.json(docs.map(u => {
      const id = u._id.toString();
      return {
        id, username: u.username, full_name: u.full_name,
        email: u.email, contact_no: u.contact_no, gender: u.gender, created_at: u.created_at,
        department_name: u.department_id?.name || null,
        department_id: u.department_id?._id?.toString() || null,
        teacher_id_no: u.teacher_id_no || null,
        profile_photo: u.profile_photo || null,
        ...pickTeacherDetailResponse(u),
        has_education_doc: hasDocSet.has(id),
      };
    }));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/admin/teachers/:id/details', async (req, res) => {
  try {
    const u = await User.findOne({ _id: req.params.id, role: 'teacher' })
      .select('-password')
      .populate('department_id', 'name');
    if (!u) return res.status(404).json({ error: 'Teacher not found' });
    res.json({
      id: u._id.toString(),
      username: u.username,
      full_name: u.full_name,
      email: u.email,
      contact_no: u.contact_no,
      gender: u.gender,
      created_at: u.created_at,
      department_name: u.department_id?.name || null,
      department_id: u.department_id?._id?.toString() || null,
      teacher_id_no: u.teacher_id_no || null,
      profile_photo: u.profile_photo || null,
      ...pickTeacherDetailResponse(u),
      teacher_education_doc_image: u.teacher_education_doc_image || null,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/admin/add-teacher', async (req, res) => {
  const { username, full_name, password, email, contact_no, gender, department_id, teacher_id_no } = req.body;
  if (!full_name || !username) return res.status(400).json({ error: 'username and full_name required' });
  try {
    const assignedId = (teacher_id_no && String(teacher_id_no).trim()) || await generateSequentialId('teacher');
    const u = await User.create({
      username, password: password || '123', full_name, role: 'teacher',
      department_id: department_id || null, email: email || null, contact_no: contact_no || null,
      gender: gender || null,
      teacher_id_no: assignedId,
      ...extractTeacherDetails(req.body),
    });
    res.json({ message: 'Teacher added!', id: u._id.toString(), teacher_id_no: u.teacher_id_no });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/admin/teachers/:id', async (req, res) => {
  const { full_name, email, contact_no, gender, department_id, teacher_id_no } = req.body;
  try {
    const u = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'teacher' },
      {
        full_name,
        email: email || null,
        contact_no: contact_no || null,
        gender: gender || null,
        department_id: department_id || null,
        ...(teacher_id_no ? { teacher_id_no } : {}),
        ...extractTeacherDetails(req.body),
      },
      { new: true }
    );
    if (!u) return res.status(404).json({ error: 'Teacher not found' });
    res.json({ message: 'Teacher updated!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/teacher/profile/:id', async (req, res) => {
  try {
    const u = await User.findOne({ _id: req.params.id, role: 'teacher' })
      .select('-password -teacher_education_doc_image')
      .populate('department_id', 'name');
    if (!u) return res.status(404).json({ error: 'Not found' });
    const user = u.toObject();
    user.id = u._id.toString();
    user.department_name = u.department_id?.name || null;
    user.department_id = u.department_id?._id?.toString() || null;
    user.teacher_id_no = u.teacher_id_no || null;
    user.profile_photo = u.profile_photo || null;
    delete user._id;
    res.json(user);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/admin/teachers/:id', async (req, res) => {
  try {
    await User.findOneAndDelete({ _id: req.params.id, role: 'teacher' });
    res.json({ message: 'Deleted.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── ADMIN COURSES ─────────────────────────────────────────────────────────────
app.get('/admin/courses', async (_req, res) => {
  try {
    const docs = await Course.find()
      .populate('department_id', 'name')
      .populate('teacher_id', 'full_name')
      .sort({ course_name: 1 });
    res.json(docs.map(c => ({
      id: c._id.toString(), course_name: c.course_name, course_code: c.course_code,
      credits: c.credits, section: c.section,
      department_name: c.department_id?.name || null,
      teacher_name: c.teacher_id?.full_name || null,
    })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/admin/add-course', async (req, res) => {
  const { course_name, course_code, credits, teacher_id, section, department_id, year_of_study, semester } = req.body;
  if (!course_name || !course_code) return res.status(400).json({ error: 'course_name and course_code required' });
  try {
    const c = await Course.create({
      course_name, course_code, credits: credits || 3,
      department_id: department_id || null, teacher_id: teacher_id || null,
      section: section || null,
      year_of_study: year_of_study || null, semester: semester || null,
    });
    res.json({ message: 'Course created!', id: c._id.toString() });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/admin/courses/:id', async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── ADMIN GRADES ──────────────────────────────────────────────────────────────
app.get('/admin/grades', async (_req, res) => {
  try {
    const docs = await Grade.find()
      .populate({ path: 'student_id', select: 'full_name roll_number student_id_no section department_id', populate: { path: 'department_id', select: 'name' } })
      .populate('course_id', 'course_name course_code');
    const mapped = docs.map(g => ({
      id: g._id.toString(),
      student_id: g.student_id?._id?.toString() || null,
      full_name: g.student_id?.full_name,
      student_id_no: g.student_id?.student_id_no || '—',
      roll_number: g.student_id?.roll_number,
      section: g.student_id?.section || '—',
      department_name: g.student_id?.department_id?.name || '—',
      course_name: g.course_id?.course_name,
      course_code: g.course_id?.course_code || '—',
      year_of_study: g.year_of_study, semester: g.semester,
      mid: g.mid, final: g.final, assignment: g.assignment, quiz: g.quiz,
      total: g.total, grade: g.grade, remarks: g.remarks,
    }));
    // Sort by department, then student name, then year/semester
    mapped.sort((a, b) => {
      const deptCmp = (a.department_name || '').localeCompare(b.department_name || '');
      if (deptCmp !== 0) return deptCmp;
      const nameCmp = (a.full_name || '').localeCompare(b.full_name || '');
      if (nameCmp !== 0) return nameCmp;
      if ((a.year_of_study || 0) !== (b.year_of_study || 0)) return (a.year_of_study || 0) - (b.year_of_study || 0);
      return (a.semester || 0) - (b.semester || 0);
    });
    res.json(mapped);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── ADMIN FINANCIAL ───────────────────────────────────────────────────────────
app.get('/admin/financial', async (_req, res) => {
  try {
    const docs = await Financial.find().populate('student_id', 'full_name roll_number student_id_no').sort({ created_at: -1 });
    res.json(docs.map(f => ({
      id: f._id.toString(),
      student_id: f.student_id?._id?.toString(),
      full_name: f.student_id?.full_name, roll_number: f.student_id?.roll_number,
      student_id_no: f.student_id?.student_id_no,
      amount: f.amount, type: f.type, description: f.description,
      status: f.status, due_date: f.due_date, created_at: f.created_at,
      receipt_image: f.receipt_image, receipt_submitted: f.receipt_submitted,
      payment_message: f.payment_message, semester: f.semester, year_of_study: f.year_of_study,
      is_transition_fee: f.is_transition_fee || false,
    })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/admin/financial', async (req, res) => {
  const { student_id, student_ids, amount, type, description, status, due_date, semester, year_of_study } = req.body;
  const targetIds = (Array.isArray(student_ids) && student_ids.length > 0)
    ? [...new Set(student_ids)]
    : (student_id ? [student_id] : []);
  if (targetIds.length === 0 || amount === undefined || amount === '') {
    return res.status(400).json({ error: 'At least one student and amount are required.' });
  }
  try {
    const docs = targetIds.map(sid => ({
      student_id: sid,
      amount,
      type: type || 'fee',
      description: description || null,
      status: status || 'pending',
      due_date: due_date || null,
      semester: semester || null,
      year_of_study: year_of_study || null,
    }));
    await Financial.insertMany(docs);
    res.json({ message: `Added ${docs.length} record(s).`, count: docs.length });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/admin/financial/:id', async (req, res) => {
  const { status, payment_message } = req.body;
  try {
    const existingFee = await Financial.findById(req.params.id);
    if (!existingFee) return res.status(404).json({ error: 'Financial record not found' });

    const fee = await Financial.findByIdAndUpdate(
      req.params.id,
      { status, payment_message: payment_message || null },
      { new: true }
    );

    let promotedTo = null;

    if (fee && status === 'paid' && existingFee.status !== 'paid') {
      if (fee.is_transition_fee) {
        // Transition fee generated by admin editing student: unlock enrollment once all transition fees are paid
        const remaining = await Financial.countDocuments({
          student_id: fee.student_id,
          is_transition_fee: true,
          status: { $ne: 'paid' },
        });
        if (remaining === 0) {
          await User.findByIdAndUpdate(fee.student_id, { semester_transition_pending: false });
        }
      } else if (fee.year_of_study && fee.semester) {
        // Regular semester financial record with year & semester: advance student to next semester/year and allow enrollment
        const student = await User.findById(fee.student_id).select('year_of_study semester');
        if (student) {
          const curYear = Number(student.year_of_study) || 1;
          const curSem = Number(student.semester) || 1;
          const nextYear = curSem >= 2 ? curYear + 1 : curYear;
          const nextSem = curSem >= 2 ? 1 : 2;
          await User.findByIdAndUpdate(fee.student_id, {
            year_of_study: nextYear,
            semester: nextSem,
            semester_transition_pending: false,
          });
          promotedTo = { year_of_study: nextYear, semester: nextSem };
        }
      }
    }

    res.json({ message: 'Updated.', promoted_to: promotedTo });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/student/financial/:id/receipt', async (req, res) => {
  const { receipt_image } = req.body;
  if (!receipt_image) return res.status(400).json({ error: 'receipt_image required' });
  try {
    await Financial.findByIdAndUpdate(req.params.id, { receipt_image, receipt_submitted: true });
    res.json({ message: 'Receipt submitted!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/admin/payment-status', async (_req, res) => {
  try {
    const populate = { path: 'student_id', populate: { path: 'department_id', select: 'name' } };
    const [paidDocs, unpaidDocs] = await Promise.all([
      Financial.find({ status: 'paid' }).populate(populate).sort({ year_of_study: 1, semester: 1 }),
      Financial.find({ status: { $ne: 'paid' } }).populate(populate).sort({ year_of_study: 1, semester: 1 }),
    ]);
    const fmt = f => ({
      full_name: f.student_id?.full_name, roll_number: f.student_id?.roll_number,
      student_id_no: f.student_id?.student_id_no, section: f.student_id?.section,
      department_name: f.student_id?.department_id?.name || null,
      amount: f.amount, semester: f.semester, year_of_study: f.year_of_study,
      created_at: f.created_at, due_date: f.due_date,
    });
    res.json({ paid: paidDocs.map(fmt), unpaid: unpaidDocs.map(fmt) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── NOTICES ───────────────────────────────────────────────────────────────────
app.get('/notices', async (req, res) => {
  const { audience } = req.query;
  try {
    const filter = (audience && audience !== 'all') ? { $or: [{ audience: 'all' }, { audience }] } : {};
    const docs = await Announcement.find(filter).sort({ created_at: -1 });
    res.json(docs.map(n => ({ ...n.toObject(), id: n._id.toString(), _id: undefined })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/notices', async (req, res) => {
  const { title, content, audience, posted_by } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'title and content required' });
  try {
    await Announcement.create({ title, content, audience: audience || 'all', posted_by: posted_by || null });
    res.json({ message: 'Notice posted!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/notices/:id', async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── STUDENT REGISTER ─────────────────────────────────────────────────────────
app.post('/student/register', async (req, res) => {
  const { username, full_name, password, roll_number, section, department_id, email, contact_no, gender, year_of_study, semester } = req.body;
  if (!full_name || !username || !password || !roll_number)
    return res.status(400).json({ error: 'full_name, username, password and roll_number required' });
  try {
    const studentIdNo = await generateSequentialId('student');
    const u = await User.create({
      username, password, full_name, role: 'student',
      department_id: department_id || null,
      roll_number, section: section || null,
      email: email || null, contact_no: contact_no || null,
      gender: gender || null,
      year_of_study: year_of_study || 1,
      semester: semester || 1,
      student_id_no: studentIdNo,
      ...extractStudentDetails(req.body),
    });
    res.json({ message: 'Registered successfully!', student_id_no: u.student_id_no });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: 'Username already exists.' });
    res.status(500).json({ error: err.message });
  }
});

// ── STUDENT ENROLLMENT ────────────────────────────────────────────────────────
app.get('/student/available-courses/:id', async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    const enrolled = await Enrollment.find({ student_id: req.params.id }).select('course_id');
    const enrolledIds = enrolled.map(e => e.course_id);
    // Filter by dept, year and semester to match student's current level
    const filter = {
      _id: { $nin: enrolledIds },
      department_id: student?.department_id || null,
    };
    if (student?.year_of_study) filter.year_of_study = student.year_of_study;
    if (student?.semester) filter.semester = student.semester;
    const docs = await Course.find(filter)
      .populate('department_id', 'name').populate('teacher_id', 'full_name').sort({ course_name: 1 });
    res.json(docs.map(c => ({
      id: c._id.toString(), course_name: c.course_name, course_code: c.course_code,
      credits: c.credits, section: c.section,
      year_of_study: c.year_of_study, semester: c.semester,
      department_name: c.department_id?.name || null,
      teacher_name: c.teacher_id?.full_name || null,
    })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/student/enrolled-courses/:id', async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student_id: req.params.id })
      .populate({ path: 'course_id', populate: [{ path: 'department_id', select: 'name' }, { path: 'teacher_id', select: 'full_name' }] });
    res.json(enrollments.map(e => ({
      id: e.course_id?._id?.toString(), course_name: e.course_id?.course_name,
      course_code: e.course_id?.course_code, credits: e.course_id?.credits,
      section: e.course_id?.section,
      department_name: e.course_id?.department_id?.name || null,
      teacher_name: e.course_id?.teacher_id?.full_name || null,
    })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/student/enroll', async (req, res) => {
  const { student_id, course_id } = req.body;
  try {
    await Enrollment.findOneAndUpdate({ student_id, course_id }, { student_id, course_id }, { upsert: true });
    res.json({ message: 'Enrolled!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/student/unenroll', async (req, res) => {
  const { student_id, course_id } = req.body;
  try {
    await Enrollment.findOneAndDelete({ student_id, course_id });
    res.json({ message: 'Dropped.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── STUDENT DATA ──────────────────────────────────────────────────────────────
app.get('/student/performance/:id', async (req, res) => {
  try {
    const docs = await Grade.find({ student_id: req.params.id }).populate('course_id', 'course_name course_code');
    res.json(docs.map(g => ({
      course_name: g.course_id?.course_name, course_code: g.course_id?.course_code,
      year_of_study: g.year_of_study, semester: g.semester,
      mid: g.mid, final: g.final, assignment: g.assignment, quiz: g.quiz,
      total: g.total, grade: g.grade, remarks: g.remarks,
    })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/student/attendance/:id', async (req, res) => {
  try {
    const agg = await Attendance.aggregate([
      { $match: { student_id: new mongoose.Types.ObjectId(req.params.id) } },
      { $group: {
        _id: '$course_id',
        total: { $sum: 1 },
        present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } }
      }},
    ]);
    const result = await Promise.all(agg.map(async a => {
      const course = await Course.findById(a._id).select('course_name');
      const pct = a.total > 0 ? Math.round(a.present / a.total * 100 * 10) / 10 : 0;
      return { course_name: course?.course_name, total: a.total, present: a.present, percentage: pct };
    }));
    res.json(result);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/student/assignments/:id', async (req, res) => {
  try {
    const studentObjId = new mongoose.Types.ObjectId(req.params.id);

    const enrollments = await Enrollment.find({ student_id: studentObjId }).select('course_id');
    const courseIds = enrollments.map(e => e.course_id.toString());

    if (courseIds.length === 0) return res.json([]);

    // Convert to ObjectIds for proper query — exclude file_data to keep docs small
    const courseObjIds = courseIds.map(id => new mongoose.Types.ObjectId(id));
    const assignments = await Assignment.find(
      { course_id: { $in: courseObjIds } },
      { file_data: 0 }  // exclude large base64 field
    ).populate('course_id', 'course_name');

    const result = await Promise.all(assignments.map(async a => {
      const sub = await Submission.findOne(
        { assignment_id: a._id, student_id: studentObjId },
        { file_name: 1 }
      );
      return {
        id: a._id.toString(),
        title: a.title,
        description: a.description,
        due_date: a.due_date,
        course_name: a.course_id?.course_name,
        file_name: a.file_name || null,
        has_file: !!a.file_name,
        submitted: sub ? 1 : 0,
        submission_file_name: sub?.file_name || null,
      };
    }));

    res.json(result);
  } catch (err) {
    console.error('student assignments error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post('/student/submit-assignment', async (req, res) => {
  const { assignment_id, student_id, file_data, file_name } = req.body;
  if (!file_data) return res.status(400).json({ error: 'Please attach a file before submitting.' });
  try {
    await Submission.findOneAndUpdate(
      { assignment_id: new mongoose.Types.ObjectId(assignment_id), student_id: new mongoose.Types.ObjectId(student_id) },
      { assignment_id, student_id, file_data: file_data || null, file_name: file_name || null, submitted_at: new Date() },
      { upsert: true }
    );
    res.json({ message: 'Submitted!' });
  } catch (err) {
    console.error('submit assignment error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get('/student/financial/:id', async (req, res) => {
  try {
    const docs = await Financial.find({ student_id: req.params.id }).sort({ created_at: -1 });
    res.json(docs.map(f => ({
      id: f._id.toString(), student_id: f.student_id?.toString(),
      amount: f.amount, type: f.type, description: f.description,
      status: f.status, due_date: f.due_date, created_at: f.created_at,
      receipt_submitted: f.receipt_submitted, payment_message: f.payment_message,
      receipt_image: f.receipt_image || null,
      is_transition_fee: f.is_transition_fee || false,
      semester: f.semester, year_of_study: f.year_of_study,
    })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Fetch latest student profile (so frontend can refresh localStorage after admin changes semester)
app.get('/student/profile/:id', async (req, res) => {
  try {
    const u = await User.findById(req.params.id).populate('department_id', 'name');
    if (!u) return res.status(404).json({ error: 'Not found' });
    const user = u.toObject();
    user.id = u._id.toString();
    user.department_name = u.department_id?.name || null;
    user.department_id   = u.department_id?._id?.toString() || null;
    user.semester_transition_pending = u.semester_transition_pending || false;
    user.profile_photo = u.profile_photo || null;
    delete user._id;
    res.json(user);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get or update user profile photo (used by student/teacher Profile tab & admin User Profiles)
app.get('/users/:id/profile-photo', async (req, res) => {
  try {
    const u = await User.findById(req.params.id).select('profile_photo');
    if (!u) return res.status(404).json({ error: 'User not found' });
    res.json({ profile_photo: u.profile_photo || null });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/users/:id/profile-photo', async (req, res) => {
  const { profile_photo } = req.body;
  try {
    const u = await User.findByIdAndUpdate(
      req.params.id,
      { profile_photo: profile_photo || null },
      { new: true }
    ).select('profile_photo');
    if (!u) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'Profile photo updated.', profile_photo: u.profile_photo || null });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Check if student can enroll in courses (no blocking transition fee)
app.get('/student/enrollment-eligibility/:id', async (req, res) => {
  try {
    const student = await User.findById(req.params.id).select('semester_transition_pending year_of_study semester');
    if (!student) return res.status(404).json({ error: 'Student not found' });

    if (!student.semester_transition_pending) {
      return res.json({ can_enroll: true, blocking_fee: null });
    }

    // Find the blocking unpaid transition fee
    const blockingFee = await Financial.findOne({
      student_id: req.params.id,
      is_transition_fee: true,
      status: { $ne: 'paid' },
    }).sort({ created_at: -1 });

    res.json({
      can_enroll: false,
      blocking_fee: blockingFee ? {
        id: blockingFee._id.toString(),
        amount: blockingFee.amount,
        description: blockingFee.description,
        semester: blockingFee.semester,
        year_of_study: blockingFee.year_of_study,
        receipt_submitted: blockingFee.receipt_submitted,
        status: blockingFee.status,
      } : null,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── TEACHER ROUTES ────────────────────────────────────────────────────────────
app.get('/teacher/courses/:id', async (req, res) => {
  try {
    const docs = await Course.find({ teacher_id: req.params.id }).populate('department_id', 'name');
    res.json(docs.map(c => ({
      id: c._id.toString(), course_name: c.course_name, course_code: c.course_code,
      credits: c.credits, section: c.section, department_name: c.department_id?.name || null,
      year_of_study: c.year_of_study || null, semester: c.semester || null,
    })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/teacher/students/:courseId', async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ course_id: req.params.courseId }).populate('student_id', 'full_name roll_number section');
    res.json(enrollments.map(e => ({
      id: e.student_id?._id?.toString(), full_name: e.student_id?.full_name,
      roll_number: e.student_id?.roll_number, section: e.student_id?.section,
    })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/teacher/attendance', async (req, res) => {
  const { records, course_id, date, marked_by } = req.body;
  if (!records || !course_id || !date) return res.status(400).json({ error: 'records, course_id, date required' });
  try {
    for (const r of records) {
      await Attendance.findOneAndUpdate(
        { student_id: r.student_id, course_id, date },
        { student_id: r.student_id, course_id, date, status: r.status || 'present', marked_by: marked_by || null },
        { upsert: true }
      );
    }
    res.json({ message: 'Attendance saved!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/teacher/attendance-summary/:courseId', async (req, res) => {
  try {
    const agg = await Attendance.aggregate([
      { $match: { course_id: new mongoose.Types.ObjectId(req.params.courseId) } },
      { $group: {
        _id: '$student_id',
        total: { $sum: 1 },
        present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } }
      }}
    ]);
    const result = await Promise.all(agg.map(async a => {
      const u = await User.findById(a._id).select('full_name roll_number');
      const pct = a.total > 0 ? Math.round(a.present / a.total * 100 * 10) / 10 : 0;
      return { full_name: u?.full_name, roll_number: u?.roll_number, total: a.total, present: a.present, percentage: pct };
    }));
    res.json(result);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

function parseNullableNumber(val) {
  if (val === '' || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

function calculateLetterGrade(total) {
  if (total === null || total === undefined || Number.isNaN(total)) return null;
  if (total > 90) return 'A+';
  if (total >= 85) return 'A';
  if (total >= 80) return 'A-';
  if (total >= 75) return 'B+';
  if (total >= 70) return 'B';
  if (total >= 65) return 'B-';
  if (total >= 60) return 'C+';
  if (total >= 55) return 'C';
  if (total >= 50) return 'C-';
  if (total >= 45) return 'D';
  if (total >= 40) return 'Fx';
  return 'F';
}

app.post('/teacher/grades', async (req, res) => {
  const { student_id, course_id, mid, final, assignment, quiz, total, grade, remarks, year_of_study, semester } = req.body;
  try {
    const midNum = parseNullableNumber(mid);
    const finalNum = parseNullableNumber(final);
    const assignNum = parseNullableNumber(assignment);
    const quizNum = parseNullableNumber(quiz);
    const parts = [midNum, finalNum, assignNum, quizNum].filter(v => v !== null);
    const explicitTotal = parseNullableNumber(total);
    const computedTotal = parts.length > 0
      ? Math.round(parts.reduce((sum, n) => sum + n, 0) * 100) / 100
      : explicitTotal;
    const finalTotal = explicitTotal !== null ? explicitTotal : computedTotal;
    const finalGrade = (grade && String(grade).trim()) || calculateLetterGrade(finalTotal);

    await Grade.findOneAndUpdate(
      { student_id, course_id, year_of_study: year_of_study || null, semester: semester || null },
      {
        student_id,
        course_id,
        mid: midNum,
        final: finalNum,
        assignment: assignNum,
        quiz: quizNum,
        total: finalTotal,
        grade: finalGrade,
        remarks: remarks || null,
        year_of_study: year_of_study || null,
        semester: semester || null,
        updated_at: new Date(),
      },
      { upsert: true }
    );
    res.json({ message: 'Grade saved!', total: finalTotal, grade: finalGrade });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/teacher/grades/:courseId', async (req, res) => {
  try {
    const docs = await Grade.find({ course_id: req.params.courseId }).populate('student_id', 'full_name roll_number');
    res.json(docs.map(g => ({
      student_id: g.student_id?._id?.toString(),
      full_name: g.student_id?.full_name, roll_number: g.student_id?.roll_number,
      mid: g.mid, final: g.final, assignment: g.assignment, quiz: g.quiz,
      total: g.total, grade: g.grade, remarks: g.remarks,
      year_of_study: g.year_of_study, semester: g.semester,
    })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/teacher/assignments', async (req, res) => {
  const { title, description, course_id, teacher_id, due_date, file_data, file_name } = req.body;
  if (!title || !course_id || !teacher_id) return res.status(400).json({ error: 'title, course_id, teacher_id required' });
  try {
    const a = await Assignment.create({
      title,
      description: description || null,
      course_id: new mongoose.Types.ObjectId(course_id),
      teacher_id: new mongoose.Types.ObjectId(teacher_id),
      due_date: due_date || null,
      file_data: file_data || null,
      file_name: file_name || null
    });
    res.json({ message: 'Assignment created!', id: a._id.toString() });
  } catch (err) {
    console.error('Create assignment error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/teacher/assignments/:id', async (req, res) => {
  try {
    await Assignment.findByIdAndDelete(req.params.id);
    await Submission.deleteMany({ assignment_id: req.params.id });
    res.json({ message: 'Assignment deleted.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/teacher/assignments/:courseId', async (req, res) => {
  try {
    const courseObjId = new mongoose.Types.ObjectId(req.params.courseId);
    // Exclude file_data from list to avoid large payload
    const docs = await Assignment.find({ course_id: courseObjId }, { file_data: 0 });
    const result = await Promise.all(docs.map(async a => {
      const count = await Submission.countDocuments({ assignment_id: a._id });
      return {
        id: a._id.toString(), title: a.title, description: a.description,
        due_date: a.due_date, file_name: a.file_name || null,
        has_file: !!a.file_name, submission_count: count
      };
    }));
    res.json(result);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Separate endpoint to download assignment file
app.get('/assignments/:id/file', async (req, res) => {
  try {
    const a = await Assignment.findById(req.params.id).select('file_data file_name');
    if (!a || !a.file_data) return res.status(404).json({ error: 'No file found' });
    res.json({ file_data: a.file_data, file_name: a.file_name });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get all submissions for an assignment (teacher view)
app.get('/assignments/:id/submissions', async (req, res) => {
  try {
    const subs = await Submission.find(
      { assignment_id: new mongoose.Types.ObjectId(req.params.id) },
      { file_data: 0 }  // exclude large base64 from list
    ).populate('student_id', 'full_name roll_number');
    res.json(subs.map(s => ({
      id: s._id.toString(),
      student_name: s.student_id?.full_name,
      roll_number: s.student_id?.roll_number,
      submitted_at: s.submitted_at,
      file_name: s.file_name || null,
      has_file: !!s.file_name,
    })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Download a student submission file
app.get('/submissions/:id/file', async (req, res) => {
  try {
    const s = await Submission.findById(req.params.id).select('file_data file_name');
    if (!s || !s.file_data) return res.status(404).json({ error: 'No file found' });
    res.json({ file_data: s.file_data, file_name: s.file_name });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/teacher/stats/:id', async (req, res) => {
  try {
    const courses = await Course.countDocuments({ teacher_id: req.params.id });
    const today = new Date().toISOString().split('T')[0];
    const teacherCourses = await Course.find({ teacher_id: req.params.id }).select('_id');
    const courseIds = teacherCourses.map(c => c._id);
    const [present, total] = await Promise.all([
      Attendance.countDocuments({ course_id: { $in: courseIds }, date: today, status: 'present' }),
      Attendance.countDocuments({ course_id: { $in: courseIds }, date: today }),
    ]);
    const assignments = await Assignment.countDocuments({ teacher_id: req.params.id });
    const assignmentDocs = await Assignment.find({ teacher_id: req.params.id }).select('_id');
    const submissions = await Submission.countDocuments({ assignment_id: { $in: assignmentDocs.map(a => a._id) } });
    res.json({
      courses,
      attendancePct: total > 0 ? Math.round(present / total * 100) : 0,
      submissionPct: assignments > 0 ? Math.round(submissions / assignments * 100) : 0,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── SYSTEM SETTINGS ───────────────────────────────────────────────────────────
app.get('/admin/settings', async (_req, res) => {
  try {
    const docs = await SystemSetting.find().sort({ _id: 1 });
    res.json(docs.map(s => ({ ...s.toObject(), id: s._id.toString(), _id: undefined })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/admin/settings/:key', async (req, res) => {
  const { value } = req.body;
  try {
    await SystemSetting.findOneAndUpdate({ setting_key: req.params.key }, { setting_value: value ? 1 : 0 });
    res.json({ message: 'Setting updated.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/settings/:key', async (req, res) => {
  try {
    const s = await SystemSetting.findOne({ setting_key: req.params.key });
    if (!s) return res.json({ enabled: true });
    res.json({ enabled: s.setting_value === 1 });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── STUDENT REPORTS ───────────────────────────────────────────────────────────
app.post('/student/report', async (req, res) => {
  const { student_id, student_name, roll_number, category, subject, message } = req.body;
  if (!subject || !message) return res.status(400).json({ error: 'Subject and message are required.' });
  try {
    await StudentReport.create({ student_id: student_id || null, student_name: student_name || null, roll_number: roll_number || null, category: category || 'General', subject, message });
    res.json({ message: 'Report submitted successfully!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/admin/reports', async (_req, res) => {
  try {
    const docs = await StudentReport.find().sort({ created_at: -1 });
    res.json(docs.map(r => ({ ...r.toObject(), id: r._id.toString(), _id: undefined })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/admin/reports/:id/read', async (req, res) => {
  try {
    await StudentReport.findByIdAndUpdate(req.params.id, { status: 'read' });
    res.json({ message: 'Marked as read.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/admin/reports/:id', async (req, res) => {
  try {
    await StudentReport.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── EVALUATION ROUTES ─────────────────────────────────────────────────────────

// Get teachers for a student to evaluate (enrolled courses with teachers)
app.get('/student/evaluation-teachers/:studentId', async (req, res) => {
  try {
    const studentObjId = new mongoose.Types.ObjectId(req.params.studentId);
    const enrollments = await Enrollment.find({ student_id: studentObjId })
      .populate({ path: 'course_id', populate: { path: 'teacher_id', select: 'full_name' } });

    const result = [];
    for (const e of enrollments) {
      const course = e.course_id;
      if (!course || !course.teacher_id) continue;
      // Check if already evaluated
      const existing = await Evaluation.findOne({
        student_id: studentObjId,
        teacher_id: course.teacher_id._id,
        course_id: course._id,
      });
      result.push({
        course_id: course._id.toString(),
        course_name: course.course_name,
        teacher_id: course.teacher_id._id.toString(),
        teacher_name: course.teacher_id.full_name,
        already_evaluated: !!existing,
      });
    }
    res.json(result);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Submit evaluation
app.post('/student/evaluation', async (req, res) => {
  const { student_id, teacher_id, course_id, teaching_quality, communication, punctuality, course_content, overall, comments } = req.body;
  if (!student_id || !teacher_id || !course_id) return res.status(400).json({ error: 'student_id, teacher_id, course_id required' });
  try {
    await Evaluation.findOneAndUpdate(
      { student_id, teacher_id, course_id },
      { student_id, teacher_id, course_id, teaching_quality, communication, punctuality, course_content, overall, comments: comments || '', created_at: new Date() },
      { upsert: true }
    );
    res.json({ message: 'Evaluation submitted!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Admin: get all evaluations
app.get('/admin/evaluations', async (_req, res) => {
  try {
    const docs = await Evaluation.find()
      .populate('student_id', 'full_name roll_number')
      .populate('teacher_id', 'full_name')
      .populate('course_id', 'course_name course_code');
    res.json(docs.map(e => ({
      id: e._id.toString(),
      student_name: e.student_id?.full_name,
      roll_number: e.student_id?.roll_number,
      teacher_name: e.teacher_id?.full_name,
      course_name: e.course_id?.course_name,
      course_code: e.course_id?.course_code,
      teaching_quality: e.teaching_quality,
      communication: e.communication,
      punctuality: e.punctuality,
      course_content: e.course_content,
      overall: e.overall,
      comments: e.comments,
      created_at: e.created_at,
    })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── SERVE FRONTEND IN PRODUCTION ──────────────────────────────────────────────
const distPath = resolve(__dirname, '../dist');
const indexHtmlPath = resolve(distPath, 'index.html');
if (existsSync(indexHtmlPath)) {
  app.use(express.static(distPath));
  app.get('/{*path}', (req, res, next) => {
    if (/\.[a-zA-Z0-9]+$/.test(req.path) || !req.accepts('html')) {
      return next();
    }
    res.sendFile(indexHtmlPath);
  });
}
