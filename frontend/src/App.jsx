
import { useEffect, useState } from "react";
import {
  GraduationCap,
  Users,
  BookOpen,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  LayoutDashboard,
  RefreshCw,
  ClipboardList,
  BarChart3,
  TrendingUp,
  Award,
  CheckCircle2,
} from "lucide-react";
import "./App.css";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5001"}/api`;

const emptyStudent = {
  name: "",
  usn: "",
  email: "",
  department: "CSE",
  semester: 5,
};

const emptyCourse = {
  courseCode: "",
  courseName: "",
  department: "CSE",
  credits: 4,
};

const emptyEnrollment = {
  studentId: "",
  courseId: "",
  academicYear: "2026-2027",
  marks: "",
};

const emptyReports = {
  summary: {
    totalStudents: 0,
    totalCourses: 0,
    totalEnrollments: 0,
    markedEnrollments: 0,
    ungradedEnrollments: 0,
    averageMarks: null,
    highestMarks: null,
    lowestMarks: null,
    passedCount: 0,
    failedCount: 0,
    passPercentage: null,
    failPercentage: null,
    passMark: 40,
  },
  gradeDistribution: [],
  topStudents: [],
  courseAnalytics: [],
  departmentAnalytics: [],
  recentEnrollments: [],
};

function App() {
  const [page, setPage] = useState("dashboard");

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [reports, setReports] = useState(emptyReports);

  const [studentSearch, setStudentSearch] = useState("");
  const [courseSearch, setCourseSearch] = useState("");
  const [enrollmentSearch, setEnrollmentSearch] = useState("");

  const [studentForm, setStudentForm] = useState(emptyStudent);
  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [enrollmentForm, setEnrollmentForm] = useState(emptyEnrollment);

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function request(url, options = {}) {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Request failed.");
    }

    return data;
  }

  async function loadStudents() {
    const data = await request(`${API}/students`);
    setStudents(data);
  }

  async function loadCourses() {
    const data = await request(`${API}/courses`);
    setCourses(data);
  }

  async function loadEnrollments() {
    const data = await request(`${API}/enrollments`);
    setEnrollments(data);
  }

  async function loadReports() {
    const data = await request(`${API}/reports/summary`);
    setReports(data);
  }

  async function loadAll() {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        loadStudents(),
        loadCourses(),
        loadEnrollments(),
        loadReports(),
      ]);

      const failed = results.find((result) => result.status === "rejected");

      if (failed) {
        throw failed.reason;
      }
    } catch (err) {
      setError(
        `${err.message} Make sure MongoDB and the backend are running on port 5001.`
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function clearNotifications() {
    setError("");
    setMessage("");
  }

  function navigate(nextPage) {
    setPage(nextPage);
    clearNotifications();
  }

  function openAddStudent() {
    setEditingId(null);
    setStudentForm(emptyStudent);
    setShowForm(true);
    clearNotifications();
  }

  function openEditStudent(student) {
    setEditingId(student._id);
    setStudentForm({
      name: student.name,
      usn: student.usn,
      email: student.email,
      department: student.department,
      semester: student.semester,
    });
    setShowForm(true);
    clearNotifications();
  }

  function openAddCourse() {
    setEditingId(null);
    setCourseForm(emptyCourse);
    setShowForm(true);
    clearNotifications();
  }

  function openEditCourse(course) {
    setEditingId(course._id);
    setCourseForm({
      courseCode: course.courseCode,
      courseName: course.courseName,
      department: course.department,
      credits: course.credits,
    });
    setShowForm(true);
    clearNotifications();
  }

  function openAddEnrollment() {
    setEditingId(null);
    setEnrollmentForm(emptyEnrollment);
    setShowForm(true);
    clearNotifications();
  }

  function openEditEnrollment(enrollment) {
    setEditingId(enrollment._id);
    setEnrollmentForm({
      studentId: enrollment.studentId?._id || "",
      courseId: enrollment.courseId?._id || "",
      academicYear: enrollment.academicYear,
      marks: enrollment.marks ?? "",
    });
    setShowForm(true);
    clearNotifications();
  }

  async function handleStudentSubmit(event) {
    event.preventDefault();
    clearNotifications();

    try {
      const url = editingId
        ? `${API}/students/${editingId}`
        : `${API}/students`;

      await request(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...studentForm,
          semester: Number(studentForm.semester),
        }),
      });

      setShowForm(false);
      setMessage(
        editingId
          ? "Student updated successfully."
          : "Student added successfully."
      );

      await Promise.all([loadStudents(), loadReports()]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCourseSubmit(event) {
    event.preventDefault();
    clearNotifications();

    try {
      const url = editingId
        ? `${API}/courses/${editingId}`
        : `${API}/courses`;

      await request(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...courseForm,
          credits: Number(courseForm.credits),
        }),
      });

      setShowForm(false);
      setMessage(
        editingId
          ? "Course updated successfully."
          : "Course added successfully."
      );

      await Promise.all([loadCourses(), loadReports()]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleEnrollmentSubmit(event) {
    event.preventDefault();
    clearNotifications();

    try {
      const url = editingId
        ? `${API}/enrollments/${editingId}`
        : `${API}/enrollments`;

      const payload = {
        ...enrollmentForm,
        marks:
          enrollmentForm.marks === ""
            ? null
            : Number(enrollmentForm.marks),
      };

      await request(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setShowForm(false);
      setMessage(
        editingId
          ? "Enrollment updated successfully."
          : "Student enrolled successfully."
      );

      await Promise.all([loadEnrollments(), loadReports()]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(type, item) {
    let label;

    if (type === "students") {
      label = item.name;
    } else if (type === "courses") {
      label = item.courseName;
    } else {
      label = `${item.studentId?.name || "student"} — ${
        item.courseId?.courseName || "course"
      }`;
    }

    if (!window.confirm(`Are you sure you want to delete ${label}?`)) {
      return;
    }

    clearNotifications();

    try {
      await request(`${API}/${type}/${item._id}`, {
        method: "DELETE",
      });

      const labels = {
        students: "Student",
        courses: "Course",
        enrollments: "Enrollment",
      };

      setMessage(`${labels[type]} deleted successfully.`);

      if (type === "students") {
        await Promise.all([loadStudents(), loadReports()]);
      } else if (type === "courses") {
        await Promise.all([loadCourses(), loadReports()]);
      } else {
        await Promise.all([loadEnrollments(), loadReports()]);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredStudents = students.filter((student) => {
    const query = studentSearch.toLowerCase();

    return (
      student.name.toLowerCase().includes(query) ||
      student.usn.toLowerCase().includes(query) ||
      student.department.toLowerCase().includes(query)
    );
  });

  const filteredCourses = courses.filter((course) => {
    const query = courseSearch.toLowerCase();

    return (
      course.courseName.toLowerCase().includes(query) ||
      course.courseCode.toLowerCase().includes(query) ||
      course.department.toLowerCase().includes(query)
    );
  });

  const filteredEnrollments = enrollments.filter((enrollment) => {
    const query = enrollmentSearch.toLowerCase();

    return (
      (enrollment.studentId?.name || "").toLowerCase().includes(query) ||
      (enrollment.studentId?.usn || "").toLowerCase().includes(query) ||
      (enrollment.courseId?.courseName || "").toLowerCase().includes(query) ||
      (enrollment.courseId?.courseCode || "").toLowerCase().includes(query) ||
      (enrollment.academicYear || "").toLowerCase().includes(query)
    );
  });

  const summary = reports.summary || emptyReports.summary;

  const pageTitles = {
    dashboard: "Dashboard",
    students: "Student Management",
    courses: "Course Management",
    enrollments: "Course Enrollments",
    reports: "Reports & Analytics",
  };

  const pageDescriptions = {
    dashboard: "View your academic records at a glance.",
    students: "Manage registered student information.",
    courses: "Manage available academic courses.",
    enrollments: "Register students for courses and manage marks.",
    reports: "Explore academic performance and enrollment statistics.",
  };

  const reportMaxEnrollments = Math.max(
    1,
    ...(reports.courseAnalytics || []).map((course) => course.enrollmentCount)
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={27} />
          </div>
          <div>
            <h2>CampusHub</h2>
            <p>Management Portal</p>
          </div>
        </div>

        <p className="nav-label">MAIN MENU</p>

        <button
          className={`nav-item ${page === "dashboard" ? "active" : ""}`}
          onClick={() => navigate("dashboard")}
        >
          <LayoutDashboard size={19} />
          Dashboard
        </button>

        <button
          className={`nav-item ${page === "students" ? "active" : ""}`}
          onClick={() => navigate("students")}
        >
          <Users size={19} />
          Students
        </button>

        <button
          className={`nav-item ${page === "courses" ? "active" : ""}`}
          onClick={() => navigate("courses")}
        >
          <BookOpen size={19} />
          Courses
        </button>

        <button
          className={`nav-item ${page === "enrollments" ? "active" : ""}`}
          onClick={() => navigate("enrollments")}
        >
          <ClipboardList size={19} />
          Enrollments
        </button>

        <button
          className={`nav-item ${page === "reports" ? "active" : ""}`}
          onClick={() => navigate("reports")}
        >
          <BarChart3 size={19} />
          Reports & Analytics
        </button>

        <div className="sidebar-note">
          <GraduationCap size={22} />
          <p>Student & Course Management System</p>
          <span>MongoDB powered</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">CampusHub / {pageTitles[page]}</p>
            <h1>{pageTitles[page]}</h1>
            <p className="subtitle">{pageDescriptions[page]}</p>
          </div>

          {page !== "dashboard" && page !== "reports" && (
            <button
              className="primary-btn"
              onClick={
                page === "students"
                  ? openAddStudent
                  : page === "courses"
                  ? openAddCourse
                  : openAddEnrollment
              }
            >
              <Plus size={18} />
              Add{" "}
              {page === "students"
                ? "Student"
                : page === "courses"
                ? "Course"
                : "Enrollment"}
            </button>
          )}
        </header>

        {error && <div className="alert error">{error}</div>}
        {message && <div className="alert success">{message}</div>}

        {loading ? (
          <section className="table-card">
            <p className="empty-state">Loading data...</p>
          </section>
        ) : (
          <>
            {page === "dashboard" && (
              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon purple">
                    <Users size={22} />
                  </div>
                  <p>Total Students</p>
                  <h2>{students.length}</h2>
                  <span>Registered students</span>
                </div>

                <div className="stat-card">
                  <div className="stat-icon blue">
                    <BookOpen size={22} />
                  </div>
                  <p>Total Courses</p>
                  <h2>{courses.length}</h2>
                  <span>Available courses</span>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green">
                    <ClipboardList size={22} />
                  </div>
                  <p>Total Enrollments</p>
                  <h2>{enrollments.length}</h2>
                  <span>Student-course registrations</span>
                </div>

                <section className="table-card dashboard-card">
                  <div className="table-heading">
                    <div>
                      <h2>Welcome to CampusHub</h2>
                      <p>Choose a module to manage your records.</p>
                    </div>
                  </div>
                  <div className="dashboard-links">
                    <button onClick={() => navigate("students")}>
                      <Users size={22} />
                      Manage Students
                    </button>
                    <button onClick={() => navigate("courses")}>
                      <BookOpen size={22} />
                      Manage Courses
                    </button>
                    <button onClick={() => navigate("enrollments")}>
                      <ClipboardList size={22} />
                      Manage Enrollments
                    </button>
                    <button onClick={() => navigate("reports")}>
                      <BarChart3 size={22} />
                      View Reports
                    </button>
                  </div>
                </section>
              </section>
            )}

            {page === "students" && (
              <section className="table-card">
                <div className="table-heading">
                  <div>
                    <h2>All Students</h2>
                    <p>View and manage student information.</p>
                  </div>
                  <button
                    className="refresh-btn"
                    onClick={loadAll}
                    title="Refresh data"
                  >
                    <RefreshCw size={17} />
                  </button>
                </div>

                <div className="toolbar">
                  <div className="search-box">
                    <Search size={18} />
                    <input
                      placeholder="Search by name, USN or department..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                    />
                  </div>
                  <span className="result-count">
                    {filteredStudents.length} records
                  </span>
                </div>

                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>STUDENT</th>
                        <th>USN</th>
                        <th>DEPARTMENT</th>
                        <th>SEMESTER</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((student) => (
                        <tr key={student._id}>
                          <td>
                            <div className="student-cell">
                              <div className="avatar">
                                {student.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <strong>{student.name}</strong>
                                <span>{student.email}</span>
                              </div>
                            </div>
                          </td>
                          <td>{student.usn}</td>
                          <td>
                            <span className="department-tag">
                              {student.department}
                            </span>
                          </td>
                          <td>Semester {student.semester}</td>
                          <td>
                            <div className="actions">
                              <button
                                className="icon-btn edit"
                                onClick={() => openEditStudent(student)}
                                title="Edit student"
                              >
                                <Pencil size={17} />
                              </button>
                              <button
                                className="icon-btn delete"
                                onClick={() => handleDelete("students", student)}
                                title="Delete student"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredStudents.length === 0 && (
                    <p className="empty-state">No students found.</p>
                  )}
                </div>
              </section>
            )}

            {page === "courses" && (
              <section className="table-card">
                <div className="table-heading">
                  <div>
                    <h2>All Courses</h2>
                    <p>View and manage available courses.</p>
                  </div>
                  <button
                    className="refresh-btn"
                    onClick={loadAll}
                    title="Refresh data"
                  >
                    <RefreshCw size={17} />
                  </button>
                </div>

                <div className="toolbar">
                  <div className="search-box">
                    <Search size={18} />
                    <input
                      placeholder="Search by course name, code or department..."
                      value={courseSearch}
                      onChange={(e) => setCourseSearch(e.target.value)}
                    />
                  </div>
                  <span className="result-count">
                    {filteredCourses.length} courses
                  </span>
                </div>

                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>COURSE CODE</th>
                        <th>COURSE NAME</th>
                        <th>DEPARTMENT</th>
                        <th>CREDITS</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCourses.map((course) => (
                        <tr key={course._id}>
                          <td>
                            <strong>{course.courseCode}</strong>
                          </td>
                          <td>{course.courseName}</td>
                          <td>
                            <span className="department-tag">
                              {course.department}
                            </span>
                          </td>
                          <td>{course.credits}</td>
                          <td>
                            <div className="actions">
                              <button
                                className="icon-btn edit"
                                onClick={() => openEditCourse(course)}
                                title="Edit course"
                              >
                                <Pencil size={17} />
                              </button>
                              <button
                                className="icon-btn delete"
                                onClick={() => handleDelete("courses", course)}
                                title="Delete course"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredCourses.length === 0 && (
                    <p className="empty-state">No courses found.</p>
                  )}
                </div>
              </section>
            )}

            {page === "enrollments" && (
              <section className="table-card">
                <div className="table-heading">
                  <div>
                    <h2>All Enrollments</h2>
                    <p>View registrations, academic years, and marks.</p>
                  </div>
                  <button
                    className="refresh-btn"
                    onClick={loadAll}
                    title="Refresh data"
                  >
                    <RefreshCw size={17} />
                  </button>
                </div>

                <div className="toolbar">
                  <div className="search-box">
                    <Search size={18} />
                    <input
                      placeholder="Search student, USN, course or year..."
                      value={enrollmentSearch}
                      onChange={(e) => setEnrollmentSearch(e.target.value)}
                    />
                  </div>
                  <span className="result-count">
                    {filteredEnrollments.length} enrollments
                  </span>
                </div>

                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>STUDENT</th>
                        <th>USN</th>
                        <th>COURSE</th>
                        <th>ACADEMIC YEAR</th>
                        <th>MARKS</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEnrollments.map((enrollment) => (
                        <tr key={enrollment._id}>
                          <td>
                            <strong>
                              {enrollment.studentId?.name || "Student unavailable"}
                            </strong>
                          </td>
                          <td>{enrollment.studentId?.usn || "—"}</td>
                          <td>
                            <div className="course-cell">
                              <strong>
                                {enrollment.courseId?.courseCode || "—"}
                              </strong>
                              <span>
                                {enrollment.courseId?.courseName ||
                                  "Course unavailable"}
                              </span>
                            </div>
                          </td>
                          <td>{enrollment.academicYear}</td>
                          <td>
                            <span className="marks-tag">
                              {enrollment.marks ?? "Not entered"}
                            </span>
                          </td>
                          <td>
                            <div className="actions">
                              <button
                                className="icon-btn edit"
                                onClick={() => openEditEnrollment(enrollment)}
                                title="Edit enrollment"
                              >
                                <Pencil size={17} />
                              </button>
                              <button
                                className="icon-btn delete"
                                onClick={() =>
                                  handleDelete("enrollments", enrollment)
                                }
                                title="Delete enrollment"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {filteredEnrollments.length === 0 && (
                    <p className="empty-state">
                      No enrollments found. Add an enrollment to get started.
                    </p>
                  )}
                </div>
              </section>
            )}

            {page === "reports" && (
              <div className="reports-page">
                <div className="reports-toolbar">
                  <div>
                    <h2>Academic overview</h2>
                    <p>Live statistics generated from your MongoDB records.</p>
                  </div>
                  <button
                    className="secondary-btn"
                    onClick={loadAll}
                    disabled={loading}
                  >
                    <RefreshCw size={16} />
                    Refresh reports
                  </button>
                </div>

                <section className="analytics-stats">
                  <div className="analytics-card">
                    <div className="analytics-card-top">
                      <span className="analytics-icon purple">
                        <Users size={21} />
                      </span>
                      <span className="analytics-label">Students</span>
                    </div>
                    <h2>{summary.totalStudents}</h2>
                    <p>Registered students</p>
                  </div>

                  <div className="analytics-card">
                    <div className="analytics-card-top">
                      <span className="analytics-icon blue">
                        <BookOpen size={21} />
                      </span>
                      <span className="analytics-label">Courses</span>
                    </div>
                    <h2>{summary.totalCourses}</h2>
                    <p>Available courses</p>
                  </div>

                  <div className="analytics-card">
                    <div className="analytics-card-top">
                      <span className="analytics-icon green">
                        <ClipboardList size={21} />
                      </span>
                      <span className="analytics-label">Enrollments</span>
                    </div>
                    <h2>{summary.totalEnrollments}</h2>
                    <p>Course registrations</p>
                  </div>

                  <div className="analytics-card">
                    <div className="analytics-card-top">
                      <span className="analytics-icon orange">
                        <TrendingUp size={21} />
                      </span>
                      <span className="analytics-label">Average marks</span>
                    </div>
                    <h2>
                      {summary.averageMarks == null
                        ? "—"
                        : `${summary.averageMarks}%`}
                    </h2>
                    <p>{summary.markedEnrollments} graded enrollments</p>
                  </div>
                </section>

                <section className="performance-grid">
                  <div className="table-card report-panel">
                    <div className="table-heading">
                      <div>
                        <h2>Marks performance</h2>
                        <p>Statistics for enrollments with recorded marks.</p>
                      </div>
                      <span className="report-panel-icon">
                        <Award size={20} />
                      </span>
                    </div>

                    <div className="performance-metrics">
                      <div className="performance-metric">
                        <span>Highest marks</span>
                        <strong className="metric-green">
                          {summary.highestMarks ?? "—"}
                        </strong>
                      </div>
                      <div className="performance-metric">
                        <span>Lowest marks</span>
                        <strong className="metric-orange">
                          {summary.lowestMarks ?? "—"}
                        </strong>
                      </div>
                      <div className="performance-metric">
                        <span>Students passed</span>
                        <strong>{summary.passedCount}</strong>
                      </div>
                      <div className="performance-metric">
                        <span>Pass percentage</span>
                        <strong>
                          {summary.passPercentage == null
                            ? "—"
                            : `${summary.passPercentage}%`}
                        </strong>
                      </div>
                    </div>

                    <div className="pass-note">
                      <CheckCircle2 size={17} />
                      <span>
                        Pass mark: {summary.passMark}/100. Only enrollments
                        with recorded marks are included in performance
                        calculations.
                      </span>
                    </div>
                  </div>

                  <div className="table-card report-panel">
                    <div className="table-heading">
                      <div>
                        <h2>Course enrollment comparison</h2>
                        <p>Number of students registered in each course.</p>
                      </div>
                      <span className="report-panel-icon">
                        <BarChart3 size={20} />
                      </span>
                    </div>

                    <div className="course-chart">
                      {(reports.courseAnalytics || []).map((course) => (
                        <div className="course-chart-row" key={course.courseId}>
                          <div className="course-chart-heading">
                            <div>
                              <strong>{course.courseCode}</strong>
                              <span>{course.courseName}</span>
                            </div>
                            <b>{course.enrollmentCount}</b>
                          </div>
                          <div className="bar-track">
                            <div
                              className="bar-fill"
                              style={{
                                width: `${
                                  (course.enrollmentCount /
                                    reportMaxEnrollments) *
                                  100
                                }%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}

                      {reports.courseAnalytics?.length === 0 && (
                        <p className="empty-state">No course data available.</p>
                      )}
                    </div>
                  </div>
                </section>

                <section className="performance-grid">
                  <div className="table-card report-panel">
                    <div className="table-heading">
                      <div>
                        <h2>Grade distribution</h2>
                        <p>Share of graded enrollments in each grade band.</p>
                      </div>
                      <span className="report-panel-icon">
                        <Award size={20} />
                      </span>
                    </div>
                    <div className="grade-chart">
                      {(reports.gradeDistribution || []).map((grade) => (
                        <div className="grade-chart-row" key={grade.grade}>
                          <div className="grade-chart-heading">
                            <strong>Grade {grade.grade}</strong>
                            <span>{grade.range}</span>
                            <b>{grade.count} · {grade.percentage}%</b>
                          </div>
                          <div className="bar-track grade-bar-track">
                            <div
                              className={`bar-fill grade-fill grade-${grade.grade.toLowerCase()}`}
                              style={{ width: `${Math.min(100, Math.max(0, grade.percentage || 0))}%` }}
                            />
                          </div>
                        </div>
                      ))}
                      {(!reports.gradeDistribution || reports.gradeDistribution.length === 0) && (
                        <p className="empty-state">Grade data will appear when marks are recorded.</p>
                      )}
                    </div>
                  </div>

                  <div className="table-card report-panel">
                    <div className="table-heading">
                      <div>
                        <h2>Top-performing students</h2>
                        <p>Ranked by average marks across graded courses.</p>
                      </div>
                      <span className="report-panel-icon">
                        <TrendingUp size={20} />
                      </span>
                    </div>
                    <div className="table-scroll">
                      <table>
                        <thead>
                          <tr>
                            <th>RANK</th>
                            <th>STUDENT</th>
                            <th>DEPARTMENT</th>
                            <th>AVG. MARKS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(reports.topStudents || []).map((student, index) => (
                            <tr key={student.studentId || student.usn}>
                              <td><span className={`rank-badge ${index < 3 ? "rank-highlight" : ""}`}>{index + 1}</span></td>
                              <td>
                                <div className="student-cell">
                                  <div className="avatar">{(student.name || "?").charAt(0).toUpperCase()}</div>
                                  <div>
                                    <strong>{student.name}</strong>
                                    <span>{student.usn}</span>
                                  </div>
                                </div>
                              </td>
                              <td><span className="department-tag">{student.department || "—"}</span></td>
                              <td><span className="marks-tag">{student.averageMarks}/100</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {(!reports.topStudents || reports.topStudents.length === 0) && (
                        <p className="empty-state">No graded student records yet.</p>
                      )}
                    </div>
                  </div>
                </section>

                <section className="table-card report-table-card">
                  <div className="table-heading">
                    <div>
                      <h2>Course performance</h2>
                      <p>Enrollment totals and average marks for each course.</p>
                    </div>
                  </div>

                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>COURSE CODE</th>
                          <th>COURSE NAME</th>
                          <th>DEPARTMENT</th>
                          <th>CREDITS</th>
                          <th>ENROLLMENTS</th>
                          <th>AVERAGE MARKS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(reports.courseAnalytics || []).map((course) => (
                          <tr key={course.courseId}>
                            <td>
                              <strong>{course.courseCode}</strong>
                            </td>
                            <td>{course.courseName}</td>
                            <td>
                              <span className="department-tag">
                                {course.department}
                              </span>
                            </td>
                            <td>{course.credits}</td>
                            <td>{course.enrollmentCount}</td>
                            <td>
                              {course.averageMarks == null
                                ? "No marks"
                                : `${course.averageMarks}/100`}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {reports.courseAnalytics?.length === 0 && (
                      <p className="empty-state">No course data available.</p>
                    )}
                  </div>
                </section>

                <section className="table-card report-table-card">
                  <div className="table-heading">
                    <div>
                      <h2>Department analytics</h2>
                      <p>Distribution of students, courses, and enrollments.</p>
                    </div>
                  </div>

                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>DEPARTMENT</th>
                          <th>STUDENTS</th>
                          <th>COURSES</th>
                          <th>ENROLLMENTS</th>
                          <th>GRADED</th>
                          <th>AVERAGE MARKS</th>
                          <th>PASS RATE</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(reports.departmentAnalytics || []).map((department) => (
                          <tr key={department.department}>
                            <td>
                              <span className="department-tag">
                                {department.department}
                              </span>
                            </td>
                            <td>{department.studentCount}</td>
                            <td>{department.courseCount}</td>
                            <td>{department.enrollmentCount}</td>
                            <td>{department.markedEnrollments ?? 0}</td>
                            <td>{department.averageMarks == null ? "—" : `${department.averageMarks}/100`}</td>
                            <td>{department.passPercentage == null ? "—" : `${department.passPercentage}%`}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {reports.departmentAnalytics?.length === 0 && (
                      <p className="empty-state">
                        No department data available.
                      </p>
                    )}
                  </div>
                </section>

                <section className="table-card report-table-card">
                  <div className="table-heading">
                    <div>
                      <h2>Recent enrollments</h2>
                      <p>The five most recently created enrollments.</p>
                    </div>
                    <button
                      className="secondary-btn"
                      onClick={() => navigate("enrollments")}
                    >
                      View all
                    </button>
                  </div>

                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>STUDENT</th>
                          <th>USN</th>
                          <th>COURSE</th>
                          <th>ACADEMIC YEAR</th>
                          <th>MARKS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(reports.recentEnrollments || []).map((item) => (
                          <tr key={item._id}>
                            <td>{item.studentName}</td>
                            <td>{item.usn}</td>
                            <td>
                              <div className="course-cell">
                                <strong>{item.courseCode}</strong>
                                <span>{item.courseName}</span>
                              </div>
                            </td>
                            <td>{item.academicYear}</td>
                            <td>{item.marks ?? "Not entered"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {reports.recentEnrollments?.length === 0 && (
                      <p className="empty-state">No enrollments available.</p>
                    )}
                  </div>
                </section>
              </div>
            )}
          </>
        )}

        <footer>
          Student/Course Management System · Built with React & MongoDB
        </footer>
      </main>

      {showForm && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowForm(false);
            }
          }}
        >
          <section className="student-modal">
            <div className="modal-heading">
              <div>
                <h2>
                  {page === "students"
                    ? editingId
                      ? "Edit Student"
                      : "Add New Student"
                    : page === "courses"
                    ? editingId
                      ? "Edit Course"
                      : "Add New Course"
                    : editingId
                    ? "Edit Enrollment"
                    : "New Course Enrollment"}
                </h2>
                <p>Enter the details below.</p>
              </div>
              <button
                className="icon-btn"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            {page === "students" && (
              <form onSubmit={handleStudentSubmit}>
                <label>
                  Full Name
                  <input
                    required
                    value={studentForm.name}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, name: e.target.value })
                    }
                    placeholder="Enter full name"
                  />
                </label>

                <label>
                  USN
                  <input
                    required
                    value={studentForm.usn}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, usn: e.target.value })
                    }
                    placeholder="e.g. 4VV24CS004"
                  />
                </label>

                <label>
                  Email
                  <input
                    required
                    type="email"
                    value={studentForm.email}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, email: e.target.value })
                    }
                    placeholder="student@example.com"
                  />
                </label>

                <div className="form-row">
                  <label>
                    Department
                    <select
                      value={studentForm.department}
                      onChange={(e) =>
                        setStudentForm({
                          ...studentForm,
                          department: e.target.value,
                        })
                      }
                    >
                      {["CSE", "ISE", "ECE", "EEE", "ME", "CV"].map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Semester
                    <select
                      value={studentForm.semester}
                      onChange={(e) =>
                        setStudentForm({
                          ...studentForm,
                          semester: e.target.value,
                        })
                      }
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                        <option key={sem} value={sem}>
                          {sem}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="primary-btn">
                    {editingId ? "Save Changes" : "Add Student"}
                  </button>
                </div>
              </form>
            )}

            {page === "courses" && (
              <form onSubmit={handleCourseSubmit}>
                <label>
                  Course Code
                  <input
                    required
                    value={courseForm.courseCode}
                    onChange={(e) =>
                      setCourseForm({
                        ...courseForm,
                        courseCode: e.target.value,
                      })
                    }
                    placeholder="e.g. CS503"
                  />
                </label>

                <label>
                  Course Name
                  <input
                    required
                    value={courseForm.courseName}
                    onChange={(e) =>
                      setCourseForm({
                        ...courseForm,
                        courseName: e.target.value,
                      })
                    }
                    placeholder="Enter course name"
                  />
                </label>

                <div className="form-row">
                  <label>
                    Department
                    <select
                      value={courseForm.department}
                      onChange={(e) =>
                        setCourseForm({
                          ...courseForm,
                          department: e.target.value,
                        })
                      }
                    >
                      {["CSE", "ISE", "ECE", "EEE", "ME", "CV"].map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Credits
                    <select
                      value={courseForm.credits}
                      onChange={(e) =>
                        setCourseForm({
                          ...courseForm,
                          credits: e.target.value,
                        })
                      }
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((credit) => (
                        <option key={credit} value={credit}>
                          {credit}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="primary-btn">
                    {editingId ? "Save Changes" : "Add Course"}
                  </button>
                </div>
              </form>
            )}

            {page === "enrollments" && (
              <form onSubmit={handleEnrollmentSubmit}>
                <label>
                  Select Student
                  <select
                    required
                    value={enrollmentForm.studentId}
                    onChange={(e) =>
                      setEnrollmentForm({
                        ...enrollmentForm,
                        studentId: e.target.value,
                      })
                    }
                  >
                    <option value="">Choose a student</option>
                    {students.map((student) => (
                      <option key={student._id} value={student._id}>
                        {student.name} — {student.usn}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Select Course
                  <select
                    required
                    value={enrollmentForm.courseId}
                    onChange={(e) =>
                      setEnrollmentForm({
                        ...enrollmentForm,
                        courseId: e.target.value,
                      })
                    }
                  >
                    <option value="">Choose a course</option>
                    {courses.map((course) => (
                      <option key={course._id} value={course._id}>
                        {course.courseCode} — {course.courseName}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="form-row">
                  <label>
                    Academic Year
                    <input
                      required
                      value={enrollmentForm.academicYear}
                      onChange={(e) =>
                        setEnrollmentForm({
                          ...enrollmentForm,
                          academicYear: e.target.value,
                        })
                      }
                      placeholder="e.g. 2026-2027"
                    />
                  </label>

                  <label>
                    Marks (optional)
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={enrollmentForm.marks}
                      onChange={(e) =>
                        setEnrollmentForm({
                          ...enrollmentForm,
                          marks: e.target.value,
                        })
                      }
                      placeholder="0–100"
                    />
                  </label>
                </div>

                {students.length === 0 || courses.length === 0 ? (
                  <p className="form-hint">
                    Add at least one student and one course before creating an
                    enrollment.
                  </p>
                ) : null}

                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="primary-btn"
                    disabled={students.length === 0 || courses.length === 0}
                  >
                    {editingId ? "Save Changes" : "Enroll Student"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
