
# CampusHub – Student & Course Management System

<p align="center">
  <strong>A Full-Stack Student and Course Management Application</strong>
</p>

## 🚀 Live Demo

**Live Application:** https://frontend-one-delta-88.vercel.app

**GitHub Repository:** https://github.com/vinithaaaa/CampusHub

**Backend API:** https://campushub-backend-km93.onrender.com

---

## 📌 About the Project

CampusHub is a full-stack web application designed to manage student records, academic courses, and student enrollments. It also provides analytical reports to understand academic performance across students, courses, and departments.

## ✨ Features

### 1. Student Management
- Add, view, search, update, and delete student records.
- Filter students by department and semester.

### 2. Course Management
- Add and manage academic courses.
- Search courses by course code or name.
- Filter courses by department and credits.
- Update and delete course records.

### 3. Enrollment Management
- Enroll students in courses.
- Manage enrollment records.
- Update student marks.
- Filter enrollments by academic year, student, course, and marks.
- Prevent duplicate enrollments for the same student, course, and academic year.

### 4. Reports and Analytics
- Total students, courses, and enrollments.
- Average, highest, and lowest marks.
- Pass and fail statistics.
- Grade distribution.
- Top-performing students.
- Course-wise analytics.
- Department-wise analytics.
- Recent enrollment records.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| API | REST API |
| Deployment | Vercel, Render, MongoDB Atlas |
| Tools | Git, GitHub, VS Code, MongoDB Compass |

## 🏗️ Project Structure

```text
student-course-management/
├── backend/
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── .gitignore
├── README.md
└── package.json
```

## ⚙️ Run Locally

### Prerequisites
- Node.js and npm
- MongoDB Community Server or MongoDB Atlas
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/vinithaaaa/CampusHub.git
cd CampusHub
```

### 2. Configure and Start the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm start
```

### 3. Configure and Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5001
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## 📊 Database Design

The application uses three primary MongoDB collections:

- **Students:** Stores student information.
- **Courses:** Stores academic course details.
- **Enrollments:** Connects students with courses and stores academic marks.

Database features include:
- Mongoose schemas and validation.
- Unique indexes for student USNs and course codes.
- Compound unique index for enrollment records.
- MongoDB collection-level validation.
- Aggregation pipelines for analytical reports.

## 🧪 Testing

The application was tested for:

- Student CRUD operations.
- Course CRUD operations.
- Enrollment CRUD operations.
- Search, sorting, and filtering.
- Database validation and duplicate prevention.
- MongoDB integration.
- Reports and aggregation results.
- Live frontend and backend connectivity.

## 🔮 Future Enhancements

- Authentication and role-based access control.
- Student and faculty dashboards.
- Export academic reports.
- Pagination for large datasets.
- Enhanced analytics and visualizations.

## 👩‍💻 Author

**Vinitha M**

Computer Science and Engineering

**GitHub:** https://github.com/vinithaaaa

---

Built with React.js, Node.js, Express.js, and MongoDB.
