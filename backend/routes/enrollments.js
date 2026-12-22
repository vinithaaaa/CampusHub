
const express = require("express");
const mongoose = require("mongoose");

const Enrollment = require("../models/Enrollment");
const Student = require("../models/Student");
const Course = require("../models/Course");

const router = express.Router();

// GET: Search, filter, sort and retrieve enrollments.
// Examples:
// /api/enrollments?academicYear=2026-2027
// /api/enrollments?studentUSN=4VV24CS001
// /api/enrollments?courseCode=CS501
// /api/enrollments?minMarks=80&maxMarks=100
// /api/enrollments?academicYear=2026-2027&minMarks=80&sortBy=marks&order=desc
router.get("/", async (req, res) => {
  try {
    const {
      academicYear,
      studentUSN,
      courseCode,
      minMarks,
      maxMarks,
      sortBy,
      order,
    } = req.query;

    const filter = {};

    // Filter by academic year.
    if (academicYear !== undefined) {
      if (
        typeof academicYear !== "string" ||
        !academicYear.trim()
      ) {
        return res.status(400).json({
          message: "Academic year cannot be empty",
        });
      }

      filter.academicYear = academicYear.trim();
    }

    // Resolve student USN to a MongoDB student ID.
    if (studentUSN !== undefined) {
      if (
        typeof studentUSN !== "string" ||
        !studentUSN.trim()
      ) {
        return res.status(400).json({
          message: "Student USN cannot be empty",
        });
      }

      const student = await Student.findOne({
        usn: studentUSN.trim().toUpperCase(),
      }).select("_id");

      if (!student) {
        return res.status(200).json([]);
      }

      filter.studentId = student._id;
    }

    // Resolve course code to a MongoDB course ID.
    if (courseCode !== undefined) {
      if (
        typeof courseCode !== "string" ||
        !courseCode.trim()
      ) {
        return res.status(400).json({
          message: "Course code cannot be empty",
        });
      }

      const course = await Course.findOne({
        courseCode: courseCode.trim().toUpperCase(),
      }).select("_id");

      if (!course) {
        return res.status(200).json([]);
      }

      filter.courseId = course._id;
    }

    // Filter by minimum and/or maximum marks.
    const marksFilter = {};

    if (minMarks !== undefined) {
      const min = Number(minMarks);

      if (
        minMarks.trim() === "" ||
        !Number.isFinite(min) ||
        min < 0 ||
        min > 100
      ) {
        return res.status(400).json({
          message: "minMarks must be a number between 0 and 100",
        });
      }

      marksFilter.$gte = min;
    }

    if (maxMarks !== undefined) {
      const max = Number(maxMarks);

      if (
        maxMarks.trim() === "" ||
        !Number.isFinite(max) ||
        max < 0 ||
        max > 100
      ) {
        return res.status(400).json({
          message: "maxMarks must be a number between 0 and 100",
        });
      }

      marksFilter.$lte = max;
    }

    if (
      minMarks !== undefined &&
      maxMarks !== undefined &&
      Number(minMarks) > Number(maxMarks)
    ) {
      return res.status(400).json({
        message: "minMarks cannot be greater than maxMarks",
      });
    }

    if (minMarks !== undefined || maxMarks !== undefined) {
      filter.marks = marksFilter;
    }

    // Allow sorting only by approved fields.
    const allowedSortFields = [
      "createdAt",
      "academicYear",
      "marks",
    ];

    const selectedSortField = sortBy || "createdAt";

    if (!allowedSortFields.includes(selectedSortField)) {
      return res.status(400).json({
        message: `sortBy must be one of: ${allowedSortFields.join(", ")}`,
      });
    }

    const selectedOrder = (order || "desc").toLowerCase();

    if (!["asc", "desc"].includes(selectedOrder)) {
      return res.status(400).json({
        message: "order must be either asc or desc",
      });
    }

    const sort = {
      [selectedSortField]: selectedOrder === "asc" ? 1 : -1,
    };

    const enrollments = await Enrollment.find(filter)
      .populate("studentId", "name usn")
      .populate("courseId", "courseCode courseName")
      .sort(sort)
      .lean();

    res.status(200).json(enrollments);
  } catch (error) {
    console.error("Enrollment retrieval failed:", error);

    res.status(500).json({
      message: "Unable to retrieve enrollments",
    });
  }
});

