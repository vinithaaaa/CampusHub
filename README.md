
# CampusHub – Student & Course Management System

CampusHub is a full-stack web application designed to manage student records, academic courses, and student enrollments. It also provides analytical reports to help understand academic performance across students, courses, and departments.

## Features

### 1. Student Management
- Add new student records.
- View and search students.
- Update student information.
- Delete student records.
- Filter by department and semester.

### 2. Course Management
- Add and manage courses.
- Search courses by course code or name.
- Filter courses by department and credits.
- Update and delete course records.

### 3. Enrollment Management
- Enroll students in courses.
- View and manage enrollments.
- Update enrollment marks.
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

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| API | REST API |
| Development Tools | VS Code, MongoDB Compass, Git, GitHub |

## Project Structure

```text
student-course-management/
│
├── backend/
│   ├── config/
│   ├── models/
│   │   ├── Student.js
│   │   ├── Course.js
│   │   └── Enrollment.js
│   ├── routes/
│   │   ├── students.js
│   │   ├── courses.js
│   │   ├── enrollments.js
│   │   └── reports.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js and npm
- MongoDB Community Server or a MongoDB Atlas database
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd student-course-management
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/studentCourseDB
```

Start the backend:

```bash
npm start
```

The backend runs at:

```text
http://localhost:5001
```

### 3. Set Up the Frontend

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

Open the application at:

```text
http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/students` | Get students |
| POST | `/api/students` | Add a student |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |
| GET | `/api/courses` | Get courses |
| POST | `/api/courses` | Add a course |
| PUT | `/api/courses/:id` | Update a course |
| DELETE | `/api/courses/:id` | Delete a course |
| GET | `/api/enrollments` | Get enrollments |
| POST | `/api/enrollments` | Add an enrollment |
| PUT | `/api/enrollments/:id` | Update an enrollment |
| DELETE | `/api/enrollments/:id` | Delete an enrollment |
| GET | `/api/reports/summary` | Get academic reports |

## Database Features

- MongoDB collections for students, courses, and enrollments.
- Mongoose schemas and validation.
- Unique indexes for student USNs and course codes.
- Compound unique index to prevent duplicate enrollments.
- MongoDB collection-level validation.
- Aggregation pipelines for academic reporting and analytics.

## Testing

The application was tested for:

- Student CRUD operations.
- Course CRUD operations.
- Enrollment CRUD operations.
- Search, filtering, and sorting.
- Database validation and duplicate prevention.
- MongoDB integration.
- Reports and aggregation results.

## Future Enhancements

- Authentication and role-based access control.
- Student and faculty dashboards.
- Export academic reports.
- Pagination for large datasets.
- Enhanced analytics and visualizations.

## Author

**Vinitha M**

Computer Science and Engineering

---

Built as a full-stack NoSQL database management project using MongoDB, Express.js, React.js, and Node.js.
