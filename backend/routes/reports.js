
const express = require("express");

const Student = require("../models/Student");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

const router = express.Router();

const PASS_MARK = 40;

// GET: Generate academic reports using MongoDB aggregation pipelines.
router.get("/summary", async (req, res) => {
  try {
    const [
      totalStudents,
      totalCourses,
      totalEnrollments,
      marksStatistics,
      gradeStatistics,
      courseAnalytics,
      studentDepartments,
      courseDepartments,
      enrollmentDepartments,
      departmentPerformance,
      topStudentRecords,
      recentEnrollmentRecords,
    ] = await Promise.all([
      Student.countDocuments(),
      Course.countDocuments(),
      Enrollment.countDocuments(),

      // Overall statistics for enrollments with numeric marks.
      Enrollment.aggregate([
        { $match: { marks: { $type: "number" } } },
        {
          $group: {
            _id: null,
            markedEnrollments: { $sum: 1 },
            averageMarks: { $avg: "$marks" },
            highestMarks: { $max: "$marks" },
            lowestMarks: { $min: "$marks" },
            passedCount: {
              $sum: {
                $cond: [{ $gte: ["$marks", PASS_MARK] }, 1, 0],
              },
            },
            failedCount: {
              $sum: {
                $cond: [{ $lt: ["$marks", PASS_MARK] }, 1, 0],
              },
            },
          },
        },
        {
          $project: {
            _id: 0,
            markedEnrollments: 1,
            averageMarks: { $round: ["$averageMarks", 2] },
            highestMarks: 1,
            lowestMarks: 1,
            passedCount: 1,
            failedCount: 1,
            passPercentage: {
              $round: [
                {
                  $multiply: [
                    { $divide: ["$passedCount", "$markedEnrollments"] },
                    100,
                  ],
                },
                2,
              ],
            },
            failPercentage: {
              $round: [
                {
                  $multiply: [
                    { $divide: ["$failedCount", "$markedEnrollments"] },
                    100,
                  ],
                },
                2,
              ],
            },
          },
        },
      ]),

      // Grade distribution: A >= 90, B >= 80, C >= 70,
      // D >= 60, E >= 40, and F < 40.
      Enrollment.aggregate([
        { $match: { marks: { $type: "number" } } },
        {
          $group: {
            _id: {
              $switch: {
                branches: [
                  { case: { $gte: ["$marks", 90] }, then: "A" },
                  { case: { $gte: ["$marks", 80] }, then: "B" },
                  { case: { $gte: ["$marks", 70] }, then: "C" },
                  { case: { $gte: ["$marks", 60] }, then: "D" },
                  { case: { $gte: ["$marks", PASS_MARK] }, then: "E" },
                ],
                default: "F",
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),

      // Course analytics; courses with no enrollments are retained.
      Course.aggregate([
        {
          $lookup: {
            from: Enrollment.collection.name,
            localField: "_id",
            foreignField: "courseId",
            as: "enrollments",
          },
        },
        {
          $project: {
            _id: 0,
            courseId: "$_id",
            courseCode: 1,
            courseName: 1,
            department: 1,
            credits: 1,
            enrollmentCount: { $size: "$enrollments" },
            markedEnrollments: {
              $filter: {
                input: "$enrollments",
                as: "enrollment",
                cond: { $isNumber: "$$enrollment.marks" },
              },
            },
          },
        },
        {
          $project: {
            courseId: 1,
            courseCode: 1,
            courseName: 1,
            department: 1,
            credits: 1,
            enrollmentCount: 1,
            averageMarks: {
              $cond: [
                { $gt: [{ $size: "$markedEnrollments" }, 0] },
                {
                  $round: [
                    {
                      $avg: {
                        $map: {
                          input: "$markedEnrollments",
                          as: "enrollment",
                          in: "$$enrollment.marks",
                        },
                      },
                    },
                    2,
                  ],
                },
                null,
              ],
            },
          },
        },
        { $sort: { enrollmentCount: -1, courseCode: 1 } },
      ]),

      // Count students by department.
      Student.aggregate([
        {
          $group: {
            _id: { $ifNull: ["$department", "Unspecified"] },
            studentCount: { $sum: 1 },
          },
        },
      ]),

      // Count courses by department.
      Course.aggregate([
        {
          $group: {
            _id: { $ifNull: ["$department", "Unspecified"] },
            courseCount: { $sum: 1 },
          },
        },
      ]),

      // Count enrollments by the student's department.
      Enrollment.aggregate([
        {
          $lookup: {
            from: Student.collection.name,
            localField: "studentId",
            foreignField: "_id",
            as: "student",
          },
        },
        {
          $unwind: {
            path: "$student",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $group: {
            _id: { $ifNull: ["$student.department", "Unspecified"] },
            enrollmentCount: { $sum: 1 },
          },
        },
      ]),

      // Academic performance by department, using graded enrollments only.
      Enrollment.aggregate([
        { $match: { marks: { $type: "number" } } },
        {
          $lookup: {
            from: Student.collection.name,
            localField: "studentId",
            foreignField: "_id",
            as: "student",
          },
        },
        { $unwind: "$student" },
        {
          $group: {
            _id: { $ifNull: ["$student.department", "Unspecified"] },
            markedEnrollments: { $sum: 1 },
            averageMarks: { $avg: "$marks" },
            passedCount: {
              $sum: {
                $cond: [{ $gte: ["$marks", PASS_MARK] }, 1, 0],
              },
            },
          },
        },
        {
          $project: {
            _id: 0,
            department: "$_id",
            markedEnrollments: 1,
            averageMarks: { $round: ["$averageMarks", 2] },
            passedCount: 1,
            passPercentage: {
              $round: [
                {
                  $multiply: [
                    { $divide: ["$passedCount", "$markedEnrollments"] },
                    100,
                  ],
                },
                2,
              ],
            },
          },
        },
      ]),

      // Rank students by average across their graded enrollments.
      Enrollment.aggregate([
        { $match: { marks: { $type: "number" } } },
        {
          $group: {
            _id: "$studentId",
            averageMarks: { $avg: "$marks" },
            gradedCourses: { $sum: 1 },
            passedCount: {
              $sum: {
                $cond: [{ $gte: ["$marks", PASS_MARK] }, 1, 0],
              },
            },
          },
        },
        {
          $lookup: {
            from: Student.collection.name,
            localField: "_id",
            foreignField: "_id",
            as: "student",
          },
        },
        { $unwind: "$student" },
        {
          $project: {
            _id: 0,
            studentId: "$student._id",
            name: "$student.name",
            usn: "$student.usn",
            department: "$student.department",
            semester: "$student.semester",
            averageMarks: { $round: ["$averageMarks", 2] },
            gradedCourses: 1,
            passedCount: 1,
          },
        },
        { $sort: { averageMarks: -1, name: 1 } },
        { $limit: 10 },
      ]),

      // Retrieve the five most recent enrollments.
      Enrollment.find()
        .populate("studentId", "name usn department")
        .populate("courseId", "courseCode courseName department")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const stats = marksStatistics[0] || {
      markedEnrollments: 0,
      averageMarks: null,
      highestMarks: null,
      lowestMarks: null,
      passedCount: 0,
      failedCount: 0,
      passPercentage: null,
      failPercentage: null,
    };

    // Return all grade categories, including categories with zero records.
    const gradeCounts = new Map(
      gradeStatistics.map((item) => [item._id, item.count])
    );

    const gradeDistribution = [
      { grade: "A", range: "90–100", count: gradeCounts.get("A") || 0 },
      { grade: "B", range: "80–89.99", count: gradeCounts.get("B") || 0 },
      { grade: "C", range: "70–79.99", count: gradeCounts.get("C") || 0 },
      { grade: "D", range: "60–69.99", count: gradeCounts.get("D") || 0 },
      { grade: "E", range: "40–59.99", count: gradeCounts.get("E") || 0 },
      { grade: "F", range: "Below 40", count: gradeCounts.get("F") || 0 },
    ].map((item) => ({
      ...item,
      percentage:
        stats.markedEnrollments > 0
          ? Number(
              ((item.count / stats.markedEnrollments) * 100).toFixed(2)
            )
          : 0,
    }));

    // Merge counts and performance statistics by department.
    const departmentMap = new Map();

    function ensureDepartment(department) {
      const name = department || "Unspecified";

      if (!departmentMap.has(name)) {
        departmentMap.set(name, {
          department: name,
          studentCount: 0,
          courseCount: 0,
          enrollmentCount: 0,
          markedEnrollments: 0,
          averageMarks: null,
          passedCount: 0,
          passPercentage: null,
        });
      }

      return departmentMap.get(name);
    }

    studentDepartments.forEach((item) => {
      ensureDepartment(item._id).studentCount = item.studentCount;
    });

    courseDepartments.forEach((item) => {
      ensureDepartment(item._id).courseCount = item.courseCount;
    });

    enrollmentDepartments.forEach((item) => {
      ensureDepartment(item._id).enrollmentCount = item.enrollmentCount;
    });

    departmentPerformance.forEach((item) => {
      const department = ensureDepartment(item.department);
      department.markedEnrollments = item.markedEnrollments;
      department.averageMarks = item.averageMarks;
      department.passedCount = item.passedCount;
      department.passPercentage = item.passPercentage;
    });

    const departmentAnalytics = Array.from(departmentMap.values()).sort(
      (a, b) => a.department.localeCompare(b.department)
    );

    // Format recent enrollment records for the existing frontend.
    const recentEnrollments = recentEnrollmentRecords.map((enrollment) => ({
      _id: enrollment._id,
      studentName: enrollment.studentId?.name || "Student unavailable",
      usn: enrollment.studentId?.usn || "—",
      courseCode: enrollment.courseId?.courseCode || "—",
      courseName: enrollment.courseId?.courseName || "Course unavailable",
      academicYear: enrollment.academicYear,
      marks: enrollment.marks ?? null,
    }));

    res.status(200).json({
      summary: {
        totalStudents,
        totalCourses,
        totalEnrollments,
        markedEnrollments: stats.markedEnrollments,
        ungradedEnrollments: totalEnrollments - stats.markedEnrollments,
        averageMarks: stats.averageMarks,
        highestMarks: stats.highestMarks,
        lowestMarks: stats.lowestMarks,
        passedCount: stats.passedCount,
        failedCount: stats.failedCount,
        passPercentage: stats.passPercentage,
        failPercentage: stats.failPercentage,
        passMark: PASS_MARK,
      },
      gradeDistribution,
      topStudents: topStudentRecords,
      courseAnalytics,
      departmentAnalytics,
      recentEnrollments,
    });
  } catch (error) {
    console.error("Reports generation failed:", error);

    res.status(500).json({
      message: "Unable to generate reports",
    });
  }
});

module.exports = router;