// GET: Retrieve one enrollment by ID.
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid enrollment ID",
      });
    }

    const enrollment = await Enrollment.findById(req.params.id)
      .populate("studentId", "name usn")
      .populate("courseId", "courseCode courseName");

    if (!enrollment) {
      return res.status(404).json({
        message: "Enrollment not found",
      });
    }

    res.status(200).json(enrollment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Create a new enrollment.
router.post("/", async (req, res) => {
  try {
    const { studentId, courseId, academicYear, marks } = req.body;

    if (!studentId || !courseId || !academicYear) {
      return res.status(400).json({
        message: "Student, course, and academic year are required",
      });
    }

    if (
      !mongoose.isValidObjectId(studentId) ||
      !mongoose.isValidObjectId(courseId)
    ) {
      return res.status(400).json({
        message: "Invalid student ID or course ID",
      });
    }

    if (
      marks !== undefined &&
      marks !== null &&
      (marks === "" ||
        !Number.isFinite(Number(marks)) ||
        Number(marks) < 0 ||
        Number(marks) > 100)
    ) {
      return res.status(400).json({
        message: "Marks must be a number between 0 and 100",
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    const enrollment = await Enrollment.create({
      studentId,
      courseId,
      academicYear: academicYear.trim(),
      marks:
        marks === undefined || marks === null || marks === ""
          ? null
          : Number(marks),
    });

    const populatedEnrollment = await Enrollment.findById(
      enrollment._id
    )
      .populate("studentId", "name usn")
      .populate("courseId", "courseCode courseName");

    res.status(201).json(populatedEnrollment);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message:
          "This student is already enrolled in this course for that academic year",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    res.status(500).json({ message: error.message });
  }
});

// PUT: Update an enrollment.
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid enrollment ID",
      });
    }

    const { studentId, courseId, academicYear, marks } = req.body;
    const updates = {};

    if (studentId !== undefined) {
      if (!mongoose.isValidObjectId(studentId)) {
        return res.status(400).json({
          message: "Invalid student ID",
        });
      }

      if (!(await Student.exists({ _id: studentId }))) {
        return res.status(404).json({
          message: "Student not found",
        });
      }

      updates.studentId = studentId;
    }

    if (courseId !== undefined) {
      if (!mongoose.isValidObjectId(courseId)) {
        return res.status(400).json({
          message: "Invalid course ID",
        });
      }

      if (!(await Course.exists({ _id: courseId }))) {
        return res.status(404).json({
          message: "Course not found",
        });
      }

      updates.courseId = courseId;
    }

    if (academicYear !== undefined) {
      if (
        typeof academicYear !== "string" ||
        !academicYear.trim()
      ) {
        return res.status(400).json({
          message: "Academic year cannot be empty",
        });
      }

      updates.academicYear = academicYear.trim();
    }

    if (marks !== undefined) {
      if (
        marks !== null &&
        (marks === "" ||
          !Number.isFinite(Number(marks)) ||
          Number(marks) < 0 ||
          Number(marks) > 100)
      ) {
        return res.status(400).json({
          message: "Marks must be a number between 0 and 100, or empty",
        });
      }

      updates.marks =
        marks === null || marks === "" ? null : Number(marks);
    }

    const enrollment = await Enrollment.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
      .populate("studentId", "name usn")
      .populate("courseId", "courseCode courseName");

    if (!enrollment) {
      return res.status(404).json({
        message: "Enrollment not found",
      });
    }

    res.status(200).json(enrollment);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message:
          "This student is already enrolled in this course for that academic year",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    res.status(500).json({ message: error.message });
  }
});

// DELETE: Remove an enrollment.
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid enrollment ID",
      });
    }

    const enrollment = await Enrollment.findByIdAndDelete(
      req.params.id
    );

    if (!enrollment) {
      return res.status(404).json({
        message: "Enrollment not found",
      });
    }

    res.status(200).json({
      message: "Enrollment deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
